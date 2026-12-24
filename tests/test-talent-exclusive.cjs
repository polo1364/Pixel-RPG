'use strict';
// Isolated effect checks: use the live bridge, fixed rolls, and identical stats,
// changing only one node at a time. Tree legality is covered by the route tests.
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),vm=require('node:vm');
global.window=global;
require('../js/skill-system.js');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
require('../js/class-talent-combat.js');
const C=ClassTalentCombat,U=ClassUltimateSystem,S=SharedSkillSystem;
const {route,plan}=require('./class-talent-plans.cjs');
const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
const code=(start,end)=>{
    const i=source.indexOf(start),j=source.indexOf(end,i+start.length);
    assert.ok(i>=0&&j>i,start);
    return source.slice(i,j);
};
// Keep inline portions coupled to production calculations rather than reimplementing their effects.
const atb=fs.readFileSync(require.resolve('../js/pixel-atb.js'),'utf8');
const chooseActor=new Function('player','root','bars','clock','ps','es','finisher','dt','return '+atb.match(/actor=(player\.classCombat\?\.bonusAction.*?);/)[1]);
require('../js/combat-turn-runtime.js');
const bridge=new vm.Script([
    code('function initializeClassCombat(','function tryTriggerPlayerSkill('),
    code('function resolvePlayerBasicAttackLifesteal(','\n}').concat('\n}'),
    'function healReceived(amount){'+code("if(gameState.player.class==='道法真君'&&gameState.player.classCombat?.talents?.dc)",'const healing = applyEquipmentElementHealing(amount,{actor:gameState.player')+'return amount}',
    'function drain(playerHp,battleRng){'+code('const lifeStealResult = resolvePlayerBasicAttackLifesteal(','if(lifeStealResult.triggered)')+'return lifeStealResult.healAmount}',
    'function absorb(damage,enemy,battleRng){const talentRuntime=gameState.player.classCombat,talentRanks=talentRuntime.talents;'+code('const classShieldResult = absorbClassShieldDamage(damage);','if(classShieldResult.counterDamage > 0)')+'return classShieldResult}',
    'function dodge(){const options={},directIncoming=true,talentRuntime=gameState.player.classCombat;'+code('let dodged = false;if(directIncoming','if(!dodged && options.allowDodge')+'return dodged}',
    'function crit(battleRng){const guaranteedCrit=false,playerCrit=gameState.player.crit;'+code('let isCrit = guaranteedCrit ||','if(isCrit){trackCrit()')+'return !!isCrit}',
    'function spellDamage(sharedSkillResult,enemy,battleRng){const atbState={player:0},openingCrit=false,playerHpRef={value:gameState.player.hp};'+code('const skillTalents=gameState.player.classCombat?.talents','const sharedPreShieldDamage=')+'return Math.round(openingMultiplier*sharedSkillResult.damage)}',
].join('\n'));
const skillIds=['po-jun-jian-jue','san-cai-lian-zhan','kai-shan-zhan'];
function encounter(name,ranks){
    const cd=Object.fromEntries(skillIds.map((id,i)=>[id,5-i]));
    const p={class:name+'真君',skills:skillIds,sharedActiveCombat:{selected:skillIds,cooldowns:cd},maxHp:1000,hp:500,
        atk:100,def:100,shield:0,crit:10,critDmg:200,dodge:0,lifeSteal:0,debuffResistance:0,buffs:[],debuffs:[]};
    const s={player:p,classTalents:{ranks:Object.keys(ranks).length?ranks:{'support-02':1}}},bar={player:0},enemy={hp:1000,maxHp:1000,def:0};
    const noop=()=>{};
    const g={window,gameState:s,emitPremiumCombatActiveVfx:noop,emitPremiumCombatClassMechanicVfx:noop,
        calculateDamage:atk=>atk,effectiveEnemyDefense:()=>0,updatePlayerHP:noop,rollCultivationBattleChance:(chance,rng)=>rng()<chance};
    bridge.runInNewContext(vm.createContext(g));
    const r=g.initializeClassCombat();
    C.stats(s,p);
    const event=(name,opts={},roll=.99)=>g.applyClassCombatEvent(name,{atbState:bar,playerHpRef:{value:p.hp},rng:()=>roll,...opts});
    function act(n=1,opts={}){for(let i=0;i<n;i++)event('afterAction',{completed:true,...opts})}
    function ult(roll=.99){
        r.ultimateReady=true;r.ultimateGauge=r.ultimateLimit;
        const result=g.tryCastClassUltimate(enemy,bar,{rng:()=>roll,playerHpRef:{value:p.hp}});
        assert.ok(result.triggered);
        const dealt=C.outgoing(s,result.damage,'ultimate',result.critCount>0,enemy);
        p.hp=Math.min(p.maxHp,p.hp+C.afterUltimate(s,dealt,false,result.hitCount,bar));
        act(1,{usedUltimate:true});
        return dealt;
    }
    function hit(damage=100,roll=.99,direct=true){
        const res=event('incomingHit',{damage,direct,shieldSource:'chain_guard'},roll);
        const reflected=C.counter(p,res.counterDamage||0,enemy,g.calculateDamage,()=>roll);
        const shield=g.absorb(res.damage,enemy,()=>roll);
        event('afterIncomingHit');
        return {damage:res.damage,received:shield.remainingDamage,counter:reflected+shield.counterDamage};
    }
    function strike(times=1,roll=.99){for(let i=0;i<times;i++)event('afterAttack',{hit:true},roll)}
    function cast(roll=.99){
        event('activeSkillCast',{skillId:skillIds[2],cooldowns:Object.entries(cd).map(([skillId,remaining])=>({skillId,remaining}))},roll);
    }
    const normal=()=>C.outgoing(s,100,'normal',false,enemy);
    const spell=(roll=.99)=>g.spellDamage({damage:100,effects:[{type:'damage'}]},enemy,()=>roll);
    const breakShield=(roll=.99)=>{const result=g.absorb(2000,enemy,()=>roll);event('afterIncomingHit');return result.counterDamage};
    const debuff=()=>p.debuffs.push({type:'poison'});
    const bonus=()=>event('beforeDamage').damageMultiplier;
    const nextActor=()=>chooseActor(p,window,{player:0,enemy:100},{used:null},100,100,false,1);
    return {s,p,r,nextActor,cd,bar,g,event,act,ult,hit,strike,cast,normal,spell,breakShield,debuff,bonus};
}
const covered=new Set();
const tree={a:'attack',d:'defense',s:'support'};
const key=k=>tree[k[0]]+'-'+k.slice(1);
function group(name,tests){
    const nodes=ClassTalents.getNodes({player:{class:name+'真君'}});
    for(const [slot,[before,after,scenario,requires={}]] of Object.entries(tests)){
        const id=key(slot),node=nodes.find(n=>n.id===id);
        assert.ok(node,id);
        const label=name+' '+id;
        assert.ok(!covered.has(label));covered.add(label);
        test(label+' '+node.name,()=>{
            const base=Object.fromEntries(Object.entries(requires).map(([k,v])=>[key(k),v]));
            assert.notEqual(before,after);
            assert.equal(scenario(encounter(name,base)),before,'without '+id);
            assert.equal(scenario(encounter(name,{...base,[id]:node.maxRank})),after,'with '+id);
        });
    }
}
const speed=f=>Math.round(100*C.speed(f.p));
const critPower=f=>Math.floor(100*(f.p.critDmg+C.critPower(f.p))/100);
const shielded=(f,fn)=>{f.g.addClassShield('test',50,50);return fn(f)};
const ultThen=fn=>f=>{f.ult();return fn(f)};
const ultimate=f=>f.ult();
const cd0=f=>f.cd[skillIds[0]];
const startRegen=f=>{f.act(4);return f.p.shield};
const endStance=(f,n)=>{f.ult();f.debuff();for(let i=0;i<n;i++)f.hit()};
const defended=f=>f.hit().damage;
const hp=f=>f.p.hp;
const bar=f=>f.bar.player;
const charge=f=>f.r.ultimateGauge;
const cleanse=f=>{f.debuff();f.ult();return f.p.debuffs.length};
const low=(f,fn)=>{f.p.hp=250;return fn(f)};
const reachHalf=f=>low(f,()=>f.event('afterIncomingHit'));
const crit=f=>f.event('crit',{multi:true});
const dodge=f=>f.event('dodge');
const active=f=>f.spell();
const testBlock=f=>Math.round(C.block(f.p)*100);
group('護法',{
    aa:[100,106,f=>shielded(f,f.normal)],
    ab:[100,130,f=>{f.act(4);return f.normal()}],
    ac:[100,115,f=>f.p.atk],
    ad:[0,120,ultimate],
    ae:[0,135,f=>{f.ult();f.hit();return f.hit().counter}],
    a5l:[100,108,f=>shielded(f,f.normal)],
    a5r:[100,120,f=>shielded(f,()=>{f.breakShield();return f.normal()})],
    a8l:[0,35,f=>{f.act(4);return C.takeGuardianCounter(f.p)}],
    a8r:[100,112,ultThen(f=>f.normal())],
    da:[100,130,startRegen],
    db:[0,100,f=>{f.act(3);return f.p.shield}],
    dc:[100,95,f=>shielded(f,defended)],
    dd:[250,310,ultThen(f=>f.p.shield)],
    de:[80,75,ultThen(defended)],
    d5l:[100,120,startRegen],
    d5r:[500,520,f=>{f.act(4);return hp(f)}],
    d8l:[100,80,f=>shielded(f,()=>{f.breakShield();return defended(f)})],
    d8r:[1,0,f=>{endStance(f,2);return f.p.debuffs.length}],
    sa:[0,1,f=>shielded(f,()=>{f.breakShield();return charge(f)})],
    sb:[0,100,f=>f.p.shield],
    sc:[100,108,f=>shielded(f,speed)],
    sd:[500,590,ultThen(hp)],
    se:[0,4,ultThen(charge)],
    s5l:[0,6,f=>{f.act(4);return bar(f)}],
    s5r:[0,2,f=>shielded(f,()=>{f.breakShield();return charge(f)})],
    s8l:[5,3,ultThen(cd0)],
    s8r:[0,20,f=>{endStance(f,2);return bar(f)}]
});
group('狂戰',{
    aa:[115,121,f=>low(f,()=>Math.round(100*f.bonus()))],
    ab:[100,105,f=>{f.p.hp=1000;return Math.round(100*f.bonus())}],
    ac:[115,119,f=>low(f,()=>Math.round(100*f.bonus()))],
    ad:[320,380,ultimate],
    ae:[320,480,f=>f.ult(0)],
    a5l:[100,120,f=>f.normal()],
    a5r:[100,112,f=>low(f,f.normal)],
    a8l:[100,130,f=>{reachHalf(f);return f.normal()}],
    a8r:[100,115,ultThen(f=>f.normal())],
    da:[0,10,f=>low(f,()=>f.g.drain(250,()=>0))],
    db:[100,92,f=>low(f,defended)],
    dc:[0,1,f=>{f.p.hp=0;return C.survive(f.p)}],
    dd:[500,528,ultThen(hp)],
    de:[250,500,f=>low(f,ultThen(hp))],
    d5l:[0,600,f=>low(f,testBlock)],
    d5r:[0,80,f=>{reachHalf(f);return f.p.shield}],
    d8l:[100,80,ultThen(defended)],
    d8r:[1,81,f=>{f.p.hp=0;return C.survive(f.p)},{dc:1}],
    sa:[0,1,f=>{f.hit(100,0);return charge(f)}],
    sb:[100,106,f=>low(f,speed)],
    sc:[5,3,f=>{reachHalf(f);return cd0(f)}],
    sd:[100,112,ultThen(speed)],
    se:[0,3,ultThen(charge)],
    s5l:[0,5,f=>{f.p.hp=250;f.act(1,{hit:true});return bar(f)}],
    s5r:[0,2,f=>{reachHalf(f);return charge(f)}],
    s8l:[1,0,cleanse],
    s8r:[5,3,ultThen(cd0)]
});
const afterCrit=fn=>f=>{crit(f);f.act();return fn(f)};
const afterDodge=fn=>f=>{dodge(f);return fn(f)};
const statBuff=(f,key)=>Math.round(100*f.g.getClassCombatStatMultiplier(key));
const classStat=(f,key)=>Math.round(100*f.event('recalculate')[key+'Multiplier']);
const expireBuff=fn=>f=>{f.ult();f.act(3);return fn(f)};
group('影殺',{
    aa:[8,11,afterCrit(bar)],
    ab:[200,215,afterCrit(critPower)],
    ac:[8,11,afterCrit(bar)],
    ad:[285,330,ultimate],
    ae:[285,475,ultimate],
    a5l:[100,90,f=>f.normal()],
    a5r:[100,110,afterCrit(f=>f.normal())],
    a8l:[285,320,ultimate],
    a8r:[285,380,f=>f.ult(.2)],
    da:[0,4.5,f=>f.p.dodge],
    db:[false,true,afterDodge(f=>f.g.crit(()=>.95))],
    dc:[false,true,f=>f.g.dodge()],
    dd:[0,90,ultThen(f=>f.p.shield)],
    de:[false,true,ultThen(f=>f.g.dodge())],
    d5l:[500,510,afterCrit(hp)],
    d5r:[0,30,afterDodge(f=>f.p.shield)],
    d8l:[1,0,cleanse],
    d8r:[100,80,ultThen(defended)],
    sa:[5,4,f=>{f.event('crit',{},0);return cd0(f)}],
    sb:[1,2,afterCrit(charge)],
    sc:[8,16,f=>{crit(f);crit(f);crit(f);return bar(f)}],
    sd:[0,18,ultThen(bar)],
    se:['enemy','player',ultThen(f=>f.nextActor())],
    s5l:[0,2,afterDodge(charge)],
    s5r:[0,8,afterDodge(bar)],
    s8l:[5,3,ultThen(cd0)],
    s8r:[100,112,ultThen(speed)]
});
group('道法',{
    aa:[104,107,f=>classStat(f,'atk')],
    ab:[100,104,active],
    ac:[104,105,f=>classStat(f,'atk')],
    ad:[118,124,ultThen(f=>statBuff(f,'atk'))],
    ae:[100,125,ultThen(active)],
    a5l:[100,125,active],
    a5r:[100,110,ultThen(f=>f.normal())],
    a8l:[200,225,ultThen(critPower)],
    a8r:[100,120,expireBuff(active)],
    da:[104,107,f=>classStat(f,'def')],
    db:[0,10,f=>f.p.debuffResistance],
    dc:[10,11,f=>f.g.healReceived(10)],
    dd:[118,124,ultThen(f=>statBuff(f,'def'))],
    de:[0,150,ultThen(f=>f.p.shield)],
    d5l:[0,500,ultThen(testBlock)],
    d5r:[500,510,f=>{f.cast();return hp(f)}],
    d8l:[100,75,ultThen(f=>f.hit(100,.99,false).damage)],
    d8r:[0,60,expireBuff(f=>f.p.shield)],
    sa:[104,107,f=>classStat(f,'speed')],
    sb:[1,2,f=>{
        const effect=S.resolveActiveSkill(S.getScaledSkill('ning-shen-jue',1),{player:f.p,enemy:{}});
        C.skill(f.p,effect);
        return effect.effects[0].actions;
    }],
    sc:[false,true,f=>{f.act(11);return U.canCastUltimate(f.r,{})}],
    sd:[118,124,ultThen(f=>statBuff(f,'speed'))],
    se:[100,118,expireBuff(f=>statBuff(f,'atk'))],
    s5l:[0,1,f=>{f.cast();return charge(f)}],
    s5r:[0,5,f=>{f.cast();return bar(f)}],
    s8l:[5,3,ultThen(cd0)],
    s8r:[3,5,expireBuff(charge)]
});
const overheal=f=>{C.overheal(f.p,300,f.g.addClassShield);return f.p.shield};
const fullHp=f=>{f.p.hp=1000;return f.normal()};
group('鐵壁',{
    aa:[100,118,f=>f.p.atk],
    ab:[100,110,fullHp],
    ac:[100,112,f=>f.p.atk],
    ad:[100,160,ultThen(f=>f.normal())],
    ae:[100,300,ultThen(f=>f.normal())],
    a5l:[100,112,fullHp],
    a5r:[100,108,f=>low(f,f.normal)],
    a8l:[100,140,ultThen(f=>f.normal())],
    a8r:[false,true,ultThen(f=>f.g.crit(()=>.15))],
    da:[520,532,f=>{f.act();return hp(f)}],
    db:[270,290,f=>{f.p.hp=250;f.act();return hp(f)}],
    dc:[100,90,f=>C.criticalTaken(f.s,100)],
    dd:[820,910,ultThen(hp)],
    de:[100,80,f=>{endStance(f,3);return defended(f)}],
    d5l:[100,125,f=>f.p.def],
    d5r:[0,800,f=>low(f,testBlock)],
    d8l:[820,880,f=>{endStance(f,3);return hp(f)}],
    d8r:[85,55,ultThen(f=>f.hit(100,.99,false).damage)],
    sa:[0,60,overheal],
    sb:[1,0,f=>{f.debuff();f.act(6);return f.p.debuffs.length}],
    sc:[60,100,overheal,{sa:3}],
    sd:[0,100,ultThen(f=>C.resistance(f.p))],
    se:[840,860,f=>{f.ult();f.act();return hp(f)}],
    s5l:[0,6,f=>{f.p.hp=1000;f.act();return bar(f)}],
    s5r:[0,2,f=>{reachHalf(f);return charge(f)}],
    s8l:[5,3,ultThen(cd0)],
    s8r:[0,2,f=>{endStance(f,3);return charge(f)}]
});
const afterStrikes=(n,fn)=>f=>{f.strike(n);return fn(f)};
const stackBonus=f=>Math.round(1000*f.bonus());
const afterMiss=fn=>afterStrikes(4,f=>{f.event('afterAttack',{hit:false});return fn(f)});
group('劍仙',{
    aa:[1100,1124,afterStrikes(4,stackBonus)],
    ab:[1100,1125,afterStrikes(5,stackBonus)],
    ac:[1125,1150,afterStrikes(6,stackBonus),{ab:1}],
    ad:[300,345,ultimate],
    ae:[300,348,afterStrikes(4,ultimate)],
    a5l:[100,125,afterStrikes(4,f=>f.normal())],
    a5r:[100,160,afterStrikes(4,f=>f.normal())],
    a8l:[300,320,afterStrikes(4,ultimate)],
    a8r:[100,130,ultThen(f=>f.normal())],
    da:[0,600,afterStrikes(4,testBlock)],
    db:[1000,1050,afterMiss(stackBonus)],
    dc:[100,92,afterStrikes(4,defended)],
    dd:[0,120,ultThen(f=>f.p.shield)],
    de:[1000,1050,ultThen(stackBonus)],
    d5l:[0,20,afterStrikes(1,f=>f.p.shield)],
    d5r:[500,520,afterCrit(hp)],
    d8l:[100,80,afterStrikes(4,f=>f.hit(100,.99,false).damage)],
    d8r:[100,80,afterMiss(defended)],
    sa:[1025,1050,f=>{f.strike(1,0);return stackBonus(f)}],
    sb:[1000,1050,stackBonus],
    sc:[4,3,afterStrikes(4,f=>f.cd[skillIds[1]])],
    sd:[0,3,ultThen(charge)],
    se:[1000,1100,afterStrikes(4,f=>{f.ult();f.event('afterAction',{controlled:true});return stackBonus(f)})],
    s5l:[100,110,afterStrikes(4,speed)],
    s5r:[5,4,afterStrikes(4,cd0)],
    s8l:[0,15,ultThen(bar)],
    s8r:[1025,1050,ultThen(afterStrikes(1,stackBonus))]
});
const chain=fn=>f=>{f.hit(100,0);return fn(f)};
const counter=ultThen(f=>f.hit().counter);
const finishArray=fn=>f=>{endStance(f,3);return fn(f)};
group('鏈甲',{
    aa:[0,45,f=>f.hit(100,0).counter],
    ab:[100,105,chain(f=>f.normal())],
    ac:[80,160,ultThen(f=>f.hit(100,0).counter)],
    ad:[80,140,counter],
    ae:[80,280,f=>{endStance(f,2);return f.hit().counter}],
    a5l:[80,92,counter],
    a5r:[100,112,chain(f=>f.normal())],
    a8l:[80,120,counter],
    a8r:[160,184,ultThen(f=>f.hit(100,0).counter),{ac:1}],
    da:[0,35,f=>{f.hit(100,.25);return f.p.shield}],
    db:[35,45,chain(f=>f.p.shield)],
    dc:[100,175,f=>{f.hit(500,0);return f.p.shield}],
    dd:[80,74,ultThen(defended)],
    de:[100,80,finishArray(defended)],
    d5l:[500,520,chain(hp)],
    d5r:[100,85,chain(f=>{f.breakShield();return defended(f)})],
    d8l:[0,60,ultThen(f=>f.p.shield)],
    d8r:[1,0,finishArray(f=>f.p.debuffs.length)],
    sa:[0,1,chain(charge)],
    sb:[0,15,chain(f=>C.resistance(f.p))],
    sc:[0,10,chain(bar)],
    sd:[500,590,finishArray(hp)],
    se:[5,0,finishArray(cd0)],
    s5l:[0,2,chain(charge)],
    s5r:[5,4,chain(cd0)],
    s8l:[0,20,finishArray(bar)],
    s8r:[100,110,ultThen(speed)]
});
const afterCast=fn=>f=>{f.cast();return fn(f)};
const boostedSpell=ultThen(f=>{
    const result={skillId:skillIds[0],effects:[{type:'damage',amount:100}]};
    C.skill(f.p,result);
    return f.g.consumeClassActiveSkillMultiplier(result).effects[0].amount;
});
const castAndCool=f=>{f.cast();f.act(3);f.cast();return cd0(f)};
const forceCooldown=f=>{f.cd[skillIds[0]]=5;f.cd[skillIds[1]]=3};
group('靈智',{
    aa:[100,109,afterCast(active)],
    ab:[100,106,active],
    ac:[100,200,f=>f.spell(.04)],
    ad:[125,140,boostedSpell],
    ae:[3,0,ultThen(f=>{
        S.markActiveSkillUsed(f.p.sharedActiveCombat,skillIds[0]);
        C.skill(f.p,{skillId:skillIds[0]});
        return cd0(f);
    })],
    a5l:[100,115,active],
    a5r:[100,110,f=>{f.p.sharedActiveCombat.selected=[];return f.normal()}],
    a8l:[100,135,ultThen(f=>f.normal())],
    a8r:[200,230,ultThen(f=>f.spell(.04)),{ac:1}],
    da:[0,30,afterCast(f=>f.p.shield)],
    db:[100,85,afterCast(defended)],
    dc:[100,91,defended],
    dd:[0,120,ultThen(f=>f.p.shield)],
    de:[100,60,ultThen(defended)],
    d5l:[500,520,afterCast(hp)],
    d5r:[100,95,ultThen(defended)],
    d8l:[1,0,cleanse],
    d8r:[100,80,ultThen(defended)],
    sa:[4,3,f=>{f.cast(0);return cd0(f)}],
    sb:[4,3,castAndCool],
    sc:[4,3,afterCast(f=>f.cd[skillIds[1]])],
    sd:[0,3,ultThen(charge)],
    se:[false,true,f=>{f.act(9);return U.canCastUltimate(f.r,f.g.getClassUltimateContext())}],
    s5l:[0,2,afterCast(charge)],
    s5r:[0,5,afterStrikes(1,bar)],
    s8l:[0,15,ultThen(bar)],
    s8r:[100,112,ultThen(speed)]
});
const regrow=(n,fn)=>f=>{f.breakShield();f.debuff();f.act(n);return fn(f)};
const canopyBreak=ultThen(f=>{f.breakShield();return bar(f)});
group('雲霄',{
    aa:[0,60,f=>f.breakShield()],
    ab:[100,105,f=>f.normal()],
    ac:[100,118,f=>{f.breakShield();return f.normal()}],
    ad:[180,255,ultThen(f=>f.breakShield())],
    ae:[180,360,ultThen(f=>f.breakShield(0))],
    a5l:[100,112,f=>f.normal()],
    a5r:[100,118,f=>{f.breakShield();return f.normal()}],
    a8l:[180,215,ultThen(f=>f.breakShield())],
    a8r:[100,112,ultThen(active)],
    da:[120,240,f=>f.p.shield],
    db:[0,150,regrow(4,f=>f.p.shield)],
    dc:[0,60,regrow(6,regrow(6,f=>f.p.shield))],
    dd:[340,400,ultThen(f=>f.p.shield)],
    de:[100,80,ultThen(defended)],
    d5l:[500,540,f=>{f.breakShield();return hp(f)}],
    d5r:[1,0,regrow(6,f=>f.p.debuffs.length)],
    d8l:[100,75,ultThen(f=>f.hit(100,.99,false).damage)],
    d8r:[100,80,ultThen(f=>{f.breakShield();return defended(f)})],
    sa:[100,106,speed],
    sb:[500,505,f=>{f.act();return hp(f)}],
    sc:[0,2,f=>{f.breakShield();return charge(f)}],
    sd:[5,2,ultThen(cd0)],
    se:[5,0,ultThen(f=>{forceCooldown(f);f.breakShield();return cd0(f)})],
    s5l:[0,12,f=>{f.breakShield();return bar(f)}],
    s5r:[6,8,regrow(6,charge)],
    s8l:[0,20,canopyBreak],
    s8r:[1,0,cleanse]
});
test('A/B matrix matches all 243 exclusive node identities',()=>{
    const expected=Object.keys(ClassTalentData.classes).flatMap(name=>ClassTalents.getNodes({player:{class:name}})
        .filter(node=>!/^\d+$/.test(node.key)).map(node=>name.slice(0,-2)+' '+node.id));
    assert.equal(expected.length,243);
    assert.deepEqual([...covered].sort(),expected.sort());
});
test('每個專屬節點都能在 100 點內合法點滿，左右分歧均可走通',()=>{
    const reached=new Set();
    for(const name of Object.keys(ClassTalentData.classes)){
        const state={player:{class:name,level:100}};
        for(const tree of ['attack','defense','support'])for(let mask=0;mask<4;mask++){
            const nodes=route(state,tree,mask);
            const full=Object.fromEntries(nodes.map(n=>[n.id,n.maxRank]));
            assert.equal(ClassTalents.validate(state,full,100),'');
            for(const n of nodes)if(!/^\d+$/.test(n.key))reached.add(name.slice(0,-2)+' '+n.id);
        }
    }
    assert.deepEqual([...reached].sort(),[...covered].sort());
});
test('劍仙一劍歸一與劍心不滅在存檔與正常配點均互斥',()=>{
    const state={player:{class:'劍仙真君',level:100,skills:skillIds}};
    const attack=plan(route(state,'attack',0),51,'e'),defense=plan(route(state,'defense',0),51,'e');
    for(const ranks of [attack,defense])assert.equal(ClassTalents.validate(state,ranks,51),'');
    const mixed={...attack,...defense};
    assert.equal(ClassTalents.validate(state,mixed,102),'');
    assert.match(ClassTalents.validate(state,mixed,100),/不足/);
    state.classTalents={peakLevel:100,ranks:mixed};
    ClassTalents.migrate(state);
    assert.deepEqual(state.classTalents.ranks,{});
    const spend=encounter('劍仙',attack);
    spend.strike(6);spend.ult();
    assert.equal(stackBonus(spend),1000);
    const keep=encounter('劍仙',defense);
    keep.ult();
    assert.equal(stackBonus(keep),1050);
});
test('無間只對多段觸發兩次，匿蹤護盾不能多算成一次命中',()=>{
    const f=encounter('影殺',{'support-c':1,'support-d':3,'defense-d':3,'attack-e':1});
    f.event('crit');f.event('crit');
    assert.equal(bar(f),8);
    f.act();f.ult(0);
    assert.equal(bar(f),8+2*8+5*6);
    assert.equal(f.p.shield,150);
    f.ult(0);
    assert.equal(bar(f),100);
});
test('靈智單主動技在三系 D 前仍封鎖，點 D 後需唯一主動技進入冷卻',()=>{
    const state={player:{class:'靈智真君',level:100}};
    for(const tree of ['attack','defense','support']){
        const nodes=route(state,tree,0);
        for(const points of [31,41]){
            const ranks=plan(nodes,points,points===31?'c':'d');
            assert.equal(ClassTalents.validate(state,ranks,100),'');
            const f=encounter('靈智',ranks);
            f.p.skills=skillIds.slice(0,1);
            f.r.ultimateGauge=f.r.ultimateLimit;f.r.ultimateReady=true;
            assert.equal(U.canCastUltimate(f.r,f.g.getClassUltimateContext()),points===41);
            f.cd[skillIds[0]]=0;
            assert.equal(U.canCastUltimate(f.r,f.g.getClassUltimateContext()),false);
        }
    }
});
