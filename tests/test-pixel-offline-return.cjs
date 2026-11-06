'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/offline-return-qa');fs.mkdirSync(out,{recursive:true});
const report={checks:[],errors:[],cases:[],limitation:'Isolated Chromium saves and clock advancement; desktop and touch viewport simulation, not a physical phone.'};
const check=(ok,label)=>{report.checks.push({ok:!!ok,label});console.log((ok?'PASS ':'FAIL ')+label);};
async function load(p){await p.locator('#load-game-btn').click();await p.waitForFunction(()=>window.PixelWorld?.active);}
async function main(){
 const browser=await chromium.launch();
 try{
  const setup=await browser.newContext(),p=await setup.newPage();p.on('dialog',d=>d.accept());await fresh(p);
  const seed=await p.evaluate(()=>{saveGame();return {bundle:JSON.parse(localStorage.getItem(PixelSaveSlots.KEY)),time:Date.now()};});await setup.close();
  for(const mode of ['desktop','mobile'])for(const kind of ['normal','new-title','below-threshold']){
   const label=mode+'/'+kind,bundle=structuredClone(seed.bundle),state=bundle.slots[bundle.activeId];
   if(kind==='new-title'){state.stats.kills=10;state.titles.claimable=[];}
   const elapsed=kind==='below-threshold'?29*60000:2*3600000;
   const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:900}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),q=await context.newPage();
   q.on('dialog',d=>d.accept());q.on('pageerror',e=>report.errors.push(e.message));
   try{
    await q.clock.install({time:new Date(seed.time+elapsed)});await q.clock.pauseAt(new Date(seed.time+elapsed));
    await q.addInitScript(bundle=>{if(!localStorage.getItem('pixel_rpg_game_save'))localStorage.setItem('pixel_rpg_game_save',JSON.stringify(bundle));},bundle);
    await q.addLocatorHandler(q.locator('#pixel-opening[open]'),()=>q.locator('#po-film-skip').click());
    await q.goto('http://127.0.0.1:8322');await load(q);
    const result=await q.evaluate(()=>({receipt:gameState.offline.pendingRewards,gold:gameState.player.gold,stats:gameState.offline.stats,claimable:gameState.titles.claimable,notice:document.getElementById('pw-message').textContent,dialog:PixelJourney.active}));report.cases.push({label,...result});
    check(result.gold===state.player.gold&&result.stats.claimCount===state.offline.stats.claimCount,label+' return does not auto-grant rewards');
    check(!result.dialog,label+' map remains usable without a forced reward modal');
    if(kind==='below-threshold'){check(!result.receipt&&!result.notice.includes('離線收益'),label+' under thirty minutes has no reward or misleading notice');continue;}
    check(result.receipt?.offlineHours===2&&result.receipt?.offlineTime===elapsed,label+' real load preserves two hours before any title save');
    check(result.notice.includes('離線收益')&&result.notice.includes('客舍'),label+' return visibly directs pending rewards to inn');
    if(kind==='new-title')check(result.claimable.includes('newbie_adventurer'),label+' title audit still runs');
    if(!result.receipt)continue;
    check(await q.locator('#pw-message').evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1;}),label+' reward notice fits viewport');
    check(await q.evaluate(()=>claimOfflineRewards()===false),label+' remote reward claim remains blocked');
    await q.reload();await load(q);
    check(await q.evaluate(receipt=>JSON.stringify(gameState.offline.pendingRewards)===JSON.stringify(receipt),result.receipt),label+' reload preserves the exact unclaimed receipt');
    check(await q.evaluate(()=>document.getElementById('pw-message').textContent.includes('離線收益')),label+' reentry reminds about pending rewards');
    await q.screenshot({path:path.join(out,label.replace('/','-')+'-pending.png')});
    await visitService(q,'offline');
    check(await q.getByRole('button',{name:'領取全部離線收益',exact:true}).isVisible(),label+' actual inn NPC exposes claim');
    await q.evaluate(()=>{window.offlineReturnBefore=JSON.stringify(gameState);window.offlineReturnPut=storage.setItem;storage.setItem=()=>{throw Error('Offline return QA write failure');};});
    await q.getByRole('button',{name:'領取全部離線收益',exact:true}).click();
    check(await q.evaluate(()=>JSON.stringify(gameState)===offlineReturnBefore),label+' failed claim save restores all state and receipt');
    await q.evaluate(()=>storage.setItem=offlineReturnPut);
    await q.getByRole('button',{name:'領取全部離線收益',exact:true}).dblclick();
    const settled=await q.evaluate(()=>({gold:gameState.player.gold,stats:gameState.offline.stats,pending:gameState.offline.pendingRewards,claimed:gameState.offline.rewardsClaimed}));
    check(settled.gold===result.gold+result.receipt.goldReward&&settled.stats.claimCount===result.stats.claimCount+1,label+' retry and double click award exactly once');
    check(!settled.pending&&settled.claimed,label+' successful claim clears pending receipt');
    await q.reload();await load(q);
    check(await q.evaluate(gold=>gameState.player.gold===gold&&!gameState.offline.pendingRewards&&!document.getElementById('pw-message').textContent.includes('離線收益'),settled.gold),label+' settled reload neither repeats reward nor shows stale reminder');
   }finally{await context.close();}
  }
  check(report.errors.length===0,'no browser script errors');report.status=report.checks.every(c=>c.ok)?'PASS':'FAIL';
  assert.equal(report.status,'PASS');console.log('PASS offline return '+report.checks.length+' checks');
 }finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
