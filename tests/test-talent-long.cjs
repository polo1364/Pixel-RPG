'use strict';
// Run each class in its own production VM. No player saves, network or wall-clock timers.
const assert=require('node:assert/strict');
const {isMainThread,Worker,workerData}=require('node:worker_threads');
const fs=require('node:fs'),vm=require('node:vm');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {route,plan}=require('./class-talent-plans.cjs');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
const classes=Object.keys(ClassTalentData.classes);
const builds=[[0,0,0],[69,31,0],[31,69,0],[30,0,70],[51,18,31],[31,51,18],[34,33,33]];
const trees=['attack','defense','support'];
const skills=['po-jun-jian-jue','san-cai-lian-zhan','tie-gu'];
const profiles=[
    ['tie-gu','qiang-jian-ti-po','zhi-ming-zhi-jue'],
    ['po-jun-jian-jue','tie-gu','qiang-jian-ti-po'],
    skills,
    ['po-jun-jian-jue','san-cai-lian-zhan','hui-chun-shu']
];
const folder='tmp/talent-long';
const days=Number(process.argv[2]||30);
assert.ok(Number.isInteger(days)&&days>=1&&days<=365);
function run(cls){
    const f=create(),h=f.h,c=h.context,generate=c.audit.generateEnemy;
    const bosses=vm.runInContext('DUNGEONS_DATA.boss.difficulties',c);
    const rows=[],plans=[],carry=new Map();
    const seed=n=>{c.Math=Object.create(Math);c.Math.random=rng(n);};
    let ult,casts;
    const combat=c.ClassTalentCombat;
    c.ClassTalentCombat={...combat,
        afterUltimate(...args){ult++;return combat.afterUltimate(...args);},
        skill(...args){casts++;return combat.skill(...args);}
    };
    for(const [build,target] of builds.entries()){
        for(let mask=0;mask<(build?4:1);mask++){
            const state={player:{class:cls}};
            const ranks=Object.assign({},...trees.map((tree,i)=>plan(route(state,tree,mask),target[i])));
            assert.equal(ClassTalents.validate(state,ranks,100),'');
            assert.equal(Object.values(ranks).reduce((a,b)=>a+b,0),build?100:0);
            plans.push({build,mask,ranks});
        }
    }
    // Same 100 points with and without active skills. Never buy focus in this control.
    for(const [profile] of profiles.entries()){
        for(const [build,target] of [[0,[0,0,0]],[7,[51,49,0]],[3,[30,0,70]]]){
            const state={player:{class:cls}};
            const ranks=Object.assign({},...trees.map((tree,i)=>plan(
                route(state,tree,0).filter(n=>n.id!=='attack-07'),target[i])));
            assert.equal(ClassTalents.validate(state,ranks,100),'');
            plans.push({build,profile,mask:0,ranks});
        }
    }
    for(let d=0;d<days;d++){
        const stage=Math.min(2,Math.floor(3*d/days)),level=[100,125,150][stage];
        const daySeed=131071+1009*d;
        const rarity=['Fine','Rare','Epic'][stage];
        seed(daySeed);
        const base=f.state(cls,level,'normal',skills.slice());
        assert.deepEqual(f.equip(base,rarity,77),[]);
        const floor=11+(d%5)*3;
        const region=4+stage+(d%2);
        const difficulty=d%5===4?'hell':d%2?'hard':'normal',boss=bosses[difficulty];
        seed(daySeed+1);
        const field=generate(c.audit.REGIONS[region],false);
        const controls=new Map();
        const enemies={field,dungeon:{...boss.enemy,level:boss.level,maxHp:boss.enemy.hp},tower:null,adaptive:null};
        for(const [id,{build,mask,ranks,profile}] of plans.entries()){
            for(const [kind,fixed] of Object.entries(enemies)){
                const s=structuredClone(base);
                if(profile!==undefined)s.player.skills=profiles[profile].slice();
                const ct=c.ClassTalents.ensure(s);
                Object.assign(ct,{ranks:{...ranks},focusSlot:ranks['attack-07']?0:null,
                    passiveId:ranks['support-11']?'jian-xin-tong-ming':null});
                if(carry.get(id))ct.nextCharge=carry.get(id);
                if(kind!=='field')s.pixelBattle={challenge:kind==='dungeon'?{kind,dungeonId:'boss',difficulty}:{kind:'tower',floor}};
                h.api.setState(s);h.api.recalculateStats();s.player.hp=s.player.maxHp;
                seed(daySeed+2);
                // Changing passive skills also changes tower scaling. Each profile needs its own control.
                if(!build&&kind==='tower')controls.set(profile,c.generateEndlessMonster(floor));
                const enemy=fixed||(kind==='tower'?controls.get(profile):c.generateEndlessMonster(floor));
                const maxHp=s.player.maxHp;
                c.audit.generateEnemy=()=>structuredClone(enemy);
                casts=ult=0;
                const result=f.fight(s,{seed:daySeed+({field:7,dungeon:8,tower:9,adaptive:9})[kind],boss:true,maxSeconds:300});
                const label=[cls,d,build,mask,kind].join('/');
                assert.ok(['victory','defeat'].includes(result.outcome),label+' '+result.outcome);
                assert.ok([result.hp,result.enemyHp,maxHp,s.player.atk,s.player.def].every(Number.isFinite),label);
                assert.ok(!result.logs.some(x=>/NaN|Infinity/.test(x.message)),label);
                // Adaptive is the live route. Fixed tower is a control, so it cannot consume carry.
                if(kind!=='tower')carry.set(id,ct.nextCharge);
                if(!build&&kind==='adaptive'){
                    const control=rows.at(-1);
                    assert.equal(result.seconds,control.seconds,label+' zero-point tower control');
                    assert.equal(Number(result.outcome==='victory'),control.win,label);
                }
                rows.push({day:d+1,level,build,profile,mask,kind,enemy:enemy.name,hp:enemy.hp,atk:enemy.atk,
                    win:Number(result.outcome==='victory'),seconds:result.seconds,
                    left:Math.max(0,result.hp)/maxHp,casts,ult});
            }
        }
    }
    assert.equal(rows.length,days*plans.length*4);

    fs.writeFileSync(folder+'/'+cls+'.json',JSON.stringify({cls,skills,profiles,builds:[...builds,[51,49,0]],plans,rows}));
}
if(isMainThread){
    fs.mkdirSync(folder,{recursive:true});
    const queue=classes.slice();
    async function next(){
        while(queue.length){
            const cls=queue.shift();
            await new Promise((resolve,reject)=>{
                const task=new Worker(__filename,{workerData:cls,argv:[String(days)]});
                task.once('error',reject);
                task.once('exit',code=>code?reject(Error(cls+' '+code)):resolve());
            });
            console.log(cls,days*148);
        }
    }
    Promise.all(Array.from({length:Math.min(9,require('os').availableParallelism())},next))
        .then(()=>console.log('Finished',days*148*classes.length)).catch(e=>{console.error(e);process.exitCode=1;});
}else run(workerData);
