(function (root) {
    'use strict';
    const rank = (state, id) => root.ClassTalents?.rank(state, id) || 0;
    const limits = { easy:1, normal:1, hard:2, hell:3, abyss:3 };

    // Derive effective rules without changing shared dungeon data or daily counters.
    function dungeon(state, difficulty, rule) {
        const reduction = rank(state, 'support-07');
        const extra = rank(state, 'support-09') >= limits[difficulty];
        if (!reduction && !extra) return rule;
        return { ...rule, ap:Math.max(1, rule.ap - reduction), dailyLimit:rule.dailyLimit + Number(extra) };
    }
    function refund(state, cost) {
        const pct = [0,15,30,50][rank(state, 'defense-09')];
        return pct && cost > 0 ? Math.max(1, Math.floor(cost * pct / 100)) : 0;
    }
    const materials = ['herb','spirit_stone','monster_core','rare_herb','iron','rare_metal'];
    // Centi-items are carried independently. Only victory settlement may advance them.
    function material(state, amount, key, settle = false) {
        const level = rank(state, 'support-12');
        if (![1,2,3].includes(level) || !materials.includes(key) || !Number.isSafeInteger(amount) || amount<=0) return amount;
        const saved = state.classTalents.materialRemainders;
        const valid = saved && typeof saved==='object' && !Array.isArray(saved);
        const value = valid && saved[key];
        const carry = Number.isInteger(value) && value>=0 && value<100 && value%5===0 ? value : 0;
        const total = amount * level * 5 + carry;
        if (settle===true) {
            if (!valid) state.classTalents.materialRemainders = {};
            state.classTalents.materialRemainders[key] = total%100;
        }
        return amount + Math.floor(total/100);
    }
    function offline(state, budget) {
        const pct = rank(state, 'support-15') * 2;
        if (!pct) return budget;
        const boost = value => value + Math.ceil(value * pct / 100);
        return { ...budget, goldReward:boost(budget.goldReward),
            expReward:Math.min(budget.twoLevelExpCap, boost(budget.expReward)) };
    }
    function enhancement(state, chance) {
        return Math.min(100, chance + rank(state, 'support-10') * 0.5);
    }
    const craft = state => rank(state, 'support-08') * 2;
    const api = Object.freeze({ dungeon, refund, material, offline, enhancement, craft });
    root.ClassTalentSystems = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
