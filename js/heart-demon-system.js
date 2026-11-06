(function initHeartDemonSystem(global){
    'use strict';

    const TYPES = Object.freeze(['greed','wrath','ignorance','pride','suspicion']);
    const SOURCE_RULES = Object.freeze({
        extra_reward:{type:'greed',amount:4,dailyCap:20},
        repeated_defeat:{type:'wrath',amount:3,dailyCap:18},
        unprepared_breakthrough:{type:'ignorance',amount:8,dailyCap:16},
        reckless_low_hp:{type:'pride',amount:4,dailyCap:20},
        loadout_churn:{type:'suspicion',amount:3,dailyCap:15},
    });
    const emptyValues = () => Object.fromEntries(TYPES.map(type => [type,0]));
    const number = (value,min=0,max=Infinity) => Math.min(max,Math.max(min,Number.isFinite(Number(value)) ? Number(value) :0));
    const clone = value => JSON.parse(JSON.stringify(value));

    function getStage(value){
        const current = number(value,0,100);
        if(current >= 100) return 'eruption';
        if(current >= 75) return 'corruption';
        if(current >= 50) return 'growth';
        if(current >= 25) return 'disturbed';
        return 'clear';
    }
    function normalize(input){
        const source = input && typeof input === 'object' ? input :{};
        const state = {
            version:1,
            values:emptyValues(),
            resistances:{},
            dominant:null,
            dominantUpdatedAt:number(source.dominantUpdatedAt),
            recentSources:Array.isArray(source.recentSources) ? source.recentSources.slice(-20).map(item => ({...item})) :[],
            sourceTotals:source.sourceTotals && typeof source.sourceTotals === 'object' ? {...source.sourceTotals} :{},
            activePenalty:source.activePenalty && typeof source.activePenalty === 'object' ? {...source.activePenalty} :null,
            breakthroughPenaltyStacks:Math.floor(number(source.breakthroughPenaltyStacks,0,2)),
        };
        TYPES.forEach(type => {
            state.values[type] = number(source.values?.[type],0,100);
            state.resistances[type] = number(source.resistances?.[type],0,0.8);
        });
        state.dominant = getDominant(state,source.dominant);
        return state;
    }
    function getDominant(input,preferred=null){
        const state = input?.values ? input :normalize(input);
        const highest = Math.max(...TYPES.map(type => number(state.values[type],0,100)));
        if(highest <= 0) return null;
        const tied = TYPES.filter(type => state.values[type] === highest);
        if(preferred && tied.includes(preferred)) return preferred;
        for(let index=(state.recentSources || []).length - 1;index >= 0;index--){
            if(tied.includes(state.recentSources[index].heartDemon)) return state.recentSources[index].heartDemon;
        }
        return tied[0];
    }
    function sourceKey(source,now){
        const date = new Date(number(now) || Date.now());
        return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}:${source}`;
    }
    function appendSource(state,type,amount,source,now){
        state.recentSources.push({heartDemon:type,amount,source,at:number(now) || Date.now()});
        state.recentSources = state.recentSources.slice(-20);
        if(amount > 0){
            state.dominant = getDominant(state,type);
            state.dominantUpdatedAt = number(now) || Date.now();
        }else state.dominant = getDominant(state,state.dominant);
    }
    function add(input,type,requestedAmount,source,context={}){
        const state = normalize(input);
        if(!TYPES.includes(type) || context.offline || context.autoBattle) return {state,actual:0,events:[]};
        const rule = SOURCE_RULES[source];
        const baseAmount = number(requestedAmount || rule?.amount);
        if(baseAmount <= 0) return {state,actual:0,events:[]};
        const key = sourceKey(source,context.now);
        const used = number(state.sourceTotals[key]);
        const remaining = rule?.dailyCap == null ? Infinity :Math.max(0,rule.dailyCap - used);
        const resistance = number(state.resistances[type],0,0.8);
        const actual = Math.min(baseAmount * (1 - resistance),remaining,100 - state.values[type]);
        if(actual <= 0) return {state,actual:0,events:[]};
        state.values[type] = number(state.values[type] + actual,0,100);
        state.sourceTotals[key] = used + actual;
        appendSource(state,type,actual,source,context.now);
        return {state,actual,events:[{type:'heart_demon_changed',heartDemon:type,amount:actual,source}]};
    }
    function cleanse(input,type,requestedAmount,source,context={}){
        const state = normalize(input);
        if(!TYPES.includes(type)) return {state,actual:0,events:[]};
        const reduced = Math.min(number(requestedAmount),state.values[type]);
        if(reduced <= 0) return {state,actual:0,events:[]};
        state.values[type] -= reduced;
        appendSource(state,type,-reduced,source,context.now);
        return {state,actual:-reduced,events:[{type:'heart_demon_changed',heartDemon:type,amount:-reduced,source}]};
    }
    function getEffects(input,now=Date.now()){
        const state = normalize(input);
        const effects = {
            atkPct:0,defPct:0,accuracyPct:0,dodgePct:0,healingPct:0,craftSuccessPct:0,
            enlightenmentPct:0,bossDamageTakenPct:0,companionEffectPct:0,resonanceEffectPct:0,
            cultivationPaused:false,breakthroughPct:0,
        };
        const scale = type => ({clear:0,disturbed:0.25,growth:0.5,corruption:0.75,eruption:1})[getStage(state.values[type])];
        effects.healingPct -= 20 * scale('greed');
        effects.craftSuccessPct -= 10 * scale('greed');
        effects.atkPct += 8 * scale('wrath');
        effects.defPct -= 15 * scale('wrath');
        effects.accuracyPct -= 10 * scale('wrath');
        effects.enlightenmentPct -= 20 * scale('ignorance');
        effects.dodgePct += 5 * scale('suspicion');
        effects.companionEffectPct -= 20 * scale('suspicion');
        effects.resonanceEffectPct -= 20 * scale('suspicion');
        effects.bossDamageTakenPct += 20 * scale('pride');
        effects.breakthroughPct -= TYPES.reduce((sum,type) => sum +(getStage(state.values[type]) === 'corruption' ? 5 :getStage(state.values[type]) === 'eruption' ? 10 :0),0);
        effects.cultivationPaused = TYPES.some(type => state.values[type] >= 100);
        if(state.activePenalty?.expiresAt > now){
            effects.atkPct -= 10;
            effects.defPct -= 10;
            effects.accuracyPct -= 5;
        }
        return effects;
    }
    function getBreakthroughTrial(input,realm){
        const state = normalize(input);
        const dominant = getDominant(state,state.dominant);
        const required = TYPES.some(type => state.values[type] >= 50);
        const dominantStage = dominant ? getStage(state.values[dominant]) :'clear';
        const modifiers = TYPES.filter(type => type !== dominant && state.values[type] >= 25)
            .map(type => ({type,stage:getStage(state.values[type]),effectId:`${type}_${getStage(state.values[type])}`}));
        const stageDifficulty = {clear:0,disturbed:0.1,growth:0.35,corruption:0.7,eruption:1.2}[dominantStage];
        return {required,dominant,dominantStage,difficulty:required ? 1 + stageDifficulty + modifiers.length * 0.1 :0,modifiers,realm,state};
    }
    function resolveTrial(input,result={}){
        let state = normalize(input);
        const currentRealmRequirement = number(result.currentRealmRequirement);
        if(result.won){
            const dominant = getDominant(state,state.dominant);
            TYPES.forEach(type => {
                const reduction = type === dominant ? 35 :10;
                state = cleanse(state,type,reduction,'heart_demon_trial_victory',{now:result.now}).state;
            });
            return {state,cultivationLoss:0,events:[{type:'heart_demon_trial_won',dominant}]};
        }
        state.breakthroughPenaltyStacks = Math.min(2,state.breakthroughPenaltyStacks + 1);
        state.activePenalty = {type:'heart_demon_trial',expiresAt:(number(result.now) || Date.now()) + 30 * 60 * 1000};
        return {
            state,
            cultivationLoss:Math.floor(currentRealmRequirement * 0.05),
            events:[{type:'heart_demon_trial_lost'}],
        };
    }

    global.HeartDemonSystem = Object.freeze({
        TYPES,SOURCE_RULES,normalize,add,cleanse,getStage,getDominant,getEffects,
        getBreakthroughTrial,resolveTrial,clone,
    });
})(typeof window !== 'undefined' ? window :globalThis);
