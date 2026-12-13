'use strict';
// 遊戲 → Tiled：把 18 張室外地圖（村、城、十境）匯出為 maps/tiled/*.tmj。
// 用法：node tools/tiled-export.cjs [--force] [地圖ID ...]
//   已存在的 .tmj 視為可能含手編內容，預設不覆寫；--force 會以目前遊戲內的版面重寫。
const fs = require('node:fs'), path = require('node:path');
const sharp = require('sharp');
const L = require('./tiled-lib.cjs');
const {T, OUT, TERRAIN, PROP_GID, TERRAIN_GID, TILED_VERSION} = L;
const args = process.argv.slice(2), force = args.includes('--force'), wanted = args.filter(a => !a.startsWith('--'));
const prop = (name, type, value) => ({name, type, value});

async function tilesets() {
    fs.mkdirSync(path.join(OUT, 'props'), {recursive: true});
    const pixels = Buffer.alloc(TERRAIN.length * T * T * 4);
    TERRAIN.forEach(([, , colour], index) => {
        const rgb = [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16));
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            const edge = x === 0 || y === 0, at = (y * TERRAIN.length * T + index * T + x) * 4;
            for (let c = 0; c < 3; c++) pixels[at + c] = Math.round(rgb[c] * (edge ? .82 : 1));
            pixels[at + 3] = 255;
        }
    });
    await sharp(pixels, {raw: {width: TERRAIN.length * T, height: T, channels: 4}}).png().toFile(path.join(OUT, 'terrain.png'));
    const base = {type: 'tileset', version: '1.10', tiledversion: TILED_VERSION, margin: 0, spacing: 0};
    fs.writeFileSync(path.join(OUT, 'terrain.tsj'), JSON.stringify({...base, name: '地形', image: 'terrain.png',
        imagewidth: TERRAIN.length * T, imageheight: T, tilewidth: T, tileheight: T, tilecount: TERRAIN.length, columns: TERRAIN.length,
        tiles: TERRAIN.map(([, tile, , label], id) => ({id, type: tile, properties: [prop('說明', 'string', label)]}))}, null, 1));
    const atlas = path.join(L.ROOT, L.frames.file), tiles = [];
    for (const frame of L.frames.frames) {
        const image = `props/${String(frame.index).padStart(2, '0')}.png`;
        await sharp(atlas).extract({left: frame.x, top: frame.y, width: frame.width, height: frame.height}).toFile(path.join(OUT, image));
        tiles.push({id: frame.index, type: L.PROP_NAMES[frame.index], image, imagewidth: frame.width, imageheight: frame.height});
    }
    fs.writeFileSync(path.join(OUT, 'props.tsj'), JSON.stringify({...base, name: '景物', columns: 0, objectalignment: 'bottomleft',
        grid: {orientation: 'orthogonal', width: 1, height: 1}, tilecount: tiles.length,
        tilewidth: Math.max(...tiles.map(t => t.imagewidth)), tileheight: Math.max(...tiles.map(t => t.imageheight)), tiles}, null, 1));
    const project = path.join(OUT, 'pixel-rpg.tiled-project');
    if (!fs.existsSync(project)) fs.writeFileSync(project, JSON.stringify({automappingRulesFile: '', commands: [], compatibilityVersion: 1100,
        extensionsPath: 'extensions', folders: ['.'], properties: [], propertyTypes: []}, null, 1));
}

function document(entry) {
    // What the game currently shows, so an already imported edit survives --force.
    const map = L.D.makeMap(entry, L.catalog, {undecorated: true}), view = L.layout(map);
    let nextId = 1;
    const object = fields => ({id: nextId++, name: '', type: '', rotation: 0, visible: true, ...fields});
    const scenery = view.scenery.map(([x, y, sprite, size, solid]) => object({...L.toObject({x, y, sprite, size}), type: L.PROP_NAMES[sprite],
        properties: [prop('size', 'float', size), prop('solid', 'bool', !!solid)]}));
    const cell = (p, extra) => object({x: p.x * T, y: p.y * T, width: T, height: T, ...extra});
    const fixed = [
        cell(map.spawn, {name: '出生點', type: 'spawn'}),
        ...map.portals.map(p => cell(p, {name: p.label, type: p.road ? 'road' : p.door ? 'door' : 'portal'})),
        ...map.landmarks.map(p => object({x: (p.x + .5) * T, y: (p.y + .5) * T, width: 0, height: 0, point: true, name: p.name, type: 'landmark'})),
        ...map.props.filter(p => !L.isScenery(p)).map(p => p.footprint
            ? object({x: p.footprint.x * T, y: p.footprint.y * T, width: p.footprint.width * T, height: p.footprint.height * T, name: p.name, type: 'building'})
            : object({...L.toObject(p), type: 'entrance'})),
    ];
    const layer = fields => ({x: 0, y: 0, opacity: 1, visible: true, ...fields});
    return {type: 'map', version: '1.10', tiledversion: TILED_VERSION, orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
        compressionlevel: -1, width: map.width, height: map.height, tilewidth: T, tileheight: T, nextlayerid: 4, nextobjectid: nextId,
        properties: [prop('mapId', 'string', entry.id), prop('mapName', 'string', entry.name)],
        tilesets: [{firstgid: TERRAIN_GID, source: 'terrain.tsj'}, {firstgid: PROP_GID, source: 'props.tsj'}],
        layers: [
            layer({id: 1, name: '地形', type: 'tilelayer', width: map.width, height: map.height, properties: [prop('role', 'string', 'terrain')],
                data: view.rows.flatMap(row => [...row].map(code => TERRAIN_GID + TERRAIN.findIndex(t => t[0] === code)))}),
            layer({id: 2, name: '景物（可增刪搬移）', type: 'objectgroup', draworder: 'topdown', objects: scenery, properties: [prop('role', 'string', 'scenery')]}),
            layer({id: 3, name: '固定參考（出入口／建築／地標，勿改）', type: 'objectgroup', draworder: 'topdown', objects: fixed, locked: true,
                opacity: .85, properties: [prop('role', 'string', 'reference')]}),
        ]};
}

(async () => {
    await tilesets();
    let written = 0, kept = 0;
    for (const entry of L.editable) {
        if (wanted.length && !wanted.includes(entry.id)) continue;
        const file = path.join(OUT, L.fileOf(entry.id));
        if (fs.existsSync(file) && !force) { kept++; continue; }
        fs.writeFileSync(file, JSON.stringify(document(entry)));
        written++;
    }
    console.log(`Tiled 匯出：寫入 ${written} 張，保留既有 ${kept} 張 → ${path.relative(L.ROOT, OUT)}`);
})().catch(error => { console.error(error); process.exit(1); });
