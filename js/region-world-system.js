(function initRegionWorldSystem(global) {
    'use strict';

    if(typeof module === 'object' && module.exports && !global.CombatBalance) {
        global.CombatBalance = require('./combat-balance.js');
    }

    const definitions = [
        ['azure_foothills', '青雲山麓', '山獸、山賊、草木精怪'],
        ['blackstone_cavern', '玄石洞窟', '甲蟲、岩獸、傀儡'],
        ['scarlet_forest', '赤霞古林', '火靈、毒物、古林妖族'],
        ['nether_abyss', '幽冥深淵', '幽魂、骷髏、冥界魔物'],
        ['celestial_expanse', '蒼穹天域', '風靈、雷獸、巡天守衛'],
        ['tribulation_ruins', '萬劫仙墟', '劫火、遺跡戰傀、殘仙'],
        ['stellar_road', '星河古道', '星獸、虛空旅者、星界守衛'],
        ['grand_void_court', '太虛仙庭', '仙兵、天將、失控仙器'],
        ['nine_heavens_domain', '九霄神域', '神衛、龍裔、法則化身'],
        ['chaos_sea', '混沌界海', '混沌巨獸、界外邪靈、古神殘影'],
    ];

    const regions = Object.freeze(definitions.map(([id, name, theme]) => Object.freeze({
        id,
        name,
        theme,
        background: `assets/regions/world/${id}.webp`,
    })));

    function normalizeNonNegativeInteger(value) {
        let number;
        try {
            number = Number(value);
        } catch (error) {
            return 0;
        }
        return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
    }

    function normalizeRegionIndex(value) {
        return Math.min(regions.length - 1, normalizeNonNegativeInteger(value));
    }

    function getIterationLevelTarget(completedIterations) {
        return 150 + normalizeNonNegativeInteger(completedIterations) * 25;
    }

    function getIterationTarget(completedIterations) {
        return getIterationLevelTarget(completedIterations);
    }

    function getRegionUnlockLevel(regionIndex, completedIterations) {
        const normalizedIndex = normalizeRegionIndex(regionIndex);
        if (normalizedIndex === 0) return 1;
        return Math.round(getIterationLevelTarget(completedIterations) * normalizedIndex / 10);
    }

    function getRegionBalanceAnchor(regionIndex, completedIterations) {
        return getRegionUnlockLevel(regionIndex, completedIterations);
    }

    function isRegionUnlocked(regionIndex, level, completedIterations) {
        const normalizedLevel = normalizeNonNegativeInteger(level);
        return normalizedLevel >= getRegionUnlockLevel(regionIndex, completedIterations);
    }

    function buildMonsterStats(options) {
        const balance = global.CombatBalance;
        if(!balance || typeof balance.buildMonsterStats !== 'function') {
            throw new Error('CombatBalance.buildMonsterStats is required for anchored monster stats');
        }
        return balance.buildMonsterStats(options);
    }

    const system = Object.freeze({
        regions,
        getIterationLevelTarget,
        getIterationTarget,
        getRegionUnlockLevel,
        getRegionBalanceAnchor,
        buildMonsterStats,
        isRegionUnlocked,
        normalizeRegionIndex,
    });

    Object.defineProperty(global, 'RegionWorldSystem', {
        value: system,
        writable: false,
        configurable: false,
        enumerable: true,
    });
})(typeof window !== 'undefined' ? window : globalThis);
