(function (global) {
    'use strict';

    const activeDefinitions = [
        ['po-jun-jian-jue', '破軍劍訣', 3, '造成 150% + R*4% 攻擊傷害', (r) => ({ damagePercent: 150 + r * 4 })],
        ['kai-shan-zhan', '開山斬', 5, '造成 220% + R*6% 傷害，施放後速度條累積降低 20%', (r) => ({ damagePercent: 220 + r * 6, selfGaugeGainPenaltyPercent: 20 })],
        ['zhui-hun-ci', '追魂刺', 3, '造成 135% + R*3% 傷害，無視 12% + R*0.6% 防禦', (r) => ({ damagePercent: 135 + r * 3, armorPenPercent: 12 + r * 0.6 })],
        ['san-cai-lian-zhan', '三才連斬', 4, '攻擊三次，每次造成 48% + R*1.5% 傷害', (r) => ({ hits: 3, damagePerHitPercent: 48 + r * 1.5 })],
        ['zhu-xie-yi-ji', '誅邪一擊', 4, '造成 145% + R*3% 傷害，敵方生命低於 30% 時提高 50%', (r) => ({ damagePercent: 145 + r * 3, executeThresholdPercent: 30, executeBonusPercent: 50 })],
        ['xue-sha-zhan', '血煞斬', 4, '造成 125% + R*3% 傷害，恢復實際傷害的 10% + R*0.4%', (r) => ({ damagePercent: 125 + r * 3, lifestealPercent: 10 + r * 0.4 })],
        ['lie-yan-jian-qi', '烈焰劍氣', 4, '造成 120% + R*3% 傷害，附加兩次灼燒', (r) => ({ damagePercent: 120 + r * 3, burnTicks: 2 })],
        ['han-shuang-feng-mai', '寒霜封脈', 4, '造成 105% + R*2.5% 傷害，使敵方下一輪速度條增長降低 15%', (r) => ({ damagePercent: 105 + r * 2.5, enemyGaugeGainPenaltyPercent: 15, durationActions: 1 })],
        ['jing-lei-jue', '驚雷訣', 4, '造成 130% + R*3% 傷害，18% + R*0.6% 機率追加 60% 傷害', (r) => ({ damagePercent: 130 + r * 3, bonusChancePercent: 18 + r * 0.6, bonusDamagePercent: 60 })],
        ['qing-mu-chan-shen', '青木纏身', 5, '造成 100% + R*2% 傷害，降低敵方攻擊 8% + R*0.3%，持續兩次出手', (r) => ({ damagePercent: 100 + r * 2, attackReductionPercent: 8 + r * 0.3, durationActions: 2 })],
        ['hou-tu-zhen-ji', '厚土震擊', 4, '造成 115% + R*2.5% 傷害，獲得最大生命 6% 的護盾', (r) => ({ damagePercent: 115 + r * 2.5, shieldMaxHpPercent: 6 })],
        ['wu-xing-lun-zhuan', '五行輪轉', 4, '造成 140% + R*3.5% 的隨機五行傷害，受元素共鳴加成', (r) => ({ damagePercent: 140 + r * 3.5, wheelElement: '火冰雷木土擇一' })],
        ['hui-chun-shu', '回春術', 5, '生命低於 65% 時恢復最大生命 14% + R*0.5%', (r) => ({ hpThresholdPercent: 65, healMaxHpPercent: 14 + r * 0.5 })],
        ['jin-gang-hu-ti', '金剛護體', 5, '獲得最大生命 12% + R*0.5% 的護盾', (r) => ({ shieldMaxHpPercent: 12 + r * 0.5 })],
        ['qing-xin-jue', '清心訣', 5, '移除一個負面狀態並恢復最大生命 6% + R*0.25%', (r) => ({ debuffsRemoved: 1, healMaxHpPercent: 6 + r * 0.25 })],
        ['xuan-jia-fan-zhen', '玄甲反震', 6, '兩次受擊內減傷 15% + R*0.5%，反彈 20% 實際傷害', (r) => ({ incomingHits: 2, damageReductionPercent: 15 + r * 0.5, reflectPercent: 20 })],
        ['ji-feng-bu', '疾風步', 5, '速度條立即增加 22% + R*0.6%，下一次受擊提高閃避率', (r) => ({ gaugeGainPercent: 22 + r * 0.6, dodgeBuffHits: 1 })],
        ['ning-shen-jue', '凝神訣', 4, '下一次攻擊必定命中，暴擊率提高 12% + R*0.5%', (r) => ({ guaranteedHitActions: 1, critChancePercent: 12 + r * 0.5 })],
        ['po-jia-zhou', '破甲咒', 5, '敵方防禦降低 14% + R*0.5%，持續兩次敵方出手', (r) => ({ defenseReductionPercent: 14 + r * 0.5, durationActions: 2 })],
        ['zhen-hun-yin', '鎮魂印', 6, '造成 90% 傷害，20% + R*0.5% 機率削減敵方當前速度條 50%', (r) => ({ damagePercent: 90, gaugeCutChancePercent: 20 + r * 0.5, gaugeCutPercent: 50 })],
        ['qu-san-jue', '驅散訣', 4, '移除敵方一個增益；無增益時造成 125% + R*3% 傷害', (r) => ({ enemyBuffsRemoved: 1, fallbackDamagePercent: 125 + r * 3 })],
        ['ni-ming-jue', '逆命訣', 8, '生命低於 25% 時恢復最大生命 16% + R*0.4%，並獲得一次減傷', (r) => ({ hpThresholdPercent: 25, healMaxHpPercent: 16 + r * 0.4, damageReductionHits: 1 })],
        ['jie-shi-fan-ji', '借勢反擊', 5, '受傷後造成最近承傷的 120% + R*3%，受攻擊力倍率上限限制', (r) => ({ recentDamagePercent: 120 + r * 3, requiresRecentDamage: 1 })],
        ['tai-xu-gui-yi', '太虛歸一', 6, '造成 175% + R*4% 傷害；每個自身增益提高 8%，最多 24%', (r) => ({ damagePercent: 175 + r * 4, bonusPerBuffPercent: 8, maxBuffBonusPercent: 24 })]
    ];

    const passiveDefinitions = [
        ['jian-xin-tong-ming', '劍心通明', '攻擊提高 3% + R*0.35%', (r) => ({ attackPercent: 3 + r * 0.35 })],
        ['tie-gu', '鐵骨', '防禦提高 4% + R*0.4%', (r) => ({ defensePercent: 4 + r * 0.4 })],
        ['qiang-jian-ti-po', '強健體魄', '最大生命提高 5% + R*0.5%', (r) => ({ maxHpPercent: 5 + r * 0.5 })],
        ['ling-qiao-shen-fa', '靈巧身法', '速度提高 3 + floor(R/2)', (r) => ({ speed: 3 + Math.floor(r / 2) })],
        ['dong-cha-xian-ji', '洞察先機', '命中率提高 4% + R*0.35%', (r) => ({ hitChancePercent: 4 + r * 0.35 })],
        ['zhi-ming-zhi-jue', '致命直覺', '暴擊率提高 3% + R*0.3%', (r) => ({ critChancePercent: 3 + r * 0.3 })],
        ['hui-xin-zhi-li', '會心之力', '暴擊傷害提高 8% + R*0.7%', (r) => ({ critDamagePercent: 8 + r * 0.7 })],
        ['lian-huan-gong-shi', '連環攻勢', '連擊率提高 3% + R*0.3%', (r) => ({ comboChancePercent: 3 + r * 0.3 })],
        ['chuan-jia-jin', '穿甲勁', '無視防禦提高 3% + R*0.3%', (r) => ({ armorPenPercent: 3 + r * 0.3 })],
        ['hu-ti-gang-qi', '護體罡氣', '減傷提高 3% + R*0.25%', (r) => ({ damageReductionPercent: 3 + r * 0.25 })],
        ['yin-xue', '飲血', '吸血提高 2% + R*0.2%', (r) => ({ lifestealPercent: 2 + r * 0.2 })],
        ['sheng-sheng-bu-xi', '生生不息', '每次自身出手後恢復最大生命 1% + R*0.08%', (r) => ({ healMaxHpPerActionPercent: 1 + r * 0.08 })],
        ['xian-fa-zhi-ren', '先發制人', '戰鬥開始時速度條增加 12% + R*0.5%', (r) => ({ startingGaugePercent: 12 + r * 0.5 })],
        ['yu-zhan-yu-yong', '愈戰愈勇', '每次普通攻擊提高 2% 攻擊，最多 3 + floor(R/5) 層', (r) => ({ attackPerStackPercent: 2, maxStacks: 3 + Math.floor(r / 5) })],
        ['yi-shou-wei-gong', '以守為攻', '成功減傷後，下一次攻擊提高 10% + R*0.5%', (r) => ({ nextAttackBonusPercent: 10 + r * 0.5 })],
        ['jue-jing-fan-ji', '絕境反擊', '生命低於 30% 時攻擊提高 12% + R*0.6%', (r) => ({ hpThresholdPercent: 30, attackPercent: 12 + r * 0.6 })],
        ['bu-qu-yi-zhi', '不屈意志', '每場首次受到致命傷害時保留 1 點生命，並獲得一次小型護盾', () => ({ lethalSurvivalHp: 1, triggersPerBattle: 1, shieldHits: 1 })],
        ['cheng-sheng-zhui-ji', '乘勝追擊', '擊敗敵人後，下一場第一次攻擊提高 15% + R*0.7%', (r) => ({ nextBattleFirstAttackPercent: 15 + r * 0.7 })],
        ['ling-li-hui-xiang', '靈力回響', '主動技能施放後，8% + R*0.4% 機率使該技能冷卻減少一次出手', (r) => ({ cooldownReductionChancePercent: 8 + r * 0.4, cooldownActionsReduced: 1 })],
        ['fa-shu-zhuan-zhu', '法術專注', '主動技能傷害、治療與護盾提高 4% + R*0.35%', (r) => ({ activeEffectPercent: 4 + r * 0.35 })],
        ['jing-xin-tiao-xi', '靜心調息', '連續兩次普通攻擊後，所有主動技能冷卻減少一次出手', () => ({ normalAttacksRequired: 2, cooldownActionsReduced: 1 })],
        ['yuan-su-gong-ming', '元素共鳴', '元素傷害提高 6% + R*0.4%', (r) => ({ elementalDamagePercent: 6 + r * 0.4 })],
        ['qu-ji-bi-xiong', '趨吉避凶', '閃避率提高 3% + R*0.25%；成功閃避後速度條增加 10%', (r) => ({ dodgeChancePercent: 3 + r * 0.25, gaugeOnDodgePercent: 10 })],
        ['tian-ming-juan-gu', '天命眷顧', '每次出手有 5% + R*0.2% 機率使該次傷害、治療或護盾提高 30%', (r) => ({ procChancePercent: 5 + r * 0.2, effectBonusPercent: 30 })]
    ];

    const scaleById = new Map();
    const catalog = [];

    activeDefinitions.forEach(([id, name, cooldown, formula, scale]) => {
        catalog.push(Object.freeze({ id, name, type: 'active', cooldown, formula }));
        scaleById.set(id, scale);
    });
    passiveDefinitions.forEach(([id, name, formula, scale]) => {
        catalog.push(Object.freeze({ id, name, type: 'passive', cooldown: 0, formula }));
        scaleById.set(id, scale);
    });

    const catalogById = new Map(catalog.map((skill) => [skill.id, skill]));

    const valueLabels = {
        damagePercent: '攻擊傷害',
        selfGaugeGainPenaltyPercent: '自身速度條累積降低',
        armorPenPercent: '無視防禦',
        hits: '攻擊次數',
        damagePerHitPercent: '每次攻擊傷害',
        executeThresholdPercent: '斬殺生命門檻',
        executeBonusPercent: '斬殺傷害提高',
        lifestealPercent: '吸血',
        burnTicks: '灼燒次數',
        enemyGaugeGainPenaltyPercent: '敵方速度條增長降低',
        durationActions: '持續出手次數',
        bonusChancePercent: '追加傷害機率',
        bonusDamagePercent: '追加傷害',
        attackReductionPercent: '敵方攻擊降低',
        shieldMaxHpPercent: '最大生命護盾',
        elementEffectCount: '隨機元素效果',
        wheelElement: '傷害屬性',
        hpThresholdPercent: '生命觸發門檻',
        healMaxHpPercent: '恢復最大生命',
        debuffsRemoved: '移除負面狀態',
        incomingHits: '有效受擊次數',
        damageReductionPercent: '減傷',
        reflectPercent: '反彈實際傷害',
        gaugeGainPercent: '速度條增加',
        dodgeBuffHits: '閃避增益受擊次數',
        guaranteedHitActions: '必定命中次數',
        critChancePercent: '暴擊率',
        defenseReductionPercent: '敵方防禦降低',
        gaugeCutChancePercent: '削減速度條機率',
        gaugeCutPercent: '削減當前速度條',
        enemyBuffsRemoved: '移除敵方增益',
        fallbackDamagePercent: '無增益時攻擊傷害',
        damageReductionHits: '減傷次數',
        recentDamagePercent: '最近承傷轉為傷害',
        requiresRecentDamage: '需有最近承傷',
        bonusPerBuffPercent: '每個自身增益提高',
        maxBuffBonusPercent: '增益傷害上限',
        attackPercent: '攻擊提高',
        defensePercent: '防禦提高',
        maxHpPercent: '最大生命提高',
        speed: '速度提高',
        hitChancePercent: '命中率提高',
        critDamagePercent: '暴擊傷害提高',
        comboChancePercent: '連擊率提高',
        healMaxHpPerActionPercent: '每次出手恢復最大生命',
        startingGaugePercent: '開戰速度條增加',
        attackPerStackPercent: '每層攻擊提高',
        maxStacks: '最高層數',
        nextAttackBonusPercent: '下次攻擊提高',
        lethalSurvivalHp: '致命傷保留生命',
        triggersPerBattle: '每場觸發次數',
        shieldHits: '護盾次數',
        nextBattleFirstAttackPercent: '下場首次攻擊提高',
        cooldownReductionChancePercent: '冷卻縮減機率',
        cooldownActionsReduced: '冷卻減少出手次數',
        activeEffectPercent: '主動技能效果提高',
        normalAttacksRequired: '所需連續普通攻擊',
        elementalDamagePercent: '元素傷害提高',
        dodgeChancePercent: '閃避率提高',
        gaugeOnDodgePercent: '閃避後速度條增加',
        procChancePercent: '天命觸發機率',
        effectBonusPercent: '傷害治療護盾提高'
    };

    const constantPassiveKeys = new Set([
        'attackPercent', 'defensePercent', 'maxHpPercent', 'speed',
        'hitChancePercent', 'critChancePercent', 'critDamagePercent',
        'comboChancePercent', 'armorPenPercent', 'damageReductionPercent',
        'lifestealPercent', 'dodgeChancePercent'
    ]);

    // 常駐被動在角色屬性結算時會再乘上平衡倍率，說明要顯示實際生效的數字。
    let constantPassiveScale = 1;
    function setConstantPassiveScale(value) {
        const scale = Number(value);
        constantPassiveScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
    }

    function formatValues(values, scale = 1) {
        return Object.entries(values).map(([key, value]) => {
            const unit = key.endsWith('Percent') ? '%' : '';
            const shown = typeof value === 'number' ? Math.round(value * (constantPassiveKeys.has(key) ? scale : 1) * 100) / 100 : value;
            return `${valueLabels[key] || '效果值'} ${shown}${unit}`;
        }).join('；');
    }

    function getRank(level) {
        const numericLevel = Number(level);
        const safeLevel = Number.isFinite(numericLevel) ? numericLevel : 1;
        return Math.min(20, Math.max(1, Math.ceil(safeLevel / 5)));
    }

    function getScaledSkill(id, level, extraRanks = 0) {
        const definition = catalogById.get(id);
        if (!definition) return null;

        const rank = getRank(level) + (definition.type === 'active' ? Math.min(2, Math.max(0, Math.trunc(extraRanks) || 0)) : 0);
        const values = { ...scaleById.get(id)(rank) };
        return {
            ...definition,
            rank,
            values,
            description: `${definition.name}（${rank} 階）：${formatValues(values, definition.type === 'passive' && values.hpThresholdPercent === undefined ? constantPassiveScale : 1)}`
        };
    }

    function normalizeSelection(value) {
        if (!Array.isArray(value)) return [];
        const result = [];
        for (const id of value) {
            if (catalogById.has(id) && !result.includes(id)) result.push(id);
            if (result.length === 3) break;
        }
        return result;
    }

    function randomizeSelection(selection, locked, rng) {
        const source = Array.isArray(selection) ? selection : [];
        const locks = Array.isArray(locked) ? locked : [];
        const random = typeof rng === 'function' ? rng : Math.random;
        const result = new Array(3).fill(null);
        const used = new Set();

        for (let index = 0; index < 3; index += 1) {
            const id = source[index];
            if (locks[index] && catalogById.has(id) && !used.has(id)) {
                result[index] = id;
                used.add(id);
            }
        }

        const pool = catalog.map((skill) => skill.id).filter((id) => !used.has(id));
        for (let index = 0; index < 3; index += 1) {
            if (result[index]) continue;
            const raw = Number(random());
            const normalized = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.9999999999999999) : 0;
            const poolIndex = Math.floor(normalized * pool.length);
            const [id] = pool.splice(poolIndex, 1);
            result[index] = id;
            used.add(id);
        }

        return result;
    }

    const activePriority = {
        'ni-ming-jue': 0,
        'hui-chun-shu': 0,
        'qing-xin-jue': 1,
        'zhen-hun-yin': 2,
        'han-shuang-feng-mai': 2,
        'po-jia-zhou': 2,
        'qing-mu-chan-shen': 2,
        'jin-gang-hu-ti': 3,
        'xuan-jia-fan-zhen': 3,
        'ji-feng-bu': 3,
        'ning-shen-jue': 3,
        'qu-san-jue': 3
    };

    function createActiveCombatState(selection) {
        const selected = normalizeSelection(selection).filter((id) => catalogById.get(id).type === 'active');
        return { selected, cooldowns: Object.fromEntries(selected.map((id) => [id, 0])) };
    }

    function isActiveSkillEligible(id, context) {
        const player = context.player || {};
        const enemy = context.enemy || {};
        const hpPercent = (Number(player.hp) || 0) / Math.max(1, Number(player.maxHp) || 1) * 100;
        if (id === 'hui-chun-shu') return hpPercent < 65;
        if (id === 'ni-ming-jue') return hpPercent < 25;
        if (id === 'qing-xin-jue') return Boolean(player.debuffs?.length ||
            player.monsterSkillDebuffs?.some(d => d.remainingActions > 0) ||
            Object.values(player.monsterSkillDots || {}).some(d => d.remainingActions > 0) ||
            Object.keys(player.elementalEffects || {}).length);
        if (id === 'jie-shi-fan-ji') return (Number(player.lastDamageTaken) || 0) > 0;
        if (id === 'qu-san-jue') return true;
        return (Number(enemy.hp) || 0) > 0;
    }

    function chooseActiveSkill(state, context) {
        if (!state || !Array.isArray(state.selected)) return null;
        return state.selected
            .map((id, slot) => ({ skill: getScaledSkill(id, context.level, state.focusId === id ? state.focusRanks : 0), slot }))
            .filter(({ skill }) => skill && skill.type === 'active' && (Number(state.cooldowns[skill.id]) || 0) <= 0 && isActiveSkillEligible(skill.id, context))
            .sort((left, right) => (activePriority[left.skill.id] ?? 4) - (activePriority[right.skill.id] ?? 4) || left.slot - right.slot)[0]?.skill || null;
    }

    const wheelElements = ['fire', 'ice', 'thunder', 'wood', 'earth'];
    function rollWheelElement(rng = Math.random) {
        return wheelElements[Math.min(4, Math.floor(Math.max(0, rng()) * 5))];
    }

    function resolveActiveSkill(skill, context) {
        if (!skill || skill.type !== 'active') return null;
        const values = skill.values;
        const player = context.player || {};
        const enemy = context.enemy || {};
        const gauges = context.gauges || {};
        const rng = typeof context.rng === 'function' ? context.rng : Math.random;
        const attack = Math.max(1, Number(player.atk) || 1);
        const maxHp = Math.max(1, Number(player.maxHp) || 1);
        const effects = [];
        const damage = (percent, extra = {}) => {
            const armorPenPercent = (Number(player.armorPen) || 0) + (Number(extra.armorPenPercent) || 0);
            const rawDamage = Math.max(1, Math.floor(attack * percent / 100));
            const combatBalance = global.CombatBalance;
            if (!combatBalance || typeof combatBalance.calculateDamage !== 'function') {
                throw new Error('CombatBalance.calculateDamage is required for shared active skill damage');
            }
            const amount = combatBalance.calculateDamage(rawDamage, enemy.def, armorPenPercent, 0.9 + rng() * 0.2);
            effects.push({ type: 'damage', amount, ...extra });
        };
        const heal = (percent) => effects.push({ type: 'heal', amount: Math.max(1, Math.floor(maxHp * percent / 100)) });
        const shield = (percent) => effects.push({ type: 'shield', amount: Math.max(1, Math.floor(maxHp * percent / 100)) });

        switch (skill.id) {
            case 'po-jun-jian-jue': damage(values.damagePercent); break;
            case 'kai-shan-zhan': damage(values.damagePercent); effects.push({ type: 'playerGaugePenalty', percent: values.selfGaugeGainPenaltyPercent, actions: 1 }); break;
            case 'zhui-hun-ci': damage(values.damagePercent, { armorPenPercent: values.armorPenPercent }); break;
            case 'san-cai-lian-zhan': for (let hit = 0; hit < values.hits; hit += 1) damage(values.damagePerHitPercent, { hit: hit + 1 }); break;
            case 'zhu-xie-yi-ji': damage(values.damagePercent * ((Number(enemy.hp) || 0) / Math.max(1, Number(enemy.maxHp) || 1) < values.executeThresholdPercent / 100 ? 1 + values.executeBonusPercent / 100 : 1)); break;
            case 'xue-sha-zhan': damage(values.damagePercent, { healFromDamagePercent: values.lifestealPercent }); break;
            case 'lie-yan-jian-qi': damage(values.damagePercent); effects.push({ type: 'burn', ticks: values.burnTicks, amount: Math.max(1, Math.floor(attack * 0.18)) }); break;
            case 'han-shuang-feng-mai': damage(values.damagePercent); effects.push({ type: 'enemyGaugePenalty', percent: values.enemyGaugeGainPenaltyPercent, actions: values.durationActions }); break;
            case 'jing-lei-jue': damage(values.damagePercent); if (rng() * 100 < values.bonusChancePercent) damage(values.bonusDamagePercent, { bonus: true }); break;
            case 'qing-mu-chan-shen': damage(values.damagePercent); effects.push({ type: 'enemyAttackDown', percent: values.attackReductionPercent, actions: values.durationActions }); break;
            case 'hou-tu-zhen-ji': damage(values.damagePercent); shield(values.shieldMaxHpPercent); break;
            case 'wu-xing-lun-zhuan': {
                const element = wheelElements.includes(context.wheelElement) ? context.wheelElement : rollWheelElement(rng);
                damage(values.damagePercent, { element });
                break;
            }
            case 'hui-chun-shu': heal(values.healMaxHpPercent); break;
            case 'jin-gang-hu-ti': shield(values.shieldMaxHpPercent); break;
            case 'qing-xin-jue': effects.push({ type: 'cleanse', count: values.debuffsRemoved }); heal(values.healMaxHpPercent); break;
            case 'xuan-jia-fan-zhen': effects.push({ type: 'reactiveGuard', hits: values.incomingHits, reductionPercent: values.damageReductionPercent, reflectPercent: values.reflectPercent }); break;
            case 'ji-feng-bu': effects.push({ type: 'gaugeGain', percent: values.gaugeGainPercent, current: Number(gauges.player) || 0 }); effects.push({ type: 'dodgeBuff', hits: values.dodgeBuffHits, percent: 25 }); break;
            case 'ning-shen-jue': effects.push({ type: 'precisionBuff', actions: values.guaranteedHitActions, critChancePercent: values.critChancePercent }); break;
            case 'po-jia-zhou': effects.push({ type: 'enemyDefenseDown', percent: values.defenseReductionPercent, actions: values.durationActions }); break;
            case 'zhen-hun-yin': damage(values.damagePercent); if (rng() * 100 < values.gaugeCutChancePercent) effects.push({ type: 'enemyGaugeCut', percent: values.gaugeCutPercent }); break;
            case 'qu-san-jue':
                if (enemy.buffs?.length || enemy.monsterSkillBuffs?.length) effects.push({ type: 'dispelEnemy', count: values.enemyBuffsRemoved });
                else damage(values.fallbackDamagePercent);
                break;
            case 'ni-ming-jue': heal(values.healMaxHpPercent); effects.push({ type: 'damageReduction', hits: values.damageReductionHits, percent: 35 }); break;
            case 'jie-shi-fan-ji': effects.push({ type: 'damage', amount: Math.max(1, Math.min(Math.floor((Number(player.lastDamageTaken) || 0) * values.recentDamagePercent / 100), attack * 4)), counter: true }); break;
            case 'tai-xu-gui-yi': {
                const buffCount = Array.isArray(player.buffs) ? player.buffs.length : 0;
                const bonus = Math.min(values.maxBuffBonusPercent, buffCount * values.bonusPerBuffPercent);
                damage(values.damagePercent * (1 + bonus / 100));
                break;
            }
        }
        return { skillId: skill.id, skillName: skill.name, cooldown: skill.cooldown, effects, logText: `${skill.name} 施展` };
    }

    function markActiveSkillUsed(state, id) {
        const skill = catalogById.get(id);
        if (state && skill && skill.type === 'active') state.cooldowns[id] = skill.cooldown;
        return state;
    }

    function completePlayerAction(state) {
        if (!state || !state.cooldowns) return state;
        Object.keys(state.cooldowns).forEach((id) => { state.cooldowns[id] = Math.max(0, (Number(state.cooldowns[id]) || 0) - 1); });
        return state;
    }

    function beginPlayerAction(state, context) {
        completePlayerAction(state);
        return chooseActiveSkill(state, context);
    }

    function getGaugeSpeedMultiplier(runtime, side) {
        const key = side === 'enemy' ? 'enemyGaugePenalty' : 'playerGaugePenalty';
        const effect = runtime && runtime[key];
        if (!effect || (Number(effect.actions) || 0) <= 0) return 1;
        return Math.max(0.1, 1 - (Number(effect.percent) || 0) / 100);
    }

    function completeGaugeAction(runtime, side) {
        if (!runtime) return runtime;
        const key = side === 'enemy' ? 'enemyGaugePenalty' : 'playerGaugePenalty';
        const effect = runtime[key];
        if (effect) {
            effect.actions = Math.max(0, (Number(effect.actions) || 0) - 1);
            if (effect.actions === 0) delete runtime[key];
        }
        return runtime;
    }

    function consumePlayerAttackEffects(runtime) {
        const result = { guaranteedHit: false, critChancePercent: 0 };
        if (!runtime || !runtime.precisionBuff) return result;
        const effect = runtime.precisionBuff;
        result.guaranteedHit = true;
        result.critChancePercent = Number(effect.critChancePercent) || 0;
        effect.actions = Math.max(0, (Number(effect.actions) || 0) - 1);
        if (effect.actions === 0) delete runtime.precisionBuff;
        return result;
    }

    function resolvePlayerIncomingHit(runtime, rawDamage, rng) {
        const random = typeof rng === 'function' ? rng : Math.random;
        const incoming = Math.max(0, Math.floor(Number(rawDamage) || 0));
        if (!runtime) return { dodged: false, damage: incoming, reflectDamage: 0 };

        const dodge = runtime.dodgeBuff;
        if (dodge) {
            const dodged = random() * 100 < (Number(dodge.percent) || 0);
            dodge.hits = Math.max(0, (Number(dodge.hits) || 0) - 1);
            if (dodge.hits === 0) delete runtime.dodgeBuff;
            if (dodged) return { dodged: true, damage: 0, reflectDamage: 0 };
        }

        let reductionPercent = 0;
        let reflectPercent = 0;
        const reactive = runtime.reactiveGuard;
        if (reactive) {
            reductionPercent += Number(reactive.reductionPercent) || 0;
            reflectPercent = Number(reactive.reflectPercent) || 0;
            reactive.hits = Math.max(0, (Number(reactive.hits) || 0) - 1);
            if (reactive.hits === 0) delete runtime.reactiveGuard;
        }
        const reduction = runtime.damageReduction;
        if (reduction) {
            reductionPercent += Number(reduction.percent) || 0;
            reduction.hits = Math.max(0, (Number(reduction.hits) || 0) - 1);
            if (reduction.hits === 0) delete runtime.damageReduction;
        }
        const damage = Math.max(0, Math.floor(incoming * (100 - Math.min(60, reductionPercent)) / 100));
        return { dodged: false, damage, reflectDamage: Math.floor(damage * reflectPercent / 100) };
    }

    function applyEnemyTimedModifier(runtime, enemy, key, stat, percent, actions) {
        if (!runtime || !enemy) return;
        const existing = runtime[key];
        const baseValue = existing ? existing.baseValue : Math.max(0, Number(enemy[stat]) || 0);
        runtime[key] = { baseValue, stat, percent: Number(percent) || 0, actions: Math.max(1, Number(actions) || 1) };
        enemy[stat] = Math.max(stat === 'atk' ? 1 : 0, Math.floor(baseValue * (1 - runtime[key].percent / 100)));
    }

    function completeEnemyAction(runtime, enemy) {
        if (!runtime || !enemy) return runtime;
        ['enemyAttackDown', 'enemyDefenseDown'].forEach((key) => {
            const effect = runtime[key];
            if (!effect) return;
            effect.actions = Math.max(0, (Number(effect.actions) || 0) - 1);
            if (effect.actions === 0) {
                enemy[effect.stat] = effect.baseValue;
                delete runtime[key];
            }
        });
        return runtime;
    }

    function dispelEnemyBuffs(enemy, count) {
        const removed = enemy.buffs?.splice(0, count).length || 0;
        if (removed >= count || !enemy.monsterSkillBuffs?.length) return;
        for (const buff of enemy.monsterSkillBuffs.splice(0, count - removed)) buff.remainingActions = 0;
        if (!enemy.monsterSkillBuffs.length && Number.isFinite(enemy.monsterSkillBaseAtk)) {
            enemy.atk = enemy.monsterSkillBaseAtk;
            delete enemy.monsterSkillBaseAtk;
        }
    }

    function applyResolvedEffects(state, result) {
        const player = state.player || {};
        const enemy = state.enemy || {};
        const runtime = state.runtime || {};
        const atbState = state.atbState || {};
        let damage = 0;
        let healed = 0;
        let shielded = 0;
        const effects = result && Array.isArray(result.effects) ? result.effects : [];
        effects.forEach((effect) => {
            if (effect.type === 'damage') {
                damage += Math.max(1, Math.floor(Number(effect.amount) || 0));
                if (effect.healFromDamagePercent) {
                    const amount = Math.floor(effect.amount * effect.healFromDamagePercent / 100);
                    const before = Number(player.hp) || 0;
                    player.hp = Math.min(Number(player.maxHp) || before, before + amount);
                    healed += player.hp - before;
                }
            } else if (effect.type === 'heal') {
                const before = Number(player.hp) || 0;
                player.hp = Math.min(Number(player.maxHp) || before, before + (Number(effect.amount) || 0));
                healed += player.hp - before;
            } else if (effect.type === 'shield') {
                const amount = Math.max(0, Math.floor(Number(effect.amount) || 0));
                player.shield = (Number(player.shield) || 0) + amount;
                shielded += amount;
            } else if (effect.type === 'cleanse') {
                // Let completePlayerAction retire the live effects and release their stack counters.
                let left = effect.count || 1;
                if (Array.isArray(player.debuffs)) left -= player.debuffs.splice(0, left).length;
                for (const status of [...(player.monsterSkillDebuffs || []), ...Object.values(player.monsterSkillDots || {})]) {
                    if (!left) break;
                    if (status.remainingActions > 0) {
                        status.remainingActions = 0;
                        left--;
                    }
                }
                for (const key of Object.keys(player.elementalEffects || {}).slice(0, left)) delete player.elementalEffects[key];
            } else if (effect.type === 'dispelEnemy') {
                dispelEnemyBuffs(enemy, effect.count || 1);
            } else if (effect.type === 'burn') {
                if (!enemy.burns) enemy.burns = [];
                enemy.burns.push({ damage: effect.amount, duration: effect.ticks, equipmentElement: false });
            } else if (effect.type === 'enemyAttackDown') {
                applyEnemyTimedModifier(runtime, enemy, 'enemyAttackDown', 'atk', effect.percent, effect.actions);
            } else if (effect.type === 'enemyDefenseDown') {
                applyEnemyTimedModifier(runtime, enemy, 'enemyDefenseDown', 'def', effect.percent, effect.actions);
            } else if (effect.type === 'enemyGaugeCut') {
                atbState.enemy = Math.max(0, (Number(atbState.enemy) || 0) * (1 - effect.percent / 100));
            } else if (effect.type === 'gaugeGain') {
                atbState.player = Math.min(100, (Number(atbState.player) || 0) + effect.percent);
            } else {
                runtime[effect.type] = { ...effect };
            }
        });
        return { damage, healed, shielded, playerHp: Number(player.hp) || 0 };
    }

    function clearActiveCombat(player, callback) {
        if (player) {
            delete player.sharedActiveCombat;
            delete player.sharedSkillEffects;
            delete player.lastDamageTaken;
        }
        if (typeof callback === 'function') return callback();
        return undefined;
    }

    function getSelectedPassives(selection, level) {
        const ids = normalizeSelection(selection);
        const fourth = selection?.[3];
        if (catalogById.get(fourth)?.type === 'passive' && !ids.includes(fourth)) ids.push(fourth);
        return ids
            .map((id) => getScaledSkill(id, level))
            .filter((skill) => skill && skill.type === 'passive');
    }

    function getPassiveBonuses(selection, level) {
        const bonuses = {};
        getSelectedPassives(selection, level).forEach((skill) => {
            // 有生命門檻的被動（絕境反擊）只在條件成立時於出手前套用，不算常駐加成。
            if (skill.values.hpThresholdPercent !== undefined) return;
            Object.entries(skill.values).forEach(([key, value]) => {
                if (constantPassiveKeys.has(key)) bonuses[key] = (Number(bonuses[key]) || 0) + (Number(value) || 0);
            });
        });
        return bonuses;
    }

    function applyPassiveBonusesToStats(baseStats, selection, level) {
        const base = { ...(baseStats || {}) };
        const bonuses = getPassiveBonuses(selection, level);
        const oldMaxHp = Math.max(1, Number(base.maxHp) || 1);
        const hpRatio = Math.max(0, Number(base.hp) || 0) / oldMaxHp;
        const result = { ...base };
        result.atk = Math.floor((Number(base.atk) || 0) * (1 + (bonuses.attackPercent || 0) / 100));
        result.def = Math.floor((Number(base.def) || 0) * (1 + (bonuses.defensePercent || 0) / 100));
        result.maxHp = Math.round(oldMaxHp * (1 + (bonuses.maxHpPercent || 0) / 100));
        result.hp = Math.min(result.maxHp, Math.floor(result.maxHp * hpRatio));
        result.speed = (Number(base.speed) || 0) + (bonuses.speed || 0);
        result.accuracy = (Number(base.accuracy) || 0) + (bonuses.hitChancePercent || 0);
        result.crit = (Number(base.crit) || 0) + (bonuses.critChancePercent || 0);
        result.critDmg = (Number(base.critDmg) || 0) + (bonuses.critDamagePercent || 0);
        result.comboRate = (Number(base.comboRate) || 0) + (bonuses.comboChancePercent || 0);
        result.armorPen = (Number(base.armorPen) || 0) + (bonuses.armorPenPercent || 0);
        result.dmgRed = (Number(base.dmgRed) || 0) + (bonuses.damageReductionPercent || 0);
        result.lifeSteal = (Number(base.lifeSteal) || 0) + (bonuses.lifestealPercent || 0);
        result.dodge = (Number(base.dodge) || 0) + (bonuses.dodgeChancePercent || 0);
        return result;
    }

    function createPassiveCombatState(selection, level, carry) {
        const passives = getSelectedPassives(selection, level);
        return {
            level: getRank(level),
            selected: passives.map((skill) => skill.id),
            values: Object.fromEntries(passives.map((skill) => [skill.id, { ...skill.values }])),
            runtime: {},
            carry: { pursuitReady: Boolean(carry && carry.pursuitReady) },
            lastActiveState: null
        };
    }

    function reduceAllCooldowns(activeState, amount) {
        if (!activeState || !activeState.cooldowns) return;
        Object.keys(activeState.cooldowns).forEach((id) => {
            activeState.cooldowns[id] = Math.max(0, (Number(activeState.cooldowns[id]) || 0) - amount);
        });
    }

    function resolvePassiveEvent(state, event, context, rng) {
        const safeState = state || createPassiveCombatState([], 1);
        const values = safeState.values || {};
        const runtime = safeState.runtime || (safeState.runtime = {});
        const input = context || {};
        const player = input.player || {};
        const random = typeof rng === 'function' ? rng : Math.random;
        const has = (id) => Object.prototype.hasOwnProperty.call(values, id);
        const trigger = (id) => { if (typeof input.onTrigger === 'function') input.onTrigger(id); };
        const result = {
            attackMultiplier: 1,
            activeEffectMultiplier: 1,
            elementalDamageMultiplier: 1,
            damage: Math.max(0, Math.floor(Number(input.damage) || 0)),
            heal: 0,
            gaugeGainPercent: 0,
            shieldHits: 0,
            dodged: false,
            damageReduced: false
        };

        if (event === 'battleStart' && has('xian-fa-zhi-ren')) {
            result.gaugeGainPercent += values['xian-fa-zhi-ren'].startingGaugePercent;
            trigger('xian-fa-zhi-ren');
        }
        if (event === 'beforeAttack') {
            if (has('yu-zhan-yu-yong')) { result.attackMultiplier *= 1 + (runtime.braveryStacks || 0) * values['yu-zhan-yu-yong'].attackPerStackPercent / 100; if (runtime.braveryStacks > 0) trigger('yu-zhan-yu-yong'); }
            if (has('yi-shou-wei-gong') && runtime.guardCounterReady) {
                result.attackMultiplier *= 1 + values['yi-shou-wei-gong'].nextAttackBonusPercent / 100;
                runtime.guardCounterReady = false;
                trigger('yi-shou-wei-gong');
            }
            const hpPercent = (Number(player.hp) || 0) / Math.max(1, Number(player.maxHp) || 1) * 100;
            if (has('jue-jing-fan-ji') && hpPercent < values['jue-jing-fan-ji'].hpThresholdPercent) {
                result.attackMultiplier *= 1 + values['jue-jing-fan-ji'].attackPercent / 100;
                runtime.desperationStrikes = (runtime.desperationStrikes || 0) + 1;
                trigger('jue-jing-fan-ji');
            }
            if (has('cheng-sheng-zhui-ji') && safeState.carry.pursuitReady) {
                result.attackMultiplier *= 1 + values['cheng-sheng-zhui-ji'].nextBattleFirstAttackPercent / 100;
                safeState.carry.pursuitReady = false;
                runtime.pursuitUsed = true;
                trigger('cheng-sheng-zhui-ji');
            }
        }
        if (event === 'normalAttack') {
            if (has('yu-zhan-yu-yong')) {
                const max = values['yu-zhan-yu-yong'].maxStacks;
                runtime.braveryStacks = Math.min(max, (runtime.braveryStacks || 0) + 1);
            }
            if (has('jing-xin-tiao-xi')) {
                runtime.normalAttackChain = (runtime.normalAttackChain || 0) + 1;
                if (runtime.normalAttackChain >= values['jing-xin-tiao-xi'].normalAttacksRequired) {
                    reduceAllCooldowns(input.activeState, values['jing-xin-tiao-xi'].cooldownActionsReduced);
                    runtime.normalAttackChain = 0;
                    runtime.breathCount = (runtime.breathCount || 0) + 1;
                    trigger('jing-xin-tiao-xi');
                }
            }
        }
        if (event === 'beforeActiveSkill') {
            runtime.normalAttackChain = 0;
            if (has('fa-shu-zhuan-zhu')) {
                result.activeEffectMultiplier *= 1 + values['fa-shu-zhuan-zhu'].activeEffectPercent / 100;
                runtime.focusCount = (runtime.focusCount || 0) + 1;
                trigger('fa-shu-zhuan-zhu');
            }
            if (has('tian-ming-juan-gu') && random() * 100 < values['tian-ming-juan-gu'].procChancePercent) {
                result.activeEffectMultiplier *= 1 + values['tian-ming-juan-gu'].effectBonusPercent / 100;
                trigger('tian-ming-juan-gu');
            }
        }
        // 天命眷顧寫的是「每次出手」：普通攻擊命中時也擲一次。
        if (event === 'beforeNormalAttack' && has('tian-ming-juan-gu') && random() * 100 < values['tian-ming-juan-gu'].procChancePercent) {
            result.attackMultiplier *= 1 + values['tian-ming-juan-gu'].effectBonusPercent / 100;
            trigger('tian-ming-juan-gu');
        }
        if (event === 'activeSkill' && has('ling-li-hui-xiang')) {
            safeState.lastActiveState = input.activeState || null;
            if (random() * 100 < values['ling-li-hui-xiang'].cooldownReductionChancePercent && input.activeState && input.activeState.cooldowns) {
                const id = input.skillId;
                const previous = Number(input.activeState.cooldowns[id]) || 0;
                input.activeState.cooldowns[id] = Math.max(0, previous - values['ling-li-hui-xiang'].cooldownActionsReduced);
                if (input.activeState.cooldowns[id] < previous) runtime.echoCount = (runtime.echoCount || 0) + 1;
                trigger('ling-li-hui-xiang');
            }
        }
        if (event === 'afterAction') {
            if (has('sheng-sheng-bu-xi')) { result.heal = Math.max(1, Math.floor((Number(player.maxHp) || 0) * values['sheng-sheng-bu-xi'].healMaxHpPerActionPercent / 100)); if (Number(player.hp) < Number(player.maxHp)) trigger('sheng-sheng-bu-xi'); }
        }
        if (event === 'dodgeCheck' && has('qu-ji-bi-xiong') && random() * 100 < values['qu-ji-bi-xiong'].dodgeChancePercent) { result.dodged = true; trigger('qu-ji-bi-xiong'); }
        if (event === 'incomingHit') {
            if (input.allowDodge !== false && has('qu-ji-bi-xiong') && random() * 100 < values['qu-ji-bi-xiong'].dodgeChancePercent) {
                result.dodged = true;
                result.damage = 0;
                trigger('qu-ji-bi-xiong');
                return result;
            }
            if (has('hu-ti-gang-qi') && input.statReductionApplied && result.damage > 0) {
                // Live combat already included this passive in the capped damage reduction stat.
                trigger('hu-ti-gang-qi');
            } else if (has('hu-ti-gang-qi') && result.damage > 0) {
                result.damage = Math.max(0, Math.floor(result.damage * (1 - values['hu-ti-gang-qi'].damageReductionPercent / 100)));
                result.damageReduced = result.damage < Math.max(0, Math.floor(Number(input.damage) || 0));
                if (result.damageReduced) trigger('hu-ti-gang-qi');
            }
            if (input.damageReduced || result.damageReduced) runtime.guardCounterReady = true;
            if (has('bu-qu-yi-zhi') && !runtime.lethalSurvivalUsed && result.damage >= (Number(player.hp) || 0) && (Number(player.hp) || 0) > 0) {
                result.damage = Math.max(0, (Number(player.hp) || 0) - values['bu-qu-yi-zhi'].lethalSurvivalHp);
                result.shieldHits = values['bu-qu-yi-zhi'].shieldHits;
                runtime.lethalSurvivalUsed = true;
                trigger('bu-qu-yi-zhi');
            }
        }
        if (event === 'dodge' && has('qu-ji-bi-xiong')) {
            result.gaugeGainPercent = values['qu-ji-bi-xiong'].gaugeOnDodgePercent;
            runtime.fortuneDodges = (runtime.fortuneDodges || 0) + 1;
            trigger('qu-ji-bi-xiong');
        }
        if (event === 'elementalDamage' && has('yuan-su-gong-ming')) { result.elementalDamageMultiplier = 1 + values['yuan-su-gong-ming'].elementalDamagePercent / 100; trigger('yuan-su-gong-ming'); }
        if (event === 'kill' && has('cheng-sheng-zhui-ji')) safeState.carry.pursuitReady = true;
        return result;
    }

    function endPassiveCombat(state) {
        if (!state) return { pursuitReady: false };
        const carry = { pursuitReady: Boolean(state.carry && state.carry.pursuitReady) };
        state.runtime = {};
        state.lastActiveState = null;
        return carry;
    }

    function applyPassiveBattleStart(state, gauges, onTrigger) {
        if (!state || state.runtime.battleStartApplied) return gauges;
        const target = gauges || {};
        const result = resolvePassiveEvent(state, 'battleStart', { gauges: target, onTrigger });
        target.player = Math.min(100, (Number(target.player) || 0) + (result.gaugeGainPercent || 0));
        state.runtime.battleStartApplied = true;
        return target;
    }

    function applyPassiveBeforeAttack(state, player, onTrigger) {
        return resolvePassiveEvent(state, 'beforeAttack', { player: player || {}, onTrigger }).attackMultiplier || 1;
    }

    function applyPassiveIncomingHit(state, player, damage, options) {
        const config = options || {};
        if (state && state.runtime) state.runtime.dodgeRolls = (state.runtime.dodgeRolls || 0) + 1;
        const result = resolvePassiveEvent(state, 'incomingHit', {
            player: player || {}, damage, allowDodge: config.allowDodge !== false, onTrigger: config.onTrigger,
            statReductionApplied: config.statReductionApplied
        }, config.rng);
        if (result.dodged && config.gauges) {
            const dodge = resolvePassiveEvent(state, 'dodge', { onTrigger: config.onTrigger }, config.rng);
            config.gauges.player = Math.min(100, (Number(config.gauges.player) || 0) + (dodge.gaugeGainPercent || 0));
        }
        if (result.shieldHits > 0 && player) {
            player.shield = (Number(player.shield) || 0) + Math.max(1, Math.floor((Number(player.maxHp) || 1) * 0.1));
        }
        return result;
    }

    function rollPassiveDodge(state, gauges, totalChancePercent, rng, onTrigger) {
        const random = typeof rng === 'function' ? rng : Math.random;
        if (state && state.runtime) state.runtime.dodgeRolls = (state.runtime.dodgeRolls || 0) + 1;
        const dodged = random() * 100 < Math.max(0, Number(totalChancePercent) || 0);
        if (dodged) {
            const result = resolvePassiveEvent(state, 'dodge', { onTrigger }, random);
            if (gauges) gauges.player = Math.min(100, (Number(gauges.player) || 0) + (result.gaugeGainPercent || 0));
        }
        return dodged;
    }

    function completePassivePlayerAction(state, context) {
        const input = context || {};
        if (!input.usedActiveSkill) resolvePassiveEvent(state, 'normalAttack', { player: input.player || {}, activeState: input.activeState, onTrigger: input.onTrigger });
        const result = resolvePassiveEvent(state, 'afterAction', { player: input.player || {}, onTrigger: input.onTrigger });
        return { heal: result.heal || 0 };
    }

    function finishPassiveBattle(state, won) {
        if (won) resolvePassiveEvent(state, 'kill', {});
        return endPassiveCombat(state);
    }

    function applyPassiveElementalDamage(state, damage) {
        const result = resolvePassiveEvent(state, 'elementalDamage', { damage });
        return Math.max(0, Math.floor((Number(damage) || 0) * (result.elementalDamageMultiplier || 1)));
    }

    const classCombatDefinitions = {
        '護法真君': { mechanic: { id: 'guardian_aegis', name: '護體真訣', description: '每完成 4 次行動獲得護盾。' }, ultimate: { id: 'guardian_domain', name: '玄武鎮界', description: '獲得護盾，並降低接下來 2 次受擊傷害。' } },
        '狂戰真君': { mechanic: { id: 'berserker_blood', name: '浴血狂意', description: '氣血越低，造成的傷害越高。' }, ultimate: { id: 'berserker_cleave', name: '破天狂斬', description: '施展無法暴擊的強力單體斬擊。' } },
        '影殺真君': { mechanic: { id: 'assassin_step', name: '追影步', description: '每次行動首次暴擊可推進行動條。' }, ultimate: { id: 'assassin_execution', name: '無影絕殺', description: '連續攻擊 3 次，每段皆可暴擊。' } },
        '道法真君': { mechanic: { id: 'tao_balance', name: '道法自然', description: '攻擊、防禦與速度均衡提升。' }, ultimate: { id: 'tao_unity', name: '萬法歸一', description: '淨化自身並短暫強化攻防與速度。' } },
        '鐵壁真君': { mechanic: { id: 'bulwark_stillness', name: '不動如山', description: '每次完成行動後回復 2% 最大氣血。' }, ultimate: { id: 'bulwark_immortal', name: '金剛不滅', description: '回復氣血、淨化並降低後續受擊傷害。' } },
        '劍仙真君': { mechanic: { id: 'sword_chain', name: '劍意連環', description: '連續命中疊加劍意，失手時歸零。' }, ultimate: { id: 'sword_heaven', name: '一劍開天', description: '施展高倍率且穿透防禦的劍擊。' } },
        '鏈甲真君': { mechanic: { id: 'chain_guard', name: '鏈式防禦', description: '受擊時有機率將部分傷害化為護盾。' }, ultimate: { id: 'chain_array', name: '鎖天反陣', description: '降低接下來 3 次受擊並高機率反擊。' } },
        '靈智真君': { mechanic: { id: 'sage_deduction', name: '靈智推演', description: '施展主動技時縮短最長的其他冷卻。' }, ultimate: { id: 'sage_revelation', name: '頓悟天機', description: '重置主動技冷卻並強化下一次主動技。' } },
        '雲霄真君': { mechanic: { id: 'cloud_aegis', name: '雲霄護體', description: '開戰獲得護盾，破裂後可再生一次。' }, ultimate: { id: 'cloud_canopy', name: '九霄天幕', description: '張開護盾，破裂時反擊敵人。' } }
    };

    Object.values(classCombatDefinitions).forEach((entry) => {
        Object.freeze(entry.mechanic);
        Object.freeze(entry.ultimate);
        Object.freeze(entry);
    });
    Object.freeze(classCombatDefinitions);

    function createClassRuntime(className) {
        if (!classCombatDefinitions[className]) throw new Error(`未知職業：${className}`);
        return {
            className,
            ultimateGauge: 0,
            ultimateReady: false
        };
    }

    function finishClassAction(runtime, context) {
        if (!runtime) return runtime;
        const input = context || {};
        if (input.usedUltimate) {
            runtime.ultimateGauge = Math.min(runtime.ultimateLimit || 12, runtime.refund || 0);
            delete runtime.refund;
            runtime.ultimateReady = false;
            return runtime;
        }
        if (input.completed === false || input.controlled) return runtime;
        runtime.ultimateGauge = Math.min(runtime.ultimateLimit || 12, (Number(runtime.ultimateGauge) || 0) + 1);
        runtime.ultimateReady = runtime.ultimateGauge >= (runtime.ultimateLimit || 12);
        return runtime;
    }

    function getCoolingActiveCount(context) {
        const cooldowns = Array.isArray(context && context.sharedActiveCooldowns)
            ? context.sharedActiveCooldowns
            : [];
        return cooldowns.reduce((count, entry) => {
            const remaining = entry && typeof entry === 'object' ? entry.remaining : entry;
            return count + ((Number(remaining) || 0) > 0 ? 1 : 0);
        }, 0);
    }

    function canCastClassUltimate(runtime, context) {
        if (!runtime || !runtime.ultimateReady || runtime.ultimateGauge < (runtime.ultimateLimit || 12)) return false;
        if (runtime.className !== '靈智真君') return true;
        const input = context || {};
        const activeCount = Math.max(0, Number(input.equippedActiveSkillCount) || 0);
        return activeCount === 0 || (activeCount === 1 && runtime.singleActive && getCoolingActiveCount(input) === 1) || (activeCount >= 2 && getCoolingActiveCount(input) >= 2);
    }

    function resolveClassUltimate(runtime, context) {
        const input = context || {};
        if (!canCastClassUltimate(runtime, input)) return [];

        const atk = Math.max(0, Number(input.atk) || 0);
        const maxHp = Math.max(0, Number(input.maxHp) || 0);
        const hp = Math.min(maxHp, Math.max(0, Number(input.hp) || 0));
        const ultimateId = classCombatDefinitions[runtime.className].ultimate.id;
        let commands = [];

        if (ultimateId === 'guardian_domain') {
            commands = [
                { type: 'shield', amount: Math.floor(maxHp * 0.25), shieldSource: 'guardian_domain' },
                { type: 'incomingDamageReduction', percent: 20, hits: 2, source: 'guardian_domain' }
            ];
        } else if (ultimateId === 'berserker_cleave') {
            commands = [{ type: 'damage', amount: Math.floor(atk * 3.2), canCrit: false }];
        } else if (ultimateId === 'assassin_execution') {
            commands = [1, 2, 3].map((hit) => ({
                type: 'damage',
                amount: Math.floor(atk * 0.95),
                canCrit: true,
                armorPenPercent: 20,
                hit
            }));
        } else if (ultimateId === 'tao_unity') {
            commands = [
                { type: 'cleanse' },
                { type: 'selfStatBuff', atkPercent: 18, defPercent: 18, speedPercent: 18, actions: 3, source: 'tao_unity' }
            ];
        } else if (ultimateId === 'bulwark_immortal') {
            commands = [
                { type: 'heal', amount: Math.min(Math.floor(maxHp * 0.3), Math.max(0, maxHp - hp)) },
                { type: 'cleanse' },
                { type: 'incomingDamageReduction', percent: 15, hits: 3, source: 'bulwark_immortal' }
            ];
        } else if (ultimateId === 'sword_heaven') {
            commands = [{ type: 'damage', amount: Math.floor(atk * 3), armorPenPercent: 35 }];
        } else if (ultimateId === 'chain_array') {
            commands = [{
                type: 'counterStance',
                damageReductionPercent: 20,
                hits: 3,
                counterDamage: Math.floor(atk * 0.8),
                source: 'chain_array'
            }];
        } else if (ultimateId === 'sage_revelation') {
            if (Math.max(0, Number(input.equippedActiveSkillCount) || 0) === 0) {
                commands = [{
                    type: 'damage',
                    amount: Math.floor(atk * 2.5),
                    canCrit: true,
                    attackType: 'normal',
                    source: 'sage_revelation'
                }];
            } else {
                commands = [
                    { type: 'resetSharedActiveCooldowns' },
                    { type: 'nextActiveSkillMultiplier', percent: 25, source: 'sage_revelation' }
                ];
            }
        } else if (ultimateId === 'cloud_canopy') {
            commands = [{
                type: 'shield',
                amount: Math.floor(maxHp * 0.22),
                shieldSource: 'cloud_canopy',
                onBreak: {
                    type: 'damage',
                    amount: Math.floor(atk * 1.8),
                    canCrit: false,
                    shieldSource: 'cloud_canopy'
                }
            }];
        }

        if (commands.length === 0) return [];
        if (runtime.talents) global.ClassTalentCombat.ultimate(runtime, input, commands);
        runtime.ultimateGauge = 0;
        runtime.ultimateReady = false;
        return commands;
    }

    function clearClassRuntime(player) {
        if (player && Object.prototype.hasOwnProperty.call(player, 'classCombat')) delete player.classCombat;
        return player;
    }

    function selectLongestOtherCooldown(cooldowns, excludeSkillId) {
        if (!Array.isArray(cooldowns)) return null;
        return cooldowns.reduce((selected, entry) => {
            if (!entry || entry.skillId === excludeSkillId) return selected;
            const remaining = Math.max(0, Number(entry.remaining) || 0);
            if (remaining <= 0) return selected;
            if (!selected || remaining > selected.remaining) return { skillId: entry.skillId, remaining };
            return selected;
        }, null);
    }

    function resolveClassEvent(runtime, eventName, context, rng) {
        if (!runtime || !classCombatDefinitions[runtime.className]) return {};
        const input = context || {};
        const random = typeof rng === 'function' ? rng : Math.random;
        const mechanicId = classCombatDefinitions[runtime.className].mechanic.id;
        const maxHp = Math.max(0, Number(input.maxHp) || 0);
        const sourceShield = Math.max(0, Number(input.sourceShield) || 0);
        const t = runtime.talents || {};

        if (mechanicId === 'guardian_aegis' && eventName === 'afterAction') {
            if (input.completed === false || input.controlled) return {};
            runtime.guardianActionCount = (Number(runtime.guardianActionCount) || 0) + 1;
            if (runtime.guardianActionCount < (t.db ? 3 : 4)) return {};
            runtime.guardianActionCount = 0;
            const shieldCap = Math.floor(maxHp * (12 + (t.da || 0) + (t.dc || 0) * 3) / 100);
            const nominal = Math.floor(maxHp * (10 + (t.da || 0)) / 100 * (t.d5l ? 1.2 : 1));
            const shield = Math.min(nominal, Math.max(0, shieldCap - sourceShield));
            // A full shield still counts as the mechanic firing, so talents keyed to it are not lost.
            return shield > 0 ? { shield, shieldSource: 'guardian_aegis', shieldCap } : runtime.talents ? { mechanicTriggered: true, nominalShield: nominal } : {};
        }

        if (mechanicId === 'berserker_blood' && eventName === 'beforeDamage') {
            const hp = Math.max(0, Number(input.hp) || 0);
            const missingRatio = maxHp > 0 ? Math.min(0.75, Math.max(0, (maxHp - hp) / maxHp)) : 0;
            return { damageMultiplier: 1 + Math.max(missingRatio / 0.75, t.ab ? 1 / 3 : 0) * (15 + (t.aa || 0) * 2 + (t.ac || 0) * 4) / 100 };
        }

        if (mechanicId === 'assassin_step') {
            if (eventName === 'crit') {
                if (runtime.assassinGaugeGranted && (!t.sc || !input.multi || runtime.assassinGaugeGranted === 2)) return {};
                runtime.assassinGaugeGranted = runtime.assassinGaugeGranted ? 2 : true;
                return { gaugeGain: 8 + (t.aa || 0) + 3 * (t.ac || 0) };
            }
            if (eventName === 'afterAction') runtime.assassinGaugeGranted = false;
            return {};
        }

        if (mechanicId === 'tao_balance' && eventName === 'recalculate') {
            return { atkMultiplier: 1.04 + ((t.aa || 0) + (t.ac || 0)) / 100, defMultiplier: 1.04 + ((t.da || 0) + (t.dc || 0)) / 100, speedMultiplier: 1.04 + ((t.sa || 0) + (t.sc || 0)) / 100 };
        }

        if (mechanicId === 'bulwark_stillness' && eventName === 'afterAction') {
            if (input.completed === false || input.controlled) return {};
            const hp = Math.max(0, Number(input.hp) || 0);
            const amount = Math.floor(maxHp * (20 + (t.da || 0) * 4 + (t.dc || 0) * 2) / 1000 * (1 + (t.db && hp < maxHp * .4 ? 1 : 0) + (runtime.doubleRegen && !input.usedUltimate ? 1 : 0)));
            // The live healing hook converts overflow to shields for 餘息.
            const heal = t.sa || t.s5l ? amount : Math.min(amount, Math.max(0, maxHp - hp));
            return heal > 0 ? { heal } : {};
        }

        if (mechanicId === 'sword_chain') {
            if (runtime.talents) return global.ClassTalentCombat.sword(runtime, eventName, input, random);
            if (eventName === 'afterAction' && (input.controlled || input.completed === false)) {
                runtime.swordStacks = 0;
                return { swordStacks: 0 };
            }
            if (eventName === 'beforeDamage') {
                return { damageMultiplier: 1 + Math.min(4, Number(runtime.swordStacks) || 0) * 0.025 };
            }
            if (eventName === 'afterAttack') {
                if (input.controlled || input.hit === false) runtime.swordStacks = 0;
                else if (input.hit) runtime.swordStacks = Math.min(4, (Number(runtime.swordStacks) || 0) + 1);
                return { swordStacks: Number(runtime.swordStacks) || 0 };
            }
        }

        if (mechanicId === 'chain_guard' && eventName === 'incomingHit') {
            if (random() >= (20 + 3 * (t.da || 0) + (t.dc || 0)) / 100) return {};
            const shieldCap = Math.floor(maxHp * (t.dc ? .18 : .1));
            const shield = Math.min(
                Math.floor(Math.max(0, Number(input.damage) || 0) * (t.db ? .45 : .35)),
                Math.max(0, shieldCap - sourceShield)
            );
            return shield > 0 ? { shield, shieldSource: 'chain_guard', shieldCap } : runtime.talents ? { mechanicTriggered: true } : {};
        }

        if (mechanicId === 'sage_deduction') {
            if (eventName === 'afterAction') {
                if (input.completed === false || input.controlled) return {};
                if (runtime.sageJustTriggered) {
                    runtime.sageJustTriggered = false;
                    return {};
                }
                runtime.sageCooldownActions = Math.max(0, (Number(runtime.sageCooldownActions) || 0) - 1);
                return {};
            }
            if (eventName === 'activeSkillCast') {
                if ((Number(runtime.sageCooldownActions) || 0) > 0) return {};
                runtime.sageCooldownActions = t.sb ? 2 : 3;
                runtime.sageJustTriggered = true;
                const target = selectLongestOtherCooldown(input.cooldowns, input.skillId);
                const reduceSkillCooldown = {
                    strategy: 'longestOther',
                    amount: 1,
                    excludeSkillId: input.skillId
                };
                if (target) reduceSkillCooldown.targetSkillId = target.skillId;
                return {
                    reduceSkillCooldown
                };
            }
        }

        if (mechanicId === 'cloud_aegis') {
            if (eventName === 'battleStart') {
                if (runtime.cloudInitialShieldApplied) return {};
                runtime.cloudInitialShieldApplied = true;
                const shield = Math.floor(maxHp * (12 + (t.da || 0) * 4) / 100);
                return shield > 0 ? { shield, shieldSource: 'cloud_aegis', shieldCap: shield } : {};
            }
            if (eventName === 'shieldBroken' && input.shieldSource === 'cloud_aegis' && !runtime.cloudShieldRegenerated) {
                runtime.cloudShieldBroken = true;
                runtime.cloudRecoveryActions = 0;
                return {};
            }
            if (eventName === 'afterAction' && runtime.cloudShieldBroken && !runtime.cloudShieldRegenerated) {
                if (input.completed === false || input.controlled) return {};
                runtime.cloudRecoveryActions = (Number(runtime.cloudRecoveryActions) || 0) + 1;
                if (runtime.cloudRecoveryActions < (t.db ? 4 : 6)) return {};
                runtime.cloudRegens = (runtime.cloudRegens || 0) + 1;
                runtime.cloudShieldRegenerated = runtime.cloudRegens >= (t.dc ? 2 : 1);
                runtime.cloudShieldBroken = false;
                const shield = Math.floor(maxHp * (t.db ? .15 : .06));
                return shield > 0 ? { shield, shieldSource: 'cloud_aegis', shieldCap: shield } : {};
            }
        }

        return {};
    }

    global.ClassUltimateSystem = Object.freeze({
        catalog: classCombatDefinitions,
        createRuntime: createClassRuntime,
        finishAction: finishClassAction,
        canCastUltimate: canCastClassUltimate,
        resolveUltimate: resolveClassUltimate,
        selectLongestOtherCooldown,
        resolveClassEvent,
        clearRuntime: clearClassRuntime
    });

    global.SharedSkillSystem = Object.freeze({
        catalog: Object.freeze(catalog.slice()),
        getRank,
        getScaledSkill,
        normalizeSelection,
        randomizeSelection,
        randomize: randomizeSelection,
        createActiveCombatState,
        isActiveSkillEligible,
        chooseActiveSkill,
        rollWheelElement,
        resolveActiveSkill,
        markActiveSkillUsed,
        completePlayerAction,
        beginPlayerAction,
        getGaugeSpeedMultiplier,
        completeGaugeAction,
        consumePlayerAttackEffects,
        resolvePlayerIncomingHit,
        dispelEnemyBuffs,
        applyResolvedEffects,
        completeEnemyAction,
        getPassiveBonuses,
        setConstantPassiveScale,
        applyPassiveBonusesToStats,
        createPassiveCombatState,
        resolvePassiveEvent,
        endPassiveCombat,
        applyPassiveBattleStart,
        applyPassiveBeforeAttack,
        applyPassiveIncomingHit,
        rollPassiveDodge,
        completePassivePlayerAction,
        finishPassiveBattle,
        applyPassiveElementalDamage,
        clearActiveCombat
    });
})(window);
