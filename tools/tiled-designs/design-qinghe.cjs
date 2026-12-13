'use strict';
// 青禾村改版：重寫 maps/tiled/village.tmj 的地形層與景物層（固定參考層不動）。
const fs = require('node:fs'), path = require('node:path');
const L = require('../tiled-lib.cjs');
const file = path.join(L.OUT, 'village.tmj'), doc = JSON.parse(fs.readFileSync(file, 'utf8'));
const W = 64, H = 52, g = Array.from({length: H}, () => Array(W).fill('g'));
let seed = 20261213; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const inside = (x, y) => x >= 2 && x <= 61 && y >= 2 && y <= 49;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!inside(x, y)) g[y][x] = 'W';
const set = (x, y, t) => { if (inside(x, y) || (y < 2 && x >= 39 && x <= 41)) g[y][x] = t; };
const rim = (x, y) => { if (g[y]?.[x] !== undefined) g[y][x] = 'w'; };
const rect = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t); };

// 溪流：由北向南蜿蜒，過橋處保持筆直；東南匯成一口池塘。
const keys = [[2, 34], [8, 32], [14, 32], [16, 32], [20, 32], [22, 33], [24, 34], [27, 33], [30, 33], [33, 34], [37, 35], [40, 33], [43, 32], [46, 32], [49, 33]];
const cx = y => { for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const [y0, a] = keys[i - 1], [y1, b] = keys[i]; return Math.round(a + (b - a) * (y - y0) / (y1 - y0)); } return 33; };
for (let y = 2; y <= 49; y++) rect(cx(y) - 1, y, cx(y) + 1, y, 'w');
rect(34, 16, 34, 20, 'w');   // 主橋處溪面放寬（橋面 x31–34，沿用原渡口位置）
for (let y = 31; y <= 38; y++) for (let x = 32; x <= 41; x++) if (((x - 36.6) / 3.4) ** 2 + ((y - 34.8) / 2.5) ** 2 <= 1) set(x, y, 'w');

const road = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, g[y][x] === 'w' || g[y][x] === 'b' ? 'b' : 'p'); };
const court = (x0, y0, x1, y1, cut) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y); if (dx + dy >= cut) set(x, y, 's'); } };
// 幹道
road(6, 17, 48, 19);              // 主街：西側法陣 → 村口
road(39, 0, 41, 16);              // 村口北行：通往青雲山麓的北口
road(10, 12, 54, 13);             // 北巷：村長家 → 靜修堂
road(13, 12, 14, 45);             // 西路
road(47, 12, 48, 45);             // 東路
road(13, 28, 54, 29);             // 中巷：鐵匠鋪、委託公所
road(9, 44, 54, 45);              // 南巷：靈獸苑、藏閣、驛站、集珍齋
road(19, 11, 21, 14);             // 古樹參道
road(23, 20, 24, 34);             // 廣場南行
[[22, 35], [21, 36], [20, 37], [19, 38]].forEach(([x, y]) => road(x, y, x + 1, y)); // 竹林小徑
road(18, 39, 19, 44);
// 門前與地標
road(10, 11, 12, 11); road(11, 10, 11, 10);       // 村長家
road(25, 11, 27, 11); road(26, 10, 26, 10);       // 百草藥鋪
road(52, 11, 54, 11); road(52, 14, 54, 15);       // 靜修堂／修行見聞區
road(8, 24, 14, 25); road(10, 23, 10, 23); road(10, 26, 11, 27);   // 客舍、出生點、生活工藝區
road(12, 29, 12, 31);                             // 演武場東側
road(38, 27, 40, 27);                             // 鐵匠鋪
road(52, 27, 54, 27); road(53, 26, 53, 26);       // 委託公所
road(52, 42, 54, 43); road(53, 41, 53, 41);       // 集珍齋
road(9, 43, 11, 43); road(9, 46, 11, 47);         // 靈獸苑／靈獸行旅區
road(24, 43, 26, 43); road(39, 43, 41, 43);       // 藏閣、驛站
// 海岸（對照世界地圖：青禾村在西南海濱，南與西南臨海）：溪水南流入海，竹林小徑盡頭一座棧橋。
for (let x = 0; x < W; x++) for (let y = (x >= 7 && x <= 13 ? 49 : 48 - Math.round(Math.sin(x / 4.5) * .8 + .3)); y < H; y++) rim(x, y);
for (let y = 30; y < H; y++) for (let x = 0; x < (y < 38 ? 2 : y < 44 ? 3 : 4) + (y % 5 === 0 ? 1 : 0); x++) if (!(x >= 3 && y >= 44 && y <= 47 && false)) rim(x, y);
road(18, 46, 19, 50);
// 石板：古樹石壇、八角廣場、演武場
court(16, 5, 23, 10, 1); court(19, 15, 29, 21, 2); court(4, 28, 11, 33, 1);

// 景物
const scenery = [], footprints = [[8, 20, 12, 22], [37, 24, 41, 26], [24, 7, 28, 9], [51, 8, 55, 10], [51, 23, 55, 25], [51, 38, 55, 40], [8, 40, 12, 42], [23, 40, 27, 42], [38, 40, 42, 42], [10, 8, 12, 9]];
const points = [[28, 16], [30, 23], [17, 25], [28, 19], [10, 18], [18, 16], [22, 23], [22, 20], [25, 20], [30, 35], [39, 11], [12, 25],
    [7, 19], [15, 19], [21, 13], [28, 15], [18, 28], [26, 27], [36, 27], [39, 14], [29, 23], [6, 25], [14, 21], [8, 25], [18, 27], [21, 14], [3, 16], [17, 21], [37, 16], [29, 26], [15, 32], [6, 28]];
const tile = (x, y) => g[y]?.[x] ?? 'W';
const near = (x, y, r, test) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (test(tile(xx, yy), xx, yy)) return true; return false; };
const paved = t => 'psb'.includes(t);
function free(x, y, kind) {
    if (!inside(x, y) || tile(x, y) !== 'g') return false;
    if (footprints.some(([x0, y0, x1, y1]) => x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 3)) return false;
    if (x >= 5 && x <= 9 && y >= 14 && y <= 19) return false;                          // 法陣
    if (points.some(([px, py]) => Math.abs(px - x) <= 2 && Math.abs(py - y) <= 2)) return false;
    if (near(x, y, 2, t => t === 'b')) return false;
    if (kind === 'rock') return !near(x, y, 1, paved);
    if (near(x, y, 1, t => t === 'w') || near(x, y, 1, paved)) return false;
    for (let yy = y - 2; yy <= y; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (paved(tile(xx, yy))) return false;   // 樹冠不蓋路
    return true;
}
const spaced = (x, y, d) => scenery.every(s => Math.hypot(s[0] - x, s[1] - y) >= d);
const add = (x, y, sprite, size, solid = 1) => { if (solid && g[y][x] === 's') g[y][x] = 'g'; scenery.push([x, y, sprite, Math.round(size * 100) / 100, solid]); };
// 定點
add(20, 7, 0, 6);                                             // 鎮界古樹
[[18, 11], [22, 11], [17, 15], [17, 21], [30, 15], [30, 21], [41, 16], [41, 20], [5, 28], [10, 28]].forEach(([x, y]) => add(x, y, 6, 1.7));  // 石龕燈
add(42, 35, 8, 3.6);                                          // 池畔涼亭
add(29, 32, 3, 3.3);                                          // 紫藤
// 竹林
const grove = (x0, y0, x1, y1, chance) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
    if (rnd() < chance && free(x, y) && spaced(x, y, 1.7)) add(x, y, 1, 2.6 + rnd() * .6); };
grove(3, 3, 9, 6, .6); grove(13, 3, 15, 8, .5); grove(3, 20, 6, 23, .55); grove(15, 31, 22, 42, .5); grove(25, 36, 30, 39, .35);
grove(24, 3, 30, 5, .45); grove(56, 3, 61, 7, .5); grove(3, 36, 7, 41, .45);
// 外圍林帶
for (let y = 2; y <= 49; y++) for (let x = 2; x <= 61; x++) {
    const d = Math.min(x - 2, 61 - x, y - 2, 49 - y);
    if (d <= 4 && rnd() < [.55, .45, .3, .16, .08][d] && free(x, y) && spaced(x, y, 2.1)) add(x, y, rnd() < .18 ? 1 : 0, 2.9 + rnd() * .7);
}
// 村內零星喬木與溪石
for (let y = 6; y <= 46; y++) for (let x = 6; x <= 58; x++) if (rnd() < .035 && free(x, y) && spaced(x, y, 4.2)) add(x, y, 0, 3 + rnd() * .5);
for (let y = 3; y <= 48; y++) for (let x = 3; x <= 60; x++)
    if (near(x, y, 1, t => t === 'w') && rnd() < .14 && free(x, y, 'rock') && spaced(x, y, 2.2)) add(x, y, 4, 1.3 + rnd() * .7);
[[45, 33], [44, 37], [27, 24], [50, 20], [43, 22]].forEach(([x, y]) => { if (free(x, y, 'rock') && spaced(x, y, 2)) add(x, y, 4, 1.6 + rnd() * .5); });

// 寫回 tmj
const terrain = doc.layers.find(l => l.type === 'tilelayer'), layer = doc.layers.find(l => (l.properties || []).some(p => p.value === 'scenery'));
const first = doc.tilesets.find(t => t.source.endsWith('terrain.tsj')).firstgid, propFirst = doc.tilesets.find(t => t.source.endsWith('props.tsj')).firstgid;
terrain.data = g.flatMap(row => row.map(c => first + L.TERRAIN.findIndex(t => t[0] === c)));
let id = doc.nextobjectid;
layer.objects = scenery.sort(L.order).map(([x, y, sprite, size, solid]) => ({id: id++, name: '', type: L.PROP_NAMES[sprite], rotation: 0, visible: true,
    ...L.toObject({x, y, sprite, size}), gid: propFirst + sprite, properties: [{name: 'size', type: 'float', value: size}, {name: 'solid', type: 'bool', value: !!solid}]}));
doc.nextobjectid = id;
fs.writeFileSync(file, JSON.stringify(doc));
console.log('scenery', scenery.length);
