(function () {
    'use strict';

    var ELEMENTS = {
        metal: { name:'金行', color:'#e9c75c', src:'assets/five-elements/metal-atlas.png' },
        wood:  { name:'木行', color:'#69c98b', src:'assets/five-elements/wood-atlas.png' },
        water: { name:'水行', color:'#65bde8', src:'assets/five-elements/water-atlas.png' },
        fire:  { name:'火行', color:'#f16c4f', src:'assets/five-elements/fire-atlas.png' },
        earth: { name:'土行', color:'#d5a95d', src:'assets/five-elements/earth-atlas.png' }
    };
    var SET_ELEMENTS = { metal:'metal', verdant:'wood', crystal:'water', inferno:'fire', terra:'earth' };
    var SET_ART_FAMILIES = { metal:'golden-core-adept', verdant:'life-drain', crystal:'nascent-true-lord', inferno:'dawn-swordmaster', terra:'ironwall-guardian' };
    var EXPANDED_SET_ART = {
        metal:{shield:'assets/equipment/shields/gilded-tower-shield.webp',earring:'assets/equipment/earrings/gilded-jade-earrings.webp'},
        verdant:{shield:'assets/equipment/shields/spirit-gathering-shield.webp',earring:'assets/equipment/earrings/spiritwood-earrings-v2.webp'},
        crystal:{shield:'assets/equipment/shields/star-ring-shield.webp',earring:'assets/equipment/earrings/stardust-drop-earrings.webp'},
        inferno:{shield:'assets/equipment/shields/cinnabar-fire-shield.webp',earring:'assets/equipment/earrings/crimson-glow-drop-earrings.webp'},
        terra:{shield:'assets/equipment/shields/darkiron-tower-shield.webp',earring:'assets/equipment/earrings/darkiron-ear-cuffs.webp'}
    };

    function sprite(element, cell, className) {
        var config = ELEMENTS[element];
        var node = document.createElement('div');
        var col = cell % 4;
        var row = Math.floor(cell / 4);
        node.className = className || 'five-element-sprite';
        node.style.backgroundImage = 'url("' + config.src + '")';
        node.style.backgroundPosition = (col * 100 / 3) + '% ' + (row * 100 / 3) + '%';
        node.style.backgroundSize = '400% 400%';
        node.setAttribute('aria-hidden', 'true');
        return node;
    }

    function floorCell(floor, isBoss) {
        if (isBoss) return floor <= 5 ? 7 : floor <= 10 ? 11 : 15;
        var groupStart = floor <= 5 ? 2 : floor <= 10 ? 8 : 12;
        return groupStart + ((floor - 1) % (floor <= 5 ? 5 : 4));
    }

    function decorateTemple() {
        var list = document.getElementById('zodiac-realms-list');
        if (!list) return;
        var order = ['metal','wood','water','fire','earth'];
        var buttons = list.querySelectorAll('[onclick*="openZodiacRealmModal"]');
        buttons.forEach(function (card, index) {
            var match = card.getAttribute('onclick').match(/'([^']+)'/);
            var element = match ? match[1] : order[index];
            if (!ELEMENTS[element] || card.querySelector('.five-realm-art')) return;
            card.classList.add('five-realm-card', 'five-element-' + element);
            card.prepend(sprite(element, 0, 'five-realm-art'));
        });
        var shardCards = list.querySelectorAll(':scope > div:first-child > div > div');
        shardCards.forEach(function (card, index) {
            var element = order[index];
            if (!ELEMENTS[element] || card.querySelector('.five-shard-art')) return;
            var oldIcon = card.firstElementChild;
            if (oldIcon) oldIcon.replaceWith(sprite(element, 1, 'five-shard-art'));
        });
    }

    function decorateRealm(element) {
        var content = document.getElementById('zodiac-realm-content');
        if (!content || !ELEMENTS[element]) return;
        content.classList.add('five-realm-content', 'five-element-' + element);
        if (!content.querySelector('.five-realm-banner')) content.prepend(sprite(element, 0, 'five-realm-banner'));
        content.querySelectorAll('button[onclick*="challengeZodiacFloor"]').forEach(function (button) {
            if (button.querySelector('.five-floor-art')) return;
            var match = button.getAttribute('onclick').match(/,(\d+)\)/);
            var floorIndex = match ? Number(match[1]) : 0;
            var floor = floorIndex + 1;
            var boss = floor % 5 === 0;
            button.classList.add('five-floor-button');
            button.prepend(sprite(element, floorCell(floor, boss), 'five-floor-art'));
        });
    }

    function decorateCodex() {
        var list = document.getElementById('zodiac-codex-list');
        if (!list) return;
        var order = ['metal','wood','water','fire','earth'];
        var allCards = list.querySelectorAll(':scope > div > div');
        allCards.forEach(function (card, index) {
            if (card.querySelector('.five-codex-art')) return;
            var element = order[Math.floor(index / 15)];
            var floor = index % 15 + 1;
            if (!ELEMENTS[element]) return;
            card.classList.add('five-codex-card');
            card.prepend(sprite(element, floorCell(floor, floor % 5 === 0), 'five-codex-art'));
            if (!card.hasAttribute('onclick')) card.classList.add('is-locked');
        });
        list.querySelectorAll('[onclick*="showZodiacMonsterDetail"]').forEach(function (card) {
            if (card.querySelector('.five-codex-art')) return;
            var match = card.getAttribute('onclick').match(/'([^']+)'/);
            if (!match) return;
            var parts = match[1].split('_');
            var floor = Number(parts[2]);
            card.classList.add('five-codex-card');
            card.prepend(sprite(parts[0], floorCell(floor, floor % 5 === 0), 'five-codex-art'));
        });
    }

    function equipmentArt(setId, slot) {
        var normalizedSlot = slot === 'helmet' ? 'head' : slot === 'boots' ? 'feet' : slot;
        var image = document.createElement('img');
        image.className = 'five-set-piece-art';
        var source = EXPANDED_SET_ART[setId] && EXPANDED_SET_ART[setId][normalizedSlot]
            || 'assets/equipment/' + SET_ART_FAMILIES[setId] + '-' + normalizedSlot + '.webp';
        image.src = window.PixelUIArt ? window.PixelUIArt.imageURL(source) : source;
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        return image;
    }

    function decorateSetContent(setId) {
        var container = document.getElementById('zodiac-set-content');
        var element = SET_ELEMENTS[setId];
        if (!container || !element) return;
        container.classList.add('five-set-content', 'five-element-' + element);
        var summary = container.firstElementChild;
        if (summary && !summary.querySelector('.five-set-banner')) summary.prepend(sprite(element, 0, 'five-set-banner'));
        container.querySelectorAll('[onclick*="exchangeZodiacSet"]').forEach(function (button) {
            var card = button.parentElement;
            if (!card || card.querySelector('.five-set-piece-art')) return;
            var match = button.getAttribute('onclick').match(/'([^']+)','([^']+)'/);
            if (!match) return;
            card.classList.add('five-set-piece-card');
            card.prepend(equipmentArt(match[1], match[2]));
        });
    }

    function decorateMerchant() {
        var container = document.getElementById('zodiac-merchant-content');
        if (!container) return;
        container.classList.add('five-merchant-content');
        var order = ['metal','wood','water','fire','earth'];
        var shardCards = container.querySelectorAll(':scope > div:first-child > div > div');
        shardCards.forEach(function (card, index) {
            if (!ELEMENTS[order[index]] || card.querySelector('.five-merchant-shard')) return;
            var icon = card.firstElementChild;
            if (icon) icon.replaceWith(sprite(order[index], 1, 'five-merchant-shard'));
        });
        container.querySelectorAll('[id^="zodiac-set-tab-"]').forEach(function (tab) {
            if (tab.querySelector('.five-set-tab-art')) return;
            var setId = tab.id.replace('zodiac-set-tab-', '');
            var element = SET_ELEMENTS[setId];
            if (element) tab.prepend(sprite(element, 1, 'five-set-tab-art'));
        });
        var activeTab = container.querySelector('[id^="zodiac-set-tab-"][style*="linear-gradient"]');
        decorateSetContent(activeTab ? activeTab.id.replace('zodiac-set-tab-', '') : 'metal');
    }

    window.getFiveElementMonsterArt = function (name) {
        var element = name.indexOf('金行') !== -1 ? 'metal' : name.indexOf('木行') !== -1 ? 'wood' : name.indexOf('水行') !== -1 ? 'water' : name.indexOf('烈焰') !== -1 || name.indexOf('火行') !== -1 ? 'fire' : name.indexOf('大地') !== -1 || name.indexOf('土行') !== -1 ? 'earth' : null;
        if (!element) return null;
        var cell = name.indexOf('守護者') !== -1 ? 15 : name.indexOf('魔尊') !== -1 ? 13 : name.indexOf('妖王') !== -1 ? 9 : 4;
        return { src:ELEMENTS[element].src, cell:[cell % 4, Math.floor(cell / 4)], cols:4, rows:4 };
    };

    window.playFiveElementReward = function (element, amount) {
        if (!ELEMENTS[element]) return;
        var burst = document.createElement('div');
        burst.className = 'five-element-reward five-element-' + element;
        burst.appendChild(sprite(element, 1, 'five-reward-gem'));
        var label = document.createElement('strong');
        label.textContent = ELEMENTS[element].name + '精華 +' + amount;
        burst.appendChild(label);
        document.body.appendChild(burst);
        setTimeout(function () { burst.remove(); }, 1800);
    };

    window.FiveElementsVisuals = {sprite: sprite, floorCell: floorCell, equipmentArt: equipmentArt};

    function wrap(name, after) {
        var original = window[name];
        if (typeof original !== 'function') return;
        window[name] = function () {
            var args = Array.prototype.slice.call(arguments);
            var result = original.apply(this, args);
            requestAnimationFrame(function () { after.apply(null, args); });
            return result;
        };
    }

    wrap('updateZodiacTempleUI', decorateTemple);
    wrap('openZodiacRealmModal', decorateRealm);
    wrap('updateZodiacCodexUI', decorateCodex);
    wrap('updateZodiacMerchantUI', decorateMerchant);
    wrap('switchZodiacSetTab', function (setId) {
        decorateMerchant();
        decorateSetContent(setId);
    });
    wrap('showZodiacMonsterDetail', function (key) {
        var parts = key.split('_');
        var floor = Number(parts[2]);
        var content = document.getElementById('zodiac-monster-detail-content');
        if (content && !content.querySelector('.five-detail-art')) content.prepend(sprite(parts[0], floorCell(floor, floor % 5 === 0), 'five-detail-art'));
    });
}());
