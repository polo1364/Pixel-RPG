(function (root) {
    'use strict';

    // Local hours match the village lighting. Weather slots are stable across map visits.
    function period(date) {
        const hour = date.getHours();
        if (hour < 5 || hour >= 20) return 'night';
        if (hour < 9) return 'dawn';
        return hour < 17 ? 'day' : 'dusk';
    }

    // Offset, wet slots per hour, storm slots, celestial timbre, exposure, low-pass Hz.
    const regions = {
        azure_foothills:     [0,  4, 1, false, 1, 0],
        blackstone_cavern:   [7,  4, 1, false, .55, 1800],
        scarlet_forest:      [3,  5, 1, false, .9, 0],
        nether_abyss:        [5,  6, 2, true, .7, 2400],
        celestial_expanse:   [9,  3, 1, true, .85, 0],
        tribulation_ruins:   [1,  7, 3, false, 1, 0],
        stellar_road:        [4,  3, 1, true, .65, 3800],
        grand_void_court:    [8,  4, 1, true, .75, 6500],
        nine_heavens_domain: [2,  6, 3, true, 1, 0],
        chaos_sea:           [6,  6, 2, true, .95, 0]
    };

    function scene(id, date) {
        const [offset, wet, storms, celestial, exposure, cutoff] = regions[id];
        const slot = Math.floor(date.getTime() / 300000);
        const roll = (slot * 5 + offset + Math.floor(slot / 12) * 2) % 12;
        const weather = roll < storms ? 'storm' : roll < wet ? 'rain' : 'clear';
        return { period: period(date), weather };
    }

    function layers(id, time, weather) {
        const [, , , celestial, exposure, cutoff] = regions[id];
        const dry = { tribulation_ruins: 'ruins', nine_heavens_domain: 'peaks' }[id];
        const nativeStorm = dry && weather === 'storm';
        const field = dry && !nativeStorm ? 'weather-v3/' + dry : 'ambience-v3/' + id;
        const result = [{ path: field, level: weather === 'clear' ? 1 : .76 }];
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

    root.PixelWeather = Object.freeze({ period, scene, layers });
})(window);
