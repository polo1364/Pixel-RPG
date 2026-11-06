(function (root) {
    'use strict';
    function localDateKey(now) {
        const date = new Date(now);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    root.PixelWorldBridge = {
        sources() {
            return {regions: RegionWorldSystem.regions, dungeons: DUNGEONS_DATA,
                timeDungeons: TIME_CYCLE_DUNGEONS, elements: ZODIAC_DUNGEONS, classes: Object.keys(CLASSES)};
        },
        state() { return gameState; },
        context() { return {now: Date.now(), cycleName: getCurrentTimeCycle().name,
            regionUnlockLevel: RegionWorldSystem.getRegionUnlockLevel, localDateKey}; },
        ready() {
            if(root.PixelBattle?.active)return '請先完成交戰或結算';
            if (root.PixelJourney?.active) return '請先完成目前的操作';
            if (!gameState.player.class || document.getElementById('game-main').style.display !== 'block') return '請先建立或載入角色';
            if (isBattleInProgress || isExploreEncounterPending || battleEndCallback || gameState.endlessMode?.active) return '請先完成目前的戰鬥或挑戰，再進入地圖';
            const pendingModal = Array.from(document.querySelectorAll('.modal')).some(node => {
                const style = getComputedStyle(node);
                return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0;
            });
            return pendingModal ? '請先關閉目前的選單或結算視窗' : '';
        },
        stopIdle() { if (gameState.autoExplore) stopAutoExplore(); },
        save() { return persistGameSnapshot({recordOfflineTime:true,silent:false}); },
    };
})(window);
