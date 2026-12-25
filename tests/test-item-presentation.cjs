'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const out = path.resolve(__dirname, '../tmp/item-presentation-qa');
fs.mkdirSync(out, { recursive: true });
const checks = [], errors = [];
function check(value, label) { assert.ok(value, label); checks.push(label); }
async function visibleInScroll(page, selector, label) {
  await page.locator(selector).scrollIntoViewIfNeeded();
  check(await page.locator(selector).evaluate(n => {
    const r = n.getBoundingClientRect(), body = n.closest('.pvp-detail-body').getBoundingClientRect();
    return r.top >= body.top - 1 && r.bottom <= body.bottom + 1 && r.left >= body.left && r.right <= body.right + 1;
  }), label);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
  try {
    for (const [mode, width, height] of [['desktop',1280,900],['phone',390,844],['small',320,568],['landscape',844,390]]) {
      const context = await browser.newContext({ viewport: { width, height }, isMobile: mode !== 'desktop', hasTouch: mode !== 'desktop' });
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      await page.addLocatorHandler(page.locator('#pixel-opening[open]'), () => page.locator('#po-film-skip').click());
      await page.goto('http://127.0.0.1:8322');
      await page.click('#new-game-btn'); await page.fill('#character-name','圖示與比較驗證');
      await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君'); await page.click('#confirm-character-btn');
      await page.getByText('方案一',{exact:true}).click(); await page.click('#confirm-skill-btn');
      await page.waitForFunction(() => window.PixelWorld?.active);
      await page.click('#pw-bag'); await page.locator('.pj-item').filter({hasText:'出生禮包'}).click();
      await page.getByRole('button',{name:'使用物品',exact:true}).click();
      await page.waitForFunction(() => [...document.querySelectorAll('.pj-rewards img')].length === 7 && [...document.querySelectorAll('.pj-rewards img')].every(i => i.complete && i.naturalWidth > 0));
      // Artwork must stay sharp on 3x phone screens; phone landscape shows two compact reward columns.
      const images = await page.locator('.pj-rewards img').evaluateAll(ns => ns.map(i => ({
        width: i.naturalWidth, height: i.naturalHeight, rendered: i.getBoundingClientRect().width, sampling: getComputedStyle(i).imageRendering
      })));
      check(images.every(i => Math.max(i.width,i.height) >= i.rendered * 3 && i.rendered >= (mode === 'landscape' ? 40 : width <= 700 ? 48 : 60) && i.sampling === 'auto'), mode + ' all seven rewards use large, filtered high-resolution artwork');
      check(await page.locator('#pj-panel .pvp-pager').count() === 0, mode + ' reward information also shares one continuous sheet');
      check(await page.locator('#pj-panel').evaluate(n => n.scrollWidth <= n.clientWidth + 1), mode + ' rewards have no horizontal overflow');
      await page.screenshot({path:path.join(out,mode+'-rewards.png')});
      await page.getByRole('button',{name:'整理行囊',exact:true}).click();
      // Isolated fixture exercises every equipment information group and real transaction controls.
      await page.evaluate(() => {
        gameState.inventory = [{id:'presentation-sword',name:'烈焰青鋒短劍',baseName:'青鋒短劍',type:'weapon',handedness:'one_hand',rarity:'legendary',level:1,atk:128,crit:8,critDmg:24,armorPen:12,enhance:3,
          equipmentAffix:{prefix:structuredClone(EQUIPMENT_AFFIXES.prefix.find(a=>a.id==='fiery'))},element:'fire',elementValue:.12}];
        PixelJourney.open('bag');
      });
      await page.locator('[data-item-id="presentation-sword"]').click();
      check(await page.locator('.pj-detail .pvp-pager').count() === 0, mode + ' item details have no pagination');
      const compared = mode === 'landscape'; // Phone landscape replaces the sheet with a two-column comparison.
      if (compared) {
        check(await page.locator('.ped-vs-stat[data-side=next]').count() === 4 && await page.locator('.ped-vs-stat[data-side=worn]').count() === 4, mode + ' comparison pairs all four stat rows');
        check(await page.locator('.ped-versus').innerText().then(t=>t.includes('目前主手') && t.includes('這件裝備') && t.includes('烈焰') && t.includes('元素')), mode + ' comparison names both sides, affix and element');
      } else {
      check(await page.locator('.pvp-detail-body .ped-section h4').allTextContents().then(t=>t.join('|') === '基礎屬性|附加屬性|效果詞綴|元素效果'), mode + ' all four equipment information groups share one sheet');
      check(await page.locator('.pvp-detail-body').innerText().then(t=>t.includes('裝備比較') && t.includes('目前主手')), mode + ' comparison shares the attributes sheet');
      check(await page.locator('.ped-stat').count() === 4, mode + ' all four stat rows retained');
      }
      const before = await page.evaluate(() => JSON.stringify(gameState.inventory));
      await page.screenshot({path:path.join(out,mode+'-details.png')});
      if (compared) await visibleInScroll(page,'.ped-vs-effects[data-side=next]',mode+' effects reachable by scrolling');
      else {
      await visibleInScroll(page,'.ped-description:last-child >> nth=0',mode+' affix explanation reachable by scrolling');
      await visibleInScroll(page,'.pvp-detail-body>.pj-stat-grid',mode+' comparison reachable without changing page');
      }
      check(await page.locator('.pvp-detail-body').evaluate(n => n.scrollWidth <= n.clientWidth + 1), mode + ' details have no horizontal overflow');
      check(await page.evaluate(() => JSON.stringify(gameState.inventory)) === before, mode + ' browsing preserves item data');
      check(await page.getByRole('button',{name:'裝備到主手',exact:true}).evaluate(n=>{const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}), mode+' equip action stays inside viewport');
      await page.getByRole('button',{name:/出售 1 個/}).click();
      await page.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();
      check(await page.evaluate(() => JSON.stringify(gameState.inventory)) === before, mode + ' cancelling sale preserves item');
      await page.getByRole('button',{name:'裝備到主手',exact:true}).click();
      check(await page.evaluate(() => gameState.player.equipment.weapon?.id === 'presentation-sword'), mode + ' original equip transaction works');
      await page.evaluate(() => PixelJourney.open('character'));
      while (!await page.locator('[data-equipment-slot="weapon"]').isVisible()) await page.locator('.pj-slots .pvp-pager').getByRole('button',{name:'下一頁 →',exact:true}).click();
      await page.locator('[data-equipment-slot="weapon"]').click();
      check(await page.locator('.pj-detail .pvp-pager').count() === 0 && await page.locator('.pj-detail .ped-stat').count() === 4, mode + ' equipped item retains complete single sheet');
      await page.getByRole('button',{name:'卸下裝備',exact:true}).click();
      check(await page.evaluate(() => !gameState.player.equipment.weapon && gameState.inventory.some(i=>i.id==='presentation-sword')), mode + ' original unequip transaction works');
      await context.close(); console.log('PASS item presentation ' + mode);
    }
    check(errors.length === 0, 'no browser exceptions');
    console.log('PASS ' + checks.length + ' item presentation checks');
  } finally { await browser.close(); fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors},null,2)); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
