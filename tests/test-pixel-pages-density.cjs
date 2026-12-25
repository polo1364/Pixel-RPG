'use strict';
const {pageCount,currentPage,goToPage}=require('./pixel-pager-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/pixel-pages-density');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
async function settle(p){await p.clock.runFor(100);}
async function cells(p,label){
 await settle(p);
 const state=await p.locator('.pj-bag-grid').evaluate(host=>{
  const frame=host.querySelector('.pvp-grid'),r=frame.getBoundingClientRect();
  const cells=[...frame.children].filter(n=>n.matches('.pj-bag-cell,.pj-bag-empty')&&n.checkVisibility());
  const scrolls=/auto|scroll/.test(getComputedStyle(frame).overflowY)&&frame.scrollHeight>frame.clientHeight+2; // finger-sized cells, never cut off
  const tools=document.querySelector('.pj-inventory-tools'),t=tools.getBoundingClientRect();
  return {count:cells.length,total:frame.querySelectorAll('.pj-bag-cell,.pj-bag-empty').length,
   clippedTools:[...tools.querySelectorAll('button,input')].filter(n=>{if(!n.checkVisibility())return false;const b=n.getBoundingClientRect();return b.left<t.left-1||b.right>t.right+1||b.top<t.top-1||b.bottom>t.bottom+1;}).map(n=>n.className),
   clipped:cells.filter(n=>{const b=n.getBoundingClientRect();return b.width<44||b.height<44||b.right>r.right+1||(!scrolls&&b.bottom>r.bottom+1);}).length,
   columns:getComputedStyle(frame).gridTemplateColumns.split(' ').length};
 });
 assert.ok(state.count>0,label+' has visible cells');assert.equal(state.clipped,0,label+' cells fit');
 assert.deepEqual(state.clippedTools,[],label+' toolbar remains visible without scrolling');
 assert.equal(state.total,50,label+' retains capacity');results.push({label,...state});return state;
}
async function compact(p,label){
 await settle(p);
 const layout=await p.evaluate(()=>{
  const d=[...document.querySelectorAll('dialog[open]')].filter(n=>n.checkVisibility()).at(-1);
  const host=d?.querySelector('.pvp-host');if(!host)throw Error('No paged host in '+(d?.id||'no open dialog'));const frame=host.querySelector(':scope>.pvp-frame'),source=frame.querySelector('.pvp-flow');
  const r=d.getBoundingClientRect(),f=frame.getBoundingClientRect();
  const content=[...source.querySelectorAll('*')].filter(n=>n.checkVisibility()&&!n.closest('.pl-portrait'));
  const rects=content.flatMap(n=>[...n.getClientRects()]).filter(b=>b.left<f.right&&b.right>f.left);
  const bottom=Math.max(f.top,...rects.map(b=>b.bottom));
  return {height:r.height,viewport:innerHeight,frame:f.toJSON(),dialog:r.toJSON(),scroll:source.scrollHeight,client:frame.clientHeight,pages:Number(host.dataset.pvpPages),blank:f.bottom-bottom,
   clipped:r.top<0||r.bottom>innerHeight+1||f.bottom>r.bottom+1||frame.scrollWidth>frame.clientWidth+2,
   pager:getComputedStyle(host.querySelector(':scope>.pvp-pager')).display};
 });
 if(layout.clipped)await p.screenshot({path:path.join(out,'failure.png')});
 assert.equal(layout.clipped,false,label+' fits viewport '+JSON.stringify(layout));
 assert.equal(layout.pager,'none',label+' scrolls instead of paging');
 results.push({label,...layout});return layout;
}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,w,h]of [['desktop',1054,783],['wide',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
  if(process.env.PAGES_MODE&&process.env.PAGES_MODE!==mode)continue;
  const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(process.env.PAGES_BASELINE){for(const name of ['js/pixel-pages.js','css/pixel-pages.css'])await p.route('**/'+name+'?*',r=>r.fulfill({path:path.resolve(__dirname,'..',name+process.env.PAGES_BASELINE),contentType:name.endsWith('js')?'text/javascript':'text/css'}));}
  await fresh(p);p.setDefaultTimeout(6000);await visitService(p,'bag');
  const initial=await cells(p,mode+' sparse bag');assert.ok(initial.columns>=3,mode+' backpack keeps at least three columns');
  if(mode==='small')assert.ok(initial.count>=6,'small phone shows two rows instead of wasting the lower half');
  await p.screenshot({path:path.join(out,mode+'-bag.png')});
  const count=await pageCount(p,'.pj-bag-grid');
  const all=new Set();for(let i=0;i<count;i++){await goToPage(p,'.pj-bag-grid',i);await cells(p,mode+' bag page '+i);for(const n of await p.locator('.pj-bag-grid .pj-slot-number').allTextContents())all.add(n);}
  assert.equal(all.size,50,mode+' every numbered slot reachable');
  await p.locator('.pj-bag-search').fill('no-match');await settle(p);assert.equal(await p.locator('.pj-bag-grid .pj-empty:visible').count(),1);
  await p.locator('.pj-bag-search').fill('');await cells(p,mode+' clear search');
  for(let i=0;i<3;i++){await visitService(p,'character');await visitService(p,'bag');await cells(p,mode+' reopen '+i);}
  await goToPage(p,'.pj-bag-grid',0);await p.locator('.pj-bag-cell:visible').first().click();await settle(p);
  if(w<=700||h<=500)await p.locator('.pvp-return').click();await cells(p,mode+' item return');
  await p.setViewportSize({width:390,height:844});await cells(p,mode+' resize phone');await p.setViewportSize({width:w,height:h});await cells(p,mode+' resize back');
  await p.evaluate(()=>{gameState.inventory=[];PixelJourney.close();PixelJourney.open('bag');});await cells(p,mode+' empty bag');
  for(const feature of ['workshop','shop','quests','offline']){
   if(feature==='offline')await p.evaluate(()=>{gameState.offline.pendingRewards={offlineHours:2,goldReward:100,expReward:100,timeCoefficient:1,efficiencyCoefficient:1,bonusCoefficient:1,baseGoldPerHour:50,baseExpPerHour:50};});
   await visitService(p,feature);
   if(!['shop','offline'].includes(feature))await compact(p,mode+' '+feature);
   await p.evaluate(()=>{PixelJourney.close();const world=PixelWorld.getSnapshot();const npc=PixelLife.nearby(world.mapId,world.position);PixelLife.talk(npc.id);});
   const first=await compact(p,mode+' '+feature+' NPC first');if(feature==='workshop'&&h>500)assert.ok(first.height<500,mode+' short NPC height');
   if(feature==='workshop')await p.screenshot({path:path.join(out,mode+'-npc.png')});
   while(await p.getByRole('button',{name:'繼續交談',exact:true}).count()){await p.getByRole('button',{name:'繼續交談',exact:true}).click();await compact(p,mode+' '+feature+' NPC next');}
   await p.evaluate(()=>PixelLife.close());
  }
  if(mode==='wide'){
   const features=await p.evaluate(()=>[...new Set(Object.values(PixelServiceAccess.groups).flat())].filter(f=>f!=='offline'));
   for(const feature of [...features,'supplies','autoGearSettings']){
    await visitService(p,feature);await settle(p);
    if(await p.locator('#pj-panel[open]>.pj-content.pvp-flow-host').count())await compact(p,'all pages '+feature);
   }
  }
  console.log(mode+' density and sparse bag passed');await c.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));}
 console.log('PASS density '+results.length+' states');
})().catch(e=>{console.error(e);process.exitCode=1;});
