'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {start}=require('./talent-growth-character.cjs');
const f=create(),c=f.h.context;
c.Math=Object.assign(Object.create(Math),{random:rng(7919)});
c.saveGame=()=>true;
c.updateUI=()=>{};
const s=start(f,'劍仙真君',['po-jun-jian-jue','san-cai-lian-zhan','tie-gu']);

test('出生厚土防具的抗性保留，常駐減傷為三分之一',()=>{
    const p=s.player,item=Object.values(p.equipment).find(x=>x?.element==='earth');
    assert.equal(p.level,1);
    assert.ok(item);
    const value=item.elementValue,red=p.dmgRed,resist=p.debuffResistance;
    try{
        item.elementValue=0;
        f.h.api.recalculateStats();
        assert.ok(Math.abs(red-p.dmgRed-value*100/3)<1e-6);
        assert.ok(Math.abs(resist-p.debuffResistance-value*100)<1e-6);
    }finally{
        item.elementValue=value;
        f.h.api.recalculateStats();
    }
});

test('微量屬性不再靠強化固定加成超過原值數倍',()=>{
    for(const key of ['dmgRed','lifeSteal','hpRegen']){
        for(const base of [0.1,0.2,1,4,8,10])for(let rank=0;rank<=15;rank++){
            const bonus=c.getEnhanceBonus(base,rank,key);
            assert.ok(Math.abs(bonus-Math.min(base*rank*.05,rank*(key==='hpRegen' ? .2 : .3)))<1e-8);
        }
    }
});

test('離線及勝場共用同一標準預算，跨過新手區間不會重複放大',()=>{
    const model=c.OfflineRewardModel;
    const snapshot=c.createOfflineCombatSnapshot();
    for(const [level,rate] of [[1,.05],[5,.05],[6,.06],[9,.09],[10,.1],[11,.1],[35,.1],[36,.099],[60,.1-.025],[64,(.1-.025)*Math.pow(60/64,1.8)],[100,(.1-.025)*Math.pow(60/100,1.8)],[150,(.1-.025)*Math.pow(60/150,1.8)]]){
        const input={...snapshot,level,regionReward:1,realmRewardMultiplier:1,goldBonus:0};
        const b=model.calculateBudget(input,8*3600000);
        assert.ok(b.estimatedKills>0);
        assert.equal(b.standardGold,Math.floor(b.estimatedKills*(10+level*1.2)*.65*rate));
        const state={player:{level},pixelBattle:{phase:'result',outcome:'victory',paidAp:100,challenge:{kind:'dungeon',apCost:100}}};
        const award=()=>model.awardBattleGold(state,20260101,'dungeon',()=>input);
        assert.equal(b.goldReward+award(),b.standardGold);
        assert.equal(award(),0);
    }
});

test('迭代滿級時只保留出戰夥伴的訓練基數，時間與效率仍生效',()=>{
    const model=c.OfflineRewardModel;
    const max=c.RegionWorldSystem.getIterationLevelTarget(0);
    const input={...c.createOfflineCombatSnapshot(),level:max,exp:9999,expToNext:10000,expBonus:0};
    const budget=(hours,forcedEfficiency=1)=>model.calculateBudget(input,hours*3600000,{forcedEfficiency});
    assert.equal(budget(8).expReward,0);
    assert.equal(budget(8).trainingExp,16000);
    assert.equal(budget(4,.5).trainingExp,5000);
    assert.equal(budget(24).trainingExp,budget(8).trainingExp);
    assert.equal(budget(8,0).trainingExp,0);
    assert.equal(budget(.1).eligible,false);
    assert.equal(model.calculateBudget({...input,level:max-1},28800000).trainingExp,null);
});

test('最高區野外怪與深淵副本隨挑戰者等級成長，其他區域與難度不變',()=>{
    const p=s.player,level=p.level;
    const cap=c.RegionWorldSystem.getIterationLevelTarget(0),last=c.audit.REGIONS.length-1;
    const anchor=c.RegionWorldSystem.getRegionBalanceAnchor(last,0);
    const base={hp:1000,atk:100,def:10};
    const at=(lv,region=last)=>{p.level=lv;return c.scaleFieldEnemy(base,region,region===last?anchor:1,0);};
    try{
        assert.equal(anchor,135);
        assert.deepEqual({...at(anchor)},base);
        assert.deepEqual({...at(1)},base);
        assert.deepEqual({...at(cap)},{hp:12000,atk:2000,def:30});
        assert.deepEqual({...at(cap+50)},{...at(cap)});
        // A higher realm difficulty already multiplies the stats passed in; growth is then only partly multiplied by it.
        p.level=cap;const share=1/Math.pow(2,.5),high={...c.scaleFieldEnemy({hp:2000,atk:200,def:20},last,anchor,0,2)};
        assert.deepEqual(high,{hp:Math.floor(2000*(1+11*share)),atk:Math.floor(200*(1+19*share)),def:Math.floor(20*(1+2*share))});
        assert.ok(high.atk>2000*1.35&&high.atk<2000*1.5&&high.hp>12000*1.35&&high.hp<12000*1.5);
        const mid=at(Math.round((anchor+cap)/2));
        assert.ok(mid.atk>base.atk&&mid.atk<2000);
        assert.deepEqual({...at(cap,last-1)},base);
        assert.equal(base.atk,100); // the input is never mutated
        const data=require('node:vm').runInContext('DUNGEONS_DATA',c),abyss=data.exp.difficulties.abyss,hell=data.exp.difficulties.hell;
        p.level=abyss.level;
        assert.equal(c.scaleDungeonEnemy('abyss',abyss).atk,abyss.enemy.atk);
        p.level=cap;
        assert.equal(c.scaleDungeonEnemy('abyss',abyss).atk,abyss.enemy.atk*6);
        assert.equal(c.scaleDungeonEnemy('hell',hell).atk,hell.enemy.atk);
    }finally{p.level=level;}
});

test('境界難度的靈石倍率低於歷練倍率，離線靈石只在打得贏時加成',()=>{
    const D=c.RegionRealmDifficulty,realms=require('node:vm').runInContext('CULTIVATION_REALMS',c),id=realms[4].id;
    assert.equal(D.getRewardMultiplier(id,realms),1.72);
    assert.equal(D.getGoldMultiplier(id,realms),1.24);
    assert.equal(D.getGoldMultiplier(realms[0].id,realms),1);
    const model=c.OfflineRewardModel,strong={...c.createOfflineCombatSnapshot(),level:100,atk:5000,def:5000,maxHp:50000,regionIndex:5,goldBonus:0};
    const gold=input=>model.calculateBudget(input,8*3600000,{forcedEfficiency:1}).goldReward;
    const plain=gold({...strong,realmRewardMultiplier:1});
    assert.ok(Math.abs(gold({...strong,realmRewardMultiplier:1.24})/plain-1.24)<.01);
    // A character that cannot beat the monsters it meets gets no realm bonus.
    const weak={...strong,atk:10,def:0,maxHp:10};
    assert.equal(gold({...weak,realmRewardMultiplier:1.24}),gold({...weak,realmRewardMultiplier:1}));
    // Growth in the last region counts toward that check.
    assert.equal(gold({...strong,realmRewardMultiplier:1.24,fieldGrowth:{hp:1e6,atk:1e6,def:1}}),plain);
});

test('鐵壁在 100 級以上的承傷係數與護法相同，100 級以下不變',()=>{
    const taken=(classArchetype,level)=>c.CombatBalance.calculateIncomingDamage({alreadyDefended:true,damage:1000,classArchetype,level});
    assert.equal(taken('juggernaut',150),980);
    assert.equal(taken('juggernaut',150),taken('guardian',150));
    assert.equal(taken('juggernaut',100),850);
    assert.equal(taken('juggernaut',45),1400);
});

test('重鑄時碎片不足的部分以靈石補足，碎片足夠時花費不變',()=>{
    const p=s.player,shards=p.shards;
    try{
        p.shards=5000;
        assert.deepEqual({...c.getReforgeCosts('world')},{shards:1200,gold:12000,stones:12});
        p.shards=200;
        assert.deepEqual({...c.getReforgeCosts('world')},{shards:200,gold:12000+1000*2500,stones:12});
        p.shards=0;
        assert.deepEqual({...c.getReforgeCosts('rare')},{shards:0,gold:800+80*2500,stones:2});
        assert.deepEqual({...c.getReforgeBaseCosts('primordial')},{shards:1800,gold:18000,stones:15});
    }finally{p.shards=shards;}
});
