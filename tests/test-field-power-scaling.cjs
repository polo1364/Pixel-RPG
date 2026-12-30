'use strict';
// 野外敵人隨玩家戰力增強：規則本身的數字檢查，不開瀏覽器。
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8');
const start=source.indexOf('const FIELD_POWER_SCALING'),end=source.indexOf('function generateEnemy(',start);
assert.ok(start>0&&end>start,'找不到增強規則');
const balance=require('../js/combat-balance.js');
const player={atk:1,def:1,maxHp:1};
const context=vm.createContext({window:{CombatBalance:balance},gameState:{player},REGIONS:new Array(10).fill({}),Math,Number});
vm.runInContext(source.slice(start,end)+';this.scale=getFieldPowerScale;this.rule=FIELD_POWER_SCALING;',context);
const bench=balance.buildBenchmarkPlayerStats(40);
const at=(k,region=3,iteration=0,realm=0)=>{player.atk=bench.atk*k;player.def=bench.def*k;player.maxHp=bench.maxHp*k;return context.scale(region,40,iteration,realm);};
// 跟預期差不多或比較弱：不增強。
assert.equal(at(.5),null);assert.equal(at(1),null);assert.equal(at(context.rule.deadZone),null);
// 越強敵人越強，而且越追越慢。
const dz=context.rule.deadZone,two=at(dz*2),four=at(dz*4),eight=at(dz*8);
assert.ok(Math.abs(two.hp-Math.pow(2,.6))<1e-9&&Math.abs(two.atk-Math.pow(2,.4))<1e-9);
assert.ok(four.hp>two.hp&&eight.hp>four.hp&&eight.atk>four.atk);
assert.ok(four.hp/two.hp<2&&eight.bonus>four.bonus&&four.bonus>two.bonus);
// 敵人沒有上限，但永遠追不上玩家變強的幅度；獎勵有上限。
const huge=at(dz*1e6);
assert.ok(huge.hp>1000&&huge.hp<1e6&&huge.atk>100&&huge.atk<huge.hp);
for(const k of [2,10,100,1e4]){const s=at(dz*k);assert.ok(s.hp<k&&s.atk<k&&s.reward<=context.rule.maxReward&&s.reward>1);}
assert.equal(huge.reward,context.rule.maxReward);
// 迭代與境界讓敵人本來就變強，同樣的玩家相對就沒那麼強。
assert.ok(at(dz*2,3,2,0)===null||at(dz*2,3,2,0).bonus<two.bonus);
assert.ok(at(dz*2,3,0,2)===null||at(dz*2,3,0,2).bonus<two.bonus);
// 最後一區已有隨等級成長，劇情固定戰（區域 -1）也不套用。
assert.equal(at(8,9),null);assert.equal(at(8,-1),null);
// 只有攻擊高：敵人變耐打但不會更痛；只有耐打：敵人更痛但不會更耐打。
at(1);player.atk=bench.atk*8;const glass=context.scale(3,40,0,0);assert.ok(glass.hp>1&&glass.atk===1);
at(1);player.maxHp=bench.maxHp*8;player.def=bench.def*8;const tank=context.scale(3,40,0,0);assert.ok(tank.atk>1&&tank.hp===1);
console.log('PASS field power scaling: dead zone, diminishing growth, caps, scope');
