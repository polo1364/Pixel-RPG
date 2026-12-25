'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,place,advanceLines}=require('./test-pixel-longform-browser.cjs');
const {isDeepStrictEqual}=require('node:util');
const out=path.resolve(__dirname,'../tmp/longform-qa'),checks=[],errors=[];
const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
async function rewardSnapshot(p){return p.evaluate(()=>{
 const inventory=gameState.inventory.map(i=>EquipmentElementSystem.normalizeElementItem(i)),values=()=>[gameState.player.gold,gameState.player.exp,gameState.stats.kills,inventory],raw=JSON.parse(JSON.stringify(values()));
 // Match only migrateGameData's absent zero defaults, on copies; keep every field.
 const equipmentTypes=['weapon','head','chest','gloves','legs','feet','ring','necklace','armor','accessory'];
 for(const item of inventory){delete item.baseName;delete item.catalogKey;if(equipmentTypes.includes(item.type)){if(item.hpRegen===undefined)item.hpRegen=0;if(item.expBonus===undefined)item.expBonus=0;}}
 return {raw,normalized:JSON.parse(JSON.stringify(values()))};
});}
(async()=>{const browser=await chromium.launch();try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p,'護法真君');
 const event=await p.evaluate(()=>{
  const c=PixelLongformSystem.campaign(gameState),q=c.quests.find(q=>q.id==='guardian.v02.m03'),n=q.steps.find(n=>n.type==='battle'),decision=q.steps.find(n=>n.type==='choice');
  gameState.pixelStory={completed:['guardian.ch10'],claimed:['guardian.ch10'],dialogue:{},longform:{version:1,campaignId:c.id,quests:{[q.prerequisite]:{complete:true},[q.id]:{accepted:true,step:q.steps.indexOf(n),cursorId:n.id,evidence:{kept:true},choices:{[decision.id]:'records'}}},receipts:{}}};
  gameState.player.level=135;gameState.player.cultivation.realm=CULTIVATION_REALMS.at(-1).id;gameState.player.atk=1e8;gameState.player.def=1e8;gameState.player.hp=gameState.player.maxHp=1e8;
  // Native set drops can omit the two zero defaults filled by migrateGameData.
  let seed=Math.imul(35,2654435761)>>>0;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const legacySet=generateItem('normal',null,rng,{regionIndex:1,level:135,realmId:CULTIVATION_REALMS[0].id});
  if(!legacySet?.isSet||legacySet.hpRegen!==undefined||legacySet.expBonus!==undefined)throw Error('Native set normalization fixture changed');gameState.inventory.push(legacySet);
  gameState.region=9;gameState.battleProgress=2;gameState.currentZodiacFloor=null;gameState.regionDifficultyById={[RegionWorldSystem.regions[1].id]:CULTIVATION_REALMS[0].id,[RegionWorldSystem.regions[9].id]:CULTIVATION_REALMS[1].id};
  return {questId:q.id,nodeId:n.id,mapId:n.mapId,targetId:n.targetId,nextNodeId:q.steps[q.steps.indexOf(n)+1].id,expectedRealm:CULTIVATION_REALMS[0].id};
 });
 await place(p,event.mapId,event.targetId,'station');await p.keyboard.press('e');await advanceLines(p);await p.evaluate(()=>PixelWorld.capturePosition());
 const before=await p.evaluate(()=>JSON.stringify(gameState));await p.evaluate(()=>{window.lfSet=storage.setItem;storage.setItem=()=>{throw Error('QA prepare failure');};});await p.getByRole('button',{name:'開始劇情交鋒',exact:true}).click();
 check(await p.evaluate(expected=>PixelBattle.phase==='closed'&&JSON.stringify(gameState)===expected,before),'failed battle preparation restores all state');await p.evaluate(()=>storage.setItem=lfSet);
 await p.getByRole('button',{name:'開始劇情交鋒',exact:true}).click();
 check(await p.evaluate(realm=>PixelBattle.phase==='combat'&&gameState.pixelBattle.challenge.regionIndex===1&&gameState.activeEncounter.enemySnapshot.realmDifficulty===realm&&gameState.region===9,event.expectedRealm),'cross-region battle uses target difficulty and preserves original region');
 await p.evaluate(()=>document.querySelector('.atb-auto[aria-pressed=false]')?.click());
 // 戰鬥每回合都會存檔，失敗會停下等重試；這裡只讓「結算」那次存檔失敗。
 const kills=await p.evaluate(()=>gameState.stats.kills);await p.evaluate(()=>{window.lfStored=storage.getItem(SAVE_KEY);storage.setItem=(...a)=>{if(gameState.pixelBattle?.phase==='result')throw Error('QA settlement failure');const r=lfSet.apply(storage,a);window.lfStored=storage.getItem(SAVE_KEY);return r;};});
 for(let i=0;i<180;i++){if(await p.evaluate(()=>PixelBattle.phase==='result'&&document.querySelector('#pb-screen').dataset.phase==='result'&&!document.querySelector('.pb-outcome').hidden))break;await p.clock.runFor(500);}
 check(await p.evaluate(()=>PixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='victory'),'actual original combat wins');
 check(await p.evaluate(()=>storage.getItem(SAVE_KEY)===lfStored),'failed settlement does not partially persist rewards or receipt');
 check(await p.getByRole('button',{name:'重試保存',exact:true}).count()===1,'failed settlement visibly requires retry');
 const rewards=await rewardSnapshot(p);
 await p.evaluate(()=>storage.setItem=lfSet);await p.getByRole('button',{name:'重試保存',exact:true}).click();check(await p.getByRole('button',{name:'返回續作記事',exact:true}).count()===1,'retry stores the existing settlement');
 check(isDeepStrictEqual((await rewardSnapshot(p)).raw,rewards.raw),'retry never repeats native rewards');
 check(await p.evaluate(kills=>gameState.stats.kills===kills+1&&gameState.region===9&&gameState.battleProgress===2&&gameState.currentZodiacFloor===null,kills),'one native kill preserves field and zodiac progress');
 await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');
 const reloadedRewards=await rewardSnapshot(p);
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'challenge-reload-diagnostic.json'),JSON.stringify({before:rewards.raw,after:reloadedRewards.raw,normalizedBefore:rewards.normalized,normalizedAfter:reloadedRewards.normalized},null,2));
 check(isDeepStrictEqual(reloadedRewards.normalized,rewards.normalized),'reloaded settled receipt never repeats rewards');
 await p.getByRole('button',{name:'返回續作記事',exact:true}).click();check(await p.evaluate(({questId,nextNodeId})=>PixelLongformSystem.view(gameState,questId).node.id===nextNodeId,event),'battle return continues the exact next event of the designated case');
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'challenge-results.json'),JSON.stringify({checks,errors,humanPlaytimeVerified:false},null,2));console.log('PASS longform native settlement failure and cross-region '+checks.length+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
