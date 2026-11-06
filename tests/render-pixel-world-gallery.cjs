'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
    const browser = await chromium.launch({headless: true});
    try {
        const page = await browser.newPage({viewport: {width: 1400, height: 1000}});
        await page.goto('http://127.0.0.1:8322/index.html', {waitUntil: 'load'});
        await page.waitForFunction(() => window.PixelWorld && PixelWorldRenderer.terrain.complete && PixelWorldRenderer.atlas.complete);
        const report = await page.evaluate(() => {
            const D = PixelWorldData, R = PixelWorldRenderer, catalog = D.createCatalog(PixelWorldBridge.sources());
            const gallery = document.createElement('div'); gallery.id = 'verification-gallery';
            gallery.style.cssText = 'position:absolute;inset:0 auto auto 0;width:1400px;z-index:999999;background:#14241f;padding:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;color:#e8dcba;font:14px sans-serif';
            const results = [];
            for (const entry of [...catalog.entries, catalog.get('endless/30'), catalog.get('endless/9999')]) {
                const map = D.makeMap(entry, catalog), ground = R.createGround(map);
                const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 240;
                const ctx = canvas.getContext('2d');
                ctx.scale(320 / (map.width * D.TILE), 240 / (map.height * D.TILE));
                R.draw(ctx, map, ground, {x: (map.spawn.x + .5) * D.TILE, y: (map.spawn.y + .5) * D.TILE},
                    {width: map.width * D.TILE, height: map.height * D.TILE});
                results.push({id: entry.id, painted: ctx.getImageData(160, 120, 1, 1).data[3] === 255});
                const selected = ['village', 'town', 'region', 'time'].includes(entry.kind) || entry.kind === 'dungeon' && entry.difficulty === 'easy'
                    || entry.kind === 'element' && [1, 15].includes(entry.floor) || entry.kind === 'endless';
                if (selected) {
                    const card = document.createElement('section'); card.style.cssText = 'padding:6px;border:1px solid #647963;background:#22382c';
                    const heading = document.createElement('h3'); heading.textContent = entry.name; heading.style.cssText = 'margin:3px 0 8px;font:14px sans-serif';
                    canvas.style.width = '100%'; canvas.style.height = 'auto'; card.append(heading, canvas); gallery.append(card);
                }
            }
            document.body.append(gallery); document.body.style.overflow = 'visible';
            document.documentElement.style.overflow = 'visible';
            return results;
        });
        assert.equal(report.length, 120); assert.ok(report.every(row => row.painted));
        const output = path.resolve(__dirname, '../tmp/world-map-qa'); fs.mkdirSync(output, {recursive: true});
        await page.locator('#verification-gallery').screenshot({path: path.join(output, 'all-map-gallery.png')});
        fs.writeFileSync(path.join(output, 'render-results.json'), JSON.stringify(report, null, 2));
        console.log(`PASS browser rendering: ${report.length} configurations; representative world/dungeon gallery saved`);
    } finally {await browser.close();}
})().catch(error => {console.error(error); process.exitCode = 1;});
