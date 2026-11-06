(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.EquipmentHandSystem = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    const REGIONAL_ITEMS = Object.freeze({
        '初入仙途': Object.freeze({
            oneHand: ['青鋒短劍', '精鐵單刀', '玄木法劍'],
            twoHand: ['開山重劍', '盤龍長槍', '鎮山戰錘'],
            shields: ['木紋圓盾', '精鐵方盾', '青銅護心盾'],
            earrings: ['青石耳墜', '風鈴耳環', '靈木耳飾']
        }),
        '築基洞府': Object.freeze({
            oneHand: ['靈紋劍', '清風刀', '聚靈法劍'],
            twoHand: ['破岩重劍', '靈蛇長槍', '震地戰錘'],
            shields: ['聚靈法盾', '玄鐵塔盾', '清風護靈盾'],
            earrings: ['聚靈耳墜', '清風玉璫', '玄鐵耳扣']
        }),
        '金丹秘境': Object.freeze({
            oneHand: ['丹霞劍', '赤金戰刀', '金丹法劍'],
            twoHand: ['焚岳巨劍', '鎮魔長戟', '裂地重錘'],
            shields: ['丹火玄盾', '鎏金塔盾', '鎮魔護法盾'],
            earrings: ['丹霞耳墜', '鎏金玉璫', '鎮魂耳飾']
        }),
        '元嬰深淵': Object.freeze({
            oneHand: ['星隕劍', '虛空戰刀', '幻影法劍'],
            twoHand: ['裂空巨刃', '星河戰戟', '深淵魔錘'],
            shields: ['星環靈盾', '虛空壁壘', '深淵玄盾'],
            earrings: ['星砂耳墜', '虛空玉璫', '深淵魂墜']
        })
    });

    const DROP_WEIGHTS = Object.freeze({
        one_hand: 10,
        two_hand: 8,
        shield: 10,
        earring: 8,
        head: 8,
        chest: 8,
        gloves: 8,
        legs: 8,
        feet: 8,
        ring: 12,
        necklace: 12
    });

    const TWO_HAND_WEAPON_NAMES = /重劍|巨刃|長刀|長槍|長杖|靈弓|弓|弩|戰錘|重錘|魔錘|雙劍|戰戟|長戟/;
    const LEGACY_ONE_HAND_SET_WEAPONS = new Set([
        '新手靈劍', '靈氣法杖', '護法重劍', '虛空靈劍', '破曉靈劍',
        '吸血靈劍', '守護重劍', '破滅靈劍', '輪迴仙劍'
    ]);
    const MAX_BLOCK_CHANCE = 45;
    const MAX_BLOCK_REDUCTION = 70;

    function clamp(value, minimum, maximum) {
        return Math.min(maximum, Math.max(minimum, Number(value) || 0));
    }

    function normalizeItem(item) {
        if (!item || typeof item !== 'object') return item;

        if (item.type === 'weapon') {
            if (item.handedness !== 'one_hand' && item.handedness !== 'two_hand') {
                item.handedness = !LEGACY_ONE_HAND_SET_WEAPONS.has(item.name)
                    && TWO_HAND_WEAPON_NAMES.test(item.name || '')
                    ? 'two_hand'
                    : 'one_hand';
            }
        } else if (item.type === 'shield') {
            item.handedness = 'off_hand';
        }

        return item;
    }

    function normalizePlayerEquipment(player) {
        if (!player || typeof player !== 'object') return player;

        const equipment = player.equipment || (player.equipment = {});
        if (typeof equipment.offhand === 'undefined') equipment.offhand = null;
        if (typeof equipment.earring === 'undefined') equipment.earring = null;

        Object.keys(equipment).forEach(slot => normalizeItem(equipment[slot]));
        return player;
    }

    function isTwoHanded(item) {
        if (!item) return false;
        if (item.handedness === 'one_hand') return false;
        if (item.handedness === 'two_hand') return true;
        return item.type === 'weapon'
            && !LEGACY_ONE_HAND_SET_WEAPONS.has(item.name)
            && TWO_HAND_WEAPON_NAMES.test(item.name || '');
    }

    function getOffhandProjection(equipment) {
        const currentEquipment = equipment || {};
        return isTwoHanded(currentEquipment.weapon)
            ? currentEquipment.weapon
            : currentEquipment.offhand || null;
    }

    function getSetSlotContribution(item) {
        if (!item || !item.setName) return 0;
        return item.setSlotValue === 2 ? 2 : 1;
    }

    function rollEquipmentCategory(rng) {
        const random = typeof rng === 'function' ? rng : Math.random;
        const roll = clamp(random(), 0, 0.9999999999) * 100;
        let total = 0;

        for (const [category, weight] of Object.entries(DROP_WEIGHTS)) {
            total += weight;
            if (roll < total) return category;
        }

        return 'necklace';
    }

    function applyBlock(damage, player, options) {
        const settings = options || {};
        const baseDamage = Math.max(0, Math.floor(Number(damage) || 0));
        if (baseDamage <= 0 || !settings.direct) {
            return { damage: baseDamage, blocked: false, prevented: 0 };
        }

        const source = player || {};
        const chance = clamp(source.blockChance, 0, MAX_BLOCK_CHANCE);
        const reduction = clamp(source.blockReduction, 0, MAX_BLOCK_REDUCTION);
        const random = typeof settings.rng === 'function' ? settings.rng : Math.random;
        if (random() * 100 >= chance) {
            return { damage: baseDamage, blocked: false, prevented: 0 };
        }

        const blockedDamage = baseDamage > 0
            ? Math.max(1, Math.floor(baseDamage * (1 - reduction / 100)))
            : 0;
        return {
            damage: blockedDamage,
            blocked: true,
            prevented: baseDamage - blockedDamage
        };
    }

    return {
        REGIONAL_ITEMS,
        DROP_WEIGHTS,
        normalizePlayerEquipment,
        normalizeItem,
        isTwoHanded,
        getOffhandProjection,
        getSetSlotContribution,
        rollEquipmentCategory,
        applyBlock
    };
});
