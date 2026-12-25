'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = path.resolve(__dirname, '../tmp/palette-qa');
const screens = ['character','bag','shop','stats','skills','cards','companions','pets','codex',
    'daily','achievements','titles','workshop','autoGear','shards','curios','sets','alchemy',
    'forging','cultivation','roots','destiny','techniques','enlightenment','artifacts','heart',
    'talents','builds','dungeons','timeDungeons','elements','tower','iteration','story',
    'supplies','journal','sidequests','treasure'];
const checks = [], errors = [], http = [];
function check(value, label) { assert.ok(value, label); checks.push(label); }

// Audit real HTML text against opaque CSS surfaces. Image/gradient backgrounds
// need screenshot review; decorative art and disabled controls are excluded.
function contrastAudit() {
    const rgb = s => {
        const n = s.match(/[\d.]+/g);
        // color-mix() results read back as color(srgb r g b) with 0-1 channels.
        const unit = s.startsWith('color(srgb') ? 255 : 1;
        return n ? n.slice(0,4).map((v,i) => v * (i < 3 ? unit : 1)) : [0,0,0,0];
    };
    const luminance = c => c.slice(0,3).map(x => {
        x /= 255;
        return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    }).reduce((v,x,i) => v + x * [.2126,.7152,.0722][i], 0);
    const failures = [];
    for (const n of document.querySelectorAll('dialog[open] *,#start-screen *,#character-creation *,#skill-selection *,#pixel-world *')) {
        if (![...n.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) continue;
        const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
        if (!r.width || !r.height || cs.visibility !== 'visible' || r.bottom < 0 || r.top > innerHeight) continue;
        if (n.closest('button:disabled,[hidden]')) continue;
        let bg = null;
        for (let p = n; p; p = p.parentElement) {
            const st = getComputedStyle(p), c = rgb(st.backgroundColor);
            // Image fills (background or border-image) paint over the color; leave those to screenshot review.
            if (st.backgroundImage !== 'none' || st.borderImageSource !== 'none') break;
            if (c.length === 3 || c[3] >= .95) { bg = c; break; }
        }
        if (!bg) continue;
        const fg = rgb(cs.color);
        const ratio = (Math.max(luminance(fg),luminance(bg)) + .05) /
            (Math.min(luminance(fg),luminance(bg)) + .05);
        const large = parseFloat(cs.fontSize) >= 24 ||
            (parseFloat(cs.fontSize) >= 18.66 && parseInt(cs.fontWeight,10) >= 700);
        if (ratio + .03 < (large ? 3 : 4.5)) failures.push({
            text:n.textContent.trim().slice(0,40), className:n.className,
            parent:n.parentElement.className, ratio:+ratio.toFixed(2)
        });
    }
    return failures;
}
async function contrast(page, label) {
    // 按鈕換底色有短暫淡入，等它結束再量，避免量到半途的顏色。
    await page.waitForFunction(() => !document.getAnimations().some(a => a instanceof CSSTransition && a.playState === 'running'));
    const failures = await page.evaluate(contrastAudit);
    check(!failures.length, label + ' readable text: ' + JSON.stringify(failures));
}
async function fits(page, selector, label) {
    check(await page.locator(selector).evaluate(n => {
        const r = n.getBoundingClientRect();
        return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 &&
            r.bottom <= innerHeight + 1 && n.scrollWidth <= n.clientWidth + 1;
    }), label + ' fits viewport');
}
async function shot(page, name) {
    await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
}

(async () => {
    fs.mkdirSync(output,{recursive:true});
    const browser = await chromium.launch();
    try {
        await Promise.all([['desktop',1440,900],['portrait',390,844],['landscape',844,390]].map(async ([mode,width,height]) => {
            const context = await browser.newContext({viewport:{width,height},
                isMobile:mode !== 'desktop',hasTouch:mode !== 'desktop'});
            const page = await context.newPage();
            page.on('pageerror',e => errors.push(mode+': '+e.message));
            page.on('response',r => {
                if (r.url().startsWith('http://127.0.0.1:8322/') && r.status() >= 400) http.push(r.url());
            });
            if(!page.__openingSkip){page.__openingSkip=true;await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());}await page.goto('http://127.0.0.1:8322');
            check(await page.evaluate(() => getComputedStyle(document.documentElement)
                .getPropertyValue('--px-clay').trim() === '#a54530'),mode+' clay palette loaded');
            await contrast(page,mode+' title'); await shot(page,mode+'-title');
            await page.click('#new-game-btn'); await page.fill('#character-name','配色驗收');
            await page.getByRole('button',{name:'護法真君',exact:true}).click();
            await contrast(page,mode+' creation'); await shot(page,mode+'-creation');
            await page.click('#confirm-character-btn'); await page.getByText('方案一',{exact:true}).click();
            await contrast(page,mode+' skills'); await page.click('#confirm-skill-btn');
            await page.waitForFunction(() => window.PixelWorld?.active);
            await page.evaluate(async () => Promise.all([PixelWorldRenderer.terrain,PixelWorldRenderer.atlas].map(i => i.decode())));
            await contrast(page,mode+' map'); await shot(page,mode+'-map');
            // The dark panel sits on the traveller card itself, as a colour or a gradient.
            check(await page.locator('#pw-status').evaluate(n => { const s = getComputedStyle(n), colors = (s.backgroundImage === 'none' ? s.backgroundColor : s.backgroundImage).match(/rgba?\([^)]*\)/g).map(c => c.match(/[\d.]+/g).map(Number)); return colors.every(c => Math.max(c[0], c[1], c[2]) < 60 && (c[3] ?? 1) >= .85); }),mode+' HUD uses smoky ink');
            await page.click('#pw-bag');
            check(await page.locator('#pj-panel').evaluate(n => { const s = getComputedStyle(n); return s.backgroundImage !== 'none' || s.borderImageSource !== 'none' || (s.backgroundColor.match(/[\d.]+/g).map(Number)[3] ?? 1) >= .85; }),mode+' journal uses warm chalk');
            check(await page.locator('.pj-nav [aria-current=page]').evaluate(n => { const other = n.parentElement.querySelector('button:not([aria-current=page])'), a = getComputedStyle(n), b = other && getComputedStyle(other); return !b || a.backgroundColor + a.borderImageSource + a.color !== b.backgroundColor + b.borderImageSource + b.color; }),mode+' selection uses weathered blue');
            await page.keyboard.press('Escape');
            await require('./pixel-service-test-helpers.cjs').visitService(page,'atlas');
            await page.locator('.pw-world-art>img').evaluate(i => i.decode());
            await fits(page,'#pw-dialog',mode+' atlas');
            await contrast(page,mode+' atlas markers and locked destinations');
            check(await page.locator('.pw-world-pin.current').evaluate(n => getComputedStyle(n).color.match(/[\d.]+/g).slice(0,3).map(Number).every(v => v >= 200)),mode+' current destination retains light text');
            await page.locator('.pw-world-pin').filter({hasText:'五行秘境'}).first().dispatchEvent('click');
            await page.waitForTimeout(180); // Include the completed hover transition.
            await contrast(page,mode+' atlas requirements');
            {const tab=page.locator('#pw-dialog').getByRole('button',{name:'全圖與地點',exact:true});if(await tab.isVisible())await tab.click();}
            // Phones choose places from the picker; pins only take hover where they are shown.
            if(await page.locator('.pw-world-pin.current').isVisible()){await page.locator('.pw-world-pin.current').hover();
            await page.waitForTimeout(180);
            await contrast(page,mode+' current destination hover');}
            await page.mouse.move(0,0);
            await shot(page,mode+'-atlas');
            await page.keyboard.press('Escape');
            for (const screen of screens) {
                // Presentation fixtures open the existing page API; no purchases,
                // unlocks or edits to the user's persistent browser storage.
                await page.evaluate(s => PixelServiceAccess.withContinuation(s,()=>PixelJourney.open(s)),screen);
                await fits(page,'#pj-panel',mode+' '+screen);
                await contrast(page,mode+' '+screen);
                if (screen === 'bag') {
                    await page.locator('.pj-filters [aria-pressed=true]').hover();
                    await page.waitForTimeout(180);
                    await contrast(page,mode+' selected bag filter hover');
                    await page.mouse.move(0,0);
                }
                if (['bag','stats','shop','story','elements'].includes(screen)) await shot(page,mode+'-'+screen);
                await page.keyboard.press('Escape');
            }
            await context.close(); console.log(mode+' palette pages passed');
        }));
        check(errors.length === 0,'no browser runtime errors');
        check(http.length === 0,'no local missing resources');
        fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors,http},null,2));
        console.log('PASS native palette '+checks.length);
    } finally { await browser.close(); }
})().catch(e => {
    fs.writeFileSync(path.join(output,'failure.json'),JSON.stringify({checks,errors,http,error:String(e)},null,2));
    console.error(e); process.exitCode=1;
});
