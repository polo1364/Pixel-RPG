(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.InventoryUtils = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    var STACK_EFFECT_FIELDS = [
        'recovery', 'hpRecovery', 'apRecovery', 'hpPercent', 'apPercent',
        'regenValue', 'hpRegenValue', 'apRegenValue', 'duration', 'exp',
        'value', 'rarity', 'effect', 'successRate'
    ];
    var CANONICAL_CONSUMABLES = {
        '小回血丹': { subtype: 'hp_percent', recovery: 0.25, description: '[立即] 回復25%最大氣血', color: '#7fbf5b' },
        '中回血丹': { subtype: 'hp_percent', recovery: 0.40, description: '[立即] 回復40%最大氣血', color: '#7fbf5b' },
        '大回血丹': { subtype: 'hp_percent', recovery: 0.60, description: '[立即] 回復60%最大氣血', color: '#7fbf5b' },
        '極品回血丹': { subtype: 'hp_percent', recovery: 1.00, description: '[立即] 回復100%最大氣血', color: '#7fbf5b' },
        '小回氣丹': { subtype: 'ap_fixed', recovery: 5, description: '[立即] 回復5點體力', color: '#4ea5ff' },
        '中回氣丹': { subtype: 'ap_fixed', recovery: 10, description: '[立即] 回復10點體力', color: '#4ea5ff' },
        '大回氣丹': { subtype: 'ap_fixed', recovery: 20, description: '[立即] 回復20點體力', color: '#4ea5ff' },
        '易訣靈籙': { subtype: 'skill_reset_easy', successRate: 0.05, description: '選擇技能配置中的一個技能使用。消耗後有 5% 機率將該技能隨機替換為未配置的新技能；失敗時技能不變，靈籙仍會消耗。', color: '#4ea5ff' },
        '造化悟道籙': { subtype: 'skill_reset_blessed', successRate: 0.20, description: '蘊含造化祝福的珍稀靈籙。選擇技能配置中的一個技能使用，消耗後有 20% 機率隨機替換為未配置的新技能；失敗時技能不變，靈籙仍會消耗。', color: '#ffd700' }
    };
    var LEGACY_CONSUMABLE_FIELDS = [
        'subtype', 'subType', 'recovery', 'hpRecovery', 'apRecovery',
        'hpPercent', 'apPercent', 'value', 'effect', 'duration', 'exp',
        'description', 'desc', 'color', 'rarity', 'rarityLabel', 'price', 'sellPrice',
        'successRate'
    ];
    var CONSUMABLE_VALUES = {
        starter_pack: 20,
        hp: 3,
        hp_potion: 3,
        hp_fixed: 5,
        hp_percent: 8,
        ap: 4,
        ap_potion: 4,
        ap_fixed: 6,
        both_fixed: 9,
        both_percent: 12,
        hp_regen: 8,
        both_regen: 12,
        buff: 15,
        exp: 12,
        exp_scroll: 12,
        skill_reset: 35,
        skill_reset_easy: 35,
        skill_reset_blessed: 90,
        bag_expand: 50,
        reincarnation_chest: 80
    };
    var EQUIPMENT_VALUES = {
        common: 8,
        uncommon: 15,
        fine: 28,
        rare: 55,
        epic: 110,
        legendary: 240,
        mythic: 520,
        eternal: 1100,
        set: 320,
        zodiac: 360
    };

    // 道具品階只供顯示：依效果強弱換算，不寫回物品（rarity 會影響堆疊與存檔）。
    var CONSUMABLE_GRADES = {
        starter_pack: 'rare', smoke_bomb: 'uncommon', scout_scroll: 'uncommon',
        power_potion: 'fine', exp_potion: 'fine', luck_potion: 'fine', berserk_potion: 'fine', buff: 'fine',
        hp_regen: 'fine', both_regen: 'rare', blessing_potion: 'rare',
        lucky: 'rare', expBoost: 'rare', bag_expand: 'rare', skill_reset: 'rare', skill_reset_easy: 'rare',
        enhance_stone_bag: 'fine', reforge_stone_box: 'rare', forging_material_chest: 'rare', reset_daily: 'epic',
        protection: 'epic', guardian_charm: 'epic', hp_crystal: 'epic', forge_guard_charm: 'epic',
        affix_lock_talisman: 'epic', skill_reset_blessed: 'legendary', reincarnation_chest: 'legendary'
    };

    function consumableGrade(item) {
        if (!item) return 'common';
        if (item.rarity) return String(item.rarity).toLowerCase();
        var kind = item.subtype || item.subType || '';
        var step = function (value, limits) {
            var rank = limits.findIndex(function (limit) { return Number(value) <= limit; });
            return ['common', 'uncommon', 'fine', 'rare'][rank < 0 ? 3 : rank];
        };
        var amount = item.recovery != null ? item.recovery : item.value;
        if (kind === 'both_percent' || kind === 'both_fixed') return Number(item.hpPercent) >= 1 ? 'epic' : 'rare';
        // 氣血回復有比例制（0.25）與舊版固定值（數百點）兩種。
        if (/^hp(_potion|_percent|_fixed)?$/.test(kind)) return Number(amount) > 1 ? step(amount, [200, 500, 1500]) : step(amount, [0.25, 0.4, 0.99]);
        if (/^ap(_potion|_fixed)?$/.test(kind)) return step(amount, [5, 10, 20]);
        if (kind === 'exp') return step(item.exp != null ? item.exp : amount, [600, 2500, 10000]);
        return Object.prototype.hasOwnProperty.call(CONSUMABLE_GRADES, kind) ? CONSUMABLE_GRADES[kind] : 'common';
    }

    function stableValue(value) {
        if (!value || typeof value !== 'object') return value;
        if (Array.isArray(value)) return value.map(stableValue);
        var sorted = {};
        Object.keys(value).sort().forEach(function (key) {
            sorted[key] = stableValue(value[key]);
        });
        return sorted;
    }

    function isStackable(item) {
        return !!item && item.type === 'consumable';
    }

    function normalizeConsumableItem(item) {
        if (!isStackable(item)) return item;
        var canonicalSkillReset = item.subtype === 'skill_reset_easy' || item.subtype === 'skill_reset_blessed';
        var legacySkillReset = !canonicalSkillReset && (item.subtype === 'skill_reset' || item.subType === 'skill_reset');
        var canonical = CANONICAL_CONSUMABLES[legacySkillReset ? '易訣靈籙' :item.name];
        if (!canonical) return item;
        var quantity = Math.max(1, Number(item.quantity) || 1);
        LEGACY_CONSUMABLE_FIELDS.forEach(function (field) { delete item[field]; });
        item.type = 'consumable';
        if (legacySkillReset) item.name = '易訣靈籙';
        item.quantity = quantity;
        item.subtype = canonical.subtype;
        if (canonical.recovery !== undefined) item.recovery = canonical.recovery;
        if (canonical.successRate !== undefined) item.successRate = canonical.successRate;
        item.description = canonical.description;
        item.desc = canonical.description;
        item.color = canonical.color;
        item.rarity = 'common';
        item.rarityLabel = '凡品';
        return item;
    }

    function getStackKey(item) {
        if (!isStackable(item)) return '';
        normalizeConsumableItem(item);
        var effects = {};
        STACK_EFFECT_FIELDS.forEach(function (field) {
            if (item[field] !== undefined) effects[field] = stableValue(item[field]);
        });
        return JSON.stringify({
            type: item.type,
            subtype: item.subtype || item.subType || '',
            name: item.name || '',
            effects: effects
        });
    }

    function mergeStackableItems(inventory) {
        var merged = [];
        var stacks = new Map();
        (Array.isArray(inventory) ? inventory : []).forEach(function (item) {
            if (!item) return;
            if (!isStackable(item)) {
                merged.push(item);
                return;
            }
            normalizeConsumableItem(item);
            var key = getStackKey(item);
            var existing = stacks.get(key);
            if (existing) {
                existing.quantity = (Number(existing.quantity) || 1) + (Number(item.quantity) || 1);
                return;
            }
            item.quantity = Number(item.quantity) || 1;
            stacks.set(key, item);
            merged.push(item);
        });
        return merged;
    }

    function addStackableItem(inventory, item, maxSlots) {
        if (!Array.isArray(inventory) || !isStackable(item)) return { added: false, stacked: false, item: null };
        normalizeConsumableItem(item);
        var key = getStackKey(item);
        var existing = inventory.find(function (entry) {
            return isStackable(entry) && getStackKey(entry) === key;
        });
        if (existing) {
            existing.quantity = (Number(existing.quantity) || 1) + (Number(item.quantity) || 1);
            return { added: true, stacked: true, item: existing };
        }
        if (inventory.length >= maxSlots) return { added: false, stacked: false, item: null };
        item.quantity = Number(item.quantity) || 1;
        inventory.push(item);
        return { added: true, stacked: false, item: item };
    }

    function migrateSkillResetScrolls(inventory) {
        return mergeStackableItems(inventory);
    }

    function getSellPrice(item, scoreCalculator) {
        if (!item) return 0;
        if (Number(item.sellPrice) > 0) return Math.floor(Number(item.sellPrice));
        if (Number(item.price) > 0) return Math.max(1, Math.floor(Number(item.price) * 0.35));
        if (isStackable(item)) {
            var subtype = item.subtype || item.subType || '';
            return CONSUMABLE_VALUES[subtype] || 5;
        }
        var rarity = String(item.rarity || 'common').toLowerCase();
        var base = EQUIPMENT_VALUES[rarity] || EQUIPMENT_VALUES.common;
        var score = typeof scoreCalculator === 'function' ? Number(scoreCalculator(item)) || 0 : 0;
        return Math.max(1, Math.floor(base + score / 30 + (Number(item.enhance) || 0) * 12));
    }

    return {
        consumableGrade: consumableGrade,
        isStackable: isStackable,
        normalizeConsumableItem: normalizeConsumableItem,
        getStackKey: getStackKey,
        mergeStackableItems: mergeStackableItems,
        migrateSkillResetScrolls: migrateSkillResetScrolls,
        addStackableItem: addStackableItem,
        getSellPrice: getSellPrice
    };
});
