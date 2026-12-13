'use strict';
// Tiled → 遊戲：讀 maps/tiled/*.tmj，只把「與程式生成不同」的地圖寫進 js/pixel-world-authored.js。
// 用法：node tools/tiled-import.cjs [--check]   （--check 只檢查、不寫檔）
// 任何一張地圖檢查不過就整批不寫，遊戲維持上一次成功匯入的狀態。
const fs = require('node:fs'), path = require('node:path');
const L = require('./tiled-lib.cjs');
const {T, TERRAIN, TERRAIN_GID, PROP_GID} = L;
const checkOnly = process.argv.includes('--check');
const target = path.join(L.ROOT, 'js', 'pixel-world-authored.js');
const role = layer => (layer.properties || []).find(p => p.name === 'role')?.value;

function read(entry, file) {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const base = L.generated(entry), problems = [];
    const terrain = doc.layers.find(l => role(l) === 'terrain' && l.type === 'tilelayer');
    const scenery = doc.layers.find(l => role(l) === 'scenery' && l.type === 'objectgroup');
    if (!terrain || !scenery) throw new Error('找不到 role=terrain 的圖塊層或 role=scenery 的物件層（圖層可改名，但不要刪掉 role 屬性）');
    if (doc.width !== base.width || doc.height !== base.height) throw new Error(`地圖尺寸須維持 ${base.width}×${base.height}，目前為 ${doc.width}×${doc.height}`);
    if (!Array.isArray(terrain.data)) throw new Error('圖塊層請用 CSV 格式儲存（地圖屬性 → Tile Layer Format → CSV）');
    const gidBase = name => doc.tilesets.find(t => path.basename(t.source || '') === name)?.firstgid;
    const terrainGid = gidBase('terrain.tsj') ?? TERRAIN_GID, propGid = gidBase('props.tsj') ?? PROP_GID;
    const rows = [];
    for (let y = 0; y < doc.height; y++) {
        let row = '';
        for (let x = 0; x < doc.width; x++) {
            const gid = terrain.data[y * doc.width + x] & 0x1fffffff, tile = TERRAIN[gid - terrainGid];
            if (!tile) { problems.push(`(${x},${y}) 地形是空格或不屬於「地形」圖塊集`); row += 'g'; } else row += tile[0];
        }
        rows.push(row);
    }
    // Tiled keeps 15 significant digits; an untouched prop takes back the generator's exact size.
    const exact = new Map(L.layout(base).scenery.map(item => [item.slice(0, 3).join(','), item[3]]));
    const props = [];
    for (const o of scenery.objects) {
        if (!o.gid) { problems.push(`景物層的物件 #${o.id} 不是圖塊物件（請用「插入圖塊」放置景物）`); continue; }
        const item = L.fromObject({...o, gid: (o.gid & 0x1fffffff) - propGid + PROP_GID});
        if (item[0] < 2 || item[1] < 2 || item[0] >= doc.width - 2 || item[1] >= doc.height - 2) problems.push(`景物 #${o.id} 超出地圖邊界內側`);
        else {
            const size = exact.get(item.slice(0, 3).join(','));
            if (size !== undefined && Math.abs(size - item[3]) < 1e-6) item[3] = size;
            props.push(item);
        }
    }
    if (problems.length) throw new Error(problems.slice(0, 8).join('；') + (problems.length > 8 ? `…等 ${problems.length} 項` : ''));
    return {rows, scenery: props.sort(L.order)};
}

function verify(entry) {
    const map = L.D.makeMap(entry, L.catalog), seen = L.reachable(map), problems = [];
    for (const point of [{...map.spawn, name: '出生點'}, ...map.portals, ...map.landmarks]) {
        const label = point.name || point.label || point.id;
        if (!L.D.canStand(map, (point.x + .5) * T, (point.y + .5) * T)) problems.push(`「${label}」(${point.x},${point.y}) 被擋住，無法站立`);
        else if (!seen.has(`${point.x},${point.y}`)) problems.push(`「${label}」(${point.x},${point.y}) 從出生點走不到`);
    }
    return problems;
}

const maps = {}, failures = [], same = [];
for (const entry of L.editable) {
    const file = path.join(L.OUT, L.fileOf(entry.id));
    if (!fs.existsSync(file)) continue;
    try {
        const edited = read(entry, file);
        if (JSON.stringify(edited) === JSON.stringify(L.layout(L.generated(entry)))) { same.push(entry.id); continue; }
        maps[entry.id] = edited;
    } catch (error) { failures.push(`${entry.name}（${L.fileOf(entry.id)}）：${error.message}`); }
}
globalThis.PixelWorldAuthored = {version: 1, maps};
for (const id of Object.keys(maps)) {
    const entry = L.catalog.get(id), problems = verify(entry);
    if (problems.length) failures.push(`${entry.name}（${L.fileOf(id)}）：${problems.slice(0, 8).join('；')}`);
}
if (failures.length) {
    console.error('Tiled 匯入失敗，未寫入任何變更：\n- ' + failures.join('\n- '));
    process.exit(1);
}
const edited = Object.keys(maps);
if (!checkOnly) {
    const body = edited.map(id => `        ${JSON.stringify(id)}: {rows: ${JSON.stringify(maps[id].rows)},\n            scenery: ${JSON.stringify(maps[id].scenery)}}`).join(',\n');
    fs.writeFileSync(target, `// 由 tools/tiled-import.cjs 從 maps/tiled/*.tmj 產生，請勿手改；只收錄與程式生成不同的室外地圖。
(function (root) {
    'use strict';
    const data = {version: 1, maps: {${body ? '\n' + body + '\n    ' : ''}}};
    if (typeof module === 'object' && module.exports) module.exports = data;
    root.PixelWorldAuthored = data;
})(typeof window !== 'undefined' ? window : globalThis);
`);
}
console.log(`Tiled 匯入${checkOnly ? '檢查' : ''}：手編 ${edited.length} 張${edited.length ? '（' + edited.join('、') + '）' : ''}，與原生成相同 ${same.length} 張。`);
