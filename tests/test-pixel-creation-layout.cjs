'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = path.resolve(__dirname, '../tmp/creation-layout');
fs.mkdirSync(out, { recursive: true });
const checks = [], errors = [], measurements = [];
const check = (value, label) => { assert.ok(value, label); checks.push(label); };
const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function buttons(page, mode) {
  const ratios = await page.evaluate(() => {
    // Tabs fade to their new colour in 0.13s; measure the settled colour.
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish();
    const rgb = value => value.match(/[\d.]+/g).map(Number);
    const luminance = color => rgb(color).slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    return [...document.querySelectorAll('#character-creation button,#character-creation select,#class-selection h3')].filter(n => n.checkVisibility()).map(n => {
      const s = getComputedStyle(n); let parent = n, background;
      do { background = getComputedStyle(parent).backgroundColor; parent = parent.parentElement; } while (parent && (rgb(background)[3] ?? 1) === 0);
      const a = luminance(s.color), b = luminance(background);
      return { text: n.textContent.trim(), ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05), opacity: s.opacity };
    });
  });
  for (const r of ratios) check(r.ratio >= 4.5 && r.opacity === '1', `${mode}: readable button ${r.text} (${r.ratio.toFixed(2)}:1)`);
  measurements.push({ mode, ratios });
}

async function fit(page, mode) {
  await settle(page);
  const result = await page.evaluate(() => {
    const screen = document.getElementById('character-creation');
    const nodes = [screen.querySelector('.po-entry-shell'), ...screen.querySelectorAll('.po-entry-footer button,.pvp-pager')].filter(n => n.checkVisibility());
    return { overflow: document.documentElement.scrollWidth > innerWidth + 1,
      clipped: nodes.filter(n => { const r = n.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1; }).map(n => n.id || n.className) };
  });
  check(!result.overflow && !result.clipped.length, `${mode}: shell, footer and paging controls fit viewport ${JSON.stringify(result)}`);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
  try {
    for (const [mode, width, height] of [['desktop', 1280, 900], ['wide', 1920, 1080], ['phone', 390, 844], ['small', 320, 568], ['landscape', 844, 390]]) {
      const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: width < 900 });
      const page = await context.newPage(); page.setDefaultTimeout(10000);
      page.on('pageerror', error => errors.push(error.message));
      await page.addLocatorHandler(page.locator('#pixel-opening[open]'), () => page.locator('#po-film-skip').click());
      await page.goto('http://127.0.0.1:8322'); await page.click('#new-game-btn');
      await fit(page, mode);
      const roster = await page.locator('#class-selection').evaluate(n => {
        const frame = n.querySelector('.pvp-grid'), r = frame.getBoundingClientRect();
        const cards = [...frame.children].filter(n => n.checkVisibility()).map(n => n.getBoundingClientRect());
        return { columns: Number(frame.style.getPropertyValue('--pvp-cols')), rows: Number(frame.style.getPropertyValue('--pvp-rows')),
          emptyBottom: r.bottom - Math.max(...cards.map(n => n.bottom)), pages: Number(n.dataset.pvpPages), visible: cards.length };
      });
      check(roster.columns === (width >= 1001 ? 1 : 3) && roster.emptyBottom < 12, mode + ': responsive roster has no unused rows');
      if (height >= 800) check(roster.visible === 9 && roster.pages === 1, mode + ': all nine classes on one page');
      check(await page.locator('#class-selection .pvp-pager').isVisible() === (roster.pages > 1), mode + ': pager shown only when needed');
      await buttons(page, mode + '-roster');
      await page.screenshot({ path: path.join(out, mode + '-roster.png') });
      await page.getByRole('button', { name: '職業詳情', exact: true }).click();
      check(await page.locator('#po-class-name').isVisible(), mode + ': unselected details show a readable prompt');
      const names = await page.locator('#class-selection .class-choice-card').evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')));
      for (const name of names) {
        await page.getByRole('button', { name: '名號與職業', exact: true }).click({ timeout: 800 }).catch(() => {});
        const card = page.getByRole('button', { name, exact: true });
        while (!await card.isVisible()) await page.locator('#class-selection .pvp-pager').getByRole('button', { name: '下一頁 →', exact: true }).click();
        await card.click();
        await page.getByRole('button', { name: '職業詳情', exact: true }).click();
        await fit(page, mode);
        const detail = page.locator('#po-class-preview');
        const geometry = await detail.evaluate(n => ({ width: n.querySelector('.pvp-frame').clientWidth,
          text: n.querySelector('.pvp-flow').textContent, pages: Number(n.dataset.pvpPages) }));
        check(geometry.width > 200 && geometry.text.includes(name) && geometry.text.includes('職業絕招'), mode + ': complete visible detail content ' + name);
        const nav = detail.locator('.pvp-pager');
        if (geometry.pages > 1) await nav.locator('.pvp-pip[data-page="0"]').click();
        check(await page.locator('.po-figure-column').evaluate(n => {
          const frame = n.getBoundingClientRect();
          if (n.querySelectorAll('.po-walk-direction').length !== 4) return false;
          return [...n.querySelectorAll('.po-hero-stage,.po-walk-direction')].every(el => {
            el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.left >= frame.left - 1 && r.right <= frame.right + 1 && r.top >= frame.top - 1 && r.bottom <= frame.bottom + 1;
          });
        }), mode + ': portrait and four walking previews fit on first page ' + name);
        let seenTitle = false, seenUltimate = false;
        for (let i = 0; i < geometry.pages; i++) {
          if (geometry.pages > 1) await nav.locator('.pvp-pip[data-page="' + i + '"]').click();
          const visible = await detail.evaluate(n => {
            const frame = n.querySelector('.pvp-frame').getBoundingClientRect();
            const fits = el => { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.left >= frame.left - 1 && r.right <= frame.right + 1 && r.top >= frame.top - 1 && r.bottom <= frame.bottom + 1; };
            return { title: fits(n.querySelector('#po-class-name')), ultimate: fits(n.querySelector('.class-choice-ultimate strong')) };
          });
          seenTitle ||= visible.title; seenUltimate ||= visible.ultimate;
        }
        check(seenTitle && seenUltimate, mode + ': class title and ultimate reachable without clipping ' + name);
        if (geometry.pages > 1) await nav.locator('.pvp-pip[data-page="0"]').click();
        if (name === names[0]) {
          await buttons(page, mode + '-detail');
          await page.screenshot({ path: path.join(out, mode + '-detail.png') });
        }
      }
      await page.getByRole('button', { name: '遊戲難度', exact: true }).click();
      await page.getByRole('button', { name: '普通', exact: true }).click();
      await fit(page, mode); await buttons(page, mode + '-difficulty');
      await context.close(); console.log('PASS layout ' + mode);
    }
    check(errors.length === 0, 'no browser exceptions');
    console.log('PASS ' + checks.length + ' creation layout checks');
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ checks, errors, measurements }, null, 2));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
