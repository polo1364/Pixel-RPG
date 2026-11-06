(function () {
    'use strict';

    var groups = {
        collection: [
            'bag-modal', 'companion-modal', 'pet-modal', 'card-modal', 'codex-modal',
            'reincarnation-set-modal', 'equipment-display-modal', 'companion-display-modal',
            'card-display-modal', 'pet-display-modal', 'shard-overview-modal'
        ],
        commerce: [
            'shard-shop-modal', 'shard-exchange-modal', 'gambler-modal', 'salvage-modal'
        ],
        progress: [
            'cultivation-modal', 'talents-modal', 'titles-modal', 'iteration-modal'
        ],
        challenge: [
            'region-modal', 'dungeons-modal', 'endless-mode-modal', 'endless-challenge-modal',
            'zodiac-temple-modal'
        ]
    };

    var bodySelectors = {
        'bag-modal': '#bag-items',
        'salvage-modal': '#salvage-items',
        'region-modal': '#region-list',
        'dungeons-modal': '#dungeons-list',
        'shard-shop-modal': '#shop-content',
        'shard-exchange-modal': '#shard-exchange-list',
        'reincarnation-set-modal': '#reincarnation-set-list',
        'daily-quests-modal': '#daily-quests-list',
        'codex-modal': '#codex-content',
        'titles-modal': '#titles-list',
        'companion-display-modal': '#companion-display-modal-content',
        'card-display-modal': '#card-display-modal-content',
        'pet-display-modal': '#pet-display-modal-content',
        'equipment-display-modal': '#equipment-display-modal-content',
        'shard-overview-modal': '#shard-overview-list'
    };

    var openerTargets = {
        openBagModal: 'bag-modal', openCompanionModal: 'companion-modal', openPetModal: 'pet-modal',
        openCardModal: 'card-modal', openCultivationModal: 'cultivation-modal', openRegionModal: 'region-modal',
        openDungeonsModal: 'dungeons-modal', openEndlessModal: 'endless-mode-modal',
        startEndlessChallenge: 'endless-challenge-modal', openZodiacTempleModal: 'zodiac-temple-modal',
        openShopModal: 'shop-modal', openShardShopModal: 'shard-shop-modal', openShardOverview: 'shard-overview-modal',
        openGamblerModal: 'gambler-modal', openSalvageModal: 'salvage-modal', openShardExchangeModal: 'shard-exchange-modal',
        openReincarnationSetModal: 'reincarnation-set-modal', openDailyQuestsModal: 'daily-quests-modal',
        openTalentsModal: 'talents-modal', openTitlesModal: 'titles-modal', openIterationModal: 'iteration-modal',
        openCodexModal: 'codex-modal', openHowToPlay: 'how-to-play-modal',
        openEquipmentDisplayModal: 'equipment-display-modal', openCompanionDisplayModal: 'companion-display-modal',
        openCardDisplayModal: 'card-display-modal', openPetDisplayModal: 'pet-display-modal'
    };

    function prepareModalForOpen(event) {
        var button = event.target.closest && event.target.closest('#tab-content-panel button, #equipment-submenu button');
        if (!button) return;
        var source = button.getAttribute('onclick') || '';
        var opener = Object.keys(openerTargets).find(function (name) { return source.indexOf(name + '(') !== -1; });
        if (!opener) return;
        var modal = document.getElementById(openerTargets[opener]);
        if (!modal) return;
        if (modal.style.display === 'none') modal.style.removeProperty('display');
        modal.classList.remove('is-closing');
    }

    function applyTemplate(modal, type) {
        if (!modal || modal.dataset.unifiedLayout === '1') return;
        var shell = modal.querySelector(':scope > .modal-content');
        if (!shell) return;
        modal.dataset.unifiedLayout = '1';
        modal.classList.add('unified-modal', 'unified-modal-phase2', 'unified-modal-' + type);
        shell.classList.add('unified-modal-shell');
        var selector = bodySelectors[modal.id];
        var body = selector ? modal.querySelector(selector) : null;
        if (body) body.classList.add('unified-modal-body', 'unified-modal-primary-content');
    }

    function organize() {
        Object.keys(groups).forEach(function (type) {
            groups[type].forEach(function (id) {
                applyTemplate(document.getElementById(id), type);
            });
        });
    }

    function ready(fn) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
        else fn();
    }

    ready(function () {
        organize();
        document.addEventListener('click', prepareModalForOpen, true);
        if (typeof MutationObserver !== 'undefined') {
            new MutationObserver(function () {
                organize();
            }).observe(document.body, { childList: true, subtree: true });
        }
    });

    window.UnifiedModalLayout = { refresh: organize };
})();
