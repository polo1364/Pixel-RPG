'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/game.js','utf8');
function extract(name){const start=source.lastIndexOf('function '+name+'(');assert.ok(start>=0,name);let body=source.indexOf('{',source.indexOf(')',start)),depth=0;for(let i=body;i<source.length;i++){if(source[i]==='{')depth++;if(source[i]==='}'&&--depth===0)return source.slice(start,i+1);}throw Error(name);}
function constant(name){const start=source.indexOf('const '+name+' =');assert.ok(start>=0,name);let body=source.indexOf('{',start),depth=0;for(let i=body;i<source.length;i++){if(source[i]==='{')depth++;if(source[i]==='}'&&--depth===0)return vm.runInNewContext('('+source.slice(body,i+1)+')');}}
const c={gameState:{companions:{owned:[{id:'rat'},{id:'ox'}],active:'rat',equipment:{rat:{weapon:'rat_glasses'},ox:{weapon:'ox_shield'}},ownedEquipment:[],zodiacEquipment:{},shards:0}},ZODIAC_COMPANIONS:constant('ZODIAC_COMPANIONS'),ZODIAC_EQUIPMENT:constant('ZODIAC_EQUIPMENT'),ZODIAC_SET_BONUS:constant('ZODIAC_SET_BONUS'),addLog(){},recalculateStats(){},saveGame(){},updateUI(){},updateCompanionModal(){},playSound(){},confirm:()=>true};
vm.createContext(c);vm.runInContext('const EQUIPMENT_SLOTS='+JSON.stringify(constant('EQUIPMENT_SLOTS'))+';',c);
for(const name of ['equipCompanion','unequipCompanion','getEquipmentSlot','equipZodiacEquipment','unequipZodiacEquipment','upgradeEquipment','getZodiacSetInfo','decomposeZodiac','decomposeZodiacEquipment'])vm.runInContext(extract(name),c);
let checks=0;function check(value,label){assert.ok(value,label);checks++;}
c.unequipCompanion();check(c.gameState.companions.active===null,'unequip removes active companion');check(c.gameState.companions.equipment?.rat?.weapon==='rat_glasses'&&c.gameState.companions.equipment?.ox?.weapon==='ox_shield','unequip retains every companion loadout');
c.equipCompanion('dragon');check(c.gameState.companions.active===null,'unowned companion cannot be activated');
for(const companion of Object.values(c.ZODIAC_COMPANIONS)){
 const items=Object.values(c.ZODIAC_EQUIPMENT).filter(e=>e.zodiac===companion.id);check(new Set(items.map(e=>c.getEquipmentSlot(e.id))).size===3,companion.id+' has three distinct equipment slots');
 c.gameState.companions={owned:[{id:companion.id}],active:companion.id,equipment:{},zodiacEquipment:{},ownedEquipment:items.map(e=>({id:e.id,level:1})),shards:100};
 for(const item of items)c.equipZodiacEquipment(item.id);check(c.getZodiacSetInfo(companion.id).hasSet,companion.id+' three pieces activate existing set');
 const first=items[0];c.upgradeEquipment(first.id);check(c.gameState.companions.shards===70&&c.gameState.companions.zodiacEquipment[first.id].level===2,companion.id+' upgrade keeps original cost and stored level');
 check(c.decomposeZodiacEquipment(first.id,{confirmed:true})===false,companion.id+' equipped gear cannot be decomposed');
}
c.gameState.companions={owned:[{id:'rat'}],active:null,equipment:{},ownedEquipment:[],shards:0};check(c.decomposeZodiac('rat',{confirmed:true})===false,'last companion cannot be decomposed');
c.gameState.companions.owned.push({id:'ox'});let asked=0;c.confirm=()=>{asked++;return false;};check(c.decomposeZodiac('ox')===false&&asked===1,'legacy decompose still asks for confirmation');
check(c.decomposeZodiac('ox',{confirmed:true})===true&&asked===1&&c.gameState.companions.shards===50,'native confirmation invokes original one-time salvage');
console.log('PASS companion core '+checks+' checks');
