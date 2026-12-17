(function initCombatTurnRuntime(global){
    'use strict';

    const balance = global.CombatBalance || (
        typeof module !== 'undefined' && module.exports
            ? require('./combat-balance.js')
            : null
    );

    const PHASE_ORDERS = Object.freeze({
        player:Object.freeze(['turnStart','companionTurnStart','playerAction','statusEffects','companionRegen','petAction','turnEnd','cardFinalize']),
        enemy:Object.freeze(['turnStart','companionTurnStart','enemyAction','statusEffects','companionRegen','petAction','turnEnd','cardFinalize']),
    });

    // Stop both clocks at the first eligible arrival, even within a single tick.
    function advanceRound(bars,used,playerSpeed,enemySpeed,elapsedMs){
        const rate = speed => Math.max(40,Math.min(300,Number(speed)||100))*0.36;
        const p=rate(playerSpeed), e=rate(enemySpeed);
        const pt=used==='player'?Infinity:(100-bars.player)/p;
        const et=used==='enemy'?Infinity:(100-bars.enemy)/e;
        const seconds=Math.min(Math.max(0,elapsedMs)/1000,pt,et);
        bars.player=Math.min(100,bars.player+p*seconds);
        bars.enemy=Math.min(100,bars.enemy+e*seconds);
        const actor=seconds>=pt?'player':seconds>=et?'enemy':null;
        if(actor)bars[actor]=100;
        return actor;
    }

    function tickAtbGauges(state,playerSpeed,enemySpeed,elapsedMs){
        const elapsedSeconds = Math.max(0,Math.min(Number(elapsedMs) || 0,250)) / 1000;
        const fillScale = 0.36;
        state.player = Math.min(100,state.player + Math.max(40,Math.min(300,Number(playerSpeed) || 100)) * elapsedSeconds * fillScale);
        state.enemy = Math.min(100,state.enemy + Math.max(40,Math.min(300,Number(enemySpeed) || 100)) * elapsedSeconds * fillScale);
        let actor = null;
        if(state.player >= 100){
            actor = 'player';
        } else if(state.enemy >= 100){
            actor = 'enemy';
        }
        const displayedPlayer = state.player;
        const displayedEnemy = state.enemy;
        if(actor) state[actor] = 0;
        return {actor,player:displayedPlayer,enemy:displayedEnemy};
    }
    function getCombatPacingMultiplier(classData,level){
        if(!balance?.getClassCombatPacing) throw new Error('CombatBalance.getClassCombatPacing is required');
        const resolvedValue = Number(classData?.combatPacing);
        if(Number.isFinite(resolvedValue)) return Math.max(0.5,Math.min(1.5,resolvedValue));
        return balance.getClassCombatPacing(classData?.combatArchetype,level);
    }
    function scaleOutgoingDamage(damage,classData,level){
        if(!balance?.scaleOutgoingDamage) throw new Error('CombatBalance.scaleOutgoingDamage is required');
        const resolvedValue = Number(classData?.combatPacing);
        if(Number.isFinite(resolvedValue)){
            return Math.max(0,Math.floor((Number(damage) || 0) * getCombatPacingMultiplier(classData,level)));
        }
        return balance.scaleOutgoingDamage(damage,classData?.combatArchetype,level);
    }
    function getSurvivalPacingMultiplier(classData,level = 1){
        if(!balance?.getClassSurvivalPacing) throw new Error('CombatBalance.getClassSurvivalPacing is required');
        return balance.getClassSurvivalPacing(classData?.combatArchetype,level);
    }
    function scaleIncomingDamage(damage,classData,level){
        if(!balance?.calculateIncomingDamage) throw new Error('CombatBalance.calculateIncomingDamage is required');
        return balance.calculateIncomingDamage({
            damage,
            alreadyDefended:true,
            classArchetype:classData?.combatArchetype,
            level,
        });
    }
    function scaleCriticalTaken(damage,classData,level,criticalDamagePercent){
        if(!balance?.scaleCriticalTaken) throw new Error('CombatBalance.scaleCriticalTaken is required');
        return balance.scaleCriticalTaken(
            damage,
            classData?.combatArchetype,
            level,
            criticalDamagePercent,
        );
    }

    function getPhaseOrder(actor){
        if(actor !== 'player' && actor !== 'enemy') throw new Error(`invalid combat actor: ${actor}`);
        return [...PHASE_ORDERS[actor]];
    }
    function stop(reason = 'terminal'){return Object.freeze({stop:true,reason});}
    function runTurn(options = {}){
        const actor = options.actor;
        const rng = typeof options.rng === 'function' ? options.rng :Math.random;
        const hooks = options.hooks || {};
        const isTerminal = typeof options.isTerminal === 'function' ? options.isTerminal :() => false;
        const phases = getPhaseOrder(actor);
        const completedPhases = [];
        const context = {actor,roll:() => rng(),rng,stop};
        for(const phase of phases){
            if(isTerminal()) return {
                completed:false,
                reason:'terminal',
                completedPhases,
                actor,
            };
            const result = typeof hooks[phase] === 'function' ? hooks[phase](context) :null;
            completedPhases.push(phase);
            if(result?.stop || isTerminal()) return {
                completed:false,
                reason:result?.reason || 'terminal',
                completedPhases,
                actor,
            };
        }
        return {completed:true,completedPhases,actor};
    }

    const api = Object.freeze({
        getPhaseOrder,
        advanceRound,
        tickAtbGauges,
        getCombatPacingMultiplier,
        scaleOutgoingDamage,
        getSurvivalPacingMultiplier,
        scaleIncomingDamage,
        scaleCriticalTaken,
        runTurn,
        stop,
    });
    global.CombatTurnRuntime = api;
    if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window :globalThis);
