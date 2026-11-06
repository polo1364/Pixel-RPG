'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const stamp=fs.readFileSync('tmp/tower-backup.txt','utf8').trim(),current=fs.readFileSync('js/game2.js','utf8'),original=f=>fs.existsSync(f+'.bak.'+stamp)?f+'.bak.'+stamp:path.join('..','Idle-RPG',f),prior=fs.readFileSync(original('js/game2.js'),'utf8');let checks=0;
function code(s,name){const start=s.indexOf('function '+name+'(');assert(start>=0);let end=s.indexOf('\nfunction ',start+1);return s.slice(start,end<0?s.length:end).replace(/\r/g,'').trim();}
function runtime(source,seed){let n=seed;const state={player:{gold:0,exp:0,expToNext:1e12,hp:100,maxHp:100,shards:0},inventory:[],maxInventory:50,endlessMode:{currentFloor:1,highestFloor:0,checkpoint:1,buffs:[],buffStats:{gold:.15,exp:.15},stats:{totalRuns:1,totalFloors:0,totalKills:0,totalGold:0}},materials:{enhanceStone:0,reforgeStone:0},stats:{currentWinStreak:0}};const math=Object.create(Math);math.random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};const c=vm.createContext({gameState:state,Math:math,scaleGameBattleReward:amount=>require('../js/pixel-game-difficulty.js').reward(amount,state.gameDifficulty),endlessBattleInterval:null,clearInterval(){},setTimeout(){},addLog(){},updateUI(){},saveGame(){},updateQuestProgress(){},recalculateStats(){},document:{getElementById(){return null;}},getPlayerEquipmentDropContext(){return{};},generateItem(){return{id:'test-epic',rarity:'epic'};},addToInventory(item){if(state.inventory.length>=state.maxInventory)return false;state.inventory.push(item);return true;},recordEquipmentObtained(){}});for(const name of ['generateEndlessChest','selectEndlessShardType','addShardToInventory','showEndlessRewardWindow','showEndlessSpecialReward','applyEndlessBuff'])vm.runInContext(code(source,name),c);return c;}
for(let floor=1;floor<=100;floor++){const a=runtime(prior,floor*99),b=runtime(current,floor*99);for(const c of [a,b]){c.gameState.endlessMode.currentFloor=floor;c.gameState.stats.currentWinStreak=floor;}vm.runInContext('showEndlessRewardWindow()',a);vm.runInContext('showEndlessRewardWindow({native:true})',b);assert.equal(JSON.stringify(a.gameState),JSON.stringify(b.gameState),'reward parity floor '+floor);checks++;}
// The previous implementation ignored chance weights; assert the declared distribution.
for(const [roll,type] of [[0,'equipment'],[.399999,'equipment'],[.4,'shards'],[.699999,'shards'],[.7,'gold'],[.899999,'gold'],[.9,'materials'],[.999999,'materials']])for(const full of [false,true]){
 const c=runtime(current,345);c.gameState.endlessMode.currentFloor=50;c.Math.random=()=>roll;if(full)c.gameState.inventory=Array(50).fill({id:'occupied'});
 const receipt=vm.runInContext('showEndlessSpecialReward({native:true})',c),s=c.gameState;
 assert.equal(receipt.type,type,'weighted boundary '+roll);
 assert.equal(s.player.gold,type==='gold'?60000:type==='equipment'&&full?30000:0);
 assert.equal(s.player.shards,type==='shards'?350:0);
 assert.equal(s.inventory.length,full?50:type==='equipment'?1:0);
 assert.equal(s.materials.enhanceStone,type==='materials'?120:0);assert.equal(s.materials.reforgeStone,type==='materials'?60:0);checks++;
}
for(const name of ['generateEndlessChest','selectEndlessShardType','addShardToInventory','applyEndlessBuff']){assert.equal(code(current,name),code(prior,name));checks++;}
const a=fs.readFileSync('js/game.js','utf8'),b=fs.readFileSync(original('js/game.js'),'utf8');const enemy=s=>s.slice(s.indexOf('function generateEndlessMonster('),s.indexOf('/* [removed dead code] endlessBattle'));assert.equal(enemy(a).replace(/\r/g,''),enemy(b).replace(/\r/g,''));checks++;
console.log('PASS tower core '+checks+' checks: 100 reward parity, 16 weighted outcomes/capacity, 5 unchanged algorithms');
fs.writeFileSync('tmp/tower-qa/core.json',JSON.stringify({checks,rewardParityFloors:100,specialCases:16,unchangedAlgorithms:5},null,2));
