(function () {
    'use strict';

    var EQUIPMENT_TYPES = ['weapon', 'shield', 'head', 'chest', 'legs', 'feet', 'gloves', 'ring', 'necklace', 'earring', 'armor', 'accessory'];
    var SPECIAL_TYPES = ['companion_equipment', 'card', 'pet', 'companion'];
    var LUX_ITEM_ICON = {
        weapon: '劍',
        head: '盔',
        chest: '甲',
        armor: '甲',
        gloves: '腕',
        legs: '裳',
        feet: '靴',
        ring: '戒',
        necklace: '佩',
        accessory: '飾',
        companion: '伴',
        companion_equipment: '器',
        pet: '獸',
        card: '牌'
    };
    var BAG_CATEGORY_ORDER = ['all', 'equipment', 'consumable', 'companion', 'pet', 'card', 'other'];
    var BAG_CATEGORY_META = {
        all: { label: '全部', icon: '全' },
        equipment: { label: '裝備', icon: '裝' },
        consumable: { label: '消耗', icon: '丹' },
        companion: { label: '隨從', icon: '從' },
        pet: { label: '靈獸', icon: '獸' },
        card: { label: '卡牌', icon: '卡' },
        other: { label: '其他', icon: '雜' }
    };
    var activeBagCategory = 'all';
    var SLOT_MAP = { weapon: 'weapon', shield: 'offhand', head: 'head', chest: 'chest', gloves: 'gloves', legs: 'legs', feet: 'feet', ring: 'ring', necklace: 'necklace', earring: 'earring', armor: 'chest', accessory: 'ring' };
    var SLOT_LABEL = { weapon: '武器', shield: '盾牌', earring: '耳環', head: '頭盔', chest: '胸甲', gloves: '手套', legs: '腿甲', feet: '靴子', ring: '戒指', necklace: '項鍊', armor: '胸甲', accessory: '戒指' };
    var SLOT_ICON = { weapon: '⚔️', shield: '🛡️', earring: '🪬', head: '🎩', chest: '👕', gloves: '🧤', legs: '👖', feet: '👢', ring: '💍', necklace: '📿', armor: '🛡️', accessory: '💍', companion: '🐾', pet: '🐲', card: '🎴', companion_equipment: '🐾' };
    var SPECIAL_LABEL = { companion: '隨從', pet: '靈獸', card: '卡牌', companion_equipment: '隨從裝備' };
    var DETAIL_STAT_ORDER = ['atk', 'def', 'hp', 'speed', 'comboRate', 'crit', 'critDmg', 'dmgRed', 'lifeSteal', 'armorPen', 'dodge', 'accuracy', 'blockChance', 'blockReduction', 'luck', 'hpRegen', 'bossDmg', 'monsterDmg', 'eliteDmg', 'goldBonus', 'expBonus'];
    var PERCENT_STATS = ['comboRate', 'crit', 'critDmg', 'dmgRed', 'lifeSteal', 'armorPen', 'dodge', 'accuracy', 'blockChance', 'blockReduction', 'luck', 'hpRegen', 'bossDmg', 'monsterDmg', 'eliteDmg', 'goldBonus', 'expBonus'];
    var hoverHideTimer = 0;
    var bagActionToken = 0;
    var bagActionItems = Object.create(null);

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeColor(value, fallback) {
        var color = String(value == null ? '' : value).trim();
        return /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)
            ? color
            : (fallback || '#d6a84c');
    }

    function resetBagActionItems() {
        bagActionItems = Object.create(null);
    }

    function registerBagActionItem(item) {
        var token = String(++bagActionToken);
        bagActionItems[token] = item;
        return token;
    }

    function findBagActionItem(token) {
        var item = bagActionItems[String(token)];
        // Autosave normalizes stacks into new objects; resolve the live item by its stable ID.
        return item && (gameState.inventory || []).find(function (current) {
            return current && current.id === item.id && current.type === item.type;
        }) || null;
    }

    function isEquipmentLike(item) {
        return item && item.type && (EQUIPMENT_TYPES.includes(item.type) || SPECIAL_TYPES.includes(item.type));
    }

    function isConsumableLike(item) {
        if (!item || isEquipmentLike(item)) return false;
        return item.type === 'consumable' ||
            ['hp', 'ap', 'hp_fixed', 'ap_fixed', 'both_fixed', 'buff', 'exp', 'skill_reset', 'bag_expand',
                'starter_pack', 'hp_potion', 'exp_scroll', 'hp_percent', 'both_percent', 'hp_regen',
                'both_regen', 'ap_potion'].includes(item.subtype || item.subType);
    }

    function normalizeLegacyEquipmentItem(item) {
        if (!item) return item;
        if (item.type === 'consumable' && /(項鍊|項鏈)$/.test(String(item.name || ''))) {
            item.type = 'necklace';
            delete item.subtype;
            delete item.subType;
        }
        if (EQUIPMENT_TYPES.includes(item.type) && /\s+of\s+/i.test(String(item.name || ''))) {
            item.name = String(item.name).replace(/\s+of\s+/gi, ' ').trim();
        }
        return item;
    }

    function getBagItemCategory(item) {
        if (!item || !item.type) return 'other';
        if (isConsumableLike(item)) return 'consumable';
        if (item.type === 'companion' || item.type === 'companion_equipment') return 'companion';
        if (item.type === 'pet') return 'pet';
        if (item.type === 'card') return 'card';
        if (EQUIPMENT_TYPES.includes(item.type)) return 'equipment';
        return 'other';
    }

    function getBagCategorySummary(items) {
        var counts = { all: items.length };
        BAG_CATEGORY_ORDER.forEach(function (category) {
            if (category !== 'all') counts[category] = 0;
        });
        items.forEach(function (item) {
            var category = getBagItemCategory(item);
            counts[category] = (counts[category] || 0) + 1;
        });
        var categories = BAG_CATEGORY_ORDER.filter(function (category) {
            return category === 'all' || (counts[category] || 0) > 0;
        });
        if (!categories.includes(activeBagCategory)) activeBagCategory = 'all';
        return { counts: counts, categories: categories };
    }

    function renderBagCategoryTabs(itemsEl, items) {
        var tabsEl = document.getElementById('bag-category-tabs');
        if (!tabsEl) {
            tabsEl = document.createElement('div');
            tabsEl.id = 'bag-category-tabs';
            tabsEl.className = 'bag-category-tabs';
            itemsEl.parentNode.insertBefore(tabsEl, itemsEl);
        }

        var summary = getBagCategorySummary(items);
        tabsEl.innerHTML = summary.categories.map(function (category) {
            var meta = BAG_CATEGORY_META[category] || BAG_CATEGORY_META.other;
            var isActive = category === activeBagCategory;
            return '<button type="button" class="bag-category-tab' + (isActive ? ' is-active' : '') + '" data-bag-category="' + escapeHtml(category) + '" aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
                '<span class="bag-category-tab-icon">' + escapeHtml(meta.icon) + '</span>' +
                '<span class="bag-category-tab-label">' + escapeHtml(meta.label) + '</span>' +
                '<span class="bag-category-tab-count">' + (summary.counts[category] || 0) + '</span>' +
                '</button>';
        }).join('');

        Array.from(tabsEl.querySelectorAll('.bag-category-tab')).forEach(function (button) {
            button.addEventListener('click', function () {
                var nextCategory = button.getAttribute('data-bag-category');
                if (!nextCategory || nextCategory === activeBagCategory) return;
                activeBagCategory = nextCategory;
                renderBag();
            });
        });
    }

    function slotLabel(type, item) {
        if (typeof getEquipmentSlotLabel === 'function') return getEquipmentSlotLabel(type, item || null);
        if (type === 'weapon' && item) return item.handedness === 'two_hand' ? '雙手武器' : '單手武器';
        return SLOT_LABEL[type] || type || '裝備';
    }

    function luxIcon(type, fallback) {
        return LUX_ITEM_ICON[type] || fallback || '物';
    }

    function equipmentScore(item) {
        if (!item || item.type === 'consumable') return 0;
        if (typeof calculateEquipmentScore === 'function') return calculateEquipmentScore(item);
        return Math.round((item.atk || 0) * 10 + (item.def || 0) * 8 + (item.hp || 0) * 0.5);
    }

    function rarityColor(value, fallback) {
        if (typeof getRarityColor === 'function' && value) {
            return getRarityColor(String(value).toLowerCase()) || getRarityColor(value) || fallback || '#d6a84c';
        }
        return fallback || '#d6a84c';
    }

    function rarityText(value, fallback) {
        if (!value) return fallback || '凡品';
        if (typeof getRarityLabel === 'function') {
            var label = getRarityLabel(String(value).toLowerCase());
            if (label && label !== '未知') return label;
        }
        return fallback || value;
    }

    function equipmentRarityBadges(item, color) {
        var rarityId = String(item && item.rarity || '').toLowerCase();
        var grade = window.EquipmentRaritySystem && window.EquipmentRaritySystem.getGrade(rarityId);
        var badgeColor = safeColor(grade && grade.color, safeColor(color, safeColor(rarityColor(rarityId, '#d6a84c'))));
        var badgeLabel = grade && grade.id === rarityId
            ? grade.label
            : rarityText(rarityId, item && item.rarityLabel || '裝備');
        var gradeBadge = '<strong class="equipment-grade-badge" style="--badge-color:' + badgeColor + ';">' +
            escapeHtml(badgeLabel) + '</strong>';
        var isSet = window.EquipmentRaritySystem && window.EquipmentRaritySystem.isSetItem(item);
        return gradeBadge + (isSet ? '<span class="equipment-set-badge">套裝</span>' : '');
    }

    function equipmentRarityClass(item) {
        var rarity = String(item && item.rarity || '').toLowerCase();
        var grade = window.EquipmentRaritySystem && window.EquipmentRaritySystem.getGrade(rarity);
        return grade && grade.id === rarity ? ' rarity-' + rarity : '';
    }

    function statName(stat) {
        if (stat === 'speed') return '速度';
        if (stat === 'comboRate') return '連擊率';
        if (typeof getStatName === 'function') return getStatName(stat);
        return ({ atk:'攻擊', def:'防禦', hp:'氣血', maxHp:'最大氣血', crit:'暴擊率', critDmg:'暴擊傷害', dmgRed:'傷害減免', lifeSteal:'吸血', armorPen:'無視防禦', bossDmg:'對魔尊傷害', hpRegen:'氣血回復', dodge:'閃避率', accuracy:'命中率', blockChance:'格擋率', blockReduction:'格擋減傷', luck:'幸運值', goldBonus:'金幣加成', expBonus:'歷練加成', monsterDmg:'對妖獸傷害', eliteDmg:'對妖王傷害', regionDmg:'區域傷害', ignoreDefense:'無視防禦', shardBonus:'碎片加成', dropRate:'掉落率', allStats:'全屬性' })[stat] || stat;
    }

    function percentText(value) {
        var num = Number(value) || 0;
        return (Math.abs(num) < 1 ? num * 100 : num).toFixed(Math.abs(num) < 10 ? 1 : 0).replace(/\.0$/, '') + '%';
    }

    function comparisonFor(item, current) {
        var next = equipmentScore(item);
        var currentScore = equipmentScore(current);
        var diff = next - currentScore;
        return {
            next: next,
            current: currentScore,
            diff: diff,
            cls: diff > 0 ? 'is-better' : diff < 0 ? 'is-worse' : 'is-same',
            label: diff > 0 ? '+' + diff : String(diff)
        };
    }

    function consumableDescription(item) {
        var subtype = item.subtype || item.subType;
        if (subtype === 'starter_pack') return '[一次性] 開啟獲得 3 件蘊靈以上裝備、1 名凡品隨從、2 張凡品卡牌與隨機補給；首次追加隨機坐騎，限時 3 天（離線也計時，每角色一次）';
        var desc = item.description || item.desc || '';
        if (desc) return desc;
        if (subtype === 'hp' || subtype === 'hp_percent') return '[立即] 回復生命';
        if (subtype === 'hp_fixed') return '[立即] 回復 ' + (item.recovery || 0) + ' 生命';
        if (subtype === 'ap' || subtype === 'ap_fixed') return '[立即] 回復 ' + (item.recovery || 0) + ' 體力';
        if (subtype === 'both_fixed' || subtype === 'both_percent') return '[立即] 回復生命與體力';
        if (subtype === 'hp_regen' || subtype === 'both_regen') return '[持續] 回復效果';
        if (subtype === 'exp' || subtype === 'exp_scroll') return '[立即] 獲得歷練';
        return '可使用物品';
    }

    function itemStatsHtml(item, compareWith) {
        if (typeof formatItemStats === 'function') return formatItemStats(item, compareWith || null);
        return '攻擊:' + (item.atk || 0) + ' 防禦:' + (item.def || 0) + ' 生命:' + (item.hp || 0);
    }

    function normalizeCompanion(item) {
        var source = item && (item.companion || item);
        var id = source && (source.id || source.companionId || item.companionId);
        var base = id && typeof ZODIAC_COMPANIONS !== 'undefined' ? ZODIAC_COMPANIONS[id] : null;
        if (!base && source && source.name) base = source;
        if (!base) return null;
        return Object.assign({}, base, {
            id: id || base.id,
            type: 'companion',
            level: source.level || item.level || 1,
            exp: source.exp || item.exp || 0,
            expToNext: source.expToNext || item.expToNext || 100,
            color: rarityColor(base.rarity || source.rarity, '#ff9a56')
        });
    }

    function normalizePet(item) {
        var source = item && (item.pet || item);
        if (!source) return null;
        return Object.assign({}, source, {
            type: 'pet',
            id: source.instanceId || source.id || item.instanceId || item.id,
            color: rarityColor(source.rarity, '#fa709a')
        });
    }

    function normalizeCard(item) {
        var source = item && (item.card || item);
        var id = source && (source.id || source.cardId || item.cardId);
        var base = id && typeof CARDS !== 'undefined' ? CARDS[id] : null;
        if (!base && source && source.name) base = source;
        if (!base) return null;
        return Object.assign({}, base, source, {
            id: id || base.id,
            type: 'card',
            uuid: source.uuid || item.uuid || item.cardUuid || item.id,
            level: source.level || item.level || 1,
            affixes: source.affixes || item.affixes || [],
            color: rarityColor(base.rarity || source.rarity, '#b388ff')
        });
    }

    function normalizeSpecialItem(item) {
        if (!item) return null;
        if (item.type === 'companion') return normalizeCompanion(item);
        if (item.type === 'pet') return normalizePet(item);
        if (item.type === 'card') return normalizeCard(item);
        return item;
    }

    function specialScore(item) {
        if (!item) return 0;
        if (item.type === 'pet') {
            var stats = item.stats || {};
            return Math.round((item.level || 1) * 12 + (stats.atk || 0) + (stats.def || 0) * 1.4 + (stats.maxHp || stats.hp || 0) * 0.08 + ((item.skills || []).length * 18));
        }
        if (item.type === 'companion') {
            var skillScore = 0;
            (item.skills || []).forEach(function (skill) {
                if (skill.effect) {
                    Object.keys(skill.effect).forEach(function (key) { skillScore += Math.abs(Number(skill.effect[key]) || 0) * 100; });
                } else {
                    skillScore += Math.abs(Number(skill.value) || 0);
                }
            });
            return Math.round((item.level || 1) * 10 + skillScore + (item.skills || []).length * 12);
        }
        if (item.type === 'card') {
            var effectScore = 0;
            var effect = item.effect || {};
            if (effect.stat) effectScore += Math.abs(Number(effect.value) || 0);
            if (effect.stats) effect.stats.forEach(function (stat) { effectScore += Math.abs(Number(stat.value) || 0); });
            (item.affixes || []).forEach(function (affix) {
                if (affix.stat) effectScore += Math.abs(Number(affix.value) || 0);
                if (affix.stats) affix.stats.forEach(function (stat) { effectScore += Math.abs(Number(stat.value) || 0); });
            });
            return Math.round((item.level || 1) * 8 + effectScore * (typeof getCardLevelMultiplier === 'function' ? getCardLevelMultiplier(item.level || 1) : 1));
        }
        return equipmentScore(item);
    }

    function describeCardEffect(card) {
        if (!card) return '';
        var parts = [];
        var effect = card.effect || {};
        var levelMultiplier = typeof getCardLevelMultiplier === 'function' ? getCardLevelMultiplier(card.level || 1) : 1;
        if (effect.stat) parts.push(statName(effect.stat) + ' +' + percentText((effect.value || 0) * levelMultiplier));
        if (effect.stats) {
            effect.stats.forEach(function (entry) {
                parts.push(statName(entry.stat) + ' +' + percentText((entry.value || 0) * levelMultiplier));
            });
        }
        if (effect.trigger || effect.type === 'trigger') parts.push(card.description || '觸發型效果');
        if (card.affixes && card.affixes.length) {
            card.affixes.forEach(function (affix) {
                if (affix.stat) parts.push(affix.name + '：' + statName(affix.stat) + ' +' + percentText(affix.value || 0));
                if (affix.stats) parts.push(affix.name + '：' + affix.stats.map(function (entry) { return statName(entry.stat) + ' ' + (entry.value > 0 ? '+' : '') + percentText(entry.value || 0); }).join('、'));
            });
        }
        return parts.join('<br>') || escapeHtml(card.description || '卡牌效果');
    }

    function describeSpecialItem(item) {
        if (!item) return '';
        if (item.type === 'pet') {
            var stats = item.stats || {};
            var skills = (item.skills || []).slice(0, 3).map(function (skill) {
                var chance = skill.chance != null ? '(' + Math.round(skill.chance * 100) + '%)' : '';
                return escapeHtml(skill.name + chance + '：' + (skill.description || ''));
            }).join('<br>');
            return '等級 ' + (item.level || 1) + '<br>攻擊 ' + Math.round(stats.atk || 0) + ' / 防禦 ' + Math.round(stats.def || 0) + ' / 生命 ' + Math.round(stats.maxHp || stats.hp || 0) + (skills ? '<br>' + skills : '');
        }
        if (item.type === 'companion') {
            var levelBonus = ((item.level || 1) - 1) * 0.01;
            var companionSkills = (item.skills || []).slice(0, 3).map(function (skill) {
                if (skill.effect) {
                    var details = Object.keys(skill.effect).map(function (key) {
                        return statName(key) + ' +' + percentText((skill.effect[key] || 0) * (1 + levelBonus));
                    }).join('、');
                    return escapeHtml(skill.name) + '：' + details;
                }
                return escapeHtml(skill.name || skill.description || '');
            }).join('<br>');
            return '等級 ' + (item.level || 1) + '<br>' + escapeHtml(item.description || '') + (companionSkills ? '<br>' + companionSkills : '');
        }
        if (item.type === 'card') return '等級 ' + (item.level || 1) + '<br>' + describeCardEffect(item);
        return itemStatsHtml(item);
    }

    function itemArt(item) {
        if (!window.ItemCardUI || !item) return '';
        if (EQUIPMENT_TYPES.includes(item.type)) return window.ItemCardUI.equipmentArtImage(item);
        if (isConsumableLike(item)) return window.ItemCardUI.itemArtImage(item);
        if (item.type === 'card') {
            var cardData = typeof CARDS !== 'undefined' && CARDS[item.id] ? CARDS[item.id] : item;
            return window.ItemCardUI.cardArtImage(item, cardData);
        }
        if (item.type === 'pet') return window.ItemCardUI.petArtImage(item);

        var rendered = '';
        if (item.type === 'companion') rendered = window.ItemCardUI.renderCompanion(item, { compact: true });
        if (item.type === 'companion_equipment') rendered = window.ItemCardUI.renderZodiacEquipment(item, item, { compact: true });
        var imageMatch = rendered.match(/<img src="([^"]+)"/);
        return imageMatch ? imageMatch[1] : '';
    }

    function compactAffixGroups(item) {
        var groups = { prefix: [], infix: [], suffix: [] };
        var equipmentAffix = item && item.equipmentAffix;
        if (equipmentAffix) {
            if (equipmentAffix.type === 'special' && equipmentAffix.data) groups.infix.push(equipmentAffix.data);
            if (equipmentAffix.prefix) groups.prefix.push(equipmentAffix.prefix);
            if (equipmentAffix.infix) groups.infix.push(equipmentAffix.infix);
            if (equipmentAffix.suffix) groups.suffix.push(equipmentAffix.suffix);
        }
        [['prefixAffix', 'prefix'], ['specialAffix', 'infix'], ['suffixAffix', 'suffix']].forEach(function (entry) {
            var values = item && item[entry[0]];
            (values ? (Array.isArray(values) ? values : [values]) : []).forEach(function (affix) {
                if (affix && !groups[entry[1]].includes(affix)) groups[entry[1]].push(affix);
            });
        });
        return groups;
    }

    function equipmentAffixElementKey(affix) {
        var element = affix && affix.effect && affix.effect.element;
        return ({ fire:'fire', frost:'ice', ice:'ice', lightning:'thunder', thunder:'thunder', poison:'poison', earth:'earth', wind:'wind', light:'light', dark:'dark' })[element] || '';
    }

    function findEquipmentElementAffix(item) {
        if (!item || !item.element) return null;
        var groups = compactAffixGroups(item);
        return groups.prefix.concat(groups.infix, groups.suffix).find(function (affix) {
            return equipmentAffixElementKey(affix) === item.element;
        }) || null;
    }

    function compactItemName(item) {
        if (!EQUIPMENT_TYPES.includes(item.type)) return '<span class="bag-compact-base-name">' + escapeHtml(item.name || '未知道具') + '</span>';
        var groups = compactAffixGroups(item);
        var baseName = String(item.baseName || item.name || '未命名裝備').replace(/\s+of\s+/gi, ' ').trim();
        groups.prefix.concat(groups.infix, groups.suffix).forEach(function (affix) {
            if (affix && affix.name) baseName = baseName.replace(affix.name, '').trim();
        });
        var renderGroup = function (entries, cls) {
            return entries.map(function (affix) {
                if (!affix || !affix.name) return '';
                var elementKey = equipmentAffixElementKey(affix);
                var semanticClass = elementKey ? 'is-element element-' + elementKey : 'is-' + cls;
                return '<span class="bag-compact-affix ' + semanticClass + '">[' + escapeHtml(affix.name) + ']</span>';
            }).join('');
        };
        var elementName = (window.EquipmentElementSystem && window.EquipmentElementSystem.ELEMENTS[item.element] && window.EquipmentElementSystem.ELEMENTS[item.element].name) || '';
        var affixNames = groups.prefix.concat(groups.infix, groups.suffix).map(function (affix) { return affix && affix.name; });
        var hasElementAffix = groups.prefix.concat(groups.infix, groups.suffix).some(function (affix) { return equipmentAffixElementKey(affix) === item.element; });
        var elementTag = elementName && !hasElementAffix && !affixNames.includes(elementName)
            ? '<span class="bag-compact-affix is-element element-' + escapeHtml(item.element) + '">[' + escapeHtml(elementName) + ']</span>'
            : '';
        return renderGroup(groups.prefix, 'prefix') + renderGroup(groups.infix, 'infix') +
            elementTag + '<span class="bag-compact-base-name">' + escapeHtml(baseName || item.name) + '</span>' + renderGroup(groups.suffix, 'suffix');
    }

    function compactTile(item, options) {
        options = options || {};
        var color = safeColor(item.color, safeColor(rarityColor(item.rarity, '#d6a84c')));
        var art = itemArt(item);
        var quantity = Math.max(0, Math.floor(Number(options.quantity) || 0));
        var enhance = Math.min(15, Math.max(0, Math.floor(Number(item.enhance) || 0)));
        var kind = getBagItemCategory(item);
        var actionToken = String(options.actionToken || '');
        var rarityMeta = kind === 'equipment'
            ? equipmentRarityBadges(item, color)
            : '<strong>' + escapeHtml(rarityText(item.rarity, item.rarityLabel || options.fallbackRarity || '凡品')) + '</strong>';
        return '<div class="bag-compact-item is-' + escapeHtml(kind) + (kind === 'equipment' ? equipmentRarityClass(item) : '') + '" tabindex="0" role="button" ' +
            'aria-label="查看 ' + escapeHtml(item.name || '道具') + ' 詳細資訊" data-bag-detail-token="' + actionToken + '" style="--item-color:' + color + ';">' +
            '<div class="bag-compact-art">' +
                (art ? '<img src="' + escapeHtml(art) + '" alt="" loading="lazy">' : '<span>' + escapeHtml(luxIcon(item.type, '物')) + '</span>') +
                (quantity > 0 ? '<b class="bag-compact-count">' + quantity + '</b>' : '') +
                (enhance > 0 ? '<b class="bag-compact-enhance">+' + enhance + '</b>' : '') +
            '</div>' +
            '<div class="bag-compact-copy"><div class="bag-compact-name">' + compactItemName(item) + '</div>' +
                '<div class="bag-compact-meta equipment-badge-row"><span>' + escapeHtml(options.typeLabel || slotLabel(item.type, item)) + '</span>' + rarityMeta + '</div>' +
            '</div>' +
        '</div>';
    }

    function detailValue(key, value) {
        return PERCENT_STATS.includes(key) ? percentText(value) : String(Math.round(Number(value) || 0));
    }

    function detailRows(item, compareWith) {
        var rows = [];
        DETAIL_STAT_ORDER.forEach(function (key) {
            var value = Number(item && item[key]) || 0;
            if (!value) return;
            var delta = compareWith ? value - (Number(compareWith[key]) || 0) : 0;
            var deltaHtml = compareWith && delta !== 0
                ? '<small class="' + (delta > 0 ? 'is-better' : 'is-worse') + '">' + (delta > 0 ? '+' : '') + detailValue(key, delta) + '</small>'
                : '';
            rows.push('<li><span>' + escapeHtml(statName(key)) + '</span><strong>' + detailValue(key, value) + '</strong>' + deltaHtml + '</li>');
        });
        return rows;
    }

    function affixDetailRows(item) {
        var rows = [];
        var labels = { prefix: '前綴', infix: '中綴', suffix: '後綴' };
        var groups = compactAffixGroups(item);
        Object.keys(groups).forEach(function (position) {
            groups[position].forEach(function (affix) {
                if (!affix) return;
                if (equipmentAffixElementKey(affix)) return;
                var description = affix.description || affix.desc || '';
                rows.push('<li class="bag-detail-affix is-' + position + '"><span>' + labels[position] + '・' + escapeHtml(affix.name || '特殊效果') + '</span><strong>' + escapeHtml(description || '特殊裝備效果') + '</strong></li>');
            });
        });
        return rows;
    }

    function detailActions(item) {
        var actionToken = String(item.actionToken || '');
        var sellPrice = typeof getInventorySellPrice === 'function' ? getInventorySellPrice(item) : 1;
        if (isConsumableLike(item)) {
            return '<button type="button" class="is-primary" onclick="useBagConsumableByToken(' + actionToken + ')">使用</button>' +
                '<button type="button" onclick="sellBagItemByToken(' + actionToken + ')">賣出（+' + sellPrice + '）</button>';
        }
        if (EQUIPMENT_TYPES.includes(item.type)) {
            var actions = '<button type="button" class="is-primary" onclick="quickEquipBagItemByToken(' + actionToken + ')">裝備</button>';
            if ((Number(item.enhance) || 0) < 15) actions += '<button type="button" onclick="enhanceBagEquipmentByToken(' + actionToken + ')">強化</button>';
            return actions + '<button type="button" onclick="reforgeBagEquipmentByToken(' + actionToken + ')">重鑄</button>' +
                '<button type="button" onclick="sellBagItemByToken(' + actionToken + ')">賣出（+' + sellPrice + '）</button>' +
                '<button type="button" class="is-danger" onclick="salvageBagItemByToken(' + actionToken + ')">分解</button>';
        }
        if (item.type === 'card') return '<button type="button" class="is-primary" onclick="quickEquipBagSpecialItemByToken(' + actionToken + ',\'card\',1)">裝備到 1</button><button type="button" onclick="quickEquipBagSpecialItemByToken(' + actionToken + ',\'card\',2)">裝備到 2</button>';
        if (item.type === 'companion') return '<button type="button" class="is-primary" onclick="quickEquipBagSpecialItemByToken(' + actionToken + ',\'companion\')">出戰</button>';
        if (item.type === 'pet') return '<button type="button" class="is-primary" onclick="quickEquipBagSpecialItemByToken(' + actionToken + ',\'pet\')">出戰</button>';
        return '<button type="button" onclick="openCompanionModal()">查看</button>';
    }

    function renderConsumable(item, actionToken) {
        return compactTile(item, { actionToken: actionToken, quantity: item.quantity || 1, typeLabel: '消耗品', fallbackRarity: '道具' });
    }

    function renderEquipment(item, actionToken) {
        return compactTile(item, { actionToken: actionToken, typeLabel: slotLabel(item.type, item), fallbackRarity: '裝備' });
    }

    function renderSpecial(item, actionToken) {
        var special = normalizeSpecialItem(item);
        if (!special) return renderEquipment(item, actionToken);
        var label = SPECIAL_LABEL[special.type] || slotLabel(special.type);
        return compactTile(special, { actionToken: actionToken, typeLabel: label, fallbackRarity: label });
    }

    function ensureHoverPanel(sourceEl) {
        var panel = document.getElementById('bag-hover-compare-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'bag-hover-compare-panel';
            panel.className = 'bag-hover-compare-panel';
            panel.hidden = true;
            document.body.appendChild(panel);
            panel.addEventListener('mouseenter', cancelHoverHide);
            panel.addEventListener('mouseleave', hideEquipComparison);
            panel.addEventListener('click', function (event) {
                if (event.target === panel && panel.classList.contains('is-equipment-modal')) hideEquipComparison(true);
            });
            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && panel.classList.contains('is-equipment-modal') && !panel.hidden) hideEquipComparison(true);
            });
        }
        return panel;
    }

    function cancelHoverHide() {
        if (hoverHideTimer) window.clearTimeout(hoverHideTimer);
        hoverHideTimer = 0;
    }

    function hideEquipComparison(immediate) {
        var panel = document.getElementById('bag-hover-compare-panel');
        if (!panel) return;
        if(immediate!==true && panel.dataset.pixelPinned==='true')return;
        cancelHoverHide();
        var close = function () {
            panel.hidden = true;
            delete panel.dataset.pixelPinned;
            panel.classList.remove('is-mobile-open');
            panel.classList.remove('is-equipment-modal');
            panel.setAttribute('aria-modal','false');
        };
        if (immediate === true) close();
        else hoverHideTimer = window.setTimeout(close, 140);
    }

    function renderCompareItem(item, title, emptyText, compareWith) {
        if (!item) {
            return `
                <div class="bag-compare-item is-empty">
                    <h3>${title}</h3>
                    <div class="bag-compare-empty">${emptyText}</div>
                </div>`;
        }

        var color = safeColor(item.color);
        var enhanceLevel = Math.min(15, Math.max(0, Math.floor(Number(item.enhance) || 0)));
        return `
            <div class="bag-compare-item${equipmentRarityClass(item)}" style="--item-color:${color};">
                <h3>${title}</h3>
                <div class="bag-compare-name">
                    <span>${SLOT_ICON[item.type] || '📦'}</span>
                    <strong style="color:${color};">${escapeHtml(item.name)}</strong>
                    ${enhanceLevel > 0 ? `<em>+${enhanceLevel}</em>` : ''}
                </div>
                <div class="bag-card-tags">
                    <span>${escapeHtml(slotLabel(item.type, item))}</span>
                    ${equipmentRarityBadges(item, color)}
                    ${item.setName ? `<span class="bag-set-tag">${escapeHtml(item.setName)}</span>` : ''}
                </div>
                <div class="bag-compare-score">評分 <strong>${equipmentScore(item)}</strong></div>
                <div class="bag-card-stats">${itemStatsHtml(item, compareWith)}</div>
            </div>`;
    }

    function positionHoverPanel(panel, sourceEl) {
        if (!sourceEl) return;
        if (panel.classList.contains('is-equipment-modal')) {
            panel.style.width = '';
            panel.style.left = '';
            panel.style.top = '';
            return;
        }
        var sourceRect = sourceEl.getBoundingClientRect();
        var viewportWidth = document.documentElement.clientWidth;
        var viewportHeight = document.documentElement.clientHeight;
        var isMobile = viewportWidth <= 700;
        if (isMobile) {
            panel.classList.add('is-mobile-open');
            panel.style.width = '';
            panel.style.left = '';
            panel.style.top = '';
            return;
        }
        panel.classList.remove('is-mobile-open');
        var panelWidth = Math.min(430, Math.max(340, viewportWidth - 32));
        panel.style.width = panelWidth + 'px';
        var preferLeft = sourceRect.right + panelWidth + 12 > viewportWidth;
        var left = preferLeft ? sourceRect.left - panelWidth - 12 : sourceRect.right + 12;
        left = Math.max(12, Math.min(left, viewportWidth - panelWidth - 12));
        var panelHeight = Math.min(panel.scrollHeight || 420, viewportHeight - 24);
        var top = Math.max(12, Math.min(sourceRect.top, viewportHeight - panelHeight - 12));
        panel.style.left = left + 'px';
        panel.style.top = top + 'px';
    }

    function currentSpecialItem(item) {
        if (!item) return null;
        if (item.type === 'companion') return getEquippedCompanionForCompare();
        if (item.type === 'pet') return getEquippedPetForCompare();
        if (item.type === 'card') return getEquippedCardsForCompare().filter(Boolean)[0] || null;
        if (EQUIPMENT_TYPES.includes(item.type)) {
            var targetSlot = SLOT_MAP[item.type] || item.type;
            return gameState.player.equipment && gameState.player.equipment[targetSlot];
        }
        return null;
    }

    function detailDescriptionRows(item) {
        if (isConsumableLike(item)) return ['<li class="bag-detail-note">' + escapeHtml(consumableDescription(item)) + '</li>'];
        if (SPECIAL_TYPES.includes(item.type)) {
            return describeSpecialItem(item).split(/<br\s*\/?\s*>/i).filter(Boolean).map(function (line) {
                return '<li class="bag-detail-note">' + line + '</li>';
            });
        }
        var rows = affixDetailRows(item);
        if (item.element && item.elementValue) {
            var elementName = (window.EquipmentElementSystem && window.EquipmentElementSystem.ELEMENTS[item.element] && window.EquipmentElementSystem.ELEMENTS[item.element].name) || '';
            var elementAffix = findEquipmentElementAffix(item);
            var elementDisplayName = elementAffix && elementAffix.name ? elementAffix.name : elementName;
            var elementDescription = window.EquipmentElementSystem
                ? window.EquipmentElementSystem.getElementDescription(item)
                : '';
            if (elementName) {
                rows.push('<li class="bag-detail-element"><span>' + escapeHtml(elementDisplayName) + '元素' + (elementDescription ? '<small>' + escapeHtml(elementDescription) + '</small>' : '') + '</span></li>');
            }
        }
        var description = item.description || item.desc || '';
        if (description) rows.push('<li class="bag-detail-note">' + escapeHtml(description) + '</li>');
        if (item.setName) rows.push('<li class="bag-detail-set"><span>套裝</span><strong>' + escapeHtml(item.setName) + '</strong></li>');
        return rows;
    }

    function getSetChecklistDefinition(setName) {
        var collections = [];
        if (typeof EQUIPMENT_SETS === 'object' && EQUIPMENT_SETS) collections.push.apply(collections, Object.values(EQUIPMENT_SETS));
        if (typeof EQUIPMENT_SETS_2 === 'object' && EQUIPMENT_SETS_2) collections.push.apply(collections, Object.values(EQUIPMENT_SETS_2));
        if (typeof REINCARNATION_SET === 'object' && REINCARNATION_SET) collections.push(REINCARNATION_SET);
        var standard = collections.find(function (set) { return set && set.setName === setName; });
        if (standard) return { name:setName, pieces:standard.items || [] };
        if (typeof ZODIAC_SETS !== 'object' || !ZODIAC_SETS) return null;
        var zodiac = Object.values(ZODIAC_SETS).find(function (set) { return set && (set.name === setName || set.fullName === setName); });
        if (!zodiac) return null;
        return {
            name:zodiac.name,
            pieces:Object.entries(zodiac.pieces || {}).map(function (entry) {
                return Object.assign({ setPiece:entry[0], type:entry[1].slot }, entry[1]);
            })
        };
    }

    function buildSetChecklist(item) {
        if (!item || !item.setName || !gameState.player || !gameState.player.equipment) return '';
        var definition = getSetChecklistDefinition(item.setName);
        if (!definition) return '';
        var equipment = gameState.player.equipment;
        var isTwoHanded = Boolean(window.EquipmentHandSystem && window.EquipmentHandSystem.isTwoHanded(equipment.weapon));
        var normalizeType = function (piece) {
            var type = piece.type || piece.slot || piece.setPiece;
            return type === 'helmet' ? 'head' : type === 'boots' ? 'feet' : type;
        };
        var fixedTypes = ['head','chest','gloves','legs','feet','ring','necklace','earring'];
        var pieces = definition.pieces;
        var weapon = pieces.find(function (piece) {
            if (normalizeType(piece) !== 'weapon') return false;
            var twoHand = piece.handedness === 'two_hand' || piece.setPiece === 'weapon_two_hand';
            return twoHand === isTwoHanded;
        }) || pieces.find(function (piece) { return normalizeType(piece) === 'weapon'; });
        var requirements = [];
        if (weapon) requirements.push({ piece:weapon, slot:'weapon', labelSuffix:isTwoHanded ? '（主手＋副手）' :'' });
        if (!isTwoHanded) {
            var shield = pieces.find(function (piece) { return normalizeType(piece) === 'shield'; });
            if (shield) requirements.push({ piece:shield, slot:'offhand', labelSuffix:'' });
        }
        fixedTypes.forEach(function (type) {
            var piece = pieces.find(function (candidate) { return normalizeType(candidate) === type; });
            if (piece) requirements.push({ piece:piece, slot:type, labelSuffix:'' });
        });
        var rows = requirements.map(function (requirement) {
            var equipped = equipment[requirement.slot];
            var matches = Boolean(equipped && equipped.setName === item.setName);
            if (requirement.slot === 'weapon') matches = matches && Boolean(window.EquipmentHandSystem.isTwoHanded(equipped)) === isTwoHanded;
            var name = requirement.piece.name || requirement.piece.baseName || requirement.piece.setPiece || requirement.slot;
            return '<li class="' + (matches ? 'is-equipped' :'is-missing') + '"><span>' + (matches ? '✓' :'○') + '</span><strong>' + escapeHtml(name + requirement.labelSuffix) + '</strong></li>';
        }).join('');
        var counts = typeof calculateEquippedSetSlots === 'function' ? calculateEquippedSetSlots(equipment) : {};
        var count = Math.min(Number(counts[item.setName]) || 0, SET_BONUS_THRESHOLDS[2]);
        var pathLabel = isTwoHanded ? '雙手攻勢' :'單手守勢';
        return '<section class="bag-detail-section bag-detail-set-checklist"><h4>套裝收集 <span>' + count + '/' + SET_BONUS_THRESHOLDS[2] + '</span><em>' + pathLabel + '</em></h4><ul>' + rows + '</ul></section>';
    }

    function currentItemSummary(current) {
        if (!current) return '<div class="bag-detail-current is-empty"><span>當前裝備</span><strong>此位置尚未裝備</strong></div>';
        var color = safeColor(current.color, safeColor(rarityColor(current.rarity, '#d6a84c')));
        var stats = detailRows(current).slice(0, 3).map(function (row) { return row.replace(/^<li>|<\/li>$/g, ''); }).join('<i></i>');
        return '<div class="bag-detail-current" style="--current-color:' + escapeHtml(color) + ';"><span>當前裝備</span><strong>' + escapeHtml(current.name || '已裝備項目') + '</strong><div>' + stats + '</div></div>';
    }

    function renderEquipmentComparisonColumn(item, label) {
        if (!item) {
            return '<div class="bag-equipment-compare-card is-empty"><span>' + escapeHtml(label) + '</span><strong>此部位尚未裝備</strong></div>';
        }
        var color = safeColor(item.color, safeColor(rarityColor(item.rarity, '#d6a84c')));
        return '<div class="bag-equipment-compare-card" style="--compare-color:' + escapeHtml(color) + ';">' +
            '<span>' + escapeHtml(label) + '</span>' +
            '<strong>' + compactItemName(item) + '</strong>' +
            '<b>戰力 ' + equipmentScore(item) + '</b>' +
            '<ul>' + detailRows(item).slice(0, 4).join('') + '</ul>' +
        '</div>';
    }

    function renderEquipmentDetailCard(item, current) {
        var color = safeColor(item.color, safeColor(rarityColor(item.rarity, '#d6a84c')));
        var image = itemArt(item);
        var enhance = Math.min(15, Math.max(0, Math.floor(Number(item.enhance) || 0)));
        var rarity = rarityText(item.rarity, item.rarityLabel || '裝備');
        var stats = detailRows(item,current);
        var descriptions = detailDescriptionRows(item);
        var score = equipmentScore(item);
        var currentScore = current ? equipmentScore(current) : 0;
        var scoreDelta = score - currentScore;
        var sellPrice = typeof getInventorySellPrice === 'function' ? getInventorySellPrice(item) : 1;
        return '<article class="bag-equipment-detail-card' + equipmentRarityClass(item) + '" style="--item-color:' + escapeHtml(color) + ';">' +
            '<button type="button" class="bag-detail-close" aria-label="關閉裝備詳情" onclick="hideEquipComparison(true)">×</button>' +
            '<header class="bag-equipment-hero">' +
                '<div class="bag-equipment-art">' + (image ? '<img src="' + escapeHtml(image) + '" alt="">' : '<span>' + escapeHtml(luxIcon(item.type, '物')) + '</span>') + (enhance > 0 ? '<em>+' + enhance + '</em>' : '') + '</div>' +
                '<div class="bag-equipment-identity"><div class="bag-detail-title">' + compactItemName(item) + '</div>' +
                    '<p class="equipment-badge-row">' + equipmentRarityBadges(item, color) + '</p>' +
                    '<dl><div><dt>類型</dt><dd>' + escapeHtml(slotLabel(item.type, item)) + '</dd></div><div><dt>品階</dt><dd>' + escapeHtml(rarity) + '</dd></div>' +
                    '<div><dt>等級</dt><dd>Lv.' + Math.max(1, Math.floor(Number(item.levelRequirement || item.requiredLevel || item.level) || 1)) + '</dd></div></dl>' +
                '</div>' +
            '</header>' +
            '<div class="bag-equipment-power"><span>⚔ 戰力</span><strong>' + score + '</strong></div>' +
            '<div class="bag-equipment-stat-columns">' +
                '<section class="bag-detail-section"><h4>基礎屬性</h4><ul class="bag-detail-list">' + (stats.join('') || '<li class="bag-detail-note">無額外基礎屬性</li>') + '</ul></section>' +
                '<section class="bag-detail-section"><h4>詞條屬性</h4><ul class="bag-detail-list is-effects">' + (descriptions.join('') || '<li class="bag-detail-note">無額外詞條</li>') + '</ul></section>' +
            '</div>' +
            '<section class="bag-equipment-comparison"><h4>裝備對比</h4><div class="bag-equipment-compare-grid">' +
                renderEquipmentComparisonColumn(current, '目前裝備') +
                '<div class="bag-equipment-delta ' + (scoreDelta > 0 ? 'is-better' : scoreDelta < 0 ? 'is-worse' : 'is-same') + '"><span>戰力差異</span><strong>' + (scoreDelta > 0 ? '+' : '') + scoreDelta + '</strong></div>' +
                renderEquipmentComparisonColumn(item, '本裝備') +
            '</div></section>' +
            buildSetChecklist(item) +
            '<footer class="bag-equipment-footer"><div class="bag-equipment-price">售價 <strong>' + sellPrice + '</strong></div><div class="bag-detail-actions">' + detailActions(item) + '</div></footer>' +
        '</article>';
    }

    function showBagItemDetails(actionToken, sourceEl) {
        var rawItem = findBagActionItem(actionToken);
        if (!rawItem) return;
        var normalizedItem = SPECIAL_TYPES.includes(rawItem.type) ? normalizeSpecialItem(rawItem) : rawItem;
        if (!normalizedItem) return;
        var item = Object.assign({}, normalizedItem, { actionToken: String(actionToken) });
        var panel = ensureHoverPanel(sourceEl);
        var isEquipment = EQUIPMENT_TYPES.includes(item.type);
        panel.classList.toggle('is-equipment-modal',isEquipment);
        panel.setAttribute('role',isEquipment ? 'dialog' :'tooltip');
        panel.setAttribute('aria-modal',isEquipment ? 'true' :'false');
        var current = currentSpecialItem(item);
        var color = safeColor(item.color, safeColor(rarityColor(item.rarity, '#d6a84c')));
        var stats = isConsumableLike(item) ? [] : detailRows(item, current);
        var descriptions = detailDescriptionRows(item);
        var setChecklist = buildSetChecklist(item);
        var metaLabel = isConsumableLike(item) ? '消耗品' : (SPECIAL_LABEL[item.type] || slotLabel(item.type, item));
        var rarity = rarityText(item.rarity, item.rarityLabel || '凡品');
        var image = itemArt(item);
        if (isEquipment) {
            panel.innerHTML = renderEquipmentDetailCard(item, current);
            cancelHoverHide();
            panel.hidden = false;
            positionHoverPanel(panel, sourceEl);
            return;
        }
        panel.innerHTML = '<div class="bag-detail-head' + ' is-' + getBagItemCategory(item) + (EQUIPMENT_TYPES.includes(item.type) ? equipmentRarityClass(item) : '') + '" style="--item-color:' + escapeHtml(color) + ';">' +
            (image ? '<img src="' + escapeHtml(image) + '" alt="">' : '<span class="bag-detail-glyph">' + escapeHtml(luxIcon(item.type, '物')) + '</span>') +
            '<div><div class="bag-detail-title">' + compactItemName(item) + '</div><p class="equipment-badge-row"><span>' + escapeHtml(metaLabel) + '</span>' + (EQUIPMENT_TYPES.includes(item.type) ? equipmentRarityBadges(item, color) : '<strong>' + escapeHtml(rarity) + '</strong>') + ((Number(item.enhance) || 0) > 0 ? '<em>+' + item.enhance + '</em>' : '') + '</p></div>' +
            '<button type="button" class="bag-detail-close" aria-label="關閉道具資訊" onclick="hideEquipComparison(true)">×</button></div>' +
            (!isConsumableLike(item) ? currentItemSummary(current) : '') +
            (stats.length ? '<section class="bag-detail-section"><h4>基本屬性</h4><ul class="bag-detail-list">' + stats.join('') + '</ul></section>' : '') +
            (descriptions.length ? '<section class="bag-detail-section"><h4>道具效果</h4><ul class="bag-detail-list is-effects">' + descriptions.join('') + '</ul></section>' : '') +
            setChecklist +
            (isConsumableLike(item) ? '<div class="bag-detail-quantity">持有數量 <strong>' + (item.quantity || 1) + '</strong></div>' : '') +
            '<div class="bag-detail-actions">' + detailActions(item) + '</div>';
        cancelHoverHide();
        panel.hidden = false;
        positionHoverPanel(panel, sourceEl);
    }

    function bindHoverPreview(tile, show, isEquipmentTile) {
        if (isEquipmentTile || window.PixelLife?.active) return;
        tile.addEventListener('mouseenter', show);
        tile.addEventListener('mouseleave', hideEquipComparison);
        tile.addEventListener('focusin', show);
        tile.addEventListener('focusout', function (event) {
            if (!event.relatedTarget || !tile.contains(event.relatedTarget)) hideEquipComparison();
        });
    }

    function bindCompactItemEvents() {
        Array.from(document.querySelectorAll('#bag-items .bag-compact-item')).forEach(function (tile) {
            if (tile.dataset.detailBound === '1') return;
            tile.dataset.detailBound = '1';
            var show = function () { showBagItemDetails(tile.dataset.bagDetailToken, tile); };
            var tileItem = findBagActionItem(tile.dataset.bagDetailToken);
            var isEquipmentTile = !!(tileItem && EQUIPMENT_TYPES.includes(tileItem.type));
            bindHoverPreview(tile, show, isEquipmentTile);
            tile.addEventListener('click', function (event) {
                if (event.target.closest('button')) return;
                show();
                if(window.PixelLife?.active)ensureHoverPanel(tile).dataset.pixelPinned='true';
            });
            tile.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    show();
                    if(window.PixelLife?.active)ensureHoverPanel(tile).dataset.pixelPinned='true';
                }
            });
        });
    }

    function bindEquipmentPreviewEvents() {
        var cards = document.querySelectorAll('.bag-card-equipment');
        cards.forEach(function (card) {
            if (card.dataset.previewBound === '1') return;
            card.dataset.previewBound = '1';
            card.addEventListener('mouseenter', function () {
                window.previewEquipComparison(card.dataset.itemId, card.dataset.targetSlot, card);
            });
            card.addEventListener('focusin', function () {
                window.previewEquipComparison(card.dataset.itemId, card.dataset.targetSlot, card);
            });
            card.addEventListener('mouseleave', hideEquipComparison);
            card.addEventListener('focusout', hideEquipComparison);
        });
    }

    function previewFromCard(card) {
        if (!card) return;
        window.previewEquipComparison(card.dataset.itemId, card.dataset.targetSlot, card);
    }

    function installPreviewDelegation() {
        if (document.documentElement.dataset.bagPreviewDelegated === '1') return;
        document.documentElement.dataset.bagPreviewDelegated = '1';

        document.addEventListener('mouseover', function (event) {
            var card = event.target.closest && event.target.closest('.bag-card-equipment');
            if (card && card.dataset.itemId) {
                previewFromCard(card);
            }
        });

        document.addEventListener('mouseout', function (event) {
            var card = event.target.closest && event.target.closest('.bag-card-equipment');
            if (!card) return;
            if (event.relatedTarget && card.contains(event.relatedTarget)) return;
            hideEquipComparison();
        });

        document.addEventListener('focusin', function (event) {
            var card = event.target.closest && event.target.closest('.bag-card-equipment');
            if (card) previewFromCard(card);
        });

        document.addEventListener('focusout', function (event) {
            var card = event.target.closest && event.target.closest('.bag-card-equipment');
            if (!card) return;
            if (event.relatedTarget && card.contains(event.relatedTarget)) return;
            hideEquipComparison();
        });
    }

    function markPreviewTarget(el, source, kind, itemId) {
        if (!el || itemId == null) return;
        el.classList.add('bag-card-equipment', 'bag-external-preview-card');
        el.tabIndex = 0;
        el.dataset.itemId = String(itemId);
        el.dataset.targetSlot = kind;
        el.dataset.compareKind = kind;
        el.dataset.compareSource = source;
    }

    function decorateCompanionCompareCards() {
        var list = document.getElementById('companion-list');
        if (!list || !gameState.companions) return;
        var owned = (gameState.companions.owned || []).filter(function (entry) {
            var id = typeof entry === 'string' ? entry : entry.id;
            return id && typeof ZODIAC_COMPANIONS !== 'undefined' && ZODIAC_COMPANIONS[id];
        });
        var cards = Array.from(list.children).filter(function (el) { return el.querySelector && el.querySelector('button'); });
        cards.forEach(function (el, index) {
            var entry = owned[index];
            if (!entry) return;
            markPreviewTarget(el, 'companion', 'companion', typeof entry === 'string' ? entry : entry.id);
        });
    }

    function decoratePetCompareCards() {
        var list = document.getElementById('pet-collection-list');
        if (!list || !gameState.pets) return;
        var pets = gameState.pets.collection || [];
        var cards = Array.from(list.children).filter(function (el) { return el.querySelector && el.querySelector('button'); });
        cards.forEach(function (el, index) {
            var pet = pets[index];
            if (pet) markPreviewTarget(el, 'pet', 'pet', pet.instanceId);
        });
    }

    function decorateCardCompareCards() {
        var list = document.getElementById('card-collection-display');
        if (!list || !gameState.cards) return;
        var ordered = [];
        var byRarity = {};
        (gameState.cards.collection || []).forEach(function (card) {
            if (typeof CARDS === 'undefined' || !CARDS[card.id]) return;
            var rarity = CARDS[card.id].rarity;
            if (!byRarity[rarity]) byRarity[rarity] = [];
            byRarity[rarity].push(card);
        });
        ['Eternal', 'Legendary', 'Epic', 'Rare', 'Fine', 'Common'].forEach(function (rarity) {
            if (byRarity[rarity]) ordered = ordered.concat(byRarity[rarity]);
        });
        var cards = Array.from(list.querySelectorAll('button[onclick*="Card("]')).map(function (button) {
            var node = button.parentElement;
            while (node && node !== list) {
                if ((node.getAttribute('style') || '').includes('border:2px solid')) return node;
                node = node.parentElement;
            }
            return null;
        }).filter(function (el, index, arr) { return el && arr.indexOf(el) === index; });
        cards.forEach(function (el, index) {
            var card = ordered[index];
            if (card) markPreviewTarget(el, 'card', 'card', card.uuid);
        });
    }

    function wrapRenderer(name, decorator) {
        var original = window[name];
        if (typeof original !== 'function' || original.__bagCompareWrapped) return;
        window[name] = function () {
            var result = original.apply(this, arguments);
            setTimeout(decorator, 0);
            return result;
        };
        window[name].__bagCompareWrapped = true;
    }

    function installExternalCompareDecorators() {
        wrapRenderer('updateCompanionList', decorateCompanionCompareCards);
        wrapRenderer('updatePetCollectionList', decoratePetCompareCards);
        wrapRenderer('updateCardCollectionDisplay', decorateCardCompareCards);
        setTimeout(function () {
            decorateCompanionCompareCards();
            decoratePetCompareCards();
            decorateCardCompareCards();
        }, 0);
    }

    function renderBag() {
        var itemsEl = document.getElementById('bag-items');
        if (!itemsEl) return;
        gameState.inventory = (gameState.inventory || []).filter(function (item) { return item != null; });
        gameState.inventory.forEach(function (item) {
            normalizeLegacyEquipmentItem(item);
            if (item && !item.id) item.id = Date.now() + Math.random();
        });
        if (window.InventoryUtils) gameState.inventory = window.InventoryUtils.mergeStackableItems(gameState.inventory);
        resetBagActionItems();
        var bagCountEl = document.getElementById('bag-count');
        if (bagCountEl) bagCountEl.textContent = gameState.inventory.length + '/' + (gameState.maxInventory || 50);
        hideEquipComparison();
        renderBagCategoryTabs(itemsEl, gameState.inventory);

        if (gameState.inventory.length === 0) {
            itemsEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><div class="empty-state-text">背包是空的<br>探索世界來獲取物品吧！</div></div>';
            return;
        }

        var visibleItems = activeBagCategory === 'all'
            ? gameState.inventory
            : gameState.inventory.filter(function (item) { return getBagItemCategory(item) === activeBagCategory; });

        if (visibleItems.length === 0) {
            itemsEl.innerHTML = '<div class="empty-state"><div class="empty-state-icon">空</div><div class="empty-state-text">這個分類目前沒有道具</div></div>';
            return;
        }

        itemsEl.innerHTML = visibleItems.map(function (item) {
            if (!item || !item.type) return '';
            var actionToken = registerBagActionItem(item);
            if (isConsumableLike(item)) {
                if (item.type !== 'consumable') item.type = 'consumable';
                return renderConsumable(item, actionToken);
            }
            if (SPECIAL_TYPES.includes(item.type)) return renderSpecial(item, actionToken);
            return renderEquipment(item, actionToken);
        }).join('');
        bindCompactItemEvents();
        bindEquipmentPreviewEvents();
    }

    function findInventoryItem(itemId) {
        return (gameState.inventory || []).find(function (i) { return i && String(i.id) === String(itemId); });
    }

    function getEquippedCompanionForCompare() {
        if (typeof getActiveCompanion === 'function') return normalizeCompanion(getActiveCompanion());
        var activeId = gameState.companions && gameState.companions.active;
        if (!activeId || typeof ZODIAC_COMPANIONS === 'undefined') return null;
        var owned = (gameState.companions.owned || []).find(function (entry) {
            return String((typeof entry === 'string' ? entry : entry.id)) === String(activeId);
        }) || {};
        return normalizeCompanion(Object.assign({}, ZODIAC_COMPANIONS[activeId], owned, { id: activeId }));
    }

    function getEquippedPetForCompare() {
        if (typeof getEquippedPet === 'function') return normalizePet(getEquippedPet());
        var equippedId = gameState.pets && gameState.pets.equipped;
        if (!equippedId) return null;
        return normalizePet((gameState.pets.collection || []).find(function (pet) { return String(pet.instanceId) === String(equippedId); }));
    }

    function getEquippedCardsForCompare() {
        if (!gameState.cards || !gameState.cards.collection) return [];
        return [gameState.cards.slot1, gameState.cards.slot2].map(function (uuid) {
            if (!uuid) return null;
            return normalizeCard(gameState.cards.collection.find(function (card) { return String(card.uuid) === String(uuid); }));
        });
    }

    function getPreviewItem(itemId, source, kind) {
        if (source === 'companion') {
            var companionOwned = (gameState.companions && gameState.companions.owned || []).find(function (entry) {
                return String((typeof entry === 'string' ? entry : entry.id)) === String(itemId);
            });
            return normalizeCompanion(Object.assign({}, companionOwned || {}, { id: itemId }));
        }
        if (source === 'pet') {
            return normalizePet((gameState.pets && gameState.pets.collection || []).find(function (pet) { return String(pet.instanceId) === String(itemId); }));
        }
        if (source === 'card') {
            return normalizeCard((gameState.cards && gameState.cards.collection || []).find(function (card) { return String(card.uuid) === String(itemId); }));
        }
        var item = findInventoryItem(itemId);
        if (!item) return null;
        return SPECIAL_TYPES.includes(item.type) ? normalizeSpecialItem(item) : item;
    }

    function comparisonForAny(item, current) {
        var next = SPECIAL_TYPES.includes(item && item.type) ? specialScore(item) : equipmentScore(item);
        var currentScore = SPECIAL_TYPES.includes(current && current.type) ? specialScore(current) : equipmentScore(current);
        var diff = next - currentScore;
        return {
            diff: diff,
            cls: diff > 0 ? 'is-better' : diff < 0 ? 'is-worse' : 'is-same',
            label: diff > 0 ? '+' + diff : String(diff)
        };
    }

    function renderSpecialCompareItem(item, title, emptyText) {
        if (!item) {
            return `
                <div class="bag-compare-item is-empty">
                    <h3>${title}</h3>
                    <div class="bag-compare-empty">${emptyText}</div>
                </div>`;
        }
        var color = safeColor(item.color, safeColor(rarityColor(item.rarity)));
        return `
            <div class="bag-compare-item" style="--item-color:${color};">
                <h3>${title}</h3>
                <div class="bag-compare-name">
                    <span>${SLOT_ICON[item.type] || '📦'}</span>
                    <strong style="color:${color};">${escapeHtml(item.name)}</strong>
                    ${item.level ? `<em>Lv.${item.level}</em>` : ''}
                </div>
                <div class="bag-card-tags">
                    <span>${escapeHtml(SPECIAL_LABEL[item.type] || slotLabel(item.type, item))}</span>
                    <span style="border-color:${color};color:${color};">${escapeHtml(rarityText(item.rarity, SPECIAL_LABEL[item.type] || '預覽'))}</span>
                </div>
                <div class="bag-compare-score">評分 <strong>${specialScore(item)}</strong></div>
                <div class="bag-card-stats">${describeSpecialItem(item)}</div>
            </div>`;
    }

    function renderCurrentCardsCompare() {
        var cards = getEquippedCardsForCompare();
        if (!cards[0] && !cards[1]) {
            return renderSpecialCompareItem(null, '當前裝備', '目前未裝備卡牌');
        }
        var rows = cards.map(function (card, index) {
            if (!card) return '<div class="bag-current-slot">槽位 ' + (index + 1) + '：空</div>';
            var color = safeColor(card.color, safeColor(rarityColor(card.rarity, '#b388ff'), '#b388ff'));
            return '<div class="bag-current-slot"><strong style="color:' + color + ';">槽位 ' + (index + 1) + '：' + escapeHtml(card.name) + '</strong><span>Lv.' + (card.level || 1) + ' / 評分 ' + specialScore(card) + '</span></div>';
        }).join('');
        return `
            <div class="bag-compare-item" style="--item-color:#b388ff;">
                <h3>當前裝備</h3>
                <div class="bag-card-stats">${rows}</div>
            </div>`;
    }

    function showSpecialComparison(item, sourceEl) {
        var current = null;
        var comparison = { cls: 'is-same', label: '預覽' };
        var panelTitle = (SPECIAL_LABEL[item.type] || '項目') + '比較';
        var currentHtml = '';
        if (item.type === 'companion') {
            current = getEquippedCompanionForCompare();
            comparison = comparisonForAny(item, current);
            currentHtml = renderSpecialCompareItem(current, '當前裝備', '目前未裝備隨從');
        } else if (item.type === 'pet') {
            current = getEquippedPetForCompare();
            comparison = comparisonForAny(item, current);
            currentHtml = renderSpecialCompareItem(current, '當前裝備', '目前未裝備靈獸');
        } else if (item.type === 'card') {
            currentHtml = renderCurrentCardsCompare();
            comparison = { cls: 'is-same', label: '槽位預覽' };
        }
        var panel = ensureHoverPanel(sourceEl);
        if (!panel) return;
        panel.innerHTML = `
            <div class="bag-compare-panel-head">
                <div>
                    <div class="bag-compare-panel-title">${panelTitle}</div>
                    <div class="bag-compare-panel-sub">差值 <strong class="${comparison.cls}">${comparison.label}</strong></div>
                </div>
            </div>
            <div class="bag-compare-grid">
                ${currentHtml}
                ${renderSpecialCompareItem(item, '預覽裝備', '找不到要預覽的項目')}
            </div>`;
        panel.hidden = false;
        positionHoverPanel(panel, sourceEl);
    }

    window.previewEquipComparison = function (itemId, targetSlot, sourceEl) {
        var source = sourceEl && sourceEl.dataset ? sourceEl.dataset.compareSource : 'inventory';
        var kind = sourceEl && sourceEl.dataset ? sourceEl.dataset.compareKind : '';
        var item = getPreviewItem(itemId, source, kind);
        if (!item) return;
        if (SPECIAL_TYPES.includes(item.type)) {
            showSpecialComparison(item, sourceEl);
            return;
        }
        var current = gameState.player.equipment && gameState.player.equipment[targetSlot];
        var comparison = comparisonFor(item, current);
        var panel = ensureHoverPanel(sourceEl);
        if (!panel) return;
        panel.innerHTML = `
            <div class="bag-compare-panel-head">
                <div>
                    <div class="bag-compare-panel-title">裝備比較</div>
                    <div class="bag-compare-panel-sub">差值 <strong class="${comparison.cls}">${comparison.label}</strong></div>
                </div>
            </div>
            <div class="bag-compare-grid">
                ${renderCompareItem(current, '當前裝備', '此部位目前未裝備', item)}
                ${renderCompareItem(item, '預覽裝備', '找不到要裝備的物品', current)}
            </div>`;
        panel.hidden = false;
        positionHoverPanel(panel, sourceEl);
    };

    window.hideEquipComparison = hideEquipComparison;

    window.openBagModal = function () {
        if (window.PixelJourney?.active) { window.PixelJourney.refresh(); return; }
        var modal = document.getElementById('bag-modal');
        if (!modal) return;
        renderBag();
        modal.style.display = 'flex';
        modal.classList.add('active');
    };

    window.closeBagModal = function () {
        var modal = document.getElementById('bag-modal');
        if (!modal) return;
        modal.classList.remove('active');
        modal.style.display = 'none';
        hideEquipComparison(true);
    };

    window.useBagConsumableByToken = function (token) {
        var item = findBagActionItem(token);
        var result=item && typeof useConsumable === 'function' ? useConsumable(item.id) : false;
        if(window.PixelLife?.active)hideEquipComparison(true);
        return result;
    };

    window.quickEquipBagItemByToken = function (token) {
        var item = findBagActionItem(token);
        var targetSlot = item && SLOT_MAP[item.type];
        var result=item && targetSlot ? window.quickEquipItem(item.id, targetSlot) : false;
        if(result && window.PixelLife?.active)hideEquipComparison(true);
        return result;
    };

    window.enhanceBagEquipmentByToken = function (token) {
        var item = findBagActionItem(token);
        return item ? window.enhanceBagEquipment(item.id) : false;
    };

    window.reforgeBagEquipmentByToken = function (token) {
        var item = findBagActionItem(token);
        return item ? window.reforgeBagEquipment(item.id) : false;
    };

    window.sellBagItemByToken = function (token) {
        var item = findBagActionItem(token);
        return item ? window.sellBagItem(item.id) : false;
    };

    window.salvageBagItemByToken = function (token) {
        var item = findBagActionItem(token);
        return item ? window.salvageBagItem(item.id) : false;
    };

    window.quickEquipBagSpecialItemByToken = function (token, kind, slotNum) {
        var item = findBagActionItem(token);
        return item ? window.quickEquipSpecialItem(item.id, kind, slotNum) : false;
    };

    window.quickEquipItem = function (itemId, targetSlot) {
        if (typeof window.safeQuickEquipItem !== 'function') return false;
        var equipped = window.safeQuickEquipItem(itemId, targetSlot);
        if (equipped) renderBag();
        return equipped;
    };

    window.sellBagItem = function (itemId) {
        var item = findInventoryItem(itemId);
        if (!item || typeof sellInventoryItem !== 'function') return;
        var price = typeof getInventorySellPrice === 'function' ? getInventorySellPrice(item) : 1;
        var quantityText = isConsumableLike(item) && (Number(item.quantity) || 1) > 1 ? ' 1 個' : '';
        if (!window.confirm('確定要賣出 ' + item.name + quantityText + '，獲得 ' + price + ' 靈石嗎？')) return;
        hideEquipComparison(true);
        if (sellInventoryItem(itemId, 1)) renderBag();
    };

    window.salvageBagItem = function (itemId) {
        var item = findInventoryItem(itemId);
        if (!item || !EQUIPMENT_TYPES.includes(item.type) || typeof salvageItem !== 'function') return;
        var rarity = typeof RARITIES !== 'undefined' ? RARITIES.find(function (entry) { return entry.id === item.rarity; }) : null;
        var shardText = rarity ? '，獲得 ' + rarity.shards + ' 個裝備碎片' : '';
        if (!window.confirm('確定要分解 ' + item.name + shardText + '嗎？')) return;
        hideEquipComparison(true);
        if (salvageItem(itemId, { keepBag: true })) renderBag();
    };

    window.quickEquipSpecialItem = function (itemId, kind, slotNum) {
        var itemIndex = gameState.inventory.findIndex(function (i) { return i && String(i.id) === String(itemId); });
        if (itemIndex < 0) return;
        var item = gameState.inventory[itemIndex];
        var special = normalizeSpecialItem(item);
        var changed = false;

        if (kind === 'companion' && special && special.id) {
            if (typeof obtainCompanion === 'function') obtainCompanion(special.id);
            if (typeof equipCompanion === 'function') changed = equipCompanion(special.id) !== false;
        } else if (kind === 'pet' && special && special.id) {
            if (typeof equipPet === 'function') changed = equipPet(String(special.id)) !== false;
        } else if (kind === 'card') {
            var cardUuid = special && special.uuid;
            if (typeof getCard === 'function' && special && special.id && !(gameState.cards && gameState.cards.collection || []).some(function (card) { return String(card.uuid) === String(cardUuid); })) {
                var beforeCount = (gameState.cards && gameState.cards.collection || []).length;
                getCard(special.id);
                var newCards = (gameState.cards && gameState.cards.collection || []);
                if (newCards.length > beforeCount) cardUuid = newCards[newCards.length - 1].uuid;
            }
            if (typeof equipCard === 'function' && cardUuid) changed = equipCard(Number(cardUuid), slotNum || 1) !== false;
        }

        if (changed) {
            gameState.inventory.splice(itemIndex, 1);
            if (typeof recalculateStats === 'function') recalculateStats();
            if (typeof updateUI === 'function') updateUI();
            if (typeof saveGame === 'function') saveGame();
            renderBag();
        }
    };

    function isBagOpen() {
        var modal = document.getElementById('bag-modal');
        return !!modal && modal.classList.contains('active') && getComputedStyle(modal).display !== 'none';
    }

    window.enhanceBagEquipment = function (itemId) {
        if (typeof enhanceEquipment !== 'function') return;
        var result = enhanceEquipment(itemId);
        if (isBagOpen()) setTimeout(renderBag, 0);
        return result;
    };

    window.reforgeBagEquipment = function (itemId) {
        if (typeof reforgeEquipment !== 'function') return;
        var result = typeof requestReforgeEquipment === 'function' ? requestReforgeEquipment(itemId) : reforgeEquipment(itemId);
        if (isBagOpen()) setTimeout(renderBag, 0);
        return result;
    };

    window.__renderEnhancedBag = renderBag;
    installPreviewDelegation();
    installExternalCompareDecorators();
})();
