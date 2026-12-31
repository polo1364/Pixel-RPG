'use strict';
// 一般副本每日詞綴：名稱不重複；反射與冰甲同一天抽到時反彈相加。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await fresh(p,'劍仙真君');
 const names=await p.evaluate(()=>Object.values(affixEffects).map(a=>a.name));
 check(new Set(names).size===names.length,'affix names are unique: '+names.join(','));
 await p.evaluate(()=>{gameState.player.level=100;gameState.player.ap=100;generateDailyDungeonEnemyConfig=()=>({affixes:['reflective','thorny','tough','resilient'],element:null});
  const scale=scaleDungeonEnemy;scaleDungeonEnemy=(...a)=>Object.assign(scale(...a),{atk:1});
  PixelServiceAccess.withContinuation('dungeons',()=>PixelDungeons.open('exp','easy'));});
 const traits=await p.locator('.pz-traits li').allTextContents();
 check(traits.length===4&&new Set(traits.map(t=>t.split('：')[0])).size===4,'dungeon page lists four distinct affix names: '+traits.join(' | '));
 check(traits.filter(t=>t.includes('疊加')).length===2,'both reflect affixes say they stack');
 await p.locator('[data-challenge]').click();await p.getByRole('button',{name:'確認挑戰',exact:true}).click();
 await p.waitForFunction(()=>gameState.activeEncounter?.enemySnapshot);
 const foe=await p.evaluate(()=>{const e=gameState.activeEncounter.enemySnapshot;return {reflect:e.affixEffects.reflect,affixes:e.affixes};});
 check(Math.abs(foe.reflect-.3)<1e-9,'reflective and thorny add up to 30% reflect: '+foe.reflect);
 check(foe.affixes.length===4,'all four affixes are on the enemy');
 check(!errors.length,'no runtime errors: '+errors.join(' | '));
 // 副本頁的「通關所得」要等於實際入帳：地獄難度 ×1.5、一個詞綴 ×1.2，靈材秘境簡單。
 {const q=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();q.on('pageerror',e=>errors.push(e.message));
  await q.addInitScript(()=>{if(!localStorage.getItem('pixel_rpg_settings'))localStorage.setItem('pixel_rpg_settings',JSON.stringify({version:1,nextGameDifficulty:'hell'}));});
  await fresh(q,'劍仙真君');await q.clock.install();
  check(await q.evaluate(()=>gameState.gameDifficulty==='hell'),'role is created on hell difficulty');
  await q.evaluate(()=>{gameState.player.level=100;gameState.player.ap=100;generateDailyDungeonEnemyConfig=()=>({affixes:['tough'],element:null});
   const scale=scaleDungeonEnemy;scaleDungeonEnemy=(...a)=>Object.assign(scale(...a),{atk:1});
   PixelServiceAccess.withContinuation('dungeons',()=>PixelDungeons.open('material','easy'));});
  const rows=async sel=>Object.fromEntries(await q.locator(sel+'>div').evaluateAll(ns=>ns.map(n=>[[...n.children].filter(c=>c.tagName==='SPAN').pop().textContent,n.querySelector('strong').textContent])));
  const shown=await rows('.pz-details>.pz-rewards'),first=await rows('.pz-first .pz-rewards');
  assert.deepEqual(shown,{'歷練':'810','靈石':'450–720','強化石':'12'});checks++;
  assert.deepEqual(first,{'裝備碎片':'18','強化石':'20'});checks++;
  check((await q.locator('.pz-bonus').textContent()).includes('×1.20、遊戲難度 ×1.50'),'caption names both multipliers');
  await q.locator('[data-challenge]').click();await q.getByRole('button',{name:'確認挑戰',exact:true}).click();
  await q.evaluate(()=>document.querySelector('.atb-auto[aria-pressed=false]')?.click());
  check(await q.evaluate(()=>PixelBattle.active&&gameState.pixelBattle?.challenge?.kind==='dungeon'),'dungeon battle started');
  for(let i=0;i<120&&!await q.evaluate(()=>PixelBattle.phase==='result');i++){await q.evaluate(()=>{gameState.player.atk=1e8;gameState.player.hp=gameState.player.maxHp;});await q.clock.runFor(400);}
  const got=await q.evaluate(()=>{const r=gameState.pixelBattle.challengeResult?.rewards;return r&&{outcome:gameState.pixelBattle.outcome,exp:r.exp-r.dailyExp,gold:r.gold-r.dailyGold,stone:r.materials.enhanceStone,shards:r.shards};});
  assert.deepEqual({...got,gold:got.gold>=450&&got.gold<=720},{outcome:'victory',exp:810,gold:true,stone:32,shards:18},'payout matches the page: '+JSON.stringify(got));checks++;
  await q.close();}
 check(!errors.length,'no runtime errors after payout: '+errors.join(' | '));
 console.log('PASS dungeon affix names '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
