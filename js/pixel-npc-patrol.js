// Outdoor residents stroll between a few fixed spots around where they stand.
// Positions stay in tile units on the same NPC objects everything else reads, so talking, inspecting,
// collisions and quest markers follow the walker without knowing about patrols.
(function (root) {
    'use strict';
    const SPEED = 26, STOP_NEAR_PLAYER = 84, TILE = 32;
    const states = new WeakMap(), planned = new WeakMap();
    function hash(text) {
        let h = 2166136261;
        for (let i = 0; i < text.length; i++) {h ^= text.charCodeAt(i); h = Math.imul(h, 16777619);}
        return h >>> 0;
    }
    const centre = p => ({x: (p.x + .5) * TILE, y: (p.y + .5) * TILE});
    // A leg is usable when a body wider than the player can stand on every part of it.
    function clearLeg(D, map, from, to) {
        const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 6);
        for (let i = 0; i <= steps; i++) {
            if (!D.canStand(map, from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps, 11)) return false;
        }
        return true;
    }
    // Fixed stops per resident: home plus up to two spots reached by one straight leg from home.
    function plan(D, map, npcs) {
        const taken = npcs.map(n => centre(n));
        const keepClear = [...map.portals.map(p => ({...centre(p), r: 3.2 * TILE})), ...(map.stations || []).map(p => ({...centre(p), r: 2 * TILE}))];
        for (const npc of npcs) {
            const home = centre(npc), seed = hash(String(npc.id)), stops = [];
            const offsets = [[2, 0], [0, 2], [-2, 0], [0, -2], [3, 0], [0, 3], [-3, 0], [0, -3], [1, 0], [0, 1], [-1, 0], [0, -1]];
            for (let i = 0; i < offsets.length && stops.length < 2; i++) {
                const [dx, dy] = offsets[(i + seed) % offsets.length], spot = {x: home.x + dx * TILE, y: home.y + dy * TILE};
                if (stops.some(s => Math.sign(s.x - home.x) === Math.sign(dx) && Math.sign(s.y - home.y) === Math.sign(dy))) continue;
                if (!clearLeg(D, map, home, spot)) continue;
                if (keepClear.some(k => Math.hypot(k.x - spot.x, k.y - spot.y) < k.r)) continue;
                if (taken.some(t => t !== taken[npcs.indexOf(npc)] && Math.hypot(t.x - spot.x, t.y - spot.y) < 1.6 * TILE)) continue;
                stops.push(spot); taken.push(spot);
            }
            // Home, stop A, home, stop B: every leg is one of the checked straight lines.
            const route = stops.flatMap(s => [s, home]);
            states.set(npc, {home, route, leg: 0, wait: 1.5 + seed % 5, seed, x: home.x, y: home.y, facing: 'down', moving: false, time: 0});
        }
    }
    let enabled = true;
    function update(D, map, npcs, player, seconds, frozen) {
        if (!map || !npcs.length || map.entry?.kind === 'interior') return;
        if (!enabled) {
            // Switched off: everyone is back at their post, exactly as before patrols existed.
            for (const npc of npcs) {
                const s = states.get(npc);
                if (s) {s.x = s.home.x; s.y = s.home.y; s.moving = false; s.leg = 0; npc.x = s.x / TILE - .5; npc.y = s.y / TILE - .5;}
            }
            return;
        }
        if (planned.get(npcs) !== map.id) {plan(D, map, npcs); planned.set(npcs, map.id);}
        const delta = Math.min(.1, Math.max(0, seconds || 0));
        for (const npc of npcs) {
            const s = states.get(npc);
            if (!s || !s.route.length) continue;
            s.moving = false;
            // Stand still for anyone close enough to talk, and while a menu or dialogue is open.
            if (frozen || Math.hypot(player.x - s.x, player.y - s.y) < STOP_NEAR_PLAYER) {
                // Turn to whoever walked up, the way a person would.
                const dx = player.x - s.x, dy = player.y - s.y;
                if (!frozen) s.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
                s.time = 0; continue;
            }
            if (s.wait > 0) {s.wait -= delta; s.time = 0; continue;}
            const target = s.route[s.leg], dx = target.x - s.x, dy = target.y - s.y, left = Math.hypot(dx, dy), step = SPEED * delta;
            if (left <= step) {
                s.x = target.x; s.y = target.y; s.leg = (s.leg + 1) % s.route.length;
                s.seed = (Math.imul(s.seed, 1103515245) + 12345) >>> 0;
                s.wait = 2.5 + s.seed % 6000 / 1000; s.time = 0;
            } else {
                const nx = s.x + dx / left * step, ny = s.y + dy / left * step;
                // Give way rather than push: another resident or the player ahead means wait a moment.
                const crowded = Math.hypot(player.x - nx, player.y - ny) < STOP_NEAR_PLAYER
                    || npcs.some(o => o !== npc && Math.hypot((o.x + .5) * TILE - nx, (o.y + .5) * TILE - ny) < 30);
                if (crowded) {s.wait = 1; s.time = 0;}
                else {
                    s.x = nx; s.y = ny; s.moving = true; s.time += delta;
                    s.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
                }
            }
            npc.x = s.x / TILE - .5; npc.y = s.y / TILE - .5;
        }
    }
    // What the renderer needs to animate a resident: null while standing at ease.
    function pose(npc) {
        if (npc.pose) return npc.pose;
        const s = states.get(npc);
        return s ? {moving: s.moving, facing: s.facing, time: s.time} : null;
    }
    // Only residents standing at their post block the way. Someone out on a stroll stops when the player
    // comes close, and must not seal a narrow path by doing so, so the player may brush past them.
    function blocking(npcs) {
        return npcs.filter(npc => {
            const s = states.get(npc);
            return !s || Math.hypot(s.x - s.home.x, s.y - s.home.y) < 6;
        });
    }
    function setEnabled(value) {enabled = !!value;}
    root.PixelNpcPatrol = {update, pose, blocking, setEnabled};
})(window);
