'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {fresh} = require('./test-pixel-story.cjs');
const {visitService} = require('./pixel-service-test-helpers.cjs');
const {fixture: portalFixture} = require('./test-pixel-roads-browser.cjs');
const output = path.resolve(__dirname, '../tmp/world-map-qa');
fs.mkdirSync(output, {recursive: true});
let checks = 0;
function check(value, message) {assert.ok(value, message); checks++;}

async function createCharacter(page) {
    await fresh(page,'劍仙真君');
    // Walking/navigation coverage is separate from the random encounter suite.
    await page.evaluate(()=>{gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;});
}
async function snapshot(page) { return page.evaluate(() => PixelWorld.getSnapshot()); }
async function held(page, key, ms) {
    await page.keyboard.down(key);
    await page.clock.runFor(ms);
    await page.keyboard.up(key);
}
async function navigate(page, portalId) {
    // BFS uses the same collision surface that is rendered. Movement itself uses real keyboard events.
    const initial = await snapshot(page);
    const steps = await page.evaluate(id => {
        const D = PixelWorldData, state = PixelWorld.getSnapshot(), catalog = D.createCatalog(PixelWorldBridge.sources());
        const map = D.makeMap(catalog.get(state.mapId), catalog);
        const target = map.portals.find(p => p.id === id);
        if (!target) throw new Error(`No portal ${id}`);
        // This scene-travel test starts after the separately tested keeper conversation.
        if(target.guardId)gameState.pixelStory.dialogue[target.guardId]=true;
        const npcs=PixelLife.npcs(map.id),boxes=PixelTreasure.boxes(map);
        const start = {x: Math.floor(state.position.x / D.TILE), y: Math.floor(state.position.y / D.TILE)};
        const key = p => `${p.x},${p.y}`, queue = [start], seen = new Map([[key(start), null]]);
        let finish = null;
        for (let i = 0; i < queue.length; i++) {
            const p = queue[i];
            if (p.x===target.x&&p.y===target.y) {finish = p; break;}
            for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
                const n = {x: p.x + dx, y: p.y + dy};
                const x=(n.x+.5)*D.TILE,y=(n.y+.5)*D.TILE;
                if (seen.has(key(n)) || !D.canStand(map,x,y)||npcs.some(npc=>Math.hypot(x-(npc.x+.5)*32,y-(npc.y+.5)*32)<20)||map.portals.some(portal=>portal!==target&&!portal.road&&Math.hypot(x-(portal.x+.5)*32,y-(portal.y+.5)*32)<30)) continue;
                let probe={x:(p.x+.5)*32,y:(p.y+.5)*32};const direction=dx>0?'right':dx<0?'left':dy>0?'down':'up';
                for(let tick=0;tick<4;tick++)probe=D.move(map,probe,direction,.064,npcs,boxes);
                if(Math.hypot(probe.x-x,probe.y-y)>.1)continue;
                queue.push(n); seen.set(key(n), p);
            }
        }
        if (!finish) throw new Error(`Unreachable ${id}`);
        const route = [];
        for (let p = finish; seen.get(key(p)); p = seen.get(key(p))) route.unshift({x: (p.x + .5) * D.TILE, y: (p.y + .5) * D.TILE});
        return route;
    }, portalId);
    await page.locator('#pw-canvas').focus();
    // Follow cell centres so small frame rounding cannot accumulate at corners.
    for (const point of steps) {
        for (const axis of ['x', 'y']) {
            const current=await snapshot(page);
            if(current.mapId!==initial.mapId||current.menuOpen){check(true,`arrive at ${portalId} using keyboard`);return;}
            const value = (await snapshot(page)).position[axis], delta = point[axis] - value;
            if (Math.abs(delta) < 2) continue;
            const key = axis === 'x' ? (delta > 0 ? 'ArrowRight' : 'ArrowLeft') : (delta > 0 ? 'ArrowDown' : 'ArrowUp');
            await held(page, key, Math.max(16, Math.round(Math.abs(delta) / 125 * 1000)));
        }
    }
    await page.clock.runFor(32);
    const reached=await snapshot(page);
    check(reached.mapId!==initial.mapId||reached.menuOpen||reached.nearPortal===portalId, `arrive at ${portalId} using keyboard`);
}
async function backToTown(page) {
    // There is no longer a player teleport menu. Reposition only the disposable
    // scenario fixture; all transitions under test below still use real walking.
    await page.evaluate(()=>{PixelJourney.close();PixelLife.close();});
    await portalFixture(page,'town','gate');
}
async function openAtlas(page) {
    await visitService(page,'dungeons');
    const origin=(await snapshot(page)).mapId;
    await page.evaluate(()=>PixelLife.open('atlas'));
    // Phones hide the pins and offer the same places through a select (pixel-pages.js .pvp-map-picker).
    await page.locator('#pw-dialog[open] :is(.pw-world-pin,.pvp-map-picker)').first().waitFor();
    return origin;
}
async function main() {
    const browser = await chromium.launch({headless: true});
    const errors = [], responses = [];
    try {
        const context = await browser.newContext({viewport: {width: 1440, height: 900}});
        const page = await context.newPage();
        page.on('pageerror', e => errors.push(e.message));
        page.on('response', r => {if (r.url().startsWith('http://127.0.0.1:8322/') && r.status() >= 400) responses.push(`${r.status()} ${r.url()}`);});
        page.on('dialog', d => d.dismiss());
        await createCharacter(page);
        // The scripted keyboard routes below are planned around residents at their posts.
        await page.evaluate(() => PixelNpcPatrol.setEnabled(false));
        console.log('Desktop: character created in isolated browser context');
        check((await snapshot(page)).active, 'character creation opens map automatically');
        await backToTown(page);
        check(await page.evaluate(() => document.getElementById('app-root').inert), 'legacy UI inert');
        await page.screenshot({path: path.join(output, 'town-desktop.png')});

        let start = (await snapshot(page)).position;
        await held(page, 'ArrowUp', 250);
        check((await snapshot(page)).position.y < start.y, 'keyboard moves character');
        await page.keyboard.down('ArrowDown');
        await page.click('#pw-menu');
        start = (await snapshot(page)).position;
        await page.clock.runFor(300);
        check(JSON.stringify((await snapshot(page)).position) === JSON.stringify(start), 'menu pauses movement');
        await page.keyboard.up('ArrowDown');
        await page.keyboard.press('Escape');
        await page.clock.runFor(300);
        check(JSON.stringify((await snapshot(page)).position) === JSON.stringify(start), 'no stale movement after menu');
        await page.keyboard.down('ArrowLeft');
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
        start = (await snapshot(page)).position;
        await page.clock.runFor(250);
        check(JSON.stringify((await snapshot(page)).position) === JSON.stringify(start), 'blur clears held keys');
        await page.keyboard.up('ArrowLeft');
        await page.keyboard.down('ArrowLeft');
        await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
        check((await snapshot(page)).inputCount === 0, 'visibility changes clear movement');
        await page.keyboard.up('ArrowLeft');
        await page.keyboard.press('e'); await page.keyboard.press('b'); await page.keyboard.press('q'); await page.keyboard.press(' ');
        check(!await page.evaluate(() => gameState.autoExplore), 'legacy combat shortcut disabled');
        check(await page.evaluate(() => getComputedStyle(document.getElementById('bag-modal')).display === 'none'), 'legacy bag shortcut disabled');
        check(await page.evaluate(() => startExplore() === false && startAutoExplore() === false), 'direct idle entry points blocked in map');
        await page.evaluate(()=>{PixelJourney.close();PixelLife.close();});

        const atlasOrigin=await openAtlas(page);
        check(await page.locator('.pw-world-pin').count() === 26, 'all 18 outdoor and 8 special overview pins');
        await page.getByRole('button', {name: '混沌界海', exact: true}).click();
        check((await page.locator('.pw-world-detail').innerText()).includes('需要等級'), 'locked high region explains requirement');
        check((await snapshot(page)).mapId === atlasOrigin, 'overview cannot teleport');
        await page.screenshot({path: path.join(output, 'world-overview-desktop.png')});
        await page.keyboard.press('Escape');
        await backToTown(page);
        await navigate(page, 'gate');
        check((await snapshot(page)).mapId === 'azure_foothills', 'town gate reaches foothills');
        check(!(await snapshot(page)).nearPortal, 'landing clears portal activation radius');
        await page.clock.runFor(300);
        check((await snapshot(page)).mapId === 'azure_foothills', 'no repeated transition loop');
        await page.screenshot({path: path.join(output, 'foothills-desktop.png')});
        await portalFixture(page,'azure_foothills','next');
        await held(page,'ArrowUp',900);
        check((await snapshot(page)).mapId === 'azure_foothills', 'low level cannot enter second region');
        check((await page.locator('#pw-message').innerText()).includes('需要等級'), 'portal rejects with reason');
        console.log('Desktop: keyboard, menu, focus, shortcut, overview and region gates passed');

        // Test-only state in this disposable context; never touches the user browser or its save.
        await page.evaluate(() => {
            gameState.player.level = 999; gameState.player.ap = gameState.player.maxAp = 100;
            gameState.endlessMode.unlocked = true; gameState.endlessMode.dailyEntered = false;
            gameState.endlessMode.checkpoint = 30;
            window.__originalMapContext = PixelWorldBridge.context;
            PixelWorldBridge.context = () => ({...window.__originalMapContext(), cycleName: '甲子'});
        });
        await held(page,'ArrowDown',400);await held(page,'ArrowUp',900);
        check((await snapshot(page)).mapId === 'blackstone_cavern', 'eligible region transition');
        const contract = () => page.evaluate(() => JSON.stringify({
            region: gameState.region, progress: gameState.battleProgress, exp: gameState.player.exp,
            gold: gameState.player.gold, ap: gameState.player.ap, inventory: gameState.inventory,
            dungeons: gameState.dungeons, time: gameState.timeCycleDungeons, zodiac: gameState.zodiac,
            endless: gameState.endlessMode, offline: gameState.offlineRewards,
        }));
        const before = await contract();
        await backToTown(page);
        // Town now has one 五行秘境 hub portal: choose the element first, then the floor.
        await navigate(page, 'element:metal');
        await page.locator('#pw-dialog [data-portal-group="element:water"]').click();
        check(await page.locator('#pw-dialog .pw-entry').count() === 15, 'all element floors offered');
        await page.locator('#pw-dialog .pw-entry').filter({hasText: '第 15 層'}).click();
        check((await snapshot(page)).mapId === 'element/water/15', 'floor selector reaches requested floor');
        await page.screenshot({path: path.join(output, 'water-floor-15.png')});
        await navigate(page, 'exit');
        check((await snapshot(page)).mapId === 'town', 'dungeon returns to originating map');
        check((await snapshot(page)).nearPortal === 'element:metal', 'return retains entry vicinity without auto reentry');
        await backToTown(page);
        await navigate(page, 'time');
        check(await page.locator('#pw-dialog .pw-entry').count() === 5, 'all time dungeon choices');
        check(await page.locator('#pw-dialog .pw-entry:disabled').count() === 4, 'only matching time accessible');
        await page.evaluate(() => {PixelWorldBridge.context = () => ({...window.__originalMapContext(), cycleName: '壬子'});});
        await page.locator('#pw-dialog .pw-entry').filter({hasText: '初始秘境'}).click();
        check((await snapshot(page)).mapId === 'town' && (await snapshot(page)).menuOpen, 'recheck time at final click');
        await page.keyboard.press('Escape');
        await page.evaluate(() => {PixelWorldBridge.context = () => ({...window.__originalMapContext(), cycleName: '甲子'});});
        await backToTown(page);await navigate(page,'time');
        await page.locator('#pw-dialog .pw-entry').filter({hasText: '初始秘境'}).click();
        check((await snapshot(page)).mapId === 'time/甲子', 'time dungeon interior entered');
        await backToTown(page);
        await navigate(page, 'endless');
        check(await page.locator('#pw-dialog .pw-entry').count() === 2, 'first floor and saved checkpoint only');
        await page.locator('#pw-dialog .pw-entry').filter({hasText: '第 30 層'}).click();
        check((await snapshot(page)).mapId === 'endless/30', 'existing checkpoint interior');
        await navigate(page, 'next');
        check((await snapshot(page)).mapId === 'endless/30', 'cannot advance endless by walking');
        await backToTown(page);
        // Dungeons share one 一般副本 hub portal (dungeon:exp): pick the trial type, then the difficulty.
        await navigate(page, 'dungeon:exp');
        await page.locator('#pw-dialog [data-portal-group="dungeon:gold"]').click();
        check(await page.locator('#pw-dialog .pw-entry').count() === 5, 'all ordinary difficulties');
        await page.locator('#pw-dialog .pw-entry').first().click();
        check((await snapshot(page)).mapId === 'dungeon/gold/easy', 'ordinary dungeon interior');
        const after = await contract();
        if (after !== before) {
            const left = JSON.parse(before), right = JSON.parse(after);
            console.log('Contract differences:', Object.keys(right).filter(k => JSON.stringify(left[k]) !== JSON.stringify(right[k])).map(k => ({key: k, before: left[k], after: right[k]})));
        }
        check(after === before, 'map travel never consumes or changes reward/progression contract');
        console.log('Desktop: all four dungeon families and progression isolation passed');

        await page.evaluate(()=>PixelWorld.leave());
        check(!(await snapshot(page)).active && !(await page.evaluate(() => document.getElementById('app-root').inert)), 'return restores legacy UI');
        await page.evaluate(() => {isBattleInProgress = true;});
        check(!await page.evaluate(() => PixelWorld.enter()), 'cannot enter map during battle');
        await page.evaluate(() => {isBattleInProgress = false; gameState.autoExplore = true;});
        await page.evaluate(()=>PixelWorld.enter());
        check(!await page.evaluate(() => gameState.autoExplore), 'enter stops auto exploration');
        await page.evaluate(()=>PixelWorld.leave());
        check(!await page.evaluate(() => gameState.autoExplore), 'leave does not restart auto exploration');
        await context.close();

        const mobile = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, deviceScaleFactor: 2});
        const phone = await mobile.newPage();
        phone.on('pageerror', e => errors.push(e.message)); phone.on('dialog', d => d.dismiss());
        await createCharacter(phone);await backToTown(phone);
        await phone.evaluate(()=>PixelWorld.leave());
        const originalViewport=await phone.locator('meta[name=viewport]').getAttribute('content');
        await phone.evaluate(()=>PixelWorld.enter());
        check((await phone.locator('meta[name=viewport]').getAttribute('content')).includes('width=device-width'), 'map uses real mobile viewport');
        check(await phone.evaluate(() => document.getElementById('pixel-world').getBoundingClientRect().width <= 391), 'no 1280px scaled map');
        // Keep the 500 ms touch gesture away from the now-automatic north road.
        await held(phone,'ArrowDown',500);
        start = (await snapshot(phone)).position;
        const up = await phone.locator('[data-direction=up]').boundingBox();
        const cdp = await mobile.newCDPSession(phone);
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: up.x + up.width / 2, y: up.y + up.height / 2}]});
        await phone.clock.runFor(500);
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
        check((await snapshot(phone)).position.y < start.y - 20, 'real touch direction moves player');
        check((await snapshot(phone)).inputCount === 0, 'touch release clears movement');
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: up.x + up.width / 2, y: up.y + up.height / 2}]});
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchCancel', touchPoints: []});
        check((await snapshot(phone)).inputCount === 0, 'touch cancellation clears movement');
        await phone.screenshot({path: path.join(output, 'town-mobile-portrait.png')});
        await openAtlas(phone);
        {const value=await phone.locator('.pvp-map-picker option').filter({hasText:'五行秘境'}).first().getAttribute('value');await phone.locator('.pvp-map-picker').selectOption(value);}
        check((await phone.locator('.pw-world-detail').innerText()).includes('每系十五層'), 'mobile place picker selects eastern group');
        const detailBox = await phone.locator('.pw-world-detail').boundingBox();
        check(detailBox.x >= 0 && detailBox.x + detailBox.width <= 390, 'horizontal map scroll never clips mobile region details');
        await phone.screenshot({path: path.join(output, 'world-overview-mobile.png')});
        await phone.tap('#pw-close-dialog');
        await phone.setViewportSize({width: 844, height: 390}); await phone.clock.runFor(32);
        check(await phone.locator('#pw-interact').isVisible(), 'landscape controls visible');
        await phone.screenshot({path: path.join(output, 'town-mobile-landscape.png')});
        const mobileMap=(await snapshot(phone)).mapId;
        await phone.evaluate(()=>PixelWorld.leave());
        check(await phone.locator('meta[name=viewport]').getAttribute('content') === originalViewport, 'original mobile scaling restored');
        await phone.evaluate(()=>PixelWorld.enter());
        check((await snapshot(phone)).mapId === mobileMap && (await snapshot(phone)).inputCount === 0, 'reenter restores saved location with no stuck input');
        await mobile.close();
        check(errors.length === 0, `browser runtime errors: ${errors.join('; ')}`);
        check(responses.length === 0, `local HTTP failures: ${responses.join('; ')}`);
        fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({checks, errors, localHttpFailures: responses, note: 'Disposable Playwright contexts; no user save accessed.'}, null, 2));
        console.log(`PASS browser: ${checks} assertions; desktop + mobile portrait/landscape; zero runtime errors and local HTTP failures`);
    } finally {await browser.close();}
}
module.exports = {createCharacter, navigate, snapshot, held};
if (require.main === module) main().catch(error => {console.error(error); process.exitCode = 1;});
