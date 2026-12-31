'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const {create}=require('./pixel-combat-audit-helpers.cjs');
const t=create(),h=t.h;
const data={rewards:{exp:101,gold:[101,101],materials:{enhanceStone:5,reforgeStone:7}},firstClear:{gold:20,shards:3,materials:{enhanceStone:2}}};
for(const [id,mult]of [['easy',1],['normal',1],['hard',1.25],['hell',1.5]]){
 t.state('護法真君',1,id);
 const M=vm.runInContext('Math',h.context),random=M.random;M.random=()=>.999;let r;try{r=h.context.audit.calculateDungeonRewards(data,true,{gameDifficulty:id});}finally{M.random=random;}
 assert.equal(r.exp,Math.floor(101*mult));assert.equal(r.gold,Math.floor(101*mult)+20);
 assert.equal(r.materials.enhanceStone,Math.floor(5*mult)+2);assert.equal(r.materials.reforgeStone,Math.floor(7*mult));assert.equal(r.shards,3);
 const migrated=h.context.audit.migrateGameData(JSON.parse(JSON.stringify(h.api.getState())));assert.equal(migrated.gameDifficulty,id);
}
// 深淵的神話機率：每件各自擲一次，中了升為神話階；沒設機率的維持原品階。
{t.state('護法真君',1,'normal');const M=vm.runInContext('Math',h.context),random=M.random,gear={rewards:{exp:1,equipment:{rarity:'legendary',count:3,mythicChance:.5}}};
 try{M.random=()=>.49;assert.deepEqual(Array.from(h.context.audit.calculateDungeonRewards(gear,false,{}).equipment,i=>i.rarity),['mythic','mythic','mythic']);
  M.random=()=>.51;assert.deepEqual(Array.from(h.context.audit.calculateDungeonRewards(gear,false,{}).equipment,i=>i.rarity),['legendary','legendary','legendary']);
  delete gear.rewards.equipment.mythicChance;M.random=()=>0;assert.deepEqual(Array.from(h.context.audit.calculateDungeonRewards(gear,false,{}).equipment,i=>i.rarity),['legendary','legendary','legendary']);}finally{M.random=random;}}
// Saved legacy encounters keep ordinary payouts even after the role picks hell.
const s=t.state('護法真君',1,'hell');s.pixelBattle={phase:'combat'};
assert.equal(vm.runInContext('scaleGameBattleReward(100)',h.context),100);
s.pixelBattle.gameDifficulty='hell';assert.equal(vm.runInContext('scaleGameBattleReward(100)',h.context),150);
assert.equal(vm.runInContext("scaleGameBattleReward(100,{gameDifficulty:'hard'})",h.context),125);
const fresh={hp:100,maxHp:100,atk:40};h.context.PixelGameDifficulty.applyEnemy(fresh,'hell');const saved=JSON.parse(JSON.stringify(fresh));saved.hp=11;
const cancel=h.api.battle(saved,()=>{},()=>{},{resumeActiveEncounter:true,rng:()=>.5});
assert.equal(saved.hp,11);assert.equal(saved.maxHp,165);assert.equal(saved.atk,60);if(typeof cancel==='function')cancel();
console.log('PASS difficulty rewards: first-clear exclusions, migration, legacy payouts and resume without rescaling');
