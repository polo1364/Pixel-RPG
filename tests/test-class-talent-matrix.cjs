'use strict';
// Fixed equipment, skills and battle RNG. Uses the project's combat parity fixture, not real saves.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {route,plan}=require('./class-talent-plans.cjs');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
const fixture=create(), {h}=fixture, c=h.context;
const trees=['attack','defense','support'];
const builds=[[69,31,0],[31,69,0],[30,0,70],[51,18,31],[31,51,18],[34,33,33],[0,0,0]];
const ids=['po-jun-jian-jue','san-cai-lian-zhan','tie-gu'];
const bosses=vm.runInContext('DUNGEONS_DATA.boss.difficulties',c);
const generate=c.audit.generateEnemy;
let hits,casts,ultimates;
const combat=c.ClassTalentCombat;
c.ClassTalentCombat={...combat,
    event(state,name,...rest){if(name==='incomingHit')hits++;return combat.event(state,name,...rest);},
    skill(...args){casts++;return combat.skill(...args);},
    afterUltimate(...args){ultimates++;return combat.afterUltimate(...args);}
};
function orderedBuild(state,target,mask){
    // Alternate trees by fraction completed. Any prefix must still be a valid build.
    const queues=trees.map((tree,index)=>{
        const nodes=route(state,tree,mask),ranks=plan(nodes,target[index]);
        return nodes.flatMap(n=>Array(ranks[n.id]||0).fill(n.id));
    });
    const order=[];
    while(queues.some(q=>q.length)){
        const options=queues.map((q,i)=>q.length?1-q.length/target[i]:Infinity);
        order.push(queues[options.indexOf(Math.min(...options))].shift());
    }
    return order;
}
const rows=[],orders={};
for(const cls of Object.keys(ClassTalentData.classes)){
    for(const level of [1,30,50,75,100,150]){
        const original=fixture.state(cls,level,'normal',ids);
        original.iteration.count=level===1?1:0;
        fixture.equip(original,'Fine',77);
        c.Math=Object.create(Math);c.Math.random=rng(61);
        const dungeon=level>=100?'normal':'easy';
        const base=bosses[dungeon];
        const enemies={
            field:generate(c.audit.REGIONS[Math.max(0,Math.floor(level/22)-1)],false),
            dungeon:{...base.enemy,level:base.level,maxHp:base.enemy.hp},
            tower:c.generateEndlessMonster(11)
        };
        for(const [i,target] of builds.entries()){
            const mask=i%4,key=cls+'-'+target.join('/');
            const steps=orders[key]??=orderedBuild(original,target,mask);
            const ranks={};
            for(const id of steps.slice(0,level===1?100:level))ranks[id]=(ranks[id]||0)+1;
            assert.equal(ClassTalents.validate(original,ranks,100),'',key+'@'+level);
            const state=structuredClone(original);
            const ct=c.ClassTalents.ensure(state);
            Object.assign(ct,{ranks,focusSlot:ranks['attack-07']?0:null,passiveId:ranks['support-11']?'jian-xin-tong-ming':null});
            for(const [kind,enemy] of Object.entries(enemies)){
                const s=structuredClone(state);
                if(kind!=='field')s.pixelBattle={challenge:{kind,dungeonId:'boss',difficulty:dungeon,floor:11}};
                h.api.setState(s);h.api.recalculateStats();s.player.hp=s.player.maxHp;
                c.audit.generateEnemy=()=>structuredClone(enemy);
                hits=casts=ultimates=0;
                const result=fixture.fight(s,{seed:187,boss:true,maxSeconds:240});
                const label=key+'@'+level+':'+kind;
                assert.ok(['victory','defeat'].includes(result.outcome),label+' '+result.outcome);
                assert.ok([result.hp,result.enemyHp,s.player.atk,s.player.def,s.player.maxHp].every(Number.isFinite),label);
                assert.ok(!result.logs.some(x=>/NaN|Infinity/.test(x.message)),label);
                rows.push({cls,level,build:target.join('/'),kind,enemy:enemy.name,outcome:result.outcome,
                    remaining:result.hp,enemyHp:result.enemyHp,seconds:result.seconds,hits,casts,ultimates});
            }
        }
    }
}
assert.equal(rows.length,9*6*7*3);
assert.ok(rows.some(r=>r.ultimates>0));
assert.ok(rows.some(r=>r.casts>0));
const summary={};
for(const kind of ['field','dungeon','tower']){
    const group=rows.filter(r=>r.kind===kind);
    summary[kind]={battles:group.length,wins:group.filter(r=>r.outcome==='victory').length,
        longest:Math.max(...group.map(r=>r.seconds)),ultimates:group.reduce((s,r)=>s+r.ultimates,0)};
}
fs.mkdirSync('tmp/class-talent-matrix',{recursive:true});
fs.writeFileSync('tmp/class-talent-matrix/results.json',JSON.stringify({skills:ids,summary,orders,rows},null,2));
console.log(summary);
