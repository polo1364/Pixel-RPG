'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module');
const Harness=require('../tmp/game-recalculate-harness.js');
// Reuse the existing production DOM/timer fixture; run the actual battle closure.
const filename=path.resolve(__dirname,'../tmp/combat-production-parity-harness.js');
const fixture=new Module(filename,module);fixture.filename=filename;fixture.paths=Module._nodeModulePaths(path.dirname(filename));
fixture._compile(fs.readFileSync(filename,'utf8')+'\nmodule.exports={...module.exports,installBattleEnvironment};',filename);
function rng(seed){let value=seed>>>0;return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};}
function create(){
 const h=Harness.bootProductionGame(),environment=fixture.exports.installBattleEnvironment(h);
 let now=0;h.context.performance.now=()=>now;
 vm.runInContext(`globalThis.audit={generateEnemy,REGIONS,MONSTERS,ELITE_MONSTERS,REGION_BOSSES,generateEquipmentByRarity,
  calculateDungeonRewards,settleDungeonBattle,settleTimeCycleDungeon,migrateGameData,SkillResetSystem,createActiveEncounterSnapshot,
  tryTriggerPlayerSkill,buildStarterPackRewards,commitStarterPackRewards,equipItem,getPlayerEquipmentSlot,getPlayerEquipmentDropContext,
  getState:()=>gameState};`,h.context);
 function state(cls,level=1,difficulty='normal',skills=[]){
  const s=JSON.parse(JSON.stringify(h.initialState));s.player.class=cls;s.player.name='數值隔離驗收';s.player.level=level;s.gameDifficulty=difficulty;
  s.player.skills=skills.slice();h.api.setState(s);h.api.recalculateStats();s.player.hp=s.player.maxHp;return s;
 }
 function fight(s,{seed=1,region=0,monster,elite=false,boss=false,maxSeconds=120,resume=false}={}){
  const random=rng(seed);h.context.Math=Object.create(Math);h.context.Math.random=random;h.api.setState(s);
  const e=h.context.audit.generateEnemy(h.context.audit.REGIONS[region],boss);
  if(!boss&&!elite&&e.isElite)return fight(s,{seed:seed+100000,region,monster,maxSeconds,resume});
  if(monster){e.name=monster.name;e.baseName=monster.name;e.catalogId=monster.catalogId;e.catalogMonsterName=monster.name;
   vm.runInContext('globalThis.audit.attach=attachMonsterSkills;',h.context);h.context.audit.attach(e,{source:'region',regionId:e.regionId});}
  let outcome='ongoing',logs=[];h.api.setLogSink((type,message)=>logs.push({type,message}));
  const cancel=h.api.battle(e,()=>outcome='victory',()=>outcome='defeat',{rng:random,resumeActiveEncounter:resume});
  let ticks=0;for(;ticks<maxSeconds*20&&outcome==='ongoing';ticks++){now+=50;environment.runLatestInterval();}
  if(typeof cancel==='function')cancel();
  return {outcome,seconds:ticks/20,hp:s.player.hp,enemyHp:e.hp,enemy:e,logs};
 }
 function equip(s,rarity='Fine',seed=77){
  const random=rng(seed),slots=Object.keys(s.player.equipment);h.api.setState(s);
  for(let n=0;n<500&&slots.some(slot=>!s.player.equipment[slot]);n++){
   const item=h.context.audit.generateEquipmentByRarity(rarity,random,h.context.audit.getPlayerEquipmentDropContext());
   const slot=h.context.audit.getPlayerEquipmentSlot(item);
   if(item.handedness==='two_hand')continue;
   if(slots.includes(slot)&&!s.player.equipment[slot])s.player.equipment[slot]=item;
  }
  h.api.recalculateStats();s.player.hp=s.player.maxHp;
  return slots.filter(slot=>!s.player.equipment[slot]);
 }
 return {h,state,fight,equip};
}
module.exports={create,rng};
