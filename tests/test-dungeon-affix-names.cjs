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
 console.log('PASS dungeon affix names '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
