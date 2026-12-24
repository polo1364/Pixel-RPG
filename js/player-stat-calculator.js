(function initPlayerStatCalculator(global){
    'use strict';

    const CORE_KEYS = ['atk','def','hp'];
    const TITLE_SKIPPED_KEYS = new Set(['atk','def','hp','maxAp','bagSize','dropBonus']);
    const CAPS = Object.freeze({
        crit:50,critDmg:300,dmgRed:60,lifeSteal:30,armorPen:40,
        bossDmg:50,hpRegen:8,expBonus:100,ignoreDefense:40,
    });

    function number(value){return Number.isFinite(Number(value)) ? Number(value) :0;}
    function cloneStats(input){
        const stats = {};
        Object.entries(input || {}).forEach(([key,value]) => {stats[key] = number(value);});
        return stats;
    }
    function capStats(stats){
        Object.entries(CAPS).forEach(([key,maximum]) => {
            if(stats[key] !== undefined) stats[key] = Math.min(number(stats[key]),maximum);
        });
        return stats;
    }
    function applyClassStage(input,multipliers = {}){
        const stats = cloneStats(input);
        stats.atk = Math.floor(number(stats.atk) * (number(multipliers.atk) || 1));
        stats.def = Math.floor(number(stats.def) * (number(multipliers.def) || 1));
        if(stats.speed !== undefined) stats.speed = Math.floor(number(stats.speed) * (number(multipliers.speed) || 1));
        return stats;
    }
    function applyTalentStage(input,bonuses = {}){
        const stats = cloneStats(input);
        CORE_KEYS.forEach(key => {
            if(!number(bonuses[key])) return;
            stats[key] = Math.floor(number(stats[key]) * (1 + number(bonuses[key]) / 100));
        });
        Object.entries(bonuses).forEach(([key,value]) => {
            if(CORE_KEYS.includes(key) || ['maxAp','bagSize','startGold'].includes(key)) return;
            stats[key] = number(stats[key]) + number(value);
        });
        return capStats(stats);
    }
    function applyTitleStage(input,bonuses = {},pureBase = {}){
        const stats = cloneStats(input);
        CORE_KEYS.forEach(key => {
            if(!number(bonuses[key])) return;
            stats[key] = number(stats[key]) + Math.floor(number(pureBase[key]) * number(bonuses[key]) / 100);
        });
        Object.entries(bonuses).forEach(([key,value]) => {
            if(TITLE_SKIPPED_KEYS.has(key)) return;
            stats[key] = number(stats[key]) + number(value);
        });
        return capStats(stats);
    }
    function applySpiritRootStage(input,bonuses = {}){
        const stats = cloneStats(input);
        Object.entries(bonuses || {}).forEach(([key,value]) => {
            const bonus = number(value);
            if(CORE_KEYS.includes(key)) stats[key] = Math.floor(number(stats[key]) * (1 + bonus));
            else if(stats[key] !== undefined) stats[key] = number(stats[key]) + bonus * 100;
        });
        return stats;
    }
    function applyTreasureStage(input,treasures = []){
        const stats = cloneStats(input);
        (Array.isArray(treasures) ? treasures :Object.values(treasures || {})).forEach(treasure => {
            Object.entries(treasure?.stats || {}).forEach(([key,value]) => {
                if(key === 'hp') stats.hp = number(stats.hp) + number(value);
                else if(stats[key] !== undefined) stats[key] = number(stats[key]) + number(value);
            });
        });
        return stats;
    }
    function calculateProgression(input = {}){
        const order = [];
        let stats = applyClassStage(input.stats,input.classMultipliers);
        order.push('classMechanic');
        stats = applyTalentStage(stats,input.talents);
        order.push('talents');
        if(input.classTalents){
            const {speedPercent,...bonuses}=input.classTalents;
            stats=applyTalentStage(stats,bonuses);
            if(speedPercent)stats.speed=Math.min(300,Math.floor(stats.speed*(100+speedPercent)/100));
            stats.comboRate=Math.min(35,stats.comboRate??0);
            stats.blockChance=Math.min(45,stats.blockChance??0);
            stats.goldBonus=Math.min(200,stats.goldBonus??0);
            order.push('classTalents');
        }
        stats = applyTitleStage(stats,input.titles,input.pureBase);
        order.push('titles');
        stats = applySpiritRootStage(stats,input.spiritRoot);
        order.push('spiritRoot');
        stats = applyTreasureStage(stats,input.treasures);
        order.push('treasure');
        return {stats,order};
    }

    const api = Object.freeze({
        applyClassStage,applyTalentStage,applyTitleStage,applySpiritRootStage,
        applyTreasureStage,calculateProgression,
    });
    global.PlayerStatCalculator = api;
    if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window :globalThis);
