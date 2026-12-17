'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/battle-qa'),checks=[],errors=[];
function check(v,t){assert.ok(v,t);checks.push(t);}
(async()=>{const b=await chromium.launch();try{
 for(const role of ['護法真君','狂戰真君','影殺真君','道法真君','鐵壁真君','劍仙真君','鏈甲真君','靈智真君','雲霄真君']){
  const c=await b.newContext({viewport:{width:1280,height:800}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8322');await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','職業戰鬥驗收');await p.getByRole('button',{name:role,exact:true}).click();await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);await walk(p);
  check(await p.evaluate(()=>gameState.player.ap===99&&gameState.player.classCombat&&isBattleInProgress),role+' movement enters one battle and original class runtime');
  check(await p.locator('.pb-player h2').textContent().then(t=>t.includes(role)),role+' correct class presentation');
  if(role==='護法真君'){
   await p.locator('.atb-auto').click();
   // Persisted test equipment, full inventory, and failed result write: original settlement only.
   await p.evaluate(()=>{gameState.player.equipment.weapon={id:'qa',name:'驗收武器',type:'weapon',level:1,rarity:'common',atk:1000000,hp:1000000,speed:200};recalculateStats();gameState.player.hp=gameState.player.maxHp;gameState.maxInventory=1;window.oldPut=storage.setItem;storage.setItem=()=>{throw new Error('QA result quota');};});
    await p.clock.runFor(5000);await p.waitForFunction(()=>PixelBattle.phase==='result',null,{timeout:30000});check(await p.getByRole('button',{name:'重試保存',exact:true}).isVisible(),'victory save failure holds receipt');
   check(await p.evaluate(()=>gameState.pixelBattle.outcome==='victory'&&gameState.inventory.length<=gameState.maxInventory&&gameState.stats.kills===1),'full bag original capacity rule and one victory');
   const awarded=await p.evaluate(()=>({gold:gameState.player.gold,exp:gameState.player.exp,kills:gameState.stats.kills}));await p.evaluate(()=>{storage.setItem=oldPut;});await p.getByRole('button',{name:'重試保存',exact:true}).dblclick();
   check(await p.evaluate(x=>gameState.player.gold===x.gold&&gameState.player.exp===x.exp&&gameState.stats.kills===x.kills,awarded),'repeated save retries do not rerun awards');
   if(await p.getByRole('button',{name:'返回原地',exact:true}).isVisible())await p.getByRole('button',{name:'返回原地',exact:true}).click();
   check(await p.evaluate(()=>PixelWorld.active&&PixelWorld.getSnapshot().mapId==='azure_foothills'),'victory returns same field');
  }else{
   await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.getByRole('button',{name:'返回青禾村',exact:true}).click();
   check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='village'&&gameState.player.hp>0),role+' surrender and recovery');
  }
  await c.close();console.log(role+' passed');
 }
 check(!errors.length,'no compatibility runtime errors');fs.writeFileSync(path.join(out,'compatibility.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS battle compatibility '+checks.length);
}finally{await b.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'compatibility-failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));process.exitCode=1;});
