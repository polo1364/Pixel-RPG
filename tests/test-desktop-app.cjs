'use strict';
const { _electron: electron } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

async function main() {
  const root = path.resolve(__dirname, '..');
  const { appDir } = JSON.parse(await fs.readFile(path.join(root, 'tmp/windows-latest.json')));
  const out = path.join(root, 'tmp/desktop-qa', String(Date.now()));
  const profile = path.join(out, 'profile');
  await fs.mkdir(out, { recursive: true });
  const env = { ...process.env, PIXEL_RPG_TEST_PROFILE: profile };
  delete env.ELECTRON_RUN_AS_NODE;
  const errors = [], requests = [], checks = [];
  const check = (value, message) => { assert.ok(value, message); checks.push(message); console.log('PASS', message); };
  let app;
  async function launch() {
    app = await electron.launch({ executablePath: path.join(appDir, 'Pixel-RPG.exe'), env, timeout: 60000 });
    const page = await app.firstWindow();
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => requests.push({ url: r.url(), error: r.failure()?.errorText }));
    await page.addLocatorHandler(page.locator('#pixel-opening[open]'), () => page.locator('#po-film-skip').click());
    await page.waitForFunction(() => typeof PixelWorld !== 'undefined' && typeof gsap !== 'undefined');
    return page;
  }
  try {
    let page = await launch();
    check(await page.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'), 'renderer has no Node access');
    const prefs = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences());
    check(prefs.sandbox && prefs.contextIsolation && !prefs.nodeIntegration, 'sandbox and context isolation enabled');
    await page.waitForFunction(() => {
      const video = document.getElementById('po-film-video');
      return video && video.readyState >= 2 && video.videoWidth > 0;
    }, null, { timeout: 30000 });
    check(await page.evaluate(() => document.getElementById('po-film-video').videoWidth) === 1920, 'offline opening video decodes at 1920px');
    await page.screenshot({ path: path.join(out, 'opening.png') });
    await page.locator('#po-film-skip').evaluate(button => button.click());
    check(await page.locator('#start-screen button:visible').count() === 6, 'packaged start screen includes all six actions');
    await page.screenshot({ path: path.join(out, 'home.png') });
    await page.click('#new-game-btn');
    check(await page.locator('#class-selection .class-choice-card:visible').count() === 9, 'packaged creation shows all nine classes');
    check(!await page.locator('#class-selection .pvp-pager').isVisible(), 'single-page roster hides unused pager');
    await page.locator('#character-creation .po-entry-shell').screenshot({ path: path.join(out, 'creation.png') });
    await page.fill('#character-name', '桌面打包驗證');
    await page.getByRole('button', { name: '護法真君', exact: true }).click();
    await page.getByRole('button', { name: '職業詳情', exact: true }).click();
    check(await page.locator('#po-class-preview .pvp-frame').evaluate(n => n.clientWidth > 200), 'packaged class details have usable width');
    check(await page.locator('#po-class-details .class-choice-ultimate strong').isVisible(), 'packaged class ultimate is visible');
    await page.locator('#character-creation .po-entry-shell').screenshot({ path: path.join(out, 'class-detail.png') });
    // Section tabs only appear when the window is short; otherwise identity stays on screen.
    { const tab = page.locator('.po-creation-layout button').filter({ hasText: /^名號與職業$/ }).first(); if (await tab.isVisible()) await tab.click(); }
    await page.click('#confirm-character-btn');
    while (await page.locator('#randomize-skills-btn').isEnabled()) await page.click('#randomize-skills-btn');
    check(await page.locator('#creation-skill-slots .creation-skill-option:visible').count() === 3, 'packaged birth skills show three alternatives together');
    check(await page.locator('#skill-selection .pvp-pager').count() === 0, 'birth skills have no pagination');
    check(await page.locator('#creation-skill-slots .creation-skill-option').evaluateAll(nodes => nodes.every(node => {
      const rect = node.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth;
    })), 'all three packaged skill alternatives fit inside window');
    await page.getByText('方案三', { exact: true }).click();
    const chosenSkills = await page.evaluate(() => creationSkillOptions[2]);
    await page.locator('#skill-selection .po-entry-shell').screenshot({ path: path.join(out, 'birth-skills.png') });
    await page.click('#confirm-skill-btn');
    await page.waitForFunction(() => window.PixelWorld?.active);
    check(await page.evaluate(ids => JSON.stringify(gameState.player.skills) === JSON.stringify(ids), chosenSkills), 'third alternative grants the selected three skills');
    check(await page.locator('#pw-canvas').isVisible(), 'character creation reaches world map');
    await page.click('#pw-bag');
    await page.locator('.pj-item').filter({ hasText: '出生禮包' }).click();
    await page.getByRole('button', { name: '使用物品', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('.pj-rewards img').length === 7 && [...document.querySelectorAll('.pj-rewards img')].every(i => i.complete && i.naturalWidth > 0));
    check(await page.locator('.pj-rewards img').evaluateAll(ns => ns.every(i => getComputedStyle(i).imageRendering === 'auto' && i.getBoundingClientRect().width >= 60)), 'packaged reward artwork uses large filtered thumbnails');
    check(await page.locator('#pj-panel .pvp-pager').count() === 0, 'packaged reward details stay on one page');
    await page.screenshot({ path: path.join(out, 'reward-art.png') });
    await page.getByRole('button', { name: '整理行囊', exact: true }).click();
    await page.locator('.pj-bag-cell').first().waitFor();
    check(await page.locator('.pj-bag-cell').count() === await page.evaluate(() => gameState.inventory.length) &&
      await page.locator('.pj-bag-empty:visible,.pj-bag-cell:visible').count() === await page.evaluate(() => gameState.maxInventory||50), 'packaged inventory includes all available slots');
    check(await page.locator('.pj-bag-grid .pvp-grid').evaluate(grid =>
      grid.scrollHeight <= grid.clientHeight + 1 && grid.scrollWidth <= grid.clientWidth + 1
    ), 'all 50 slots fit without scrolling');
    await page.screenshot({ path: path.join(out, 'bag.png') });
    await page.locator('.pj-item').first().click();
    check(await page.locator('.pj-detail .pvp-pager').count() === 0 && await page.locator('.pvp-detail-body').innerText().then(t => t.includes('基礎屬性') && t.includes('裝備比較')), 'packaged equipment details and comparison share one page');
    await page.screenshot({ path: path.join(out, 'item-details.png') });
    await page.keyboard.press('Escape');
    const before = await page.evaluate(() => PixelWorld.getSnapshot().position);
    await page.locator('#pw-canvas').focus();
    await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400); await page.keyboard.up('ArrowRight');
    const after = await page.evaluate(() => PixelWorld.getSnapshot().position);
    check(Math.hypot(after.x - before.x, after.y - before.y) > 0, 'keyboard moves player');
    await page.screenshot({ path: path.join(out, 'desktop.png') });
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(390, 844));
    await page.waitForTimeout(500);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'narrow window has no horizontal overflow');
    await page.screenshot({ path: path.join(out, 'narrow.png') });
    await page.click('#pw-menu');
    await page.getByRole('button', { name: /保存進度/ }).click();
    const save = await page.evaluate(() => localStorage.getItem('pixel_rpg_game_save'));
    check(save && save.includes('桌面打包驗證'), 'save written to isolated profile');
    const position = await page.evaluate(() => PixelWorld.getSnapshot().position);
    // Verify media range delivery from the packaged data, including Chinese filenames.
    const timeline = await (await page.request.get('http://127.0.0.1:8322/assets/opening/timeline.json')).json();
    const range = await page.request.get('http://127.0.0.1:8322/' + timeline.src, { headers: { Range: 'bytes=0-31' } });
    check(range.status() === 206 && (await range.body()).length === 32, 'packaged opening supports video ranges');
    await app.close(); app = null;
    page = await launch();
    const restored = await page.evaluate(() => localStorage.getItem('pixel_rpg_game_save'));
    check(restored && restored.includes('桌面打包驗證'), 'save persists after process restart');
    await page.click('#load-game-btn');
    await page.waitForFunction(() => window.PixelWorld?.active);
    const loaded = await page.evaluate(() => PixelWorld.getSnapshot().position);
    check(Math.hypot(loaded.x - position.x, loaded.y - position.y) < 1, 'reloaded map position matches saved position');
    check(errors.length === 0, 'no renderer exceptions');
    check(!requests.some(r => /^https?:/.test(r.url) && !r.url.startsWith('http://127.0.0.1:8322/')), 'no external HTTP dependencies');
    await app.close(); app = null;
    let closed = false;
    try { await fetch('http://127.0.0.1:8322/'); } catch { closed = true; }
    check(closed, 'closing application releases local server');
    await fs.writeFile(path.join(out, 'results.json'), JSON.stringify({ appDir, checks, errors, requests }, null, 2));
    console.log(`PASS ${checks.length} checks; evidence: ${out}`);
  } finally { if (app) await app.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
