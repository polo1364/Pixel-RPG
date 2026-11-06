(function (root) {
    'use strict';

    const COMPANION_RARITY_LABELS = Object.freeze({
        common: '初契',
        fine: '靈契',
        rare: '玄契',
        epic: '戰契',
        legendary: '天契',
        eternal: '聖契',
    });
    const PET_STAGE_LABELS = Object.freeze({ 1: '幼靈', 2: '玄獸', 3: '神獸' });
    const CARD_GRADES = Object.freeze([
        { id: 'Common', label: '凡符', multiplier: 1.00, affixes: 0, rules: 'none', color: '#b8b8b8' },
        { id: 'Uncommon', label: '靈符', multiplier: 1.08, affixes: 0, rules: 'none', color: '#53d86a' },
        { id: 'Fine', label: '法符', multiplier: 1.18, affixes: 1, rules: 'none', color: '#27d7ff' },
        { id: 'Rare', label: '玄符', multiplier: 1.30, affixes: 1, rules: 'none', color: '#3f8cff' },
        { id: 'Epic', label: '寶符', multiplier: 1.45, affixes: 2, rules: 'none', color: '#b04cff' },
        { id: 'Legendary', label: '天符', multiplier: 1.62, affixes: 2, rules: 'minor', color: '#ffb72e' },
        { id: 'Mythic', label: '仙籙', multiplier: 1.82, affixes: 3, rules: 'minor', color: '#ff3f4f' },
        { id: 'Eternal', label: '神籙', multiplier: 2.05, affixes: 3, rules: 'major', color: '#ff4df0' },
        { id: 'World', label: '道籙', multiplier: 2.32, affixes: 4, rules: 'major_minor', color: '#4f7dff' },
        { id: 'Primordial', label: '太初籙', multiplier: 2.65, affixes: 4, rules: 'primordial', color: '#ffe36e' },
    ].map(Object.freeze));
    const CARD_GRADE_BASE_WEIGHTS = Object.freeze([42, 26, 15, 8, 4, 2.2, 1.2, 0.7, 0.4, 0.2]);
    const CARD_SHARD_AMOUNTS = Object.freeze([1, 2, 3, 10, 30, 100, 180, 300, 550, 1000]);
    const CARD_UPGRADE_BASE_COSTS = Object.freeze([2, 3, 5, 15, 40, 100, 180, 300, 500, 800]);
    const CARD_REALM_ORDER = Object.freeze([
        'qi_refining',
        'foundation',
        'golden_core',
        'nascent_soul',
        'deity_transformation',
        'body_fusion',
        'great_perfection',
        'tribulation',
        'true_immortal',
        'earth_immortal',
        'heaven_immortal',
        'golden_immortal',
        'mystic_immortal',
        'taiyi_golden_immortal',
        'daluo_golden_immortal',
        'nine_heavens_mystic_immortal',
        'divine_lord',
        'divine_king',
    ]);
    const CARD_SCHOOL_ICONS = Object.freeze({
        sword: '⚔️',
        guard: '🛡️',
        alchemy: '🧪',
        beast: '🐾',
        element: '☯️',
        karma: '🔮',
    });
    const CARD_AFFIX_POOL = Object.freeze([
        { id: 'sharp', name: '鋒銳', stat: 'atk', value: 3, type: 'percent', color: '#ff6b6b' },
        { id: 'deadly', name: '致命', stat: 'crit', value: 2, type: 'flat', color: '#ff6b6b' },
        { id: 'sturdy', name: '堅固', stat: 'def', value: 4, type: 'percent', color: '#4dabf7' },
        { id: 'vital', name: '活力', stat: 'hp', value: 5, type: 'percent', color: '#4dabf7' },
        { id: 'resilient', name: '韌性', stat: 'dmgRed', value: 2, type: 'percent', color: '#4dabf7' },
        { id: 'vampiric', name: '吸血', stat: 'lifeSteal', value: 3, type: 'percent', color: '#4dabf7' },
        { id: 'lucky', name: '幸運', stat: 'luck', value: 2, type: 'percent', color: '#ffd43b' },
        { id: 'studious', name: '悟道', stat: 'expBonus', value: 2, type: 'percent', color: '#ffd43b' },
    ].map(Object.freeze));
    let cardInstanceSequence = 0;

    const CARD_RARITY_ALIASES = Object.freeze({
        '凡品': 'Common', '良品': 'Uncommon', '精品': 'Fine', '珍品': 'Rare', '極品': 'Epic',
        '傳說': 'Legendary', '神話': 'Mythic', '永恆': 'Eternal', '世界': 'World', '太初': 'Primordial',
    });

    const LEGACY_CARD_MAP = Object.freeze({
        blade_common: 'sword_clear_heart',
        blade_fine: 'sword_cleaving_mountain',
        blade_rare: 'sword_chasing_shadow',
        blade_epic: 'sword_ten_thousand',
        blade_legendary: 'sword_heavenly_flight',
        warrior_common: 'sword_sharp_aura',
        warrior_fine: 'sword_selfless_realm',
        warrior_rare: 'sword_last_intent',
        shield_common: 'guard_forged_bones',
        shield_fine: 'guard_vajra',
        shield_rare: 'guard_gangqi',
        vitality_common: 'alchemy_harmony',
        vitality_fine: 'alchemy_rejuvenation',
        vitality_rare: 'alchemy_meridian',
        precision_common: 'karma_observe',
        precision_fine: 'sword_expose_weakness',
        precision_rare: 'karma_lucky_turn',
        counter_common: 'guard_rebound',
        counter_fine: 'guard_gather_force',
        counter_rare: 'karma_return',
        eternal_thunder: 'element_cycle_burst',
    });

    const CARD_TEMPLATES = Object.freeze([
        { id: 'sword_cleaving_mountain', name: '青冥斷岳', school: 'sword', behavior: 'active', cooldown: 4, triggerLimit: null, effect: { damage: 130, debuffs: [{ stat: 'defense', value: -4, duration: 2 }] }, description: '造成130%傷害並附加1層破甲（防禦 -4%，2回合）' },
        { id: 'sword_ten_thousand', name: '萬劍歸宗', school: 'sword', behavior: 'active', cooldown: 5, triggerLimit: null, effect: { damage: 45, hits: 3 }, description: '攻擊3次，每次45%傷害' },
        { id: 'sword_heavenly_flight', name: '天外飛仙', school: 'sword', behavior: 'active', cooldown: 6, triggerLimit: null, effect: { damage: 170, buffs: [{ stat: 'damage', value: 25, condition: 'target_hp_below_30' }] }, description: '造成170%傷害；目標低於30%生命時傷害 +25%' },
        { id: 'sword_chasing_shadow', name: '追風劍影', school: 'sword', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'turns', value: 2 }, effect: { condition: 'player_critical', damage: 45 }, description: '玩家暴擊後追加45%傷害，每2回合一次' },
        { id: 'sword_expose_weakness', name: '破綻追斬', school: 'sword', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'enemy_dodge_or_block', buffs: [{ stat: 'accuracy', value: 20, duration: 1 }, { stat: 'damage', value: 12, duration: 1 }] }, description: '敵人閃避或格擋後，下一擊命中 +20%、傷害 +12%' },
        { id: 'sword_last_intent', name: '殘心斬', school: 'sword', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'battle', value: 1 }, effect: { condition: 'enemy_hp_below_20', damage: 70 }, description: '敵人低於20%生命時造成70%傷害，每場一次' },
        { id: 'sword_clear_heart', name: '劍心通明', school: 'sword', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'crit', value: 3 }] }, description: '暴擊率 +3%' },
        { id: 'sword_sharp_aura', name: '鋒芒畢露', school: 'sword', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'armor_reduction', value: 2 }] }, description: '破甲效果 +2個百分點' },
        { id: 'sword_selfless_realm', name: '無我劍境', school: 'sword', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'active_sword_damage', value: 8 }, { stat: 'incoming_damage', value: 3 }] }, description: '主動劍訣傷害 +8%，受到傷害 +3%' },

        { id: 'guard_vajra', name: '金剛護身', school: 'guard', behavior: 'active', cooldown: 5, triggerLimit: null, effect: { shielding: 10, duration: 3 }, description: '獲得最大生命10%護盾，持續3回合' },
        { id: 'guard_tortoise', name: '玄龜鎮岳', school: 'guard', behavior: 'active', cooldown: 6, triggerLimit: null, effect: { buffs: [{ stat: 'damage_reduction', value: 12, duration: 2 }] }, description: '2回合內減傷12%' },
        { id: 'guard_immovable', name: '不動明王', school: 'guard', behavior: 'active', cooldown: 7, triggerLimit: null, effect: { shielding: 8, guaranteedBlock: true, duration: 1 }, description: '獲得8%護盾並使本回合必定格擋' },
        { id: 'guard_rebound', name: '鐵壁回震', school: 'guard', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'turns', value: 2 }, effect: { condition: 'player_block', damage: 55 }, description: '格擋後反擊55%傷害，每2回合一次' },
        { id: 'guard_last_bastion', name: '一線護主', school: 'guard', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'battle', value: 1 }, effect: { condition: 'player_hp_below_30_first_time', shielding: 12 }, description: '生命首次低於30%時獲得12%護盾' },
        { id: 'guard_gather_force', name: '格擋蓄勢', school: 'guard', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'player_block', buffs: [{ stat: 'next_active_card_damage', value: 15 }] }, description: '格擋後下一次主動卡傷害 +15%' },
        { id: 'guard_forged_bones', name: '鍛骨', school: 'guard', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'defense', value: 6 }] }, description: '防禦 +6%' },
        { id: 'guard_gangqi', name: '罡氣護體', school: 'guard', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'damage_reduction', value: 4, condition: 'has_shield' }] }, description: '護盾存在時減傷 +4%' },
        { id: 'guard_mountain', name: '山河不動', school: 'guard', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'max_hp', value: 7 }, { stat: 'speed', value: -2 }] }, description: '最大生命 +7%、速度 -2' },

        { id: 'alchemy_rejuvenation', name: '回春丹訣', school: 'alchemy', behavior: 'active', cooldown: 5, triggerLimit: null, effect: { healing: 12 }, description: '回復最大生命12%' },
        { id: 'alchemy_purify', name: '清心化毒', school: 'alchemy', behavior: 'active', cooldown: 6, triggerLimit: null, effect: { cleanse: 1, healing: 6 }, description: '清除1個負面狀態並回復6%生命' },
        { id: 'alchemy_nine_turns', name: '九轉續命', school: 'alchemy', behavior: 'active', cooldown: 7, triggerLimit: null, effect: { healing: 8, healingOverTime: 3, duration: 2 }, description: '回復8%生命並獲得2回合持續恢復3%' },
        { id: 'alchemy_lingering_fragrance', name: '餘香續脈', school: 'alchemy', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'healing_received', healing: 20, healingSource: 'received_healing', delay: 1 }, description: '接受治療後，下回合再回復該次治療量20%' },
        { id: 'alchemy_bath_fire', name: '浴火生息', school: 'alchemy', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'turns', value: 3 }, effect: { condition: 'damage_over_time_received', healing: 3 }, description: '受到持續傷害時回復最大生命3%，每3回合一次' },
        { id: 'alchemy_toxic_backlash', name: '丹毒反噬', school: 'alchemy', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'negative_status_cleansed', damage: 60 }, description: '清除負面狀態時對敵人造成60%傷害' },
        { id: 'alchemy_harmony', name: '藥性調和', school: 'alchemy', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'healing', value: 8 }] }, description: '治療量 +8%' },
        { id: 'alchemy_tempered_body', name: '丹火淬體', school: 'alchemy', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'attack', value: 2, condition: 'healing_received', maxStacks: 3 }] }, description: '每次受到治療後攻擊 +2%，最多3層' },
        { id: 'alchemy_meridian', name: '百脈歸元', school: 'alchemy', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { healing: 3, interval: 4 }, description: '每4回合回復最大生命3%' },

        { id: 'beast_fox_assault', name: '靈狐奔襲', school: 'beast', behavior: 'active', cooldown: 4, triggerLimit: null, effect: { damage: 100, source: 'pet', buffs: [{ stat: 'dodge', value: 5, duration: 1 }] }, description: '靈獸造成100%靈獸攻擊傷害並使玩家閃避 +5%，1回合' },
        { id: 'beast_hawk_hunt', name: '玄鷹獵魂', school: 'beast', behavior: 'active', cooldown: 5, triggerLimit: null, effect: { damage: 120, source: 'pet', debuffs: [{ stat: 'pet_damage_taken', value: 10, duration: 2 }] }, description: '靈獸造成120%傷害並使目標受靈獸傷害 +10%，2回合' },
        { id: 'beast_stampede', name: '萬獸奔騰', school: 'beast', behavior: 'active', cooldown: 7, triggerLimit: null, effect: { damage: 80, sources: ['player', 'pet'] }, description: '玩家與靈獸各造成80%自身攻擊傷害' },
        { id: 'beast_protect_master', name: '靈獸護主', school: 'beast', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'battle', value: 1 }, effect: { condition: 'player_hp_below_35', shielding: 8, source: 'pet' }, description: '玩家生命低於35%時靈獸提供最大生命8%護盾，每場一次' },
        { id: 'beast_blood_resonance', name: '血脈共鳴', school: 'beast', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'pet_critical', buffs: [{ stat: 'attack', value: 8, duration: 2 }] }, description: '靈獸暴擊後玩家攻擊 +8%，2回合' },
        { id: 'beast_relentless_hunt', name: '追獵本能', school: 'beast', behavior: 'trigger', cooldown: null, triggerLimit: { type: 'turns', value: 2 }, effect: { condition: 'enemy_negative_status_added', damage: 40, source: 'pet' }, description: '敵人獲得負面狀態時靈獸追加40%傷害，每2回合一次' },
        { id: 'beast_shared_senses', name: '靈識相通', school: 'beast', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'player_and_pet_accuracy', value: 4 }] }, description: '玩家與靈獸命中 +4%' },
        { id: 'beast_nurture', name: '血契滋養', school: 'beast', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'pet_attack', value: 6 }, { stat: 'pet_defense', value: 6 }, { stat: 'pet_max_hp', value: 6 }] }, description: '靈獸攻擊、防禦、生命 +6%' },
        { id: 'beast_king_command', name: '萬靈號令', school: 'beast', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'pet_skill_trigger_rate', value: 5 }] }, description: '靈獸技能觸發率 +5個百分點' },

        { id: 'element_metal_edge', name: '庚金化刃', school: 'element', behavior: 'active', cooldown: 4, triggerLimit: null, effect: { damage: 115, mark: 'metal' }, description: '造成115%傷害並附加金印' },
        { id: 'element_wood_growth', name: '乙木逢春', school: 'element', behavior: 'active', cooldown: 4, triggerLimit: null, effect: { healing: 7, mark: 'wood' }, description: '回復7%生命並附加木印' },
        { id: 'element_cycle_burst', name: '五行輪轉', school: 'element', behavior: 'active', cooldown: 6, triggerLimit: null, effect: { damage: 90, buffs: [{ stat: 'damage_per_unique_mark', value: 18 }], clearMarks: true }, description: '造成90%傷害；每種不同五行印使傷害 +18%，並清除印記' },
        { id: 'element_water_flow', name: '癸水流形', school: 'element', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'player_dodge', mark: 'water', buffs: [{ stat: 'next_damage_taken_reduction', value: 8 }] }, description: '閃避後附加水印並使下次受傷 -8%' },
        { id: 'element_fire_blaze', name: '丙火燎原', school: 'element', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'player_critical', mark: 'fire', damageOverTime: 20, duration: 2 }, description: '暴擊後附加火印並造成2回合、每回合20%持續傷害' },
        { id: 'element_earth_guard', name: '戊土鎮守', school: 'element', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'player_block', mark: 'earth', shielding: 4 }, description: '格擋後附加土印並獲得4%護盾' },
        { id: 'element_mutual_birth', name: '五行相生', school: 'element', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { sequence: ['metal', 'water', 'wood', 'fire', 'earth', 'metal'], buffs: [{ stat: 'attack', value: 3, maxStacks: 3 }] }, description: '新印記若接續金→水→木→火→土→金，獲得攻擊 +3%，最多3層' },
        { id: 'element_mutual_restraint', name: '五行相剋', school: 'element', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { condition: 'target_has_two_or_more_marks', buffs: [{ stat: 'elemental_damage', value: 10 }] }, description: '目標持有2種以上印記時，五行傷害 +10%' },
        { id: 'element_root', name: '混元靈根', school: 'element', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { durationBonus: 1, durationTarget: 'element_marks' }, description: '五行印持續時間 +1回合' },

        { id: 'karma_plant_cause', name: '種因', school: 'karma', behavior: 'active', cooldown: 4, triggerLimit: null, effect: { mark: 'karma', delay: 2, damage: 120 }, description: '附加因果印；2回合後造成120%傷害' },
        { id: 'karma_reap_effect', name: '收果', school: 'karma', behavior: 'active', cooldown: 5, triggerLimit: null, effect: { settleMarks: 'karma', buffs: [{ stat: 'karma_settlement_damage', value: 15 }] }, description: '立即結算所有因果印，結算傷害 +15%' },
        { id: 'karma_reverse_fate', name: '逆命一指', school: 'karma', behavior: 'active', cooldown: 7, triggerLimit: null, effect: { damage: 100, nextEnemyCriticalFails: true }, description: '造成100%傷害，並使下一次敵方暴擊判定失敗' },
        { id: 'karma_debt', name: '業債纏身', school: 'karma', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'enemy_critical', mark: 'karma', stacks: 1 }, description: '敵人造成暴擊時附加一層因果印' },
        { id: 'karma_return', name: '報應不爽', school: 'karma', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'single_hit_above_15_percent_max_hp', damage: 30, damageSource: 'received_damage' }, description: '玩家受到單次超過最大生命15%的傷害時，返還30%該傷害' },
        { id: 'karma_lucky_turn', name: '轉厄為福', school: 'karma', behavior: 'trigger', cooldown: null, triggerLimit: null, effect: { condition: 'player_dodge_failed', buffs: [{ stat: 'next_dodge', value: 12, removeOnSuccess: true }] }, description: '玩家閃避失敗時，下一次閃避率 +12%，成功後移除' },
        { id: 'karma_thread', name: '因果絲線', school: 'karma', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'karma_mark_damage', value: 8 }] }, description: '因果印傷害 +8%' },
        { id: 'karma_observe', name: '觀命', school: 'karma', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { buffs: [{ stat: 'accuracy', value: 2 }, { stat: 'crit', value: 2 }, { stat: 'dodge', value: 2 }] }, description: '命中、暴擊與閃避 +2%' },
        { id: 'karma_merit', name: '功德隨身', school: 'karma', behavior: 'passive', cooldown: null, triggerLimit: null, effect: { resourceRewards: { spiritStones: 4, experience: 4 }, noDuplicateStack: true }, description: '戰鬥靈石與歷練 +4%，不疊加同名卡' },
    ].map(card => Object.freeze({
        ...card,
        effect: deepFreeze(card.effect),
        triggerLimit: card.triggerLimit ? Object.freeze({ ...card.triggerLimit }) : null,
    })));

    function deepFreeze(value) {
        if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
        Object.keys(value).forEach(key => deepFreeze(value[key]));
        return Object.freeze(value);
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function normalizeCardRarity(rarity) {
        const text = String(rarity == null ? '' : rarity).trim();
        const normalized = text.toLowerCase();
        const alias = CARD_RARITY_ALIASES[text];
        return CARD_GRADES.find(grade => grade.id.toLowerCase() === normalized || grade.label === text || grade.id === alias) || null;
    }

    function getCompanionRarityLabel(rarity) {
        const text = String(rarity == null ? '' : rarity).trim();
        const aliases = { '凡品': 'common', '精品': 'fine', '珍品': 'rare', '極品': 'epic', '傳說': 'legendary', '永恆': 'eternal' };
        return COMPANION_RARITY_LABELS[text.toLowerCase()] || COMPANION_RARITY_LABELS[aliases[text]] || text;
    }

    function getPetStageLabel(stage) {
        const normalized = String(stage == null ? '' : stage).trim();
        return PET_STAGE_LABELS[normalized] || normalized;
    }

    function getCardRarityLabel(rarity) {
        const grade = normalizeCardRarity(rarity);
        return grade ? grade.label : String(rarity == null ? '' : rarity).trim();
    }

    function getCardRarityColor(rarity) {
        const grade = normalizeCardRarity(rarity);
        return grade ? grade.color : '#b8b8b8';
    }

    function getCardTemplate(cardId) {
        const id = String(cardId == null ? '' : cardId).trim();
        const template = CARD_TEMPLATES.find(card => card.id === id);
        return template ? clone(template) : null;
    }

    function getAllCardTemplates() {
        return CARD_TEMPLATES.map(clone);
    }

    function clamp(value, minimum, maximum) {
        return Math.min(maximum, Math.max(minimum, Number(value) || 0));
    }

    function resolveCardRealmIndex(context) {
        const numericIndex = context?.realmIndex ?? context?.cultivationRealmIndex;
        if (Number.isFinite(Number(numericIndex))) {
            return clamp(Math.floor(Number(numericIndex)), 0, CARD_REALM_ORDER.length - 1);
        }
        const realmId = context?.cultivationRealm ?? context?.realmId ?? context?.realm;
        return Math.max(0, CARD_REALM_ORDER.indexOf(String(realmId || 'qi_refining')));
    }

    function getCardGradeWeights(context = {}) {
        const regionProgress = clamp(context.regionIndex ?? context.region, 0, 9) / 9;
        const realmProgress = resolveCardRealmIndex(context) / (CARD_REALM_ORDER.length - 1);
        const role = String(context.enemyRole ?? context.role ?? 'normal').replace(/[\s_-]/g, '').toLowerCase();
        const roleBonus = {
            normal: 0,
            elite: 0.05,
            boss: 0.10,
            specialboss: 0.15,
        }[role] ?? 0;
        const luckProgress = clamp(context.luck ?? context.luckModifier, 0, 100) / 100;
        const progression = regionProgress * 0.24
            + realmProgress * 0.32
            + roleBonus
            + luckProgress * 0.10;
        const midpoint = (CARD_GRADES.length - 1) / 2;
        const rawWeights = CARD_GRADE_BASE_WEIGHTS.map((weight, index) => (
            weight * Math.exp((index - midpoint) * progression)
        ));
        const total = rawWeights.reduce((sum, weight) => sum + weight, 0);
        return CARD_GRADES.map((grade, index) => Object.freeze({
            id: grade.id,
            weight: rawWeights[index] / total,
        }));
    }

    function rollCardGrade(context = {}, rng = Math.random) {
        const forcedGrade = normalizeCardRarity(context?.forcedGrade);
        if (forcedGrade) return forcedGrade;
        const random = typeof rng === 'function' ? rng : Math.random;
        const roll = clamp(random(), 0, 1 - Number.EPSILON);
        const weights = getCardGradeWeights(context);
        let cumulative = 0;
        for (let index = 0; index < weights.length; index++) {
            cumulative += weights[index].weight;
            if (roll < cumulative) return CARD_GRADES[index];
        }
        return CARD_GRADES[CARD_GRADES.length - 1];
    }

    function getCardShardAmount(rarity) {
        const grade = normalizeCardRarity(rarity) || CARD_GRADES[0];
        return CARD_SHARD_AMOUNTS[CARD_GRADES.indexOf(grade)];
    }

    function getCardUpgradeCost(level, rarity) {
        const grade = normalizeCardRarity(rarity) || CARD_GRADES[0];
        const currentLevel = Math.max(1, Math.floor(Number(level) || 1));
        const baseCost = CARD_UPGRADE_BASE_COSTS[CARD_GRADES.indexOf(grade)];
        return Math.max(1, Math.floor(baseCost * (1 + currentLevel * 0.5)));
    }

    function getNextCardGrade(rarity) {
        const grade = normalizeCardRarity(rarity);
        const index = CARD_GRADES.indexOf(grade);
        return index >= 0 && index < CARD_GRADES.length - 1 ? CARD_GRADES[index + 1].id : null;
    }

    function createCardAffixes(count, rng) {
        const random = typeof rng === 'function' ? rng : Math.random;
        const available = CARD_AFFIX_POOL.map(clone);
        const affixes = [];
        while (affixes.length < count && available.length > 0) {
            const index = Math.min(
                available.length - 1,
                Math.floor(clamp(random(), 0, 1 - Number.EPSILON) * available.length),
            );
            affixes.push(available.splice(index, 1)[0]);
        }
        return affixes;
    }

    function createCardInstance(cardId, rarity = 'Common', rng = Math.random) {
        const template = getCardTemplate(cardId);
        const grade = normalizeCardRarity(rarity);
        if (!template) throw new Error(`Unknown cultivation card: ${cardId}`);
        if (!grade) throw new Error(`Unknown cultivation card grade: ${rarity}`);
        const random = typeof rng === 'function' ? rng : Math.random;
        cardInstanceSequence += 1;
        return {
            uuid: `card-${Date.now()}-${cardInstanceSequence}-${Math.floor(clamp(random(), 0, 1 - Number.EPSILON) * 1000000000)}`,
            ...template,
            type: template.behavior,
            series: template.school,
            icon: CARD_SCHOOL_ICONS[template.school] || '🎴',
            rarity: grade.id,
            rarityLabel: grade.label,
            rarityColor: grade.color,
            multiplier: grade.multiplier,
            level: 1,
            exp: 0,
            affixes: createCardAffixes(grade.affixes, random),
        };
    }

    function migrateLegacyCardState(cardsState) {
        if (cardsState && cardsState.schemaVersion === 2) {
            return { state: cardsState, migrated: false, report: { migratedCards: 0, duplicateTargets: 0 } };
        }

        const state = cardsState && typeof cardsState === 'object' && !Array.isArray(cardsState) ? clone(cardsState) : {};
        const collection = Array.isArray(state.collection) ? state.collection : [];
        const usedIds = new Set();
        let migratedCards = 0;
        let duplicateTargets = 0;
        const entries = collection.map(sourceCard => {
            const source = sourceCard && typeof sourceCard === 'object' ? sourceCard : {};
            const card = { ...source };
            const targetId = LEGACY_CARD_MAP[source.id];

            if (targetId) {
                const target = getCardTemplate(targetId);
                let resolvedId = targetId;
                if (usedIds.has(resolvedId) && target) {
                    const replacement = CARD_TEMPLATES.find(template => (
                        template.school === target.school
                        && template.behavior === target.behavior
                        && !usedIds.has(template.id)
                    ));
                    if (replacement) {
                        resolvedId = replacement.id;
                        duplicateTargets++;
                    }
                }
                card.id = resolvedId;
                migratedCards++;
            }

            usedIds.add(card.id);
            return { source, card };
        });

        const equipped = Array(8).fill(null);
        const usedUuids = new Set();
        const resolveUuid = reference => {
            const entry = entries.find(item => (
                item.source.uuid === reference
                || item.card.uuid === reference
                || item.source.id === reference
                || item.card.id === reference
            ));
            return entry && entry.card.uuid != null ? entry.card.uuid : null;
        };
        const place = (index, reference) => {
            if (index >= equipped.length || reference == null) return;
            const uuid = resolveUuid(reference);
            if (uuid != null && !usedUuids.has(uuid)) {
                equipped[index] = uuid;
                usedUuids.add(uuid);
            }
        };

        if (Array.isArray(state.equipped)) state.equipped.slice(0, equipped.length).forEach((reference, index) => place(index, reference));
        if (equipped[0] == null) place(0, state.slot1);
        if (equipped[1] == null) place(1, state.slot2);

        state.collection = entries.map(entry => entry.card);
        state.equipped = equipped;
        state.slot1 = equipped[0];
        state.slot2 = equipped[1];
        state.schemaVersion = 2;

        return { state, migrated: true, report: { migratedCards, duplicateTargets } };
    }

    function scaleNumber(value, multiplier) {
        return Math.round(value * multiplier * 100) / 100;
    }

    function scaleCardEffect(cardId, rarity) {
        const template = getCardTemplate(cardId);
        const grade = normalizeCardRarity(rarity);
        if (!template || !grade) return null;

        const effect = template.effect;
        ['damage', 'damageOverTime', 'healing', 'healingOverTime', 'shielding'].forEach(key => {
            if (typeof effect[key] === 'number') effect[key] = scaleNumber(effect[key], grade.multiplier);
        });
        if (Array.isArray(effect.buffs)) {
            effect.buffs.forEach(buff => {
                if (typeof buff.value === 'number') buff.value = scaleNumber(buff.value, grade.multiplier);
            });
        }

        return {
            ...template,
            rarity: grade.id,
            rarityLabel: grade.label,
            rarityColor: grade.color,
            multiplier: grade.multiplier,
            effect,
        };
    }

    const CARD_SCHOOLS = Object.freeze(['sword', 'guard', 'alchemy', 'beast', 'element', 'karma']);
    const RESONANCE_EFFECTS = deepFreeze({
        sword: {
            2: { kind: 'damageModifier', school: 'sword', value: 0.08 },
            4: { kind: 'nextActiveSwordDamageOnCritical', value: 0.20 },
            6: { kind: 'resetLowestSwordCooldownOnKill' },
        },
        guard: {
            2: { kind: 'shieldModifier', value: 0.10 },
            4: { kind: 'shieldPercentMaxHpOnBlock', value: 0.04 },
            6: { kind: 'shieldBreakCounter', multiplier: 0.80, interval: 4 },
        },
        alchemy: {
            2: { kind: 'healingModifier', value: 0.10 },
            4: { kind: 'overhealToShield', value: 0.50 },
            6: { kind: 'surviveFatalDamage', hp: 1, healPercentMaxHp: 0.20, oncePerBattle: true },
        },
        beast: {
            2: { kind: 'petDamageModifier', value: 0.10 },
            4: { kind: 'nextPlayerDamageAfterPetAction', value: 0.12 },
            6: { kind: 'petAssistAfterActiveCard', multiplier: 0.50 },
        },
        element: {
            2: { kind: 'damageModifier', school: 'element', value: 0.08 },
            4: { kind: 'extraMutualBirthStack' },
            6: { kind: 'fiveMarkCycleDamage', multiplier: 2.00, oncePerBattle: true },
        },
        karma: {
            2: { kind: 'damageModifier', school: 'karma', value: 0.08 },
            4: { kind: 'karmaSettlementHeal', value: 0.08 },
            6: { kind: 'retryFirstFailedProbability', oncePerBattle: true },
        },
    });
    const TRIGGER_EVENTS = Object.freeze({
        player_critical: 'criticalHit',
        enemy_dodge_or_block: 'enemyAvoided',
        enemy_hp_below_20: 'lowEnemyHealth',
        player_block: 'block',
        player_hp_below_30_first_time: 'lowHealth',
        healing_received: 'heal',
        damage_over_time_received: 'dotDamageTaken',
        negative_status_cleansed: 'negativeStatusCleansed',
        player_hp_below_35: 'lowHealth',
        pet_critical: 'petCritical',
        enemy_negative_status_added: 'debuff',
        player_dodge: 'dodge',
        enemy_critical: 'enemyCritical',
        single_hit_above_15_percent_max_hp: 'largeHitTaken',
        player_dodge_failed: 'dodgeFailed',
    });

    function normalizeDeck(cardIds) {
        const source = Array.isArray(cardIds) ? cardIds.slice(0, 8) : [];
        return Array.from({ length: 8 }, (_, index) => source[index] == null ? null : source[index]);
    }

    function resolveCardInstance(reference, collection) {
        if (reference && typeof reference === 'object') return reference.id ? reference : null;
        const cards = Array.isArray(collection) ? collection : [];
        const match = cards.find(card => (
            card
            && (card.uuid === reference || card.id === reference)
        ));
        if (match) return match;
        return getCardTemplate(reference) ? { uuid: reference, id: reference, rarity: 'Common' } : null;
    }

    function validateDeck(deck, collection) {
        const normalized = normalizeDeck(deck);
        const seen = new Set();
        normalized.forEach(reference => {
            if (reference == null) return;
            const card = resolveCardInstance(reference, collection);
            const cardId = card?.id || String(reference);
            if (seen.has(cardId)) throw new Error('同名卡牌只能裝備一張');
            seen.add(cardId);
        });
        return normalized;
    }

    function getSchoolResonances(deck, collection) {
        const counts = Object.fromEntries(CARD_SCHOOLS.map(school => [school, 0]));
        validateDeck(deck, collection).forEach(reference => {
            if (reference == null) return;
            const card = resolveCardInstance(reference, collection);
            const template = card ? getCardTemplate(card.id) : null;
            if (template && counts[template.school] !== undefined) counts[template.school]++;
        });
        return CARD_SCHOOLS.map(school => {
            const count = counts[school];
            const tiers = [2, 4, 6].filter(tier => count >= tier);
            return {
                school,
                count,
                tiers,
                effects: tiers.map(tier => ({ tier, ...clone(RESONANCE_EFFECTS[school][tier]) })),
            };
        });
    }

    function getNextActiveCard(deck, collection, cooldowns) {
        const activeCooldowns = cooldowns && typeof cooldowns === 'object' ? cooldowns : {};
        for (const reference of validateDeck(deck, collection)) {
            if (reference == null) continue;
            const card = resolveCardInstance(reference, collection);
            const template = card ? getCardTemplate(card.id) : null;
            if (!template || template.behavior !== 'active') continue;
            const key = card.uuid == null ? card.id : card.uuid;
            const remaining = Number(activeCooldowns[key] ?? activeCooldowns[card.id]) || 0;
            if (remaining <= 0) return clone(card);
        }
        return null;
    }

    function cardResolutionBase(card, template) {
        return {
            source: 'card',
            cardId: template.id,
            cardUuid: card.uuid == null ? card.id : card.uuid,
            cardName: template.name,
            school: template.school,
            behavior: template.behavior,
        };
    }

    function numericRatio(value) {
        return Math.round((Number(value) || 0) * 100) / 10000;
    }

    function effectResolutions(card, template, effect, context) {
        const base = cardResolutionBase(card, template);
        const resolutions = [];
        const push = resolution => resolutions.push({ ...base, ...resolution });
        const damageSource = effect.source === 'pet' ? 'pet' : 'player';

        if (Array.isArray(effect.sources)) {
            effect.sources.forEach(source => push({
                kind: 'damage',
                damageSource: source,
                multiplier: numericRatio(effect.damage),
                hits: 1,
            }));
        } else if (typeof effect.damage === 'number') {
            if (effect.damageSource === 'received_damage') {
                push({ kind: 'reflectDamage', value: numericRatio(effect.damage), basedOn: 'damageTaken' });
            } else if (effect.delay && effect.mark === 'karma') {
                push({
                    kind: 'delayedDamage',
                    damageSource,
                    multiplier: numericRatio(effect.damage),
                    delay: effect.delay,
                    mark: effect.mark,
                });
            } else {
                push({
                    kind: 'damage',
                    damageSource,
                    multiplier: numericRatio(effect.damage),
                    hits: Math.max(1,Math.floor(Number(effect.hits) || 1)),
                    condition: effect.condition || null,
                });
            }
        }
        if (typeof effect.healing === 'number') {
            if (effect.healingSource === 'received_healing') {
                push({
                    kind: effect.delay ? 'delayedHealFromEvent' : 'healFromEvent',
                    value: numericRatio(effect.healing),
                    delay: effect.delay || 0,
                    basedOn: 'healingReceived',
                });
            } else {
                push({ kind: 'healPercentMaxHp', value: numericRatio(effect.healing) });
            }
        }
        if (typeof effect.shielding === 'number') {
            push({
                kind: 'shieldPercentMaxHp',
                value: numericRatio(effect.shielding),
                duration: effect.duration || null,
            });
        }
        if (typeof effect.damageOverTime === 'number') {
            push({
                kind: 'damageOverTime',
                damageSource,
                multiplier: numericRatio(effect.damageOverTime),
                duration: effect.duration || 1,
            });
        }
        if (typeof effect.healingOverTime === 'number') {
            push({
                kind: 'healOverTimePercentMaxHp',
                value: numericRatio(effect.healingOverTime),
                duration: effect.duration || 1,
            });
        }
        if (Array.isArray(effect.buffs) && !Array.isArray(effect.sequence)) {
            effect.buffs.forEach(buff => push({
                kind: 'buff',
                stat: buff.stat,
                value: buff.stat === 'speed' ? Number(buff.value) || 0 : numericRatio(buff.value),
                unit: buff.stat === 'speed' ? 'flat' : 'ratio',
                duration: buff.duration == null ? null : buff.duration,
                condition: buff.condition || null,
                maxStacks: buff.maxStacks || null,
                removeOnSuccess: Boolean(buff.removeOnSuccess),
            }));
        }
        if (Array.isArray(effect.debuffs)) {
            effect.debuffs.forEach(debuff => push({
                kind: 'debuff',
                stat: debuff.stat,
                value: numericRatio(debuff.value),
                duration: debuff.duration || null,
            }));
        }
        if (effect.cleanse) push({ kind: 'cleanse', count: Math.max(1,Math.floor(effect.cleanse)) });
        if (effect.mark) push({
            kind: 'mark',
            mark: effect.mark,
            stacks: Math.max(1,Math.floor(Number(effect.stacks) || 1)),
            duration: context?.markDuration || null,
        });
        if (effect.clearMarks) push({ kind: 'clearMarks', target: 'element' });
        if (effect.settleMarks) push({ kind: 'settleMarks', target: effect.settleMarks });
        if (effect.guaranteedBlock) push({ kind: 'guaranteedBlock', duration: effect.duration || 1 });
        if (effect.nextEnemyCriticalFails) push({ kind: 'nextEnemyCriticalFails' });
        if (effect.durationBonus) push({
            kind: 'durationModifier',
            target: effect.durationTarget,
            value: effect.durationBonus,
        });
        if (Array.isArray(effect.sequence)) push({
            kind: 'markSequence',
            sequence: effect.sequence.slice(),
            buffs: clone(effect.buffs || []),
        });
        if (effect.resourceRewards) push({
            kind: 'rewardModifier',
            spiritStones: numericRatio(effect.resourceRewards.spiritStones),
            experience: numericRatio(effect.resourceRewards.experience),
            noDuplicateStack: Boolean(effect.noDuplicateStack),
        });
        if (!resolutions.length) push({ kind: 'cardEffect', effect: clone(effect) });
        return resolutions;
    }

    function getRuntimeTurn(runtime) {
        return Math.max(0,Math.floor(Number(runtime?.turn) || 0));
    }

    function canTriggerCard(card, template, runtime, eventId) {
        const key = card.uuid == null ? card.id : card.uuid;
        if (eventId && Array.isArray(runtime?.eventCards?.[eventId]) && runtime.eventCards[eventId].includes(key)) {
            return false;
        }
        if (!template.triggerLimit) return true;
        if (template.triggerLimit.type === 'battle') return !runtime?.used?.[key];
        if (template.triggerLimit.type === 'turns') {
            const lastTurn = runtime?.triggerTurns?.[key];
            return lastTurn == null || getRuntimeTurn(runtime) - Number(lastTurn) >= template.triggerLimit.value;
        }
        return true;
    }

    function attachRuntimeUpdates(resolutions, card, template, context) {
        if (!resolutions.length) return resolutions;
        const key = card.uuid == null ? card.id : card.uuid;
        const updates = {};
        if (template.behavior === 'active') updates.cooldown = { key, value: template.cooldown };
        if (template.behavior === 'trigger') {
            updates.triggerTurn = { key, value: getRuntimeTurn(context.runtime) };
            if (template.triggerLimit?.type === 'battle') updates.used = { key, value: true };
            if (context.eventId) updates.eventCard = { eventId: context.eventId, key };
        }
        resolutions[0].runtimeUpdates = updates;
        return resolutions;
    }

    function getEquippedRuntimeCards(deck, collection) {
        return validateDeck(deck, collection)
            .filter(reference => reference != null)
            .map(reference => resolveCardInstance(reference, collection))
            .filter(card => card && getCardTemplate(card.id));
    }

    function getResonanceEventEffects(eventName, context) {
        const rows = context.resonances || getSchoolResonances(context.deck, context.collection);
        const hasTier = (school, tier) => rows.some(row => row.school === school && row.tiers.includes(tier));
        const results = [];
        if (eventName === 'criticalHit' && hasTier('sword', 4)) {
            results.push({ source: 'cardResonance', school: 'sword', tier: 4, kind: 'buff', stat: 'next_active_sword_damage', value: 0.20, duration: null });
        }
        if (eventName === 'block' && hasTier('guard', 4)) {
            results.push({ source: 'cardResonance', school: 'guard', tier: 4, kind: 'shieldPercentMaxHp', value: 0.04, duration: null });
        }
        if (eventName === 'shieldBroken' && hasTier('guard', 6)) {
            const lastTurn = context.runtime?.triggerTurns?.guard_resonance_6;
            if (lastTurn == null || getRuntimeTurn(context.runtime) - Number(lastTurn) >= 4) {
                results.push({
                    source: 'cardResonance',
                    school: 'guard',
                    tier: 6,
                    kind: 'damage',
                    damageSource: 'player',
                    multiplier: 0.80,
                    hits: 1,
                    runtimeUpdates: {
                        triggerTurn: { key: 'guard_resonance_6', value: getRuntimeTurn(context.runtime) },
                    },
                });
            }
        }
        if (eventName === 'fatalDamage' && hasTier('alchemy', 6) && !context.runtime?.used?.alchemy_resonance_6) {
            results.push({
                source: 'cardResonance',
                school: 'alchemy',
                tier: 6,
                kind: 'surviveFatalDamage',
                hp: 1,
                healPercentMaxHp: 0.20,
                runtimeUpdates: { used: { key: 'alchemy_resonance_6', value: true } },
            });
        }
        if (eventName === 'petAction' && hasTier('beast', 4)) {
            results.push({ source: 'cardResonance', school: 'beast', tier: 4, kind: 'buff', stat: 'next_player_damage', value: 0.12, duration: null });
        }
        if (eventName === 'playerAction' && hasTier('beast', 6) && context.activeCard && context.hasPet) {
            results.push({ source: 'cardResonance', school: 'beast', tier: 6, kind: 'damage', damageSource: 'pet', multiplier: 0.50, hits: 1 });
        }
        if (
            eventName === 'kill'
            && hasTier('sword', 6)
            && context.killingResolution?.school === 'sword'
            && context.killingResolution?.behavior === 'active'
        ) {
            results.push({ source: 'cardResonance', school: 'sword', tier: 6, kind: 'resetLowestCooldown', targetSchool: 'sword' });
        }
        if (eventName === 'probabilityFailed' && hasTier('karma', 6) && !context.runtime?.used?.karma_resonance_6) {
            results.push({
                source: 'cardResonance',
                school: 'karma',
                tier: 6,
                kind: 'retryProbability',
                runtimeUpdates: { used: { key: 'karma_resonance_6', value: true } },
            });
        }
        return results;
    }

    function applyCardEvent(eventName, context) {
        const input = context && typeof context === 'object' ? context : {};
        const deck = normalizeDeck(input.deck);
        const collection = Array.isArray(input.collection) ? input.collection : [];
        const runtime = input.runtime && typeof input.runtime === 'object' ? input.runtime : {};
        const equippedCards = getEquippedRuntimeCards(deck, collection);
        const results = [];

        if (eventName === 'battleStart') {
            equippedCards.forEach(card => {
                const template = scaleCardEffect(card.id, card.rarity || 'Common');
                if (!template || template.behavior !== 'passive') return;
                if (template.effect.interval || template.effect.buffs?.some(buff => buff.condition === 'healing_received')) return;
                results.push(...effectResolutions(card, template, template.effect, input));
            });
            getSchoolResonances(deck, collection).forEach(row => row.effects.forEach(effect => {
                results.push({
                    source: 'cardResonance',
                    school: row.school,
                    tier: effect.tier,
                    kind: 'resonance',
                    effect,
                });
            }));
            return results;
        }

        if (eventName === 'playerAction') {
            const requested = input.activeCard
                ? resolveCardInstance(input.activeCard, collection)
                : getNextActiveCard(deck, collection, input.cooldowns);
            if (requested) {
                const template = scaleCardEffect(requested.id, requested.rarity || 'Common');
                if (template?.behavior === 'active') {
                    if (template.school === 'beast' && !input.hasPet) {
                        results.push(...attachRuntimeUpdates([{
                            ...cardResolutionBase(requested, template),
                            kind: 'inactive',
                            reason: 'no_pet',
                        }], requested, template, input));
                    } else {
                        results.push(...attachRuntimeUpdates(
                            effectResolutions(requested, template, template.effect, input),
                            requested,
                            template,
                            input,
                        ));
                    }
                }
            }
            results.push(...getResonanceEventEffects(eventName, { ...input, deck, collection, runtime }));
            return results;
        }

        equippedCards.forEach(card => {
            const template = scaleCardEffect(card.id, card.rarity || 'Common');
            if (!template) return;
            if (template.behavior === 'passive') {
                if (eventName === 'turnEnd' && template.effect.interval && getRuntimeTurn(runtime) % template.effect.interval === 0) {
                    results.push(...effectResolutions(card, template, template.effect, input));
                }
                if (eventName === 'heal' && template.effect.buffs?.some(buff => buff.condition === 'healing_received')) {
                    results.push(...effectResolutions(card, template, {
                        buffs: template.effect.buffs.filter(buff => buff.condition === 'healing_received'),
                    }, input));
                }
                return;
            }
            if (template.behavior !== 'trigger' || TRIGGER_EVENTS[template.effect.condition] !== eventName) return;
            if (
                template.effect.condition === 'player_hp_below_30_first_time'
                && !(Number(input.playerHpPercent) < 30)
            ) return;
            if (
                template.effect.condition === 'player_hp_below_35'
                && !(Number(input.playerHpPercent) < 35)
            ) return;
            if (!canTriggerCard(card, template, runtime, input.eventId)) return;
            if (template.school === 'beast' && !input.hasPet) {
                results.push({
                    ...cardResolutionBase(card, template),
                    kind: 'inactive',
                    reason: 'no_pet',
                });
                return;
            }
            results.push(...attachRuntimeUpdates(
                effectResolutions(card, template, template.effect, input),
                card,
                template,
                input,
            ));
        });
        results.push(...getResonanceEventEffects(eventName, { ...input, deck, collection, runtime }));
        return results;
    }

    function createCombatState(options) {
        return normalizeCombatState(null, options);
    }

    function normalizeCombatState(saved, defaults) {
        const source = saved && typeof saved === 'object' ? clone(saved) : {};
        const fallback = defaults && typeof defaults === 'object' ? defaults : {};
        const objectValue = (value, defaultValue = {}) => (
            value && typeof value === 'object' && !Array.isArray(value) ? value : clone(defaultValue)
        );
        const arrayValue = value => Array.isArray(value) ? value : [];
        const marks = objectValue(source.marks, { elements: [], karma: [] });
        return {
            turn: Math.max(0, Math.floor(Number(source.turn ?? fallback.turn) || 0)),
            cooldowns: objectValue(source.cooldowns),
            triggerTurns: objectValue(source.triggerTurns),
            used: objectValue(source.used),
            eventCards: objectValue(source.eventCards),
            marks: {
                elements: arrayValue(marks.elements),
                karma: arrayValue(marks.karma),
            },
            buffs: arrayValue(source.buffs),
            delayed: arrayValue(source.delayed),
            dots: arrayValue(source.dots),
            healsOverTime: arrayValue(source.healsOverTime),
            shields: arrayValue(source.shields),
            resonances: arrayValue(source.resonances).length
                ? source.resonances
                : arrayValue(fallback.resonances),
            markDurationBonus: Math.max(0, Math.floor(Number(source.markDurationBonus) || 0)),
            markSequences: arrayValue(source.markSequences),
            elementSequenceHistory: arrayValue(source.elementSequenceHistory),
            seenElementMarks: arrayValue(source.seenElementMarks),
            rewardModifiers: {
                spiritStones: Math.max(0, Number(source.rewardModifiers?.spiritStones) || 0),
                experience: Math.max(0, Number(source.rewardModifiers?.experience) || 0),
            },
            flags: objectValue(source.flags),
            lastSyncedHp: Number.isFinite(Number(source.lastSyncedHp))
                ? Number(source.lastSyncedHp)
                : Number(fallback.lastSyncedHp) || 0,
            resolving: false,
        };
    }

    function createBattleConsumer(options) {
        const input = options && typeof options === 'object' ? options : {};
        const deck = normalizeDeck(input.deck);
        const collection = Array.isArray(input.collection) ? input.collection : [];
        const runtime = input.runtime && typeof input.runtime === 'object'
            ? input.runtime
            : createCombatState({
                resonances: getSchoolResonances(deck, collection),
            });
        const adapters = input.adapters && typeof input.adapters === 'object' ? input.adapters : {};
        const state = () => {
            const value = typeof input.getState === 'function' ? input.getState() : {};
            return value && typeof value === 'object' ? value : {};
        };
        const hasTier = (school, tier) => (
            (runtime.resonances || []).some(row => row.school === school && row.tiers?.includes(tier))
        );
        const applyRuntimeUpdates = updates => {
            if (!updates) return;
            if (updates.cooldown) {
                runtime.cooldowns[updates.cooldown.key] = Math.max(
                    0,
                    Math.floor(Number(updates.cooldown.value) || 0),
                );
            }
            if (updates.triggerTurn) runtime.triggerTurns[updates.triggerTurn.key] = updates.triggerTurn.value;
            if (updates.used) runtime.used[updates.used.key] = updates.used.value;
            if (updates.eventCard) {
                const rows = runtime.eventCards[updates.eventCard.eventId] || [];
                if (!rows.includes(updates.eventCard.key)) rows.push(updates.eventCard.key);
                runtime.eventCards[updates.eventCard.eventId] = rows;
            }
        };
        const conditionMatches = condition => {
            const current = state();
            if (condition === 'has_shield') return Number(current.playerShield) > 0;
            if (condition === 'target_has_two_or_more_marks') {
                return new Set((runtime.marks.elements || []).map(mark => mark.type)).size >= 2;
            }
            return true;
        };
        const getBuffValue = stat => (runtime.buffs || []).reduce((total, buff) => (
            buff.stat === stat && conditionMatches(buff.condition)
                ? total + (Number(buff.value) || 0)
                : total
        ), 0);
        const takeNextPlayerDamageMultiplier = () => {
            const multiplier = 1 + getBuffValue('next_player_damage');
            runtime.buffs = runtime.buffs.filter(buff => buff.stat !== 'next_player_damage');
            return multiplier;
        };
        const addBuff = resolution => {
            const buff = {
                ...resolution,
                remainingTurns: resolution.duration == null
                    ? null
                    : Math.max(1, Math.floor(Number(resolution.duration) || 1)),
            };
            if (buff.maxStacks) {
                const stacks = runtime.buffs.filter(entry => (
                    entry.cardId === buff.cardId && entry.stat === buff.stat
                ));
                if (stacks.length >= buff.maxStacks) return false;
            }
            runtime.buffs.push(buff);
            if (typeof adapters.statsChanged === 'function') adapters.statsChanged();
            return true;
        };
        const applyDamage = (amount, resolution) => {
            const requested = Math.max(0, Math.floor(Number(amount) || 0));
            if (!requested || typeof adapters.damage !== 'function') {
                return { damage: 0, enemyDefeated: false };
            }
            const result = adapters.damage(requested, resolution) || {};
            return {
                damage: Math.max(0, Math.floor(Number(result.damage) || 0)),
                enemyDefeated: Boolean(result.enemyDefeated),
            };
        };
        const heal = (amount, resolution) => {
            if (typeof adapters.heal !== 'function') return { healed: 0, overheal: 0 };
            const result = adapters.heal(Math.max(0, Math.floor(Number(amount) || 0)), resolution) || {};
            return {
                healed: Math.max(0, Math.floor(Number(result.healed) || 0)),
                overheal: Math.max(0, Math.floor(Number(result.overheal) || 0)),
            };
        };
        const shield = (amount, duration, resolution) => {
            if (typeof adapters.shield !== 'function') return 0;
            const result = adapters.shield(
                Math.max(0, Math.floor(Number(amount) || 0)),
                duration,
                resolution,
            ) || {};
            const shielded = Math.max(0, Math.floor(Number(result.shielded) || 0));
            if (shielded > 0 && duration != null) {
                runtime.shields.push({
                    amount: shielded,
                    remainingTurns: Math.max(1, Math.floor(Number(duration) || 1)),
                    cardId: resolution?.cardId || null,
                });
            }
            return shielded;
        };
        const addElementMark = resolution => {
            const duration = Math.max(
                1,
                Math.floor(Number(resolution.duration) || 3) + runtime.markDurationBonus,
            );
            const mark = {
                type: resolution.mark,
                turn: runtime.turn,
                expiresAtTurn: runtime.turn + duration,
            };
            runtime.marks.elements.push(mark);
            if (!runtime.seenElementMarks.includes(resolution.mark)) {
                runtime.seenElementMarks.push(resolution.mark);
            }
            const history = runtime.elementSequenceHistory;
            const previous = history.length ? history[history.length - 1] : null;
            history.push(resolution.mark);
            if (history.length > 6) history.shift();
            runtime.markSequences.forEach(rule => {
                const sequence = Array.isArray(rule.sequence) ? rule.sequence : [];
                const validPair = sequence.some((entry, index) => (
                    entry === previous && sequence[index + 1] === resolution.mark
                ));
                if (!validPair) return;
                const copies = hasTier('element', 4) ? 2 : 1;
                (rule.buffs || []).forEach(buff => {
                    for (let index = 0; index < copies; index++) {
                        addBuff({
                            source: rule.source,
                            cardId: rule.cardId,
                            school: 'element',
                            kind: 'buff',
                            stat: buff.stat,
                            value: numericRatio(buff.value),
                            duration: buff.duration == null ? null : buff.duration,
                            maxStacks: buff.maxStacks || null,
                        });
                    }
                });
            });
            if (
                hasTier('element', 6)
                && runtime.seenElementMarks.length >= 5
                && !runtime.used.element_resonance_6
            ) {
                runtime.used.element_resonance_6 = true;
                const current = state();
                applyDamage((Number(current.playerAtk) || 0) * 2, {
                    source: 'cardResonance',
                    school: 'element',
                    tier: 6,
                    kind: 'damage',
                    damageSource: 'player',
                    multiplier: 2,
                    hits: 1,
                });
            }
        };
        const consume = resolutions => {
            const rows = Array.isArray(resolutions) ? resolutions : [];
            const result = {
                damage: 0,
                healed: 0,
                shielded: 0,
                enemyDefeated: false,
                cleansed: 0,
            };
            runtime.resolving = true;
            try {
                for (const resolution of rows) {
                    applyRuntimeUpdates(resolution.runtimeUpdates);
                    if (resolution.kind === 'inactive' || resolution.kind === 'resonance') continue;
                    if (resolution.kind === 'damage') {
                        const current = state();
                        const sourceAtk = resolution.damageSource === 'pet'
                            ? Number(current.petAtk) || 0
                            : Number(current.playerAtk) || 0;
                        if (sourceAtk <= 0) continue;
                        let multiplier = Math.max(0, Number(resolution.multiplier) || 0);
                        if (resolution.school === 'sword' && hasTier('sword', 2)) multiplier *= 1.08;
                        if (resolution.school === 'element' && hasTier('element', 2)) multiplier *= 1.08;
                        if (resolution.school === 'karma' && hasTier('karma', 2)) multiplier *= 1.08;
                        if (resolution.damageSource === 'pet' && hasTier('beast', 2)) multiplier *= 1.10;
                        if (resolution.damageSource === 'player') {
                            multiplier *= takeNextPlayerDamageMultiplier();
                        }
                        if (resolution.school === 'sword') multiplier *= 1 + getBuffValue('active_sword_damage');
                        if (resolution.school === 'element') multiplier *= 1 + getBuffValue('elemental_damage');
                        if (resolution.behavior === 'active') {
                            multiplier *= 1 + getBuffValue('next_active_card_damage');
                            if (resolution.school === 'sword') {
                                multiplier *= 1 + getBuffValue('next_active_sword_damage');
                            }
                        }
                        const uniqueBonus = rows.find(row => (
                            row.cardUuid === resolution.cardUuid
                            && row.kind === 'buff'
                            && row.stat === 'damage_per_unique_mark'
                        ));
                        if (uniqueBonus) {
                            const uniqueMarks = new Set(runtime.marks.elements.map(mark => mark.type)).size;
                            multiplier *= 1 + uniqueMarks * (Number(uniqueBonus.value) || 0);
                        }
                        const hits = Math.max(1, Math.floor(Number(resolution.hits) || 1));
                        for (let hit = 0; hit < hits && !result.enemyDefeated; hit++) {
                            const applied = applyDamage(sourceAtk * multiplier, resolution);
                            result.damage += applied.damage;
                            result.enemyDefeated = applied.enemyDefeated;
                        }
                        if (resolution.behavior === 'active') {
                            runtime.buffs = runtime.buffs.filter(buff => ![
                                'next_active_card_damage',
                                'next_active_sword_damage',
                            ].includes(buff.stat));
                        }
                        continue;
                    }
                    if (resolution.kind === 'reflectDamage') {
                        const amount = (Number(resolution.value) || 0)
                            * (Number(resolution.damageTaken) || Number(runtime.lastDamageTaken) || 0);
                        const applied = applyDamage(amount, resolution);
                        result.damage += applied.damage;
                        result.enemyDefeated = applied.enemyDefeated;
                        continue;
                    }
                    if (resolution.kind === 'healPercentMaxHp') {
                        const current = state();
                        let ratio = Math.max(0, Number(resolution.value) || 0);
                        if (hasTier('alchemy', 2)) ratio *= 1.10;
                        ratio *= 1 + getBuffValue('healing');
                        const healed = heal((Number(current.playerMaxHp) || 0) * ratio, resolution);
                        result.healed += healed.healed;
                        if (healed.overheal > 0 && hasTier('alchemy', 4)) {
                            result.shielded += shield(healed.overheal * 0.50, null, resolution);
                        }
                        continue;
                    }
                    if (resolution.kind === 'healFromEvent') {
                        const healed = heal(
                            (Number(resolution.value) || 0) * (Number(resolution.healingReceived) || 0),
                            resolution,
                        );
                        result.healed += healed.healed;
                        continue;
                    }
                    if (resolution.kind === 'shieldPercentMaxHp') {
                        const current = state();
                        let ratio = Math.max(0, Number(resolution.value) || 0);
                        if (hasTier('guard', 2)) ratio *= 1.10;
                        result.shielded += shield(
                            (Number(current.playerMaxHp) || 0) * ratio,
                            resolution.duration,
                            resolution,
                        );
                        continue;
                    }
                    if (resolution.kind === 'buff') {
                        addBuff(resolution);
                        continue;
                    }
                    if (resolution.kind === 'debuff') {
                        if (typeof adapters.debuff === 'function') adapters.debuff(resolution);
                        continue;
                    }
                    if (resolution.kind === 'cleanse') {
                        const count = typeof adapters.cleanse === 'function'
                            ? adapters.cleanse(resolution.count || 1, resolution)
                            : 0;
                        result.cleansed += Math.max(0, Math.floor(Number(count) || 0));
                        continue;
                    }
                    if (resolution.kind === 'mark') {
                        const count = Math.max(1, Math.floor(Number(resolution.stacks) || 1));
                        for (let stack = 0; stack < count; stack++) {
                            if (resolution.mark === 'karma') {
                                runtime.marks.karma.push({ type: 'karma', turn: runtime.turn });
                            } else {
                                addElementMark(resolution);
                            }
                        }
                        continue;
                    }
                    if (resolution.kind === 'clearMarks') {
                        runtime.marks.elements = [];
                        continue;
                    }
                    if (resolution.kind === 'settleMarks') {
                        const settlementEffects = runtime.delayed.filter(effect => effect.mark === 'karma');
                        const markCount = Math.max(runtime.marks.karma.length, settlementEffects.length);
                        runtime.delayed = runtime.delayed.filter(effect => effect.mark !== 'karma');
                        runtime.marks.karma = [];
                        const eventBonus = rows.find(row => (
                            row.kind === 'buff' && row.stat === 'karma_settlement_damage'
                        ));
                        const settlementBonus = getBuffValue('karma_settlement_damage')
                            + (Number(eventBonus?.value) || 0)
                            + getBuffValue('karma_mark_damage');
                        let settledDamage = 0;
                        settlementEffects.forEach(effect => {
                            const current = state();
                            const sourceAtk = effect.damageSource === 'pet'
                                ? Number(current.petAtk) || 0
                                : Number(current.playerAtk) || 0;
                            const applied = applyDamage(
                                sourceAtk * (Number(effect.multiplier) || 0) * (1 + settlementBonus),
                                { ...effect, kind: 'damage', settlement: true },
                            );
                            result.damage += applied.damage;
                            settledDamage += applied.damage;
                            result.enemyDefeated = result.enemyDefeated || applied.enemyDefeated;
                        });
                        if (markCount > 0 && settledDamage > 0 && hasTier('karma', 4)) {
                            const healed = heal(settledDamage * 0.08, resolution);
                            result.healed += healed.healed;
                        }
                        continue;
                    }
                    if (resolution.kind === 'delayedDamage') {
                        runtime.delayed.push({
                            ...resolution,
                            remainingTurns: Math.max(1, Math.floor(Number(resolution.delay) || 1)),
                        });
                        continue;
                    }
                    if (resolution.kind === 'damageOverTime') {
                        runtime.dots.push({
                            ...resolution,
                            remainingTurns: Math.max(1, Math.floor(Number(resolution.duration) || 1)),
                        });
                        continue;
                    }
                    if (resolution.kind === 'healOverTimePercentMaxHp') {
                        runtime.healsOverTime.push({
                            ...resolution,
                            remainingTurns: Math.max(1, Math.floor(Number(resolution.duration) || 1)),
                        });
                        continue;
                    }
                    if (resolution.kind === 'delayedHealFromEvent') {
                        runtime.delayed.push({
                            ...resolution,
                            amount: Math.floor(
                                (Number(resolution.value) || 0)
                                * (Number(resolution.healingReceived) || 0),
                            ),
                            remainingTurns: Math.max(1, Math.floor(Number(resolution.delay) || 1)),
                        });
                        continue;
                    }
                    if (resolution.kind === 'durationModifier') {
                        if (resolution.target === 'element_marks') {
                            runtime.markDurationBonus = Math.max(
                                runtime.markDurationBonus,
                                Math.floor(Number(resolution.value) || 0),
                            );
                        }
                        continue;
                    }
                    if (resolution.kind === 'markSequence') {
                        runtime.markSequences.push(clone(resolution));
                        continue;
                    }
                    if (resolution.kind === 'rewardModifier') {
                        runtime.rewardModifiers.spiritStones = Math.max(
                            runtime.rewardModifiers.spiritStones,
                            Number(resolution.spiritStones) || 0,
                        );
                        runtime.rewardModifiers.experience = Math.max(
                            runtime.rewardModifiers.experience,
                            Number(resolution.experience) || 0,
                        );
                        continue;
                    }
                    if (resolution.kind === 'guaranteedBlock') {
                        runtime.flags.guaranteedBlock = {
                            remainingTurns: Math.max(1, Math.floor(Number(resolution.duration) || 1)),
                        };
                        continue;
                    }
                    if (resolution.kind === 'nextEnemyCriticalFails') {
                        runtime.flags.nextEnemyCriticalFails = true;
                        continue;
                    }
                    if (resolution.kind === 'surviveFatalDamage') {
                        const current = state();
                        const targetHp = Math.min(
                            Number(current.playerMaxHp) || 0,
                            Math.max(
                                Number(resolution.hp) || 1,
                                Math.floor(
                                    (Number(current.playerMaxHp) || 0)
                                    * (Number(resolution.healPercentMaxHp) || 0),
                                ),
                            ),
                        );
                        const healed = heal(Math.max(0, targetHp - (Number(current.playerHp) || 0)), resolution);
                        result.healed += healed.healed;
                        continue;
                    }
                    if (resolution.kind === 'resetLowestCooldown') {
                        const swordKeys = deck
                            .map(reference => resolveCardInstance(reference, collection))
                            .filter(card => getCardTemplate(card?.id)?.school === 'sword')
                            .map(card => card.uuid == null ? card.id : card.uuid);
                        const target = swordKeys
                            .filter(key => (Number(runtime.cooldowns[key]) || 0) > 0)
                            .sort((left, right) => runtime.cooldowns[left] - runtime.cooldowns[right])[0];
                        if (target) runtime.cooldowns[target] = 0;
                    }
                }
            } finally {
                runtime.resolving = false;
            }
            return result;
        };
        const event = (eventName, details) => {
            const current = state();
            const extra = details && typeof details === 'object' ? details : {};
            const activeCard = extra.activeCard || (
                eventName === 'playerAction'
                    ? getNextActiveCard(deck, collection, runtime.cooldowns)
                    : null
            );
            const context = {
                deck,
                collection,
                cooldowns: runtime.cooldowns,
                runtime,
                resonances: runtime.resonances,
                activeCard,
                hasPet: Boolean(input.hasPet),
                playerMaxHp: Number(current.playerMaxHp) || 0,
                playerHpPercent: Number(current.playerMaxHp) > 0
                    ? (Number(current.playerHp) || 0) / Number(current.playerMaxHp) * 100
                    : 0,
                enemyHpPercent: Number(current.enemyMaxHp) > 0
                    ? (Number(current.enemyHp) || 0) / Number(current.enemyMaxHp) * 100
                    : 0,
                ...extra,
            };
            const resolutions = applyCardEvent(eventName, context);
            resolutions.forEach(resolution => {
                if (resolution.kind === 'reflectDamage') resolution.damageTaken = extra.damageTaken;
                if (resolution.kind === 'delayedHealFromEvent') {
                    resolution.healingReceived = extra.healingReceived;
                }
            });
            const applied = consume(resolutions);
            if (applied.cleansed > 0 && eventName !== 'negativeStatusCleansed') {
                event('negativeStatusCleansed', {
                    eventId: `negativeStatusCleansed-${runtime.turn}-${extra.eventId || 'card'}`,
                    cleansed: applied.cleansed,
                });
            }
            return { resolutions, activeCard, ...applied };
        };
        const advanceTurn = turn => {
            const previousTurn = Math.max(0, Math.floor(Number(runtime.turn) || 0));
            const nextTurn = Math.max(previousTurn, Math.floor(Number(turn) || previousTurn + 1));
            const elapsed = Math.max(1, nextTurn - previousTurn);
            runtime.turn = nextTurn;
            Object.keys(runtime.cooldowns).forEach(key => {
                runtime.cooldowns[key] = Math.max(0, (Number(runtime.cooldowns[key]) || 0) - elapsed);
            });
            runtime.buffs = runtime.buffs.filter(buff => {
                if (buff.remainingTurns == null) return true;
                buff.remainingTurns -= elapsed;
                return buff.remainingTurns > 0;
            });
            if (runtime.flags.guaranteedBlock) {
                runtime.flags.guaranteedBlock.remainingTurns -= elapsed;
                if (runtime.flags.guaranteedBlock.remainingTurns <= 0) {
                    delete runtime.flags.guaranteedBlock;
                }
            }
            let consumedTrackedShield = Math.max(
                0,
                runtime.shields.reduce((total, entry) => total + (Number(entry.amount) || 0), 0)
                    - (Number(state().playerShield) || 0),
            );
            runtime.shields.forEach(entry => {
                if (consumedTrackedShield <= 0) return;
                const consumed = Math.min(consumedTrackedShield, Math.max(0, Number(entry.amount) || 0));
                entry.amount -= consumed;
                consumedTrackedShield -= consumed;
            });
            runtime.shields = runtime.shields.filter(entry => {
                entry.remainingTurns -= elapsed;
                if (entry.amount <= 0) return false;
                if (entry.remainingTurns > 0) return true;
                if (typeof adapters.removeShield === 'function') adapters.removeShield(entry.amount, entry);
                return false;
            });
            runtime.marks.elements = runtime.marks.elements.filter(mark => (
                mark.expiresAtTurn == null || mark.expiresAtTurn > nextTurn
            ));
            const due = [];
            runtime.delayed = runtime.delayed.filter(effect => {
                effect.remainingTurns -= elapsed;
                if (effect.remainingTurns > 0) return true;
                if (effect.kind === 'delayedDamage') due.push({ ...effect, kind: 'damage', hits: 1 });
                if (effect.kind === 'delayedHealFromEvent' && effect.amount > 0) {
                    heal(effect.amount, effect);
                }
                return false;
            });
            runtime.dots = runtime.dots.filter(effect => {
                due.push({ ...effect, kind: 'damage', hits: 1 });
                effect.remainingTurns -= elapsed;
                return effect.remainingTurns > 0;
            });
            runtime.healsOverTime = runtime.healsOverTime.filter(effect => {
                due.push({ ...effect, kind: 'healPercentMaxHp' });
                effect.remainingTurns -= elapsed;
                return effect.remainingTurns > 0;
            });
            const scheduled = consume(due);
            const periodic = scheduled.enemyDefeated
                ? { resolutions: [], damage: 0, healed: 0, shielded: 0, enemyDefeated: true }
                : event('turnEnd', { eventId: `turnEnd-${nextTurn}` });
            return {
                damage: scheduled.damage + (periodic.damage || 0),
                healed: scheduled.healed + (periodic.healed || 0),
                shielded: scheduled.shielded + (periodic.shielded || 0),
                enemyDefeated: scheduled.enemyDefeated || Boolean(periodic.enemyDefeated),
            };
        };
        const consumePlayerDamage = damage => {
            const normalizedDamage = Math.max(0, Math.floor(Number(damage) || 0));
            if (normalizedDamage <= 0) return 0;
            return Math.max(
                0,
                Math.floor(normalizedDamage * takeNextPlayerDamageMultiplier()),
            );
        };
        const consumeShieldDamage = damage => {
            let remaining = Math.max(0, Math.floor(Number(damage) || 0));
            let consumed = 0;
            runtime.shields.forEach(entry => {
                if (remaining <= 0) return;
                const amount = Math.min(remaining, Math.max(0, Number(entry.amount) || 0));
                entry.amount -= amount;
                remaining -= amount;
                consumed += amount;
            });
            runtime.shields = runtime.shields.filter(entry => entry.amount > 0);
            return consumed;
        };
        const modifyPetDamage = damage => {
            const multiplier = hasTier('beast', 2) ? 1.10 : 1;
            return Math.max(0, Math.floor((Number(damage) || 0) * multiplier));
        };
        const consumeGuaranteedBlock = rolledBlock => {
            if (!runtime.flags.guaranteedBlock) return Boolean(rolledBlock);
            delete runtime.flags.guaranteedBlock;
            return true;
        };
        const consumeEnemyCritical = rolledCritical => {
            if (!runtime.flags.nextEnemyCriticalFails) return Boolean(rolledCritical);
            delete runtime.flags.nextEnemyCriticalFails;
            return false;
        };
        const removeOnSuccessBuff = stat => {
            runtime.buffs = runtime.buffs.filter(buff => !(buff.stat === stat && buff.removeOnSuccess));
        };
        const rollProbability = (chance, rng) => {
            const random = typeof rng === 'function' ? rng : Math.random;
            const normalizedChance = Math.max(0, Math.min(1, Number(chance) || 0));
            if (normalizedChance <= 0) return false;
            if (normalizedChance >= 1) return true;
            if (random() < normalizedChance) return true;
            const retry = event('probabilityFailed', {
                eventId: `probabilityFailed-${runtime.turn}`,
            });
            if (!retry.resolutions.some(resolution => resolution.kind === 'retryProbability')) return false;
            return random() < normalizedChance;
        };
        const modifyRewards = rewards => {
            const value = rewards && typeof rewards === 'object' ? rewards : {};
            return {
                ...value,
                spiritStones: Math.floor(
                    (Number(value.spiritStones) || 0)
                    * (1 + runtime.rewardModifiers.spiritStones),
                ),
                experience: Math.floor(
                    (Number(value.experience) || 0)
                    * (1 + runtime.rewardModifiers.experience),
                ),
            };
        };
        const cleanup = () => {
            const trackedShield = runtime.shields.reduce(
                (total, entry) => total + Math.max(0, Number(entry.amount) || 0),
                0,
            );
            runtime.shields = [];
            if (trackedShield <= 0 || typeof adapters.removeShield !== 'function') return 0;
            return Math.max(
                0,
                Math.floor(Number(adapters.removeShield(trackedShield, { source: 'battleCleanup' })) || 0),
            );
        };
        return Object.freeze({
            runtime,
            event,
            consume,
            advanceTurn,
            getBuffValue,
            consumePlayerDamage,
            consumeShieldDamage,
            modifyPetDamage,
            consumeGuaranteedBlock,
            consumeEnemyCritical,
            removeOnSuccessBuff,
            rollProbability,
            modifyRewards,
            cleanup,
        });
    }

    function getPetCriticalChance(pet) {
        const stage = Math.max(0, Math.floor(Number(pet?.stage) || 0));
        return Object.freeze({ 1: 0.05, 2: 0.08, 3: 0.12, 4: 0.16 })[stage] || 0;
    }

    function getPetSkillEffect(skill) {
        if (!skill || typeof skill !== 'object') return {};
        const effect = skill.effect && typeof skill.effect === 'object' ? skill.effect : skill;
        return { ...effect };
    }

    function rollMonsterAffixChance(chance, rollChance, rng) {
        const normalizedChance = Math.max(0, Math.min(1, Number(chance) || 0));
        if (normalizedChance <= 0) return false;
        if (normalizedChance >= 1) return true;
        const random = typeof rng === 'function' ? rng : Math.random;
        if (typeof rollChance === 'function') {
            return Boolean(rollChance(normalizedChance, random));
        }
        return random() < normalizedChance;
    }

    function createBattleIntegration(options) {
        const consumer = options?.consumer;
        let finalizedTurn = null;
        let cleaned = false;
        const finalizeTurn = turn => {
            const normalizedTurn = Math.max(0, Math.floor(Number(turn) || 0));
            if (!consumer || normalizedTurn === finalizedTurn) return null;
            finalizedTurn = normalizedTurn;
            return consumer.advanceTurn(normalizedTurn);
        };
        const rollBattleChance = (chance, rng) => {
            if (consumer?.rollProbability) return consumer.rollProbability(chance, rng);
            const normalizedChance = Math.max(0, Math.min(1, Number(chance) || 0));
            if (normalizedChance <= 0) return false;
            if (normalizedChance >= 1) return true;
            const random = typeof rng === 'function' ? rng : Math.random;
            return random() < normalizedChance;
        };
        return Object.freeze({
            finalizeTurn,
            modifyPlayerDamage(damage) {
                return consumer?.consumePlayerDamage?.(damage) ?? Math.max(0, Math.floor(Number(damage) || 0));
            },
            modifyPetDamage(damage) {
                return consumer?.modifyPetDamage?.(damage) ?? Math.max(0, Math.floor(Number(damage) || 0));
            },
            rollBattleChance,
            completePetAction(input) {
                const value = input && typeof input === 'object' ? input : {};
                const normalizedTurn = Math.max(0, Math.floor(Number(value.turn) || 0));
                if (consumer?.runtime) consumer.runtime.turn = normalizedTurn;
                const eventDetails = value.eventDetails && typeof value.eventDetails === 'object'
                    ? value.eventDetails
                    : {};
                const eventResult = consumer?.event?.('petAction', eventDetails) || null;
                const petCritical = rollBattleChance(getPetCriticalChance(value.pet), value.rng);
                const criticalResult = petCritical
                    ? consumer?.event?.('petCritical', {
                        eventId: `petCritical-${normalizedTurn}`,
                    }) || null
                    : null;
                const shouldFinishKill = Boolean(value.enemyDefeated);
                const turnResult = shouldFinishKill ? finalizeTurn(normalizedTurn) : null;
                return Object.freeze({
                    eventResult,
                    criticalResult,
                    petCritical,
                    shouldFinishKill,
                    turnResult,
                });
            },
            cleanup() {
                if (cleaned) return 0;
                cleaned = true;
                return consumer?.cleanup?.() || 0;
            },
        });
    }

    root.CultivationCardSystem = Object.freeze({
        cardGrades: CARD_GRADES,
        getCompanionRarityLabel,
        getPetStageLabel,
        getCardRarityLabel,
        getCardRarityColor,
        getCardTemplate,
        getAllCardTemplates,
        getCardGradeWeights,
        rollCardGrade,
        createCardInstance,
        getCardShardAmount,
        getCardUpgradeCost,
        getNextCardGrade,
        migrateLegacyCardState,
        scaleCardEffect,
        normalizeDeck,
        validateDeck,
        getSchoolResonances,
        getNextActiveCard,
        applyCardEvent,
        createCombatState,
        normalizeCombatState,
        createBattleConsumer,
        getPetCriticalChance,
        getPetSkillEffect,
        rollMonsterAffixChance,
        createBattleIntegration,
    });
}(typeof window !== 'undefined' ? window : globalThis));
