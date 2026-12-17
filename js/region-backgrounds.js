(function () {
    'use strict';

    var VERSION = 'region-bg-20260711a';
    var REGION_BACKGROUNDS = [
        {
            name: '初入仙途',
            src: 'assets/regions/region-0-initiate-path.webp',
            tone: 'warm'
        },
        {
            name: '築基洞府',
            src: 'assets/regions/region-1-foundation-cave.webp',
            tone: 'jade'
        },
        {
            name: '金丹秘境',
            src: 'assets/regions/region-2-golden-core-realm.webp',
            tone: 'gold'
        },
        {
            name: '元嬰深淵',
            src: 'assets/regions/region-3-nascent-abyss.webp',
            tone: 'abyss'
        }
    ];

    var TRIBULATION_BACKGROUND = {
        name: '渡劫戰場',
        src: 'assets/battles/tribulation-arena.webp',
        tone: 'storm'
    };

    var activeLayer = 0;
    var currentRegionName = '';
    var layersReady = false;
    var tribulationActive = false;

    function getArena() {
        return document.querySelector('.arena-stage');
    }

    function getRegionName() {
        try {
            if (typeof gameState !== 'undefined' && typeof REGIONS !== 'undefined') {
                var region = REGIONS[gameState.region];
                if (region && region.name) return region.name;
            }
        } catch (err) {
            // Fall back to the visible label when the game state is not available yet.
        }
        var label = document.getElementById('current-region');
        return label ? label.textContent.trim() : REGION_BACKGROUNDS[0].name;
    }

    function findRegion(name) {
        for (var i = 0; i < REGION_BACKGROUNDS.length; i += 1) {
            if (REGION_BACKGROUNDS[i].name === name) return REGION_BACKGROUNDS[i];
        }
        return REGION_BACKGROUNDS[0];
    }

    function versionedUrl(src) {
        var url = new URL(src, document.baseURI);
        url.searchParams.set('v', VERSION);
        return url.href;
    }

    function ensureLayers() {
        var arena = getArena();
        if (!arena) return null;
        if (!arena.querySelector('.region-bg-layer')) {
            var a = document.createElement('div');
            var b = document.createElement('div');
            a.className = 'region-bg-layer region-bg-layer-a is-active';
            b.className = 'region-bg-layer region-bg-layer-b';
            arena.insertBefore(b, arena.firstChild);
            arena.insertBefore(a, arena.firstChild);
            layersReady = true;
        }
        return arena;
    }

    function applyRegionBackground(force) {
        var arena = ensureLayers();
        if (!arena) return;
        var name = getRegionName();
        var backgroundKey = tribulationActive ? '__tribulation__' : name;
        if (!force && backgroundKey === currentRegionName) return;

        var region = tribulationActive ? TRIBULATION_BACKGROUND : findRegion(name);
        var layers = arena.querySelectorAll('.region-bg-layer');
        if (layers.length < 2) return;

        var nextLayer = layers[activeLayer === 0 ? 1 : 0];
        var prevLayer = layers[activeLayer];
        var src = versionedUrl(region.src);

        arena.dataset.regionName = region.name;
        arena.dataset.regionTone = region.tone;
        arena.classList.toggle('is-tribulation-bg', tribulationActive);
        arena.style.setProperty('--arena-region-bg', 'url("' + src + '")');
        nextLayer.style.backgroundImage = 'url("' + src + '")';
        if (window.UIMotion && typeof window.UIMotion.transitionRegionBackground === 'function') {
            window.UIMotion.transitionRegionBackground(nextLayer, src);
        }
        nextLayer.classList.add('is-active');
        prevLayer.classList.remove('is-active');

        activeLayer = activeLayer === 0 ? 1 : 0;
        currentRegionName = backgroundKey;
    }

    function preloadRegionImages() {
        REGION_BACKGROUNDS.forEach(function (region) {
            var img = new Image();
            img.src = versionedUrl(region.src);
        });
        var tribulationImage = new Image();
        tribulationImage.src = versionedUrl(TRIBULATION_BACKGROUND.src);
    }

    function observeRegionLabel() {
        var label = document.getElementById('current-region');
        if (!label || !window.MutationObserver) return;
        var observer = new MutationObserver(function () {
            applyRegionBackground(false);
        });
        observer.observe(label, { childList: true, characterData: true, subtree: true });
    }

    function hookRegionChange() {
        try {
            if (typeof window.changeRegion !== 'function' || window.changeRegion.regionBgWrapped) return;
            var originalChangeRegion = window.changeRegion;
            window.changeRegion = function () {
                var result = originalChangeRegion.apply(this, arguments);
                // Encounters change region too. Repaint the arena after the battle has opened.
                var repaint = function () { applyRegionBackground(true); };
                if (window.requestIdleCallback) window.requestIdleCallback(repaint, { timeout: 500 });
                else window.setTimeout(repaint, 0);
                return result;
            };
            window.changeRegion.regionBgWrapped = true;
        } catch (err) {
            // The observer and interval still cover normal UI updates.
        }
    }

    function boot() {
        preloadRegionImages();
        applyRegionBackground(true);
        observeRegionLabel();
        hookRegionChange();
        window.setInterval(function () {
            if (!layersReady) ensureLayers();
            hookRegionChange();
            applyRegionBackground(false);
        }, 800);
    }

    window.REGION_BACKGROUNDS = REGION_BACKGROUNDS;
    window.updateRegionBackground = applyRegionBackground;
    window.setTribulationBackground = function (active) {
        tribulationActive = Boolean(active);
        applyRegionBackground(true);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
}());
