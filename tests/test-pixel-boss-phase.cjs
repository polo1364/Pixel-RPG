'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../js/region-world-system.js');
require('../js/region-monster-catalog.js');
require('../js/monster-skills.js');

const system=MonsterSkillSystem;
const bosses=RegionMonsterCatalog.monsters.filter(m=>m.type==='boss');
assert.equal(bosses.length,10);
const names=new Set();
for(const boss of bosses){
    const enemy={catalogId:boss.id,isBoss:true,hp:51,maxHp:100,skillRuntime:system.createRuntime()};
    assert.equal(system.awakenBoss(enemy),null);
    enemy.hp=50;
    for(const patch of [{isBoss:false},{isSpecialBoss:true},{hp:0}]){
        assert.equal(system.awakenBoss({...enemy,...patch}),null);
    }
    const skill=system.awakenBoss(enemy);
    names.add(skill.name);
    assert.equal(skill.id,boss.id+'-awakened');
    assert.equal(system.chooseAction(enemy.skillRuntime).skillId,skill.id);
    const prep=system.resolveSkill(enemy.skillRuntime,skill.id,{enemyAtk:100});
    assert.deepEqual(prep.commands.map(c=>c.type),['charge']);
    assert.equal(prep.commands[0].interruptible,true);
    enemy.hp=90;
    const saved=JSON.parse(JSON.stringify(system.serializeRuntime(enemy.skillRuntime)));
    const runtime=enemy.skillRuntime=system.restoreRuntime(saved);
    assert.equal(system.awakenBoss(enemy),skill);
    assert.deepEqual(runtime.skillIds,[skill.id]);
    assert.equal(runtime.charging,skill.id);
    runtime.charging=null;
    const hit=system.resolveSkill(runtime,skill.id,{enemyAtk:100,chargeComplete:true});
    assert.equal(hit.commands[0].type,'damage');
    assert.equal(hit.commands[0].amount,skill.power);
    assert.equal(hit.commands.length,boss.id==='tribulation-ancient-venerable'?1:2);
    system.finishEnemyAction(runtime,skill.id);
    for(let i=3;i>0;i--){
        assert.equal(runtime.cooldowns[skill.id],i);
        assert.equal(system.chooseAction(runtime).skillId,null);
        system.finishEnemyAction(runtime,null);
    }
    assert.equal(system.chooseAction(runtime).skillId,skill.id);
}
assert.equal(names.size,10);
console.log('PASS boss phase, saved runtime, charge and cooldown x10');
