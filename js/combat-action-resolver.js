(function initCombatActionResolver(global){
    'use strict';

    function emitLogs(log,entries){
        if(typeof log !== 'function' || !Array.isArray(entries)) return;
        entries.forEach(entry => {
            if(Array.isArray(entry)) log(entry[0],entry[1],entry[2]);
            else if(entry && entry.message !== undefined) log(entry.type || '戰鬥',entry.message,entry.details);
        });
    }
    function finishOutcome(finish,outcome,details){
        if(!outcome) return;
        if(typeof finish === 'function') finish(outcome,details);
        else if(typeof finish?.[outcome] === 'function') finish[outcome](details);
    }
    function terminalResult(actor,reason = 'terminal'){
        return {actor,completed:false,skipped:false,reason};
    }
    function createContext(actor,options){
        const rng = typeof options.rng === 'function' ? options.rng :Math.random;
        return {
            actor,
            rng,
            roll:() => rng(),
            catalog:options.catalog || {},
            log:options.log,
            finish:options.finish,
            isTerminal:typeof options.isTerminal === 'function' ? options.isTerminal :() => false,
        };
    }
    function resolvePlayerAction(options = {}){
        const context = createContext('player',options);
        if(context.isTerminal()) return terminalResult('player');
        const skillState = typeof options.skill?.begin === 'function'
            ? options.skill.begin(context) || {}
            :{};
        emitLogs(context.log,skillState.logs);
        if(skillState.outcome){
            finishOutcome(context.finish,skillState.outcome,{context,skillState});
            return terminalResult('player',skillState.outcome);
        }
        if(context.isTerminal()) return terminalResult('player');
        let controlState = {controlled:Boolean(skillState.controlled),cleansed:false};
        if(skillState.controlled && typeof options.resolveControl === 'function'){
            controlState = options.resolveControl({...context,skillState}) || controlState;
        }
        emitLogs(context.log,controlState.logs);
        if(context.isTerminal()) return terminalResult('player');
        if(controlState.controlled && !controlState.cleansed){
            if(typeof options.skill?.complete === 'function'){
                options.skill.complete({...context,skillState,controlState,skipped:true});
            }
            return {actor:'player',completed:true,skipped:true,reason:'controlled',skillState,controlState};
        }
        const actionResult = typeof options.performAction === 'function'
            ? options.performAction({...context,skillState,controlState}) || {}
            :{};
        emitLogs(context.log,actionResult.logs);
        if(actionResult.outcome){
            finishOutcome(context.finish,actionResult.outcome,{context,skillState,controlState,actionResult});
            return terminalResult('player',actionResult.outcome);
        }
        if(context.isTerminal()) return terminalResult('player');
        if(options.completeAfterAction !== false && typeof options.skill?.complete === 'function'){
            options.skill.complete({...context,skillState,controlState,actionResult,skipped:false});
        }
        return {actor:'player',completed:true,skipped:false,skillState,controlState,actionResult};
    }
    function resolveEnemyAction(options = {}){
        const context = createContext('enemy',options);
        if(context.isTerminal()) return terminalResult('enemy');
        const beforeResult = typeof options.beforeAction === 'function'
            ? options.beforeAction(context) || {}
            :{};
        emitLogs(context.log,beforeResult.logs);
        if(beforeResult.outcome){
            finishOutcome(context.finish,beforeResult.outcome,{context,beforeResult});
            return terminalResult('enemy',beforeResult.outcome);
        }
        if(context.isTerminal()) return terminalResult('enemy');
        const controlState = typeof options.resolveControl === 'function'
            ? options.resolveControl(context) || {controlled:false}
            :{controlled:false};
        emitLogs(context.log,controlState.logs);
        if(context.isTerminal()) return terminalResult('enemy');
        if(controlState.controlled){
            if(typeof options.skill?.complete === 'function'){
                options.skill.complete({...context,controlState,skipped:true});
            }
            return {actor:'enemy',completed:true,skipped:true,reason:'controlled',controlState};
        }
        const skillResult = typeof options.skill?.perform === 'function'
            ? options.skill.perform({...context,controlState}) || {}
            :{type:'normalAttack'};
        emitLogs(context.log,skillResult.logs);
        if(skillResult.outcome){
            finishOutcome(context.finish,skillResult.outcome,{context,controlState,skillResult});
            return terminalResult('enemy',skillResult.outcome);
        }
        if(context.isTerminal()) return terminalResult('enemy');
        let actionResult = {};
        if(skillResult.type === 'normalAttack'){
            actionResult = typeof options.performAction === 'function'
                ? options.performAction({...context,controlState,skillResult}) || {}
                :{};
            emitLogs(context.log,actionResult.logs);
        }
        if(actionResult.outcome){
            finishOutcome(context.finish,actionResult.outcome,{context,controlState,skillResult,actionResult});
            return terminalResult('enemy',actionResult.outcome);
        }
        if(context.isTerminal()) return terminalResult('enemy');
        if(actionResult.skipAfterAction){
            return {actor:'enemy',completed:true,skipped:false,controlState,skillResult,actionResult};
        }
        const afterResult = typeof options.afterAction === 'function'
            ? options.afterAction({...context,controlState,skillResult,actionResult}) || {}
            :{};
        emitLogs(context.log,afterResult.logs);
        if(afterResult.outcome){
            finishOutcome(context.finish,afterResult.outcome,{context,controlState,skillResult,actionResult,afterResult});
            return terminalResult('enemy',afterResult.outcome);
        }
        if(context.isTerminal()) return terminalResult('enemy');
        if(options.completeAfterAction !== false && typeof options.skill?.complete === 'function'){
            options.skill.complete({...context,controlState,skillResult,actionResult,afterResult,skipped:false});
        }
        return {actor:'enemy',completed:true,skipped:false,controlState,skillResult,actionResult,afterResult};
    }

    const api = Object.freeze({resolvePlayerAction,resolveEnemyAction});
    global.CombatActionResolver = api;
    if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window :globalThis);
