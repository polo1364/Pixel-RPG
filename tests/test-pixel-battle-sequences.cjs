'use strict';
// Real handlers and production combat in disposable browser profiles. Fixtures
// select location/resources; they never replace settlement or slot persistence.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fresh } = require('./test-pixel-story.cjs');
const { field } = require('./pixel-encounter-helpers.cjs');
const out = path.resolve(__dirname, '../tmp/full-simulation/continuation-battles');
fs.mkdirSync(out, { recursive: true });
const report = { started: new Date().toISOString(), checks: [], cases: [], failures: [], errors: [], limitations: ['Disposable Chromium desktop/mobile profiles only; no real player saves.', 'Location/resource fixtures accelerate transitions; this verifies lifecycle and settlement, not combat balance.', 'The game offers surrender; no independent flee action exists.'] };
const write = () => fs.writeFileSync(path.join(out, (process.env.SEQUENCE_REPORT || 'results') + '.json'), JSON.stringify(report, null, 2));
function check(ok, label, actual) { report.checks.push({ label, passed: !!ok }); if (!ok) { report.failures.push({ label, actual }); console.log('FAIL ' + label, actual); } }
const ledger = p => p.evaluate(() => JSON.stringify({ gold: gameState.player.gold, exp: gameState.player.exp, kills: gameState.stats.kills, ap: gameState.player.ap, inventory: gameState.inventory.map(i => [i.id, i.quantity || 1]), battle: gameState.pixelBattle, dungeon: gameState.dungeons.records, tower: gameState.endlessMode }));
async function reload(p) { await p.reload(); await p.click('#load-game-btn'); await p.waitForFunction(() => PixelBattle.active || PixelWorld.active); }
async function prepare(p) { await p.evaluate(() => { gameState.player.hp = gameState.player.maxHp; gameState.player.ap = 100; gameState.hpRegenTime = gameState.apRegenTime = Date.now(); }); }
async function startField(p) { await prepare(p); await field(p); assert.equal(await p.evaluate(() => PixelBattle.encounter()), true); }
async function cancelThreeTimes(p, label, mode) {
    const before = await ledger(p);
    for (let i = 0; i < 3; i++) {
        const action = p.locator('.pb-footer button').first();
        await action.click(); await p.getByRole('button', { name: '繼續戰鬥', exact: true }).click();
        const actual = await action.innerText();
        check(actual === label, mode + ' cancel surrender preserves ' + label + ' cycle ' + i, actual);
        check(await ledger(p) === before && await p.evaluate(() => PixelBattle.phase === 'combat'), mode + ' cancel surrender no settlement cycle ' + i);
    }
}
async function surrender(p) { await p.locator('.pb-footer button').first().click(); await p.getByRole('button', { name: '確認認輸', exact: true }).dblclick(); assert.equal(await p.evaluate(() => PixelBattle.phase), 'result'); }
async function cleanup(p, label) {
    const state = await p.evaluate(() => ({ active: isBattleInProgress, encounter: !!gameState.activeEncounter, classCombat: !!gameState.player.classCombat, shared: !!gameState.player.sharedPassiveCombat, dots: !!gameState.player.monsterSkillDots, debuffs: !!gameState.player.monsterSkillDebuffs, callback: !!battleEndCallback, cancel: !!activeBattleCancel, surrender: !!activeBattleSurrender }));
    check(Object.values(state).every(v => !v), label + ' battle runtime cleared', state);
}
async function provider(p) { await p.evaluate(() => { PixelJourney.close(); PixelLife.close(); PixelWorld.leave(); const b = PixelVillageDesigns.buildingFor('village', 'travel'), npc = PixelLife.npcs(b.roomId).find(n => n.serviceGroup === 'travel'); gameState.pixelWorld = { version: 1, mapId: b.roomId, position: { x: (npc.x + .5) * 32, y: (npc.y + 1.5) * 32 }, facing: 'up' }; PixelWorld.enter(); PixelLife.talk(npc.id); }); }
async function roster(p) { await p.click('#pw-menu'); await p.getByRole('button', { name: /^九職業角色名冊/ }).click(); await p.locator('#ps-slots').waitFor({ state: 'visible' }); }
async function run(p, mode) {
    await fresh(p); await p.evaluate(() => { gameState.player.skills = []; });
    await startField(p);
    await cancelThreeTimes(p, '認輸回村', mode + ' field');
    check(await p.evaluate(() => !!PixelSlotsUI.blocked()), mode + ' roster blocked during pending combat');
    await surrender(p); await cleanup(p, mode + ' field defeat');
    const lost = await ledger(p); await p.evaluate(() => surrenderBattle());
    check(await ledger(p) === lost, mode + ' stale surrender callback cannot settle twice');
    await reload(p); check(await ledger(p) === lost, mode + ' canceled-then-defeated receipt survives reload once');
    await p.getByRole('button', { name: '返回青禾村', exact: true }).click();
    check(await p.evaluate(() => !PixelBattle.active && !gameState.pixelBattle && !PixelSlotsUI.blocked()), mode + ' defeat close releases roster and receipt');
    report.cases.push({ mode, sequence: 'field-cancel-three-surrender-double-stale-reload-close' });

    await startField(p);
    const opening = await p.evaluate(() => ({ class: gameState.player.classCombat, shield: gameState.player.shield, classShields: gameState.player.classShields, ap: gameState.player.ap, enemy: gameState.activeEncounter.enemySnapshot.catalogId }));
    await p.evaluate(() => persistGameSnapshot()); await reload(p);
    const resumed = await p.evaluate(() => ({ class: gameState.player.classCombat, shield: gameState.player.shield, classShields: gameState.player.classShields, ap: gameState.player.ap, enemy: gameState.activeEncounter.enemySnapshot.catalogId }));
    check(JSON.stringify(resumed) === JSON.stringify(opening), mode + ' next battle reload preserves opening runtime without duplicate shield/AP', { opening, resumed });
    await p.locator('.atb-auto').click();
    const kills = await p.evaluate(() => gameState.stats.kills);
    for (let n = 0; n < 100 && await p.evaluate(() => PixelBattle.phase === 'combat'); n++) {
        await p.evaluate(() => { gameState.player.atk = 1e10; gameState.player.def = 1e10; gameState.player.hp = gameState.player.maxHp; });
        await p.clock.runFor(400);
    }
    check(await p.evaluate(k => gameState.pixelBattle.outcome === 'victory' && gameState.stats.kills === k + 1, kills), mode + ' post-defeat second battle wins exactly once');
    await cleanup(p, mode + ' field victory');
    const won = await ledger(p); await reload(p); check(await ledger(p) === won, mode + ' second battle reward reload once');
    await p.getByRole('button', { name: '返回原地', exact: true }).click();
    report.cases.push({ mode, sequence: 'defeat-new-battle-resume-victory-reload-close' });

    // Cross-character creation and switching use the roster UI and its reload.
    const guardianKills = await p.evaluate(() => gameState.stats.kills);
    await roster(p); await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-slot="dao"]')).click();
    await p.fill('#character-name', '順序測試道尊'); await p.click('#confirm-character-btn');
    await p.getByText('方案一', { exact: true }).click(); await p.click('#confirm-skill-btn'); await p.waitForFunction(() => window.PixelWorld?.active);
    check(await p.evaluate(() => gameState.stats.kills === 0 && !gameState.activeEncounter && !gameState.player.classCombat), mode + ' new class inherits no encounter or rewards');
    await startField(p); await surrender(p); await cleanup(p, mode + ' second class defeat'); await p.getByRole('button', { name: '返回青禾村', exact: true }).click();
    await roster(p); const navigation = p.waitForEvent('load'); await p.evaluate(() => PixelSlotsUI.switchTo('guardian')); await navigation; await p.waitForFunction(() => window.PixelWorld?.active && gameState.player.class === '護法真君'); /* roster paging is covered by the roster tests; this sequence only needs the switch itself */
    check(await p.evaluate(k => gameState.player.class === '護法真君' && gameState.stats.kills === k && !gameState.pixelBattle && !gameState.activeEncounter, guardianKills), mode + ' switch back preserves original rewards and clears encounter');
    report.cases.push({ mode, sequence: 'victory-new-class-defeat-switch-back' });

    await prepare(p); await provider(p); await p.evaluate(() => { gameState.player.level = 100; recalculateStats(); gameState.player.hp = gameState.player.maxHp; PixelServiceAccess.withContinuation('tower',()=>PixelTower.open()); });
    await p.locator('[data-tower-start=first]').click(); await p.getByRole('button', { name: '確認登塔', exact: true }).click();
    await cancelThreeTimes(p, '退出挑戰', mode + ' tower');
    await p.screenshot({ path: path.join(out, (process.env.SEQUENCE_REPORT || 'results') + '-' + mode + '-tower-cancel.png') });
    const towerAp = await p.evaluate(() => gameState.player.ap);
    await surrender(p); await cleanup(p, mode + ' tower defeat');
    check(await p.evaluate(ap => gameState.endlessMode.todayFailed && !gameState.endlessMode.active && gameState.player.ap === ap, towerAp), mode + ' tower canceled-then-surrender keeps no-refund and daily lock');
    const towerLost = await ledger(p); await reload(p); check(await ledger(p) === towerLost, mode + ' tower defeat reload once');
    await p.getByRole('button', { name: '返回塔前', exact: true }).click();
    await p.evaluate(() => PixelJourney.close());
    await startField(p); check(await p.evaluate(() => !gameState.pixelBattle.challenge && !gameState.endlessMode.active), mode + ' field after tower has no tower settlement context');
    await surrender(p); await p.getByRole('button', { name: '返回青禾村', exact: true }).click();
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), mode + ' resulting map fits viewport');
    report.cases.push({ mode, sequence: 'tower-cancel-three-surrender-reload-field-defeat' });
}
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [mode, width, height] of [['desktop', 1440, 900], ['portrait', 390, 844], ['landscape', 844, 390]]) {
            const context = await browser.newContext({ viewport: { width, height }, isMobile: mode !== 'desktop', hasTouch: mode !== 'desktop' });
            const p = await context.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => report.errors.push(e.message)); p.on('dialog', d => d.dismiss());
            try { await run(p, mode); } finally { await context.close(); write(); }
        }
        check(report.errors.length === 0, 'no browser page errors', report.errors);
        report.finished = new Date().toISOString(); write();
        assert.equal(report.failures.length, 0, 'sequence failures: ' + JSON.stringify(report.failures));
        console.log('PASS battle sequences ' + report.checks.length + ' checks / ' + report.cases.length + ' cases');
    } catch (e) { report.failure = e.stack; write(); throw e; } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
