'use strict';
// 通用聚落配置器：讀取程式生成版的固定資料（館舍、門、地標、NPC），重畫地形與景物後寫回 maps/tiled/<id>.tmj。
const fs = require('node:fs'), path = require('node:path');
const P = require('node:path').resolve(__dirname, '../..') + '/';
const L = require(P + 'tools/tiled-lib.cjs'), N = require(P + 'js/pixel-npc-data.js');

function begin(id, seed0) {
    const entry = L.catalog.get(id), base = L.generated(entry), full = L.D.makeMap(entry, L.catalog, {generated: true});
    const W = base.width, H = base.height, g = Array.from({length: H}, () => Array(W).fill('g'));
    let seed = seed0; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const footprints = [], zones = [];
    for (const p of base.props) {
        if (p.footprint) footprints.push([p.footprint.x, p.footprint.y, p.footprint.x + p.footprint.width - 1, p.footprint.y + p.footprint.height - 1]);
        else if (p.entrance && p.sprite === 9) footprints.push([p.x - 1, p.y - 1, p.x + 1, p.y]);
        else if (p.entrance) zones.push([p.x - 2, p.y - 3, p.x + 2, p.y + 2]);
    }
    const roads = base.portals.filter(p => p.road);
    const need = [{...base.spawn, id: 'spawn'}, ...base.portals, ...base.landmarks];
    const points = [...need, ...N.forMap(full, L.D.canStand), ...full.props.filter(p => p.decoration !== undefined)].map(p => [p.x, p.y]);
    const inFoot = (x, y) => footprints.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    const inside = (x, y) => x >= 2 && x <= W - 3 && y >= 2 && y <= H - 3;
    const gate = (x, y) => roads.some(r => (r.edge === 'left' || r.edge === 'right') ? Math.abs(y - r.y) <= 1 && (r.edge === 'left' ? x < 2 : x > W - 3)
        : Math.abs(x - r.x) <= 1 && (r.edge === 'up' ? y < 2 : y > H - 3));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!inside(x, y)) g[y][x] = 'W';
    const tile = (x, y) => g[y]?.[x] ?? 'W';
    const set = (x, y, t) => { if ((inside(x, y) || gate(x, y)) && !inFoot(x, y)) g[y][x] = t; };
    // 邊界地貌：可寫到最外圈（海、河、雲海），但不動出口道路與館舍。
    const rim = (x0, y0, x1, y1, t) => { for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) if (!gate(x, y) && !inFoot(x, y)) g[y][x] = t; };
    // 沿一側邊界的不規則水域：side=up/down/left/right，depth(i) 回傳該處自邊界向內的格數。
    const shore = (side, depth, t = 'w', from = 0, to = 999) => { const n = side === 'up' || side === 'down' ? W : H;
        for (let i = Math.max(0, from); i < Math.min(n, to + 1); i++) for (let k = 0; k < depth(i); k++) {
            const x = side === 'left' ? k : side === 'right' ? W - 1 - k : i, y = side === 'up' ? k : side === 'down' ? H - 1 - k : i; rim(x, y, x, y, t); } };
    const rect = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t); };
    const paved = t => 'psb'.includes(t);
    const pave = (x, y) => { const t = tile(x, y); if (t === 's' || t === 'W' && !gate(x, y)) return; set(x, y, t === 'w' || t === 'b' ? 'b' : 'p'); };
    const road = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pave(x, y); };
    const court = (x0, y0, x1, y1, cut = 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y); if (dx + dy >= cut && tile(x, y) !== 'w') set(x, y, 's'); } };
    const ellipse = (cx, cy, rx, ry, t) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, t); };
    // 沿關鍵點內插的河道：keys=[[y, 中心x]...]，vertical=false 時為 [[x, 中心y]...]
    const stream = (keys, half0, half1, vertical = true) => {
        for (let i = 1; i < keys.length; i++) { const [a0, c0] = keys[i - 1], [a1, c1] = keys[i];
            for (let a = a0; a <= a1; a++) { const c = Math.round(c0 + (c1 - c0) * (a - a0) / Math.max(1, a1 - a0));
                for (let d = -half0; d <= half1; d++) vertical ? set(c + d, a, 'w') : set(a, c + d, 'w'); } } };
    // 把一個點接到最近的鋪面（不穿過館舍與水面），兩格寬。
    function link(px, py) {
        if (paved(tile(px, py))) return;
        const key = (x, y) => y * W + x, from = new Map([[key(px, py), null]]), queue = [[px, py]];
        for (let i = 0; i < queue.length; i++) {
            const [x, y] = queue[i];
            if (paved(tile(x, y))) {
                let at = [x, y]; const cells = [];
                while (at) { cells.push(at); at = from.get(key(...at)); }
                for (let j = 0; j < cells.length; j++) { const [cx, cy] = cells[j], [nx, ny] = cells[j + 1] || cells[j - 1] || cells[j];
                    pave(cx, cy); if (tile(nx === cx ? cx + 1 : cx, nx === cx ? cy : cy + 1) === 'g') pave(nx === cx ? cx + 1 : cx, nx === cx ? cy : cy + 1); }
                return;
            }
            for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny);
                if (from.has(k) || !inside(nx, ny) || inFoot(nx, ny) || 'wW'.includes(tile(nx, ny))) continue;
                from.set(k, [x, y]); queue.push([nx, ny]); }
        }
        throw new Error(`${id}: (${px},${py}) 接不到道路`);
    }
    function connectAll() {
        for (const p of base.portals.filter(p => p.door)) { link(p.x, p.y); pave(p.x, p.y); for (let dx = -1; dx <= 1; dx++) if (tile(p.x + dx, p.y + 1) === 'g') pave(p.x + dx, p.y + 1); }
        for (const p of need) link(p.x, p.y);
        for (const p of need) if ('wW'.includes(tile(p.x, p.y)) && !p.road) throw new Error(`${id}: ${p.name || p.id} 落在水面或山壁`);
    }
    // 景物
    const scenery = [];
    const near = (x, y, r, test) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (test(tile(xx, yy))) return true; return false; };
    function free(x, y, low) {
        if (!inside(x, y) || tile(x, y) !== 'g') return false;
        if (footprints.some(([a, b, c, d]) => x >= a - 1 && x <= c + 1 && y >= b - 1 && y <= d + 3)) return false;
        if (zones.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d)) return false;
        if (points.some(([px, py]) => Math.abs(px - x) <= 2 && Math.abs(py - y) <= 2)) return false;
        if (near(x, y, 2, t => t === 'b')) return false;
        if (low) return !near(x, y, 1, paved);
        if (near(x, y, 1, t => t === 'w') || near(x, y, 1, paved)) return false;
        for (let yy = y - 2; yy <= y; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (paved(tile(xx, yy))) return false;
        return true;
    }
    const SIZE = {0: [2.9, .7], 1: [2.6, .6], 2: [2.9, .7], 3: [2.8, .6], 4: [1.6, 1], 5: [1.5, .8], 6: [1.7, 0]};
    const low = s => s === 4 || s === 5 || s === 6;
    const spaced = (x, y, d) => scenery.every(s => Math.hypot(s[0] - x, s[1] - y) >= d);
    // 立在石板上的實心景物：腳下留一格土，碰撞才會生效（遊戲只在草地格替景物加碰撞）。
    const add = (x, y, sprite, size, solid = 1) => { if (solid && tile(x, y) === 's') g[y][x] = 'g'; scenery.push([x, y, sprite, Math.round((size ?? SIZE[sprite][0] + rnd() * SIZE[sprite][1]) * 100) / 100, solid]); };
    const pick = mix => { let r = rnd() * mix.reduce((n, m) => n + m[1], 0); for (const m of mix) if ((r -= m[1]) <= 0) return m[0]; return mix[0][0]; };
    const tryAdd = (x, y, sprite, gap) => { if (free(x, y, low(sprite)) && spaced(x, y, gap ?? (low(sprite) ? 1.8 : 2.1))) { add(x, y, sprite); return true; } return false; };
    const grove = (x0, y0, x1, y1, mix, chance, gap) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (rnd() < chance) tryAdd(x, y, pick(mix), gap); };
    const belt = (mix, depth = 4, chances = [.55, .45, .3, .16, .08]) => { for (let y = 2; y <= H - 3; y++) for (let x = 2; x <= W - 3; x++) {
        const d = Math.min(x - 2, W - 3 - x, y - 2, H - 3 - y); if (d <= depth && rnd() < chances[d]) tryAdd(x, y, pick(mix)); } };
    const sprinkle = (mix, chance, gap) => { for (let y = 6; y <= H - 7; y++) for (let x = 6; x <= W - 7; x++) if (rnd() < chance) tryAdd(x, y, pick(mix), gap); };
    const banks = (mix, chance) => { for (let y = 3; y <= H - 4; y++) for (let x = 3; x <= W - 4; x++)
        if (rnd() < chance && near(x, y, 1, t => t === 'w')) tryAdd(x, y, pick(mix), 2.2); };
    const cliffFoot = (mix, chance) => { for (let y = 3; y <= H - 4; y++) for (let x = 3; x <= W - 4; x++)
        if (rnd() < chance && near(x, y, 1, t => t === 'W') && Math.min(x - 2, W - 3 - x, y - 2, H - 3 - y) > 0) tryAdd(x, y, pick(mix), 1.8); };
    // 指定位置：只避開館舍與重疊，允許緊貼道路。
    const place = (x, y, sprite, size, solid = 1) => { if (!inFoot(x, y) && !'wW'.includes(tile(x, y)) && spaced(x, y, 1.2) && !near(x, y, 2, t => t === 'b')
        && !points.some(([px, py]) => Math.abs(px - x) <= 1 && Math.abs(py - y) <= 1)) add(x, y, sprite, size, solid); };
    const ring = (cx, cy, rx, ry, w = 2.2) => { for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
        const o = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = ((x - cx) / (rx - w)) ** 2 + ((y - cy) / (ry - w)) ** 2; if (o <= 1 && i > 1) pave(x, y); } };
    const diamond = (cx, cy, rx, ry, w = .13) => { for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
        const v = Math.abs(x - cx) / rx + Math.abs(y - cy) / ry; if (v <= 1 && v > 1 - w) pave(x, y); } };
    const disc = (cx, cy, rx, ry, t) => ellipse(cx, cy, rx, ry, t);
    // 園林植栽：只要是草地、離水一格、不擋 NPC 即可，允許貼近鋪面。
    const plant = (x0, y0, x1, y1, mix, chance, gap = 2.2) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (rnd() >= chance || tile(x, y) !== 'g' || near(x, y, 1, t => t === 'w') || !spaced(x, y, gap)) continue;
        if (points.some(([px, py]) => Math.abs(px - x) <= 2 && Math.abs(py - y) <= 2) || zones.some(([a, b, c, e]) => x >= a && x <= c && y >= b && y <= e)) continue;
        add(x, y, pick(mix)); } };
    const garden = (x0, y0, x1, y1, cut = 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y); if (dx + dy >= cut) set(x, y, 'g'); } };
    function save() {
        const file = path.join(L.OUT, L.fileOf(id)), doc = JSON.parse(fs.readFileSync(file, 'utf8'));
        const terrain = doc.layers.find(l => l.type === 'tilelayer'), layer = doc.layers.find(l => (l.properties || []).some(p => p.value === 'scenery'));
        const first = doc.tilesets.find(t => t.source.endsWith('terrain.tsj')).firstgid, propFirst = doc.tilesets.find(t => t.source.endsWith('props.tsj')).firstgid;
        terrain.data = g.flatMap(row => row.map(c => first + L.TERRAIN.findIndex(t => t[0] === c)));
        let oid = doc.nextobjectid;
        layer.objects = scenery.sort(L.order).map(([x, y, sprite, size, solid]) => ({id: oid++, name: '', type: L.PROP_NAMES[sprite], rotation: 0, visible: true,
            ...L.toObject({x, y, sprite, size}), gid: propFirst + sprite, properties: [{name: 'size', type: 'float', value: size}, {name: 'solid', type: 'bool', value: !!solid}]}));
        doc.nextobjectid = oid; fs.writeFileSync(file, JSON.stringify(doc));
        console.log(id, 'scenery', scenery.length);
    }
    return {rim, shore, roads, ring, diamond, disc, plant, garden, W, H, g, base, rnd, tile, set, rect, road, pave, court, ellipse, stream, link, connectAll, add, place, tryAdd, grove, belt, sprinkle, banks, cliffFoot, save, footprints, points};
}
module.exports = {begin, L};
