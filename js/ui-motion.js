(function () {
    'use strict';

    var initialized = false;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var observedRoots = [];
    var combatTimers = [];
    var combatVfxWrapped = false;
    var rarityKeys = ['common', 'uncommon', 'fine', 'rare', 'epic', 'legendary', 'mythic', 'eternal', 'set'];
    var rarityLabels = {
        '凡品': 'common',
        '普通': 'common',
        '優良': 'uncommon',
        '精品': 'fine',
        '稀有': 'rare',
        '珍品': 'rare',
        '史詩': 'epic',
        '傳說': 'legendary',
        '神話': 'mythic',
        '永恆': 'eternal',
        '套裝': 'set'
    };

    function motionAvailable() {
        return !reduceMotion && window.gsap && typeof window.gsap.to === 'function';
    }

    function inferRarity(node) {
        var className = String(node.className || '').toLowerCase();
        var dataRarity = String(node.getAttribute('data-rarity') || node.getAttribute('data-quality') || '').toLowerCase();
        var source = className + ' ' + dataRarity;
        for (var i = rarityKeys.length - 1; i >= 0; i -= 1) {
            if (source.indexOf('rarity-' + rarityKeys[i]) !== -1 || dataRarity === rarityKeys[i]) return rarityKeys[i];
        }
        var text = (node.textContent || '').slice(0, 180);
        var labels = Object.keys(rarityLabels);
        for (var j = 0; j < labels.length; j += 1) {
            if (text.indexOf(labels[j]) !== -1) return rarityLabels[labels[j]];
        }
        return '';
    }

    function classifyNode(node) {
        if (!node || node.nodeType !== 1) return;
        if (node.matches('#tab-content-panel .quick-btn')) node.classList.add('rb-interactive');

        if (node.matches('.lux-item-card, .item-card, .inventory-item, .entity-card, .left-companion-card, .codex-companion-card, .companion-card, .pet-card, .card-item')) {
            var rarity = inferRarity(node);
            if (rarity) node.classList.add('rb-rarity-' + rarity);
        }

        if (node.matches('.entity-card, .lux-item-card, .left-companion-card, .codex-companion-card, .companion-card, .pet-card, .card-item')) {
            node.classList.add('rb-tilt');
        }
    }

    function refresh(root) {
        var scope = root && root.querySelectorAll ? root : document;
        if (scope.nodeType === 1) classifyNode(scope);
        Array.prototype.forEach.call(scope.querySelectorAll(
            '#tab-content-panel .quick-btn, .lux-item-card, .item-card, .inventory-item, .entity-card, .left-companion-card, .codex-companion-card, .companion-card, .pet-card, .card-item'
        ), classifyNode);
    }

    function bindPointerEffects() {
        document.addEventListener('pointermove', function (event) {
            var interactive = event.target.closest && event.target.closest('.rb-interactive, .rb-tilt');
            if (!interactive) return;
            var rect = interactive.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
            var y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
            interactive.style.setProperty('--rb-pointer-x', x + '%');
            interactive.style.setProperty('--rb-pointer-y', y + '%');
            interactive.style.setProperty('--rb-card-x', x + '%');
            interactive.style.setProperty('--rb-card-y', y + '%');
            if (!interactive.classList.contains('rb-tilt') || coarsePointer || !motionAvailable()) return;
            interactive.style.setProperty('--rb-rotate-x', ((50 - y) / 20) + 'deg');
            interactive.style.setProperty('--rb-rotate-y', ((x - 50) / 20) + 'deg');
        }, { passive: true });

        document.addEventListener('pointerout', function (event) {
            var card = event.target.closest && event.target.closest('.rb-tilt');
            if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
            card.style.setProperty('--rb-rotate-x', '0deg');
            card.style.setProperty('--rb-rotate-y', '0deg');
            card.style.setProperty('--rb-card-x', '50%');
            card.style.setProperty('--rb-card-y', '50%');
        }, { passive: true });
    }

    function observeDynamicRoots() {
        if (typeof MutationObserver === 'undefined') return;
        var selectors = [
            '#tab-content-panel', '#bag-items', '#inventory-list', '#companion-list',
            '#active-companion-display', '#pet-collection-list', '#equipped-pet-display',
            '#card-collection-display', '#equipped-cards-display', '#codex-content'
        ];
        selectors.forEach(function (selector) {
            var root = document.querySelector(selector);
            if (!root || root.dataset.rbMotionObserved === 'true') return;
            root.dataset.rbMotionObserved = 'true';
            var observer = new MutationObserver(function (mutations) {
                mutations.forEach(function (mutation) {
                    Array.prototype.forEach.call(mutation.addedNodes, function (node) {
                        if (node.nodeType !== 1) return;
                        refresh(node);
                    });
                });
            });
            observer.observe(root, { childList: true, subtree: true });
            observedRoots.push(observer);
        });
    }

    function combatActor(side) {
        return document.querySelector(side === 'player' ? '.battle-player-actor' : '.battle-enemy-actor');
    }

    function clearCombatEffects() {
        combatTimers.forEach(window.clearTimeout);
        combatTimers.length = 0;
        Array.prototype.forEach.call(document.querySelectorAll('.battle-actor'), function (actor) {
            if (window.gsap) window.gsap.killTweensOf(actor);
            Array.prototype.slice.call(actor.classList).forEach(function (name) {
                if (name.indexOf('rb-combat-') === 0) actor.classList.remove(name);
            });
            actor.style.removeProperty('transform');
        });
        Array.prototype.forEach.call(document.querySelectorAll('#vfx-layer .vfx-dmg, #vfx-layer .vfx-burst, #vfx-layer .element-vfx'), function (effect) {
            effect.remove();
        });
    }

    function normalizeCombatType(type, element) {
        var value = String(element || type || '').toLowerCase();
        var aliases = { crit: 'critical', lightning: 'metal', thunder: 'metal', ice: 'water', frost: 'water', poison: 'wood' };
        return aliases[value] || value;
    }

    function playCombatEffect(type, side, element) {
        var actor = combatActor(side === 'player' ? 'player' : 'enemy');
        if (!actor) return;
        var normalized = normalizeCombatType(type, element);
        var className = ['metal', 'wood', 'water', 'fire', 'earth'].indexOf(normalized) !== -1
            ? 'rb-combat-element-' + normalized
            : 'rb-combat-' + normalized;
        Array.prototype.slice.call(actor.classList).forEach(function (name) {
            if (name.indexOf('rb-combat-') === 0) actor.classList.remove(name);
        });
        actor.classList.add(className);
        if (motionAvailable()) {
            window.gsap.killTweensOf(actor);
            if (normalized === 'dodge') {
                window.gsap.fromTo(actor, { x: side === 'player' ? -10 : 10, autoAlpha: 0.58 }, { x: 0, autoAlpha: 1, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
            } else {
                window.gsap.fromTo(actor, { scale: normalized === 'critical' ? 1.07 : 1.035 }, { scale: 1, duration: 0.38, ease: 'back.out(1.7)', clearProps: 'transform' });
            }
        }
        combatTimers.push(window.setTimeout(function () {
            actor.classList.remove(className);
        }, 650));
    }

    function hookCombatVfx() {
        if (combatVfxWrapped || typeof window.playCombatVfx !== 'function') return;
        var original = window.playCombatVfx;
        window.playCombatVfx = function (payload) {
            var result = original.apply(this, arguments);
            payload = payload || {};
            var kind = payload.kind || payload.type;
            var side = payload.side || payload.target || 'enemy';
            if (kind === 'crit' || kind === 'combo' || kind === 'dodge') playCombatEffect(kind, side);
            if (payload.element) playCombatEffect(payload.element, side, payload.element);
            return result;
        };
        if (typeof window.playElementalVfx === 'function' && !window.playElementalVfx.rbMotionWrapped) {
            var originalElemental = window.playElementalVfx;
            window.playElementalVfx = function (side, element) {
                var result = originalElemental.apply(this, arguments);
                playCombatEffect(element, side || 'enemy', element);
                return result;
            };
            window.playElementalVfx.rbMotionWrapped = true;
        }
        combatVfxWrapped = true;
    }

    function transitionRegionBackground(target, url) {
        if (!target || !url) return;
        var arena = target.closest ? (target.closest('.arena-stage') || target) : target;
        arena.classList.add('rb-background-transition');
        var image = new Image();
        image.onload = function () {
            if (!reduceMotion) arena.classList.add('is-changing-background');
            window.setTimeout(function () {
                target.style.backgroundImage = 'url("' + String(url).replace(/"/g, '%22') + '")';
                window.requestAnimationFrame(function () {
                    arena.classList.remove('is-changing-background');
                });
            }, reduceMotion ? 0 : 130);
        };
        image.onerror = function () {
            arena.classList.remove('is-changing-background');
        };
        image.src = url;
    }

    function setSectionState(section, toggle, body, open) {
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        section.classList.toggle('is-collapsed', !open);
        body.hidden = !open;
    }

    function toggleLeftSection(section, toggle, body) {
        var opening = toggle.getAttribute('aria-expanded') !== 'true';
        if (!motionAvailable()) {
            setSectionState(section, toggle, body, opening);
            return;
        }

        window.gsap.killTweensOf(body);
        if (opening) {
            setSectionState(section, toggle, body, true);
            window.gsap.fromTo(body,
                { autoAlpha: 0, y: -8, scaleY: 0.97, transformOrigin: 'top center' },
                { autoAlpha: 1, y: 0, scaleY: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
            );
            return;
        }

        toggle.setAttribute('aria-expanded', 'false');
        section.classList.add('is-collapsed');
        window.gsap.to(body, {
            autoAlpha: 0,
            y: -6,
            scaleY: 0.98,
            duration: 0.18,
            ease: 'power1.in',
            onComplete: function () {
                body.hidden = true;
                window.gsap.set(body, { clearProps: 'transform,opacity,visibility' });
            }
        });
    }

    function animateRightPanel(button) {
        if (!motionAvailable()) return;
        window.requestAnimationFrame(function () {
            var panel = document.getElementById('tab-content-panel');
            if (!panel) return;
            var items = Array.prototype.filter.call(panel.querySelectorAll('.quick-btn'), function (item) {
                return item.offsetParent !== null;
            });
            window.gsap.killTweensOf(items);
            window.gsap.fromTo(items,
                { autoAlpha: 0, y: 8 },
                { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.025, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
            );
            window.gsap.fromTo(button, { scale: 0.96 }, { scale: 1, duration: 0.2, ease: 'back.out(1.5)', clearProps: 'transform' });
        });
    }

    var animatedLogEntries = new WeakSet();
    function animateLogEntry(node) {
        if (window.PixelBattle?.phase === 'combat') return;
        if (!motionAvailable() || node.nodeType !== 1 || !node.classList.contains('log-entry') ||
            !node.isConnected || node.offsetParent === null || animatedLogEntries.has(node)) return;
        // GSAP can reinsert nodes while measuring transforms; never animate that mutation again.
        animatedLogEntries.add(node);
        window.gsap.fromTo(node,
            { autoAlpha: 0, x: -10 },
            { autoAlpha: 1, x: 0, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
        );
    }

    function observeBattleLog() {
        var log = document.getElementById('battle-log-content') || document.querySelector('#battle-log .log-content');
        if (!log || typeof MutationObserver === 'undefined') return;
        new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                Array.prototype.forEach.call(mutation.addedNodes, animateLogEntry);
            });
        }).observe(log, { childList: true });
    }

    function observeBattleStage() {
        var stage = document.querySelector('.arena-stage');
        var enemy = document.getElementById('enemy-hp-container');
        if (!stage || !enemy || typeof MutationObserver === 'undefined') return;
        function enemyVisible() {
            // Avoid measuring the legacy stage while the pixel arena hides #app-root.
            if (document.body.classList.contains('pixel-battle-active')) return false;
            var style = window.getComputedStyle(enemy);
            return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0;
        }
        var wasVisible = enemyVisible();
        new MutationObserver(function () {
            var visible = enemyVisible();
            if (visible === wasVisible) return;
            wasVisible = visible;
            if (!visible) clearCombatEffects();
            if (document.body.classList.contains('pixel-battle-active')) return;
            if (!motionAvailable()) return;
            window.gsap.killTweensOf(stage);
            window.gsap.fromTo(stage,
                { autoAlpha: 0.72, scale: 0.995 },
                { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
            );
        }).observe(enemy, { attributes: true, attributeFilter: ['style', 'class'] });
    }

    function observeGameEntrance() {
        var game = document.getElementById('game-main');
        if (!game || typeof MutationObserver === 'undefined') return;
        var hasEntered = false;
        function enter() {
            if (hasEntered || window.getComputedStyle(game).display === 'none') return;
            hasEntered = true;
            if (!motionAvailable() || document.getElementById('app-root')?.inert) return;
            var columns = ['#col-left', '#col-center', '#col-right'];
            window.gsap.fromTo(columns,
                { autoAlpha: 0, y: 10 },
                { autoAlpha: 1, y: 0, duration: 0.34, stagger: 0.055, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
            );
        }
        enter();
        new MutationObserver(enter).observe(game, { attributes: true, attributeFilter: ['style', 'class'] });
    }

    function bindEquipmentFeedback() {
        document.addEventListener('click', function (event) {
            var slot = event.target.closest && event.target.closest('.equipment-slot');
            if (!slot || !motionAvailable()) return;
            window.gsap.fromTo(slot,
                { scale: 0.97 },
                { scale: 1, duration: 0.28, ease: 'back.out(1.8)', overwrite: 'auto', clearProps: 'transform' }
            );
        });
    }

    function observeUnifiedModals() {
        if (typeof MutationObserver === 'undefined') return;
        Array.prototype.forEach.call(document.querySelectorAll('.unified-modal'), function (modal) {
            var wasVisible = false;
            function visible() {
                return window.getComputedStyle(modal).display !== 'none';
            }
            function animateOpen() {
                var isVisible = visible();
                if (isVisible && !wasVisible && motionAvailable()) {
                    var shell = modal.querySelector('.unified-modal-shell');
                    var body = modal.querySelector('.unified-modal-body');
                    if (shell) {
                        window.gsap.killTweensOf(shell);
                        window.gsap.fromTo(shell,
                            { autoAlpha: 0, y: 14, scale: 0.985 },
                            { autoAlpha: 1, y: 0, scale: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
                        );
                    }
                    if (body) {
                        window.gsap.fromTo(body,
                            { autoAlpha: 0, y: 6 },
                            { autoAlpha: 1, y: 0, duration: 0.22, delay: 0.07, ease: 'power1.out', clearProps: 'transform,opacity,visibility' }
                        );
                    }
                }
                wasVisible = isVisible;
            }
            animateOpen();
            new MutationObserver(animateOpen).observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });
        });

        document.addEventListener('click', function (event) {
            var tab = event.target.closest && event.target.closest('.unified-modal .modal-tab');
            if (!tab || !motionAvailable()) return;
            window.requestAnimationFrame(function () {
                var modal = tab.closest('.unified-modal');
                var panel = modal && modal.querySelector('.how-to-play-panel:not([style*="display:none"]), .how-to-play-panel[style*="display: block"]');
                if (!panel) return;
                window.gsap.fromTo(panel,
                    { autoAlpha: 0, x: 8 },
                    { autoAlpha: 1, x: 0, duration: 0.2, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
                );
            });
        });
    }

    function init() {
        if (initialized) return;
        initialized = true;
        document.documentElement.classList.toggle('motion-reduced', reduceMotion);
        document.addEventListener('click', function (event) {
            var tab = event.target.closest && event.target.closest('.nav-tab');
            if (tab) animateRightPanel(tab);
        });
        bindEquipmentFeedback();
        bindPointerEffects();
        refresh(document);
        observeDynamicRoots();
        hookCombatVfx();
        observeUnifiedModals();
        observeGameEntrance();
        observeBattleLog();
        observeBattleStage();
    }

    window.UIMotion = {
        init: init,
        toggleLeftSection: toggleLeftSection,
        motionAvailable: motionAvailable,
        refresh: refresh,
        playCombatEffect: playCombatEffect,
        clearCombatEffects: clearCombatEffects,
        transitionRegionBackground: transitionRegionBackground
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
