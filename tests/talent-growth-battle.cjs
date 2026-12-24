'use strict';

const {rng}=require('./pixel-combat-audit-helpers.cjs');
const noop=()=>{};

// Drive the production auto-battle loop, including its 50 ms gauge and regen ticks.
// The caller owns enemy generation, HP preparation and all post-battle rewards.
function fight(f,s,enemy,seed){
    const {api,context:c}=f.h;
    api.setState(s);
    const random=rng(seed);
    let low=s.player.hp,ticks=0,tick,cancel,result;
    const hooks={
        Math:Object.assign(Object.create(Math),{random}),
        performance:{now:()=>ticks*50},
        setInterval(callback,ms){
            if(ms!==50||tick)throw new Error('Unexpected interval in growth battle: '+ms);
            tick=callback;
            return 1;
        },
        clearInterval(id){if(id===1)tick=null;},
        persistActiveEncounter:noop,playSound:noop,addLog:noop,showEnemyHP:noop,
        emitPremiumCombatActiveVfx:noop,emitPremiumCombatClassMechanicVfx:noop,
        // Keep the non-visual work of updateUI, including the set's HP regeneration.
        updateUI(){c.recalculateStats();c.calculateSetEffects();c.normalizeBattleProgressState();},
        PixelBattle:{
            phase:'combat',begin:noop,refreshStatus:noop,gauges:noop,updatePlayer:noop,updateEnemy:noop,
            finish(outcome,enemy,stats){
                result={outcome,enemy,stats,seconds:ticks/20,hp:s.player.hp};
                return true;
            }
        }
    };
    const options={rng:random};
    require('./talent-growth-atb.cjs').install(c,hooks);
    options.initialAtbState={waiting:{auto:true}};
    const previous={};
    for(const key in hooks)if(Object.hasOwn(c,key))previous[key]=c[key];
    Object.assign(c,hooks);
    try{
        cancel=api.battle(enemy,null,null,options);
        if(!c.PixelATB.current?.clock.auto)throw new Error('Auto ATB did not start');
        while(!result){
            if(!tick||++ticks>20*3600)throw new Error('Growth battle stalled: '+enemy.name+' seed '+seed);
            tick();
            low=Math.min(low,s.player.hp);
        }
        return {...result,low};
    }finally{
        try{cancel?.();}
        finally{
            for(const key in hooks){
                if(Object.hasOwn(previous,key))c[key]=previous[key];
                else delete c[key];
            }
        }
    }
}

module.exports={fight};
