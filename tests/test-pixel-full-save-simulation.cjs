'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { fresh } = require('./test-pixel-story.cjs');
const out = path.resolve(__dirname, '../tmp/full-simulation/saves');
fs.mkdirSync(out, { recursive: true });
const report = { checks: [], modes: {}, errors: [], limitations: [
    'Disposable Chromium profiles. Real creation, persistence, roster switching, file download and file-input import; no player save access.',
    'Per-role progress fixtures exercise a representative cross-system combination, not every possible combination or every gameplay transaction.',
    'Global display/audio settings intentionally remain outside the per-character roster.',
] };
const check = (value, label) => { assert.ok(value, label); report.checks.push(label); };
const saveReport = () => fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(report, null, 2));

// Select stable gameplay records, excluding derived combat stats, generated map
// caches and last-online timestamps which the production loader refreshes.
function fingerprint(s) {
    const p = s.player;
    return {
        identity: { name: p.name, class: p.class, level: p.level, difficulty: s.gameDifficulty },
        economy: { gold: p.gold, exp: p.exp, shards: p.shards, materials: s.materials },
        inventory: s.inventory,
        equipment: p.equipment,
        skills: p.skills,
        cultivation: { realm: p.cultivation.realm, layer: p.cultivation.layer, exp: p.cultivation.cultivationExp, points: p.cultivationPoints },
        techniques: { levels: p.cultivationSystem.techniqueLevels, primary: p.cultivationSystem.primaryTechniques, catalysts: p.cultivationCatalysts },
        alchemy: { exp: p.alchemy.exp, materials: p.alchemy.materials },
        forging: { exp: p.forging.exp, materials: p.forging.materials },
        artifacts: p.cultivationSystem.artifacts,
        enlightenment: { points: p.enlightenment.points, learned: p.cultivationSystem.enlightenment.learned },
        destiny: { root: p.spiritRoot, quality: p.spiritRootQuality, fate: p.mingge, level: p.minggeLevel },
        heart: p.heartDemon,
        builds: { archetype: s.primaryArchetype, element: s.fiveElementStart, talents: s.iteration.talents },
        iteration: { count: s.iteration.count, availableIP: s.iteration.availableIP, totalIP: s.iteration.totalIP, shards: s.iteration.reincarnationShards },
        story: s.pixelStory,
        mounts: s.pixelMounts,
        pets: s.pets,
        companions: s.companions,
        cards: { collection: s.cards.collection, equipped: s.cards.equipped, shards: s.cards.shards },
        dungeon: s.dungeons.records,
        timeDungeons: s.timeCycleDungeons.records,
        elements: { progress: s.zodiac, codex: s.zodiacCodex },
        tower: { checkpoint: s.endlessMode.checkpoint, highestFloor: s.endlessMode.highestFloor, stats: s.endlessMode.stats },
        daily: { quests: s.dailyQuests.quests, totalCompleted: s.dailyQuests.totalCompleted },
        honors: { unlocked: s.titles.unlocked, equipped: s.titles.equippedSlots, achievements: s.achievements },
        codex: { monsters: Object.entries(s.codex.monsters).filter(([, m]) => m.killCount > 0), stats: s.codex.stats },
        autoGear: s.autoEquipment,
        supplies: s.autoPotionConfig,
        curios: s.gambler,
        treasure: { seed: s.pixelTreasure.seed, history: s.pixelTreasure.history },
        offline: s.offline.stats,
        world: { mapId: s.pixelWorld.mapId, position: s.pixelWorld.position, facing: s.pixelWorld.facing },
    };
}
async function roster(p) {
    await p.click('#pw-menu');
    await p.getByRole('button', { name: /^九職業角色名冊/ }).click();
    await p.locator('#ps-slots').waitFor({ state: 'visible' });
    await p.getByRole('button', { name: '九職業名冊', exact: true }).click();
}
async function switchSlot(p, id) {
    await roster(p); const navigation = p.waitForEvent('load');
    await p.locator(`#ps-slots [data-slot="${id}"]`).click();
    await navigation; await p.waitForFunction(() => window.PixelWorld?.active);
}
async function downloadRoster(p, mode, name) {
    await roster(p); const waiting = p.waitForEvent('download');
    await p.getByRole('button', { name: '備份與恢復', exact: true }).click();
    await p.getByRole('button', { name: '匯出九角色', exact: true }).click();
    const target = path.join(out, mode + '-' + name + '.json');
    await (await waiting).saveAs(target); return target;
}
async function fixture(p, index) {
    return p.evaluate(i => {
        const s = gameState, p = s.player, id = PixelSaveSlots.idFor(p.class), now = Date.now();
        p.level = 20 + i; p.exp = i * 3; p.gold = 10000 + i * 101; p.shards = 500 + i;
        p.cultivation.cultivationExp = 10 + i;
        const cs = CultivationSystem.createInitialState();
        cs.cultivationPoints = 800 + i; cs.techniqueLevels.ct_azure_edge = i + 1; cs.primaryTechniques = ['ct_azure_edge'];
        cs.alchemy.exp = 10 + i; cs.alchemy.materials.herb = 300 + i;
        cs.forging.exp = 20 + i; cs.forging.materials.iron = 400 + i;
        cs.enlightenment.points = 200 + i;
        const recipe = CultivationContent.forgingRecipes.find(r => r.id === 'cf_pine_sword');
        cs.artifacts.cf_pine_sword = { recipeId: recipe.id, quality: 'good', result: recipe.result, createdAt: now - i * 1000 };
        CultivationSystem.reconcilePlayer(p, cs);
        Object.assign(p.alchemy, { exp: cs.alchemy.exp, materials: { ...cs.alchemy.materials } });
        Object.assign(p.forging, { exp: cs.forging.exp, materials: { ...cs.forging.materials } });
        p.enlightenment.points = cs.enlightenment.points;
        p.cultivationCatalysts = { cf_catalyst_1_minor: 10 + i };
        p.spiritRoot = Object.keys(SPIRIT_ROOTS)[i % Object.keys(SPIRIT_ROOTS).length]; p.spiritRootQuality = i % 3;
        p.mingge = Object.keys(MINGGE_DATA)[i]; p.minggeLevel = i + 1;
        p.heartDemon = HeartDemonSystem.normalize({ values: { wrath: 20 + i, greed: i } });
        s.materials = { enhanceStone: 100 + i, reforgeStone: 110 + i, evolutionStone: 120 + i, eternalSource: 130 + i };
        s.inventory = [createStarterPackConsumable('hp', i + 2), createStarterPackConsumable('ap', i + 3)];
        s.inventory.forEach((item, n) => { item.id = id + '-supply-' + n; InventoryUtils.normalizeConsumableItem(item); });
        const equipmentSet = Object.values(EQUIPMENT_SETS).find(set => set.items.some(item => item.type === 'weapon'));
        const weapon = createSetEquipmentItem(equipmentSet.items.find(item => item.type === 'weapon'), equipmentSet, EquipmentRaritySystem.grades[0], id + '-weapon', '青雲山麓');
        weapon.enhance = i % 3; weapon.hpRegen ??= 0; weapon.expBonus ??= 0; p.equipment.weapon = weapon;
        s.primaryArchetype = BuildArchetypeCatalog.ids[i % BuildArchetypeCatalog.ids.length];
        s.fiveElementStart = ['wood', 'fire', 'earth', 'metal', 'water'][i % 5];
        const talents = Object.fromEntries(Object.values(ITERATION_TALENTS).flatMap(series => Object.keys(series.talents).map(id => [id, id === 'power' ? 1 : 0])));
        Object.assign(s.iteration, { count: i, totalIP: 30 + i, availableIP: 20 + i, talents, reincarnationShards: 600 + i });
        const c = PixelLongformSystem.campaign(s), q = c.quests[0];
        s.pixelStory = { version: 2, completed: [id + '.ch10'], claimed: [id + '.ch10'], dialogue: {} };
        const route = PixelStoryData.chaptersFor(p.class)[0];
        PixelStorySystem.apply(s, { type: 'accept', chapterId: route.chapterId, mapId: route.mapId, npcId: route.start, choice: i % 2 });
        PixelSidequestSystem.apply(s, { type: 'accept', questId: 'short-rice', npcId: 'innkeeper', mapId: PixelSidequestSystem.people.innkeeper });
        if (i % 2) PixelSidequestSystem.apply(s, { type: 'clue', questId: 'short-rice', npcId: 'inn-helper', mapId: PixelSidequestSystem.people['inn-helper'] });
        PixelLongformSystem.apply(s, { type: 'accept', questId: q.id, npcId: c.start, mapId: c.startMap });
        for (const n of q.steps.slice(0, i + 1)) {
            const e = { type: n.type, questId: q.id, nodeId: n.id, targetId: n.targetId, mapId: n.mapId, answer: n.answer, choice: 'people' };
            if (!PixelLongformSystem.apply(s, e)) throw Error('Sequel fixture event failed: ' + n.id);
        }
        s.pixelMounts = PixelMounts.normalize({ version: 4, quests: {}, owned: ['horse', 'beast', 'sword'], selectedId: ['horse', 'beast', 'sword'][i % 3], riding: false, starterTrial: { claimed: true, mountId: PixelMounts.trialCatalog[i % 3].id, grantedAt: now, expiresAt: now + PixelMounts.trialDuration } });
        initPetSystem(); s.pets.eggs = [{ family: 'dragon' }]; hatchPetEgg(0);
        s.pets.owned = [];
        s.pets.collection[0].instanceId = 9000 + i; s.pets.collection[0].level = i + 1; s.pets.collection[0].exp = i; s.pets.equipped = null;
        s.pets.shards.dragon = 80 + i; s.pets.eggs = Array.from({ length: i + 1 }, () => ({ family: 'void' }));
        s.companions = { owned: [{ id: 'rat', level: i + 1, exp: i, expToNext: 1000 }], active: 'rat', equipment: {}, zodiacEquipment: {}, ownedEquipment: [], shards: 70 + i, cooldowns: {}, migrated: true };
        const card = CultivationCardSystem.createCardInstance('sword_clear_heart', 'Common'); card.uuid = id + '-card';
        s.cards = { schemaVersion: 2, slot1: null, slot2: null, equipped: Array(8).fill(null), collection: [card], shards: { Common: 90 + i }, combat: null, stats: { totalCardsObtained: 1 } };
        s.dungeons.records.exp_easy = { cleared: true, dailyCount: 1, totalCount: 10 + i, bestTime: 100 + i, lastReset: now };
        s.timeCycleDungeons = { records: { [Object.keys(TIME_CYCLE_DUNGEONS)[0]]: { dailyCount: 1, totalCount: 20 + i, lastReset: now } } };
        s.zodiac = { shards: Object.fromEntries(Object.values(ZODIAC_DUNGEONS).map(realm => [realm.shardType, 30 + i])), unlocked: true, progress: {}, obtainedSets: {} };
        s.zodiacCodex = {};
        for (const floor of PixelElements.floors('metal').slice(0, i + 1)) {
            s.zodiac.progress[floor.key] = { cleared: true }; s.zodiacCodex[floor.key] = true;
        }
        Object.assign(s.endlessMode, { active: false, unlocked: true, checkpoint: 10 * (i + 1), highestFloor: 10 * (i + 1), stats: { totalKills: i + 1, totalGold: i * 10, totalFloors: i + 1, totalRuns: i + 1, averageFloor: i + 1 } });
        s.dailyQuests.quests = [{ ...DAILY_QUEST_POOL.find(q => q.id === 'kill_5'), accepted: true, progress: i % 5 }]; s.dailyQuests.lastReset = now; s.dailyQuests.totalCompleted = 50 + i;
        s.titles.unlocked = ['newbie_adventurer']; s.titles.claimable = []; s.titles.equippedSlots = ['newbie_adventurer', null, null];
        s.achievements = i % 2 ? ['reincarnation_set_complete'] : [];
        initCodexSystem(); const monster = Object.values(s.codex.monsters).find(m => m.type === 'normal'); monster.killCount = 10 + i; monster.discovered = true; monster.unlocked = true;
        monster.highestRealmDifficulty = p.cultivation.realm; s.codex.stats.totalMonstersUnlocked = 1;
        s.autoEquipment = { enabled: false, autoSalvage: false, salvageQuality: ['common'], protectSet: true, considerSet: !!(i % 2), stats: { autoEquipped: i, autoSalvaged: i * 2, materialsGained: i * 3 } };
        s.autoPotionConfig = { enabled: !!(i % 2), potionName: null, threshold: 30 + i * 5 };
        s.autoPotionThreshold = s.autoPotionConfig.threshold;
        s.gambler = { totalRolls: i + 1, totalFragmentsSpent: i * 200, freeRollAvailable: false, lastFreeRollTime: now - i * 1000, qualityCount: { Fine: i + 1 }, affixCount: i, bestRoll: null, lastRoll: null };
        s.pixelTreasure = null; PixelTreasureSystem.ensure(s, now, 'save-simulation-' + id);
        s.pixelTreasure.history = [{ id: 'history-' + id, type: 'empty', epoch: s.pixelTreasure.epoch, at: now - i * 1000 }];
        s.offline.pendingRewards = null; s.offline.rewardsClaimed = true; s.offline.lastOnlineTime = now;
        s.offline.stats = { totalGoldEarned: 2000 + i, totalExpEarned: 3000 + i, claimCount: i + 1 };
        recalculateStats(); checkAndRecoverResources(); PixelWorld.capturePosition();
        if (!persistGameSnapshot({ recordOfflineTime: false, silent: true })) throw Error('Fixture save failed ' + id);
        return getSaveSnapshot();
    }, index);
}

async function runMode(browser, mode) {
    const context = await browser.newContext({ viewport: mode === 'desktop' ? { width: 1440, height: 900 } : { width: 390, height: 844 }, isMobile: mode !== 'desktop', hasTouch: mode !== 'desktop', acceptDownloads: true });
    const p = await context.newPage(); p.setDefaultTimeout(12000);
    p.on('pageerror', e => report.errors.push(mode + ': ' + e.message)); p.on('dialog', d => d.accept());
    const expected = {};
    try {
        await fresh(p);
        const roles = await p.evaluate(() => PixelSaveSlots.ids.map((id, i) => ({ id, name: PixelSaveSlots.names[i] })));
        for (const [i, role] of roles.entries()) {
            if (i) {
                await roster(p); await p.locator(`[data-slot="${role.id}"]`).click();
                await p.fill('#character-name', '跨系統-' + role.id); await p.click('#confirm-character-btn');
                await p.getByText('方案一', { exact: true }).click(); await p.click('#confirm-skill-btn'); await p.waitForFunction(() => window.PixelWorld?.active);
            }
            const saved = await fixture(p, i); expected[role.id] = fingerprint(saved);
            check(await p.evaluate(id => PixelSlotsUI.slots().activeId === id, role.id), mode + ' actual creation and save ' + role.id);
        }
        fs.writeFileSync(path.join(out, mode + '-expected.json'), JSON.stringify(expected, null, 2));
        for (const role of roles) {
            await switchSlot(p, role.id);
            const actual = fingerprint(await p.evaluate(() => getSaveSnapshot()));
            if (!isDeepStrictEqual(actual, expected[role.id])) fs.writeFileSync(path.join(out, mode + '-' + role.id + '-diff.json'), JSON.stringify({ expected: expected[role.id], actual }, null, 2));
            assert.deepEqual(actual, expected[role.id], mode + ' all systems load ' + role.id);
            report.checks.push(mode + ' all systems load ' + role.id);
            await p.evaluate(() => { gameState.player.gold += 7; if (!persistGameSnapshot({ recordOfflineTime: false, silent: true })) throw Error('Increment save failed'); });
            expected[role.id].economy.gold += 7;
            const all = await p.evaluate(() => PixelSlotsUI.slots().slots);
            for (const other of roles) assert.deepEqual(fingerprint(all[other.id]), expected[other.id], mode + ' no cross-slot write ' + role.id + '/' + other.id);
            report.checks.push(mode + ' saved active role without changing other eight ' + role.id);
        }
        const exportPath = await downloadRoster(p, mode, 'nine-slots-export');
        const exported = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
        for (const role of roles) assert.deepEqual(fingerprint(exported.slots[role.id]), expected[role.id], mode + ' downloaded export ' + role.id);
        check(Object.keys(exported.slots).length === 9, mode + ' actual downloaded file has nine full cross-system roles');
        await p.screenshot({ path: path.join(out, mode + '-roster.png') });
        check(await p.locator('#ps-slots').evaluate(n => n.scrollWidth <= n.clientWidth + 1), mode + ' roster has no horizontal overflow');

        const beforeFailure = await p.evaluate(() => localStorage.getItem(PixelSaveSlots.KEY));
        await p.evaluate(() => { window.saveSimulationSet = storage.setItem; storage.setItem = () => { throw Error('QA storage unavailable'); }; });
        if (!await p.locator('[data-slot="guardian"]').isVisible()) await p.getByRole('button', { name: '九職業名冊', exact: true }).click();
        await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-slot="guardian"]')).click();
        check(await p.evaluate(before => localStorage.getItem(PixelSaveSlots.KEY) === before && PixelSlotsUI.slots().activeId === 'cloud' && gameState.player.class === PixelSaveSlots.names[8], beforeFailure), mode + ' failed current-save cannot switch or overwrite any slot');
        check((await p.locator('#ps-status').textContent()).includes('存檔失敗'), mode + ' failed switch explains recovery');
        if (!await p.getByRole('button', { name: '匯出九角色', exact: true }).isVisible()) await p.getByRole('button', { name: '備份與恢復', exact: true }).click();
        const failedExport = p.waitForEvent('download'); await p.getByRole('button', { name: '匯出九角色', exact: true }).click();
        await (await failedExport).saveAs(path.join(out, mode + '-storage-failed-export.json'));
        check(JSON.parse(fs.readFileSync(path.join(out, mode + '-storage-failed-export.json'), 'utf8')).slots.cloud.player.gold === expected.cloud.economy.gold, mode + ' real export remains available when persistence fails');
        await p.evaluate(() => { storage.setItem = saveSimulationSet; });

        for (const [name, value] of [['malformed', '{invalid'], ['null-inventory', JSON.stringify({ ...exported, slots: { ...exported.slots, guardian: { ...exported.slots.guardian, inventory: [null] } } })], ['mismatched-class', JSON.stringify({ ...exported, slots: { ...exported.slots, guardian: exported.slots.cloud } })], ['future-version', JSON.stringify({ ...exported, schemaVersion: 99 })]]) {
            const before = await p.evaluate(() => ({ disk: localStorage.getItem(PixelSaveSlots.KEY), state: JSON.stringify(gameState) }));
            await p.evaluate(() => { document.getElementById('ps-status').textContent = ''; });
            await p.locator('#ps-import').setInputFiles({ name: name + '.json', mimeType: 'application/json', buffer: Buffer.from(value) });
            await p.waitForFunction(() => document.getElementById('ps-status').textContent.includes('匯入失敗'));
            check(await p.evaluate(before => localStorage.getItem(PixelSaveSlots.KEY) === before.disk && JSON.stringify(gameState) === before.state, before), mode + ' rejected ' + name + ' without overwriting runtime or disk');
        }
        const navigation = p.waitForEvent('load'); await p.locator('#ps-import').setInputFiles(exportPath); await navigation; await p.waitForFunction(() => window.PixelWorld?.active);
        check(await p.evaluate(() => PixelSlotsUI.slots().activeId === 'cloud'), mode + ' real import resumes exported active role');
        const imported = await p.evaluate(() => PixelSlotsUI.slots().slots);
        for (const role of roles) assert.deepEqual(fingerprint(imported[role.id]), expected[role.id], mode + ' reimport ' + role.id);
        report.checks.push(mode + ' all nine cross-system records preserved after real export and reimport');
        for (const role of roles) {
            await switchSlot(p, role.id);
            assert.deepEqual(fingerprint(await p.evaluate(() => getSaveSnapshot())), expected[role.id], mode + ' imported role reload ' + role.id);
        }
        report.checks.push(mode + ' all nine imported roles load with no repeated awards');
        report.modes[mode] = { roles: roles.length, systems: Object.keys(expected.guardian), crossSlotComparisons: 81, switchReloads: 18, status: 'PASS' };
        console.log('PASS', mode, 'nine roles,', Object.keys(expected.guardian).length, 'cross-system record groups'); saveReport();
    } finally { await context.close(); }
}
(async () => { const browser = await chromium.launch(); try { for (const mode of ['desktop', 'mobile']) await runMode(browser, mode); check(report.errors.length === 0, 'no browser errors'); report.status = 'PASS'; saveReport(); console.log('PASS full save simulation', report.checks.length); } finally { await browser.close(); } })().catch(error => { report.status = 'FAIL'; report.failure = String(error.stack || error); saveReport(); console.error(error); process.exitCode = 1; });
