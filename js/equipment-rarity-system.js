(function (root) {
    'use strict';

    const grades = [
        ['common','塵胚','#9A948A',0.5,[0,1],0,1],
        ['uncommon','淬鋒','#63A89B',0.7,[1,1],5,2],
        ['fine','蘊靈','#4E91D8',0.9,[1,2],10,3],
        ['rare','銘紋','#8067C7',1.2,[2,2],20,5],
        ['epic','凝魄','#C95786',1.5,[2,3],35,8],
        ['legendary','通玄','#D8783F',2.0,[3,3],50,12],
        ['mythic','承道','#D6AD45',2.5,[3,4],65,20],
        ['eternal','映天','#39C5CE',3.3,[4,4],80,35],
        ['world','鎮界','#D94B46',4.2,[4,5],90,55],
        ['primordial','太初','#F1E4B5',5.2,[5,5],100,80],
    ].map(([id, label, color, budgetMultiplier, subAffixes, elementChance, shards], rank) =>
        Object.freeze({ id, label, color, budgetMultiplier, subAffixes, elementChance, shards, rank })
    );

    const anchors = [
        { position: 0, weights: [60, 25, 10, 3.5, 1, 0.3, 0.12, 0.05, 0.02, 0.01] },
        { position: 7 / 16, weights: [4, 8, 14, 20, 22, 16, 9, 4.5, 1.8, 0.7] },
        { position: 1, weights: [0.05, 0.1, 0.2, 0.45, 1.2, 3, 8, 18, 29, 40] },
    ].map(anchor => Object.freeze({
        position: anchor.position,
        weights: Object.freeze(normalize(anchor.weights)),
    }));
    const equipmentTypes = new Set(['weapon', 'shield', 'head', 'chest', 'gloves', 'legs', 'feet', 'ring', 'necklace', 'earring', 'armor', 'accessory']);

    function normalize(weights) {
        const total = weights.reduce((sum, weight) => sum + weight, 0);
        return weights.map(weight => weight / total);
    }

    function getRealmPosition(realmId, realms) {
        const realmList = Array.isArray(realms) ? realms : [];
        const index = realmList.findIndex(realm => realm && realm.id === realmId);
        const resolvedIndex = index < 0 ? 0 : index;
        return realmList.length > 1 ? resolvedIndex / (realmList.length - 1) : 0;
    }

    function getGrade(id) {
        const normalizedId = String(id || '').trim().toLowerCase();
        return grades.find(grade => grade.id === normalizedId) || grades[0];
    }

    function getWeights(realmId, realms) {
        const position = getRealmPosition(realmId, realms);
        const upperIndex = anchors.findIndex(anchor => anchor.position >= position);
        if (upperIndex <= 0) return anchors[0].weights.slice();
        if (upperIndex < 0) return anchors[anchors.length - 1].weights.slice();

        const lower = anchors[upperIndex - 1];
        const upper = anchors[upperIndex];
        const progress = (position - lower.position) / (upper.position - lower.position);
        return normalize(lower.weights.map((weight, index) => weight + (upper.weights[index] - weight) * progress));
    }

    function rollGrade(realmId, realms, rng, minimumId) {
        const minimum = minimumId ? getGrade(minimumId).rank : 0;
        const weights = getWeights(realmId, realms).map((weight, index) => index < minimum ? 0 : weight);
        const normalizedWeights = normalize(weights);
        const random = typeof rng === 'function' ? rng() : Math.random();
        const roll = Math.min(Math.max(Number(random) || 0, 0), 1 - Number.EPSILON);
        let cumulative = 0;

        for (let index = 0; index < normalizedWeights.length; index += 1) {
            cumulative += normalizedWeights[index];
            if (roll < cumulative) return grades[index];
        }

        return grades[grades.length - 1];
    }

    function getSetChance(realmId, realms) {
        return 0.01 + getRealmPosition(realmId, realms) * 0.07;
    }

    function isSetItem(item) {
        return Boolean(item && (item.isSet === true || item.rarity === 'set' || item.setName || item.setPiece));
    }

    function normalizeLegacyItem(item) {
        if (!item || typeof item !== 'object' || !equipmentTypes.has(item.type)) return item;

        if (String(item.rarity || '').toLowerCase() === 'set') {
            item.rarity = 'epic';
            item.isSet = true;
        }

        const rarityId = String(item.rarity || '').trim().toLowerCase();
        const grade = grades.find(candidate => candidate.id === rarityId);
        if (grade) {
            item.rarityLabel = grade.label;
            item.color = grade.color;
        }
        return item;
    }

    root.EquipmentRaritySystem = Object.freeze({
        grades: Object.freeze(grades.slice()),
        getGrade,
        getWeights,
        rollGrade,
        getSetChance,
        isSetItem,
        normalizeLegacyItem,
    });
}(typeof window !== 'undefined' ? window : globalThis));
