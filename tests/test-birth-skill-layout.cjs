'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const out = path.resolve(__dirname, '../tmp/birth-skill-layout'); fs.mkdirSync(out, { recursive: true });
const checks = [], errors = [];
const check = (value, label) => { assert.ok(value, label); checks.push(label); };
async function fit(page, label) {
  const state = await page.evaluate(() => {
    const screen = document.getElementById('skill-selection'), shell = screen.querySelector('.po-entry-shell');
    const nodes = [...screen.querySelectorAll('.creation-skill-option,.creation-skill-option-placeholder,.pvp-skill-info,.po-entry-footer button,.creation-skill-row b,.creation-skill-row em')].filter(n => n.checkVisibility());
    const clipped = nodes.filter(n => { const r = n.getBoundingClientRect(), s = shell.getBoundingClientRect(); return r.top < s.top || r.bottom > s.bottom + 1 || r.left < s.left || r.right > s.right + 1 || r.bottom > innerHeight + 1; }).map(n => n.textContent.slice(0,25));
    const overlaps = [...screen.querySelectorAll('.creation-skill-row')].some(n => {
      const a = n.querySelector('b').getBoundingClientRect(), b = n.querySelector('em').getBoundingClientRect();
      return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
    });
    return { clipped, overlaps, width: innerWidth, shellHeight: shell.getBoundingClientRect().height,
      pages: screen.querySelectorAll('.pvp-pager').length, overflow: screen.scrollWidth > screen.clientWidth + 1 };
  });
  check(!state.clipped.length && !state.overlaps && !state.overflow, label + ' all names, badges, plans, details and final buttons fit: ' + JSON.stringify(state));
  check(state.pages === 0, label + ' no plan pagination');
  if(state.width >= 1001)check(await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const hero = box('.po-birth-summary'), plans = box('#creation-skill-slots');
    return hero.width > 0 && hero.right <= plans.left && plans.bottom <= box('#skill-selection .po-entry-footer').top + 1;
  }), label + ' desktop character and choices share a row above the footer');
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
  try {
    for (const [mode, width, height] of [['desktop',1280,900],['wide',1920,1080],['phone',390,844],['small',320,568],['landscape',844,390]]) {
      const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: width < 900 });
      const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
      await page.addLocatorHandler(page.locator('#pixel-opening[open]'), () => page.locator('#po-film-skip').click());
      await page.goto('http://127.0.0.1:8322'); await page.click('#new-game-btn'); await page.fill('#character-name','技能同頁驗證');
      await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君'); await page.click('#confirm-character-btn');
      await fit(page, mode + ' initial');
      await page.getByRole('button',{name:'生成這組招式'}).click();
      check(await page.locator('.creation-skill-option').count()===2, mode+' generate from empty slot');
      await fit(page, mode + ' second plan');
      while(await page.locator('#randomize-skills-btn').isEnabled()) { await page.click('#randomize-skills-btn'); await fit(page, mode + ' generated'); }
      check(await page.locator('.creation-skill-option:visible').count() === 3, mode + ' all three options visible');
      const original = await page.evaluate(() => JSON.stringify(creationSkillOptions));
      for(let i=0;i<3;i++) {
        await page.getByText(['方案一','方案二','方案三'][i],{exact:true}).click();
        check(await page.evaluate(i => selectedCreationOptionIndex === i,i), mode + ' original handler selects option ' + (i+1));
        await page.locator('.pvp-skill-info').nth(i).click();
        check(await page.locator('#pvp-info[open] h3').count() === 3, mode + ' full description of option ' + (i+1));
        await page.locator('#pvp-info').getByRole('button',{name:'返回',exact:true}).click();
        check(await page.evaluate(() => JSON.stringify(creationSkillOptions)) === original, mode + ' viewing details preserves random choices');
        await fit(page, mode + ' selected ' + (i+1));
      }
      await page.locator('#skill-selection .po-entry-shell').screenshot({path:path.join(out,mode+'.png')});
      const selected = await page.evaluate(() => creationSkillOptions[2].slice());
      await page.click('#confirm-skill-btn'); await page.waitForFunction(() => window.PixelWorld?.active);
      check(await page.evaluate(skills => JSON.stringify(gameState.player.skills) === JSON.stringify(skills), selected), mode + ' third option skills actually enter game');
      await context.close(); console.log('PASS birth skills ' + mode);
    }
    check(!errors.length,'no browser exceptions');
    console.log('PASS ' + checks.length + ' birth-skill checks');
  } finally { await browser.close(); fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors},null,2)); }
})().catch(e => { console.error(e); process.exitCode=1; });
