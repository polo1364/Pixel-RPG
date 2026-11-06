'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,place}=require('./test-pixel-longform-browser.cjs');
const out=path.resolve(__dirname,'../tmp/longform-station-qa');
let checks=0;const errors=[];
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p,'護法真君');
  const fixture=await p.evaluate(()=>{
   const q=PixelLongformData.campaigns[0].quests[0],original=q.steps.find(n=>n.targetId==='inference');
   const current={id:q.id+'.deep-current-object',targetId:'deep-current-object',type:'event',mapId:original.mapId,position:[16,8],label:'補充調查中的目前物件',lines:['同一張核對臺接續新的調查。']};q.steps.push(current);
   gameState.pixelStory={completed:['guardian.ch10'],claimed:['guardian.ch10'],longform:{version:1,campaignId:'guardian',quests:{[q.id]:{accepted:true,cursorId:current.id,step:0}}}};
   return {q:q.id,current,original};
  });
  await place(p,fixture.current.mapId,fixture.current.targetId,'station');
  assert.equal(await p.locator('#pw-near').innerText(),fixture.current.label,mode+' shared table shows current pending event');checks++;
  assert.equal(await p.evaluate(()=>PixelWorld.getSnapshot().nearStation),fixture.current.targetId);checks++;
  await p.keyboard.press('e');assert.equal(await p.locator('.plf-page .plf-prose').first().innerText(),fixture.current.lines[0]);checks++;
  await p.keyboard.press('Escape');await p.evaluate(f=>{gameState.pixelStory.longform.quests[f.q].cursorId=f.original.id;},fixture);
  await place(p,fixture.original.mapId,fixture.original.targetId,'station');
  assert.equal(await p.locator('#pw-near').innerText(),fixture.original.label,mode+' returning to original cursor keeps original label');checks++;
  await context.close();
 }
 assert.equal(errors.length,0);checks++;fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors},null,2));console.log('PASS longform shared station '+checks+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
