(function initRegionExpeditionSystem(global) {
    'use strict';

    const battleTargets = Object.freeze([15, 20, 25, 30, 35, 40, 45, 50, 55, 60]);

    function normalizeRegionIndex(regionIndex) {
        const numericIndex = Math.floor(Number(regionIndex) || 0);
        return Math.max(0, Math.min(battleTargets.length - 1, numericIndex));
    }

    function getBattleTarget(regionIndex) {
        return battleTargets[normalizeRegionIndex(regionIndex)];
    }

    function normalizeProgress(progress, regionIndex) {
        const numericProgress = Math.floor(Number(progress) || 0);
        return Math.max(0, Math.min(getBattleTarget(regionIndex), numericProgress));
    }

    function getDisplayProgress(progress, regionIndex) {
        return Math.max(1, Math.min(getBattleTarget(regionIndex), normalizeProgress(progress, regionIndex) + 1));
    }

    function isFinalBattle(progress, regionIndex) {
        return normalizeProgress(progress, regionIndex) >= getBattleTarget(regionIndex) - 1;
    }

    Object.defineProperty(global, 'RegionExpeditionSystem', {
        value: Object.freeze({
            battleTargets,
            getBattleTarget,
            normalizeProgress,
            getDisplayProgress,
            isFinalBattle,
        }),
        writable: false,
        configurable: false,
        enumerable: true,
    });
})(typeof window !== 'undefined' ? window : globalThis);
