'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = path.resolve(__dirname, '../tmp/world-map-qa');
let checks = 0;
function check(value, message) {assert.ok(value, message); checks++;}
async function fits(page, selector, width) {
    // Short screens split creation into section tabs; show the section holding this element first.
    if (!await page.locator(selector).isVisible()) { const tab = page.locator('.po-creation-layout button').filter({hasText: /class-preview|class-details|walk-preview/.test(selector) ? /^職業詳情$/ : /^名號與職業$/}).first(); if (await tab.isVisible()) await tab.click(); }
    const box = await page.locator(selector).boundingBox();
    check(box.x >= 0 && box.x + box.width <= width + 1, `${selector} fits ${width}px`);
}
(async () => {
    fs.mkdirSync(output, {recursive:true});
    const browser = await chromium.launch({headless:true});
    const errors = [], failures = [];
    try {
        for (const mobile of [false, true]) {
            const context = await browser.newContext({viewport:mobile ? {width:390,height:844} : {width:1440,height:1000}, isMobile:mobile, hasTouch:mobile});
            const page = await context.newPage();
            page.on('pageerror', e => errors.push(e.message));
            page.on('response', r => {if(r.url().startsWith('http://127.0.0.1:8322/') && r.status() >= 400) failures.push(r.url());});
            page.on('dialog', d => d.dismiss());
            if(!page.__openingSkip){page.__openingSkip=true;await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());}await page.goto('http://127.0.0.1:8322', {waitUntil:'load'});
            await page.waitForFunction(() => document.body.classList.contains('pixel-onboarding'));
            check((await page.locator('meta[name=viewport]').getAttribute('content')).includes('device-width'), 'onboarding native viewport');
            await page.screenshot({path:path.join(output, `onboarding-menu-${mobile?'mobile':'desktop'}.png`)});
            await page.click('#new-game-btn');
            check(await page.locator('.class-choice-card').count() === 9, 'all nine classes preserved');
            await page.click('#confirm-character-btn');
            check(await page.locator('#character-creation').isVisible(), 'empty name blocked');
            await page.fill('#character-name', '像素旅人');
            await page.click('#confirm-character-btn');
            check(await page.locator('#character-creation').isVisible(), 'missing class blocked');
            const card = page.getByRole('button', {name:'劍仙真君',exact:true});
            await card.focus(); await page.keyboard.press('Enter');
            check(await card.getAttribute('aria-pressed') === 'true', 'keyboard selects class accessibly');
            if(!await page.locator('#po-class-preview .class-choice-combat-summary').isVisible())await page.locator('.po-creation-layout button').filter({hasText:/^職業詳情$/}).first().click();
            check(await page.locator('#po-class-preview .class-choice-combat-summary').isVisible(), 'selected class details visible');
            await fits(page, '#class-selection', mobile?390:1440);
            await page.locator('#character-creation').evaluate(el => el.scrollTop=0);
            await page.screenshot({path:path.join(output, `onboarding-creation-${mobile?'mobile':'desktop'}.png`)});
            if (mobile) {
                await page.setViewportSize({width:844,height:390});
                await fits(page,'#class-selection',844);
                await page.locator('#confirm-character-btn').scrollIntoViewIfNeeded();
                await fits(page,'#confirm-character-btn',844);
                await page.screenshot({path:path.join(output,'onboarding-creation-landscape.png')});
                await page.setViewportSize({width:390,height:844});
            }
            await page.click('#confirm-character-btn');
            check(await page.locator('#confirm-skill-btn').isDisabled(), 'must choose skill option');
            await page.click('#randomize-skills-btn'); await page.click('#randomize-skills-btn');
            check(await page.locator('.creation-skill-option').count() === 3, 'three options retained');
            check(await page.locator('#randomize-skills-btn').isDisabled(), 'three option limit preserved');
            await page.getByText('方案二',{exact:true}).click();
            await fits(page,'#creation-skill-slots',mobile?390:1440);
            await page.locator('#skill-selection').evaluate(el=>el.scrollTop=0);
            await page.screenshot({path:path.join(output,`onboarding-skills-${mobile?'mobile':'desktop'}.png`)});
            const chosen = await page.evaluate(()=>creationSkillOptions[1].slice());
            await page.click('#confirm-skill-btn');
            await page.waitForFunction(()=>window.PixelWorld?.active);
            check(await page.evaluate(()=>PixelWorld.getSnapshot().mapId==='village'), 'creation enters village automatically');
            check(JSON.stringify(await page.evaluate(()=>gameState.player.skills))===JSON.stringify(chosen), 'selected skills retained');
            await page.evaluate(()=>PixelWorld.leave()); // The map no longer exposes a legacy-interface exit button.
            await page.waitForTimeout(400);
            check(!await page.evaluate(()=>PixelWorld.active), 'return to original UI stays there');
            await page.reload({waitUntil:'load'});
            await page.click('#load-game-btn');
            await page.waitForFunction(()=>window.PixelWorld?.active);
            check(await page.evaluate(()=>gameState.player.name==='像素旅人'), 'load enters map and preserves character');
            // Build an actual offline settlement entirely inside this disposable context.
            await page.reload({waitUntil:'load'});
            await page.evaluate(()=>{
                const saved=JSON.parse(localStorage.getItem('pixel_rpg_game_save'));
                saved.slots[saved.activeId].offline.lastOnlineTime=Date.now()-3600000;
                localStorage.setItem('pixel_rpg_game_save',JSON.stringify(saved));
            });
            await page.reload({waitUntil:'load'});
            await page.click('#load-game-btn');
            // Offline earnings are now held until claimed at the inn, so loading enters the map directly.
            await page.waitForFunction(()=>window.PixelWorld?.active);
            const settled = await page.evaluate(()=>({gold:gameState.player.gold,count:gameState.offline.stats.claimCount}));
            await page.screenshot({path:path.join(output,`onboarding-offline-${mobile?'mobile':'desktop'}.png`)});
            await page.waitForTimeout(400);
            const after = await page.evaluate(()=>({gold:gameState.player.gold,count:gameState.offline.stats.claimCount}));
            check(JSON.stringify(settled)===JSON.stringify(after), 'automatic map entry does not double grant offline rewards');
            await page.evaluate(()=>PixelWorld.leave()); // The map no longer exposes a legacy-interface exit button.
            await page.evaluate(()=>{isBattleInProgress=true;PixelWorld.requestEntry();});
            await page.waitForTimeout(400);
            check(!await page.evaluate(()=>PixelWorld.active), 'pending startup does not interrupt battle');
            await page.evaluate(()=>{isBattleInProgress=false;});
            await page.waitForFunction(()=>window.PixelWorld?.active);
            check(await page.evaluate(()=>PixelWorld.active), 'startup resumes after battle clears');
            await context.close();
        }
        check(errors.length===0, `runtime errors: ${errors}`);
        check(failures.length===0, `HTTP errors: ${failures}`);
        fs.writeFileSync(path.join(output,'onboarding-results.json'),JSON.stringify({checks,errors,failures,note:'Disposable contexts only; no player save accessed.'},null,2));
        console.log(`PASS onboarding: ${checks} assertions, desktop/mobile, creation/load/offline/battle`);
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
