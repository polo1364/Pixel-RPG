'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = 'http://127.0.0.1:8322/index.html';
const output = path.resolve(__dirname, '../tmp/reload-qa', process.env.RELOAD_QA_RUN || 'current');
const checks = [], failures = [], errors = [], httpErrors = [], observations = [];
function check(value, label) {
    checks.push(label);
    if (!value) failures.push(label);
}
async function menuStyle(page) {
    return page.evaluate(() => {
        const title = getComputedStyle(document.querySelector('#start-screen h1'));
        const menu = getComputedStyle(document.querySelector('#start-screen .menu-panel'));
        const actions = getComputedStyle(document.querySelector('#start-screen .menu-actions'));
        return {
            onboarding: document.body.classList.contains('pixel-onboarding'),
            viewport: document.querySelector('meta[name=viewport]').content,
            width: window.innerWidth,
            titleFont: title.fontFamily, titleSize: title.fontSize, titleColor: title.color,
            panelBackground: menu.backgroundColor, panelBorder: menu.borderTopWidth,
            actionColumns: actions.gridTemplateColumns,
            background: getComputedStyle(document.querySelector('#start-screen')).backgroundImage
        };
    });
}
async function slowLoad(page, reload, label, width) {
    let release, reached;
    const gate = new Promise(resolve => {release = resolve;});
    const requested = new Promise(resolve => {reached = resolve;});
    const pattern = '**/js/class-art.js*';
    const handler = async route => {reached(); await gate; await route.continue();};
    await page.route(pattern, handler);
    let navigation;
    try {
        navigation = reload ? page.reload({waitUntil:'load'}) : page.goto(url, {waitUntil:'load'});
        // Observe parser-blocked startup, before any game initialization can restyle the menu.
        await Promise.race([requested, navigation.then(() => {throw Error('startup script was not held');})]);
        await page.locator('#start-screen').waitFor({state:'visible'});
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        check(await page.evaluate(() => document.readyState === 'loading'), label + ' observed before DOMContentLoaded');
        const before = await menuStyle(page);
        // Unloading a running game legitimately saves its latest position/timestamp.
        const startupSave = await page.evaluate(() => localStorage.getItem('pixel_rpg_game_save'));
        await page.screenshot({path:path.join(output, label + '-loading.png')});
        check(before.onboarding, label + ' first visible menu uses native homepage');
        check(before.viewport.includes('device-width') && before.width === width, label + ' first frame uses device width');
        release();
        await navigation;
        await page.locator('#po-film-skip').waitFor({state:'visible'});
        await page.click('#po-film-skip');
        const after = await menuStyle(page);
        check(JSON.stringify(before) === JSON.stringify(after), label + ' menu appearance unchanged after initialization');
        const box = await page.locator('#new-game-btn').boundingBox();
        check(box && box.x >= 0 && box.x + box.width <= width + 1 && box.height >= 44, label + ' primary action fits viewport');
        await page.screenshot({path:path.join(output, label + '-ready.png')});
        observations.push({label, before, after});
        return startupSave;
    } finally {
        release();
        if (navigation) await navigation.catch(() => {});
        await page.unroute(pattern, handler);
    }
}
(async () => {
    fs.mkdirSync(output, {recursive:true});
    const browser = await chromium.launch();
    try {
        for (const [label, width, height, mobile] of [['desktop',1440,900,false], ['mobile',390,844,true]]) {
            // Never connect to the user's profile or modify their saves.
            const context = await browser.newContext({viewport:{width,height}, isMobile:mobile, hasTouch:mobile});
            const page = await context.newPage();
            page.on('pageerror', e => errors.push(e.message));
            page.on('response', r => {if(r.url().startsWith('http://127.0.0.1:8322/') && r.status() >= 400) httpErrors.push(r.url());});
            await slowLoad(page, false, label + '-first', width);
            await slowLoad(page, true, label + '-reload', width);
            await page.click('#new-game-btn');
            await page.fill('#character-name', '重整驗證');
            await page.getByRole('button', {name:'護法真君',exact:true}).click();
            await page.click('#confirm-character-btn');
            await page.getByText('方案一', {exact:true}).click();
            await page.click('#confirm-skill-btn');
            await page.waitForFunction(() => window.PixelWorld?.active);
            check(await page.evaluate(() => PixelWorld.getSnapshot().mapId === 'village'), label + ' creation enters village');
            const saved = await page.evaluate(() => localStorage.getItem('pixel_rpg_game_save'));
            check(!!saved, label + ' creation saved character');
            const progress = await page.evaluate(() => JSON.stringify({name:gameState.player.name,skills:gameState.player.skills,inventory:gameState.inventory}));
            const startupSave = await slowLoad(page, true, label + '-saved-reload', width);
            check(await page.evaluate(() => localStorage.getItem('pixel_rpg_game_save')) === startupSave, label + ' initialization leaves saved data intact');
            await page.click('#load-game-btn');
            await page.waitForFunction(() => window.PixelWorld?.active);
            check(await page.evaluate(() => JSON.stringify({name:gameState.player.name,skills:gameState.player.skills,inventory:gameState.inventory})) === progress, label + ' loaded character and inventory preserved');
            check(await page.evaluate(() => !document.body.classList.contains('pixel-onboarding')), label + ' homepage styling removed during play');
            await page.screenshot({path:path.join(output, label + '-loaded-world.png')});
            await context.close();
        }
        check(errors.length === 0, 'zero browser script errors');
        check(httpErrors.length === 0, 'zero failed project requests');
        fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({checks:checks.length, failures, errors, httpErrors, observations}, null, 2));
        assert.deepEqual(failures, [], 'initial render and reload checks');
        console.log('PASS reload: ' + checks.length + ' checks, desktop/mobile, delayed scripts, creation/save/load');
    } finally {await browser.close();}
})().catch(error => {console.error(error); process.exitCode = 1;});
