(function () {
    'use strict';

    var ICON_DIR = 'assets/ui-icons/';
    var ICON_VERSION = 'shop-menu-icons-20260713g';
    var QUICK_RULES = [
        ['#auto-equip-btn', 'auto-equip'],
        ['#equipment-menu-btn', 'equipment'],
        ['[onclick*="openCharacterModal"]', 'character'],
        ['[onclick*="openStatsModal"]', 'attributes'],
        ['[onclick*="openBagModal"]', 'bag'],
        ['[onclick*="openCompanionModal"]', 'companion'],
        ['[onclick*="openPetModal"]', 'pet'],
        ['[onclick*="openCardModal"]', 'card'],
        ['[onclick*="openCultivationModal"]', 'cultivation'],
        ['[onclick*="openSalvageModal"]', 'salvage'],
        ['[onclick*="openRegionModal"]', 'region'],
        ['[onclick*="openDungeonsModal"]', 'dungeon'],
        ['[onclick*="startEndlessChallenge"]', 'endless'],
        ['[onclick*="openZodiacTempleModal"]', 'elements'],
        ['[onclick*="openShopModal"]', 'shop'],
        ['[onclick*="openShardShopModal"]', 'bag'],
        ['[onclick*="openShardOverview"]', 'elements'],
        ['[onclick*="openGamblerModal"]', 'auto-equip'],
        ['[onclick*="openShardExchangeModal"]', 'exchange'],
        ['[onclick*="openReincarnationSetModal"]', 'attributes'],
        ['[onclick*="openDailyQuestsModal"]', 'region'],
        ['[onclick*="openTalentsModal"]', 'elements'],
        ['[onclick*="openTitlesModal"]', 'character'],
        ['[onclick*="openIterationModal"]', 'auto-equip'],
        ['[onclick*="openCodexModal"]', 'card'],
        ['[onclick*="openHowToPlay"]', 'region'],
        ['[onclick*="exportSave"]', 'exchange'],
        ['[onclick*="importSave"]', 'exchange']
    ];
    var TAB_ICON_MAP = {
        character: 'character',
        shop: 'shop',
        growth: 'cultivation',
        system: 'elements'
    };

    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    function stripLeadingSymbol(text) {
        return (text || '').replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').replace(/\s+/g, ' ').trim();
    }

    function iconForQuickButton(button) {
        for (var i = 0; i < QUICK_RULES.length; i++) {
            if (button.matches(QUICK_RULES[i][0])) return QUICK_RULES[i][1];
        }
        return '';
    }

    function navKey(button) {
        var click = button.getAttribute('onclick') || '';
        var match = click.match(/switchQuickTab\('([^']+)'/);
        return match ? match[1] : '';
    }

    function collectLabel(button) {
        var requirement = button.querySelector('#iteration-requirement');
        var requirementText = requirement ? requirement.textContent : '';
        return stripLeadingSymbol((button.textContent || '').replace(requirementText, ''));
    }

    function makeImage(className, icon) {
        var img = document.createElement('img');
        img.className = className;
        img.src = ICON_DIR + icon + '.png?v=' + ICON_VERSION;
        img.alt = '';
        img.decoding = 'async';
        img.loading = 'lazy';
        return img;
    }

    function normalizeQuickButton(button, icon) {
        var labelText = collectLabel(button);
        var requirement = button.querySelector('#iteration-requirement');
        if (requirement) requirement.remove();

        var label = document.createElement('span');
        label.className = 'quick-btn-label';
        label.textContent = labelText;

        button.replaceChildren();
        button.appendChild(makeImage('quick-btn-icon', icon));
        button.appendChild(label);
        if (requirement) button.appendChild(requirement);
    }

    function normalizeNavButton(button, icon) {
        var labelText = stripLeadingSymbol(button.textContent);
        button.replaceChildren();
        button.appendChild(makeImage('nav-tab-icon', icon));
        var label = document.createElement('span');
        label.className = 'nav-tab-label';
        label.textContent = labelText;
        button.appendChild(label);
    }

    function applyMenuIcons() {
        Array.prototype.forEach.call(document.querySelectorAll('#tab-content-panel .quick-btn'), function (button) {
            var icon = iconForQuickButton(button);
            if (!icon) return;
            if (button.dataset.menuIconReady !== ICON_VERSION || !button.querySelector('.quick-btn-label')) {
                normalizeQuickButton(button, icon);
            }
            button.dataset.menuIconReady = ICON_VERSION;
            button.classList.add('has-menu-icon');
        });

        Array.prototype.forEach.call(document.querySelectorAll('.nav-tab'), function (button) {
            var icon = TAB_ICON_MAP[navKey(button)];
            if (!icon) return;
            if (button.dataset.navIconReady !== ICON_VERSION || !button.querySelector('.nav-tab-label')) {
                normalizeNavButton(button, icon);
            }
            button.dataset.navIconReady = ICON_VERSION;
            button.classList.add('has-nav-icon');
        });
    }

    function watchMenu() {
        applyMenuIcons();
        Array.prototype.forEach.call(document.querySelectorAll('.nav-tab'), function (tab) {
            tab.addEventListener('click', function () {
                window.setTimeout(applyMenuIcons, 0);
                window.setTimeout(applyMenuIcons, 80);
            });
        });

        var panel = document.getElementById('tab-content-panel');
        if (panel && window.MutationObserver) {
            var observer = new MutationObserver(function () {
                window.setTimeout(applyMenuIcons, 0);
            });
            observer.observe(panel, { childList: true, subtree: true });
        }
    }

    ready(watchMenu);
    window.applyMenuIcons = applyMenuIcons;
})();
