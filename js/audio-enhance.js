(function () {
    'use strict';

    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    var audioCtx = null;
    var master = null;
    var compressor = null;
    var noiseBuffer = null;
    var lastPlayed = Object.create(null);
    var volumes = { masterVolume: 1, sfxVolume: 0.72 };
    var hasGesture = false;
    var blurred = false;
    var resumePending = false;
    var sampleRecords = new Map();
    var sampleChoices = Object.create(null);
    var fixedSamples = new Set();
    var sceneSamples = new Set();
    var SAMPLE_CACHE_CAP = 160;
    var activeSamples = new Set();
    var activeGreeting = null;
    var activeNodes = new Map();
    var delayed = new Set();
    var captures = [];
    var receipts = new WeakMap();
    var counters = { sample: 0, synth: 0, dropped: 0, errors: 0, captured: 0, released: 0 };
    var playedTypes = Object.create(null);
    var lastSource = null;
    var SAMPLE_CAP = 6;
    var sampleAliases = { combo: 'crit', shield: 'guard', upgrade: 'levelup' };
    var capturedTypes = new Set([
        'reward', 'item', 'equip', 'levelup', 'upgrade', 'victory', 'defeat',
        'chest_open', 'quest_complete', 'breakthrough', 'craft_success', 'craft_fail'
    ]);
    var receiptPriority = [
        'defeat', 'victory', 'chest_open', 'quest_complete', 'breakthrough',
        'craft_fail', 'craft_success', 'levelup', 'upgrade', 'reward', 'item', 'equip'
    ];

    var SOUNDS = [
        'attack', 'hit', 'crit', 'encounter', 'skill', 'victory', 'defeat',
        'reward', 'levelup', 'dodge', 'combo', 'guard', 'shield', 'counter',
        'heal', 'boss', 'item', 'equip', 'chest_open', 'breakthrough',
        'quest_complete', 'craft_success', 'craft_fail', 'ui_confirm',
        'ui_cancel', 'ui_error', 'npc_open', 'upgrade'
    ];

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function vary(value, amount) {
        return value * (1 + (Math.random() * 2 - 1) * amount);
    }

    function ensureAudio() {
        if (!AudioCtor) return null;
        if (audioCtx) return audioCtx;

        audioCtx = new AudioCtor();
        compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-24, audioCtx.currentTime);
        compressor.knee.setValueAtTime(18, audioCtx.currentTime);
        compressor.ratio.setValueAtTime(5, audioCtx.currentTime);
        compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
        compressor.release.setValueAtTime(0.16, audioCtx.currentTime);

        master = audioCtx.createGain();
        master.gain.setValueAtTime(volumes.masterVolume * volumes.sfxVolume, audioCtx.currentTime);
        master.connect(compressor);
        compressor.connect(audioCtx.destination);

        return audioCtx;
    }

    function inBackground() {
        return document.hidden || blurred;
    }

    function playable() {
        return hasGesture && !inBackground() && audioCtx && audioCtx.state === 'running' &&
            volumes.masterVolume > 0 && volumes.sfxVolume > 0;
    }

    function trackNode(source, dependencies, sample) {
        function cleanup() {
            if (activeGreeting === source) activeGreeting = null;
            drawNodes.delete(source);
            activeSamples.delete(source);
            activeNodes.delete(source);
            [source].concat(dependencies || []).forEach(function (node) {
                try { node.disconnect(); } catch (_) {}
            });
        }
        source.onended = cleanup;
        activeNodes.set(source, cleanup);
        if (sample) activeSamples.add(source);
        return source;
    }

    function stopNode(source) {
        try { source.stop(); } catch (_) {}
        var cleanup = activeNodes.get(source);
        if (cleanup) cleanup();
    }

    // Only the current region's long loops live outside the short effect cache.
    var region = null, battling = false, ambience = null;

    function removeLayer(bus, loop, fade) {
        bus.layers.delete(loop.path);
        if (loop.request) loop.request.abort();
        if (!loop.source) return;
        if (!fade) return stopNode(loop.source);
        var now = audioCtx.currentTime;
        loop.gain.gain.setTargetAtTime(0, now, fade);
        loop.source.stop(now + 6 * fade);
    }

    function clearAmbience(fade) {
        var old = ambience;
        ambience = null;
        if (!old) return;
        clearTimeout(old.timer);
        old.layers.forEach(function (loop) { removeLayer(old, loop, fade ? 0.08 : 0); });
    }

    // Delivering a decoded loop copies its samples on the frame thread for several
    // milliseconds. Decode one loop at a time, and only start it in a quiet moment.
    var loopDecode = Promise.resolve();
    function decodeLoop(bytes) {
        var decoded = loopDecode.then(function () {
            return window.requestIdleCallback && new Promise(function (resolve) {
                window.requestIdleCallback(resolve, { timeout: 1500 });
            });
        }).then(function () { return audioCtx.decodeAudioData(bytes); });
        loopDecode = decoded.catch(function () {});
        return decoded;
    }

    async function addLayer(bus, spec) {
        var loop = { path: spec.path, level: spec.level, request: new AbortController() };
        bus.layers.set(spec.path, loop);
        try {
            var response = await window.fetch('assets/audio/' + spec.path + '.mp3', { signal: loop.request.signal });
            if (!response.ok) throw new Error('Ambience request failed');
            var buffer = await decodeLoop(await response.arrayBuffer());
            if (bus.layers.get(spec.path) !== loop) return;
            loop.request = null;
            if (!playable()) return clearAmbience(false);
            var gain = loop.gain = audioCtx.createGain();
            var nodes = [gain];
            var source = loop.source = trackNode(audioCtx.createBufferSource(), nodes, false);
            source.buffer = buffer;
            source.loop = true;
            if (spec.cutoff) {
                var filter = audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = spec.cutoff;
                nodes.push(filter);
                source.connect(filter);
                filter.connect(gain);
            } else source.connect(gain);
            gain.connect(bus.gain);
            gain.gain.value = 0;
            gain.gain.setTargetAtTime(loop.level, audioCtx.currentTime, 0.35);
            loop.started = audioCtx.currentTime;
            source.start(loop.started);
        } catch (_) {
            if (bus.layers.get(spec.path) !== loop) return;
            removeLayer(bus, loop, 0);
            counters.errors++;
        }
    }

    function updateWeather(bus) {
        if (bus !== ambience) return;
        var now = new Date();
        var scene = window.PixelWeather.scene(region, now);
        var specs = window.PixelWeather.layers(region, scene.period, scene.weather);
        bus.scene = scene;
        bus.field = specs[0].path;
        bus.layers.forEach(function (loop, path) {
            if (!specs.some(function (s) { return s.path === path; })) removeLayer(bus, loop, 0.35);
        });
        specs.forEach(function (spec) {
            var loop = bus.layers.get(spec.path);
            if (!loop) return addLayer(bus, spec);
            loop.level = spec.level;
            if (loop.gain) loop.gain.gain.setTargetAtTime(spec.level, audioCtx.currentTime, 0.35);
        });
        bus.timer = setTimeout(function () { updateWeather(bus); }, 300000 - now.getTime() % 300000);
    }

    function syncAmbience() {
        if (!region || ambience || !playable()) return;
        var gain = audioCtx.createGain();
        gain.connect(master);
        gain.gain.value = battling ? 0.15 : 0.45;
        ambience = { gain: gain, layers: new Map() };
        updateWeather(ambience);
    }

    // Read the storm loop's playback clock without building a full audio snapshot per frame.
    function weatherClock(id) {
        if (id !== region || !ambience) return null;
        var loop = ambience.layers.get('weather-v3/storm');
        return { scene: ambience.scene, seconds: loop?.source
            ? (audioCtx.currentTime - loop.started) % loop.source.buffer.duration : null };
    }

    function setAmbience(id, battle) {
        if (region !== id) clearAmbience(true);
        region = id;
        if (battling !== battle && ambience)
            ambience.gain.gain.setTargetAtTime(battle ? 0.15 : 0.45, audioCtx.currentTime, 0.1);
        battling = battle;
        syncAmbience();
    }

    function stopAll() {
        clearAmbience(false);
        delayed.forEach(function (id) { clearTimeout(id); });
        delayed.clear();
        Array.from(activeNodes.keys()).forEach(stopNode);
    }

    function later(fn, ms) {
        var id = setTimeout(function () {
            delayed.delete(id);
            if (playable()) fn();
        }, ms);
        delayed.add(id);
    }

    function applyVolume() {
        if (!master || !audioCtx) return;
        try {
            master.gain.cancelScheduledValues(audioCtx.currentTime);
            master.gain.value = inBackground() ? 0 : volumes.masterVolume * volumes.sfxVolume;
        } catch (_) { counters.errors++; }
    }

    function setVolumes(settings) {
        settings = settings || {};
        Object.keys(volumes).forEach(function (key) {
            if (typeof settings[key] === 'number' && Number.isFinite(settings[key])) {
                volumes[key] = clamp(settings[key], 0, 1);
            }
        });
        if (!volumes.masterVolume || !volumes.sfxVolume) stopAll();
        applyVolume();
        syncAmbience();
        return Object.freeze({ masterVolume: volumes.masterVolume, sfxVolume: volumes.sfxVolume });
    }

    // ElevenLabs v3 takes for the waiting ATB scene. Keep legacy cue names intact.
    var drawSamples = ['draw_shuffle','draw_charge','draw_break','draw_jade','draw_rare'];
    var tradeSamples = ['trade_open','trade_sale','trade_strike','trade_quench','trade_scrap'];
    var studySamples = ['study_scroll','study_seal','study_star','study_lotus'];
    function preloadStudy() {
        if (!hasGesture || !audioCtx || !window.fetch) return;
        studySamples.forEach(function (type) { loadSample(sourcesFor(type)[0]); });
    }
    var kilnSamples = ['kiln_brew','kiln_fire','kiln_elixir','kiln_relic','kiln_supreme','kiln_fizzle'];
    function preloadKiln() {
        if (!hasGesture || !audioCtx || !window.fetch) return;
        kilnSamples.forEach(function (type) { loadSample(sourcesFor(type)[0]); });
    }
    function preloadTrades() {
        if (!hasGesture || !audioCtx || !window.fetch) return;
        tradeSamples.forEach(function (type) { loadSample(sourcesFor(type)[0]); });
    }
    var drawNodes = new Set();
    function preloadDraw() {
        if (!hasGesture || !audioCtx || !window.fetch) return;
        drawSamples.forEach(function (type) { loadSample(sourcesFor(type)[0]); });
    }
    function stopDraw() { drawNodes.forEach(stopNode); }

    var combatSamples = Object.create(null);
    ['guardian','berserker','shadow','iron','chain','dao','spirit','sword','cloud'].forEach(function (id) {
        combatSamples['attack_' + id] = id;
    });
    ['crit_accent','skill_charge','skill_short','boss_phase'].forEach(function (id) { combatSamples[id] = id; });

    function sourcesFor(type, npc) {
        if (studySamples.includes(type)) return ['assets/audio/study/' + type.slice(6) + '.mp3'];
        if (kilnSamples.includes(type)) return ['assets/audio/crafting/' + type.slice(5) + '.mp3'];
        if (tradeSamples.includes(type)) return ['assets/audio/trades/' + type.slice(6) + '.mp3'];
        if (drawSamples.includes(type)) return ['assets/audio/curios-draw/' + type.slice(5) + '.mp3'];
        if (combatSamples[type]) return ['assets/audio/combat-v3/' + combatSamples[type] + '.mp3'];
        var greetings = window.PixelNPCGreetings;
        if (type === 'npc_open' && greetings) {
            var profile = greetings.profiles[greetings.profileFor(npc)];
            if (profile && profile.mediaStatus === 'pending') {
                // This roaming merchant already owns three exclusive authored recordings.
                // New pending identities otherwise use the nonverbal cue, never another person's voice.
                var person = window.PixelNPCIdentities && window.PixelNPCIdentities.profile(npc);
                return person && person.aliases.includes('town-curios') ? greetings.profiles['curios-merchant'].sources.slice() : [];
            }
            return profile ? profile.sources.slice() : [];
        }
        var manifest = window.PixelAudioManifest;
        var entry = manifest && manifest.sounds && manifest.sounds[type];
        return entry && Array.isArray(entry.sources) ? entry.sources.filter(function (src) {
            return typeof src === 'string' && src.length > 0;
        }) : [];
    }

    function touchSample(src) {
        var record = sampleRecords.get(src);
        sampleRecords.delete(src);
        sampleRecords.set(src, record);
        return record;
    }

    function trimSamples() {
        while (sampleRecords.size > SAMPLE_CACHE_CAP) {
            var oldest = Array.from(sampleRecords.keys()).find(function (src) {
                return !fixedSamples.has(src) && !sceneSamples.has(src);
            });
            // Even an unusually large scene stays bounded; fixed battle effects retain priority.
            if (oldest === undefined) oldest = Array.from(sampleRecords.keys()).find(function (src) {
                return !fixedSamples.has(src);
            });
            if (oldest === undefined) break;
            sampleRecords.delete(oldest);
        }
    }

    function loadSample(src) {
        if (sampleRecords.has(src)) return touchSample(src).promise;
        var record = { status: 'pending', buffer: null, promise: null };
        sampleRecords.set(src, record);
        trimSamples();
        record.promise = Promise.resolve().then(function () {
            return window.fetch(src);
        }).then(function (response) {
            if (!response.ok) throw new Error('Sound request failed');
            return response.arrayBuffer();
        }).then(function (bytes) {
            return audioCtx.decodeAudioData(bytes);
        }).then(function (buffer) {
            record.buffer = buffer;
            record.status = 'loaded';
        }).catch(function () {
            record.status = 'failed';
            counters.errors++;
        });
        return record.promise;
    }

    function preload() {
        // Loading never queues playback; a late decode is only used by future events.
        if (!hasGesture || !audioCtx || !window.fetch) return Promise.resolve();
        var manifest = window.PixelAudioManifest;
        var types = manifest && manifest.sounds ? Object.keys(manifest.sounds) : [];
        if (window.PixelATB) types = types.concat(Object.keys(combatSamples));
        var jobs = [];
        fixedSamples = new Set();
        sceneSamples = new Set();
        types.forEach(function (type) {
            sourcesFor(type).forEach(function (src) { fixedSamples.add(src); });
        });
        // Only voices present in this scene are loaded; the world roster can contain thousands.
        var world = window.PixelWorld && window.PixelWorld.getSnapshot();
        if (world && world.active && window.PixelLife) {
            window.PixelLife.npcs(world.mapId).forEach(function (npc) {
                sourcesFor('npc_open', npc).forEach(function (src) { sceneSamples.add(src); });
            });
        }
        fixedSamples.forEach(function (src) { jobs.push(loadSample(src)); });
        sceneSamples.forEach(function (src) { jobs.push(loadSample(src)); });
        trimSamples();
        return Promise.all(jobs).then(function () {});
    }

    function unlock(event) {
        if (!event || !event.isTrusted || inBackground()) return;
        try {
            var ctx = ensureAudio();
            if (!ctx) return;
            hasGesture = true;
            applyVolume();
            if (ctx.state !== 'running' && ctx.resume && !resumePending) {
                resumePending = true;
                Promise.resolve(ctx.resume()).then(syncAmbience).catch(function () {
                    counters.errors++;
                }).finally(function () { resumePending = false; });
            }
            syncAmbience();
            preload();
        } catch (_) {
            resumePending = false;
            counters.errors++;
        }
    }

    function backgroundChanged() {
        if (inBackground()) stopAll();
        applyVolume();
        syncAmbience();
    }

    function sampleSound(type, delay, npc) {
        var resolved = sampleAliases[type] || type;
        var ready = sourcesFor(resolved, npc).filter(function (src) {
            return sampleRecords.has(src) && sampleRecords.get(src).status === 'loaded';
        });
        if (!ready.length) return false;
        var choiceKey = resolved === 'npc_open' ? resolved + ':' + (npc && npc.id || 'default') : resolved;
        var index = (sampleChoices[choiceKey] || 0) % ready.length;
        if (resolved === 'npc_open') {
            var previous = sampleChoices[choiceKey];
            var alternatives = ready.map(function (_, i) { return i; }).filter(function (i) { return i !== previous; });
            index = alternatives.length ? alternatives[Math.floor(Math.random() * alternatives.length)] : 0;
            sampleChoices[choiceKey] = index;
        } else sampleChoices[choiceKey] = index + 1;
        var src = ready[index];
        var source = null;
        try {
            if (resolved === 'npc_open' && activeGreeting) stopNode(activeGreeting);
            while (activeSamples.size >= SAMPLE_CAP) stopNode(activeSamples.values().next().value);
            source = audioCtx.createBufferSource();
            source.buffer = touchSample(src).buffer;
            source.connect(master);
            trackNode(source, [], true);
            if (drawSamples.includes(resolved)) drawNodes.add(source);
            if (resolved === 'npc_open') activeGreeting = source;
            source.start(audioCtx.currentTime + (delay || 0));
            counters.sample++;
            lastSource = { type: type, mode: 'sample', source: src };
            return true;
        } catch (_) {
            if (source) stopNode(source);
            counters.errors++;
            return false;
        }
    }

    function output() {
        ensureAudio();
        return master;
    }

    function makeGain(start, attack, sustain, release, delay) {
        var ctx = ensureAudio();
        var now = ctx.currentTime + (delay || 0);
        var gain = ctx.createGain();
        var level = clamp(start || 0.12, 0.0001, 1);
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(level, now + (attack || 0.006));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (attack || 0.006) + (sustain || 0.06) + (release || 0.05));
        gain.connect(output());
        return gain;
    }

    function tone(opts) {
        if (!playable()) return;
        var ctx = ensureAudio();
        if (!ctx) return;
        opts = opts || {};
        var start = ctx.currentTime + (opts.delay || 0);
        var dur = opts.dur || 0.12;
        var osc = ctx.createOscillator();
        var gain = makeGain(opts.gain || 0.1, opts.attack || 0.004, opts.sustain || dur * 0.45, opts.release || dur * 0.5, opts.delay || 0);
        var filter = ctx.createBiquadFilter();

        osc.type = opts.type || 'sine';
        osc.frequency.setValueAtTime(vary(opts.freq || 440, opts.random || 0.018), start);
        if (opts.to) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, vary(opts.to, opts.random || 0.018)), start + dur);
        }
        if (opts.detune) osc.detune.setValueAtTime(opts.detune, start);

        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(opts.filterFreq || 5200, start);
        filter.Q.setValueAtTime(opts.q || 0.7, start);

        osc.connect(filter);
        filter.connect(gain);
        trackNode(osc, [filter, gain], false);
        try {
            osc.start(start);
            osc.stop(start + dur + 0.04);
        } catch (error) {
            stopNode(osc);
            throw error;
        }
    }

    function getNoiseBuffer() {
        var ctx = ensureAudio();
        if (noiseBuffer) return noiseBuffer;
        var length = Math.max(1, Math.floor(ctx.sampleRate * 0.42));
        noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        var data = noiseBuffer.getChannelData(0);
        for (var i = 0; i < length; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / length);
        }
        return noiseBuffer;
    }

    function noise(opts) {
        if (!playable()) return;
        var ctx = ensureAudio();
        if (!ctx) return;
        opts = opts || {};
        var start = ctx.currentTime + (opts.delay || 0);
        var dur = opts.dur || 0.08;
        var source = ctx.createBufferSource();
        var gain = makeGain(opts.gain || 0.1, opts.attack || 0.002, opts.sustain || dur * 0.32, opts.release || dur * 0.6, opts.delay || 0);
        var filter = ctx.createBiquadFilter();

        source.buffer = getNoiseBuffer();
        source.playbackRate.setValueAtTime(opts.rate || vary(1, 0.06), start);
        filter.type = opts.filterType || 'bandpass';
        filter.frequency.setValueAtTime(opts.filterFreq || 900, start);
        if (opts.to) filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), start + dur);
        filter.Q.setValueAtTime(opts.q || 1.1, start);

        source.connect(filter);
        filter.connect(gain);
        trackNode(source, [filter, gain], false);
        try {
            source.start(start);
            source.stop(start + dur + 0.04);
        } catch (error) {
            stopNode(source);
            throw error;
        }
    }

    function bell(freq, delay, gain) {
        tone({ type: 'sine', freq: freq, to: freq * 0.998, dur: 0.42, gain: gain || 0.075, attack: 0.006, sustain: 0.12, release: 0.32, delay: delay || 0, filterFreq: 6400 });
        tone({ type: 'triangle', freq: freq * 2.01, to: freq * 1.96, dur: 0.22, gain: (gain || 0.075) * 0.42, attack: 0.002, sustain: 0.05, release: 0.2, delay: delay || 0, filterFreq: 7600 });
    }

    function attackSound() {
        noise({ filterType: 'highpass', filterFreq: 1300, to: 5200, q: 0.8, dur: 0.095, gain: 0.075 });
        tone({ type: 'sawtooth', freq: 250, to: 92, dur: 0.115, gain: 0.105, filterFreq: 1650, q: 0.95 });
        tone({ type: 'triangle', freq: 74, to: 48, dur: 0.08, gain: 0.05, filterFreq: 420 });
    }

    function hitSound() {
        tone({ type: 'sine', freq: 145, to: 64, dur: 0.11, gain: 0.125, attack: 0.002, filterFreq: 580 });
        noise({ filterType: 'bandpass', filterFreq: 720, to: 180, q: 0.9, dur: 0.075, gain: 0.13 });
    }

    function critSound() {
        attackSound();
        tone({ type: 'square', freq: 330, to: 150, dur: 0.13, gain: 0.12, filterFreq: 2100, q: 1.25 });
        bell(925, 0.012, 0.085);
        bell(1240, 0.045, 0.055);
        noise({ filterType: 'highpass', filterFreq: 2500, to: 7200, q: 0.7, dur: 0.16, gain: 0.055, delay: 0.018 });
    }

    function dodgeSound() {
        noise({ filterType: 'highpass', filterFreq: 1900, to: 5600, q: 0.55, dur: 0.18, gain: 0.07 });
        tone({ type: 'triangle', freq: 520, to: 760, dur: 0.12, gain: 0.035, filterFreq: 3000 });
    }

    function comboSound() {
        tone({ type: 'triangle', freq: 360, to: 620, dur: 0.075, gain: 0.075, filterFreq: 2400 });
        tone({ type: 'triangle', freq: 470, to: 780, dur: 0.075, gain: 0.07, delay: 0.07, filterFreq: 2800 });
        noise({ filterType: 'bandpass', filterFreq: 1350, to: 2300, q: 1.1, dur: 0.14, gain: 0.052 });
    }

    function guardSound() {
        tone({ type: 'square', freq: 185, to: 110, dur: 0.12, gain: 0.09, filterFreq: 1150, q: 1.8 });
        noise({ filterType: 'bandpass', filterFreq: 1180, to: 680, q: 3.4, dur: 0.13, gain: 0.11 });
        bell(690, 0.01, 0.032);
    }

    function shieldSound() {
        tone({ type: 'sine', freq: 260, to: 310, dur: 0.22, gain: 0.08, filterFreq: 1200 });
        bell(520, 0.02, 0.045);
        noise({ filterType: 'lowpass', filterFreq: 880, to: 420, q: 0.6, dur: 0.16, gain: 0.04 });
    }

    function healSound() {
        bell(520, 0, 0.045);
        bell(660, 0.07, 0.052);
        bell(880, 0.14, 0.05);
        tone({ type: 'sine', freq: 220, to: 360, dur: 0.28, gain: 0.035, filterFreq: 1800 });
    }

    function skillSound() {
        noise({ filterType: 'highpass', filterFreq: 900, to: 4600, q: 0.55, dur: 0.2, gain: 0.06 });
        bell(440, 0, 0.045);
        bell(660, 0.055, 0.052);
        bell(990, 0.12, 0.045);
    }

    function victorySound() {
        bell(523, 0, 0.06);
        bell(659, 0.105, 0.065);
        bell(784, 0.21, 0.075);
        bell(1046, 0.32, 0.055);
    }

    function defeatSound() {
        tone({ type: 'sawtooth', freq: 330, to: 92, dur: 0.52, gain: 0.12, filterFreq: 1050, q: 0.8 });
        tone({ type: 'sine', freq: 110, to: 55, dur: 0.55, gain: 0.09, filterFreq: 360 });
    }

    function rewardSound() {
        bell(660, 0, 0.055);
        bell(990, 0.06, 0.06);
        noise({ filterType: 'highpass', filterFreq: 3600, q: 0.8, dur: 0.13, gain: 0.035 });
    }

    function levelSound() {
        bell(440, 0, 0.055);
        bell(660, 0.08, 0.06);
        bell(880, 0.16, 0.068);
        bell(1320, 0.25, 0.055);
        noise({ filterType: 'highpass', filterFreq: 2800, to: 7600, q: 0.65, dur: 0.36, gain: 0.04 });
    }

    function encounterSound() {
        tone({ type: 'sawtooth', freq: 210, to: 84, dur: 0.32, gain: 0.105, filterFreq: 930, q: 1.1 });
        noise({ filterType: 'lowpass', filterFreq: 1200, to: 220, q: 0.75, dur: 0.24, gain: 0.075 });
    }

    function bossSound() {
        tone({ type: 'sawtooth', freq: 82, to: 42, dur: 0.42, gain: 0.16, filterFreq: 360, q: 1.2 });
        tone({ type: 'square', freq: 164, to: 86, dur: 0.22, gain: 0.07, filterFreq: 720, q: 1.5 });
        noise({ filterType: 'lowpass', filterFreq: 540, to: 110, q: 0.9, dur: 0.32, gain: 0.1 });
    }

    var soundMap = {
        attack: attackSound,
        hit: hitSound,
        crit: critSound,
        encounter: encounterSound,
        skill: skillSound,
        victory: victorySound,
        defeat: defeatSound,
        reward: rewardSound,
        levelup: levelSound,
        dodge: dodgeSound,
        combo: comboSound,
        guard: guardSound,
        shield: shieldSound,
        counter: function () {
            guardSound();
            later(attackSound, 70);
        },
        heal: healSound,
        boss: bossSound,
        item: rewardSound,
        equip: guardSound,
        chest_open: rewardSound,
        breakthrough: levelSound,
        quest_complete: victorySound,
        craft_success: rewardSound,
        craft_fail: defeatSound,
        ui_confirm: function () { bell(880, 0, 0.035); },
        ui_cancel: function () { tone({ freq: 520, to: 390, dur: 0.09, gain: 0.04 }); },
        ui_error: function () { tone({ freq: 180, to: 120, dur: 0.14, gain: 0.065 }); },
        npc_open: function () { bell(660, 0, 0.035); },
        upgrade: levelSound
    };

    tradeSamples.concat(kilnSamples,studySamples).forEach(function (key) { soundMap[key] = key === 'trade_scrap' ? hitSound : rewardSound; });
    drawSamples.forEach(function (key) {
        soundMap[key] = key === 'draw_charge' ? skillSound : key === 'draw_break' ? hitSound : rewardSound;
    });
    Object.keys(combatSamples).forEach(function (key) {
        soundMap[key] = key === 'boss_phase' ? bossSound : key === 'crit_accent' ? critSound :
            key.startsWith('attack_') ? attackSound : skillSound;
    });

    function playOne(type, npc) {
        if (!playable()) return false;
        if (sampleSound(type, 0, npc)) return true;
        if (type === 'npc_open' && activeGreeting) stopNode(activeGreeting);
        try {
            soundMap[type]();
            counters.synth++;
            lastSource = { type: type, mode: 'synth', source: null };
            return true;
        } catch (_) {
            // Never escape to the old game's unregulated AudioContext on failure.
            counters.errors++;
            return false;
        }
    }

    function playSound(type, npc) {
        if (captures.length && capturedTypes.has(type)) {
            captures[captures.length - 1].sounds.push(type);
            counters.captured++;
            return false;
        }
        if (!playable()) {
            counters.dropped++;
            return false;
        }
        var soundType = typeof type === 'string' && Object.prototype.hasOwnProperty.call(soundMap, type) ? type : 'hit';
        var nowMs = Date.now();
        var minGap = soundType === 'attack' || soundType === 'hit' ? 45 : 80;
        if (lastPlayed[soundType] !== undefined && nowMs - lastPlayed[soundType] < minGap) {
            counters.dropped++;
            return false;
        }
        lastPlayed[soundType] = nowMs;
        var played = false;
        try {
            if (soundType === 'counter') {
                played = playOne('guard');
                later(function () { playOne('attack'); }, 70);
            } else {
                played = playOne(soundType, npc);
            }
        } catch (_) {
            counters.errors++;
        }
        if (played) playedTypes[soundType] = (playedTypes[soundType] || 0) + 1;
        return played;
    }

    function capture(fn) {
        var record = { status: 'pending', sounds: [], parent: captures[captures.length - 1] || null };
        captures.push(record);
        try {
            var value = fn();
            var receipt = Object.freeze({
                value: value,
                get sounds() { return Object.freeze(record.sounds.slice()); }
            });
            receipts.set(receipt, record);
            return receipt;
        } catch (error) {
            record.status = 'discarded';
            throw error;
        } finally {
            captures.pop();
        }
    }

    function release(receipt, primaryType) {
        var record = receipt && receipts.get(receipt);
        if (!record || record.status !== 'pending') return false;
        var parent = record.parent;
        for (var ancestor = parent; ancestor; ancestor = ancestor.parent) {
            if (ancestor.status !== 'pending') {
                record.status = 'discarded';
                return false;
            }
        }
        record.status = 'released';
        var unique = Array.from(new Set(record.sounds));
        var type = typeof primaryType === 'string' && primaryType ? primaryType :
            receiptPriority.find(function (candidate) { return unique.indexOf(candidate) !== -1; }) || unique[0];
        if (!type) return true;
        counters.released++;
        // A nested transaction remains silent until its outer save also succeeds.
        var target = captures[captures.length - 1] || parent;
        if (target) target.sounds.push(type);
        else playSound(type);
        return true;
    }

    function discard(receipt) {
        var record = receipt && receipts.get(receipt);
        if (!record || record.status !== 'pending') return false;
        record.status = 'discarded';
        return true;
    }

    function getSnapshot() {
        var loaded = [], failed = [], pending = [];
        sampleRecords.forEach(function (record, src) {
            (record.status === 'loaded' ? loaded : record.status === 'failed' ? failed : pending).push(src);
        });
        return Object.freeze({
            volumes: Object.freeze({ masterVolume: volumes.masterVolume, sfxVolume: volumes.sfxVolume }),
            ambience: Object.freeze({ region: region, playing: !!ambience?.layers.get(ambience.field)?.source,
                period: ambience?.scene.period, weather: ambience?.scene.weather,
                layers: Object.freeze(ambience ? Array.from(ambience.layers.values())
                    .filter(function (loop) { return loop.source; }).map(function (loop) { return loop.path; }) : []),
                gain: ambience && ambience.gain ? ambience.gain.gain.value : 0 }),
            gain: master ? master.gain.value : volumes.masterVolume * volumes.sfxVolume,
            unlocked: !!(hasGesture && audioCtx && audioCtx.state === 'running'),
            contextState: audioCtx ? audioCtx.state : 'uninitialized',
            hidden: !!inBackground(),
            loaded: Object.freeze(loaded), failed: Object.freeze(failed), pending: Object.freeze(pending),
            active: activeSamples.size, activeNodes: activeNodes.size,
            counters: Object.freeze(Object.assign({}, counters)),
            playedTypes: Object.freeze(Object.assign({}, playedTypes)),
            lastSource: lastSource ? Object.freeze(Object.assign({}, lastSource)) : null
        });
    }

    window.playSound = playSound;
    window.PixelAudio = { play: playSound, preloadDraw: preloadDraw, preloadTrades: preloadTrades, preloadKiln: preloadKiln, preloadStudy: preloadStudy, stopDraw: stopDraw, capture: capture, release: release, discard: discard,
        weatherClock: weatherClock, setAmbience: setAmbience, setVolumes: setVolumes, getSnapshot: getSnapshot, preload: preload, stop: stopAll,
        stopGreeting: function () { if (activeGreeting) stopNode(activeGreeting); } };
    window.__premiumBattleAudio = {
        types: SOUNDS.slice(),
        play: playSound
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
    document.addEventListener('visibilitychange', backgroundChanged);
    window.addEventListener('blur', function () { blurred = true; backgroundChanged(); });
    window.addEventListener('focus', function () { blurred = false; backgroundChanged(); });
    window.addEventListener('pagehide', stopAll);
    window.addEventListener('pageshow', backgroundChanged);
})();
