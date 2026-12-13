'use strict';
// Lists every distinct human appearance the maps actually draw (atlas cell by atlas cell) and cuts
// reference strips of six for the redraw. Needs the dev server on 8322.
//   node tools/export-map-npcs.cjs
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'art-source/actor-remake-v1/map-npcs');
const GROUP = 6;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8322', { waitUntil: 'load' });
    const groups = await page.evaluate(async size => {
      const D = PixelWorldData, catalog = D.createCatalog(PixelWorldBridge.sources());
      const animal = /\/(cat|dog|hen|goat|crane|deer|rabbit|wood-spirit|stone-beast|fox|spirit-fox|qilin)\.png$/;
      const people = new Map();
      for (const entry of catalog.entries) {
        let list = [];
        try { list = PixelLife.npcs(entry.id); } catch (_) { continue; }
        for (const npc of list) {
          if (animal.test(npc.art) || !npc.spriteFrame) continue;
          const key = `${npc.art}#${npc.spriteFrame.row},${npc.spriteFrame.column}`;
          if (!people.has(key)) people.set(key, { key, art: npc.art, name: npc.name, role: npc.role || '', frame: npc.spriteFrame, maps: 0 });
          people.get(key).maps++;
        }
      }
      const all = [...people.values()].sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }));
      const images = new Map();
      const load = async src => {
        if (!images.has(src)) { const img = new Image(); img.src = src; await img.decode(); images.set(src, img); }
        return images.get(src);
      };
      const groups = [];
      for (let start = 0; start < all.length; start += size) {
        const members = all.slice(start, start + size), cell = 260;
        const canvas = document.createElement('canvas'); canvas.width = cell * size; canvas.height = cell;
        const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        for (const [i, person] of members.entries()) {
          const image = await load(person.art), crop = PixelNPCIdentities.spriteCrop({ art: person.art, spriteFrame: person.frame }, image.naturalWidth, image.naturalHeight);
          const s = crop.source, ratio = Math.min((cell - 20) / s.width, (cell - 20) / s.height);
          ctx.drawImage(image, s.x, s.y, s.width, s.height, i * cell + (cell - s.width * ratio) / 2, cell - 10 - s.height * ratio, s.width * ratio, s.height * ratio);
        }
        groups.push({ members: members.map(({ key, name, role, maps }) => ({ key, name, role, maps })), png: canvas.toDataURL('image/png') });
      }
      return groups;
    }, GROUP);
    const manifest = groups.map((group, index) => {
      const id = 'map-' + String(index + 1).padStart(3, '0');
      fs.writeFileSync(path.join(out, id + '-ref.png'), Buffer.from(group.png.split(',')[1], 'base64'));
      return { id, members: group.members };
    });
    fs.writeFileSync(path.join(out, 'groups.json'), JSON.stringify(manifest, null, 1));
    console.log(JSON.stringify({ groups: manifest.length, people: manifest.reduce((n, g) => n + g.members.length, 0) }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
