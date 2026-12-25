'use strict';
// 自動出招：逐條檢查判斷，再用同一批角色與敵人對打，確認比舊的固定順序更會贏。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const box={console,Math,performance};box.window=box;box.globalThis=box;vm.createContext(box);
for(const f of ['combat-balance','skill-system','pixel-atb'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),box);
const K=box.SharedSkillSystem,choose=box.PixelATB.chooseTactic;let checks=0;
const hero=o=>({class:'道法真君',atk:1000,def:300,hp:10000,maxHp:10000,critDmg:170,armorPen:0,sharedSkillEffects:{},...o});
const foe=o=>({hp:30000,maxHp:30000,atk:900,def:200,...o});
const rows=ids=>ids.map(id=>({skill:K.getScaledSkill(id,100,0)}));
const is=(input,kind,id,label)=>{const r=choose({player:hero(),enemy:foe(),...input,skills:rows(input.ids||[])});assert.equal(r.kind+(r.id?':'+r.id:''),kind+(id?':'+id:''),label);checks++;};
is({ids:['po-jun-jian-jue','jin-gang-hu-ti']},'skill','po-jun-jian-jue','full health attacks instead of shielding');
is({ids:['po-jun-jian-jue','kai-shan-zhan']},'skill','kai-shan-zhan','picks the strongest hit');
is({ids:['kai-shan-zhan'],enemy:foe({hp:100}),ultimate:true},'attack',null,'a nearly dead enemy only needs a normal attack');
is({ids:['kai-shan-zhan','po-jun-jian-jue'],enemy:foe({hp:1100})},'skill','po-jun-jian-jue','finishes with the cheaper skill');
is({ids:['hui-chun-shu','po-jun-jian-jue'],player:hero({hp:600})},'skill','hui-chun-shu','heals before a lethal hit');
is({ids:['hui-chun-shu','po-jun-jian-jue'],player:hero({hp:6000}),enemy:foe({hp:3000})},'skill','po-jun-jian-jue','keeps attacking when already winning');
const charge=x=>({skillRuntime:{charging:{skillId:'x',interrupted:false,interruptible:true,...x}}});
is({ids:['jin-gang-hu-ti','po-jun-jian-jue'],enemy:foe(charge())},'skill','po-jun-jian-jue','interrupts a breakable charge with damage');
is({ids:['jin-gang-hu-ti'],enemy:foe(charge())},'attack',null,'interrupts with a normal attack when no damaging skill is ready');
is({ids:['po-jun-jian-jue'],player:hero({hp:2500}),enemy:foe(charge({interruptible:false}))},'guard',null,'guards against an unbreakable heavy charge');
is({ids:['po-jun-jian-jue'],player:hero({hp:2500}),lastKind:'guard',enemy:foe(charge({interruptible:false}))},'skill','po-jun-jian-jue','never guards twice in a row');
is({ids:['po-jun-jian-jue'],ultimate:true},'ultimate',null,'uses a ready ultimate');
is({ids:['po-jun-jian-jue'],player:hero({class:'鐵壁真君'}),ultimate:true},'skill','po-jun-jian-jue','bulwark keeps its healing ultimate at full health');
is({ids:['po-jun-jian-jue'],player:hero({class:'鐵壁真君',hp:5000}),ultimate:true},'ultimate',null,'bulwark heals when hurt');
is({ids:['po-jia-zhou'],player:hero({sharedSkillEffects:{enemyDefenseDown:{actions:1}}})},'attack',null,'does not stack the same weakness');
is({ids:['po-jun-jian-jue'],player:hero({hp:3500}),potion:3000,healAt:40},'potion',null,'drinks below the chosen health');
is({ids:['po-jun-jian-jue'],player:hero({hp:4500}),potion:3000,healAt:40},'skill','po-jun-jian-jue','does not drink above it');
is({ids:['hui-chun-shu'],player:hero({hp:3500}),potion:3000,healAt:40},'skill','hui-chun-shu','heals with a skill before spending a potion');
is({ids:[],player:hero({class:'鐵壁真君',hp:3500}),ultimate:true,potion:3000,healAt:40},'ultimate',null,'heals with a restoring ultimate before spending a potion');
is({ids:['po-jun-jian-jue'],player:hero({hp:3500}),potion:3000,healAt:0},'skill','po-jun-jian-jue','never drinks when turned off');
is({ids:['po-jun-jian-jue'],player:hero({hp:3500}),potion:100,healAt:40},'skill','po-jun-jian-jue','does not waste a tiny potion');
is({ids:['po-jun-jian-jue'],player:hero({hp:1000}),enemy:foe({atk:4500}),lastKind:'guard',potion:1200,healAt:40},'potion',null,'never falls while still carrying potions');
is({ids:[],player:hero({hp:3500}),enemy:foe({hp:100}),potion:3000,healAt:40},'attack',null,'finishes the enemy instead of drinking');
is({ids:[]},'attack',null,'no skills falls back to attacking');
{const p=hero(),e=foe(),before=JSON.stringify([p,e]);choose({player:p,enemy:e,skills:rows(K.catalog.filter(s=>s.type==='active').map(s=>s.id)),ultimate:true});assert.equal(JSON.stringify([p,e]),before,'choosing never changes the fighters');checks++;}
function rng(seed){return ()=>{seed=seed*1664525+1013904223>>>0;return seed/4294967296;};}
const actives=K.catalog.filter(s=>s.type==='active').map(s=>s.id);
function duel(smart,seed){
    const r=rng(seed),pool=[...actives],ids=[];while(ids.length<3)ids.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
    const player=hero({shield:0}),enemy=foe({hp:12600+r()*10800,atk:880+r()*440,skillRuntime:{charging:null}});enemy.maxHp=enemy.hp;player.atk=1000;
    const state=K.createActiveCombatState(ids),runtime=player.sharedSkillEffects,bar={player:0,enemy:0};let last=null,guard=false;
    for(let turn=1;turn<=80;turn++){
        guard=false;K.completePlayerAction(state);
        let pick;
        if(smart)pick=choose({player,enemy,lastKind:last,skills:state.selected.filter(id=>!state.cooldowns[id]&&K.isActiveSkillEligible(id,{player,enemy})).map(id=>({skill:K.getScaledSkill(id,100,0)}))});
        else{const c=enemy.skillRuntime.charging;const s=c&&c.interruptible?null:K.chooseActiveSkill(state,{level:100,player,enemy});pick=s?{kind:'skill',id:s.id}:{kind:'attack'};}
        last=pick.kind;let dealt=0;
        if(pick.kind==='guard')guard=true;
        else if(pick.kind==='skill'){const before=player.sharedSkillEffects.precisionBuff;const res=K.resolveActiveSkill(K.getScaledSkill(pick.id,100,0),{player,enemy,gauges:bar,rng:r});dealt=K.applyResolvedEffects({player,enemy,runtime,atbState:bar},res).damage*(before?1.15:1);if(before)delete runtime.precisionBuff;K.markActiveSkillUsed(state,pick.id);}
        else dealt=box.CombatBalance.calculateDamage(player.atk,enemy.def,0,.9+r()*.2);
        for(const b of enemy.burns||[])if(b.duration-->0)dealt+=b.damage;
        enemy.hp-=dealt;const charge=enemy.skillRuntime.charging;if(charge&&charge.interruptible&&dealt>0)charge.interrupted=true;
        if(enemy.hp<=0)return {win:true,left:player.hp/player.maxHp,turn};
        // 疾風步等推進行動條：滿三成換算成一次額外行動的機率。
        if(bar.player&&r()<bar.player/100){bar.player=0;continue;}bar.player=0;
        let power=1;if(charge){enemy.skillRuntime.charging=null;power=charge.interrupted?0:1.9;}
        else if(turn%6===4){enemy.skillRuntime.charging={skillId:'x',interrupted:false,interruptible:r()<.5};power=0;}
        if(power){let hit=box.CombatBalance.calculateDamage(enemy.atk*power,player.def,0,.9+r()*.2);if(guard)hit*=.6;hit=K.resolvePlayerIncomingHit(runtime,hit,r).damage;
            const block=Math.min(player.shield,hit);player.shield-=block;player.hp-=hit-block;player.lastDamageTaken=hit;}
        K.completeEnemyAction(runtime,enemy);
        if(player.hp<=0)return {win:false,left:0,turn};
    }
    return {win:false,left:player.hp/player.maxHp,turn:80};
}
const N=4000,sum=smart=>{const all=Array.from({length:N},(_,i)=>duel(smart,i*7919+13));return {win:all.filter(x=>x.win).length/N*100,turns:all.filter(x=>x.win).reduce((n,x)=>n+x.turn,0)/Math.max(1,all.filter(x=>x.win).length),stuck:all.filter(x=>x.turn===80&&!x.win).length};};
const old=sum(false),now=sum(true);
console.log('舊',old,'新',now);
assert.ok(now.win>old.win+7,'smarter choices win clearly more often');assert.equal(now.stuck,0,'never stalls a fight');checks+=2;
console.log('PASS auto tactics '+checks);
