/* ==========================================================================
   save-enhance.js — 強化存檔可靠性
   ========================================================================== */
(function () {
    'use strict';

    var saveTimer = null;
    var warnedStorage = false;

    function isInGame() {
        var gm = document.getElementById('game-main');
        return !!(gm && gm.style.display === 'block');
    }

    function canSave() {
        return isInGame() &&
            typeof persistGameSnapshot === 'function' &&
            typeof hasSaveableGameState === 'function' &&
            hasSaveableGameState();
    }

    function storageMode() {
        return (window.gameStorage && window.gameStorage.mode) ? window.gameStorage.mode() : 'unknown';
    }

    function showStorageBanner() {
        if (document.getElementById('storage-warning-banner')) return;
        var isFile = location.protocol === 'file:';
        var mode = storageMode();
        if (!isFile && mode === 'local') return;

        var msg = isFile
            ? '目前以 file:// 開啟，瀏覽器可能無法永久存檔。請在專案資料夾執行：python -m http.server 8322，再用 http://localhost:8322/index.html 開啟。'
            : (mode === 'session'
                ? '目前使用 sessionStorage：同分頁重新整理可保留進度，關閉分頁後會遺失。'
                : '目前使用記憶體暫存：重新整理或關閉分頁後進度會遺失。');

        var banner = document.createElement('div');
        banner.id = 'storage-warning-banner';
        banner.setAttribute('role', 'alert');
        banner.textContent = '⚠️ ' + msg;
        banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;padding:10px 14px;background:#5c1010;color:#ffe8d0;font-size:0.9rem;line-height:1.5;text-align:center;border-bottom:1px solid #c9a84c;box-shadow:0 4px 16px rgba(0,0,0,0.45);';
        document.body.appendChild(banner);
    }

    function flushSave(silent) {
        if (!canSave()) return;
        if (typeof captureActiveEncounter === 'function') captureActiveEncounter();
        var ok = persistGameSnapshot({ recordOfflineTime: true, silent: silent !== false });
        if (!ok && !warnedStorage) {
            warnedStorage = true;
            console.warn('[save-enhance] 存檔未成功，模式：' + storageMode());
            showStorageBanner();
        }
    }

    function scheduleSave(ms) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () { flushSave(true); }, ms || 1500);
    }

    function hookUpdateUI() {
        if (typeof updateUI !== 'function' || updateUI._saveEnhanceHooked) return;
        var orig = updateUI;
        updateUI = function () {
            orig.apply(this, arguments);
            if (canSave()) scheduleSave(2000);
        };
        updateUI._saveEnhanceHooked = true;
    }

    function hookStartGame() {
        if (typeof startGame !== 'function' || startGame._saveEnhanceHooked) return;
        var orig = startGame;
        startGame = function () {
            orig.apply(this, arguments);
            setTimeout(function () { flushSave(true); }, 0);
        };
        startGame._saveEnhanceHooked = true;
    }

    function install() {
        showStorageBanner();
        hookUpdateUI();
        hookStartGame();
    }

    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') flushSave(true);
    });

    window.addEventListener('pagehide', function () {
        flushSave(true);
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', install);
    } else {
        install();
    }
})();
