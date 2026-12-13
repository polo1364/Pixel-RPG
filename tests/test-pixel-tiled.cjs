'use strict';
// Tiled 往返：匯出格式無損、覆寫後與原生成一致、手編地形與景物確實生效。
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const L = require('../tools/tiled-lib.cjs');
const shipped = globalThis.PixelWorldAuthored;
let checks = 0;
const check = (ok, message) => { assert.ok(ok, message); checks++; };
try {
    check(L.editable.length === 18, 'eighteen outdoor maps are editable');
    for (const entry of L.editable) {
        globalThis.PixelWorldAuthored = {version: 1, maps: {}};
        const plain = JSON.stringify(L.D.makeMap(entry, L.catalog)), view = L.layout(L.generated(entry));
        // Geometry survives the editor's bottom-left tile objects.
        for (const item of view.scenery) {
            const [x, y, sprite, size, solid] = item;
            const back = L.fromObject({...L.toObject({x, y, sprite, size}), properties: [{name: 'size', value: size}, {name: 'solid', value: !!solid}]});
            check(JSON.stringify(back) === JSON.stringify(item), `${entry.id}: scenery ${x},${y} round-trips`);
        }
        globalThis.PixelWorldAuthored = {version: 1, maps: {[entry.id]: view}};
        const again = L.D.makeMap(entry, L.catalog);
        check(JSON.stringify(again.tiles) === JSON.stringify(JSON.parse(plain).tiles), `${entry.id}: unchanged layout keeps every tile`);
        check(JSON.stringify(again.portals) === JSON.stringify(JSON.parse(plain).portals), `${entry.id}: portals untouched`);
        const key = p => [p.x, p.y, p.sprite ?? '', p.decoration ?? '', p.size, p.solid].join('|');
        check(JSON.stringify(again.props.map(key).sort()) === JSON.stringify(JSON.parse(plain).props.map(key).sort()), `${entry.id}: same props`);
        const file = path.join(L.OUT, L.fileOf(entry.id));
        check(fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')).properties.some(p => p.value === entry.id), `${entry.id}: exported document`);
    }
    // An edit: pave a grass cell, move one solid tree. Collision must follow the tree.
    const entry = L.catalog.get('village'), view = L.layout(L.generated(entry));
    const tree = view.scenery.find(s => s[4] && view.rows[s[1]][s[0]] === 'g');
    const free = (() => { for (let y = 4; y < view.rows.length - 4; y++) for (let x = 4; x < view.rows[y].length - 4; x++)
        if (view.rows[y][x] === 'g' && view.rows[y][x + 1] === 'g' && !view.scenery.some(s => Math.abs(s[0] - x) < 3 && Math.abs(s[1] - y) < 3)) return {x, y}; })();
    const old = {x: tree[0], y: tree[1]};
    const rows = view.rows.slice(); rows[free.y] = rows[free.y].slice(0, free.x + 1) + 's' + rows[free.y].slice(free.x + 2);
    tree[0] = free.x; tree[1] = free.y;
    globalThis.PixelWorldAuthored = {version: 1, maps: {village: {rows, scenery: view.scenery}}};
    const edited = L.D.makeMap(entry, L.catalog);
    check(edited.tiles[free.y][free.x + 1] === 'stone', 'painted terrain reaches the game map');
    check(edited.tiles[free.y][free.x] === 'solid' && edited.tiles[old.y][old.x] !== 'solid', 'collision follows a moved tree');
    check(JSON.stringify(L.D.makeMap(entry, L.catalog, {generated: true}).tiles) !== JSON.stringify(edited.tiles), 'generated option bypasses the edit');
    globalThis.PixelWorldAuthored = {version: 1, maps: {village: {rows: rows.slice(1), scenery: []}}};
    check(L.D.makeMap(entry, L.catalog).tiles.length === rows.length, 'mismatched size is ignored, not applied');
} finally { globalThis.PixelWorldAuthored = shipped; }
console.log(`PASS pixel tiled ${checks}`);
