'use strict';
const {visitCurios}=require('./pixel-service-test-helpers.cjs');

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fresh } = require('./test-pixel-story.cjs');
const out = path.resolve(__dirname, '../tmp/curios-reveal-qa');
fs.mkdirSync(out, { recursive: true });
const results = [], errors = [], screenshots = [];
function check(value, label) { assert.ok(value, label); results.push(label); console.log(label); }

async function setup(page) {
    await fresh(page);
    await visitCurios(page);
    await page.evaluate(() => {
        gameState.player.shards = 10000;
        gameState.inventory = [];
        gameState.maxInventory = Math.max(gameState.maxInventory, 40);
        gameState.autoEquipment.enabled = false;
        gameState.autoEquipment.autoSalvage = false;
        delete gameState.gambler;
        PixelSettings.update({ motion: 'full' });
        saveGame();
        window.__curiosOriginalGenerator = generateGamblerEquipment;
        window.__curiosOriginalSound = PixelAudio.play;
        window.__curiosCues = [];
        PixelAudio.play = function (type) {
            if (type === 'chest_open' || type === 'reward') {
                const saved = JSON.parse(storage.getItem('pixel_rpg_game_save'));
                window.__curiosCues.push({ type, saved: saved.gambler?.totalRolls === gameState.gambler?.totalRolls &&
                    saved.player.shards === gameState.player.shards });
            }
            return window.__curiosOriginalSound(type);
        };
        // Keep the real generation/type path. Only the returned grade is a visual fixture.
        generateGamblerEquipment = function (...args) {
            const item = window.__curiosOriginalGenerator(...args);
            if (item && window.__curiosForcedGrade) {
                const grade = EquipmentRaritySystem.getGrade(window.__curiosForcedGrade);
                item.rarity = window.__curiosForcedGrade;
                item.rarityLabel = grade.label;
                item.color = grade.color;
            }
            return item;
        };
        PixelJourney.open('curios');
    });
}

async function armReveal(page, grade, pauseAnimations = true) {
    await page.evaluate(({ grade, pauseAnimations }) => {
        window.__curiosForcedGrade = grade;
        window.__curiosCues = [];
        window.__curiosRevealObserver?.disconnect();
        window.__curiosRevealProbe = { stages: 0, animations: [], completions: [], starts: [], nativeCompletions: [] };
        let previous;
        window.__curiosRevealObserver = new MutationObserver(() => {
            const stage = document.querySelector('.pcu-result .pcu-reveal-stage');
            if (!stage || stage === previous) return;
            previous = stage;
            const probe = window.__curiosRevealProbe;
            probe.stages++;
            const economy = state => ({ gambler: state.gambler, shards: state.player.shards,
                inventory: state.inventory, equipment: state.player.equipment });
            probe.savedBeforeReveal = JSON.stringify(economy(gameState)) ===
                JSON.stringify(economy(JSON.parse(storage.getItem('pixel_rpg_game_save'))));
            probe.unlocked = !gamblerRollInProgress;
            // CSS timelines do not follow Playwright's JS clock. Pause and seek them directly.
            const box = stage.closest('.pcu-result');
            box.addEventListener('animationstart', event => {
                if (event.target === stage && event.animationName === 'pcu-appraisal-complete') probe.starts.push({ trusted: event.isTrusted });
            }, true);
            for (const type of ['animationend', 'animationcancel']) box.addEventListener(type, event => {
                if (event.target === stage && event.animationName === 'pcu-appraisal-complete') {
                    probe.completions.push({ type: event.type, name: event.animationName, trusted: event.isTrusted });
                }
            }, true);
            probe.animations = box.getAnimations({ subtree: true }).filter(animation => animation.animationName !== 'pcu-reveal').map(animation => {
                const timing = animation.effect.getComputedTiming();
                if (animation.animationName === 'pcu-appraisal-complete') animation.finished.then(
                    () => probe.nativeCompletions.push('finished'), () => probe.nativeCompletions.push('cancelled'));
                if (pauseAnimations) { animation.pause(); animation.currentTime = 450; }
                return { name: animation.animationName, duration: timing.duration,
                    delay: timing.delay, iterations: timing.iterations };
            });
        });
        window.__curiosRevealObserver.observe(document.querySelector('.pj-content'), { childList: true, subtree: true });
    }, { grade, pauseAnimations });
}

async function draw(page, grade, pauseAnimations = true) {
    await armReveal(page, grade, pauseAnimations);
    await page.getByRole('button', { name: '核對抽取', exact: true }).click();
    await page.getByRole('button', { name: '確認抽取', exact: true }).dblclick();
}
async function back(page) {
    if (await page.locator('.pcu-result.is-appraising').count()) await page.locator('.pcu-skip-reveal').click();
    // The receipt is paged; step to the page whose frame actually shows the return button.
    const ret = page.getByRole('button', { name: '返回奇物商人', exact: true });
    for (let i = 0; i < 6 && await ret.evaluate(n => { const r = n.getBoundingClientRect(), f = n.closest('.pvp-frame')?.getBoundingClientRect(); return !!f && (r.right > f.right + 1 || r.top > f.bottom - 1); }); i++) await page.locator('#pj-panel .pj-content>.pvp-pager>button').last().click();
    await ret.click();
}

async function economy(page) {
    return page.evaluate(() => JSON.stringify({ gambler: gameState.gambler,
        shards: gameState.player.shards, inventory: gameState.inventory, equipment: gameState.player.equipment }));
}

async function visualState(page, time) {
    return page.locator('.pcu-result').evaluate((box, time) => {
        box.getAnimations({ subtree: true }).filter(animation => animation.animationName !== 'pcu-reveal').forEach(animation => {
            animation.pause(); animation.currentTime = time;
        });
        return [...box.querySelectorAll('.pcu-reveal-item,.pcu-reveal-seal,.pcu-reveal-mote,.pcu-draw-orbit,.pcu-result-heading h3,.pcu-result-details')].map(node => {
            const style = getComputedStyle(node);
            return { opacity: style.opacity, transform: style.transform };
        });
    }, time);
}

async function screenshot(page, name) {
    const file = name + '.png';
    await page.locator('.pcu-result').evaluate(node => {
        window.getSelection()?.removeAllRanges();
        node.getAnimations().forEach(animation => {
            if (animation.animationName === 'pcu-reveal') animation.finish();
        });
    });
    await page.locator('.pcu-curios').evaluate(node => { node.scrollTop = 0; });
    await page.screenshot({ path: path.join(out, file) });
    screenshots.push(file);
}

async function assertStage(page, mode, grade, tier, motes) {
    const stage = page.locator('.pcu-reveal-stage');
    check(await page.locator('.pcu-result.pcu-appraisal').count() === 1, mode + ' appraisal receipt');
    check(await stage.getAttribute('data-grade') === grade && await stage.getAttribute('data-tier') === tier,
        mode + ' final grade ' + grade + ' maps to ' + tier);
    check(await stage.getAttribute('aria-hidden') === 'true', mode + ' visual stage is decorative');
    check(await stage.locator('.pcu-reveal-mote').count() === motes, mode + ' bounded mote count ' + motes);
    const decoded = await stage.locator('.pcu-reveal-item .pj-art img').evaluateAll(async imgs => {
        await Promise.all(imgs.map(img => img.decode()));
        return imgs.length === 1 && imgs.every(img => img.naturalWidth > 0 && img.naturalHeight > 0);
    });
    check(decoded, mode + ' existing equipment image decodes');
    check(await page.locator('.pcu-curios').evaluate(node => node.scrollWidth <= node.clientWidth + 1),
        mode + ' receipt no horizontal overflow');
    check(await page.locator('#pj-panel').evaluate(node => {
        const r = node.getBoundingClientRect();
        return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
    }), mode + ' panel fits viewport');
    check(await page.getByRole('button', { name: '跳過演出', exact: true }).isEnabled() &&
        await page.getByRole('button', { name: '返回地圖', exact: true }).isEnabled(), mode + ' exit controls enabled during reveal');
    check(await page.locator('.pcu-result').evaluate(box => {
        const controls = [...box.querySelectorAll('button:enabled')].filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
        return controls.length === 1 && controls[0].classList.contains('pcu-skip-reveal');
    }), mode + ' focused draw exposes only skip control inside receipt');
}

async function assertSettled(page, label) {
    try { await page.locator('.pcu-reveal-stage[data-phase=settled]').waitFor({ state: 'visible' }); }
    catch (error) {
        fs.writeFileSync(path.join(out, 'settle-diagnostic.json'), JSON.stringify({ label, state: await page.evaluate(() => {
            const stage = document.querySelector('.pcu-reveal-stage');
            return { probe: window.__curiosRevealProbe, phase: stage?.dataset.phase, classes: stage?.className,
                motion: document.documentElement.dataset.pxMotion, animation: stage && getComputedStyle(stage).animation,
                animations: stage?.getAnimations({ subtree: true }).map(animation => ({ name: animation.animationName, state: animation.playState })) };
        }) }, null, 2));
        throw error;
    }
    check(await page.locator('.pcu-result.is-appraising,.pcu-reveal-stage.is-revealing').count() === 0 &&
        await page.locator('.pcu-reveal-stage').evaluate(stage => stage.getAnimations({ subtree: true }).length === 0),
    label + ' finishes all presentation state');
    check(await page.locator('.pcu-result-heading h3').isVisible() && await page.locator('.pcu-result-details').isVisible() &&
        await page.locator('.pcu-result-actions').isVisible(), label + ' restores receipt heading details and actions');
    check(await page.locator('.pcu-curios').evaluate(node => node.scrollWidth <= node.clientWidth + 1),
        label + ' settled receipt reflows without horizontal overflow');
}

async function assertActionFocusLoop(page, label) {
    const returnButton = page.getByRole('button', { name: '返回奇物商人', exact: true });
    const equipmentButton = page.getByRole('button', { name: '整理裝備', exact: true });
    await returnButton.focus();
    await page.keyboard.press('ArrowLeft');
    check(await equipmentButton.evaluate(node => node === document.activeElement), label + ' ArrowLeft wraps past hidden skip to equipment');
    await page.keyboard.press('ArrowRight');
    check(await returnButton.evaluate(node => node === document.activeElement), label + ' ArrowRight wraps back to merchant');
}

async function reducedDraw(page, label, motion) {
    await page.evaluate(motion => PixelSettings.update({ motion }), motion);
    await draw(page, 'primordial');
    check(await page.evaluate(() => window.__curiosRevealProbe.savedBeforeReveal), label + ' transaction saved');
    await assertSettled(page, label);
    check(await page.locator('.pcu-reveal-stage').evaluate(node => node.getAnimations({ subtree: true }).length === 0),
        label + ' no reveal animations');
    check(await page.locator('.pcu-reveal-item').evaluate(node => Number(getComputedStyle(node).opacity) === 1),
        label + ' item remains visible');
    check(await page.locator('.pcu-reveal-seal').evaluate(node => Number(getComputedStyle(node).opacity) === 1),
        label + ' grade seal remains visible');
    check(await page.locator('.pcu-skip-reveal').isHidden(), label + ' skip button hidden for static result');
    await assertActionFocusLoop(page, label);
    await back(page);
}

async function main() {
    const browser = await chromium.launch();
    try {
        for (const [mode, width, height] of [['desktop', 1440, 900], ['portrait', 390, 844], ['landscape', 844, 390], ['short-landscape', 667, 375]]) {
            const context = await browser.newContext({ viewport: { width, height },
                isMobile: mode !== 'desktop', hasTouch: mode !== 'desktop', reducedMotion: 'no-preference' });
            const page = await context.newPage();
            page.on('pageerror', error => errors.push(mode + ': ' + error.message));
            page.on('dialog', dialog => { errors.push(mode + ': unexpected dialog: ' + dialog.message()); dialog.dismiss(); });
            await setup(page);

            await draw(page, 'primordial');
            check(await page.evaluate(() => gameState.gambler.totalRolls === 1 && gameState.gambler.totalFragmentsSpent === 0 &&
                gameState.player.shards === 10000 && gameState.inventory.length === 1 && !gameState.gambler.freeRollAvailable),
            mode + ' first free double click settles exactly once');
            const probe = await page.evaluate(() => window.__curiosRevealProbe);
            check(probe.stages === 1 && probe.savedBeforeReveal && probe.unlocked, mode + ' saved and unlocked before visual reveal');
            check(probe.animations.length > 0 && probe.animations.every(a => a.iterations === 1 &&
                a.duration > 0 && a.delay + a.duration <= 3600), mode + ' finite CSS animation within 3.6 seconds');
            await assertStage(page, mode, 'primordial', 'rare', 16);
            await visualState(page, 450);
            check(await page.locator('.pcu-draw-slip').count() === 5 && await page.locator('.pcu-draw-slip.is-chosen').count() === 1 &&
                await page.locator('.pcu-draw-orbit').evaluate(node => Number(getComputedStyle(node).opacity) > 0) &&
                await page.locator('.pcu-reveal-item').evaluate(node => Number(getComputedStyle(node).opacity) === 0) &&
                !await page.locator('.pcu-result-heading h3').isVisible() && !await page.locator('.pcu-result-details').isVisible(),
            mode + ' five draw slips precede item and hidden receipt details');
            if (height < 500) {
                check(await page.locator('.pcu-reveal-stage').evaluate(stage => {
                    const bounds = stage.getBoundingClientRect();
                    const viewport = stage.closest('.pj-content').getBoundingClientRect();
                    return bounds.top >= viewport.top && bounds.bottom <= viewport.bottom;
                }), mode + ' entire draw stage visible immediately without scrolling');
            }
            await screenshot(page, mode + '-draw-phase');
            await visualState(page, 1250);
            check(await page.locator('.pcu-draw-slip.is-chosen').evaluate(node => {
                const style = getComputedStyle(node);
                return Number(style.opacity) === 1 && Number(style.zIndex) === 20;
            }), mode + ' chosen slip holds in front before opening');
            if (mode === 'desktop') await screenshot(page, 'desktop-chosen-slip');
            const mid = await visualState(page, 2150);
            await screenshot(page, mode + '-mid-reveal');
            await visualState(page, 2850);
            if (mode === 'desktop') await screenshot(page, 'desktop-grade-stamp');
            const settled = await visualState(page, 3601);
            check(JSON.stringify(mid) !== JSON.stringify(settled), mode + ' CSS middle and settled frames differ');
            await assertSettled(page, mode + ' timeline endpoint');
            await screenshot(page, mode + '-settled');
            const savedEconomy = await economy(page);
            await page.evaluate(() => PixelJourney.refresh());
            check(await page.locator('.pcu-reveal-stage.is-revealing').count() === 0 &&
                await page.locator('.pcu-reveal-stage').evaluate(node => node.getAnimations({ subtree: true }).length === 0),
            mode + ' refreshing same receipt does not replay');
            check(await economy(page) === savedEconomy, mode + ' receipt refresh leaves economy unchanged');
            await back(page);

            await draw(page, 'primordial');
            check(await page.evaluate(() => gameState.gambler.totalRolls === 2 && gameState.gambler.totalFragmentsSpent === 200 &&
                gameState.player.shards === 9800 && gameState.inventory.length === 2), mode + ' paid double click settles exactly once');
            await assertStage(page, mode, 'primordial', 'rare', 16);
            const paidEconomy = await economy(page);
            await page.getByRole('button', { name: '返回地圖', exact: true }).click();
            check(await page.locator('#pj-panel').evaluate(node => !node.open), mode + ' closes during paused reveal');
            await page.clock.runFor(2000);
            check(await economy(page) === paidEconomy, mode + ' no delayed charge or reward after closing');
            await visitCurios(page);

            // The preceding clock step can advance recovery timestamps. Persist that
            // unrelated progress before taking the exact disk rollback baseline.
            await page.evaluate(() => {
                checkAndRecoverResources();
                if (!persistGameSnapshot({ recordOfflineTime: false, silent: true })) throw Error('QA rollback baseline save failed');
            });
            const beforeFailure = await economy(page);
            await page.evaluate(() => {
                window.__curiosDisk = storage.getItem('pixel_rpg_game_save');
                window.__curiosSetItem = storage.setItem;
                storage.setItem = () => { throw Error('QA appraisal save failure'); };
            });
            await draw(page, 'primordial');
            check((await page.locator('#pj-notice').innerText()).includes('存檔失敗'), mode + ' save failure reported');
            check(await page.locator('.pcu-reveal-stage').count() === 0 &&
                await page.evaluate(() => window.__curiosRevealProbe.stages === 0), mode + ' failed save never reveals an item');
            check(await economy(page) === beforeFailure && await page.evaluate(() =>
                storage.getItem('pixel_rpg_game_save') === window.__curiosDisk && !gamblerRollInProgress),
            mode + ' failure restores economy disk and transaction lock');
            await page.evaluate(() => { storage.setItem = window.__curiosSetItem; });

            await page.evaluate(() => {
                window.__curiosFixtureGenerator = generateGamblerEquipment;
                generateGamblerEquipment = () => null;
            });
            await draw(page, 'primordial');
            check((await page.locator('#pj-notice').innerText()).includes('生成裝備失敗') &&
                await page.locator('.pcu-reveal-stage').count() === 0 &&
                await page.evaluate(() => window.__curiosRevealProbe.stages === 0), mode + ' generation failure never reveals an item');
            if (await economy(page) !== beforeFailure || !await page.evaluate(() => storage.getItem('pixel_rpg_game_save') === window.__curiosDisk && !gamblerRollInProgress)) {
                fs.writeFileSync(path.join(out, mode + '-generation-failure-diagnostic.json'), JSON.stringify({
                    before: JSON.parse(beforeFailure), after: JSON.parse(await economy(page)),
                    disk: await page.evaluate(() => ({ before: JSON.parse(window.__curiosDisk), after: JSON.parse(storage.getItem('pixel_rpg_game_save')), locked: gamblerRollInProgress }))
                }, null, 2));
            }
            check(await economy(page) === beforeFailure && await page.evaluate(() =>
                storage.getItem('pixel_rpg_game_save') === window.__curiosDisk && !gamblerRollInProgress),
            mode + ' generation failure has no charge or reward');
            await page.evaluate(() => { generateGamblerEquipment = window.__curiosFixtureGenerator; });

            await draw(page, 'primordial');
            const beforeSkip = await economy(page);
            const diskBeforeSkip = await page.evaluate(() => storage.getItem('pixel_rpg_game_save'));
            if (mode === 'desktop') {
                await page.locator('.pcu-skip-reveal').focus();
                await page.keyboard.press('Enter');
            } else await page.locator('.pcu-skip-reveal').tap();
            await assertSettled(page, mode + ' skipped reveal');
            check(await page.locator('.pcu-result.is-appraising,.pcu-reveal-stage.is-revealing').count() === 0 &&
                await page.locator('.pcu-skip-reveal').isHidden(), mode + ' keyboard or touch skip ends draw immediately');
            check(await page.locator('.pcu-reveal-item').evaluate(node => Number(getComputedStyle(node).opacity) === 1) &&
                await page.locator('.pcu-result-heading h3').evaluate(node => Number(getComputedStyle(node).opacity) === 1),
            mode + ' skip immediately reveals item and name');
            check(await economy(page) === beforeSkip && await page.evaluate(() => storage.getItem('pixel_rpg_game_save')) === diskBeforeSkip,
                mode + ' skip does not change transaction or saved data');
            await assertActionFocusLoop(page, mode + ' skipped reveal');
            if (mode === 'desktop') {
                await page.waitForTimeout(3300);
                check(await page.evaluate(() => window.__curiosCues.length === 0), 'skip before opening prevents later reveal sound cues');
            }
            await back(page);

            await draw(page, 'primordial');
            const beforePausedReduce = await economy(page);
            const diskBeforePausedReduce = await page.evaluate(() => storage.getItem('pixel_rpg_game_save'));
            await page.evaluate(() => PixelSettings.update({ motion: 'reduce' }));
            await assertSettled(page, mode + ' reduce before paused timeline commits');
            check(await page.evaluate(() => window.__curiosRevealProbe.nativeCompletions.includes('cancelled')),
                mode + ' paused sentinel cancellation also completes presentation');
            check(await economy(page) === beforePausedReduce &&
                await page.evaluate(() => storage.getItem('pixel_rpg_game_save')) === diskBeforePausedReduce,
            mode + ' early reduce preserves transaction and saved data');
            await back(page);
            await page.evaluate(() => PixelSettings.update({ motion: 'full' }));

            await draw(page, 'primordial', false);
            const beforeReducedFlight = await economy(page);
            const diskBeforeReducedFlight = await page.evaluate(() => storage.getItem('pixel_rpg_game_save'));
            await page.locator('.pcu-reveal-stage').evaluate(stage => {
                if (window.__curiosRevealProbe.starts.some(event => event.trusted)) return;
                return new Promise(resolve => {
                    const started = event => {
                        if (event.target !== stage || event.animationName !== 'pcu-appraisal-complete') return;
                        stage.removeEventListener('animationstart', started); resolve();
                    };
                    stage.addEventListener('animationstart', started);
                });
            });
            await page.locator('.pcu-skip-reveal').focus();
            await page.evaluate(() => PixelSettings.update({ motion: 'reduce' }));
            await assertSettled(page, mode + ' reduced during draw');
            check(await page.evaluate(() => window.__curiosRevealProbe.nativeCompletions.includes('cancelled') ||
                window.__curiosRevealProbe.completions.some(event => event.type === 'animationcancel' && event.trusted)),
                mode + ' changing to reduce cancels the real CSS timeline');
            check(await economy(page) === beforeReducedFlight &&
                await page.evaluate(() => storage.getItem('pixel_rpg_game_save')) === diskBeforeReducedFlight,
            mode + ' changing motion during draw preserves transaction and saved data');
            await assertActionFocusLoop(page, mode + ' reduced during draw');
            await back(page);
            await page.evaluate(() => PixelSettings.update({ motion: 'full' }));

            await draw(page, 'epic');
            const beforeMidRefresh = await economy(page);
            await page.evaluate(() => PixelJourney.refresh());
            await assertSettled(page, mode + ' refreshed during draw');
            check(await economy(page) === beforeMidRefresh && await page.evaluate(() => window.__curiosRevealProbe.stages === 2),
                mode + ' refreshing active draw renders one static receipt without another transaction');
            await back(page);

            await draw(page, 'rare', false);
            const beforeNatural = await economy(page);
            await page.locator('.pcu-skip-reveal').focus();
            await assertSettled(page, mode + ' naturally completed reveal');
            check(await page.evaluate(() => window.__curiosRevealProbe.nativeCompletions.includes('finished') ||
                window.__curiosRevealProbe.completions.some(event => event.type === 'animationend' && event.trusted)),
                mode + ' native CSS completion naturally finishes reveal');
            check(await page.evaluate(() => JSON.stringify(window.__curiosCues.map(cue => cue.type)) === JSON.stringify(['chest_open', 'reward']) &&
                window.__curiosCues.every(cue => cue.saved)), mode + ' natural reveal cues play once after saved settlement');
            check(await page.getByRole('button', { name: '返回奇物商人', exact: true }).evaluate(node => node === document.activeElement),
                mode + ' natural completion moves focus away from hidden skip');
            check(await economy(page) === beforeNatural, mode + ' natural animation completion does not settle again');
            await assertActionFocusLoop(page, mode + ' naturally completed reveal');
            await back(page);

            if (mode === 'desktop') {
                const grades = await page.evaluate(() => EquipmentRaritySystem.grades.map(g => ({ id: g.id, label: g.label, rank: g.rank })));
                for (const grade of grades) {
                    await draw(page, grade.id === 'eternal' ? 'EtErNaL' : grade.id);
                    const tier = grade.rank < 4 ? 'plain' : grade.rank < 7 ? 'fine' : 'rare';
                    check(await page.locator('.pcu-reveal-stage').getAttribute('data-grade') === grade.id &&
                        await page.locator('.pcu-reveal-stage').getAttribute('data-tier') === tier &&
                        (await page.locator('.pcu-reveal-seal').innerText()).includes(grade.label),
                    'all final grade fixtures ' + grade.id + ' use canonical grade and label');
                    if (['fine', 'epic', 'primordial'].includes(grade.id)) {
                        await visualState(page, 2850);
                        const ornaments = await page.locator('.pcu-reveal-stage').evaluate(stage => {
                            const visible = selector => {
                                const node = stage.querySelector(selector), style = getComputedStyle(node);
                                return node.getClientRects().length > 0 && style.visibility === 'visible' && Number(style.opacity) > 0;
                            };
                            return { engraving: visible('.pcu-reveal-engraving'), fan: visible('.pcu-reveal-fan') };
                        });
                        check(ornaments.engraving === (tier !== 'plain') && ornaments.fan === (tier === 'rare'),
                            tier + ' ornament visibility follows final grade');
                        await screenshot(page, 'desktop-tier-' + tier);
                    }
                    await back(page);
                }
                await reducedDraw(page, 'explicit reduce setting', 'reduce');
                await page.emulateMedia({ reducedMotion: 'reduce' });
                await reducedDraw(page, 'system reduce setting', 'system');
                await page.evaluate(() => { PixelSettings.update({ motion: 'system' }); delete document.documentElement.dataset.pxMotion; });
                await draw(page, 'primordial');
                check(await page.locator('.pcu-reveal-stage').evaluate(node => node.getAnimations({ subtree: true }).length === 0),
                    'system reduce CSS fallback works without preference attribute');
                await back(page);
                await page.evaluate(() => PixelSettings.update({ motion: 'full' }));
                await draw(page, 'primordial');
                check(await page.evaluate(() => window.__curiosRevealProbe.animations.length > 0),
                    'explicit full setting overrides system reduce');
                await screenshot(page, 'desktop-full-over-system-reduce');
            } else {
                await reducedDraw(page, mode + ' reduced motion', 'reduce');
            }
            await context.close();
        }
        check(errors.length === 0, 'no unexpected browser errors or dialogs');
        fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ checks: results.length, results, errors, screenshots }, null, 2));
        console.log('PASS curios reveal ' + results.length + ' checks, ' + screenshots.length + ' screenshots');
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    console.error(error);
    fs.writeFileSync(path.join(out, 'failure.json'), JSON.stringify({ results, errors, screenshots, error: String(error) }, null, 2));
    process.exitCode = 1;
});
