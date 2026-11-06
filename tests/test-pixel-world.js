'use strict';
const assert = require('node:assert/strict');
const D = require('../js/pixel-world-data.js');
const {sources, regionUnlockLevel} = require('./pixel-world-fixtures');
const catalog = D.createCatalog(sources);
let checks = 0;
function check(condition, message) {assert.ok(condition, message); checks++;}
const now = new Date(2026, 8, 27, 12).getTime();
const context = {now, regionUnlockLevel, cycleName: '甲子', localDateKey: () => '2026-09-27'};
const player = {name: '隔離測試', class: '劍仙真君', level: 999, ap: 1000};
const state = {player, iteration: {count: 0}, dungeons: {records: {}}, timeCycleDungeons: {records: {}},
    endlessMode: {unlocked: true, checkpoint: 30, dailyEntered: false}};
const before = JSON.stringify(state);
check(catalog.entries.filter(e => e.kind === 'region').length === 10, 'all ten regions');
check(catalog.entries.filter(e => e.kind === 'element').length === 75, 'all 75 floors');
check(catalog.entries.filter(e => e.kind === 'dungeon').length === 25, 'five dungeons x five difficulties');
check(catalog.entries.filter(e => e.kind === 'time').length === 5, 'all five time dungeons');
check(catalog.entries.length === new Set(catalog.entries.map(e => e.id)).size, 'unique map identities, including repeated constellation IDs');
check(catalog.get('endless/9007199254740992') === null, 'invalid infinite floor rejected');
check(catalog.get('endless/-1') === null && catalog.get('missing') === null, 'unknown map rejected');

function reachable(map) {
    const key = p => `${p.x},${p.y}`;
    const queue = [map.spawn], visited = new Set([key(map.spawn)]);
    for (let i = 0; i < queue.length; i++) {
        const p = queue[i];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = {x: p.x + dx, y: p.y + dy};
            if (visited.has(key(n)) || !D.canStand(map, (n.x + .5) * D.TILE, (n.y + .5) * D.TILE)) continue;
            visited.add(key(n)); queue.push(n);
        }
    }
    return visited;
}
const signatures = new Set();
for (const entry of [...catalog.entries, catalog.get('endless/30'), catalog.get('endless/9999')]) {
    const map = D.makeMap(entry, catalog), visited = reachable(map);
    for (const point of [map.spawn, ...map.portals, ...map.landmarks]) {
        check(D.canStand(map, (point.x + .5) * D.TILE, (point.y + .5) * D.TILE), `${entry.id}: stand at ${point.name || point.id || 'spawn'}`);
        check(visited.has(`${point.x},${point.y}`), `${entry.id}: reach ${point.name || point.id || 'spawn'} at ${point.x},${point.y}`);
    }
    for (const portal of map.portals) {
        if (portal.target) check(Boolean(catalog.get(portal.target)), `${entry.id}: valid portal target ${portal.target}`);
        const spawnDistance = Math.hypot(map.spawn.x - portal.x, map.spawn.y - portal.y);
        check(spawnDistance > 1.8, `${entry.id}: spawn clear of portal`);
    }
    const p = {x: (map.spawn.x + .5) * D.TILE, y: (map.spawn.y + .5) * D.TILE};
    const moved = D.move(map, p, 'up', 1000);
    check(Math.hypot(moved.x - p.x, moved.y - p.y) <= 12.51, `${entry.id}: long frame capped`);
    check(D.canStand(map, moved.x, moved.y), `${entry.id}: movement remains safe`);
    check(!D.canStand(map, -5, -5), `${entry.id}: boundary collision`);
    for (const dir of ['up', 'down', 'left', 'right']) {
        let next = p;
        for (let i = 0; i < 160; i++) next = D.move(map, next, dir, 0.1);
        check(D.canStand(map, next.x, next.y), `${entry.id}: no tunnelling ${dir}`);
    }
    const c = D.camera(map, {x: 0, y: 0}, 800, 450);
    check(c.x === 0 && c.y === 0, `${entry.id}: camera lower bounds`);
    const end = D.camera(map, {x: 100000, y: 100000}, 800, 450);
    check(end.x === map.width * D.TILE - 800 && end.y === map.height * D.TILE - 450, `${entry.id}: camera upper bounds`);
    check(JSON.stringify(map) === JSON.stringify(D.makeMap(entry, catalog)), `${entry.id}: reproducible layout`);
    if (entry.kind === 'region') signatures.add(JSON.stringify(map.tiles));
    D.checkAccess(entry, state, context);
}
check(signatures.size === 10, 'ten distinct region layouts');
check(D.makeMap(catalog.get('town'), catalog).landmarks.filter(p => p.name.includes('故事預留')).length === 9, 'nine class story locations');
check(JSON.stringify(state) === before, 'catalog, layouts and access checks never mutate player state');
check(!D.checkAccess(catalog.get('town'), {player: {}}, context).allowed, 'no character');
check(D.checkAccess(catalog.get('town'), state, context).allowed, 'town accessible');
for (let i = 1; i < 10; i++) {
    const e = catalog.get(sources.regions[i].id), required = regionUnlockLevel(i, 2);
    check(!D.checkAccess(e, {...state, player: {...player, level: required - 1}, iteration: {count: 2}}, context).allowed, `${e.id}: below threshold`);
    check(D.checkAccess(e, {...state, player: {...player, level: required}, iteration: {count: 2}}, context).allowed, `${e.id}: exact threshold`);
}
for (const e of catalog.entries.filter(e => e.rule)) {
    const ctx = {...context, cycleName: e.rule.cycleName || '甲子'};
    check(D.checkAccess(e, state, ctx).allowed, `${e.id}: eligible`);
    check(!D.checkAccess(e, {...state, player: {...player, ap: 0}}, ctx).allowed, `${e.id}: insufficient AP`);
    if (e.rule.level) check(!D.checkAccess(e, {...state, player: {...player, level: e.rule.level - 1}}, ctx).allowed, `${e.id}: insufficient level`);
    if (e.kind === 'dungeon' || e.kind === 'time') {
        const field = e.kind === 'time' ? 'timeCycleDungeons' : 'dungeons';
        const id = e.kind === 'time' ? e.sourceId : `${e.sourceId}_${e.difficulty}`;
        const exhausted = {...state, [field]: {records: {[id]: {dailyCount: e.rule.dailyLimit, lastReset: now}}}};
        const copy = JSON.stringify(exhausted);
        check(!D.checkAccess(e, exhausted, ctx).allowed, `${e.id}: daily exhausted`);
        check(D.checkAccess(e, exhausted, {...ctx, now: now + 86400000}).allowed, `${e.id}: new local day`);
        check(JSON.stringify(exhausted) === copy, `${e.id}: midnight check is read only`);
    }
    if (e.kind === 'time') check(!D.checkAccess(e, state, {...ctx, cycleName: '不符'}).allowed, `${e.id}: wrong time`);
}
check(D.checkAccess(catalog.get('endless/30'), state, context).allowed, 'existing checkpoint permitted');
check(!D.checkAccess(catalog.get('endless/1'), {...state, player: {...player, level: 29}, endlessMode: {unlocked: false}}, context).allowed, 'endless level threshold');
check(D.checkAccess(catalog.get('endless/1'), {...state, player: {...player, level: 30}, endlessMode: {unlocked: false}}, context).allowed, 'endless exact unlock level without mutating flag');
check(!D.checkAccess(catalog.get('endless/1'), {...state, player: {...player, ap: 9}}, context).allowed, 'endless AP requirement');
check(D.checkAccess(catalog.get('endless/1'), {...state, player: {...player, ap: 10}}, context).allowed, 'endless exact AP threshold');
check(!D.checkAccess(catalog.get('endless/2'), state, context).allowed, 'walking cannot unlock new floor');
check(!D.checkAccess(catalog.get('endless/1'), {...state, endlessMode: {dailyEntered: true, lastEntryDate: '2026-09-27'}}, context).allowed, 'daily endless entry blocked');
check(D.checkAccess(catalog.get('endless/1'), {...state, endlessMode: {dailyEntered: true, lastEntryDate: '2026-09-26'}}, context).allowed, 'old date endless entry permitted without reset mutation');
console.log(`PASS pixel world: ${catalog.entries.length} map/difficulty definitions + endless variants; ${checks} checks`);
