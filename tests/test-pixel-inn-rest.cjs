'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/inn-rest-qa');fs.mkdirSync(out,{recursive:true});const checks=[],errors=[];
function check(v,m){assert.ok(v,m);checks.push(m);}
async function approach(p,cdp,mapId,bedIndex){
 await p.evaluate(({mapId,bedIndex})=>{PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(mapId),c),beds=map.stations.filter(s=>s.id.startsWith('bed:')),bed=beds[bedIndex];gameState.pixelWorld={version:1,mapId,position:{x:(bed.x+.5)*32,y:(bed.y+2.5)*32},facing:'up',spawnId:'village'};PixelWorld.enter();},{mapId,bedIndex});
 if(cdp){const r=await p.locator('[data-direction=up]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await p.clock.runFor(400);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 else{await p.locator('#pw-canvas').focus();await p.keyboard.down('ArrowUp');await p.clock.runFor(400);await p.keyboard.up('ArrowUp');}
 check(await p.evaluate(()=>PixelWorld.getSnapshot().nearStation?.startsWith('bed:')),mapId+' bed approached by input');
}
async function press(p,cdp){if(cdp)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');}
async function pick(p,cdp,selector){const n=p.locator(selector);if(cdp)await n.tap();else await n.click();}
// 床邊互動現在先開「客舍歇息」選單；原本的一鍵休息等於再點「只休息」。
async function interact(p,cdp){await press(p,cdp);if(await p.locator('#pw-dialog .pw-rest-plain').isVisible())await pick(p,cdp,'#pw-dialog .pw-rest-plain');}
const probe=p=>p.evaluate(()=>{gameState.gambler||=getGamblerState();const c=getGameClock();return {played:c.played,index:c.index,treasure:JSON.stringify(gameState.pixelTreasure),curios:JSON.stringify(PixelLife.curiosVisit()),free:getGamblerFreeWait(gameState.gambler),left:getRestSkipLeft(),save:localStorage.getItem('pixel_rpg_game_save')};});
const same=(a,b)=>a.played===b.played&&a.treasure===b.treasure&&a.curios===b.curios&&a.free===b.free;
async function wounded(p){return p.evaluate(()=>{gameState.player.hp=7;gameState.player.ap=31;gameState.player.gold=0;PixelBattle.updateMapHUD();return {inventory:JSON.stringify(gameState.inventory),exp:gameState.player.exp,map:PixelWorld.getSnapshot().mapId};});}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const c=await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage(),cdp=mode==='desktop'?null:await c.newCDPSession(p);p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 // 橘團 wanders past the beds and takes E first; this loop is about resting, so keep her out of reach.
 await p.evaluate(()=>{window.innNearby=PixelLife.nearby;PixelLife.nearby=()=>null;});
 for(const bedIndex of [0,1]){
  await approach(p,cdp,'interior/village/inn',bedIndex);const before=await wounded(p);await interact(p,cdp);
  check(await p.evaluate(ap=>gameState.player.hp===gameState.player.maxHp&&gameState.player.gold===0&&gameState.player.ap===ap,bedIndex===0?61:31),mode+' bed '+bedIndex+' fully heals without gold; only the first rest of the day restores 30 AP');
  check(await p.evaluate(b=>JSON.stringify(gameState.inventory)===b.inventory&&gameState.player.exp===b.exp&&PixelWorld.getSnapshot().mapId===b.map,before),mode+' rest does not grant items/XP or teleport');
  check(await p.locator('#pw-message').innerText().then(t=>t.includes('免費休息完成')&&t.includes('進度已保存')),mode+' rest success visible');
  check(await p.locator('#pw-hp-bar').evaluate(n=>n.value===100),mode+' HP bar refreshes immediately');
  const saved=await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));await interact(p,cdp);await interact(p,cdp);
  check(await p.evaluate(raw=>gameState.player.hp===gameState.player.maxHp&&localStorage.getItem('pixel_rpg_game_save')===raw,saved),mode+' repeated full-health interaction is a no-op');
 }
 await p.evaluate(()=>{PixelLife.nearby=window.innNearby;});
 await p.evaluate(async()=>{await Promise.all([PixelWorldRenderer.interiorTiles,PixelWorldRenderer.interiorProps].map(i=>i.decode()));});await p.screenshot({path:path.join(out,mode+'.png'),animations:'disabled'});
 await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check(await p.evaluate(()=>gameState.player.hp===gameState.player.maxHp&&PixelWorld.getSnapshot().mapId==='interior/village/inn'),mode+' load preserves healed HP and inn position');
 await approach(p,cdp,'interior/town/inn',0);await wounded(p);await interact(p,cdp);check(await p.evaluate(()=>gameState.player.hp===7&&gameState.player.gold===0)&&await p.locator('#pw-message').innerText().then(t=>t.includes('此處僅提供住宿登記')),mode+' other inn waits for pricing without healing or charge');
 if(mode!=='portrait'){
  await approach(p,cdp,'interior/village/inn',0);await wounded(p);
  await p.evaluate(()=>{gameState.gambler||=getGamblerState();gameState.gambler.freeRollAvailable=false;gameState.gambler.lastFreeRollPlayed=getGameClock().played-60000;});
  const a=await probe(p);check(a.left===3&&a.free>0&&a.treasure&&a.curios,mode+' rest skip starts with 3 uses and a running free-roll wait');
  await press(p,cdp);const grid=p.locator('#pw-dialog .pw-rest-grid button');
  check(await grid.count()===12&&await p.locator('#pw-dialog').evaluate(n=>n.scrollHeight<=n.clientHeight+1&&n.getBoundingClientRect().bottom<=innerHeight+1),mode+' rest menu lists twelve shichen without scrolling');
  check(await grid.evaluateAll((n,i)=>n.every((b,k)=>Number(b.dataset.restIndex)===i+k+1&&!b.disabled),a.index),mode+' rest menu offers the next twelve shichen in order');
  const target=a.index+5;await pick(p,cdp,`#pw-dialog [data-rest-index="${target}"]`);const b=await probe(p);
  check(b.index===target&&b.left===2&&await p.evaluate(()=>gameState.player.hp===gameState.player.maxHp),mode+' rest skip jumps to the chosen shichen, heals and uses one daily count');
  check(same(a,b),mode+' rest skip leaves played time, treasure period, curios merchant and free-roll wait untouched');
  check(b.save!==a.save&&b.save.includes('"rested":'+await p.evaluate(()=>gameState.gameClock.rested))&&await p.locator('#pw-message').innerText().then(t=>t.includes('一覺睡到')&&t.includes('今日還可 2 次')),mode+' rest skip saves and reports the remaining count');
  check(await p.locator('#pw-shichen').innerText()===await p.evaluate(()=>getCurrentTimeCycle().name+'時'),mode+' map HUD shows the new shichen');
  if(mode==='desktop'){
   await wounded(p);await p.evaluate(()=>{window.originalSkipSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='pixel_rpg_game_save')throw Error('test quota');return originalSkipSet.call(this,k,v);};});
   await press(p,null);await pick(p,null,`#pw-dialog [data-rest-index="${target+1}"]`);const f=await probe(p);await p.evaluate(()=>{Storage.prototype.setItem=originalSkipSet;});
   check(f.index===target&&f.left===2&&await p.evaluate(()=>gameState.player.hp===7)&&await p.locator('#pw-message').innerText().then(t=>t.includes('存檔失敗')),'rest skip save failure rolls back shichen, count and healing');
  }
  for(const k of [1,2]){await press(p,cdp);await pick(p,cdp,`#pw-dialog [data-rest-index="${target+k}"]`);}
  const d=await probe(p);check(d.index===target+2&&d.left===0&&same(a,d),mode+' three rest skips exhaust the daily count without moving treasure or merchant');
  await press(p,cdp);check(await grid.evaluateAll(n=>n.length===12&&n.every(b=>b.disabled))&&await p.locator('#pw-dialog .pw-rest-plain').isEnabled(),mode+' exhausted rest skip disables shichen buttons but keeps plain rest');
  check(await p.evaluate(i=>restSkipTo(i+1)===false&&getGameClock().index===i,d.index),mode+' exhausted rest skip is refused by the rule itself');
  await pick(p,cdp,'#pw-dialog .pw-rest-plain');
  check(await p.evaluate(()=>{gameState.restSkip.day-=86400000;return getRestSkipLeft();})===3,mode+' rest skip count resets on the next real day');
 }
 if(mode==='desktop'){
  await approach(p,null,'interior/village/inn',0);await wounded(p);
  await p.evaluate(()=>{window.originalRestSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='pixel_rpg_game_save')throw Error('test quota');return originalRestSet.call(this,k,v);};});await interact(p,null);
  check(await p.evaluate(()=>gameState.player.hp===7)&&await p.locator('#pw-message').innerText().then(t=>t.includes('存檔失敗')),'save failure rolls back healing and reports failure');
  await p.evaluate(()=>{Storage.prototype.setItem=originalRestSet;});await interact(p,null);check(await p.evaluate(()=>gameState.player.hp===gameState.player.maxHp),'save retry heals successfully');
  await wounded(p);await p.evaluate(()=>{isBattleInProgress=true;});await interact(p,null);check(await p.evaluate(()=>gameState.player.hp===7),'battle prevents rest');await p.evaluate(()=>{isBattleInProgress=false;});
  await p.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'interior/village/inn',position:{x:528,y:560},facing:'down',spawnId:'village'};PixelWorld.enter();});await p.clock.runFor(20);await wounded(p);await p.keyboard.press('e');check(await p.evaluate(()=>gameState.player.hp===7),'cannot rest away from a bed');
 }
 await c.close();console.log(mode+' inn rest passed');
 }
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS inn rest '+checks.length);
}finally{await b.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));process.exitCode=1;});
