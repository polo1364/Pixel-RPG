'use strict';
const {pageCount,currentPage,goToPage}=require('./pixel-pager-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const {inspect}=require('./test-pixel-pages-browser.cjs');
const out='tmp/reported-layouts';fs.mkdirSync(out,{recursive:true});const results=[],errors=[];
async function audit(p,mode,label){
 await p.clock.runFor(100);await p.screenshot({path:`${out}/${mode}-${label}.png`});
 const count=await pageCount(p,'.pj-content'),previous=await currentPage(p,'.pj-content');
 for(let i=0;i<count;i++){if(count>1)await goToPage(p,'.pj-content',i);const result=await inspect(p,label+'-'+i,mode);assert.deepEqual(result.bad,[],mode+' '+label+' page '+i);}
 if(count>1)await goToPage(p,'.pj-content',previous);results.push({mode,label,pages:count});return count;
}
async function selectTab(p,index,nav='#pj-panel .pvp-tools>nav'){await p.locator(nav).first().locator('button:not([hidden])').nth(index).click();await p.clock.runFor(100);}
async function main(){const b=await chromium.launch();try{for(const [mode,width,height]of [['reported',1224,914],['desktop',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
 if(process.env.LAYOUT_MODE&&process.env.LAYOUT_MODE!==mode)continue;
 const c=await b.newContext({viewport:{width,height}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);p.setDefaultTimeout(8000);
 await visitService(p,'shards');
 const pages=await audit(p,mode,'shards');
 const rows=await p.locator('.ps-ledger .ps-resource').evaluateAll(ns=>ns.slice(0,2).map(n=>n.getBoundingClientRect().toJSON()));
 assert.ok(rows[0].height<140,mode+' compact resource row');
 if(height>=568)assert.ok(await p.locator('.ps-resource').first().evaluate(n=>{const r=n.getBoundingClientRect(),f=n.closest('.pvp-frame').getBoundingClientRect();return r.left>=f.left&&r.right<=f.right&&r.bottom<=f.bottom;}),mode+' ledger first page includes a resource');
 if(width>=1000){assert.ok(Math.abs(rows[0].top-rows[1].top)<3,'desktop two resources per row');assert.ok(pages<=3,'ledger no unnecessary eight pages');}
 for(let i=1;i<8;i++){await selectTab(p,i);await audit(p,mode,'shards-'+i);}
 await visitService(p,'codex');await p.evaluate(()=>{const m=Object.values(gameState.codex.monsters)[0];m.discovered=m.unlocked=true;m.killCount=1;PixelJourney.refresh();});
 await audit(p,mode,'codex-known');
 if(width>=1000)assert.ok(await p.locator('.px-entry-head').evaluate(n=>{const r=n.getBoundingClientRect(),f=n.closest('.pvp-frame').getBoundingClientRect();return r.left>=f.left&&r.right<=f.right&&r.bottom<=f.bottom;}),'known monster appears on first page');
 for(let i=1;i<5;i++){await selectTab(p,i);await audit(p,mode,'codex-'+i);await p.locator('.px-specimen').first().focus();await p.locator('.px-specimen').first().click();await audit(p,mode,'codex-detail-'+i);}
 for(const feature of ['achievements','titles']){await visitService(p,feature);await audit(p,mode,feature);
  assert.equal(await p.locator('#pj-panel>.pj-nav').isVisible(),false,'only one honors navigation');
  if(width>=1000&&feature==='titles'){const r=await p.locator('.ph-slot').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().toJSON()));assert.ok(r.every(n=>Math.abs(n.top-r[0].top)<3),'three title slots side by side');}
 }
 await visitService(p,'heart');await audit(p,mode,'heart');
 if(width>=1000)assert.ok(await p.locator('.pm-detail').evaluate(n=>n.offsetHeight<430),'compact mind summary');
 for(let i=0;i<5;i++){await selectTab(p,i,'.pm-five');await audit(p,mode,'heart-'+i);}
 await p.locator('.pm-tabs button').nth(1).click();await audit(p,mode,'heart-events');
 await p.evaluate(()=>{gameState.offline.pendingRewards={offlineHours:2.75,goldReward:29291,expReward:34,timeCoefficient:1,efficiencyCoefficient:1,bonusCoefficient:1,baseGoldPerHour:10651,baseExpPerHour:12.4,modelVersion:2,efficiencyPercent:100,efficiencyLabel:'穩定碾壓',estimatedKills:2483,itemDrops:[{name:'靈木耳飾',type:'earring',quantity:1}]};});await visitService(p,'offline');
 const receiptPages=await audit(p,mode,'offline');if(width>=1000)assert.equal(receiptPages,1,'offline receipt no orphan button page');
 assert.ok(await p.getByRole('button',{name:'整理行囊',exact:true}).evaluate(n=>!!n.closest('.pvp-dock')),'bag action stays with receipt actions');
 await c.close();console.log(mode+' reported screens passed');
 }assert.deepEqual(errors,[]);}finally{await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify({results,errors},null,2));}}
main().catch(e=>{console.error(e);process.exitCode=1;});
