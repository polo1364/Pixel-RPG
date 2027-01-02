'use strict';
// 天劫與心魔試煉的敵人強度看「已解鎖的最高區域＋自己的境界」，不看人站在哪一區或該區選的難度；
// 天劫倍率由設定的 1–10 倍換算成 1–3 倍，每一劫都比前一劫強。時辰秘境仍照所在區域。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch();try{const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('dialog',d=>d.dismiss());p.on('pageerror',e=>errors.push(e.message));await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','劫強度');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
const r=await p.evaluate(()=>{
    const pick=s=>[s.level,s.hp,s.atk,s.def],stats=(kind,d)=>pick(buildFixedChallengeEnemyStats(kind,{difficulty:d}));
    const mult=Object.values(TRIBULATION_CONFIG).map(tribulationEnemyDifficulty);
    const fresh={trib:stats('tribulation',1),heart:stats('heartDemon',1)};
    gameState.player.level=999;gameState.player.cultivation.realm='true_immortal';
    const top=REGIONS.length-1,unlocked=REGIONS.every((_,i)=>isRuntimeRegionUnlocked(i));
    const first=RegionWorldSystem.regions[0].id;
    gameState.region=0;gameState.regionDifficultyById={[first]:'qi_refining'};
    const low={trib:stats('tribulation',3),heart:stats('heartDemon',1),time:stats('timeDungeon')};
    gameState.region=top;
    const high={trib:stats('tribulation',3),heart:stats('heartDemon',1),time:stats('timeDungeon')};
    const expected=pick(CombatBalance.buildSpecialEncounterStats({challenge:'tribulation',regionIndex:top,anchorLevel:RegionWorldSystem.getRegionBalanceAnchor(top,0),realmIndex:CULTIVATION_REALMS.findIndex(x=>x.id==='true_immortal'),iterationCount:0,difficulty:3,variance:1}));
    return {mult,fresh,unlocked,low,high,expected,choice:gameState.regionDifficultyById[first]};
});
assert.equal(r.mult.length,17,'seventeen tribulations');
assert.equal(r.mult[0],1,'first tribulation is 1x');
assert.ok(Math.abs(r.mult.at(-1)-3)<1e-9,'last tribulation is 3x');
assert.ok(r.mult.every((v,i)=>i===0||v>r.mult[i-1]),'every tribulation is stronger than the one before');
assert.ok(r.mult.every(v=>v>=1&&v<=3+1e-9),'multipliers stay inside the 1-3x range the battle engine honours');
assert.deepEqual(r.fresh.trib,[1,519,9,1],'new character first tribulation unchanged');
assert.equal(r.unlocked,true,'fixture unlocks every region');
assert.deepEqual(r.low.trib,r.high.trib,'tribulation strength ignores where the player stands');
assert.deepEqual(r.low.heart,r.high.heart,'heart demon strength ignores where the player stands');
assert.deepEqual(r.low.trib,r.expected,'tribulation uses highest unlocked region and own realm');
assert.notDeepEqual(r.low.time,r.high.time,'time dungeon still follows the current region');
assert.equal(r.choice,'qi_refining','region difficulty choice is left untouched');
// 迭代後等級回 1，天劫仍照曾解鎖過的最高區域；紀錄要寫進存檔。
const it=await p.evaluate(()=>{const pick=s=>[s.level,s.hp,s.atk,s.def];gameState.region=0;const before=pick(buildFixedChallengeEnemyStats('tribulation',{difficulty:3}));gameState.player.level=999;delete gameState.player.cultivation.trialRegion;gameState.iteration.completedBosses=RegionWorldSystem.regions.map(x=>x.id);confirmIteration({native:true});const level=gameState.player.level,unlockedTop=isRuntimeRegionUnlocked(REGIONS.length-1),after=pick(buildFixedChallengeEnemyStats('tribulation',{difficulty:3}));return {before,after,level,unlockedTop,stored:gameState.player.cultivation.trialRegion,top:REGIONS.length-1,realm:gameState.player.cultivation.realm,saved:persistGameSnapshot({recordOfflineTime:false,silent:true})};});
assert.equal(it.level,1,'iteration resets level');assert.equal(it.unlockedTop,false,'top region is locked again after iteration');
assert.equal(it.realm,'true_immortal','realm survives iteration');
assert.equal(it.stored,it.top,'highest region ever unlocked is remembered through iteration');
assert.ok(it.after[0]>=it.before[0]&&it.after[2]>=it.before[2],'tribulation level and attack do not drop after iteration');
assert.equal(it.saved,true);await p.reload();await p.click('#po-film-skip').catch(()=>{});await p.waitForTimeout(500);const b=p.locator('#continue-game-btn, #load-game-btn').first();if(await b.count())await b.click().catch(()=>{});await p.waitForFunction(()=>window.PixelWorld?.active&&gameState.player?.name==='劫強度',null,{timeout:20000});
assert.equal(await p.evaluate(()=>gameState.player.cultivation.trialRegion),it.top,'record survives save and reload');
assert.deepEqual(errors,[],'no runtime errors');console.log('PASS tribulation strength 18');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
