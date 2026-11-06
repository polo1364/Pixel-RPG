(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    function directPanelChild(panel, selector) {
        var el = document.querySelector(selector);
        if (!el) return null;
        while (el && el.parentElement !== panel) el = el.parentElement;
        return el || null;
    }

    function findHeading(panel, text) {
        var headings = panel.querySelectorAll('h2');
        for (var i = 0; i < headings.length; i++) {
            if ((headings[i].textContent || '').indexOf(text) !== -1) return headings[i];
        }
        return null;
    }

    function makeSection(key, title, heading, contentNodes, collapsed) {
        if (!heading || !contentNodes.length) return;

        var section = document.createElement('section');
        section.className = 'left-collapsible-section';
        section.dataset.section = key;

        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'left-section-toggle';
        toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggle.innerHTML = '<span>' + title + '</span><span class="left-section-chevron">⌄</span>';

        var body = document.createElement('div');
        body.className = 'left-section-body';
        body.hidden = !!collapsed;

        section.appendChild(toggle);
        section.appendChild(body);
        heading.parentElement.insertBefore(section, heading);
        heading.remove();

        contentNodes.forEach(function (node) {
            if (node) body.appendChild(node);
        });

        if (collapsed) section.classList.add('is-collapsed');

        toggle.addEventListener('click', function () {
            if (window.UIMotion && typeof window.UIMotion.toggleLeftSection === 'function') {
                window.UIMotion.toggleLeftSection(section, toggle, body);
                return;
            }
            var isOpen = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            body.hidden = isOpen;
            section.classList.toggle('is-collapsed', isOpen);
        });
    }

    function makeSectionAfter(key, title, anchor, contentNodes, collapsed) {
        if (!anchor || !contentNodes.length) return;

        var section = document.createElement('section');
        section.className = 'left-collapsible-section';
        section.dataset.section = key;

        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'left-section-toggle';
        toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggle.innerHTML = '<span>' + title + '</span><span class="left-section-chevron">⌄</span>';

        var body = document.createElement('div');
        body.className = 'left-section-body';
        body.hidden = !!collapsed;

        section.appendChild(toggle);
        section.appendChild(body);
        anchor.parentElement.insertBefore(section, anchor.nextSibling);
        contentNodes.forEach(function (node) {
            if (node) body.appendChild(node);
        });

        if (collapsed) section.classList.add('is-collapsed');

        toggle.addEventListener('click', function () {
            if (window.UIMotion && typeof window.UIMotion.toggleLeftSection === 'function') {
                window.UIMotion.toggleLeftSection(section, toggle, body);
                return;
            }
            var isOpen = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            body.hidden = isOpen;
            section.classList.toggle('is-collapsed', isOpen);
        });
    }

    function decorateResourceImages(panel) {
        if (!panel || !window.ItemCardUI || typeof window.ItemCardUI.itemArtImage !== 'function') return;
        var resources = [
            { valueId: 'player-gold', label: '靈石', art: 'spirit-stone' },
            { valueId: 'player-shards', label: '碎片', art: 'equipment-fragment' },
            { valueId: 'player-enhance-stone', label: '強化石', art: 'enhance-stone' },
            { valueId: 'player-reforge-stone', label: '重鑄石', art: 'reforge-stone' }
        ];
        resources.forEach(function (resource) {
            var valueEl = document.getElementById(resource.valueId);
            var card = valueEl && valueEl.closest ? valueEl.closest('.resource') : null;
            if (!card || card.dataset.resourceImageApplied === '1') return;
            var labelEl = card.querySelector('div:first-child');
            if (!labelEl) return;
            card.dataset.resourceImageApplied = '1';
            labelEl.classList.add('resource-label-with-image');
            labelEl.innerHTML = '<img class="resource-item-icon" src="' + window.ItemCardUI.attr(window.ItemCardUI.itemArtImage(resource.art)) + '" alt="' + window.ItemCardUI.attr(resource.label) + '"><span>' + window.ItemCardUI.esc(resource.label) + '</span>';
        });
    }

    function esc(value) {
        if (window.ItemCardUI && typeof window.ItemCardUI.esc === 'function') {
            return window.ItemCardUI.esc(value == null ? '' : String(value));
        }
        var node = document.createElement('div');
        node.textContent = value == null ? '' : String(value);
        return node.innerHTML;
    }

    function rarityLabel(rarity) {
        return typeof window.getRarityLabel === 'function' ? window.getRarityLabel(rarity) : (rarity || '未知');
    }

    function rarityColor(rarity) {
        return typeof window.getRarityColor === 'function' ? window.getRarityColor(rarity) : '#b8b8b8';
    }

    function statLabel(stat) {
        var labels = {
            atk: '攻擊', def: '防禦', hp: '氣血', crit: '暴擊率', critDmg: '暴擊傷害',
            dmgRed: '減傷', lifeSteal: '吸血', armorPen: '無視防禦', bossDmg: '魔尊傷害',
            goldBonus: '靈石加成', expBonus: '歷練加成', hpRegen: '氣血回復', luck: '幸運'
        };
        return labels[stat] || stat || '效果';
    }

    function cardEffectText(cardData) {
        var effect = cardData && cardData.effect || {};
        var rows = [];
        if (effect.stat) rows.push(statLabel(effect.stat) + ' +' + effect.value + '%');
        (effect.stats || []).forEach(function (entry) {
            rows.push(statLabel(entry.stat) + ' +' + entry.value + '%');
        });
        return rows.join('、') || cardData.description || '無額外效果';
    }

    function renderLeftCompanionSummary() {
        var host = document.getElementById('companion-display');
        var content = document.getElementById('companion-info');
        if (!host || !content || typeof gameState === 'undefined' || !gameState.companions) return;
        var companion = typeof getActiveCompanion === 'function' ? getActiveCompanion() : null;
        var equipmentId = gameState.companions.equipment;
        var owned = companion && (gameState.companions.owned || []).find(function (entry) {
            return (typeof entry === 'string' ? entry : entry.id) === companion.id;
        });
        var level = companion ? companion.level || (owned && owned.level) || 1 : 0;
        var exp = owned && typeof owned === 'object' ? owned.exp || 0 : 0;
        var expToNext = owned && typeof owned === 'object' ? owned.expToNext || 100 : 100;
        var signature = [companion && companion.id, level, exp, expToNext, equipmentId].join('|');
        if (content.dataset.leftSummarySignature === signature) return;
        content.dataset.leftSummarySignature = signature;
        host.classList.add('left-companion-summary');
        content.classList.add('left-companion-summary-content');

        if (!companion) {
            content.innerHTML = '<div class="left-summary-empty"><span>尚未派遣隨從</span><small>點擊選擇隨從</small></div>';
            return;
        }

        var equipment = equipmentId && typeof ZODIAC_EQUIPMENT !== 'undefined' ? ZODIAC_EQUIPMENT[equipmentId] : null;
        var skills = (companion.skills || []).map(function (skill) { return skill.description || skill.name; }).filter(Boolean);
        var tooltip = [companion.description].concat(skills).filter(Boolean).join('\n');
        var percent = Math.max(0, Math.min(100, expToNext ? exp / expToNext * 100 : 0));
        var color = rarityColor(companion.rarity);
        content.innerHTML = '<div class="left-companion-card" style="--rarity-color:' + esc(color) + '" title="' + esc(tooltip) + '">' +
            '<img class="left-companion-art" src="assets/companions/' + encodeURIComponent(companion.id) + '.webp" alt="' + esc(companion.name) + '">' +
            '<div class="left-summary-main"><div class="left-summary-title"><strong>' + esc(companion.name) + '</strong><span>' + esc(rarityLabel(companion.rarity)) + '</span></div>' +
            '<div class="left-summary-meta"><span>等級 ' + level + '</span><span>' + (equipment ? '已裝備 ' + esc(equipment.name) : '未裝備法器') + '</span></div>' +
            '<div class="left-summary-progress"><i style="width:' + percent.toFixed(1) + '%"></i></div>' +
            '<div class="left-summary-exp"><span>歷練</span><span>' + exp + '/' + expToNext + '</span></div></div></div>';
    }

    function renderLeftCardSummary() {
        var host = document.getElementById('card-slots-display');
        if (!host || typeof gameState === 'undefined' || !gameState.cards) return;
        var cards = gameState.cards;
        var signature = [cards.slot1, cards.slot2].map(function (uuid) {
            var card = (cards.collection || []).find(function (entry) { return entry.uuid === uuid; });
            return card ? card.uuid + ':' + card.level : 'empty';
        }).join('|');
        if (host.dataset.leftSummarySignature === signature) return;
        host.dataset.leftSummarySignature = signature;
        host.classList.add('left-card-summary');

        var slots = [cards.slot1, cards.slot2].map(function (uuid, index) {
            var card = (cards.collection || []).find(function (entry) { return entry.uuid === uuid; });
            var data = card && typeof CARDS !== 'undefined' ? CARDS[card.id] : null;
            if (!card || !data) {
                return '<div class="left-card-slot is-empty"><span class="left-card-slot-number">' + (index + 1) + '</span><div><strong>空白卡位</strong><small>點擊配置卡牌</small></div></div>';
            }
            var image = window.ItemCardUI && typeof window.ItemCardUI.cardArtImage === 'function' ? window.ItemCardUI.cardArtImage(card, data) : '';
            var color = rarityColor(data.rarity);
            return '<div class="left-card-slot" style="--rarity-color:' + esc(color) + '" title="' + esc(cardEffectText(data)) + '">' +
                '<span class="left-card-slot-number">' + (index + 1) + '</span>' +
                (image ? '<img src="' + esc(image) + '" alt="' + esc(card.name || data.name) + '">' : '<span class="left-card-fallback">' + esc(data.icon || '卡') + '</span>') +
                '<div class="left-card-copy"><div><strong>' + esc(card.name || data.name) + '</strong><span>' + esc(rarityLabel(data.rarity)) + '</span></div>' +
                '<small>等級 ' + (card.level || 1) + ' · ' + esc(data.series || data.type || '卡牌') + '</small></div></div>';
        });
        var deck = typeof getDeckEffect === 'function' ? getDeckEffect() : null;
        host.innerHTML = '<div class="left-card-slots">' + slots.join('') + '</div>' +
            '<div class="left-deck-effect ' + (deck ? 'is-active' : '') + '" title="' + esc(deck && deck.description || '') + '">' +
            '<span>套牌效果</span><strong>' + esc(deck ? deck.name : '尚未啟動') + '</strong></div>';
    }

    function observeLeftSummaries() {
        var companion = document.getElementById('companion-display');
        var cards = document.getElementById('card-slots-display');
        renderLeftCompanionSummary();
        renderLeftCardSummary();
        if (typeof MutationObserver === 'undefined') return;
        if (companion) new MutationObserver(renderLeftCompanionSummary).observe(companion, { childList: true, subtree: true });
        if (cards) new MutationObserver(renderLeftCardSummary).observe(cards, { childList: true, subtree: true });
    }

    function organizeLeftPanel() {
        var panel = document.getElementById('original-left-panel');
        if (!panel || panel.dataset.leftPanelOrganized === '1') return;
        panel.dataset.leftPanelOrganized = '1';
        panel.classList.add('left-panel-organized');

        var identityCard = panel.querySelector('.player-identity-card');
        makeSectionAfter('passives', '被動與技能', identityCard, [
            document.getElementById('class-bonus-display'),
            document.getElementById('skill-effect-display'),
            document.getElementById('current-title-badge')
        ], true);

        var hpBlock = directPanelChild(panel, '#player-hp');
        var apBlock = directPanelChild(panel, '#player-ap');
        var expBlock = directPanelChild(panel, '#player-exp');
        var firstVital = hpBlock || apBlock || expBlock;
        if (firstVital) {
            var vitals = document.createElement('div');
            vitals.className = 'left-vitals-strip';
            firstVital.parentElement.insertBefore(vitals, firstVital);
            [hpBlock, apBlock, expBlock].forEach(function (node) {
                if (node) vitals.appendChild(node);
            });

            var potionSelect = document.getElementById('auto-potion-threshold');
            var potionBlock = potionSelect;
            while (potionBlock && potionBlock.parentElement !== hpBlock) potionBlock = potionBlock.parentElement;
            if (potionBlock) makeSectionAfter('potion', '自動喝藥', hpBlock, [potionBlock], true);
        }

        var resources = panel.querySelector('.resources');
        var buffs = document.getElementById('buffs-container');
        if (resources) {
            var resourceWrap = document.createElement('div');
            resourceWrap.className = 'left-resources-section';
            resources.parentElement.insertBefore(resourceWrap, resources);
            resourceWrap.appendChild(resources);
            if (buffs) resourceWrap.appendChild(buffs);
            decorateResourceImages(panel);
        }

        var statsHeading = findHeading(panel, '屬性');
        var statsGrid = panel.querySelector('.stats-grid');
        makeSection('stats', '屬性詳表', statsHeading, [statsGrid], true);

        var equipmentHeading = findHeading(panel, '裝備');
        makeSection('equipment', '裝備與套裝', equipmentHeading, [
            document.getElementById('set-effect-display'),
            document.getElementById('special-effects-display'),
            document.getElementById('equipment-slots')
        ], false);

        var statsSection = panel.querySelector('.left-collapsible-section[data-section="stats"]');
        var equipmentSection = panel.querySelector('.left-collapsible-section[data-section="equipment"]');
        if (statsSection && equipmentSection) {
            panel.insertBefore(equipmentSection, statsSection);
        }

        var companionHeading = findHeading(panel, '隨從');
        makeSection('companion', '隨從', companionHeading, [
            document.getElementById('companion-display')
        ], true);

        var cardHeading = findHeading(panel, '卡牌');
        makeSection('cards', '卡牌', cardHeading, [
            document.getElementById('card-slots-display')
        ], true);

        observeLeftSummaries();
    }

    ready(organizeLeftPanel);
})();
