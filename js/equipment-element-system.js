(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.EquipmentElementSystem = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    const ELEMENT_ORDER = ['fire', 'ice', 'thunder', 'poison', 'earth', 'wind', 'light', 'dark'];
    const ARMOR_TYPES = new Set(['head', 'chest', 'gloves', 'legs', 'feet', 'boots']);
    const ACCESSORY_TYPES = new Set(['ring', 'necklace', 'earring']);

    function freezeRecord(record) {
        Object.values(record).forEach(value => {
            if (value && typeof value === 'object' && !Object.isFrozen(value)) freezeRecord(value);
        });
        return Object.freeze(record);
    }

    const ELEMENTS = freezeRecord({
        fire: {
            name: '烈焰', icon: '🔥', color: '#FF6B35',
            effects: { weapon: '灼燒傷害與層數', armor: '持續傷害減免', shield: '格擋後灼燒敵人', accessory: '灼燒傷害與持續時間' }
        },
        ice: {
            name: '寒霜', icon: '❄️', color: '#4FC3F7',
            effects: { weapon: '降低敵人速度，滿層凍結', armor: '連續受擊減傷', shield: '格擋後施加寒冷', accessory: '控制命中與持續時間' }
        },
        thunder: {
            name: '雷霆', icon: '⚡', color: '#FFD700',
            effects: { weapon: '暴擊觸發連鎖雷擊', armor: '暴擊傷害減免', shield: '格擋後雷擊反擊', accessory: '暴擊率與連鎖傷害' }
        },
        poison: {
            name: '劇毒', icon: '☠️', color: '#66BB6A',
            effects: { weapon: '中毒傷害與疊層', armor: '中毒傷害減免', shield: '格擋後施加腐蝕降攻', accessory: '中毒時間與層數上限' }
        },
        earth: {
            name: '厚土', icon: '🌍', color: '#A1887F',
            effects: { weapon: '削減敵人防禦', armor: '減益抵抗，常駐減傷取數值的 1/3，受擊再減 1/4（最高 8%）', shield: '格擋率與格擋減傷', accessory: '護盾效果與減益抵抗' }
        },
        wind: {
            name: '疾風', icon: '🌪️', color: '#80CBC4',
            effects: { weapon: '連擊率與追擊傷害', armor: '閃避率', shield: '格擋後增加行動進度', accessory: '速度、命中與連擊穩定度' }
        },
        light: {
            name: '聖光', icon: '☀️', color: '#FFF59D',
            effects: { weapon: '對帶有減益的敵人追加傷害', armor: '治療加成與減益時間縮短', shield: '格擋後回復生命', accessory: '治療效果與正面狀態時間' }
        },
        dark: {
            name: '幽冥', icon: '🌑', color: '#7E57C2',
            effects: { weapon: '對低氣血敵人增傷與詛咒', armor: '斬殺抵抗與吸血抵抗', shield: '格擋後降低敵人傷害', accessory: '吸血、詛咒與斬殺門檻' }
        }
    });

    const VALUE_RANGES = freezeRecord({
        fire: { weapon: { min: 0.02, max: 0.04 }, armor: { min: 0.10, max: 0.25 }, shield: { min: 0.10, max: 0.25 }, accessory: { min: 0.05, max: 0.12 } },
        ice: { weapon: { min: 0.15, max: 0.25 }, armor: { min: 0.15, max: 0.35 }, shield: { min: 0.15, max: 0.35 }, accessory: { min: 0.08, max: 0.18 } },
        thunder: { weapon: { min: 1.5, max: 2.2 }, armor: { min: 0.20, max: 0.40 }, shield: { min: 0.20, max: 0.40 }, accessory: { min: 0.06, max: 0.12 } },
        poison: { weapon: { min: 0.01, max: 0.025 }, armor: { min: 0.005, max: 0.015 }, shield: { min: 0.005, max: 0.015 }, accessory: { min: 0.03, max: 0.08 } },
        earth: { weapon: { min: 0.15, max: 0.30 }, armor: { min: 0.20, max: 0.40 }, shield: { min: 0.20, max: 0.40 }, accessory: { min: 0.10, max: 0.20 } },
        wind: { weapon: { min: 0.05, max: 0.12 }, armor: { min: 0.03, max: 0.08 }, shield: { min: 0.03, max: 0.08 }, accessory: { min: 0.04, max: 0.10 } },
        light: { weapon: { min: 0.04, max: 0.10 }, armor: { min: 0.05, max: 0.12 }, shield: { min: 0.05, max: 0.12 }, accessory: { min: 0.04, max: 0.10 } },
        dark: { weapon: { min: 0.05, max: 0.12 }, armor: { min: 0.04, max: 0.10 }, shield: { min: 0.04, max: 0.10 }, accessory: { min: 0.04, max: 0.10 } }
    });

    const COMPOSITE_ENTRIES = [
        ['fire+fire', '九陽焚天', 'burn_full_stack_explosion', '灼燒滿層時引爆，造成範圍傷害並重新累積'],
        ['ice+ice', '萬載玄冰', 'frost_stack_freeze_extension', '提高寒冷層數上限，凍結後延長敵人行動時間'],
        ['thunder+thunder', '九霄雷劫', 'chain_lightning_final_crit', '連鎖雷擊可重複命中，最後一擊提高暴擊傷害'],
        ['poison+poison', '萬蠱噬心', 'poison_defense_piercing', '中毒滿層轉為可穿透部分防禦的蠱毒'],
        ['earth+earth', '不動山河', 'shield_damage_reduction_refill', '護盾存在時提高減傷，破裂後回補部分護盾'],
        ['wind+wind', '無影追魂', 'combo_follow_up_limit', '連擊後提高下一次追擊率，連續觸發設有上限'],
        ['light+light', '大日琉璃', 'healing_overflow_cleanse_heal', '治療溢出轉為護盾，清除減益時回復生命'],
        ['dark+dark', '黃泉斷魂', 'low_health_execute_lifesteal', '對低氣血敵人增傷，擊殺後吸取生命'],
        ['fire+ice', '冰焰蝕骨', 'burn_slow_freeze_explosion', '灼燒同時降低速度；凍結解除時引爆剩餘灼燒'],
        ['fire+thunder', '天火雷罰', 'lightning_burn_explosion', '雷擊命中灼燒敵人時追加爆炸傷害'],
        ['fire+poison', '焚毒煉獄', 'burn_poison_settlement', '灼燒加速一層中毒結算，但縮短該層持續時間'],
        ['fire+earth', '熔岩鎮岳', 'burn_armor_break_shield', '攻擊灼燒敵人時削減防禦並獲得少量護盾'],
        ['fire+wind', '火借風勢', 'combo_burn_spread', '連擊擴散灼燒並提高下一次灼燒傷害'],
        ['fire+light', '曜日淨火', 'debuff_fire_cleanse', '對帶有減益的敵人追加火焰傷害，命中後縮短自身減益'],
        ['fire+dark', '業火焚魂', 'missing_health_burn_bonus', '灼燒傷害隨敵人已損生命提高，設有增傷上限'],
        ['ice+thunder', '玄冰雷獄', 'frost_lightning_stack_bonus', '雷擊寒冷敵人時增加寒冷層數；凍結期間提高雷擊傷害'],
        ['ice+poison', '寒蠱封脈', 'poison_slow_frozen_duration', '中毒敵人降低速度；凍結時暫停中毒時間但不中止傷害'],
        ['ice+earth', '冰嶽玄甲', 'frost_damage_shield_reduction', '傷害寒冷敵人時獲得護盾，受到連擊時提高減傷'],
        ['ice+wind', '霜風無痕', 'dodge_frost_follow_up', '閃避後施加寒冷，攻擊寒冷敵人提高追擊率'],
        ['ice+light', '琉璃冰心', 'control_cleanse_heal', '受到控制時依冷卻解除控制並回復生命'],
        ['ice+dark', '冥河寒獄', 'frost_execute_control_bonus', '對低氣血且帶寒冷的敵人提高控制命中與斬殺傷害'],
        ['thunder+poison', '雷蠱噬脈', 'crit_poison_settlement', '暴擊使一層中毒立即結算，再施加較短中毒'],
        ['thunder+earth', '地脈天雷', 'armor_break_lightning_shield', '削減防禦後提高下一次雷擊傷害並獲得護盾'],
        ['thunder+wind', '風雷神行', 'follow_up_lightning_progress', '追擊觸發弱化雷擊，雷擊後增加行動進度'],
        ['thunder+light', '神霄誅邪', 'debuff_crit_healing', '暴擊帶有減益的敵人時追加聖雷傷害並回復生命'],
        ['thunder+dark', '陰雷攝魂', 'low_health_lightning_curse', '雷擊低氣血敵人時施加提高後續暴擊傷害的詛咒'],
        ['poison+earth', '腐土葬仙', 'poison_armor_break_shield', '中毒逐層削減防禦，敵人攻擊時自身獲得少量護盾'],
        ['poison+wind', '無形瘴風', 'follow_up_poison_settlement', '追擊延長中毒時間，閃避後使中毒立即結算一次'],
        ['poison+light', '淨世藥毒', 'healing_poison_heal', '治療強化下一次中毒；施毒後回復少量生命'],
        ['poison+dark', '黃泉蠱咒', 'low_health_curse_heal', '敵人氣血越低，詛咒越強；死亡時回復生命'],
        ['earth+wind', '扶搖鎮岳', 'dodge_shield_block_progress', '閃避獲得護盾，格擋後提高下一次行動進度'],
        ['earth+light', '金身不滅', 'healing_shield_resistance', '治療補充護盾，護盾存在時提高減益抵抗'],
        ['earth+dark', '幽都冥甲', 'low_health_defense_curse', '受到低氣血敵人攻擊時提高減傷，格擋後施加降攻詛咒'],
        ['wind+light', '清風化劫', 'follow_up_cleanse_heal', '追擊後縮短自身減益時間，閃避後回復少量生命'],
        ['wind+dark', '鬼影追魂', 'follow_up_execute_progress', '追擊低氣血敵人時提高斬殺傷害，擊殺後增加行動進度'],
        ['light+dark', '陰陽輪轉', 'health_threshold_heal_damage', '生命偏低時強化回復，生命偏高時強化傷害']
    ];
    const COMPOSITES = freezeRecord(COMPOSITE_ENTRIES.reduce((catalog, [key, name, effectId, description]) => {
        catalog[key] = { key, name, effectId, description };
        return catalog;
    }, {}));

    function getCategory(type) {
        if (type === 'weapon') return 'weapon';
        if (type === 'shield') return 'shield';
        if (ARMOR_TYPES.has(type)) return 'armor';
        if (ACCESSORY_TYPES.has(type)) return 'accessory';
        return '';
    }

    function normalizeElementItem(item) {
        if (!item || typeof item !== 'object') return item;
        const normalized = { ...item };
        if (normalized.type === 'boots') normalized.type = 'feet';

        const value = Number(normalized.elementValue);
        normalized.elementValue = Number.isFinite(value) && value > 0 ? value : 0;
        if (!ELEMENTS[normalized.element]) {
            normalized.element = null;
            normalized.elementValue = 0;
        }
        return normalized;
    }

    function toContribution(item, slot) {
        if (!item || typeof item !== 'object') return null;
        const normalized = normalizeElementItem(item);
        if (!ELEMENTS[normalized.element] || normalized.elementValue <= 0) return null;
        return { element: normalized.element, value: normalized.elementValue, item, slot };
    }

    function selectHighestByElement(equipment, slots) {
        const candidates = {};
        const source = equipment || {};
        (slots || []).forEach(slot => {
            const contribution = toContribution(source[slot], slot);
            if (!contribution) return;
            const expectedCategory = getCategory(slot);
            const actualCategory = getCategory(contribution.item.type || slot);
            if (expectedCategory && actualCategory !== expectedCategory) return;
            (candidates[contribution.element] || (candidates[contribution.element] = [])).push(contribution);
        });

        const active = {};
        const suppressed = [];
        Object.keys(candidates).forEach(element => {
            const entries = candidates[element];
            const winner = entries.reduce((best, entry) => entry.value > best.value ? entry : best, entries[0]);
            active[element] = winner;
            entries.forEach(entry => {
                if (entry !== winner) {
                    suppressed.push({ group: '', element, value: entry.value, item: entry.item, activeItem: winner.item });
                }
            });
        });
        return { active, suppressed };
    }

    function getCompositeKey(left, right) {
        if (!ELEMENTS[left] || !ELEMENTS[right]) return '';
        return ELEMENT_ORDER.indexOf(left) <= ELEMENT_ORDER.indexOf(right)
            ? `${left}+${right}`
            : `${right}+${left}`;
    }

    function resolveLoadout(equipment, state) {
        const source = equipment || {};
        const weapon = toContribution(source.weapon, 'weapon');
        const ring = toContribution(source.ring, 'ring');
        const armorSelection = selectHighestByElement(source, ['head', 'chest', 'gloves', 'legs', 'feet', 'boots']);
        const accessorySelection = selectHighestByElement(source, ['ring', 'necklace', 'earring']);
        const shield = ['offhand', 'shield']
            .map(slot => toContribution(source[slot], slot))
            .find(contribution => contribution && getCategory(contribution.item.type || contribution.slot) === 'shield') || null;

        const armor = Object.fromEntries(Object.entries(armorSelection.active)
            .filter(([, contribution]) => getCategory(contribution.item.type || contribution.slot) === 'armor'));
        const accessories = Object.fromEntries(Object.entries(accessorySelection.active)
            .filter(([, contribution]) => getCategory(contribution.item.type || contribution.slot) === 'accessory'));
        const suppressed = armorSelection.suppressed
            .filter(entry => getCategory(entry.item.type || '') === 'armor')
            .map(entry => ({ ...entry, group: 'armor' }))
            .concat(accessorySelection.suppressed
                .filter(entry => getCategory(entry.item.type || '') === 'accessory')
                .map(entry => ({ ...entry, group: 'accessories' })));

        // Contributions are fresh records: leave item rolls and suppressed sources intact.
        if (state && globalThis.ClassTalents) {
            const weaponRank = globalThis.ClassTalents.rank(state, 'attack-15');
            const armorRank = globalThis.ClassTalents.rank(state, 'defense-15');
            if (weapon && weaponRank) weapon.value *= 1 + weaponRank / 10;
            if (armorRank) {
                for (const entry of Object.values(armor)) entry.value *= 1 + armorRank / 10;
                if (shield) shield.value *= 1 + armorRank / 10;
            }
        }

        const compositeKey = weapon && ring
            && getCategory(weapon.item.type || weapon.slot) === 'weapon'
            && getCategory(ring.item.type || ring.slot) === 'accessory'
            ? getCompositeKey(weapon.element, ring.element)
            : '';
        const definition = COMPOSITES[compositeKey];
        const composite = definition ? {
            key: definition.key,
            name: definition.name,
            effectId: definition.effectId,
            description: definition.description,
            strength: (weapon.value + ring.value) / 2,
            sameElement: weapon.element === ring.element
        } : null;

        return {
            weapon: weapon && getCategory(weapon.item.type || weapon.slot) === 'weapon' ? withoutSlot(weapon) : null,
            shield: shield ? withoutSlot(shield) : null,
            armor,
            accessories,
            suppressed,
            ring: ring && getCategory(ring.item.type || ring.slot) === 'accessory' ? withoutSlot(ring) : null,
            composite
        };
    }

    function withoutSlot(contribution) {
        return { element: contribution.element, value: contribution.value, item: contribution.item };
    }

    function formatValue(value, category, element) {
        if (element === 'thunder' && category === 'weapon') return `${Number(value.toFixed(1))}倍`;
        return `${Number((value * 100).toFixed(2))}%`;
    }

    function getElementDescription(item) {
        if (!item || typeof item !== 'object') return '';
        const element = ELEMENTS[item.element];
        const category = getCategory(item.type);
        const value = Number(item.elementValue);
        if (!element || !category || !Number.isFinite(value) || value <= 0) return '';
        return `${element.name}・${formatValue(value, category, item.element)}：${element.effects[category]}`;
    }

    function createBattleState() {
        return { triggers: {} };
    }

    function canTrigger(state, key, turn, cooldown) {
        if (!state || typeof state !== 'object' || typeof key !== 'string' || !key) return false;
        const currentTurn = Number(turn);
        if (!Number.isFinite(currentTurn)) return false;
        const safeCooldown = Math.max(0, Number(cooldown) || 0);
        if (state.triggers != null && (typeof state.triggers !== 'object' || Array.isArray(state.triggers))) return false;
        const triggers = state.triggers || (state.triggers = {});
        const lastTurn = triggers[key];
        if (Number.isFinite(lastTurn) && (lastTurn === currentTurn || currentTurn - lastTurn < safeCooldown)) return false;
        triggers[key] = currentTurn;
        return true;
    }

    const SCALING_CAPS = freezeRecord({
        extraDamage: 0.25,
        dotDamage: 0.20,
        healing: 0.10,
        shield: 0.15,
        damageReduction: 0.08,
        actionProgress: 0.12,
        triggerChance: 0.30,
        controlDuration: 0.20,
        armorBreak: 0.15
    });

    const COMPOSITE_COOLDOWNS = freezeRecord({
        'shield_damage_reduction_refill:incomingHit': 2,
        'shield_damage_reduction_refill:shieldBroken': 3,
        'healing_overflow_cleanse_heal:heal': 2,
        'healing_overflow_cleanse_heal:cleanse': 2,
        'low_health_execute_lifesteal:kill': 2,
        'burn_armor_break_shield:attack': 2,
        'debuff_fire_cleanse:attack': 2,
        'frost_damage_shield_reduction:attack': 2,
        'frost_damage_shield_reduction:incomingHit': 2,
        'control_cleanse_heal:controlled': 3,
        'armor_break_lightning_shield:armorBreak': 2,
        'debuff_crit_healing:attack': 2,
        'poison_armor_break_shield:incomingHit': 2,
        'healing_poison_heal:poisonApplied': 2,
        'low_health_curse_heal:kill': 2,
        'dodge_shield_block_progress:dodge': 2,
        'healing_shield_resistance:heal': 2,
        'low_health_defense_curse:incomingHit': 2,
        'follow_up_cleanse_heal:followUp': 2,
        'follow_up_cleanse_heal:dodge': 2,
        'health_threshold_heal_damage:heal': 2
    });

    const COMMAND_CONTRACT = freezeRecord({
        common: {
            fields: ['type', 'element', 'source'],
            consumer: 'applyEquipmentElementCommands command dispatch and VFX/provenance routing'
        },
        damage: {
            fields: ['amount', 'hits', 'consumeDot'],
            consumer: 'applyEquipmentElementCommands direct-damage and enemy skill-shield route'
        },
        dot: {
            fields: ['dotType', 'damage', 'duration', 'maxStacks', 'variant', 'armorPenetration', 'replaceDots'],
            consumer: 'applyEquipmentElementCommands DOT stack storage and cap route'
        },
        settleDot: {
            fields: ['dotType', 'fraction', 'durationReduction'],
            consumer: 'applyEquipmentElementCommands immediate DOT settlement route'
        },
        debuff: {
            fields: ['debuffType', 'value', 'duration', 'stacks', 'maxStacks', 'pauseDotDurationWhileFrozen'],
            consumer: 'applyEquipmentElementCommands and applyDebuffs status route'
        },
        buff: {
            fields: ['stat', 'value', 'duration', 'damageReduction', 'dotType', 'damageBonus',
                'durationBonus', 'maxStacksBonus', 'maxDuration', 'maxTriggers', 'requiresShield'],
            consumer: 'applyEquipmentElementCommands elementCombatBuffs route'
        },
        heal: {
            fields: ['amount', 'lifesteal'],
            consumer: 'applyEquipmentElementCommands shared healing route'
        },
        shield: {
            fields: ['amount'],
            consumer: 'applyEquipmentElementCommands shield grant route'
        },
        cleanse: {
            fields: ['mode', 'amount'],
            consumer: 'applyEquipmentElementCommands cleanse route'
        },
        actionProgress: {
            fields: ['value'],
            consumer: 'applyEquipmentElementCommands ATB route'
        },
        armorBreak: {
            fields: ['value', 'duration', 'perStack'],
            consumer: 'applyEquipmentElementCommands aggregate armor-break route'
        },
        freeze: {
            fields: ['duration', 'maxStacksBonus'],
            consumer: 'applyEquipmentElementCommands freeze and frost-cap route'
        },
        curse: {
            fields: ['curseType', 'value', 'duration'],
            consumer: 'applyEquipmentElementCommands and applyDebuffs curse route'
        },
        executeBonus: {
            fields: ['value', 'threshold'],
            consumer: 'applyEquipmentElementCommands execute-damage route'
        }
    });

    const BUFF_CONTRACT = freezeRecord({
        controlAccuracy: 'base frost proc chance and one-charge consumption',
        controlDuration: 'frost/freeze duration and one-charge consumption',
        debuffResistance: 'shared debuff magnitude pipeline and one-charge consumption',
        dotModifier: 'current DOT damage/duration/stack-cap mutation',
        executeResistance: 'execute damage resistance and one-charge consumption',
        followUpChance: 'shared follow-up roll and trigger-charge consumption',
        healingReceived: 'shared healing pipeline and one-charge consumption',
        incomingDamageReduction: 'incoming hit result reduction',
        nextBurnDamage: 'next equipment burn stack and one-charge consumption',
        nextCritDamage: 'next critical hit and one-charge consumption',
        nextLightningDamage: 'next equipment lightning damage and one-charge consumption',
        nextPoisonDamage: 'next equipment poison stack and one-charge consumption'
    });

    const STATUS_CONTRACT = freezeRecord({
        debuff: {
            slow: 'applyDebuffs speed reduction and duration expiry',
            frost: 'applyDebuffs frost stacks, speed reduction, freeze threshold, and duration expiry'
        },
        curse: {
            attackDown: 'applyDebuffs attack reduction and duration expiry',
            damageDown: 'applyDebuffs attack reduction and duration expiry',
            damageTaken: 'applyDebuffs normal damage-taken multiplier and duration expiry',
            criticalDamageTaken: 'applyDebuffs critical damage-taken multiplier and duration expiry'
        }
    });

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, Number(value) || 0));
    }

    function eventState(event) {
        const state = event && event.state;
        if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
        if (state.triggers != null && (typeof state.triggers !== 'object' || Array.isArray(state.triggers))) return null;
        return state;
    }

    function eventEntity(entity) {
        return entity && typeof entity === 'object' && !Array.isArray(entity) ? entity : null;
    }

    function contributionValue(contribution) {
        const value = Number(contribution && contribution.value);
        return Number.isFinite(value) && value > 0 ? value : 0;
    }

    function eventRolls(event, chance) {
        if (typeof event.rng !== 'function') return false;
        try {
            const roll = Number(event.rng());
            if (!Number.isFinite(roll) || roll < 0 || roll >= 1) return false;
            return roll < clamp(chance, 0, 1);
        } catch (error) {
            return false;
        }
    }

    function triggerOnce(event, key, cooldown = 0) {
        const state = eventState(event);
        return state ? canTrigger(state, key, event.turn, cooldown) : false;
    }

    function targetHasDebuff(target, actor) {
        if (!target) return false;
        const effects = actor?.sharedSkillEffects;
        if (effects?.enemyDefenseDown?.actions > 0 || effects?.enemyAttackDown?.actions > 0 ||
            effects?.enemyGaugePenalty?.actions > 0 || target.equipmentAffixDefenseBreak?.duration > 0 ||
            target.frozen?.duration > 0 || targetHasDot(target, 'burn') || targetHasDot(target, 'poison')) return true;
        if (Array.isArray(target.debuffs)) return target.debuffs.length > 0;
        return Boolean(target.debuffs && typeof target.debuffs === 'object' && Object.keys(target.debuffs).length);
    }

    function targetHasDot(target, dotType) {
        if (!target) return false;
        const collection = dotType === 'burn' ? target.burns : target.poisons;
        return Array.isArray(collection) && collection.some(dot => Number(dot && dot.duration) > 0);
    }

    function targetDotCount(target, dotType) {
        if (!target) return 0;
        const collection = dotType === 'burn' ? target.burns : target.poisons;
        return Array.isArray(collection)
            ? collection.filter(dot => dot?.equipmentElement !== false && Number(dot?.duration) > 0).length
            : 0;
    }

    function targetHealthRatio(target) {
        const maxHp = Math.max(1, Number(target && target.maxHp) || 1);
        return clamp((Number(target && target.hp) || 0) / maxHp, 0, 1);
    }

    function safeDamage(event) {
        return Math.max(0, Math.floor(Number(event && event.damage) || 0));
    }

    function dotCommand(dotType, damage, duration, maxStacks, extra = {}) {
        return {
            type: 'dot', dotType,
            damage: Math.max(0, Math.floor(Number(damage) || 0)),
            duration: Math.max(1, Math.floor(Number(duration) || 1)),
            maxStacks: Math.max(1, Math.floor(Number(maxStacks) || 1)),
            ...extra
        };
    }

    function settleDotCommand(dotType, extra = {}) {
        return {
            type: 'settleDot', dotType, fraction: 1,
            ...extra
        };
    }

    function resolveWeaponElement(event) {
        if (!event || typeof event !== 'object' || event.type !== 'attack') return [];
        const actor = eventEntity(event.actor);
        const target = eventEntity(event.target);
        const weapon = event.weapon || event.loadout && event.loadout.weapon;
        const value = contributionValue(weapon);
        const element = weapon && weapon.element;
        if (!actor || !target || !ELEMENTS[element] || value <= 0 || !eventState(event)) return [];

        const damage = safeDamage(event);
        const maxHp = Math.max(1, Number(target.maxHp) || 1);
        const isBoss = target.isBoss === true || target.isSpecialBoss === true;
        const commands = [];
        if (element === 'fire' && eventRolls(event, 0.20)) {
            const ratio = Math.min(value, isBoss ? 0.02 : 0.04);
            commands.push(dotCommand('burn', maxHp * ratio, 3, 2, { element }));
        } else if (element === 'ice' && eventRolls(event, Math.min(1, 0.25 + clamp(event.controlAccuracy, 0, 1)))) {
            commands.push({ type: 'debuff', debuffType: 'frost', value: Math.min(value, 0.25), duration: 2, stacks: 1, maxStacks: 5, element });
            if (Math.max(0, Number(target.frostStacks) || 0) >= 4) commands.push({ type: 'freeze', duration: 1, element });
        } else if (element === 'thunder' && event.isCrit && eventRolls(event, 0.15)) {
            commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * Math.min(0.40, value * 0.20))), element });
        } else if (element === 'poison' && eventRolls(event, 0.30)) {
            const ratio = Math.min(value, isBoss ? 0.01 : 0.025);
            commands.push(dotCommand('poison', maxHp * ratio, isBoss ? 3 : 5, 2, { element }));
        } else if (element === 'earth' && eventRolls(event, 0.20)) {
            commands.push({ type: 'armorBreak', value: Math.min(0.15, value * 0.50), duration: 3, element });
        } else if (element === 'wind' && eventRolls(event, Math.min(0.30, 0.10 + value * 0.40))) {
            commands.push({ type: 'buff', stat: 'followUpChance', value: Math.min(0.30, value), duration: 1, element });
        } else if (element === 'light' && targetHasDebuff(target, actor)) {
            commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * Math.min(value, 0.10))), element });
        } else if (element === 'dark' && targetHealthRatio(target) <= 0.35) {
            commands.push({ type: 'executeBonus', value: Math.min(value, 0.12), threshold: 0.35, element });
            commands.push({ type: 'curse', curseType: 'damageTaken', value: Math.min(value, 0.12), duration: 2, element });
        }
        if (!commands.length || !triggerOnce(event, `weapon:${element}`, 0)) return [];
        return commands;
    }

    function resolveArmorElements(event) {
        if (!event || typeof event !== 'object' || !['incomingHit', 'dodge', 'heal', 'controlled'].includes(event.type)) return [];
        const actor = eventEntity(event.actor);
        const armor = event.armor || event.loadout && event.loadout.armor;
        if (!actor || !armor || typeof armor !== 'object' || !eventState(event)) return [];

        const commands = [];
        Object.entries(armor).forEach(([element, contribution]) => {
            const value = contributionValue(contribution);
            if (!ELEMENTS[element] || value <= 0) return;
            let command = null;
            if (element === 'fire' && event.type === 'incomingHit' && event.isDot) {
                command = { type: 'buff', stat: 'incomingDamageReduction', damageReduction: Math.min(value, 0.25), duration: 0, element };
            } else if (element === 'ice' && event.type === 'incomingHit' && Number(event.hitStreak) > 1) {
                command = { type: 'buff', stat: 'incomingDamageReduction', damageReduction: Math.min(value, 0.35), duration: 0, element };
            } else if (element === 'thunder' && event.type === 'incomingHit' && event.isCrit) {
                command = { type: 'buff', stat: 'incomingDamageReduction', damageReduction: Math.min(value, 0.40), duration: 0, element };
            } else if (element === 'poison' && event.type === 'incomingHit' && event.dotType === 'poison') {
                command = { type: 'buff', stat: 'incomingDamageReduction', damageReduction: Math.min(value, 0.15), duration: 0, element };
            } else if (element === 'earth' && event.type === 'incomingHit') {
                command = { type: 'buff', stat: 'incomingDamageReduction', damageReduction: Math.min(0.08, value * 0.25), duration: 0, element };
            } else if (element === 'light' && event.type === 'heal') {
                command = { type: 'buff', stat: 'healingReceived', value: Math.min(value, 0.12), duration: 1, element };
            } else if (element === 'dark' && event.type === 'incomingHit') {
                command = { type: 'buff', stat: 'executeResistance', value: Math.min(value, 0.10), duration: 0, element };
            }
            if (command) commands.push(command);
        });
        return commands;
    }

    function resolveShieldElement(event) {
        if (!event || typeof event !== 'object' || event.type !== 'block' || event.blocked !== true) return [];
        const actor = eventEntity(event.actor);
        const target = eventEntity(event.target);
        const shield = event.shield || event.loadout && event.loadout.shield;
        const value = contributionValue(shield);
        const element = shield && shield.element;
        if (!actor || !target || !ELEMENTS[element] || value <= 0 || !eventState(event)) return [];
        if (!triggerOnce(event, `shield:${element}`, 0)) return [];

        const maxHp = Math.max(1, Number(actor.maxHp) || 1);
        const damage = safeDamage(event);
        if (element === 'fire') return [dotCommand('burn', Math.max(1, Math.floor((Number(target.maxHp) || 1) * Math.min(value, 0.02))), 3, 2, { element })];
        if (element === 'ice') return [{ type: 'debuff', debuffType: 'frost', value: Math.min(value, 0.35), duration: 2, stacks: 1, maxStacks: 5, element }];
        if (element === 'thunder') return [{ type: 'damage', amount: Math.max(1, Math.floor(Math.max(damage, maxHp * 0.02) * Math.min(value, 0.40))), element }];
        if (element === 'poison') return [{ type: 'curse', curseType: 'attackDown', value: Math.min(value, 0.15), duration: 2, element }];
        if (element === 'earth') return [{ type: 'shield', amount: Math.max(1, Math.floor(maxHp * Math.min(value * 0.20, 0.10))), element }];
        if (element === 'wind') return [{ type: 'actionProgress', value: Math.min(0.12, value * 0.30), element }];
        if (element === 'light') return [{ type: 'heal', amount: Math.max(1, Math.floor(maxHp * Math.min(value, 0.10))), element }];
        if (element === 'dark') return [{ type: 'curse', curseType: 'damageDown', value: Math.min(value, 0.10), duration: 2, element }];
        return [];
    }

    function resolveAccessoryElements(event) {
        if (!event || typeof event !== 'object' || !['attack', 'followUp', 'heal', 'block'].includes(event.type)) return [];
        const actor = eventEntity(event.actor);
        const target = eventEntity(event.target);
        const accessories = event.accessories || event.loadout && event.loadout.accessories;
        if (!actor || !target || !accessories || typeof accessories !== 'object' || !eventState(event)) return [];

        const commands = [];
        Object.entries(accessories).forEach(([element, contribution]) => {
            const value = contributionValue(contribution);
            if (!ELEMENTS[element] || value <= 0) return;
            let command = null;
            if (element === 'fire' && event.type === 'attack' && targetHasDot(target, 'burn')) {
                command = { type: 'buff', stat: 'dotModifier', dotType: 'burn', damageBonus: Math.min(value * 0.50, 0.20), durationBonus: 1, element };
            } else if (element === 'ice' && event.type === 'attack' && (Number(target.frostStacks) > 0 || target.frozen)) {
                command = { type: 'buff', stat: 'controlDuration', value: Math.min(value * 0.40, 0.20), duration: 1, element };
            } else if (element === 'thunder' && event.type === 'attack' && event.isCrit) {
                command = { type: 'damage', amount: Math.max(1, Math.floor(safeDamage(event) * Math.min(value, 0.12))), element };
            } else if (element === 'poison' && event.type === 'attack' && targetHasDot(target, 'poison')) {
                command = { type: 'buff', stat: 'dotModifier', dotType: 'poison', damageBonus: 0, durationBonus: 1, maxStacksBonus: 1, element };
            } else if (element === 'earth' && event.type === 'block') {
                command = { type: 'shield', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * Math.min(value * 0.35, 0.15))), element };
            } else if (element === 'wind' && event.type === 'followUp') {
                command = { type: 'actionProgress', value: Math.min(0.12, value * 0.30), element };
            } else if (element === 'light' && event.type === 'heal') {
                command = { type: 'heal', amount: Math.max(1, Math.floor((Number(event.healAmount) || 0) * Math.min(value, 0.10))), element };
            } else if (element === 'dark' && event.type === 'attack') {
                command = { type: 'heal', amount: Math.max(1, Math.floor(safeDamage(event) * Math.min(value, 0.10))), element, lifesteal: true };
            }
            if (command && triggerOnce(event, `accessory:${element}:${event.type}`, 0)) commands.push(command);
        });
        return commands;
    }

    function compositeScales(composite, actor) {
        const rawStrength = Number(composite && composite.strength);
        if (!Number.isFinite(rawStrength) || rawStrength <= 0) return null;
        const strength = rawStrength * (composite.sameElement ? 1.15 : 1);
        const maxHp = Math.max(1, Number(actor && actor.maxHp) || 1);
        return {
            strength,
            extraDamage: Math.min(SCALING_CAPS.extraDamage, strength * 0.65),
            dotDamage: Math.min(SCALING_CAPS.dotDamage, strength * 0.50),
            healing: Math.min(SCALING_CAPS.healing, strength * 0.30),
            shieldAmount: Math.floor(maxHp * Math.min(SCALING_CAPS.shield, strength * 0.35)),
            damageReduction: Math.min(SCALING_CAPS.damageReduction, strength * 0.25),
            actionProgress: Math.min(SCALING_CAPS.actionProgress, strength * 0.30),
            triggerChance: Math.min(SCALING_CAPS.triggerChance, 0.10 + strength * 0.40),
            controlDuration: Math.min(SCALING_CAPS.controlDuration, strength * 0.40),
            armorBreak: Math.min(SCALING_CAPS.armorBreak, strength * 0.35)
        };
    }

    function tagCompositeCommands(commands) {
        return commands.map(command => ({ ...command, source: 'composite' }));
    }

    function resolveComposite(event) {
        if (!event || typeof event !== 'object' || event.source === 'composite' || event.recursive === false) return [];
        const actor = eventEntity(event.actor);
        const target = eventEntity(event.target);
        const composite = event.composite || event.loadout && event.loadout.composite;
        if (!actor || !target || !composite || !COMPOSITES[composite.key] || COMPOSITES[composite.key].effectId !== composite.effectId || !eventState(event)) return [];
        const scales = compositeScales(composite, actor);
        if (!scales) return [];

        const damage = safeDamage(event);
        const targetMaxHp = Math.max(1, Number(target.maxHp) || 1);
        const targetMissingHealth = 1 - targetHealthRatio(target);
        const targetLow = targetHealthRatio(target) <= 0.35;
        const actorLow = targetHealthRatio(actor) <= 0.50;
        const commands = [];
        let cooldown = 1;

        switch (composite.effectId) {
        case 'burn_full_stack_explosion':
            if (event.type === 'attack' && targetDotCount(target, 'burn') >= 2) commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'fire', consumeDot: 'burn' });
            break;
        case 'frost_stack_freeze_extension':
            if (event.type === 'freeze') commands.push({ type: 'freeze', duration: 1 + scales.controlDuration, maxStacksBonus: 2, element: 'ice' });
            break;
        case 'chain_lightning_final_crit':
            if (event.type === 'attack' && event.isCrit) {
                commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'thunder', hits: 3 });
                commands.push({ type: 'buff', stat: 'nextCritDamage', value: scales.extraDamage, duration: 1, element: 'thunder' });
            }
            break;
        case 'poison_defense_piercing':
            if (event.type === 'poisonApplied' && targetDotCount(target, 'poison') >= 2) commands.push(dotCommand('poison', targetMaxHp * Math.min(0.025, scales.dotDamage), 4, 1, { variant: 'guPoison', armorPenetration: scales.armorBreak, replaceDots: 'poison', element: 'poison' }));
            break;
        case 'shield_damage_reduction_refill':
            if (event.type === 'incomingHit' && Number(actor.shield) > 0) commands.push({ type: 'buff', stat: 'incomingDamageReduction', damageReduction: scales.damageReduction, duration: 0, element: 'earth' });
            else if (event.type === 'shieldBroken') { commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' }); cooldown = 3; }
            break;
        case 'combo_follow_up_limit':
            if (event.type === 'followUp') commands.push({ type: 'buff', stat: 'followUpChance', value: scales.triggerChance, duration: 1, maxTriggers: 2, element: 'wind' });
            break;
        case 'healing_overflow_cleanse_heal':
            if (event.type === 'heal' && Number(event.overheal) > 0) { commands.push({ type: 'shield', amount: Math.min(Math.floor(event.overheal), Math.max(1, scales.shieldAmount)), element: 'light' }); cooldown = 2; }
            else if (event.type === 'cleanse') { commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'light' }); cooldown = 2; }
            break;
        case 'low_health_execute_lifesteal':
            if (event.type === 'attack' && targetLow) commands.push({ type: 'executeBonus', value: scales.extraDamage, threshold: 0.35, element: 'dark' });
            else if (event.type === 'kill') commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'dark', lifesteal: true });
            break;
        case 'burn_slow_freeze_explosion':
            if (event.type === 'burnApplied') commands.push({ type: 'debuff', debuffType: 'slow', value: scales.controlDuration, duration: 2, element: 'ice' });
            else if (event.type === 'freezeEnd' && targetHasDot(target, 'burn')) commands.push(settleDotCommand('burn', { element: 'fire' }));
            break;
        case 'lightning_burn_explosion':
            if (event.type === 'lightningHit' && targetHasDot(target, 'burn')) commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'fire' });
            break;
        case 'burn_poison_settlement':
            if (event.type === 'burnApplied' && targetHasDot(target, 'poison')) commands.push(settleDotCommand('poison', { durationReduction: 1, element: 'poison' }));
            break;
        case 'burn_armor_break_shield':
            if (event.type === 'attack' && targetHasDot(target, 'burn')) {
                commands.push({ type: 'armorBreak', value: scales.armorBreak, duration: 3, element: 'earth' });
                commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
            }
            break;
        case 'combo_burn_spread':
            if (event.type === 'followUp' && targetHasDot(target, 'burn')) {
                commands.push(dotCommand('burn', targetMaxHp * Math.min(0.02, scales.dotDamage), 2, 3, { element: 'fire' }));
                commands.push({ type: 'buff', stat: 'nextBurnDamage', value: scales.dotDamage, duration: 1, element: 'fire' });
            }
            break;
        case 'debuff_fire_cleanse':
            if (event.type === 'attack' && targetHasDebuff(target, actor)) {
                commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'fire' });
                commands.push({ type: 'cleanse', mode: 'shorten', amount: 1, element: 'light' });
            }
            break;
        case 'missing_health_burn_bonus':
            if (event.type === 'dotTick' && event.dotType === 'burn') commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * Math.min(scales.dotDamage, targetMissingHealth * SCALING_CAPS.dotDamage))), element: 'fire' });
            break;
        case 'frost_lightning_stack_bonus':
            if (event.type === 'lightningHit' && (Number(target.frostStacks) > 0 || target.frozen)) {
                commands.push({ type: 'debuff', debuffType: 'frost', value: scales.controlDuration, duration: 2, stacks: 1, maxStacks: 5, element: 'ice' });
                if (target.frozen) commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'thunder' });
            }
            break;
        case 'poison_slow_frozen_duration':
            if (event.type === 'poisonApplied') commands.push({ type: 'debuff', debuffType: 'slow', value: scales.controlDuration, duration: 2, pauseDotDurationWhileFrozen: true, element: 'ice' });
            break;
        case 'frost_damage_shield_reduction':
            if (event.type === 'attack' && (Number(target.frostStacks) > 0 || target.frozen)) commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
            else if (event.type === 'incomingHit' && event.isCombo) commands.push({ type: 'buff', stat: 'incomingDamageReduction', damageReduction: scales.damageReduction, duration: 0, element: 'earth' });
            break;
        case 'dodge_frost_follow_up':
            if (event.type === 'dodge') commands.push({ type: 'debuff', debuffType: 'frost', value: scales.controlDuration, duration: 2, stacks: 1, maxStacks: 5, element: 'ice' });
            else if (event.type === 'attack' && (Number(target.frostStacks) > 0 || target.frozen)) commands.push({ type: 'buff', stat: 'followUpChance', value: scales.triggerChance, duration: 1, element: 'wind' });
            break;
        case 'control_cleanse_heal':
            if (event.type === 'controlled') {
                commands.push({ type: 'cleanse', mode: 'control', element: 'light' });
                commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'light' });
                cooldown = 3;
            }
            break;
        case 'frost_execute_control_bonus':
            if (event.type === 'attack' && targetLow && (Number(target.frostStacks) > 0 || target.frozen)) {
                commands.push({ type: 'executeBonus', value: scales.extraDamage, threshold: 0.35, element: 'dark' });
                commands.push({ type: 'buff', stat: 'controlAccuracy', value: scales.triggerChance, duration: 1, element: 'ice' });
            }
            break;
        case 'crit_poison_settlement':
            if (event.type === 'attack' && event.isCrit && targetHasDot(target, 'poison')) {
                commands.push(settleDotCommand('poison', { durationReduction: 1, element: 'poison' }));
                commands.push(dotCommand('poison', targetMaxHp * Math.min(0.01, scales.dotDamage), 2, 3, { element: 'poison' }));
            }
            break;
        case 'armor_break_lightning_shield':
            if (event.type === 'armorBreak') {
                commands.push({ type: 'buff', stat: 'nextLightningDamage', value: scales.extraDamage, duration: 1, element: 'thunder' });
                commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
            }
            break;
        case 'follow_up_lightning_progress':
            if (event.type === 'followUp') {
                commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage * 0.75)), element: 'thunder' });
                commands.push({ type: 'actionProgress', value: scales.actionProgress, element: 'wind' });
            }
            break;
        case 'debuff_crit_healing':
            if (event.type === 'attack' && event.isCrit && targetHasDebuff(target, actor)) {
                commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'light' });
                commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'light' });
            }
            break;
        case 'low_health_lightning_curse':
            if (event.type === 'lightningHit' && targetLow) commands.push({ type: 'curse', curseType: 'criticalDamageTaken', value: scales.extraDamage, duration: 2, element: 'dark' });
            break;
        case 'poison_armor_break_shield':
            if (event.type === 'poisonApplied') commands.push({ type: 'armorBreak', value: scales.armorBreak, duration: 3, perStack: true, element: 'earth' });
            else if (event.type === 'incomingHit') commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
            break;
        case 'follow_up_poison_settlement':
            if (event.type === 'followUp' && targetHasDot(target, 'poison')) commands.push({ type: 'buff', stat: 'dotModifier', dotType: 'poison', durationBonus: 1, maxDuration: 6, element: 'poison' });
            else if (event.type === 'dodge' && targetHasDot(target, 'poison')) commands.push(settleDotCommand('poison', { element: 'poison' }));
            break;
        case 'healing_poison_heal':
            if (event.type === 'heal') commands.push({ type: 'buff', stat: 'nextPoisonDamage', value: scales.dotDamage, duration: 1, element: 'poison' });
            else if (event.type === 'poisonApplied') commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'light' });
            break;
        case 'low_health_curse_heal':
            if (event.type === 'attack' && targetLow) commands.push({ type: 'curse', curseType: 'damageTaken', value: Math.min(SCALING_CAPS.extraDamage, scales.extraDamage + targetMissingHealth * 0.10), duration: 2, element: 'dark' });
            else if (event.type === 'kill') commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'dark' });
            break;
        case 'dodge_shield_block_progress':
            if (event.type === 'dodge') commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
            else if (event.type === 'block') commands.push({ type: 'actionProgress', value: scales.actionProgress, element: 'wind' });
            break;
        case 'healing_shield_resistance':
            if (event.type === 'heal') {
                commands.push({ type: 'shield', amount: Math.max(1, scales.shieldAmount), element: 'earth' });
                commands.push({ type: 'buff', stat: 'debuffResistance', value: scales.damageReduction, duration: 1, requiresShield: true, element: 'light' });
            }
            break;
        case 'low_health_defense_curse':
            if (event.type === 'incomingHit' && targetLow) commands.push({ type: 'buff', stat: 'incomingDamageReduction', damageReduction: scales.damageReduction, duration: 0, element: 'earth' });
            else if (event.type === 'block') commands.push({ type: 'curse', curseType: 'attackDown', value: scales.damageReduction, duration: 2, element: 'dark' });
            break;
        case 'follow_up_cleanse_heal':
            if (event.type === 'followUp') commands.push({ type: 'cleanse', mode: 'shorten', amount: 1, element: 'light' });
            else if (event.type === 'dodge') { commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(actor.maxHp) || 1) * scales.healing)), element: 'light' }); cooldown = 2; }
            break;
        case 'follow_up_execute_progress':
            if (event.type === 'followUp' && targetLow) commands.push({ type: 'executeBonus', value: scales.extraDamage, threshold: 0.35, element: 'dark' });
            else if (event.type === 'kill') commands.push({ type: 'actionProgress', value: scales.actionProgress, element: 'wind' });
            break;
        case 'health_threshold_heal_damage':
            if (event.type === 'heal' && actorLow) commands.push({ type: 'heal', amount: Math.max(1, Math.floor((Number(event.healAmount) || 0) * scales.healing)), element: 'light' });
            else if (event.type === 'attack' && !actorLow) commands.push({ type: 'damage', amount: Math.max(1, Math.floor(damage * scales.extraDamage)), element: 'dark' });
            break;
        default:
            return [];
        }

        const cooldownKey = `${composite.effectId}:${event.type}`;
        cooldown = COMPOSITE_COOLDOWNS[cooldownKey] || cooldown;
        const triggerPhase = composite.effectId === 'shield_damage_reduction_refill' || COMPOSITE_COOLDOWNS[cooldownKey] ? `:${event.type}` : '';
        if (!commands.length || !eventRolls(event, scales.triggerChance)
            || !triggerOnce(event, `composite:${composite.effectId}${triggerPhase}`, cooldown)) return [];
        return tagCompositeCommands(commands);
    }

    return {
        ELEMENTS,
        VALUE_RANGES,
        COMPOSITES,
        normalizeElementItem,
        getCategory,
        selectHighestByElement,
        getCompositeKey,
        resolveLoadout,
        getElementDescription,
        createBattleState,
        canTrigger,
        SCALING_CAPS,
        COMPOSITE_COOLDOWNS,
        COMMAND_CONTRACT,
        BUFF_CONTRACT,
        STATUS_CONTRACT,
        resolveWeaponElement,
        resolveArmorElements,
        resolveShieldElement,
        resolveAccessoryElements,
        resolveComposite
    };
});
