(function () {
    'use strict';

    var STAT_LABELS = {
        atk: '攻擊',
        def: '防禦',
        hp: '生命',
        maxHp: '生命',
        speed: '速度',
        comboRate: '連擊率',
        crit: '暴擊',
        critDmg: '暴傷',
        dmgRed: '減傷',
        lifeSteal: '吸血',
        armorPen: '穿甲',
        bossDmg: '魔尊傷害',
        monsterDmg: '妖魔傷害',
        eliteDmg: '妖王傷害',
        dodge: '閃避',
        accuracy: '命中率',
        blockChance: '格擋率',
        blockReduction: '格擋減傷',
        luck: '幸運',
        goldBonus: '金幣',
        expBonus: '歷練',
        hpRegen: '回復',
        reflect: '反傷',
        ignoreDefense: '破防',
        postBattleHeal: '戰後回復',
        allStats: '全屬性'
    };

    var STAT_ICONS = {
        atk: '⚔',
        def: '盾',
        hp: '心',
        maxHp: '心',
        speed: '速',
        comboRate: '連',
        crit: '✦',
        critDmg: '✦',
        dmgRed: '護',
        lifeSteal: '血',
        armorPen: '破',
        bossDmg: '尊',
        monsterDmg: '妖',
        eliteDmg: '王',
        dodge: '影',
        accuracy: '準',
        blockChance: '擋',
        blockReduction: '護',
        luck: '♣',
        goldBonus: '金',
        expBonus: '修',
        hpRegen: '息',
        reflect: '返',
        ignoreDefense: '破',
        postBattleHeal: '癒',
        allStats: '全'
    };

    var RARITY_META = {
        common: { label: '凡品', color: '#b9b2a0', glow: 'rgba(185,178,160,0.28)' },
        uncommon: { label: '良品', color: '#72de5f', glow: 'rgba(114,222,95,0.38)' },
        fine: { label: '精品', color: '#51cfff', glow: 'rgba(81,207,255,0.4)' },
        rare: { label: '珍品', color: '#5c94ff', glow: 'rgba(92,148,255,0.42)' },
        epic: { label: '靈品', color: '#c05cff', glow: 'rgba(192,92,255,0.46)' },
        legendary: { label: '仙品', color: '#ffbf3f', glow: 'rgba(255,191,63,0.5)' },
        mythic: { label: '神品', color: '#ff535f', glow: 'rgba(255,83,95,0.52)' },
        eternal: { label: '聖品', color: '#ff62f3', glow: 'rgba(255,98,243,0.55)' },
        world: { label: '鎮界', color: '#D94B46', glow: 'rgba(217,75,70,0.5)' },
        primordial: { label: '太初', color: '#F1E4B5', glow: 'rgba(241,228,181,0.52)' },
        set: { label: '套裝', color: '#37ead1', glow: 'rgba(55,234,209,0.48)' }
    };

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function attr(value) {
        return esc(value).replace(/`/g, '&#96;');
    }

    function safeColor(value, fallback) {
        var color = String(value == null ? '' : value).trim();
        return /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)
            ? color
            : (fallback || '#b9b2a0');
    }

    function safeClassTokens(value) {
        return String(value == null ? '' : value).split(/\s+/).filter(function (token) {
            return /^[a-z0-9_-]+$/i.test(token);
        }).join(' ');
    }

    function rarityKey(value) {
        var key = String(value || '').trim().toLowerCase();
        var labelMap = {
            '凡品': 'common',
            '破舊': 'common',
            '良品': 'uncommon',
            '優質': 'uncommon',
            '精品': 'fine',
            '精良': 'fine',
            '珍品': 'rare',
            '稀有': 'rare',
            '靈品': 'epic',
            '史詩': 'epic',
            '仙品': 'legendary',
            '傳說': 'legendary',
            '神品': 'mythic',
            '神話': 'mythic',
            '聖品': 'eternal',
            '永恆': 'eternal',
            '套裝': 'set'
        };
        return labelMap[value] || key || 'common';
    }

    function rarityMeta(rarity, fallbackLabel, fallbackColor) {
        var key = rarityKey(rarity);
        var meta = Object.assign({}, RARITY_META[key] || RARITY_META.common);
        if (typeof RARITIES !== 'undefined' && Array.isArray(RARITIES)) {
            var rarityData = RARITIES.find(function (entry) { return entry.name === key; });
            if (rarityData && rarityData.label) meta.label = rarityData.label;
        }
        if (typeof getRarityLabel === 'function') {
            var label = getRarityLabel(key);
            if (label && label !== '未知' && !(typeof RARITIES !== 'undefined' && Array.isArray(RARITIES))) meta.label = label;
        }
        if (fallbackLabel) {
            var fallbackKey = rarityKey(fallbackLabel);
            meta.label = RARITY_META[fallbackKey] ? RARITY_META[fallbackKey].label : fallbackLabel;
        }
        if (typeof getRarityColor === 'function') {
            var color = getRarityColor(key);
            if (color) meta.color = color;
        }
        if (fallbackColor) meta.color = safeColor(fallbackColor, meta.color);
        meta.color = safeColor(meta.color, RARITY_META.common.color);
        meta.key = RARITY_META[key] ? key : 'common';
        return meta;
    }

    function equipmentRarityMeta(rarity, fallbackLabel, fallbackColor) {
        var key = rarityKey(rarity);
        var meta = rarityMeta(rarity, fallbackLabel, fallbackColor);
        if (window.EquipmentRaritySystem && typeof window.EquipmentRaritySystem.getGrade === 'function') {
            var grade = window.EquipmentRaritySystem.getGrade(key);
            if (grade && grade.id === key) {
                meta.label = grade.label;
                meta.color = safeColor(fallbackColor, grade.color);
                meta.key = grade.id;
            }
        }
        return meta;
    }

    function statLabel(stat) {
        if (typeof getStatName === 'function') {
            var name = getStatName(stat);
            if (name && name !== stat) return name;
        }
        return STAT_LABELS[stat] || stat;
    }

    function statIcon(stat) {
        return STAT_ICONS[stat] || '◆';
    }

    function valueText(value, opts) {
        opts = opts || {};
        var num = Number(value) || 0;
        if (opts.raw) return esc(value);
        if (opts.percent) {
            var out = Math.abs(num) < 1 ? num * 100 : num;
            return out.toFixed(Math.abs(out) < 10 ? 1 : 0).replace(/\.0$/, '') + '%';
        }
        if (Math.abs(num) < 1 && opts.autoPercent) {
            return (num * 100).toFixed(1).replace(/\.0$/, '') + '%';
        }
        return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '');
    }

    function statRow(stat, value, opts) {
        opts = opts || {};
        var delta = opts.delta;
        var deltaHtml = '';
        if (delta != null && Number(delta) !== 0) {
            var cls = Number(delta) > 0 ? 'is-plus' : 'is-minus';
            deltaHtml = '<span class="lux-card-delta ' + cls + '">' + (Number(delta) > 0 ? '+' : '') + valueText(delta, opts) + '</span>';
        }
        return {
            icon: opts.icon || statIcon(stat),
            label: opts.label || statLabel(stat),
            value: opts.display || valueText(value, opts),
            deltaHtml: deltaHtml
        };
    }

    function renderStats(stats) {
        if (!stats || !stats.length) return '';
        return '<div class="lux-card-stats">' + stats.slice(0, 4).map(function (row) {
            return '<div class="lux-card-stat">' +
                '<span class="lux-card-stat-icon">' + esc(row.icon || '◆') + '</span>' +
                '<span class="lux-card-stat-label">' + esc(row.label || '') + '</span>' +
                '<strong>' + esc(row.value || '0') + '</strong>' +
                (row.deltaHtml || '') +
                '</div>';
        }).join('') + '</div>';
    }

    function renderBadges(badges) {
        if (!badges || !badges.length) return '';
        return '<div class="lux-card-badges equipment-badge-row">' + badges.filter(Boolean).map(function (badge) {
            if (typeof badge === 'string') return '<span>' + esc(badge) + '</span>';
            return '<span class="' + attr(safeClassTokens(badge.className || '')) + '" style="' + attr(badge.style || '') + '">' + esc(badge.text || '') + '</span>';
        }).join('') + '</div>';
    }

    function renderActions(actions) {
        if (!actions || !actions.length) return '';
        return '<div class="lux-card-actions">' + actions.filter(Boolean).map(function (action) {
            if (typeof action === 'string') return action;
            var cls = 'lux-card-btn' + (action.variant ? ' is-' + action.variant : '');
            var disabled = action.disabled ? ' disabled aria-disabled="true"' : '';
            var onclick = action.onclick && !action.disabled ? ' onclick="' + attr(action.onclick) + '"' : '';
            return '<button class="' + cls + '"' + onclick + disabled + '>' + esc(action.label || '操作') + '</button>';
        }).join('') + '</div>';
    }

    function companionArtImage(folder, id) {
        if (!id) return '';
        return 'assets/' + folder + '/' + encodeURIComponent(String(id)) + '.webp';
    }

    var EQUIPMENT_SET_ART = {
        '初入仙途': 'initiate-path',
        '破曉劍客': 'dawn-swordmaster',
        '築基修士': 'foundation-cultivator',
        '生命汲取': 'life-drain',
        '金丹真人': 'golden-core-adept',
        '鐵壁守護': 'ironwall-guardian',
        '元嬰真君': 'nascent-true-lord',
        '虛空破滅': 'void-annihilation',
        '輪迴仙途': 'reincarnation-path'
    };

    var EQUIPMENT_REGION_ART = {
        '初入仙途': 'initiate-path',
        '築基洞府': 'foundation-cultivator',
        '金丹秘境': 'golden-core-adept',
        '元嬰深淵': 'nascent-true-lord'
    };

    var EQUIPMENT_SLOT_ART = {
        weapon: 'weapon',
        shield: 'shield',
        earring: 'earring',
        head: 'head',
        chest: 'chest',
        gloves: 'gloves',
        legs: 'legs',
        feet: 'feet',
        ring: 'ring',
        necklace: 'necklace',
        armor: 'chest',
        accessory: 'ring'
    };

    var EXPANDED_EQUIPMENT_ART_BY_NAME = {
        '青鋒短劍': 'assets/equipment/weapons/one-hand/qingfeng-shortsword.webp',
        '精鐵單刀': 'assets/equipment/weapons/one-hand/refined-iron-saber.webp',
        '玄木法劍': 'assets/equipment/weapons/one-hand/darkwood-spellsword.webp',
        '靈紋劍': 'assets/equipment/weapons/one-hand/spirit-pattern-sword.webp',
        '清風刀': 'assets/equipment/weapons/one-hand/clearwind-saber.webp',
        '聚靈法劍': 'assets/equipment/weapons/one-hand/spirit-gathering-spellsword.webp',
        '丹霞劍': 'assets/equipment/weapons/one-hand/crimson-glow-sword.webp',
        '赤金戰刀': 'assets/equipment/weapons/one-hand/red-gold-saber.webp',
        '金丹法劍': 'assets/equipment/weapons/one-hand/golden-core-spellsword.webp',
        '星隕劍': 'assets/equipment/weapons/one-hand/stardust-sword.webp',
        '虛空戰刀': 'assets/equipment/weapons/one-hand/void-saber.webp',
        '幻影法劍': 'assets/equipment/weapons/one-hand/phantom-spellsword.webp',

        '開山重劍': 'assets/equipment/weapons/two-hand/mountain-cleaving-greatsword.webp',
        '盤龍長槍': 'assets/equipment/weapons/two-hand/coiling-dragon-spear.webp',
        '鎮山戰錘': 'assets/equipment/weapons/two-hand/mountain-guard-warhammer.webp',
        '破岩重劍': 'assets/equipment/weapons/two-hand/rock-breaking-greatsword.webp',
        '靈蛇長槍': 'assets/equipment/weapons/two-hand/spirit-serpent-spear-v2.webp',
        '震地戰錘': 'assets/equipment/weapons/two-hand/earthshaker-warhammer.webp',
        '焚岳巨劍': 'assets/equipment/weapons/two-hand/burning-peak-greatsword.webp',
        '鎮魔長戟': 'assets/equipment/weapons/two-hand/demon-binding-halberd.webp',
        '裂地重錘': 'assets/equipment/weapons/two-hand/earth-rending-warhammer.webp',
        '裂空巨刃': 'assets/equipment/weapons/two-hand/rift-cleaver.webp',
        '星河戰戟': 'assets/equipment/weapons/two-hand/galaxy-halberd-v2.webp',
        '深淵魔錘': 'assets/equipment/weapons/two-hand/abyss-warhammer.webp',

        '木紋圓盾': 'assets/equipment/shields/woodgrain-round-shield-v2.webp',
        '精鐵方盾': 'assets/equipment/shields/refined-iron-kite-shield.webp',
        '青銅護心盾': 'assets/equipment/shields/bronze-heartguard-shield.webp',
        '聚靈法盾': 'assets/equipment/shields/spirit-gathering-shield.webp',
        '玄鐵塔盾': 'assets/equipment/shields/darkiron-tower-shield.webp',
        '清風護靈盾': 'assets/equipment/shields/clearwind-ward-shield.webp',
        '丹火玄盾': 'assets/equipment/shields/cinnabar-fire-shield.webp',
        '鎏金塔盾': 'assets/equipment/shields/gilded-tower-shield.webp',
        '鎮魔護法盾': 'assets/equipment/shields/demon-binding-aegis.webp',
        '星環靈盾': 'assets/equipment/shields/star-ring-shield.webp',
        '虛空壁壘': 'assets/equipment/shields/void-bulwark.webp',
        '深淵玄盾': 'assets/equipment/shields/abyss-aegis.webp',

        '青石耳墜': 'assets/equipment/earrings/bluestone-drop-earrings.webp',
        '風鈴耳環': 'assets/equipment/earrings/windchime-earrings.webp',
        '靈木耳飾': 'assets/equipment/earrings/spiritwood-earrings-v2.webp',
        '聚靈耳墜': 'assets/equipment/earrings/spirit-gathering-drop-earrings.webp',
        '清風玉璫': 'assets/equipment/earrings/clearwind-jade-earrings.webp',
        '玄鐵耳扣': 'assets/equipment/earrings/darkiron-ear-cuffs.webp',
        '丹霞耳墜': 'assets/equipment/earrings/crimson-glow-drop-earrings.webp',
        '鎏金玉璫': 'assets/equipment/earrings/gilded-jade-earrings.webp',
        '鎮魂耳飾': 'assets/equipment/earrings/soulbinding-earrings.webp',
        '星砂耳墜': 'assets/equipment/earrings/stardust-drop-earrings.webp',
        '虛空玉璫': 'assets/equipment/earrings/void-jade-earrings.webp',
        '深淵魂墜': 'assets/equipment/earrings/abyss-soul-pendant.webp'
    };

    var EXPANDED_EQUIPMENT_CATEGORY_FALLBACK_ART = {
        shield: 'assets/equipment/shields/woodgrain-round-shield-v2.webp',
        earring: 'assets/equipment/earrings/bluestone-drop-earrings.webp'
    };

    var CARD_SERIES_ART = {
        blade: 'blade',
        warrior: 'warrior',
        shield: 'shield',
        vitality: 'vitality',
        precision: 'precision',
        counter: 'counter',
        thunder: 'thunder'
    };

    var CULTIVATION_CARD_META = {
        sword: { label: '劍訣', icon: '劍', art: 'blade' },
        guard: { label: '護體', icon: '盾', art: 'shield' },
        alchemy: { label: '丹道', icon: '丹', art: 'vitality' },
        beast: { label: '御獸', icon: '獸', art: 'warrior' },
        element: { label: '五行', icon: '行', art: 'thunder' },
        karma: { label: '因果', icon: '因', art: 'counter' }
    };

    var CULTIVATION_BEHAVIOR_LABELS = {
        active: '主動',
        trigger: '觸發',
        passive: '被動'
    };

    var ITEM_ART_BY_SLUG = {
        'spirit-stone': 'spirit-stone',
        'equipment-fragment': 'equipment-fragment',
        'enhance-stone': 'enhance-stone',
        'reforge-stone': 'reforge-stone',
        'card-shard': 'card-shard',
        'companion-shard': 'companion-shard',
        'pet-shard': 'pet-shard',
        'elixir-herb': 'elixir-herb',
        'monster-core': 'monster-core',
        'rare-metal': 'rare-metal',
        'spirit-root-pill': 'spirit-root-pill',
        'eternal-source': 'eternal-source',
        'easy-skill-reset-scroll': 'easy-skill-reset-scroll',
        'blessed-skill-reset-scroll': 'blessed-skill-reset-scroll'
    };

    var PET_ART_BY_ID = {
        drake_hatchling: 'drake_hatchling',
        wyvern: 'wyvern',
        elder_dragon: 'elder_dragon',
        dragon_god: 'dragon_god',
        scout_drone: 'scout_drone',
        assault_mech: 'assault_mech',
        fortress_golem: 'fortress_golem',
        genesis_core: 'genesis_core',
        void_gazer: 'void_gazer',
        shadow_stalker: 'shadow_stalker',
        abyss_lord: 'abyss_lord',
        chaos_singularity: 'chaos_singularity'
    };

    var PET_FAMILY_STAGE_ART = {
        'dragon-1': 'drake_hatchling',
        'dragon-2': 'wyvern',
        'dragon-3': 'elder_dragon',
        'dragon-4': 'dragon_god',
        'mecha-1': 'scout_drone',
        'mecha-2': 'assault_mech',
        'mecha-3': 'fortress_golem',
        'mecha-4': 'genesis_core',
        'void-1': 'void_gazer',
        'void-2': 'shadow_stalker',
        'void-3': 'abyss_lord',
        'void-4': 'chaos_singularity'
    };

    function currentEquipmentRegionName() {
        if (typeof gameState === 'undefined' || typeof REGIONS === 'undefined') return '';
        var region = REGIONS[gameState.region || 0];
        return region && region.name ? region.name : '';
    }

    function ownStringMapValue(map, key) {
        if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(map, key)) return '';
        var value = map[key];
        return typeof value === 'string' ? value : '';
    }

    function equipmentArtImage(item) {
        if (!item || typeof item !== 'object') return '';
        var appearance = window.PixelRegalia?.look(item);
        if (appearance) return appearance.path;
        var set = window.PixelRegalia?.setName(item) || item.setName;
        var setArt = ownStringMapValue(EQUIPMENT_SET_ART, set);
        if (setArt && item.type === 'earring') return 'assets/equipment/set-regalia/' + setArt + '/earring.webp';
        var itemSpecificArt = ownStringMapValue(EXPANDED_EQUIPMENT_ART_BY_NAME, item.baseName)
            || ownStringMapValue(EXPANDED_EQUIPMENT_ART_BY_NAME, item.name);
        if (itemSpecificArt && !set) return itemSpecificArt;
        if (!set) {
            var icons = window.PixelEquipmentArt?.icons;
            var index = icons?.[item.type + ':' + (item.baseName || item.name)];
            if (Number.isInteger(index)) return 'assets/equipment/wardrobe/loot-' + index + '.webp';
        }
        if (['toString', 'constructor', '__proto__'].includes(item.baseName || item.name)) return '';
        var categoryFallbackArt = ownStringMapValue(EXPANDED_EQUIPMENT_CATEGORY_FALLBACK_ART, item.type);
        if (categoryFallbackArt) return categoryFallbackArt;
        var slot = ownStringMapValue(EQUIPMENT_SLOT_ART, item.type);
        if (!slot) return '';
        var artSet = setArt
            || ownStringMapValue(EQUIPMENT_REGION_ART, item.region)
            || ownStringMapValue(EQUIPMENT_REGION_ART, currentEquipmentRegionName());
        if (!artSet) artSet = 'initiate-path';
        return 'assets/equipment/' + artSet + '-' + slot + '.webp';
    }

    function cardArtImage(card, cardData) {
        var series = cardData && cardData.series || card && card.series || '';
        var art = CARD_SERIES_ART[series] || '';
        return art ? 'assets/cards/' + art + '.webp' : '';
    }

    function cultivationCardArtImage(cardData) {
        var cardId = cardData && typeof cardData.id === 'string' ? cardData.id : '';
        if (/^(sword|guard|alchemy|beast|element|karma)_[a-z0-9_]+$/.test(cardId)) {
            return 'assets/cards/' + cardId + '.webp';
        }
        var meta = CULTIVATION_CARD_META[cardData && cardData.school];
        return meta && meta.art ? 'assets/cards/' + meta.art + '.webp' : '';
    }

    function cultivationSchoolLabel(school) {
        return CULTIVATION_CARD_META[school] ? CULTIVATION_CARD_META[school].label : String(school || '未分類');
    }

    function cultivationBehaviorLabel(behavior) {
        return CULTIVATION_BEHAVIOR_LABELS[behavior] || String(behavior || '未知');
    }

    function cultivationTimingText(cardData) {
        if (!cardData) return '效果未知';
        if (cardData.behavior === 'active') return '冷卻 ' + (Number(cardData.cooldown) || 0) + ' 回合';
        if (cardData.behavior === 'passive') return '裝備後常駐';
        var limit = cardData.triggerLimit;
        if (limit && limit.type === 'turns') return '每 ' + (Number(limit.value) || 1) + ' 回合至多一次';
        if (limit && limit.type === 'battle') return '每場至多 ' + (Number(limit.value) || 1) + ' 次';
        return '條件成立時觸發';
    }

    function numberText(value) {
        var number = Number(value);
        if (!Number.isFinite(number)) return String(value);
        return Number.isInteger(number) ? String(number) : number.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    }

    function collectScaledNumberPairs(base, scaled, pairs) {
        if (!base || !scaled || typeof base !== 'object' || typeof scaled !== 'object') return;
        Object.keys(base).forEach(function (key) {
            var before = base[key];
            var after = scaled[key];
            if (typeof before === 'number' && typeof after === 'number' && before !== after) {
                pairs.push([before, after]);
                return;
            }
            if (before && after && typeof before === 'object' && typeof after === 'object') {
                collectScaledNumberPairs(before, after, pairs);
            }
        });
    }

    function cultivationEffectText(card, cardData) {
        if (!cardData) return '';
        var description = String(cardData.description || '');
        var api = window.CultivationCardSystem;
        var scaled = api && typeof api.scaleCardEffect === 'function'
            ? api.scaleCardEffect(cardData.id, card && card.rarity || 'Common')
            : null;
        if (!scaled || !scaled.effect) return description;
        var pairs = [];
        collectScaledNumberPairs(cardData.effect, scaled.effect, pairs);
        pairs.forEach(function (pair) {
            var before = numberText(pair[0]);
            var after = numberText(pair[1]);
            var pattern = new RegExp('(^|[^\\d.])' + before.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[^\\d.]|$)');
            description = description.replace(pattern, function (match, prefix) {
                return prefix + after;
            });
        });
        return description;
    }

    function cultivationAffixText(affix) {
        if (!affix) return '';
        if (affix.stat) {
            var suffix = affix.type === 'percent' || Math.abs(Number(affix.value) || 0) <= 100 ? '%' : '';
            return (affix.name || '詞綴') + '：' + statLabel(affix.stat) + ' +' + numberText(affix.value) + suffix;
        }
        if (Array.isArray(affix.stats)) {
            return (affix.name || '詞綴') + '：' + affix.stats.map(function (entry) {
                return statLabel(entry.stat) + ' ' + (Number(entry.value) >= 0 ? '+' : '') + numberText(entry.value) + '%';
            }).join('、');
        }
        return affix.name || '特殊詞綴';
    }

    function itemArtSlug(item) {
        if (!item) return 'elixir-herb';
        var subtype = String(item.subtype || item.subType || '').toLowerCase();
        if (subtype === 'skill_reset_easy') return 'easy-skill-reset-scroll';
        if (subtype === 'skill_reset_blessed') return 'blessed-skill-reset-scroll';
        var text = [
            item.id,
            item.type,
            item.subtype,
            item.subType,
            item.name,
            item.description,
            item.desc
        ].filter(Boolean).join(' ').toLowerCase();

        if (/eternal|source|永恆之源|永恒之源|覺醒|觉醒/.test(text)) return 'eternal-source';
        if (/spirit.?root|靈根|灵根/.test(text)) return 'spirit-root-pill';
        if (/rare.?metal|rare_metal|iron|金屬|金属|玄鐵|玄铁|鐵|铁/.test(text)) return 'rare-metal';
        if (/monster.?core|monster_core|妖核|魔核|內丹|内丹/.test(text)) return 'monster-core';
        if (/enhance|enhancement|強化石|强化石|強化|强化/.test(text)) return 'enhance-stone';
        if (/reforge|重鑄|重铸/.test(text)) return 'reforge-stone';
        if (/card.*shard|shard.*card|卡牌.*碎片|碎片.*卡牌/.test(text)) return 'card-shard';
        if (/companion.*shard|shard.*companion|隨從.*碎片|随从.*碎片|生肖.*碎片/.test(text)) return 'companion-shard';
        if (/pet.*shard|shard.*pet|dragon|mecha|void|evolution|靈獸.*碎片|灵兽.*碎片|龍族|龙族|機關族|机关族|虛空族|虚空族|進化石|进化石/.test(text)) return 'pet-shard';
        if (/fragment|shard|碎片/.test(text)) return 'equipment-fragment';
        if (/gold|coin|spirit.?stone|spirit_stone|靈石|灵石|金幣|金币/.test(text)) return 'spirit-stone';
        if (/herb|rare_herb|pill|potion|elixir|丹|藥|药|草|卷|符|starter_pack|chest|寶箱|宝箱/.test(text)) return 'elixir-herb';
        return 'elixir-herb';
    }

    // Shop types become inventory subtypes. Resolve them before description keywords.
    var CONSUMABLE_ART_BY_NAME = {
        '小回血丹':'hp-small', '中回血丹':'hp-medium', '大回血丹':'hp-large', '極品回血丹':'hp-perfect', '完全回血丹':'hp-perfect',
        '小回氣丹':'ap-small', '中回氣丹':'ap-medium', '大回氣丹':'ap-large',
        '戰鬥補給包':'supply-battle', '完全補給包':'supply-full'
    };
    var CONSUMABLE_ART_BY_TYPE = {
        hp_percent:'hp-small', hp:'hp-small', ap_fixed:'ap-small', ap:'ap-pill', both_percent:'supply-battle',
        hp_regen:'hp-regen', both_regen:'vitality', smoke_bomb:'smoke-bomb', power_potion:'power-potion',
        scout_scroll:'scout-scroll', exp_potion:'exp-potion', luck_potion:'luck-potion', berserk_potion:'berserk-potion',
        bag_expand:'bag-expand', ap_potion:'ap-pill', reset_daily:'reset-daily', hp_crystal:'hp-crystal',
        guardian_charm:'guardian-charm', protection:'guardian-charm', blessing_potion:'blessing-pill'
    };
    function itemArtImage(itemOrSlug) {
        if (itemOrSlug && typeof itemOrSlug === 'object') {
            var kind = itemOrSlug.subtype || itemOrSlug.subType || itemOrSlug.type;
            if (Object.prototype.hasOwnProperty.call(CONSUMABLE_ART_BY_TYPE, kind)) {
                var consumable = Object.prototype.hasOwnProperty.call(CONSUMABLE_ART_BY_NAME, itemOrSlug.name)
                    ? CONSUMABLE_ART_BY_NAME[itemOrSlug.name] : CONSUMABLE_ART_BY_TYPE[kind];
                return 'assets/items/consumables/' + consumable + '.png';
            }
        }
        var slug = typeof itemOrSlug === 'string' ? itemOrSlug : itemArtSlug(itemOrSlug);
        var art = ITEM_ART_BY_SLUG[slug] || ITEM_ART_BY_SLUG['elixir-herb'];
        return 'assets/items/' + art + '.webp';
    }

    function petArtImage(pet) {
        if (!pet) return '';
        var id = pet.baseId || pet.id || pet.petId || '';
        var familyStage = (pet.family || '') + '-' + (pet.stage || '');
        var art = PET_ART_BY_ID[id] || PET_FAMILY_STAGE_ART[familyStage] || '';
        return art ? 'assets/pets/' + art + '.webp' : '';
    }

    function renderCard(options) {
        options = options || {};
        var meta = options.kind === 'equipment'
            ? equipmentRarityMeta(options.rarity, options.rarityLabel, options.color)
            : rarityMeta(options.rarity, options.rarityLabel, options.color);
        var classes = ['lux-item-card', safeClassTokens(options.extraClass), 'rarity-' + meta.key, options.kind ? 'lux-kind-' + safeClassTokens(options.kind) : '', options.equipped ? 'is-equipped' : '', options.compact ? 'is-compact' : ''].filter(Boolean).join(' ');
        var attrs = options.attrs || '';
        var art = options.image
            ? '<img src="' + attr(options.image) + '" alt="' + attr(options.name || '') + '">'
            : '<div class="lux-art-glyph">' + esc(options.icon || '◇') + '</div>';
        return '<div class="' + classes + '" style="--lux-color:' + attr(meta.color) + ';--lux-glow:' + attr(meta.glow) + ';" ' + attrs + '>' +
            (options.equipped ? '<div class="lux-equipped-mark">已裝備</div>' : '') +
            '<div class="lux-card-main">' +
                '<div class="lux-card-art">' +
                    '<div class="lux-art-swirl"></div>' +
                    art + (options.artOverlay || '') +
                '</div>' +
                '<div class="lux-card-info">' +
                    '<div class="lux-card-title-row">' +
                        (options.titleHtml || '<h3>' + esc(options.name || '未知物品') + '</h3>') +
                        '<span class="lux-title-rarity ' + attr(safeClassTokens(options.rarityBadgeClass || '')) + '">' + esc(meta.label) + '</span>' +
                    '</div>' +
                    renderBadges([options.typeLabel].concat(options.badges || [])) +
                    (options.description ? '<p class="lux-card-desc">' + esc(options.description) + '</p>' : '') +
                '</div>' +
            '</div>' +
            renderStats(options.stats) +
            renderActions(options.actions) +
        '</div>';
    }

    function renderEquipmentElement(item) {
        var system = window.EquipmentElementSystem;
        var meta = item && system && system.ELEMENTS[item.element];
        if (!meta || !item.elementValue) return '';
        var value = Number(item.elementValue) || 0;
        var valueLabel = item.element === 'thunder' && item.type === 'weapon'
            ? value.toFixed(1) + 'x'
            : (value * 100).toFixed(value * 100 < 10 ? 1 : 0).replace(/\.0$/, '') + '%';
        var details = window.EquipmentElementSystem ? window.EquipmentElementSystem.getElementDescription(item) : '';
        var elementLabel = meta.label || meta.name || item.element;
        var matchup = meta.strong && meta.weak ? '<small>克制 ' + meta.strong + '・受制於 ' + meta.weak + '</small>' : '';
        return '<span class="lux-element-mark is-' + attr(item.element) + '" tabindex="0">' +
            '<b>' + meta.icon + '</b><em>' + valueLabel + '</em>' +
            '<span class="lux-element-tooltip"><strong>' + elementLabel + '元素・' + valueLabel + '</strong><span>' + esc(details) + '</span>' + matchup + '</span>' +
            '</span>';
    }

    function equipmentAffixGroups(item) {
        var groups = { prefix:[], infix:[], suffix:[] };
        var equipmentAffix = item && item.equipmentAffix;
        if (equipmentAffix) {
            if (equipmentAffix.type === 'special' && equipmentAffix.data) groups.infix.push(equipmentAffix.data);
            if (equipmentAffix.prefix) groups.prefix.push(equipmentAffix.prefix);
            if (equipmentAffix.infix) groups.infix.push(equipmentAffix.infix);
            if (equipmentAffix.suffix) groups.suffix.push(equipmentAffix.suffix);
        }
        [['prefixAffix', 'prefix'], ['specialAffix', 'infix'], ['suffixAffix', 'suffix']].forEach(function (entry) {
            var values = item && item[entry[0]];
            if (!values) return;
            (Array.isArray(values) ? values : [values]).forEach(function (affix) {
                if (affix && !groups[entry[1]].some(function (current) { return current.id && current.id === affix.id; })) {
                    groups[entry[1]].push(affix);
                }
            });
        });
        return groups;
    }

    function cleanEquipmentName(item, groups) {
        var name = String(item && item.name || '未命名裝備');
        groups.prefix.concat(groups.infix).forEach(function (affix) {
            if (affix && affix.name && name.indexOf(affix.name) === 0) name = name.slice(affix.name.length).trim();
        });
        groups.suffix.forEach(function (affix) {
            if (!affix || !affix.name) return;
            var escapedName = affix.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            name = name.replace(new RegExp('\\s+of\\s+' + escapedName + '$', 'i'), '').trim();
            if (name.endsWith(affix.name)) name = name.slice(0, -affix.name.length).trim();
        });
        return name || String(item && item.name || '未命名裝備');
    }

    function renderEquipmentAffixTag(affix, position) {
        if (!affix || !affix.name) return '';
        var elementKey = equipmentAffixElementKey(affix);
        var positionLabel = elementKey ? '元素' : { prefix:'前綴', infix:'中綴', suffix:'後綴' }[position];
        var description = affix.description || affix.desc || '特殊裝備效果';
        return '<span class="lux-equip-affix ' + (elementKey ? 'is-element element-' + attr(elementKey) : 'is-' + position) + '" tabindex="0">' +
            '<span class="lux-equip-affix-name">' + esc(affix.name) + '</span>' +
            '<span class="lux-equip-affix-tooltip"><strong>' + positionLabel + '・' + esc(affix.name) + '</strong><span>' + esc(description) + '</span></span>' +
            '</span>';
    }

    function equipmentAffixElementKey(affix) {
        var element = affix && affix.effect && affix.effect.element;
        return ({ fire:'fire', frost:'ice', ice:'ice', lightning:'thunder', thunder:'thunder', poison:'poison', earth:'earth', wind:'wind', light:'light', dark:'dark' })[element] || '';
    }

    function renderEquipmentTitle(item) {
        var groups = equipmentAffixGroups(item);
        var baseName = cleanEquipmentName(item, groups);
        var elementName = window.EquipmentElementSystem && window.EquipmentElementSystem.ELEMENTS[item && item.element]
            ? window.EquipmentElementSystem.ELEMENTS[item.element].name
            : '';
        var affixNames = groups.prefix.concat(groups.infix, groups.suffix).map(function (affix) { return affix && affix.name; });
        var hasElementAffix = groups.prefix.concat(groups.infix, groups.suffix).some(function (affix) { return equipmentAffixElementKey(affix) === item.element; });
        var elementTag = elementName && !hasElementAffix && !affixNames.includes(elementName)
            ? '<span class="lux-equip-affix is-element element-' + attr(item.element) + '">[' + esc(elementName) + ']</span>'
            : '';
        return '<div class="lux-equipment-title" aria-label="' + attr(baseName) + '">' +
            '<span class="lux-equipment-affix-group is-prefix">' + groups.prefix.map(function (affix) { return renderEquipmentAffixTag(affix, 'prefix'); }).join('') + '</span>' +
            '<span class="lux-equipment-affix-group is-infix">' + groups.infix.map(function (affix) { return renderEquipmentAffixTag(affix, 'infix'); }).join('') + '</span>' +
            elementTag +
            '<h3>' + esc(baseName) + '</h3>' +
            '<span class="lux-equipment-affix-group is-suffix">' + groups.suffix.map(function (affix) { return renderEquipmentAffixTag(affix, 'suffix'); }).join('') + '</span>' +
            '</div>';
    }

    function equipmentStats(item, compareWith) {
        var specialKeys = item && item.type === 'shield'
            ? ['blockChance', 'blockReduction']
            : item && item.type === 'earring'
                ? ['accuracy', 'speed', 'comboRate', 'luck']
                : [];
        var keys = Array.from(new Set(specialKeys.concat(['atk', 'def', 'hp', 'speed', 'comboRate', 'crit', 'critDmg', 'dmgRed', 'lifeSteal', 'armorPen', 'accuracy', 'dodge', 'luck', 'hpRegen', 'expBonus', 'goldBonus'])));
        return keys.filter(function (key) { return Number(item && item[key] || 0) !== 0; }).slice(0, 4).map(function (key) {
            return statRow(key, item[key], {
                percent: ['comboRate', 'crit', 'critDmg', 'dmgRed', 'lifeSteal', 'armorPen', 'accuracy', 'blockChance', 'blockReduction', 'dodge', 'luck', 'hpRegen', 'expBonus', 'goldBonus'].includes(key),
                delta: compareWith && Number(item[key] || 0) - Number(compareWith[key] || 0)
            });
        });
    }

    function effectStats(effect, levelMultiplier) {
        var stats = [];
        levelMultiplier = levelMultiplier || 1;
        if (!effect) return stats;
        if (effect.stat) {
            stats.push(statRow(effect.stat, (effect.value || 0) * levelMultiplier, { percent: true }));
        }
        if (Array.isArray(effect.stats)) {
            effect.stats.forEach(function (entry) {
                stats.push(statRow(entry.stat, (entry.value || 0) * levelMultiplier, { percent: true }));
            });
        }
        return stats;
    }

    function renderEquipment(item, opts) {
        opts = opts || {};
        var enhance = item.enhance || 0;
        var badges = [];
        if (window.EquipmentRaritySystem && window.EquipmentRaritySystem.isSetItem(item)) {
            badges.push({ text: '套裝', className: 'equipment-set-badge' });
        }
        if (item.setName) badges.push(item.setName);
        var appearance = window.PixelRegalia?.look(item);
        if (appearance) badges.push((appearance.crest ? appearance.origin + ' · ' : '外觀 · ') + appearance.name);
        if (enhance > 0) badges.push('+' + enhance);
        if (item.type === 'shield' || item.handedness === 'off_hand') badges.push('盾牌');
        if (item.type === 'earring') badges.push('耳環');
        if (item.type === 'weapon' && item.handedness === 'one_hand') badges.push('單手武器');
        if (item.type === 'weapon' && item.handedness === 'two_hand') badges.push('雙手武器');
        return renderCard({
            kind: 'equipment',
            name: item.name,
            titleHtml: renderEquipmentTitle(item),
            artOverlay: renderEquipmentElement(item),
            image: opts.image || equipmentArtImage(item),
            icon: opts.icon || '⚔',
            rarity: item.rarity,
            rarityLabel: item.rarityLabel,
            color: item.color,
            rarityBadgeClass: 'equipment-grade-badge',
            typeLabel: opts.typeLabel || (typeof getEquipmentSlotLabel === 'function' ? getEquipmentSlotLabel(item.type) : item.type),
            description: item.description || item.desc || item.setName || '',
            stats: equipmentStats(item, opts.compareWith),
            badges: badges,
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: [opts.extraClass || '', window.EquipmentElementSystem && window.EquipmentElementSystem.ELEMENTS[item.element] ? 'has-element element-' + item.element : ''].filter(Boolean).join(' '),
            equipped: opts.equipped,
            compact: opts.compact
        });
    }

    function renderConsumable(item, opts) {
        opts = opts || {};
        return renderCard({
            kind: 'consumable',
            name: item.name,
            image: opts.image || itemArtImage(item),
            icon: opts.icon || '丹',
            rarity: item.rarity || 'common',
            rarityLabel: item.rarityLabel || '道具',
            color: item.color,
            typeLabel: '消耗品',
            description: item.description || item.desc || '',
            stats: [statRow('quantity', item.quantity || 1, { label: '數量', icon: '包' })],
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: opts.extraClass,
            compact: opts.compact
        });
    }

    function renderCompanion(companion, opts) {
        opts = opts || {};
        var level = opts.level || companion.level || 1;
        var exp = opts.exp || companion.exp || 0;
        var expToNext = opts.expToNext || companion.expToNext || 100;
        var skillStats = [];
        (companion.skills || []).some(function (skill) {
            if (skill.effect) {
                Object.keys(skill.effect).forEach(function (key) {
                    if (skillStats.length < 3) skillStats.push(statRow(key, skill.effect[key], { percent: true }));
                });
            }
            return skillStats.length >= 3;
        });
        skillStats.unshift(statRow('level', level, { label: '等級', icon: '階' }));
        return renderCard({
            kind: 'companion',
            name: companion.name,
            icon: companion.icon || '伴',
            image: opts.image || companionArtImage('companions', companion.id),
            rarity: companion.rarity || 'rare',
            typeLabel: '隨從',
            description: companion.description || '',
            stats: skillStats,
            badges: ['Lv.' + level, '卡牌經驗 ' + exp + '/' + expToNext],
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: opts.extraClass,
            equipped: opts.equipped,
            compact: opts.compact
        });
    }

    function renderZodiacEquipment(equipment, owned, opts) {
        opts = opts || {};
        owned = owned || {};
        var level = owned.level || 1;
        var multiplier = 1 + (level - 1) * 0.1;
        var stats = Object.entries(equipment.effects || {}).slice(0, 4).map(function (entry) {
            return statRow(entry[0], entry[1] * multiplier, { percent: true });
        });
        return renderCard({
            kind: 'companion-equipment',
            name: equipment.name,
            icon: equipment.icon || '器',
            image: opts.image || companionArtImage('companion-equipment', equipment.id),
            rarity: equipment.rarity || 'rare',
            typeLabel: opts.typeLabel || '隨從裝備',
            description: opts.description || equipment.special || '',
            stats: stats,
            badges: ['Lv.' + level].concat(opts.badges || []),
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: opts.extraClass,
            equipped: opts.equipped,
            compact: opts.compact
        });
    }

    function renderPet(pet, opts) {
        opts = opts || {};
        var familyName = ({ dragon: '龍族', mecha: '機關族', void: '虛空族' })[pet.family] || pet.family || '';
        var stats = [
            statRow('atk', pet.stats && pet.stats.atk || 0),
            statRow('def', pet.stats && pet.stats.def || 0),
            statRow('hp', pet.stats && (pet.stats.maxHp || pet.stats.hp) || 0)
        ];
        return renderCard({
            kind: 'pet',
            name: pet.name,
            image: opts.image || petArtImage(pet),
            icon: pet.icon || '獸',
            rarity: pet.rarity || 'rare',
            typeLabel: '靈獸',
            description: (pet.skills || []).slice(0, 2).map(function (skill) {
                var chance = skill.chance != null ? Math.round(skill.chance * 100) + '%' : '';
                return skill.name + (chance ? '(' + chance + ')' : '');
            }).join('、'),
            stats: stats,
            badges: ['Lv.' + (pet.level || 1), familyName],
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: opts.extraClass,
            equipped: opts.equipped,
            compact: opts.compact
        });
    }

    function renderCardItem(card, cardData, opts) {
        opts = opts || {};
        var levelMultiplier = typeof getCardLevelMultiplier === 'function' ? getCardLevelMultiplier(card.level || 1) : 1;
        var stats = effectStats(cardData.effect || card.effect, levelMultiplier);
        var cardType = cardData.type || card.cardType || card.type;
        var typeLabel = cardType && cardType !== 'card' && typeof getCardTypeName === 'function' ? getCardTypeName(cardType) : '卡牌';
        var seriesLabel = '';
        var seriesKey = cardData.series || card.series;
        if (seriesKey && typeof getCardSeriesName === 'function') {
            var namedSeries = getCardSeriesName(seriesKey);
            if (namedSeries) seriesLabel = namedSeries + '系列';
        }
        (card.affixes || []).some(function (affix) {
            if (stats.length >= 4) return true;
            if (affix.stat) stats.push(statRow(affix.stat, affix.value, { percent: affix.type === 'percent' || Math.abs(Number(affix.value || 0)) <= 100 }));
            if (affix.stats) {
                affix.stats.forEach(function (entry) {
                    if (stats.length < 4) stats.push(statRow(entry.stat, entry.value, { percent: true }));
                });
            }
            return stats.length >= 4;
        });
        return renderCard({
            kind: 'card',
            name: card.name || cardData.name,
            image: opts.image || cardArtImage(card, cardData),
            icon: cardData.icon || card.icon || '牌',
            rarity: cardData.rarity || card.rarity,
            typeLabel: typeLabel,
            description: cardData.description || card.description || '',
            stats: stats,
            badges: ['Lv.' + (card.level || 1), seriesLabel],
            actions: opts.actions,
            attrs: opts.attrs,
            extraClass: opts.extraClass,
            equipped: opts.equipped,
            compact: opts.compact
        });
    }

    function cultivationCardAttrs(card, cardData, extra) {
        return [
            'data-card-id="' + attr(cardData && cardData.id || card && card.id || '') + '"',
            'data-card-uuid="' + attr(card && card.uuid || '') + '"',
            'data-card-school="' + attr(cardData && cardData.school || '') + '"',
            'data-card-behavior="' + attr(cardData && cardData.behavior || '') + '"',
            'data-card-rarity="' + attr(card && card.rarity || 'Common') + '"',
            extra || ''
        ].filter(Boolean).join(' ');
    }

    function renderCultivationDeckSlot(card, cardData, slotIndex, opts) {
        opts = opts || {};
        var slotNumber = slotIndex + 1;
        var baseAttrs = 'data-deck-slot="' + slotIndex + '"';
        if (!card || !cardData) {
            return '<article class="cultivation-deck-slot is-empty" ' + baseAttrs +
                ' tabindex="0" role="button" aria-label="卡組第 ' + slotNumber +
                ' 格，空位" onclick="handleCultivationDeckSlot(' + slotIndex +
                ')" onkeydown="if(event.target===event.currentTarget&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();handleCultivationDeckSlot(' + slotIndex + ')}">' +
                '<span class="cultivation-slot-number">' + slotNumber + '</span>' +
                '<div class="cultivation-slot-empty-glyph">符</div>' +
                '<strong>空位</strong><small>點此選擇卡牌</small></article>';
        }
        var school = cultivationSchoolLabel(cardData.school);
        var behavior = cultivationBehaviorLabel(cardData.behavior);
        var color = window.CultivationCardSystem && window.CultivationCardSystem.getCardRarityColor
            ? window.CultivationCardSystem.getCardRarityColor(card.rarity)
            : '#d6a84c';
        var attrs = cultivationCardAttrs(card, cardData, baseAttrs);
        return '<article class="cultivation-deck-slot is-filled' + (opts.selected ? ' is-selected' : '') +
            '" style="--card-grade-color:' + attr(safeColor(color, '#d6a84c')) + ';" ' + attrs +
            ' tabindex="0" role="button" aria-label="卡組第 ' + slotNumber + ' 格，' + attr(cardData.name) +
            '" onclick="handleCultivationDeckSlot(' + slotIndex +
            ')" onkeydown="if(event.target===event.currentTarget&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();handleCultivationDeckSlot(' + slotIndex + ')}">' +
            '<span class="cultivation-slot-number">' + slotNumber + '</span>' +
            '<span class="cultivation-slot-icon">' + esc(card.icon || CULTIVATION_CARD_META[cardData.school] && CULTIVATION_CARD_META[cardData.school].icon || '符') + '</span>' +
            '<div class="cultivation-card-name-row"><strong>' + esc(cardData.name) + '</strong><span class="cultivation-card-level">Lv. ' + (Number(card.level) || 1) + '</span></div>' +
            '<span class="cultivation-slot-badges"><em>' + esc(school) + '</em><em>' + esc(behavior) + '</em></span>' +
            '<small>' + esc(cultivationTimingText(cardData)) + '</small>' +
            '<button type="button" class="cultivation-slot-remove" aria-label="卸下第 ' + slotNumber +
            ' 格卡牌" onclick="event.stopPropagation();unequipCard(' + slotNumber + ')">卸下</button>' +
            '</article>';
    }

    function renderCultivationCollectionCard(card, cardData, opts) {
        opts = opts || {};
        var gradeLabel = window.CultivationCardSystem && window.CultivationCardSystem.getCardRarityLabel
            ? window.CultivationCardSystem.getCardRarityLabel(card.rarity)
            : card.rarity;
        var gradeColor = window.CultivationCardSystem && window.CultivationCardSystem.getCardRarityColor
            ? window.CultivationCardSystem.getCardRarityColor(card.rarity)
            : '#d6a84c';
        var token = encodeURIComponent(String(card.uuid)).replace(/'/g, '%27');
        var selectHandler = opts.selectHandler === 'selectCultivationCardForSlot'
            ? 'selectCultivationCardForSlot'
            : 'selectCultivationCard';
        return renderCard({
            kind: 'cultivation-card',
            name: cardData.name,
            titleHtml: '<div class="cultivation-card-name-row"><h3>' + esc(cardData.name) + '</h3><span class="cultivation-card-level">Lv. ' + (Number(card.level) || 1) + '</span></div>',
            image: cultivationCardArtImage(cardData),
            icon: card.icon || CULTIVATION_CARD_META[cardData.school] && CULTIVATION_CARD_META[cardData.school].icon || '符',
            rarity: card.rarity,
            rarityLabel: gradeLabel,
            color: gradeColor,
            typeLabel: cultivationSchoolLabel(cardData.school),
            description: cultivationEffectText(card, cardData),
            badges: [
                cultivationBehaviorLabel(cardData.behavior),
                cultivationTimingText(cardData)
            ],
            attrs: cultivationCardAttrs(card, cardData,
                'data-card-context="collection" tabindex="0" role="button" aria-pressed="' + (opts.selected ? 'true' : 'false') +
                '" onclick="' + selectHandler + '(decodeURIComponent(\'' + token +
                '\'))" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();' + selectHandler + '(decodeURIComponent(\'' + token + '\'))}"'),
            extraClass: 'cultivation-collection-card' + (opts.selected ? ' is-selected' : ''),
            equipped: opts.equipped,
            compact: true
        });
    }

    function renderCultivationDetail(card, cardData) {
        if (!card || !cardData) {
            return '<div class="cultivation-card-detail is-empty"><span>選</span><strong>選擇一張收藏卡</strong><p>點選收藏中的卡牌後，再點卡組格位即可裝備。</p></div>';
        }
        var gradeLabel = window.CultivationCardSystem && window.CultivationCardSystem.getCardRarityLabel
            ? window.CultivationCardSystem.getCardRarityLabel(card.rarity)
            : card.rarity;
        var gradeColor = window.CultivationCardSystem && window.CultivationCardSystem.getCardRarityColor
            ? window.CultivationCardSystem.getCardRarityColor(card.rarity)
            : '#d6a84c';
        var affixes = Array.isArray(card.affixes) ? card.affixes : [];
        return '<article class="cultivation-card-detail" style="--card-grade-color:' +
            attr(safeColor(gradeColor, '#d6a84c')) + ';" ' + cultivationCardAttrs(card, cardData) + '>' +
            '<header><span>' + esc(card.icon || CULTIVATION_CARD_META[cardData.school] && CULTIVATION_CARD_META[cardData.school].icon || '符') +
            '</span><div><small>已選卡牌</small><h3>' + esc(cardData.name) + '</h3></div><b>' + esc(gradeLabel) + '</b></header>' +
            '<div class="cultivation-card-detail-meta"><span>' + esc(cultivationSchoolLabel(cardData.school)) +
            '</span><span>' + esc(cultivationBehaviorLabel(cardData.behavior)) + '</span><span>' +
            esc(cultivationTimingText(cardData)) + '</span></div>' +
            '<section><small>品階加成後效果</small><p>' + esc(cultivationEffectText(card, cardData)) + '</p></section>' +
            '<section><small>卡牌詞綴</small>' +
            (affixes.length ? '<ul>' + affixes.map(function (affix) {
                return '<li>' + esc(cultivationAffixText(affix)) + '</li>';
            }).join('') + '</ul>' : '<p class="cultivation-no-affix">此品階沒有詞綴</p>') +
            '</section></article>';
    }

    function emptyCard(label, text) {
        return '<div class="lux-item-empty"><div>' + esc(label || '空位') + '</div><p>' + esc(text || '尚未裝備') + '</p></div>';
    }

    window.ItemCardUI = {
        esc: esc,
        attr: attr,
        statRow: statRow,
        equipmentStats: equipmentStats,
        rarityMeta: rarityMeta,
        equipmentArtImage: equipmentArtImage,
        expandedEquipmentArtByName: EXPANDED_EQUIPMENT_ART_BY_NAME,
        cardArtImage: cardArtImage,
        itemArtImage: itemArtImage,
        petArtImage: petArtImage,
        renderCard: renderCard,
        renderEquipment: renderEquipment,
        renderConsumable: renderConsumable,
        renderCompanion: renderCompanion,
        renderZodiacEquipment: renderZodiacEquipment,
        renderPet: renderPet,
        renderCardItem: renderCardItem,
        cultivationSchoolLabel: cultivationSchoolLabel,
        cultivationBehaviorLabel: cultivationBehaviorLabel,
        cultivationTimingText: cultivationTimingText,
        cultivationEffectText: cultivationEffectText,
        renderCultivationDeckSlot: renderCultivationDeckSlot,
        renderCultivationCollectionCard: renderCultivationCollectionCard,
        renderCultivationDetail: renderCultivationDetail,
        emptyCard: emptyCard
    };
})();
