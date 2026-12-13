'use strict';
// Shared by tiled-export.cjs / tiled-import.cjs: the editable form of an outdoor map and its Tiled geometry.
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'maps', 'tiled');
const T = 32, TERRAIN_GID = 1, PROP_GID = 101, TILED_VERSION = '1.12.2';
const D = require('../js/pixel-world-data.js');
const frames = require('../js/pixel-prop-frames.js').outdoor;
const {sources} = require('../tests/pixel-world-fixtures');

// code, game tile, editor colour, editor label. The order is the tileset order.
const TERRAIN = [
    ['g', 'grass', '#7f9562', '草地'], ['p', 'path', '#cdb48a', '道路'], ['s', 'stone', '#a9a59c', '石板廣場'],
    ['w', 'water', '#5b8fb0', '水（不可走）'], ['b', 'bridge', '#8c6239', '橋（須接在水上）'],
    ['W', 'wall', '#4b4652', '山壁／邊界（不可走）'], ['x', 'solid', '#b0483c', '隱形阻擋（不可走）'],
];
const codeOf = Object.fromEntries(TERRAIN.map(([code, tile]) => [tile, code]));
const PROP_NAMES = ['樹', '竹叢', '楓樹', '紫藤', '岩石', '靈晶', '石龕燈', '洞口', '涼亭', '屋舍', '牌樓', '殘拱', '寶塔', '法陣', '人物', '龍像'];

const catalog = D.createCatalog(sources);
const editable = catalog.entries.filter(e => ['village', 'town', 'region'].includes(e.kind));
const fileOf = id => id.replace(/\//g, '__') + '.tmj';
const isScenery = p => !p.entrance && !p.buildingArt;
const order = (a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2] || a[3] - b[3];

// The generator's own result, before gatekeepers and ambient dressing.
function generated(entry) { return D.makeMap(entry, catalog, {generated: true, undecorated: true}); }

// What the editor owns: terrain rows and loose scenery. A solid prop's own cell is shown as grass;
// the game stamps the blocker back from the prop, so moving a tree moves its collision with it.
function layout(map) {
    const blockers = new Set(map.props.filter(p => isScenery(p) && p.solid).map(p => `${p.x},${p.y}`));
    const rows = map.tiles.map((row, y) => row.map((tile, x) => {
        if (tile === 'solid' && blockers.has(`${x},${y}`)) return 'g';
        if (!codeOf[tile]) throw new Error(`${map.id}: 不支援的地形 ${tile}`);
        return codeOf[tile];
    }).join(''));
    const scenery = map.props.filter(isScenery).map(p => [p.x, p.y, p.sprite, p.size, p.solid ? 1 : 0]).sort(order);
    return {rows, scenery};
}

// Same placement as PixelWorldRenderer.sprite(): feet at (x+.5, y+.85), scaled by the frame's body.
function scaleOf(frame, size) { return size * T / Math.max(frame.originalCell, frame.bodyWidth + frame.padding * 2); }
function toObject(p) {
    const frame = frames.frames[p.sprite], ratio = scaleOf(frame, p.size);
    const width = frame.width * ratio, height = frame.height * ratio;
    return {gid: PROP_GID + p.sprite, width, height,
        x: (p.x + .5) * T - frame.pivotX * ratio, y: (p.y + .85) * T - frame.pivotY * ratio + height};
}
function fromObject(o) {
    const sprite = (o.gid & 0x1fffffff) - PROP_GID, frame = frames.frames[sprite];
    if (!frame) throw new Error(`景物使用了不屬於「景物」圖塊集的圖塊（gid ${o.gid}）`);
    const ratio = o.width / frame.width;
    const measured = ratio * Math.max(frame.originalCell, frame.bodyWidth + frame.padding * 2) / T;
    const props = Object.fromEntries((o.properties || []).map(p => [p.name, p.value]));
    // Keep the exact stored size unless the object was resized in the editor.
    const size = Number.isFinite(props.size) && Math.abs(props.size - measured) < .01 ? props.size : Math.round(measured * 100) / 100;
    const x = Math.round((o.x + frame.pivotX * ratio) / T - .5), y = Math.round((o.y - o.height + frame.pivotY * ratio) / T - .85);
    return [x, y, sprite, size, props.solid === false ? 0 : props.solid === true ? 1 : ([0, 1, 2, 3, 4, 5].includes(sprite) ? 1 : 0)];
}

function reachable(map) {
    const queue = [map.spawn], seen = new Set([`${map.spawn.x},${map.spawn.y}`]);
    for (let i = 0; i < queue.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = queue[i].x + dx, y = queue[i].y + dy, key = `${x},${y}`;
        if (seen.has(key) || !D.canStand(map, (x + .5) * D.TILE, (y + .5) * D.TILE)) continue;
        seen.add(key); queue.push({x, y});
    }
    return seen;
}

module.exports = {ROOT, OUT, T, TERRAIN_GID, PROP_GID, TILED_VERSION, TERRAIN, PROP_NAMES, D, frames, catalog, editable,
    fileOf, isScenery, order, generated, layout, toObject, fromObject, reachable};
