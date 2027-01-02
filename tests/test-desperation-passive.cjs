'use strict';
// 絕境反擊：生命低於 30% 才提高攻擊。不可算進常駐被動加成（否則滿血也有加成、低血時重複計算）。
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/skill-system.js'),'utf8'),ctx);
const S=ctx.SharedSkillSystem,id='jue-jing-fan-ji';
for(const level of [1,50,100]){
    assert.deepEqual({...S.getPassiveBonuses([id],level)},{},'no constant bonus at level '+level);
    const want=S.getScaledSkill(id,level).values.attackPercent;
    const run=hp=>{const state=S.createPassiveCombatState([id],level);return S.applyPassiveBeforeAttack(state,{hp,maxHp:100,classShields:{},sharedPassiveCombat:state});};
    assert.equal(run(100),1,'full health has no bonus at level '+level);
    assert.equal(run(30),1,'exactly 30% has no bonus at level '+level);
    assert.ok(Math.abs(run(29)-(1+want/100))<1e-9,'below 30% applies the bonus once at level '+level);
}
assert.ok(S.getPassiveBonuses(['jian-xin-tong-ming'],1).attackPercent>0,'ordinary constant passives still count');
assert.ok(S.getPassiveBonuses([id,'jian-xin-tong-ming'],1).attackPercent===S.getPassiveBonuses(['jian-xin-tong-ming'],1).attackPercent,'mixed selection only counts the constant passive');
console.log('PASS desperation passive 14');
