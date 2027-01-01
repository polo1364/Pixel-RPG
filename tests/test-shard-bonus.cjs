'use strict';
// 碎片加成（天賦、稱號、裝備詞條）要真的套用在野外戰鬥掉落與探索事件的裝備碎片。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('js/game.js','utf8');let checks=0;
const start=source.indexOf('function applyShardBonus(');assert(start>=0,'applyShardBonus exists');
const code=source.slice(start,source.indexOf('\n',start));
function run(bonus,amount,roll){let calls=0;const math=Object.create(Math);math.random=()=>{calls++;return roll;};const c=vm.createContext({gameState:{player:{shardBonus:bonus}},Math:math});vm.runInContext(code,c);return {value:vm.runInContext(`applyShardBonus(${amount})`,c),calls};}
for(const amount of [0,1,7,250]){const r=run(0,amount,0);assert.deepEqual(r,{value:amount,calls:0},'no bonus leaves '+amount+' untouched');checks++;}
assert.equal(run(15,100,.99).value,115);checks++;
assert.equal(run(15,2,.2).value,3,'fraction rounds up by chance');checks++;
assert.equal(run(15,2,.5).value,2,'fraction rounds down otherwise');checks++;
assert.equal(run(-20,10,0).value,10,'negative bonus never reduces');checks++;
let total=0;{let n=1;const math=Object.create(Math);math.random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};const c=vm.createContext({gameState:{player:{shardBonus:15}},Math:math});vm.runInContext(code,c);for(let i=0;i<20000;i++)total+=vm.runInContext('applyShardBonus(2)',c);}
assert.ok(Math.abs(total/20000-2.3)<.03,'small drops average +15%: '+total/20000);checks++;
assert.ok(source.includes('shardsDrop=applyShardBonus(applyFieldFatigue(scaleGameBattleReward(shardsDrop,enemy)));'),'battle drops use the bonus');checks++;
assert.equal(source.split('const shards = applyShardBonus(scaleExploreEventReward(').length-1,3,'three explore events use the bonus');checks++;
assert.ok(source.includes("shardBonus:{name:'碎片大師',desc:'永久提升裝備碎片獲得'")&&!source.includes('靈石大師'),'talent renamed');checks++;
console.log('PASS shard bonus '+checks);
