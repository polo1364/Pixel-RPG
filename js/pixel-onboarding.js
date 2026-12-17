(function (root) {
    'use strict';
    document.addEventListener('DOMContentLoaded', () => {
        const viewport = document.querySelector('meta[name="viewport"]');
        const legacyViewport = root.__mobileScaling?.isMobileDevice()
            ? 'width=' + root.__mobileScaling.DESIGN_W : viewport.getAttribute('content');
        const main = document.getElementById('game-main');
        const screens = ['start-screen', 'character-creation', 'skill-selection'].map(id => document.getElementById(id));
        let previewFrame = 0;
        let currentScreen = '';
        const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
        function syncPreview() {
            const visible = document.body.classList.contains('pixel-onboarding') && screens[1].style.display !== 'none' && !!selectedClass;
            if (visible && !previewFrame) previewFrame = requestAnimationFrame(drawPreview);
            else if (!visible && previewFrame) {cancelAnimationFrame(previewFrame); previewFrame = 0;}
        }
        function drawPreview(time) {
            previewFrame = 0;
            document.querySelectorAll('#po-walk-preview canvas.po-walk-direction').forEach(canvas => {
                if (!canvas.dataset.className) return;
                const ratio = window.devicePixelRatio || 1;
                const box = canvas.getBoundingClientRect();
                const width = Math.max(1, Math.round(box.width * ratio)), height = Math.max(1, Math.round(box.height * ratio));
                if (canvas.width !== width || canvas.height !== height) {canvas.width = width; canvas.height = height;}
                const ctx = canvas.getContext('2d'); ctx.setTransform(width / 64, 0, 0, height / 64, 0, 0); ctx.clearRect(0, 0, 64, 64);
                root.PixelCharacterArt.draw(ctx, canvas.dataset.className, 32, 56, canvas.dataset.previewDirection, time / 1000, !(root.PixelSettings?.reducedMotion() ?? reducedMotion.matches));
            });
            syncPreview();
        }
        function syncScreen() {
            const onboarding = main.style.display !== 'block' && screens.some(screen => screen.style.display !== 'none');
            const changed = document.body.classList.contains('pixel-onboarding') !== onboarding;
            document.body.classList.toggle('pixel-onboarding', onboarding);
            if (changed && !root.PixelWorld?.active && !root.PixelBattle?.active && !document.body.classList.contains('pixel-entry-settlement')) viewport.setAttribute('content', onboarding ? 'width=device-width, initial-scale=1.0' : legacyViewport);
            syncSelection();
            if (screens[2].style.display !== 'none') {
                const art = root.PixelCharacterArt.get(gameState.player.class);
                document.getElementById('po-birth-name').textContent = gameState.player.name;
                document.getElementById('po-birth-class').textContent = gameState.player.class;
                const portrait = document.getElementById('po-birth-portrait');
                if (art) {portrait.src = art.creationPortrait; portrait.alt = gameState.player.class;}
            }
            const activeScreen = screens.find(screen => screen.style.display !== 'none')?.id || '';
            if (activeScreen !== currentScreen) {
                currentScreen = activeScreen;
                if (activeScreen === 'character-creation') document.getElementById('character-name').focus({preventScroll:true});
                if (activeScreen === 'skill-selection') document.querySelector('#creation-skill-slots button')?.focus({preventScroll:true});
            }
            syncPreview();
        }
        const observer = new MutationObserver(syncScreen);
        [main, ...screens].forEach(screen => observer.observe(screen, {attributes: true, attributeFilter: ['style']}));

        // Retain the original selection handler and class data; add keyboard semantics.
        const cards = Array.from(document.querySelectorAll('#class-selection .class-choice-card'));
        const compare = document.getElementById('po-compare');
        const roster = document.getElementById('class-selection');
        compare.onclick = () => {
            const active = roster.classList.toggle('po-comparing');
            compare.setAttribute('aria-pressed', String(active));
            compare.textContent = active ? '顯示特色' : '比較屬性';
        };
        const preview = document.getElementById('po-class-preview');
        const walkPreview = document.getElementById('po-walk-preview');
        root.PixelCharacterArt.directions.forEach(direction => {
            const figure = document.createElement('canvas'); figure.className = 'po-walk-direction';
            figure.width = figure.height = 64; figure.dataset.previewDirection = direction;
            figure.title = {down:'正面',left:'左側',right:'右側',up:'背面'}[direction];
            walkPreview.append(figure);
        });
        function syncSelection() {
            cards.forEach(card => {
                const selected = card.getAttribute('aria-label') === selectedClass;
                card.classList.toggle('is-selected', selected);
                card.setAttribute('aria-pressed', String(selected));
            });
            const card = cards.find(node => node.classList.contains('is-selected'));
            preview.dataset.empty = String(!card);
            document.getElementById('po-pick').textContent = card ? '已選擇 · ' + selectedClass : '尚未選擇職業';
            const portrait = document.getElementById('po-class-portrait');
            portrait.hidden = !card;
            document.getElementById('po-class-name').textContent = selectedClass || '選擇你的職業';
            document.getElementById('po-class-description').textContent = card?.querySelector('.class-choice-info > p').textContent || '選擇職業後，可在這裡查看能力、戰鬥特色與絕招。';
            for (const [id, source] of [['po-class-stats','.class-choice-stats'],['po-class-details','.class-choice-combat-summary']]) {
                const host = document.getElementById(id), content = card?.querySelector(source);
                host.replaceChildren(...(content ? [content.cloneNode(true)] : []));
            }
            const art = root.PixelCharacterArt.get(selectedClass);
            if (art) {portrait.src = art.creationPortrait; portrait.alt = selectedClass;}
            walkPreview.querySelectorAll('canvas').forEach(canvas => {canvas.dataset.className = selectedClass || '';});
            syncPreview();
        }
        cards.forEach(card => {
            card.setAttribute('role', 'button'); card.tabIndex = 0;
            card.setAttribute('aria-label', card.querySelector('h3').textContent);
            const art = root.PixelCharacterArt.get(card.querySelector('h3').textContent);
            if (art) {
                card.querySelector('.class-choice-art img').src = art.creationPortrait;
            }
            const summary = document.createElement('small');
            summary.className = 'po-role';
            summary.textContent = card.querySelector('.class-choice-info > p').textContent.split('，').pop();
            const numbers = document.createElement('small');
            numbers.className = 'po-values';
            for (const stat of card.querySelectorAll('.class-choice-stats > div')) {
                const value = document.createElement('span');
                value.textContent = stat.textContent.trim().replace(/[:：]/g,' ');
                numbers.append(value);
            }
            card.querySelector('.class-choice-info').append(summary,numbers);
            card.addEventListener('click', syncSelection);
            card.addEventListener('keydown', event => {
                const columns = parseInt(getComputedStyle(card.parentElement).getPropertyValue('--pvp-cols'), 10) || 3;
                const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns}[event.key];
                if (step) {
                    event.preventDefault();
                    event.stopPropagation();
                    const next = cards[cards.indexOf(card) + step];
                    if (next) { next.focus(); next.click(); }
                    return;
                }
                if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); event.stopPropagation(); card.click();}
            });
        });
        // Show a group portrait until a choice is made, without changing selectedClass.
        const lineup = document.createElement('div');
        lineup.className = 'po-lineup';
        lineup.setAttribute('aria-hidden', 'true');
        for (const index of [2, 0, 5]) {
            const art = cards[index]?.querySelector('.class-choice-art img');
            if (art) lineup.append(art.cloneNode(false));
        }
        document.querySelector('.po-hero-stage').prepend(lineup);
        function syncSkillStatus() {
            const selected = document.querySelector('#creation-skill-slots .is-selected > strong');
            document.getElementById('po-skill-status').textContent = selected ? '已選擇 ' + selected.textContent + ' · 三個技能將隨你啟程' : '請選擇一組出生技能';
        }
        const skillSlots = document.getElementById('creation-skill-slots');
        skillSlots.addEventListener('click', event => {
            const option = event.target.closest('.creation-skill-option');
            if (!option) return;
            const index = Array.from(skillSlots.children).indexOf(option);
            requestAnimationFrame(() => skillSlots.children[index]?.focus({preventScroll:true}));
        }, true);
        new MutationObserver(syncSkillStatus).observe(skillSlots, {childList:true});
        syncSkillStatus();
        syncScreen();
    });
})(window);
