'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
global.window=global;
require('../js/skill-system.js');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
require('../js/class-talent-combat.js');
const combat=ClassTalentCombat,classes=ClassUltimateSystem,skills=SharedSkillSystem;
function fixture(name,ranks={}){
    const player={class:name+'真君',hp:500,maxHp:1000,atk:100,def:100,crit:15,dodge:0,debuffResistance:0,
        skills:['po-jun-jian-jue','san-cai-lian-zhan'],sharedActiveCombat:{cooldowns:{a:5,b:3}}};
    player.classCombat=classes.createRuntime(player.class);
    const state={player,classTalents:{ranks,focusSlot:0}};
    combat.setup(state);
    return state;
}
test('角色面板與戰鬥採用同一份常駐職業數值，預覽不觸發開戰',()=>{
    const s=fixture('鐵壁',{'attack-a':3,'defense-5l':1});
    const panel={...s.player,classCombat:null};
    combat.stats(s,panel);
    combat.stats(s,s.player);
    assert.equal(panel.atk,118);
    assert.equal(panel.def,125);
    assert.equal(panel.atk,s.player.atk);
    assert.equal(panel.def,s.player.def);
    assert.equal(panel.classCombat,null);
});
test('攻擊深層每點只增加一次直接傷害，其他樹不計入',()=>{
    const {route,plan}=require('./class-talent-plans.cjs');
    const state=fixture('劍仙');
    for(const points of [49,50,51,60,69]){
        const ranks={...plan(route(state,'attack',0),points),...plan(route(state,'support',0),100-points)};
        assert.equal(ClassTalents.validate(state,ranks,100),'');
        const s=fixture('劍仙',ranks);
        const bonus=Math.max(0,points-50);
        assert.equal(s.player.classCombat.talents.attackBonus,bonus);
        for(const kind of ['normal','skill','ultimate']){
            assert.equal(combat.outgoing(s,100,kind,false,{}),100+bonus+(kind==='skill'?5:0));
        }
    }
});
test('反擊穿甲對高防敵人保留固定反擊並正確套用暴傷',()=>{
    const calculate=(attack,def,pen)=>Math.floor(attack**2/(attack+def*(1-pen/100)));
    for(const [name,key] of [['雲霄','attack-e'],['鏈甲','attack-c']]){
        const s=fixture(name,{[key]:1}),p=s.player;
        p.critDmg=200;
        assert.equal(combat.counter(p,200,{def:0},calculate,()=>1),200);
        const value=combat.counter(p,200,{def:200},calculate,()=>1);
        assert.equal(value,name==='雲霄'?214:205);
        assert.equal(combat.counter(p,200,{def:200},calculate,()=>0),value*2);
    }
});
test('鐵壁低血減傷與重甲、影殺開場及絕招閃避分開計次',()=>{
    const iron=fixture('鐵壁',{'defense-5l':1,'defense-c':1});
    assert.equal(combat.speed(iron.player),.95);
    for(const hp of [500,499]){
        iron.player.hp=hp;
        const hit={};
        combat.event(iron,'incomingHit',{direct:true},hit);
        assert.equal(hit.reduction,hp<500?15:0);
    }
    const shadow=fixture('影殺',{'defense-c':1,'defense-e':1});
    assert.equal(shadow.player.classCombat.freeDodges,1);
    cast(shadow);
    assert.equal(shadow.player.classCombat.freeDodges,2);
});
function cast(s){
    const r=s.player.classCombat,limit=r.ultimateLimit||12;
    r.ultimateGauge=limit;r.ultimateReady=true;
    return classes.resolveUltimate(r,{...s.player,equippedActiveSkillCount:2,sharedActiveCooldowns:[3,5]});
}
for(const name of Object.keys(ClassTalentData.classes)){
    test(name+' baseline and every talent use serializable, finite combat state',()=>{
        const short=name.slice(0,-2),base=fixture(short);
        assert.deepEqual(base.player.classCombat,classes.createRuntime(name));
        const nodes=ClassTalents.getNodes(base);
        assert.equal(nodes.length,73);
        for(const node of nodes){
            const state=fixture(short,{[node.id]:node.maxRank}),p=state.player,r=p.classCombat;
            combat.stats(state,p);
            const bar={player:0},input={...p,atbState:bar,hit:true,completed:true,damage:100,shieldSource:'cloud_aegis'};
            const invoke=name=>{
                const result=classes.resolveClassEvent(r,name,input,()=>0);
                combat.event(state,name,input,result,()=>{},()=>0);
            };
            invoke('battleStart');
            for(let i=0;i<8;i++){
                for(const event of ['beforeDamage','activeSkillCast','crit','afterAttack','afterAction','incomingHit','afterIncomingHit','shieldBroken','dodge'])invoke(event);
                assert.ok(combat.speed(p)>0);
                assert.ok(combat.outgoing(state,100,'normal',false,p)>0);
            }
            const commands=cast(state);
            assert.ok(commands.length>0,node.id);
            combat.afterUltimate(state,250,false,commands.length,bar);
            classes.finishAction(r,{usedUltimate:true});
            assert.deepEqual(JSON.parse(JSON.stringify({state,commands})),{state,commands},node.id);
        }
    });
}
test('sword consumes six stacks only on explicit spending and keeps miss protection separate',()=>{
    const s=fixture('劍仙',{'attack-b':1,'attack-c':1,'attack-d':3,'attack-e':1,'defense-b':1});
    const r=s.player.classCombat;
    for(let i=0;i<6;i++)classes.resolveClassEvent(r,'afterAttack',{hit:true});
    assert.equal(r.swordStacks,6);
    const [command]=cast(s);
    assert.equal(command.amount,417);
    assert.equal(command.armorPenPercent,47);
    assert.equal(r.swordStacks,0);
    r.swordStacks=6;
    classes.resolveClassEvent(r,'afterAttack',{hit:false});
    assert.equal(r.swordStacks,3);
});
test('single skill, shorter gauge and post-cast refunds',()=>{
    const s=fixture('靈智',{'support-d':3,'support-e':1,'support-04':3});
    const r=s.player.classCombat,input={equippedActiveSkillCount:1,sharedActiveCooldowns:[4]};
    assert.equal(r.ultimateGauge,3);
    for(let i=0;i<6;i++)classes.finishAction(r,{});
    assert.ok(classes.canCastUltimate(r,input));
    assert.ok(!classes.canCastUltimate(r,{...input,sharedActiveCooldowns:[0]}));
    assert.equal(classes.resolveUltimate(r,input).length,2);
    combat.afterUltimate(s,0,false,2,{player:0});
    classes.finishAction(r,{usedUltimate:true});
    assert.equal(r.ultimateGauge,3);
});
test('fourth passive is counted once, active focus scales independently',()=>{
    const passive=skills.catalog.filter(x=>x.type==='passive').slice(0,4).map(x=>x.id);
    assert.deepEqual(skills.createPassiveCombatState(passive,100).selected,passive);
    assert.equal(skills.normalizeSelection(passive).length,3);
    const s=fixture('護法',{'attack-07':2}),p=s.player;
    const active={...p.sharedActiveCombat,selected:p.skills.slice(0,1)};
    assert.equal(skills.chooseActiveSkill(active,{player:p,enemy:{hp:10},level:100}).rank,22);
    assert.equal(skills.getScaledSkill(p.skills[1],100).rank,20);
});
test('class choice, dungeon and direct skill bonuses stay distinct',()=>{
    const s=fixture('道法',{'attack-02':5,'attack-b':1,'attack-5l':1,'attack-09':3});
    s.pixelBattle={challenge:{kind:'dungeon',dungeonId:'boss'}};
    assert.equal(combat.outgoing(s,100,'normal',false,{}),89);
    assert.equal(combat.outgoing(s,100,'skill',false,{}),143);
    assert.equal(combat.outgoing(s,100,'ultimate',false,{}),109);
});
test('all 24 active skills extrapolate rank 21 and 22 without modifying rank 20',()=>{
    const active=skills.catalog.filter(skill=>skill.type==='active');
    assert.equal(active.length,24);
    for(const {id,cooldown} of active){
        const from=skills.getScaledSkill(id,95),base=skills.getScaledSkill(id,100);
        for(const n of [1,2]){
            const upgraded=skills.getScaledSkill(id,100,n);
            assert.equal(upgraded.rank,20+n);
            assert.equal(upgraded.cooldown,cooldown);
            for(const [key,value] of Object.entries(upgraded.values)){
                assert.ok(Math.abs(value-base.values[key]-n*(base.values[key]-from.values[key]))<1e-9,id+' '+key);
                if(key.includes('ChancePercent'))assert.ok(value>=0&&value<=100);
            }
        }
        assert.deepEqual(skills.getScaledSkill(id,150),base);
    }
});
test('real game bridge applies start effects and caps multi-hit shadow step twice',()=>{
    const fs=require('node:fs'),vm=require('node:vm');
    const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
    const bridge=source.slice(source.indexOf('function initializeClassCombat('),source.indexOf('function tryTriggerPlayerSkill('));
    const s=fixture('影殺',{'attack-a':3,'attack-c':1,'support-c':1,'support-04':3,'support-d':3,'support-e':1,'defense-d':3});
    const ctx={window,gameState:s,emitPremiumCombatActiveVfx(){},emitPremiumCombatClassMechanicVfx(){},
        effectiveEnemyDefense:()=>0,calculateDamage:atk=>atk,updatePlayerHP(){}};
    vm.runInNewContext(bridge,ctx);
    const r=ctx.initializeClassCombat();
    assert.equal(r.ultimateGauge,3);
    const atb={player:0},hp={value:500};
    for(let i=0;i<5;i++)ctx.applyClassCombatEvent('crit',{multi:true,atbState:atb,playerHpRef:hp});
    assert.equal(atb.player,28);
    ctx.applyClassCombatEvent('afterAction',{completed:true,atbState:atb,playerHpRef:hp});
    for(let i=0;i<3;i++){
        r.ultimateGauge=12;r.ultimateReady=true;
        const result=ctx.tryCastClassUltimate({},atb,{playerHpRef:hp,openingCrit:true});
        assert.equal(result.critCount,3);
        assert.equal(result.commands.length,4); // 三段傷害、一道護盾
        assert.equal(result.hitCount,3);
        combat.afterUltimate(s,result.damage,false,result.hitCount,atb);
        assert.equal(!!r.bonusAction,i<2);
        delete r.bonusAction;
        ctx.applyClassCombatEvent('afterAction',{completed:true,usedUltimate:true,atbState:atb,playerHpRef:hp});
    }
    assert.equal(atb.player,100);
    s.player.class='護法真君';
    s.classTalents.ranks={'defense-a':3,'defense-c':1,'support-b':1,'defense-11':3,'attack-8l':1};
    s.pixelBattle={challenge:{kind:'tower',floor:71}};
    ctx.initializeClassCombat();
    assert.equal(s.player.classShields.guardian_aegis,130);
    assert.equal(s.player.classShields.tower,60);
    assert.equal(combat.takeGuardianCounter(s.player),35);
    assert.equal(combat.takeGuardianCounter(s.player),0);
    ctx.clearClassCombat();
    assert.equal(s.player.shield,0);
});
test('tower offsets, hit mitigation, and cracked shield regeneration are bounded',()=>{
    const s=fixture('雲霄',{'defense-b':1,'defense-c':1,'defense-10':5,'defense-12':5,'attack-11':3});
    s.pixelBattle={challenge:{kind:'tower',floor:90}};
    s.endlessMode={talentStartFloor:40};
    const p=s.player,r=p.classCombat;
    combat.stats(s,p);
    assert.equal(p.atk,107);
    const dot={},direct={},second={};
    combat.event(s,'incomingHit',{direct:false},dot);
    combat.event(s,'incomingHit',{direct:true},direct);
    combat.event(s,'incomingHit',{direct:true},second);
    assert.equal(dot.reduction,10);
    assert.equal(direct.reduction,0);
    assert.equal(second.reduction,10);
    for(let cycle=0;cycle<3;cycle++){
        classes.resolveClassEvent(r,'shieldBroken',{shieldSource:'cloud_aegis'});
        for(let n=0;n<4;n++){
            const res=classes.resolveClassEvent(r,'afterAction',p);
            assert.equal(res.shield,cycle<2&&n===3?150:undefined);
        }
    }
});
test('四項審查修正：劍意受控歸零、絕招穿甲上限、護盾已滿仍觸發、提示只顯示一次',()=>{
    const fs=require('node:fs'),vm=require('node:vm');
    const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
    const bridge=source.slice(source.indexOf('function initializeClassCombat('),source.indexOf('function tryTriggerPlayerSkill('));
    const pens=[];
    function game(s){
        const ctx={window,gameState:s,emitPremiumCombatActiveVfx(){},emitPremiumCombatClassMechanicVfx(){},
            effectiveEnemyDefense:()=>0,calculateDamage:(atk,def,pen)=>{pens.push(pen);return atk},updatePlayerHP(){}};
        vm.runInNewContext(bridge,ctx);
        return ctx;
    }
    // 1. The controlled turn reaches the class mechanic with or without a learned talent.
    assert.ok(source.includes("if(gameState.player.classCombat)applyClassCombatEvent('afterAction',{controlled:true,completed:false,atbState});"));
    for(const ranks of [null,{'attack-a':1}]){
        const s=fixture('劍仙',ranks||{});
        if(!ranks)delete s.player.classCombat.talents;
        const ctx=game(s),r=s.player.classCombat;
        r.swordStacks=3;
        ctx.applyClassCombatEvent('afterAction',{controlled:true,completed:false,atbState:{player:0}});
        assert.equal(r.swordStacks,0,ranks?'有天賦':'無天賦');
    }
    // 2. Attribute plus ultimate armour penetration stops at 60 for everyone.
    for(const ranks of [null,{'attack-a':1}]){
        const s=fixture('劍仙',ranks||{});
        if(!ranks)delete s.player.classCombat.talents;
        s.player.armorPen=ranks?80:30;s.player.ignoreDefense=ranks?0:50; // ignoreDefense counts toward the same cap
        const ctx=game(s),r=s.player.classCombat;
        r.ultimateGauge=r.ultimateLimit||12;r.ultimateReady=true;
        pens.length=0;
        assert.ok(ctx.tryCastClassUltimate({},{player:0},{playerHpRef:{value:500}}).triggered);
        assert.ok(pens.length&&pens.every(pen=>pen===60),JSON.stringify(pens));
    }
    // 3. A guardian whose shield is already at its cap still gets the "on trigger" talents.
    const s=fixture('護法',{'attack-8l':1,'attack-b':1});
    const ctx=game(s),r=s.player.classCombat,atb={player:0},hp={value:500};
    s.player.classShields={guardian_aegis:120};
    for(let i=0;i<4;i++)ctx.applyClassCombatEvent('afterAction',{completed:true,atbState:atb,playerHpRef:hp});
    assert.equal(s.player.classShields.guardian_aegis,120);
    assert.equal(combat.takeGuardianCounter(s.player),35);
    assert.equal(r.nextFlat,30); // 30% of the 10% shield it would have granted
    // Without a talent the full-shield action stays a no-op, as before.
    const plain=fixture('護法');
    delete plain.player.classCombat.talents;
    assert.deepEqual(classes.resolveClassEvent(Object.assign(plain.player.classCombat,{guardianActionCount:3}),'afterAction',{maxHp:1000,sourceShield:120}),{});
    // 4. A notice is dropped once acknowledged.
    const saved={player:{class:'護法真君',level:10,skills:[]},classTalents:{ranks:{},notice:'天賦資料錯誤，已退還天賦點數。'}};
    ClassTalents.acknowledge(saved);
    assert.equal(saved.classTalents.notice,undefined);
});
