'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
globalThis.window=globalThis;
require('../js/skill-system.js');
require('../js/skill-reset-system.js');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
const stats=require('../js/player-stat-calculator.js');
const {route,plan}=require('./class-talent-plans.cjs');
const api=globalThis.ClassTalents;
function fresh(level=100){
    const s=globalThis.gameState={player:{class:'劍仙真君',level,hp:111,maxHp:200,gold:50000,
        skills:SharedSkillSystem.catalog.slice(0,3).map(x=>x.id)},iteration:{count:0},inventory:[],maxInventory:50};
    globalThis.persistGameSnapshot=()=>true;
    globalThis.recalculateStats=()=>{gameState.player.hp=gameState.player.maxHp;};
    globalThis.updateUI=()=>{};
    api.ensure(s);
    return s;
}
function full(s,tree,mask=0){
    return Object.fromEntries(route(s,tree,mask).map(n=>[n.id,n.maxRank]));
}
test('輕囊獨立於永久容量，狂戰跨場充能僅在有終極時保留',()=>{
    const s=fresh();
    s.player.class='狂戰真君';
    delete s.classTalents;
    const ct=api.ensure(s);
    assert.ok(api.commit(s,{ranks:full(s,'support')}).ok);
    assert.equal(s.maxInventory,60);
    assert.equal(api.permanentCapacity(s),50);
    ct.nextCharge=6;
    assert.equal(api.migrate(s).nextCharge,6);
    assert.ok(api.reset(s).ok);
    assert.equal(ct.nextCharge,undefined);
    assert.equal(s.maxInventory,50);
    ct.nextCharge=6;
    assert.equal(api.migrate(s).nextCharge,undefined);
});
test('九職業舊檔、史高、迭代與角色隔離',()=>{
    for(const cls of Object.keys(ClassTalentData.classes)){
        const s=fresh(1);s.player.class=cls;delete s.classTalents;
        assert.equal(api.migrate(s).peakLevel,1);
        s.player.level=83;assert.equal(api.ensure(s).peakLevel,83);
        s.player.level=2;assert.equal(api.ensure(s).peakLevel,83);
        s.player.level=155;assert.equal(api.ensure(s).peakLevel,100);
        const ranks=plan(route(s,'defense',2),31);
        assert.ok(api.commit(s,{ranks}).ok);
        s.iteration.count++;s.player.level=1;
        assert.deepEqual(api.migrate(s).ranks,ranks);
        delete s.classTalents;
        assert.equal(api.migrate(s).peakLevel,100);
        s.classTalents.ranks=ranks;
        s.player.class=cls==='鐵壁真君'?'護法真君':'鐵壁真君';
        assert.deepEqual(api.migrate(s).ranks,{});
    }
});
test('拒絕非法配點，損壞資料只退點一次',()=>{
    for(const ranks of [{'attack-01':-1},{'attack-01':2.1},{'attack-01':6},{'attack-01':4,'attack-03':1},{'attack-03':1},{fake:1},{'attack-e':1}]){
        const s=fresh(5);
        assert.equal(api.commit(s,{ranks}).ok,false);
        s.classTalents.ranks=ranks;
        assert.deepEqual(api.migrate(s).ranks,{});
        assert.equal(api.migrate(s).respecCount,0);
    }
});
test('草稿前置級聯、二選一切換、確認後不能免費改選',()=>{
    const s=fresh(),draft={ranks:full(s,'attack'),focusSlot:0};
    const changed=api.check(s,draft,'attack-5r',1);
    assert.ok(changed.ok);
    assert.deepEqual(changed.removed,['attack-5l']);
    const dropped=api.check(s,changed.draft,'attack-a',-1);
    assert.ok(dropped.removed.includes('attack-b')&&dropped.removed.includes('attack-c'));
    assert.deepEqual(s.classTalents.ranks,{});
    assert.ok(api.commit(s,changed.draft).ok);
    assert.ok(!api.check(s,changed.draft,'attack-5l',1).ok);
    assert.ok(!api.commit(s,draft).ok);
    assert.equal(s.player.hp,111);
});
test('背包縮減、免費重置、付費與存檔失敗回復、塔內禁止',()=>{
    const s=fresh(),draft={ranks:full(s,'support')};
    s.endlessMode={active:true};
    assert.ok(!api.commit(s,draft).ok);
    s.endlessMode.active=false;
    assert.ok(api.commit(s,draft).ok);
    assert.equal(s.maxInventory,60);
    s.inventory=Array(51).fill({quantity:1});
    assert.ok(!api.reset(s).ok);
    s.inventory.pop();
    assert.ok(api.reset(s).ok);
    assert.equal(s.maxInventory,50);
    assert.equal(s.player.gold,50000);
    assert.ok(!api.reset(s).ok);
    assert.ok(api.commit(s,draft).ok);
    const snapshot=structuredClone(s);
    globalThis.persistGameSnapshot=()=>false;
    assert.ok(!api.reset(s).ok);
    assert.deepEqual(s,snapshot);
    globalThis.persistGameSnapshot=()=>true;
    assert.ok(api.reset(s).ok);
    assert.equal(s.player.gold,40000);
    assert.equal(s.classTalents.respecCount,2);
});
test('第四被動不重複、不靠洗點重抽、不改前三欄，消耗重置籙',()=>{
    const s=fresh(),draft={ranks:full(s,'support')};
    assert.ok(api.commit(s,draft).ok);
    const offers=s.classTalents.passiveOffers.slice();
    assert.equal(new Set(offers).size,3);
    assert.ok(offers.every(id=>api.skill(id).type==='passive'));
    assert.ok(!api.choosePassive(s,s.player.skills[0]).ok);
    assert.ok(api.reset(s).ok&&api.commit(s,draft).ok);
    assert.deepEqual(s.classTalents.passiveOffers,offers);
    assert.ok(api.choosePassive(s,offers[1]).ok);
    assert.equal(api.skills(s)[3],offers[1]);
    assert.ok(!api.replacementCatalog(s).some(x=>x.id===offers[1]));
    assert.ok(api.reset(s).ok);
    assert.equal(api.skills(s).length,3);
    assert.ok(api.commit(s,draft).ok);
    assert.equal(api.skills(s)[3],offers[1]);
    s.inventory.push({subtype:'skill_reset_easy',quantity:1});
    assert.ok(api.reroll(s).ok);
    assert.equal(s.inventory.length,0);
    assert.notEqual(api.skills(s)[3],offers[1]);
    assert.equal(s.player.skills.length,3);
});
test('精研只選有效主動欄，換成被動可改選；常駐加成遵循上限',()=>{
    const s=fresh(),ranks=full(s,'attack');
    assert.ok(!api.commit(s,{ranks,focusSlot:3}).ok);
    assert.ok(api.commit(s,{ranks,focusSlot:1}).ok);
    s.player.skills[1]=SharedSkillSystem.catalog.at(-1).id;
    assert.equal(api.migrate(s).focusSlot,null);
    assert.ok(api.commit(s,{ranks,focusSlot:0}).ok);
    const input={stats:{atk:100,def:100,hp:100,crit:49,critDmg:290,armorPen:39,bossDmg:48,comboRate:34,blockChance:43,goldBonus:199,speed:299}};
    const result=stats.calculateProgression({...input,classTalents:api.bonuses(s)});
    assert.equal(result.stats.atk,105);
    for(const [key,val] of Object.entries({crit:50,critDmg:300,armorPen:40,bossDmg:50,comboRate:35}))assert.equal(result.stats[key],val);
    assert.deepEqual(stats.calculateProgression({...input,classTalents:api.bonuses(fresh())}),stats.calculateProgression(input));
});
