'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/battle-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(v,t){assert.ok(v,t);checks.push(t);}
async function setup(p){
 await p.goto('http://127.0.0.1:8322');await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','野外交戰驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
}
// All fixture changes are confined to a fresh browser context, never the user's profile.
const {field,walk}=require('./pixel-encounter-helpers.cjs');
async function start(p){await walk(p);}
async function fits(p,label){check(await p.locator('#pb-screen').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' panel fits');check(await p.locator('.pb-footer button').last().evaluate(n=>{const r=n.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.height>=44;}),label+' action fits and touch target');}
async function surrender(p){await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.waitForFunction(()=>PixelBattle.phase==='result');}
(async()=>{const b=await chromium.launch();try{
for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{console.log('DIALOG',d.message());await d.dismiss();});
 await setup(p);await p.clock.install();check(await p.locator('#pw-encounter').count()===0,mode+' manual encounter button removed');await field(p);
 await p.screenshot({path:path.join(out,mode+'-map.png')});const original=await p.evaluate(()=>({ap:gameState.player.ap,pos:PixelWorld.getSnapshot().position}));await start(p);original.pos=await p.evaluate(()=>PixelWorld.getSnapshot().position);
 check(await p.evaluate(ap=>gameState.player.ap===ap-1,original.ap),mode+' one AP consumed');await fits(p,mode);
 await p.waitForFunction(()=>document.querySelector('.pb-figure img').complete&&document.querySelector('.pb-figure img').naturalWidth>0);
 await p.screenshot({path:path.join(out,mode+'-combat.png')});await p.keyboard.press('ArrowRight');await p.keyboard.press('m');await p.keyboard.press('Escape');
 check(await p.evaluate(pos=>JSON.stringify(PixelWorld.getSnapshot().position)===JSON.stringify(pos)&&PixelBattle.phase==='combat'&&!gameState.autoExplore&&!!PixelSlotsUI.blocked()&&startAutoExplore()===false,original.pos),mode+' movement menus idle and slots blocked');
 await surrender(p);check(await p.evaluate(()=>gameState.pixelWorld.mapId==='village'&&gameState.battleProgress===0&&gameState.player.hp>0&&!gameState.activeEncounter),mode+' defeat resets and returns village');
 await fits(p,mode+' result');await p.screenshot({path:path.join(out,mode+'-defeat.png')});await p.getByRole('button',{name:'返回青禾村',exact:true}).click();check(await p.evaluate(()=>PixelWorld.active&&PixelWorld.getSnapshot().mapId==='village'&&!PixelBattle.active),mode+' village playable after result');
 if(mode==='desktop'){
  await field(p);await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;gameState.player.ap=50;});await start(p);
  const before=await p.evaluate(()=>{persistGameSnapshot();return {ap:gameState.player.ap,id:gameState.activeEncounter.enemySnapshot.catalogId};});await p.reload();await p.clock.resume();await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');
  check(await p.evaluate(x=>gameState.player.ap===x.ap&&gameState.activeEncounter.enemySnapshot.catalogId===x.id&&!gameState.autoExplore,before),'refresh resumes same enemy without AP cost');await surrender(p);
  const receipt=await p.evaluate(()=>({ap:gameState.player.ap,hp:gameState.player.hp,kills:gameState.stats.kills,receipt:JSON.stringify(gameState.pixelBattle)}));await p.reload();await p.clock.resume();await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');check(await p.evaluate(x=>gameState.player.ap===x.ap&&gameState.stats.kills===x.kills&&JSON.stringify(gameState.pixelBattle)===x.receipt,receipt),'defeat receipt reload no duplicate settlement');await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await p.waitForFunction(()=>window.PixelWorld?.active);
  await field(p);await p.evaluate(()=>{gameState.player.ap=0;gameState.player.hp=0;});check(await p.evaluate(()=>PixelBattle.encounter()===false&&PixelBattle.phase==='closed'&&gameState.player.ap===0),'no HP cannot start');
  await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;});check(await p.evaluate(()=>PixelBattle.encounter()===true&&PixelBattle.phase==='combat'&&gameState.player.ap===0&&gameState.pixelBattle.paidAp===0&&gameState.pixelBattle.fatigued===true),'zero AP starts a fatigued fight without AP cost');await surrender(p);await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await p.waitForFunction(()=>window.PixelWorld?.active&&PixelBattle.phase==='closed');await field(p);
  await p.evaluate(()=>{gameState.player.ap=40;gameState.player.hp=gameState.player.maxHp;window.savedPut=storage.setItem;storage.setItem=()=>{throw new Error('QA storage full');};});check(await p.evaluate(()=>PixelBattle.encounter()===false&&PixelBattle.phase==='closed'&&gameState.player.ap===40&&!gameState.pixelBattle),'failed start save rolls back AP');await p.evaluate(()=>{storage.setItem=window.savedPut;});await start(p);
  await p.locator('.atb-auto').click();
  // Let the real combat engine resolve a deterministic victory with a test-only attack boost.
  const kills=await p.evaluate(()=>{gameState.player.equipment.weapon={id:'qa-blade',name:'驗收武器',type:'weapon',rarity:'common',level:1,atk:1000000,hp:1000000,speed:200};recalculateStats();gameState.player.hp=gameState.player.maxHp;return gameState.stats.kills;});await p.clock.runFor(5000);await p.waitForFunction(()=>PixelBattle.phase==='result',{},{timeout:30000});
  check(await p.evaluate(k=>gameState.stats.kills===k+1&&gameState.pixelBattle.outcome==='victory'&&gameState.pixelBattle.rewards.length>0,kills),'original victory rewards and kill exactly once');await p.screenshot({path:path.join(out,'desktop-victory.png')});
  const won=await p.evaluate(()=>({gold:gameState.player.gold,kills:gameState.stats.kills,ap:gameState.player.ap,regen:gameState.apRegenTime,inv:JSON.stringify(gameState.inventory.map(i=>[i.id,i.quantity||1]))}));await p.reload();await p.clock.resume();await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');
  check(await p.evaluate(x=>{
   // A slow reload may cross a two-minute AP tick. Only allow ticks recorded by the recovery clock.
   const elapsed=gameState.apRegenTime-x.regen;
   const expectedAp=Math.min(gameState.player.maxAp,x.ap+Math.floor(elapsed/120000));
   return elapsed>=0&&gameState.player.ap===expectedAp&&gameState.player.gold===x.gold&&gameState.stats.kills===x.kills&&JSON.stringify(gameState.inventory.map(i=>[i.id,i.quantity||1]))===x.inv;
  },won),'victory receipt reload never repeats rewards');await p.getByRole('button',{name:'返回原地',exact:true}).click();await p.waitForFunction(()=>window.PixelWorld?.active);
  await start(p);await p.evaluate(()=>{window.savedPut=storage.setItem;storage.setItem=()=>{throw new Error('QA settlement full');};});await surrender(p);check(await p.getByRole('button',{name:'重試保存',exact:true}).isVisible(),'failed settlement stays on receipt');await p.evaluate(()=>{storage.setItem=window.savedPut;});await p.getByRole('button',{name:'重試保存',exact:true}).click();await p.getByRole('button',{name:'返回青禾村',exact:true}).click();check(await p.evaluate(()=>!PixelBattle.active),'settlement retry succeeds');
 }
 await c.close();console.log(mode+' passed');
}
check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS battle '+checks.length);
}finally{await b.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
