'use strict';
// Exhaustive production-engine simulation in isolated browser contexts, plus
// physical NPC/station UI routes. Fixtures shorten travel and combat, not quest events.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fresh, approach, lines, accept, combat } = require('./test-pixel-story.cjs');
const { place, advanceLines } = require('./test-pixel-longform-browser.cjs');
const out = path.resolve(__dirname, '../tmp/full-simulation/story');
fs.mkdirSync(out, { recursive: true });
const report = { started: new Date().toISOString(), engine: [], ui: [], errors: [], fixtures: [
    'Disposable Chromium contexts; no player profile or original-game save access.',
    'Engine coverage invokes browser-loaded production state machines, chapter grants, native sequel settlement and real persistence for every content ID; it is not per-node mouse or touch coverage.',
    'Both original reply choices and both sequel decision branches run independently.',
    'Engine battles use generated region-zero enemies and production settlement; UI sample battles run the actual timed battle engine with boosted player stats.',
    'UI samples place the isolated player adjacent to authored NPCs/stations; movement traversal and human reading time are not measured.',
] };
const write = () => fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(report, null, 2));
const check = (value, label) => { assert.ok(value, label); report.ui.push(label); };
async function reload(p) { await p.reload(); await p.click('#load-game-btn'); await p.waitForFunction(() => window.PixelWorld?.active); }
async function tapAfterTravel(p, button) {
    // Teleport fixtures otherwise place consecutive unrelated stations at the
    // same screen coordinate only 80 ms apart, producing a native double tap.
    // Real walking takes longer; retain the application's duplicate-click guard.
    await p.waitForTimeout(600); await button.tap();
}

async function engineCampaign(p, campaignId, branch) {
    return p.evaluate(({ campaignId, branch }) => {
        const results = [];
        const expect = (condition, label) => { if (!condition) throw Error(label); };
        const economy = () => JSON.stringify([gameState.player.gold, gameState.player.exp, gameState.stats.kills, gameState.inventory, gameState.materials]);
        const persist = id => {
            expect(persistGameSnapshot({ recordOfflineTime: false, silent: true }), 'save ' + id);
            const disk = JSON.parse(storage.getItem(SAVE_KEY));
            expect(JSON.stringify(disk.pixelStory) === JSON.stringify(gameState.pixelStory), 'read-back ' + id);
        };
        const c = PixelLongformData.campaigns.find(c => c.id === campaignId);
        gameState.player.class = c.className;
        gameState.pixelStory = { version: 2, completed: [], claimed: [], dialogue: {} };
        gameState.inventory = [];
        gameState.player.gold = 1000;
        gameState.maxInventory = 500;
        for (const r of PixelStoryData.chaptersFor(c.className)) {
            const event = (type, extra = {}) => ({ type, chapterId: r.chapterId, mapId: r.mapId, npcId: r.start, ...extra });
            expect(PixelStorySystem.view(gameState).route.chapterId === r.chapterId, 'sequential chapter ' + r.chapterId);
            expect(PixelStorySystem.apply(gameState, event('accept', { choice: branch === 'people' ? 0 : 1 })), 'accept ' + r.chapterId);
            const nodeResults = [];
            for (const [index, n] of r.steps.entries()) {
                expect(!PixelStorySystem.apply(gameState, event('claim')), 'premature claim ' + r.chapterId);
                const e = n.battle ? event('victory', { regionId: n.regionId }) : event('talk', { mapId: n.mapId || r.mapId, npcId: n.npc });
                expect(PixelStorySystem.apply(gameState, e), 'step ' + r.chapterId + ':' + index);
                nodeResults.push({ id: r.chapterId + ':' + index, type: n.battle ? 'victory' : 'talk', status: 'PASS' });
            }
            expect(PixelStorySystem.apply(gameState, event('claim')), 'claim ' + r.chapterId);
            expect(PixelStorySystem.grantReward(gameState, r.chapterId, createStarterPackConsumable), 'grant ' + r.chapterId);
            const rewards = economy();
            expect(!PixelStorySystem.apply(gameState, event('claim')), 'duplicate claim ' + r.chapterId);
            expect(!PixelStorySystem.grantReward(gameState, r.chapterId, createStarterPackConsumable), 'duplicate grant ' + r.chapterId);
            expect(rewards === economy(), 'duplicate reward mutated economy ' + r.chapterId);
            persist(r.chapterId);
            results.push({ id: r.chapterId, kind: r.finale ? 'ending' : 'chapter', branch, status: 'PASS', nodes: nodeResults, onceOnlyReward: true, persistenceReadBack: true });
        }
        const side = PixelSidequestSystem;
        for (const [type, npcId] of [['accept', 'innkeeper'], ['clue', 'inn-helper'], ['clue', 'parcel-carrier'], ['confront', 'shortweight-vendor'], ['claim', 'innkeeper']]) {
            const event = { questId: side.id, type, npcId, mapId: side.people[npcId], choice: branch === 'people' ? 0 : 1 };
            expect(side.apply(gameState, event), 'sidequest ' + type);
            expect(!side.apply(gameState, event), 'duplicate sidequest ' + type);
        }
        persist(side.id);
        results.push({ id: side.id, campaignId, kind: 'sidequest', branch, status: 'PASS', persistenceReadBack: true });
        for (const q of c.quests) {
            const accept = { type: 'accept', questId: q.id, npcId: c.start, mapId: c.startMap };
            expect(PixelLongformSystem.apply(gameState, accept), 'accept ' + q.id);
            expect(!PixelLongformSystem.apply(gameState, accept), 'duplicate accept ' + q.id);
            const nodeResults = [];
            for (const n of q.steps) {
                const event = { type: n.type, questId: q.id, nodeId: n.id, targetId: n.targetId, mapId: n.mapId };
                expect(!PixelLongformSystem.apply(gameState, { ...event, mapId: 'wrong-map' }), 'wrong map ' + n.id);
                if (n.type === 'deduce') { expect(!PixelLongformSystem.apply(gameState, { ...event, answer: 'wrong-answer' }), 'wrong deduction ' + n.id); event.answer = n.answer; }
                if (n.type === 'choice') event.choice = branch;
                if (n.type === 'battle') {
                    const challenge = { kind: 'longform', campaignId: c.id, questId: q.id, nodeId: n.id, targetId: n.targetId, mapId: n.mapId, regionIndex: 0, receiptId: 'full-simulation:' + branch + ':' + n.id };
                    const enemy = generateEnemy(REGIONS[0], false);
                    const kills = gameState.stats.kills;
                    const progress = gameState.battleProgress;
                    PixelLongform.settle('victory', challenge, enemy, null);
                    expect(gameState.stats.kills === kills + 1, 'native reward ' + n.id);
                    expect(gameState.battleProgress === progress, 'field progress changed ' + n.id);
                    const rewards = economy(); let rejected = false;
                    try { PixelLongform.settle('victory', challenge, enemy, null); } catch (_) { rejected = true; }
                    expect(rejected && rewards === economy(), 'duplicate native rewards ' + n.id);
                } else expect(PixelLongformSystem.apply(gameState, event), 'event ' + n.id);
                expect(!PixelLongformSystem.apply(gameState, event), 'duplicate event ' + n.id);
                nodeResults.push({ id: n.id, type: n.type, status: 'PASS' });
            }
            expect(PixelLongformSystem.view(gameState, q.id).complete, 'complete ' + q.id);
            persist(q.id);
            results.push({ id: q.id, kind: 'longform-' + q.kind, branch, status: 'PASS', nodes: nodeResults, onceOnlyReward: true, persistenceReadBack: true });
        }
        return results;
    }, { campaignId, branch });
}

async function uiStory(p, mode) {
    await approach(p, 'elder'); await accept(p, mode === 'desktop' ? 0 : 1);
    for (const id of ['innkeeper', 'treekeeper']) {
        await approach(p, id); await lines(p); await p.getByRole('button', { name: '記下線索並保存', exact: true }).click();
    }
    await p.keyboard.press('Escape');
    await combat(p, 'azure_foothills', mode === 'mobile');
    check(await p.evaluate(() => PixelBattle.phase === 'result' && gameState.pixelBattle.outcome === 'victory' && PixelStorySystem.view(gameState).step === 3), mode + ' actual field battle advances original chapter');
    await p.getByRole('button', { name: '返回原地', exact: true }).click();
    await approach(p, 'elder'); await lines(p);
    const claim = p.getByRole('button', { name: '回報並領取紀念物', exact: true });
    if (mode === 'mobile') await tapAfterTravel(p, claim); else await claim.dblclick();
    check(await p.evaluate(() => PixelStorySystem.view(gameState, 'guardian.ch00').complete && gameState.pixelStory.rewardClaims['guardian.ch00']), mode + ' original chapter physical NPC UI claim');
    await p.screenshot({ path: path.join(out, mode + '-story-complete.png') });
    await reload(p);
    check(await p.evaluate(() => PixelStorySystem.view(gameState, 'guardian.ch00').complete), mode + ' original UI reward receipt reload');
}

async function uiLongform(p, mode, questIndex = 0) {
    await p.evaluate(() => { window.storyClickTrace = []; document.addEventListener('click', e => storyClickTrace.push({ text: e.target.textContent?.slice(0, 80), detail: e.detail, pointerType: e.pointerType, time: Date.now() }), true); });
    await p.evaluate(() => {
        gameState.pixelStory.completed.push('guardian.ch10'); gameState.pixelStory.claimed.push('guardian.ch10');
        gameState.player.atk = 1e8; gameState.player.def = 1e8; gameState.player.hp = gameState.player.maxHp = 1e8;
        gameState.player.ap = 100;
    });
    const q = await p.evaluate(index => PixelLongformSystem.campaign(gameState).quests[index], questIndex);
    if (questIndex) await p.evaluate(id => { gameState.pixelStory.longform.quests[id] = { complete: true }; }, q.prerequisite);
    const contact = await p.evaluate(() => { const c = PixelLongformSystem.campaign(gameState); return { mapId: c.startMap, id: c.start }; });
    await place(p, contact.mapId, contact.id);
    await p.keyboard.press('e');
    while (await p.getByRole('button', { name: '繼續交談', exact: true }).count()) await p.getByRole('button', { name: '繼續交談', exact: true }).click();
    await p.getByRole('button', { name: '續作 · 主線 · ' + q.title + ' · ! 可接取', exact: true }).click();
    await p.getByRole('button', { name: '接受續作委託並保存', exact: true }).click();
    for (const n of q.steps) {
        const npc = ['talk', 'report'].includes(n.type);
        await place(p, n.mapId, npc ? q.id + ':' + n.targetId : n.targetId, npc ? 'npc' : 'station');
        await p.keyboard.press('e');
        if (npc) {
            while (await p.getByRole('button', { name: '繼續交談', exact: true }).count()) await p.getByRole('button', { name: '繼續交談', exact: true }).click();
            await p.locator('#pl-service').getByRole('button', { name: '續作 · ' + n.label + ' · 主線' + (n.type === 'report' ? ' ? 可回報' : ''), exact: true }).click();
        }
        await advanceLines(p);
        if (n.type === 'choice' || n.type === 'deduce') {
            const option = n.options.find(o => o.id === (n.type === 'deduce' ? n.answer : mode === 'desktop' ? 'people' : 'records'));
            await p.locator('.plf-actions').getByRole('button', { name: option.label, exact: true }).click();
        } else if (n.type === 'battle') {
            await p.getByRole('button', { name: '開始劇情交鋒', exact: true }).click();
            for (let i = 0; i < 180 && await p.evaluate(() => PixelBattle.phase !== 'result'); i++) {
                await p.evaluate(() => { gameState.player.atk = 1e8; gameState.player.def = 1e8; gameState.player.hp = gameState.player.maxHp = 1e8; });
                await p.clock.runFor(500);
            }
            check(await p.evaluate(() => PixelBattle.phase === 'result' && gameState.pixelBattle.outcome === 'victory'), mode + ' actual sequel timed battle wins');
            await p.getByRole('button', { name: '返回續作記事', exact: true }).click();
        } else {
            const button = p.getByRole('button', { name: n.type === 'report' ? '結案並收錄記事' : '確認記錄並保存', exact: true });
            if (mode === 'mobile') await tapAfterTravel(p, button); else await button.dblclick();
        }
        const progressed = await p.evaluate(({ id, nodeId }) => PixelLongformSystem.view(gameState, id).node?.id !== nodeId, { id: q.id, nodeId: n.id });
        if (!progressed) {
            fs.writeFileSync(path.join(out, mode + '-ui-failure.json'), JSON.stringify(await p.evaluate(id => ({ view: PixelLongformSystem.view(gameState, id), clicks: storyClickTrace, world: PixelWorld.getSnapshot(), html: document.querySelector('#pj-panel')?.innerHTML }), q.id), null, 2));
            await p.screenshot({ path: path.join(out, mode + '-ui-failure.png') });
        }
        check(progressed, mode + ' UI node ' + n.id);
    }
    await p.screenshot({ path: path.join(out, mode + '-longform-' + q.id + '-complete.png') });
    check(await p.locator('.plf-journal').evaluate(n => n.scrollWidth <= n.clientWidth + 1), mode + ' sequel no horizontal overflow');
    await reload(p);
    check(await p.evaluate(id => PixelLongformSystem.view(gameState, id).complete, q.id), mode + ' sequel completed receipt reload');
}

async function uiSidequest(p, mode) {
    const talk = async id => {
        const mapId = await p.evaluate(id => PixelSidequestSystem.people[id], id);
        await place(p, mapId, id); await p.keyboard.press('e');
        while (await p.getByRole('button', { name: '繼續交談', exact: true }).count()) await p.getByRole('button', { name: '繼續交談', exact: true }).click();
        await p.getByRole('button', { name: /^支線 · 少了半袋的米/ }).click();
        while (await p.getByRole('button', { name: '繼續', exact: true }).count()) await p.getByRole('button', { name: '繼續', exact: true }).click();
    };
    const submit = async name => {
        const button = p.getByRole('button', { name, exact: true });
        if (mode === 'mobile') await tapAfterTravel(p, button); else await button.dblclick();
    };
    await talk('innkeeper'); await submit('接受支線並保存');
    for (const id of mode === 'mobile' ? ['parcel-carrier', 'inn-helper'] : ['inn-helper', 'parcel-carrier']) {
        await talk(id); await submit('記下證言並保存');
    }
    await talk('shortweight-vendor'); await p.getByRole('button', { name: '請他當面說清楚', exact: true }).click();
    await submit('確認對質並保存'); await talk('innkeeper'); await submit('結案並收錄謝箋');
    check(await p.evaluate(() => PixelSidequestSystem.view(gameState).complete), mode + ' all short-rice physical NPC steps complete');
    await p.screenshot({ path: path.join(out, mode + '-sidequest-complete.png') });
    await reload(p);
    check(await p.evaluate(() => PixelSidequestSystem.view(gameState).complete && PixelSidequestSystem.action(gameState, 'innkeeper') === null), mode + ' short-rice reload prevents repeated claim');
}

async function main() {
    const browser = await chromium.launch();
    try {
        const campaigns = require('../js/pixel-longform-data.js').campaigns;
        if (process.env.STORY_UI_ONLY === '1') {
            const prior = JSON.parse(fs.readFileSync(path.join(out, 'results.json'), 'utf8'));
            report.engine = prior.engine;
            report.ui.push(...prior.ui.filter(label => label.includes('all receipts and economy')));
        }
        for (const branch of process.env.STORY_UI_ONLY === '1' ? [] : ['people', 'records']) for (const c of campaigns) {
            const context = await browser.newContext(); const p = await context.newPage();
            p.on('pageerror', e => report.errors.push(e.message)); p.on('dialog', d => d.accept());
            await fresh(p, c.className);
            report.engine.push(...await engineCampaign(p, c.id, branch));
            const before = await p.evaluate(() => JSON.stringify([gameState.pixelStory, gameState.player.gold, gameState.player.exp, gameState.stats.kills]));
            await reload(p);
            check(await p.evaluate(before => JSON.stringify([gameState.pixelStory, gameState.player.gold, gameState.player.exp, gameState.stats.kills]) === before, before), c.id + '/' + branch + ' all receipts and economy unchanged after actual reload');
            write(); console.log('PASS campaign', c.id, branch, report.engine.length); await context.close();
        }
        for (const mode of ['desktop', 'mobile']) {
            const context = await browser.newContext({ viewport: mode === 'desktop' ? { width: 1440, height: 900 } : { width: 390, height: 844 }, isMobile: mode === 'mobile', hasTouch: mode === 'mobile' });
            const p = await context.newPage(); p.setDefaultTimeout(7000);
            p.on('pageerror', e => report.errors.push(e.message)); p.on('dialog', d => d.accept());
            await fresh(p); await uiStory(p, mode); await uiSidequest(p, mode);
            await uiLongform(p, mode); await uiLongform(p, mode, 2); await context.close(); write();
        }
        check(report.errors.length === 0, 'no page errors');
        report.finished = new Date().toISOString(); report.status = 'PASS';
        report.summary = { uniqueOriginalChapters: new Set(report.engine.filter(x => ['chapter', 'ending'].includes(x.kind)).map(x => x.id)).size, uniqueEndings: new Set(report.engine.filter(x => x.kind === 'ending').map(x => x.id)).size, uniqueLongform: new Set(report.engine.filter(x => x.kind.startsWith('longform')).map(x => x.id)).size, uniqueSidequests: new Set(report.engine.filter(x => x.kind === 'sidequest').map(x => x.id)).size, contentBranchRuns: report.engine.length, nodeRuns: report.engine.reduce((n, r) => n + (r.nodes?.length || 0), 0), uiChecks: report.ui.length };
        write(); console.log(JSON.stringify(report.summary));
    } finally { await browser.close(); }
}
main().catch(error => { report.status = 'FAIL'; report.failure = String(error.stack || error); write(); console.error(error); process.exitCode = 1; });
