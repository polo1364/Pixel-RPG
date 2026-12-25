'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = path.resolve(__dirname, '../tmp/creation-redesign');
fs.mkdirSync(out, {recursive:true});
const results = [], errors = [], httpErrors = [];
function check(value, label) {assert.ok(value, label); results.push(label);}
async function fits(page, selector, width, label) {
    // Short screens split creation into section tabs; show the section holding this element first.
    if (!await page.locator(selector).isVisible()) { const tab = page.locator('.po-creation-layout button').filter({hasText: selector === '#po-class-preview' ? /^職業詳情$/ : /^名號與職業$/}).first(); if (await tab.isVisible()) await tab.click(); }
    await page.locator(selector).scrollIntoViewIfNeeded();
    const box = await page.locator(selector).boundingBox();
    check(box && box.x >= -1 && box.x + box.width <= width + 1, label + ' fits horizontally');
}
async function contrast(page, selector, label) {
    const ratio = await page.locator(selector).first().evaluate(node => {
        const rgb = text => text.match(/[\d.]+/g).slice(0,3).map(Number);
        const luminance = color => rgb(color).map(c => {c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;}).reduce((v,c,i) => v + c * [.2126,.7152,.0722][i],0);
        const style = getComputedStyle(node);
        let parent = node, background;
        while (parent) {background = getComputedStyle(parent).backgroundColor; if (background !== 'rgba(0, 0, 0, 0)') break; parent = parent.parentElement;}
        const a = luminance(style.color), b = luminance(background);
        return (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
    });
    check(ratio >= 4.5, label + ' text contrast >= 4.5 (' + ratio.toFixed(2) + ')');
}
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [mode,width,height] of [['desktop',1440,900],['mobile',390,844],['small',320,568],['landscape',844,390]]) {
            const context = await browser.newContext({viewport:{width,height}, isMobile:mode !== 'desktop', hasTouch:mode !== 'desktop'});
            const p = await context.newPage(); p.on('pageerror', e => errors.push(e.message));
            p.on('response', r => {if(r.url().startsWith('http://127.0.0.1:8322/') && r.status() >= 400) httpErrors.push(r.url());});
            p.on('dialog', d => d.dismiss());
            await p.goto('http://127.0.0.1:8322/index.html'); await p.click('#po-film-skip');
            await p.click('#new-game-btn');
            check(await p.locator('#character-name').evaluate(n => n === document.activeElement), mode + ' name receives initial focus');
            check(await p.locator('.class-choice-card').count() === 9, mode + ' all nine professions retained');
            check(await p.locator('#character-creation').evaluate(n => (getComputedStyle(n).backgroundImage.match(/url\([^)]*\)/g) || []).every(u => u.includes('/assets/battles/backgrounds/'))), mode + ' creation backdrop has no old map image');
            await p.click('#confirm-character-btn'); check(await p.locator('#character-creation').isVisible(), mode + ' empty name blocked');
            await p.fill('#character-name','青禾旅人'); await p.click('#confirm-character-btn');
            check(await p.locator('#character-creation').isVisible(), mode + ' missing class blocked');
            check(await p.locator('#character-name').getAttribute('maxlength') === '12', mode + ' name limit retained');
            for (const name of Object.keys(require('../js/pixel-character-art.js').catalog)) {
                const card = p.getByRole('button',{name,exact:true}); await require('./pixel-pager-helpers.cjs').pickClass(p,name);
                check(await p.locator('#po-class-name').textContent() === name, mode + ' preview matches ' + name);
                check(await p.locator('#po-class-portrait').getAttribute('alt') === name && await card.getAttribute('aria-pressed') === 'true', mode + ' selected appearance/state matches ' + name);
                check(await p.locator('#class-selection [aria-pressed=true]').count() === 1, mode + ' exactly one class selected: ' + name);
                if(!await p.locator('#po-class-details .class-choice-mechanic').isVisible())await p.locator('.po-creation-layout button').filter({hasText:/^職業詳情$/}).first().click();
                check(await p.locator('#po-class-details .class-choice-mechanic').isVisible() && await p.locator('#po-class-details .class-choice-ultimate').isVisible(), mode + ' mechanism/ultimate readable: ' + name);
            }
            await require('./pixel-pager-helpers.cjs').pickClass(p,'劍仙真君');
            check(await p.locator('#po-walk-preview canvas').count() === 4, mode + ' all four walking directions retained');
            const draws = await p.evaluate(async () => {
                await PixelCharacterArt.sprite(selectedClass).decode();
                const draw = PixelCharacterArt.draw; window.creationDraws = [];
                PixelCharacterArt.draw = function(ctx,...args) {if(ctx.canvas.closest('#po-walk-preview')) creationDraws.push(args); return draw.call(this,ctx,...args);};
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                PixelCharacterArt.draw = draw; return creationDraws;
            });
            check(['down','left','right','up'].every(dir => draws.some(args => args[0] === '劍仙真君' && args[3] === dir)), mode + ' preview uses shared actor renderer in four directions');
            await contrast(p,'#character-name',mode + ' name'); await contrast(p,'#po-class-description',mode + ' class description');
            for (const selector of ['#character-name','#class-selection','#po-class-preview','#confirm-character-btn','#back-to-menu-btn']) await fits(p,selector,width,mode + ' ' + selector);
            check(await p.locator('#confirm-character-btn').evaluate(n => n.getBoundingClientRect().height >= 44), mode + ' creation action touch size');
            await p.locator('#character-creation').evaluate(n => n.scrollTop = 0);
            await p.screenshot({path:path.join(out,mode+'-after-creation.png')});
            if (mode === 'desktop') check(await p.locator('#character-creation').evaluate(n => n.scrollHeight <= n.clientHeight + 1), 'desktop creation fits one screen');
            await require('./pixel-pager-helpers.cjs').showDifficulty(p);await p.locator('[data-game-difficulty=hard]').click();
            check(await p.locator('#px-creation-difficulty').innerText().then(s => s.includes('永久鎖定')), mode + ' difficulty lock explanation retained');
            await p.click('#confirm-character-btn');
            check(await p.locator('#po-birth-name').textContent() === '青禾旅人' && await p.locator('#po-birth-class').textContent() === '劍仙真君', mode + ' skills page shows chosen identity');
            check(await p.locator('#confirm-skill-btn').isDisabled(), mode + ' cannot confirm unselected skills');
            check(await p.locator('#skill-selection').evaluate(n => (getComputedStyle(n).backgroundImage.match(/url\([^)]*\)/g) || []).every(u => u.includes('/assets/battles/backgrounds/'))), mode + ' skills backdrop has no old map image');
            const first = await p.evaluate(() => creationSkillOptions[0].slice());
            await p.click('#randomize-skills-btn'); await p.click('#randomize-skills-btn');
            check(await p.locator('.creation-skill-option').count() === 3 && await p.locator('#randomize-skills-btn').isDisabled(), mode + ' three-generation limit retained');
            check(await p.evaluate(option => JSON.stringify(creationSkillOptions[0]) === JSON.stringify(option),first), mode + ' generating options preserves original');
            for (const option of ['方案一','方案三','方案二']) {
                await p.getByText(option,{exact:true}).click();
                check((await p.locator('#po-skill-status').textContent()).includes(option), mode + ' selection feedback matches ' + option);
                check(await p.locator('.creation-skill-option[aria-pressed=true]').count() === 1, mode + ' exactly one skill option selected');
                await p.waitForFunction(() => document.activeElement?.matches('.creation-skill-option[aria-pressed=true]'));
                check(true, mode + ' focus retained after option rerender');
            }
            await contrast(p,'.creation-skill-option small',mode + ' skill description');
            for (const selector of ['#creation-skill-slots','#randomize-skills-btn','#confirm-skill-btn','#ps-cancel-creation']) await fits(p,selector,width,mode + ' ' + selector);
            check(await p.locator('#skill-selection').evaluate(n => n.scrollWidth <= n.clientWidth + 1), mode + ' no skill page horizontal overflow');
            await p.locator('#skill-selection').evaluate(n => n.scrollTop = 0); await p.screenshot({path:path.join(out,mode+'-after-skills.png')});
            const chosen = await p.evaluate(() => creationSkillOptions[1].slice());
            await p.click('#confirm-skill-btn'); await p.waitForFunction(() => window.PixelWorld?.active);
            check(await p.evaluate(skills => JSON.stringify(gameState.player.skills) === JSON.stringify(skills),chosen), mode + ' exact chosen skills committed');
            check(await p.evaluate(() => gameState.player.class === '劍仙真君' && gameState.gameDifficulty === 'hard'), mode + ' class and difficulty committed');
            const payload = await p.evaluate(() => JSON.parse(localStorage.getItem('pixel_rpg_game_save')));
            check(payload.slots.sword.player.name === '青禾旅人' && payload.slots.sword.gameDifficulty === 'hard', mode + ' character saved into correct isolated slot');
            await p.reload(); await p.click('#po-film-skip'); await p.click('#load-game-btn'); await p.waitForFunction(() => window.PixelWorld?.active);
            check(await p.evaluate(skills => gameState.player.name === '青禾旅人' && JSON.stringify(gameState.player.skills) === JSON.stringify(skills),chosen), mode + ' reload preserves identity and chosen skills');
            await p.evaluate(() => PixelSlotsUI.beginCreation());
            await p.fill('#character-name','取消測試'); await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
            const beforeCancel = await p.evaluate(() => localStorage.getItem('pixel_rpg_game_save'));
            await p.click('#confirm-character-btn'); await p.click('#ps-cancel-creation');
            check(await p.evaluate(() => PixelSlotsUI.active && !PixelSlotsUI.creating), mode + ' cancelling skills returns to roster');
            check(await p.evaluate(saved => localStorage.getItem('pixel_rpg_game_save') === saved,beforeCancel), mode + ' cancel preserves existing save and commits no new character');
            await context.close(); console.log('PASS creation '+mode);
        }
        check(errors.length === 0, 'no browser errors'); check(httpErrors.length === 0, 'no failed project requests');
        fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks:results.length,results,errors,httpErrors},null,2));
        console.log('PASS creation redesign '+results.length+' checks');
    } finally {await browser.close();}
})().catch(e => {console.error(e);process.exitCode=1;});
