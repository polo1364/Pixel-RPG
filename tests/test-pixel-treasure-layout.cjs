'use strict';
const {pageCount,currentPage,goToPage}=require('./pixel-pager-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{setup}=require('./test-pixel-treasure-browser.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const {inspect}=require('./test-pixel-pages-browser.cjs');
const out=path.resolve(__dirname,'../tmp/treasure-layout');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
async function visibleControl(p,name){
 const control=p.getByRole('button',{name,exact:true});
 assert.equal(await control.count(),1,name+' unique');
 const visible=await control.evaluate(n=>{
  const r=n.getBoundingClientRect();if(r.width<1||r.height<1||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)return false;
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n===hit||n.contains(hit);
 });assert.ok(visible,name+' directly reachable without paging');
}
async function snapshot(p,mode,state,controls){
 await p.clock.runFor(100);
 await p.screenshot({path:path.join(out,mode+'-'+state+'.png')});
 for(const name of controls)await visibleControl(p,name);
 assert.equal(await p.locator('.ptr-history').count(),0,'active chest hides NPC history');
 assert.equal(await p.getByRole('button',{name:/^(整理行囊|繼續探索|暫不開啟)$/}).count(),0,'bottom buttons removed');
 assert.ok(await p.locator('.pcs-chest').evaluate(n=>n.offsetHeight>=150&&n.offsetWidth>=150),'large chest art');
 assert.ok(await p.locator('.pcs-stage').evaluate(n=>[...n.querySelectorAll('h3,.pcs-chest,.pcs-card,.pcs-outcome,.ptr-odds,.pcs-hint')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;})),'whole stage on one screen');
 const previous=await currentPage(p,'.ptr-ledger'),count=await pageCount(p,'.ptr-ledger');
 for(let i=0;i<count;i++){
  if(count>1)await goToPage(p,'.ptr-ledger',i);
  const layout=await inspect(p,state+'-'+i,mode);assert.deepEqual(layout.bad,[],mode+' '+state+' page '+i);
  for(const name of controls)await visibleControl(p,name);
 }
 if(count>1)await goToPage(p,'.ptr-ledger',previous);
 results.push(mode+' '+state);console.log(results.at(-1));
}
async function main(){let browser;try{
 for(const[mode,width,height]of[['reported',1209,919],['desktop',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
  // 無頭瀏覽器跑久了分頁偶爾會崩潰；每種版面用全新的瀏覽器，互不累積。
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);
  for(const type of ['reward','empty','penalty']){
   await setup(p,type,null,'village',type==='reward');await p.keyboard.press('e');
   await snapshot(p,mode,type+'-pending',['開啟寶箱','返回地圖']);
   await p.keyboard.press('ArrowDown');assert.ok(await p.getByRole('button',{name:'開啟寶箱',exact:true}).evaluate(n=>n===document.activeElement),'keyboard starts at primary action');
   await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();
   assert.equal(await p.locator('.pcs-stage.is-playing').count(),1,'opening animation plays');await p.locator('.pcs-stage:not(.is-playing)').waitFor();
   await snapshot(p,mode,type+'-result',['返回地圖']);
   assert.ok(await p.evaluate(()=>gameState.pixelTreasure.history.length===1&&!gameState.pixelTreasure.pending),'single settlement');
   if(type==='reward'){
    assert.ok(await p.locator('.pcs-rays').evaluate(n=>n.offsetWidth>200&&Number(getComputedStyle(n).opacity)>.3),'reward light rays visible');
    assert.ok(await p.evaluate(()=>{const c=document.querySelector('.pcs-chest').getBoundingClientRect(),b=document.querySelector('.pcs-burst').getBoundingClientRect();return Math.abs(c.x+c.width/2-b.x)<2;}),'burst centred on chest');
    await p.locator('.ptr-reward').first().focus();await p.locator('.ptr-reward').first().click();
    await snapshot(p,mode,'reward-details',['收起']);
    await p.getByRole('button',{name:'收起',exact:true}).focus();await p.getByRole('button',{name:'收起',exact:true}).click();
   }
   await p.locator('.pcs-hint').click();assert.equal(await p.locator('#pj-panel').evaluate(n=>n.open),false,'return to map');
  }
  await setup(p,'reward');await p.keyboard.press('e');await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();await p.locator('.pcs-head').click();
  assert.equal(await p.locator('.pcs-stage.is-playing').count(),0,'click skips animation');assert.ok(await p.locator('#pj-panel').evaluate(n=>n.open),'skip keeps rewards on screen');await p.waitForTimeout(550);await p.locator('.pcs-hint').click();assert.equal(await p.locator('#pj-panel').evaluate(n=>n.open),false,'second click returns');
  await setup(p);await p.keyboard.press('e');await p.getByRole('button',{name:'返回地圖',exact:true}).click();assert.equal(await p.evaluate(()=>gameState.pixelTreasure.history.length),0,'dismiss does not settle');
  await p.keyboard.press('e');await p.evaluate(()=>{window.qaPut=storage.setItem;storage.setItem=()=>{throw Error('layout QA failed save');};});
  await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();await snapshot(p,mode,'save-retry',['重試保存與結算']);
  await p.evaluate(()=>storage.setItem=qaPut);await p.getByRole('button',{name:'重試保存與結算',exact:true}).click();await p.locator('.pcs-stage[data-state=opened]:not(.is-playing)').waitFor();await snapshot(p,mode,'saved',['返回地圖']);
  await visitService(p,'treasure');assert.equal(await p.locator('.ptr-history').count(),1,'history retained at NPC');
  await context.close();await browser.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
}finally{await browser?.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
