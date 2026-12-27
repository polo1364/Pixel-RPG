(function (root) {
    'use strict';

    // Local hours match the village lighting. Weather is a function of time alone, so
    // reopening the game or changing maps never rolls a new sky.
    function period(date) {
        const hour = date.getHours();
        if (hour < 5 || hour >= 20) return 'night';
        if (hour < 9) return 'dawn';
        return hour < 17 ? 'day' : 'dusk';
    }

    // Shares of each weather; the rest is clear. Then celestial timbre, exposure, low-pass Hz.
    const regions = {
        azure_foothills:     [{ rain: .22, storm: .09, fog: .2 }, false, 1, 0],
        blackstone_cavern:   [{ rain: .18, storm: .07, fog: .26 }, false, .55, 1800],
        scarlet_forest:      [{ rain: .2, storm: .08, gale: .27 }, false, .9, 0],
        nether_abyss:        [{ rain: .15, storm: .12, ghostfire: .27 }, true, .7, 2400],
        celestial_expanse:   [{ rain: .1, storm: .06, snow: .2, blizzard: .06, aurora: .1 }, true, .85, 0],
        tribulation_ruins:   [{ rain: .15, storm: .2, embers: .27 }, false, 1, 0],
        stellar_road:        [{ rain: .15, storm: .08, meteors: .26 }, true, .65, 3800],
        grand_void_court:    [{ rain: .18, storm: .08, petals: .27 }, true, .75, 6500],
        nine_heavens_domain: [{ rain: .13, storm: .16, snow: .1, blizzard: .21 }, true, 1, 0],
        chaos_sea:           [{ rain: .2, storm: .14, aurora: .27 }, true, .95, 0]
    };
    // Towns and villages only ever see mild skies: no thunder, no hard wind.
    const settlements = {
        town: { rain: .17, fog: .1, snow: .07 }, village: { rain: .18, fog: .13 },
        'village/ore_stream': { rain: .15, fog: .16 }, 'village/red_maple': { rain: .13, gale: .18 },
        'village/lantern_ferry': { rain: .13, fog: .2 }, 'village/listening_cloud': { rain: .1, snow: .2 },
        'village/star_ford': { rain: .1, snow: .1, fog: .08 }, 'village/returning_tide': { rain: .18, fog: .14 }
    };
    for (const id in settlements) regions[id] = [settlements[id], false, .5, 0];
    const gentle = id => Object.hasOwn(settlements, id);
    const NAMES = { clear: '晴', rain: '下雨', storm: '雷雨', snow: '下雪', blizzard: '暴風雪', fog: '濃霧', gale: '狂風落葉',
        embers: '劫灰火雨', meteors: '流星雨', petals: '花瓣雨', ghostfire: '冥火飄雨', aurora: '極光' };
    const MILD = { rain: '小雨', snow: '小雪', fog: '薄霧', gale: '風吹落葉' };
    const SPECIAL = ['snow', 'blizzard', 'fog', 'gale', 'embers', 'meteors', 'petals', 'ghostfire', 'aurora'];
    const MIN = 60000, BLOCK = 180 * MIN, TURN = 30000;

    const RAINBOW = new Set(['azure_foothills', ...Object.keys(settlements)]);
    function random(seed) {
        let a = seed >>> 0;
        return () => {
            a = a + 0x6d2b79f5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
    function pick(shares, names, roll) {
        const total = names.reduce((sum, n) => sum + shares[n], 0);
        let at = roll * total;
        for (const n of names) if ((at -= shares[n]) < 0) return n;
        return names.at(-1);
    }

    // Three-hour stretches, each region shifted, are cut into spells of 4.5 to 18 minutes.
    const blocks = new Map(), shift = id => hash(id) % BLOCK;
    function block(id, index) {
        const key = id + ':' + index;
        if (blocks.has(key)) return blocks.get(key);
        const next = random(hash('weather/' + key)), shares = { ...regions[id][0] }, specials = gentle(id) ? [] : SPECIAL.filter(n => shares[n]);
        shares.clear = 1 - Object.values(shares).reduce((a, b) => a + b, 0);
        const lengths = [];
        let sum = 0;
        while (sum < 180) { const n = 5 + next() * 13; lengths.push(n); sum += n; }
        if (sum - 180 > 180 * .1) sum -= lengths.pop();
        const scale = BLOCK / sum, spells = [];
        let start = index * BLOCK + shift(id), dry = 30, last = '';
        lengths.forEach((n, i) => {
            const length = n * scale, left = i === lengths.length - 1;
            const due = specials.length && (dry + length / MIN > 60 || left && dry + length / MIN > 30);
            const names = Object.keys(shares).filter(w => w === 'clear' || w !== last);
            const fresh = specials.filter(w => w !== last);
            // Every stretch opens clear, so the same rain never runs on from the stretch before.
            const weather = i ? pick(shares, due && fresh.length ? fresh : names, next()) : 'clear';
            spells.push({ weather, start, end: start + length });
            dry = specials.includes(weather) ? 0 : dry + length / MIN;
            start += length; last = weather;
        });
        spells.at(-1).end = (index + 1) * BLOCK + shift(id);
        if (blocks.size > 60) blocks.clear();
        blocks.set(key, spells);
        return spells;
    }
    // Every spell touching the window, oldest first.
    function spells(id, from, to) {
        const result = [];
        for (let i = Math.floor((from - shift(id)) / BLOCK); i <= Math.floor((to - shift(id)) / BLOCK); i++)
            for (const s of block(id, i)) if (s.end > from && s.start <= to) result.push(s);
        return result;
    }
    // During the last half minute the coming weather gathers: `next` grows by `mix` while the old one thins.
    function scene(id, date) {
        if (!Object.hasOwn(regions, id)) return { period: period(date), weather: 'clear', next: null, mix: 0, until: Infinity, force: 1, rainbow: 0 };
        const now = date.getTime(), [spell, after] = spells(id, now, now + 20 * MIN);
        const turning = after && after.weather !== spell.weather ? Math.max(0, 1 - (spell.end - now) / TURN) : 0;
        // A rainbow stands for a minute and a half after real rain, fading in and out, while the sun is up.
        let rainbow = 0;
        const age = (now - spell.start) / 1000, hour = date.getHours();
        if (RAINBOW.has(id) && spell.weather === 'clear' && age < 90 && hour >= 6 && hour < 18 && ['rain', 'storm'].includes(spells(id, spell.start - 1000, spell.start - 1)[0]?.weather))
            rainbow = Math.min(1, age / 8, (90 - age) / 20);
        return { period: period(date), weather: spell.weather, next: turning ? after.weather : null, mix: turning, until: spell.end, force: gentle(id) ? .5 : 1, rainbow };
    }
    // How much snow lies on the ground. It builds up while snowing and melts afterwards.
    const cover = (id, date) => pile(id, date, ['snow', 'blizzard']);
    // Petals, leaves and ash gather on the ground the same way.
    const LITTER = ['petals', 'gale', 'embers'];
    function litter(id, date) {
        const kind = Object.hasOwn(regions, id) && LITTER.find(n => regions[id][0][n]);
        return kind ? { kind, amount: pile(id, date, [kind]) } : { kind: null, amount: 0 };
    }
    function pile(id, date, kinds) {
        if (!Object.hasOwn(regions, id) || !kinds.some(n => regions[id][0][n])) return 0;
        const now = date.getTime(), from = now - 40 * MIN;
        let depth = 0;
        for (const s of spells(id, from, now)) {
            const seconds = (Math.min(s.end, now) - Math.max(s.start, from)) / 1000;
            const rate = kinds.includes(s.weather) ? 1 / (s.weather === 'blizzard' ? 80 : 150) : s.weather === 'clear' ? -1 / 240 : -1 / 100;
            depth = Math.max(0, Math.min(1, depth + rate * seconds));
        }
        return gentle(id) ? depth * .6 : depth;
    }
    const special = weather => SPECIAL.includes(weather);
    const name = (weather, id) => id && gentle(id) && MILD[weather] || NAMES[weather] || '';
    function label(id, date) {
        if (!Object.hasOwn(regions, id)) return '';
        const s = scene(id, date);
        return s.next && s.next !== 'clear' ? name(s.next, id) + '將至' : s.next ? '天色漸開' : s.rainbow ? '雨後彩虹' : name(s.weather, id);
    }

    function layers(id, time, weather) {
        const [, celestial, exposure, cutoff] = regions[id];
        if (gentle(id)) return weather === 'clear' ? [] : [{ path: 'weather-v3/' + weather, cutoff: 6000, level: .42 }];
        const dry = { tribulation_ruins: 'ruins', nine_heavens_domain: 'peaks' }[id];
        const nativeStorm = dry && weather === 'storm';
        const field = dry && !nativeStorm ? 'weather-v3/' + dry : 'ambience-v3/' + id;
        const result = [{ path: field, level: weather === 'clear' ? 1 : special(weather) ? .5 : .76 }];
        let voice;
        if (time === 'dawn') voice = celestial ? 'sunrise' : 'dawn';
        if (time === 'night' || time === 'dusk') voice = celestial ? 'void' : 'night';
        if (voice) {
            const strength = time === 'dusk' ? .28 : .58;
            result.push({ path: 'weather-v3/' + voice, cutoff,
                level: strength * exposure * (weather === 'clear' ? 1 : .55) });
        }
        if (weather !== 'clear') {
            result.push({ path: 'weather-v3/' + weather, cutoff,
                level: exposure * (nativeStorm ? .5 : .88) });
        }
        return result;
    }

    root.PixelWeather = Object.freeze({ period, scene, layers, cover, litter, label, gentle, has: id => Object.hasOwn(regions, id), name, special, spells, regions: Object.keys(regions).filter(id => !gentle(id)), settlements: Object.keys(settlements) });
})(window);
