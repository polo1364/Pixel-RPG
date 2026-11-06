(function (global, factory) {
    const system = factory();
    if (typeof module === 'object' && module.exports) module.exports = system;
    global.SkillResetSystem = system;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const SCROLLS = Object.freeze({
        easy: Object.freeze({
            subtype: 'skill_reset_easy',
            name: '易訣靈籙',
            successRate: 0.05
        }),
        blessed: Object.freeze({
            subtype: 'skill_reset_blessed',
            name: '造化悟道籙',
            successRate: 0.20
        })
    });

    function getCatalogSkills(catalog) {
        if (!Array.isArray(catalog)) return [];
        const seen = new Set();
        return catalog.filter((skill) => {
            if (!skill || typeof skill.id !== 'string' || skill.id.length === 0 || seen.has(skill.id)) return false;
            seen.add(skill.id);
            return true;
        });
    }

    function getRandom(rng) {
        const random = typeof rng === 'function' ? rng : Math.random;
        const value = Number(random());
        if (!Number.isFinite(value)) return 0;
        return Math.min(Math.max(value, 0), 0.9999999999999999);
    }

    function sampleIds(skills, rng) {
        const pool = skills.map((skill) => skill.id);
        const result = [];
        while (result.length < 3 && pool.length > 0) {
            const index = Math.floor(getRandom(rng) * pool.length);
            result.push(pool.splice(index, 1)[0]);
        }
        return result;
    }

    function optionKey(option) {
        return option.slice().sort().join('|');
    }

    function createBirthOption(catalog, excludedOptions, rng) {
        const skills = getCatalogSkills(catalog);
        if (skills.length < 3) return [];

        const option = sampleIds(skills, rng);
        const excluded = new Set(
            (Array.isArray(excludedOptions) ? excludedOptions : [])
                .filter((entry) => Array.isArray(entry) && entry.length === 3 && new Set(entry).size === 3)
                .map(optionKey)
        );
        if (!excluded.has(optionKey(option))) return option;

        for (let first = 0; first < skills.length - 2; first += 1) {
            for (let second = first + 1; second < skills.length - 1; second += 1) {
                for (let third = second + 1; third < skills.length; third += 1) {
                    const alternative = [skills[first].id, skills[second].id, skills[third].id];
                    if (!excluded.has(optionKey(alternative))) return alternative;
                }
            }
        }
        return option;
    }

    function canCreateBirthOption(options) {
        return Array.isArray(options) && options.length < 3;
    }

    function getReplacementPool(catalog, equippedIds, targetIndex) {
        if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex > 2) return [];
        const equipped = Array.isArray(equippedIds) ? equippedIds : [];
        const excludedIds = new Set(equipped.slice(0, 3));
        return getCatalogSkills(catalog).filter((skill) => !excludedIds.has(skill.id));
    }

    function getScroll(scrollType) {
        if (SCROLLS[scrollType]) return SCROLLS[scrollType];
        return Object.values(SCROLLS).find((scroll) => scroll.subtype === scrollType) || null;
    }

    function isValidEquippedSelection(catalog, equippedIds) {
        if (!Array.isArray(equippedIds) || equippedIds.length !== 3 || new Set(equippedIds).size !== 3) return false;
        const catalogIds = new Set(getCatalogSkills(catalog).map((skill) => skill.id));
        return equippedIds.every((id) => catalogIds.has(id));
    }

    function resolveReset(input) {
        const request = input || {};
        const scroll = getScroll(request.scrollType);
        if (!scroll) return { success: false, replacementId: null, reason: 'invalid-scroll' };
        if (!Number.isInteger(request.targetIndex) || request.targetIndex < 0 || request.targetIndex > 2) {
            return { success: false, replacementId: null, reason: 'invalid-target' };
        }
        if (!isValidEquippedSelection(request.catalog, request.equippedIds)) {
            return { success: false, replacementId: null, reason: 'invalid-equipped-skills' };
        }

        const replacementPool = getReplacementPool(request.catalog, request.equippedIds, request.targetIndex);
        if (replacementPool.length === 0) {
            return { success: false, replacementId: null, reason: 'no-replacements' };
        }
        if (getRandom(request.rng) >= scroll.successRate) {
            return { success: false, replacementId: null, reason: 'failed' };
        }

        const replacement = replacementPool[Math.floor(getRandom(request.rng) * replacementPool.length)];
        return { success: true, replacementId: replacement.id, reason: 'success' };
    }

    return Object.freeze({
        SCROLLS,
        createBirthOption,
        canCreateBirthOption,
        getReplacementPool,
        resolveReset
    });
});
