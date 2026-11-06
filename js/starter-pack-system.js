(function (root, factory) {
    const api = factory(root && root.EquipmentHandSystem);
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.StarterPackSystem = api;
})(typeof window !== 'undefined' ? window : globalThis, function (EquipmentHandSystem) {
    const VERSION = 'starter_pack_v2';
    const SUPPLIES = Object.freeze([
        Object.freeze({ id: 'medicine', name: '療傷補給', items: Object.freeze([{ kind: 'hp', quantity: 30 }]) }),
        Object.freeze({ id: 'endurance', name: '續戰補給', items: Object.freeze([{ kind: 'hp', quantity: 18 }, { kind: 'ap', quantity: 2 }]) }),
        Object.freeze({ id: 'forging', name: '鍛造補給', items: Object.freeze([{ kind: 'hp', quantity: 15 }, { kind: 'enhanceStone', quantity: 8 }]) }),
        Object.freeze({ id: 'cultivation', name: '修行補給', items: Object.freeze([{ kind: 'hp', quantity: 15 }, { kind: 'exp', quantity: 1 }, { kind: 'gold', quantity: 300 }]) })
    ]);

    function iteration(value) {
        return Math.max(0, Math.floor(Number(value) || 0));
    }

    function roll(rng) {
        return Math.min(0.9999999999, Math.max(0, Number((rng || Math.random)()) || 0));
    }

    function getRareChance(iterationCount) {
        return Math.min(0.30, 0.15 + iteration(iterationCount) * 0.03);
    }

    function getSupplyMultiplier(iterationCount) {
        return Math.min(1.5, 1 + iteration(iterationCount) * 0.10);
    }

    function rollWeaponCategory(rng) {
        return roll(rng) < 10 / 18 ? 'one_hand' : 'two_hand';
    }

    function rollEquipmentCategory(rng) {
        if (!EquipmentHandSystem) throw new Error('EquipmentHandSystem is required');
        return EquipmentHandSystem.rollEquipmentCategory(rng);
    }

    function rollRarity(iterationCount, rng) {
        return roll(rng) < getRareChance(iterationCount) ? 'Rare' : 'Fine';
    }

    function rollSupply(iterationCount, rng) {
        const source = SUPPLIES[Math.floor(roll(rng) * SUPPLIES.length)];
        const multiplier = getSupplyMultiplier(iterationCount);
        return {
            id: source.id,
            name: source.name,
            items: source.items.map(item => ({
                kind: item.kind,
                quantity: Math.floor(item.quantity * multiplier)
            }))
        };
    }

    function buildRewardPlan(iterationCount, rng) {
        return {
            version: VERSION,
            equipment: [
                { category: rollWeaponCategory(rng), rarity: rollRarity(iterationCount, rng) },
                { category: rollEquipmentCategory(rng), rarity: rollRarity(iterationCount, rng) },
                { category: rollEquipmentCategory(rng), rarity: rollRarity(iterationCount, rng) }
            ],
            companionCount: 1,
            cardCount: 2,
            supply: rollSupply(iterationCount, rng)
        };
    }

    return Object.freeze({
        VERSION,
        SUPPLIES,
        getRareChance,
        getSupplyMultiplier,
        rollWeaponCategory,
        rollEquipmentCategory,
        rollRarity,
        rollSupply,
        buildRewardPlan
    });
});
