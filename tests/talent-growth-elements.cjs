'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const fixtures=new WeakMap();
function setup(f){
    const c=f.h.context;
    if(fixtures.has(c))return fixtures.get(c);
    if(!c.PixelElements){
        const filename=path.join(__dirname,'../js/pixel-elements.js');
        vm.runInContext(fs.readFileSync(filename,'utf8'),c,{filename});
    }
    const hooks=vm.runInContext(`({
        busy:()=>!!(isBattleInProgress||isExploreEncounterPending||battleEndCallback),
        finish:()=>{
            if(battleEndCallback){const done=battleEndCallback;battleEndCallback=null;done();}
            isBattleInProgress=false;
        }
    })`,c);
    // Follow enemy level, not the floor number: a constellation's first
    // encounter can be easier than the preceding constellation's boss.
    const entries=['metal','wood','water','fire','earth'].flatMap(id=>
        c.PixelElements.floors(id).map(e=>({
            key:e.key,realmId:id,constellationId:e.constellationId,floorIndex:e.floorIndex,
            floor:e.floor.floor,level:e.level,enemyLevel:e.floor.enemy.level,
            ap:e.floor.ap,boss:!!e.floor.enemy.isBoss
        }))).sort((a,b)=>a.enemyLevel-b.enemyLevel||a.level-b.level||Number(a.boss)-Number(b.boss))
        .map((entry,index)=>({...entry,index}));
    const fixture={...hooks,entries};
    fixtures.set(c,fixture);
    return fixture;
}
function floors(f){return setup(f).entries}

// Replace just the browser boundary for the duration of the native calls.
// The caller runs its own battle clock between entry and settlement.
function withBattle(c,adapter,action){
    const old=c.PixelBattle;
    c.PixelBattle=adapter;
    try{return action()}
    finally{if(old===undefined)delete c.PixelBattle;else c.PixelBattle=old}
}
function enter(f,s,index){
    const c=f.h.context,{entries,busy}=setup(f);
    const floor=entries[index];
    if(!Number.isInteger(index)||!floor)return {reason:'index'};
    if(f.h.api.getState()!==s)f.h.api.setState(s);
    if(s.pixelBattle||s.currentZodiacFloor||busy())return {reason:'busy'};
    if(s.player.level<floor.level)return {reason:'level',level:floor.level};
    if(s.player.hp<=0)return {reason:'hp'};
    if(s.player.ap<floor.ap)return {reason:'ap',ap:floor.ap};
    const before=s.player.ap;
    const challenge=(value,context)=>{
        // The audit VM starts its clock at Unix epoch 0. Saved battle times must be positive.
        if(context.battleStartTime===0)context.battleStartTime=1;
        const enemy=c.PixelGameDifficulty.applyEnemy(value,s.gameDifficulty);
        const paidAp=before-s.player.ap;
        if(paidAp!==context.apCost||!c.PixelElements.validChallenge(context))throw Error('Invalid entry '+floor.key);
        s.pixelBattle={version:1,phase:'combat',paidAp,challenge:context,rewards:[],logs:[],
            gameDifficulty:enemy.gameDifficulty,enemyName:enemy.name};
        return {enemy,challenge:context,index,key:floor.key,paidAp};
    };
    return withBattle(c,{challenge},()=>c.challengeZodiacFloor(
        floor.realmId,floor.constellationId,floor.floorIndex,{native:true}
    ))||{reason:'blocked'};
}
function settle(f,s,enc,outcome,enemy=enc.enemy,stats){
    const c=f.h.context,record=s.pixelBattle;
    if(outcome!=='victory'&&outcome!=='defeat')throw Error('Invalid five-element outcome');
    if(!record||record.phase!=='combat'||record.challenge!==enc.challenge||
        !c.PixelElements.validChallenge(enc.challenge))throw Error('No matching five-element battle');
    if(f.h.api.getState()!==s)f.h.api.setState(s);
    record.phase='result';
    record.outcome=outcome;
    if(outcome==='defeat'&&s.pixelMounts)s.pixelMounts.riding=false;
    const updateUI=c.updateUI;
    try{
        // Preserve the nonvisual work of the native post-battle UI update.
        c.updateUI=()=>{c.recalculateStats();c.calculateSetEffects();c.normalizeBattleProgressState()};
        const result=withBattle(c,{active:true,deferring:true},()=>
            c.PixelElements.settle(outcome,enc.challenge,enemy,stats));
        return {...result,rewards:record.rewards,dailyGold:record.dailyGold||0,paidAp:record.paidAp};
    }finally{
        c.updateUI=updateUI;
        setup(f).finish();
        s.pixelBattle=null;
    }
}
module.exports={setup,floors,enter,settle};
