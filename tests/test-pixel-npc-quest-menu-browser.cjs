'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach}=require('./test-pixel-story.cjs');
const {place}=require('./test-pixel-longform-browser.cjs');
const out=path.resolve(__dirname,'../tmp/npc-quest-menu-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
function check(value,label){assert.ok(value,label);results.push(label);console.log(label);}
async function talk(p,id,mapId){await place(p,mapId,id);await p.keyboard.press('e');while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();}
async function main(){const browser=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await fresh(p,'雲霄真君');await approach(p,'innkeeper');
  check(await p.locator('[data-chapter]').count()===1,mode+' main NPC shows only current chapter');
  check(!await p.locator('.pst-chapters').innerText().then(t=>t.includes('未開放')),mode+' main NPC hides locked chapters');
  await p.screenshot({path:path.join(out,mode+'-main.png')});
  await visitService(p,'story');
  check(await p.locator('[data-chapter]').count()===11,mode+' independent journal retains chapter archive');
  const campaign=await p.evaluate(()=>{const c=PixelLongformSystem.campaign(gameState);gameState.pixelStory={...gameState.pixelStory,completed:[c.id+'.ch10'],longform:{version:1,campaignId:c.id,quests:{},receipts:{}}};return {id:c.id,start:c.start,startMap:c.startMap};});
  await talk(p,campaign.start,campaign.startMap);
  const available=await p.evaluate(()=>PixelLongformSystem.campaign(gameState).quests.filter(q=>{const v=PixelLongformSystem.view(gameState,q.id);return !v.locked&&!v.complete&&!v.error;}).map(q=>({id:q.id,title:q.title,kind:q.kind})));
  check(available.length>0&&await p.locator('#pl-service').getByRole('button',{name:/^續作 · /}).count()===available.length,mode+' contact lists only unlocked actionable quests');
  const q=available.find(q=>q.kind==='main');
  await p.getByRole('button',{name:'續作 · 主線 · '+q.title+' · ! 可接取',exact:true}).click();
  check(await p.locator('[data-quest]').count()===1&&await p.locator('[data-quest]').getAttribute('data-quest')===q.id,mode+' NPC quest opens only selected quest');
  check(await p.locator('.plf-volumes').count()===0,mode+' NPC quest hides complete volume menu');
  check(await p.locator('.plf-journal').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' scoped quest fits viewport');
  await p.screenshot({path:path.join(out,mode+'-sequel.png')});
  await p.getByRole('button',{name:'接受續作委託並保存',exact:true}).click();
  check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).accepted,q.id),mode+' filtered offer still accepts and saves');
  await talk(p,campaign.start,campaign.startMap);
  check(await p.locator('#pl-service').getByRole('button',{name:new RegExp(q.title)}).count()===0,mode+' accepted quest no longer appears in contact offers');
  const report=await p.evaluate(id=>{const v=PixelLongformSystem.view(gameState,id),node=v.quest.steps.find(n=>n.type==='report');gameState.pixelStory.longform.quests[id]={...v.record,cursorId:node.id};return {npc:id+':'+node.targetId,map:node.mapId,label:node.label};},q.id);
  await talk(p,report.npc,report.map);
  await p.getByRole('button',{name:'續作 · '+report.label+' · 主線 ? 可回報',exact:true}).click();
  check(await p.locator('[data-quest]').count()===1&&await p.locator('.plf-volumes').count()===0,mode+' report NPC shows only its current quest');
  check(await p.locator('.plf-actions').count()===1,mode+' report dialogue remains available');
  await p.evaluate(()=>{const c=PixelLongformSystem.campaign(gameState);gameState.pixelStory.longform.quests=Object.fromEntries(c.quests.map(q=>[q.id,{accepted:true,complete:true}]));});
  await talk(p,campaign.start,campaign.startMap);
  check(await p.locator('#pl-service').getByRole('button',{name:/^續作 · /}).count()===0,mode+' completed contact shows no quest catalogue');
  await visitService(p,'longform');
  check(await p.locator('.plf-volumes button').count()===12,mode+' independent journal retains all volumes');
  await context.close();
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS NPC quest menu '+results.length);
}finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
