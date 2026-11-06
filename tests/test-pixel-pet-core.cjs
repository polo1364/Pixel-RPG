'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/game.js','utf8');
function extract(name){const start=source.lastIndexOf('function '+name+'(');assert.ok(start>=0,name);let body=source.indexOf('{',source.indexOf(')',start)),depth=0;for(let i=body;i<source.length;i++){if(source[i]==='{')depth++;if(source[i]==='}'&&--depth===0)return source.slice(start,i+1);}throw Error(name);}
const a=source.indexOf('const PETS = '),b=source.indexOf('const DECK_EFFECTS',a);assert.ok(a>0&&b>a);
const c={window:{},gameState:{pets:{collection:[],eggs:[],equipped:null,shards:{dragon:1000,mecha:1000,void:1000}},materials:{evolutionStone:1000,eternalSource:10},codex:{pets:{},stats:{totalPetsObtained:0}}},PLAYER_PROGRESSION_BALANCE:{petAttackGrowthScale:0.5},addLog(){},saveGame(){},updateUI(){},updateQuestProgress(){},getRarityColor:()=>'',getPetStageLabel:String};vm.createContext(c);vm.runInContext(source.slice(a,b)+'globalThis.PETS=PETS;',c);
for(const name of ['initPetSystem','hatchPetEgg','equipPet','unequipPet','salvagePet','addPetExp','evolvePet','awakenPet'])vm.runInContext(extract(name),c);
let checks=0;function check(v,label){assert.ok(v,label);checks++;}
c.gameState.pets.eggs=[{family:'dragon'}];c.hatchPetEgg(0);const invalid=c.gameState.pets.collection[0];invalid.level=90;invalid.evolution.nextStage='missing-shape';const before=JSON.stringify(c.gameState);
check(c.evolvePet(invalid.instanceId)===false,'invalid target rejects evolution');check(JSON.stringify(c.gameState)===before,'invalid evolution does not consume materials');
invalid.evolution=null;invalid.awakening={nextStage:'missing-shape',requiredLevel:90,materials:{eternalSource:1,petShards:500}};const beforeAwake=JSON.stringify(c.gameState);check(c.awakenPet(invalid.instanceId)===false,'invalid target rejects awakening');check(JSON.stringify(c.gameState)===beforeAwake,'invalid awakening does not consume materials');
// Reload catalog because old pet instances share their evolution object with the original data.
const original=vm.runInNewContext(source.slice(a,b)+';PETS');Object.assign(c.PETS,original);c.gameState.pets.collection=[];
for(const family of ['dragon','mecha','void']){
 c.gameState.pets.eggs=[{family}];check(c.hatchPetEgg(0)&&c.gameState.pets.eggs.length===0,family+' hatch consumes exactly one egg');const p=c.gameState.pets.collection.at(-1),id=p.instanceId;p.exp=23;
 check(c.equipPet(id)&&c.gameState.pets.equipped===id,family+' equips hatched instance');
 const beforeLow=JSON.stringify(c.gameState);check(!c.evolvePet(id)&&JSON.stringify(c.gameState)===beforeLow,family+' low level rejects without cost');
 for(const level of [30,60,90]){p.level=level;const awakening=level===90,route=awakening?p.awakening:p.evolution,target=route.nextStage,stone=awakening?'eternalSource':'evolutionStone',cost=route.materials[stone],shards=route.materials.petShards,oldStone=c.gameState.materials[stone],oldShards=c.gameState.pets.shards[family];
  check((awakening?c.awakenPet(id):c.evolvePet(id))===true,family+' stage '+level+' transforms');check(p.baseId===target&&p.level===level&&p.exp===23&&p.instanceId===id&&c.gameState.pets.equipped===id,family+' retains identity growth and active slot');check(c.gameState.materials[stone]===oldStone-cost&&c.gameState.pets.shards[family]===oldShards-shards,family+' original cost once');check(c.gameState.codex.pets[target].obtained,family+' records next form');
 }
 const noMore=JSON.stringify(c.gameState);check(!c.awakenPet(id)&&JSON.stringify(c.gameState)===noMore,family+' final form rejects additional awakening');
 c.addPetExp(id,100);check(p.level===91&&p.stats.atk===c.PETS[p.baseId].baseStats.atk+c.PETS[p.baseId].growthRate.atk*0.5*90,family+' original experience and attack scaling');
 const old=c.gameState.pets.shards[family];check(c.salvagePet(id)&&c.gameState.pets.equipped===null&&c.gameState.pets.shards[family]===old+10+(p.level-1)*2,family+' salvage active pet clears slot and keeps original yield');
}
console.log('PASS pet core '+checks+' checks');
