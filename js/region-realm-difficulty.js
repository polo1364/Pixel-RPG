(function initRegionRealmDifficulty(global) {
    'use strict';

    function resolveCatalog(realms) {
        if (Array.isArray(realms)) return realms;
        if (Array.isArray(global.CULTIVATION_REALMS)) return global.CULTIVATION_REALMS;
        try {
            if (typeof CULTIVATION_REALMS !== 'undefined' && Array.isArray(CULTIVATION_REALMS)) {
                return CULTIVATION_REALMS;
            }
        } catch (error) {
            return [];
        }
        return [];
    }

    function getRealmIndex(realmId, realms) {
        const catalog = resolveCatalog(realms);
        const index = catalog.findIndex(realm => realm && realm.id === realmId);
        return index >= 0 ? index : 0;
    }

    function getPlayerRealmId(player) {
        return player?.cultivation?.realm
            || player?.cultivationSystem?.realm
            || player?.realm
            || null;
    }

    function getUnlockedDifficulties(player, realms) {
        const catalog = resolveCatalog(realms);
        if(catalog.length === 0) return [];
        const currentIndex = getRealmIndex(getPlayerRealmId(player), catalog);
        return catalog.slice(0, currentIndex + 1);
    }

    function normalizeSelection(realmId, player, realms) {
        const unlocked = getUnlockedDifficulties(player, realms);
        if(unlocked.length === 0) return '';
        return unlocked.some(realm => realm.id === realmId)
            ? realmId
            : unlocked[unlocked.length - 1].id;
    }

    function getMonsterMultiplier(realmId, realms) {
        return 1 + getRealmIndex(realmId, realms) * 0.25;
    }

    function getRewardMultiplier(realmId, realms) {
        return 1 + getRealmIndex(realmId, realms) * 0.18;
    }

    // Spirit stones grow more slowly than experience so a higher realm is not a free income boost.
    function getGoldMultiplier(realmId, realms) {
        return 1 + getRealmIndex(realmId, realms) * 0.06;
    }

    function getDropTier(realmId, realms) {
        const catalog = resolveCatalog(realms);
        const index = getRealmIndex(realmId, catalog);
        const trueImmortalIndex = catalog.findIndex(realm => realm.id === 'true_immortal');
        const divineIndex = catalog.findIndex(realm => realm.id === 'nine_heavens_mystic_immortal');
        const supremeIndex = catalog.findIndex(realm => realm.id === 'divine_king');
        if(supremeIndex >= 0 && index >= supremeIndex) return 'supreme';
        if(divineIndex >= 0 && index >= divineIndex) return 'divine';
        if(trueImmortalIndex >= 0 && index >= trueImmortalIndex) return 'immortal';
        return 'mortal';
    }

    function formatMonsterName(realmId, baseName, realms) {
        const catalog = resolveCatalog(realms);
        if(catalog.length === 0) return String(baseName || '');
        const realm = catalog[getRealmIndex(realmId, catalog)] || catalog[0];
        return `[${realm.name}] ${String(baseName || '')}`;
    }

    const system = Object.freeze({
        getRealmIndex,
        getUnlockedDifficulties,
        normalizeSelection,
        getMonsterMultiplier,
        getRewardMultiplier,
        getGoldMultiplier,
        getDropTier,
        formatMonsterName,
    });

    Object.defineProperty(global, 'RegionRealmDifficulty', {
        value: system,
        writable: false,
        configurable: false,
        enumerable: true,
    });
})(typeof window !== 'undefined' ? window : globalThis);
