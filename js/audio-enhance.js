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
    var battleSamples = new Set();
    var SAMPLE_CACHE_CAP = 160;
    // Fixed effects alone can exceed the cap; voices and menu cues always keep this much room.
    var SAMPLE_CACHE_ROOM = 40;
    var LATE_LIMIT = 0.45;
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
        'ui_cancel', 'ui_error', 'npc_open', 'upgrade', 'drum', 'lamp_bell'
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
    // Loops of a map the player already left are skipped so they cannot delay the new map.
    function decodeLoop(bytes, wanted) {
        var decoded = loopDecode.then(function () {
            return wanted() && window.requestIdleCallback && new Promise(function (resolve) {
                window.requestIdleCallback(resolve, { timeout: 1500 });
            });
        }).then(function () { return wanted() ? audioCtx.decodeAudioData(bytes) : null; });
        loopDecode = decoded.catch(function () {});
        return decoded;
    }

    async function addLayer(bus, spec) {
        var loop = { path: spec.path, level: spec.level, request: new AbortController() };
        bus.layers.set(spec.path, loop);
        try {
            var response = await window.fetch('assets/audio/' + spec.path + '.mp3', { signal: loop.request.signal });
            if (!response.ok) throw new Error('Ambience request failed');
            var buffer = await decodeLoop(await response.arrayBuffer(), function () { return bus.layers.get(spec.path) === loop; });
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
            gain.gain.setTargetAtTime(loop.level, audioCtx.currentTime, bus.settled ? 2 : 0.35);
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
        bus.field = specs[0]?.path || null;
        bus.layers.forEach(function (loop, path) {
            if (!specs.some(function (s) { return s.path === path; })) removeLayer(bus, loop, 2);
        });
        specs.forEach(function (spec) {
            var loop = bus.layers.get(spec.path);
            if (!loop) return addLayer(bus, spec);
            loop.level = spec.level;
            if (loop.gain) loop.gain.gain.setTargetAtTime(spec.level, audioCtx.currentTime, 0.35);
        });
        bus.settled = true;
        // Spells end at irregular moments; the five-minute mark still catches dawn, dusk and night.
        var left = scene.until ? Math.max(200, scene.until - now.getTime() + 20) : Infinity;
        bus.timer = setTimeout(function () { updateWeather(bus); }, Math.min(left, 300000 - now.getTime() % 300000));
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
        lateToken++;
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

    ['metal','nature','water','fire','earth','lightning','soul','void','ice','light','circle','impact','status','heal','ward','seal','gather'].forEach(function (id) {
        combatSamples['spell_' + id] = id;
    });
    var dungeonSamples = ['claw','ember','blood','moon','rain','tide','stamp','armor','coin','talon','lance','sun','fan','fracture','mirror','verdict','bane','domain','swords','palm','thunder','whip','venom','sap',
        'briar','reflux','rafflesia','maw','banyan','firefly','roots','hart','canopy','dart','rime','bubble','breaker','tortoise','spring',
        'leviathan','carp','abyss','rake','furnace','lantern','inferno','saber','rush','deity','meteor','eclipse','basalt','strata','ram',
        'rift','rebound','summit','fault','citadel','veins','pennant','sage','sundering',
        'spiritrush','intrusion','phase','blight','entangle','undertow','wrathfist','seethe','onslaught','terror','shriek','nightmare','descent','unravel','lament',
        'barrage','gilding','gnash','platinum','ricochet','devour','cyclone','rampart','prism','vault','radiance','renewal','knuckle','patina','tremor',
        'fireseal','wardrunes','wither','uppercut','colossus','bastion','judgment','sanctuary','riposte','genesis','reform','cataclysm','cinders','brand','firestep',
        'torrent','soak','curtain','gale','dash','draft','bedrock','shale','verdure','cycle','aether','union','shadecut','vanish','umbra',
        'herbkick','mossfall','quickbite','anklebind','pathcut','cloudshaft','ironrend','vitriol','cragdrop','cliffward','nightflash','galesweep','pinecoil','ambersap',
        'kingroar','wolfraid',
        'chiefrush','blackrain','warcall','horndrive','ridgeveil','stonehail','pulseheal','ironback','silkbind','emberbarb','oreshell','echopulse','pitchsplash','runedart','faultsweep','seamplate','lodestone','polepull','writbolt','stonecell','gatehorn','glassreturn','stratawall','leyhowl','crystalburst','prismail','fluxfield','pearlheart',
        'foxfire','thorncoil','dawnshaft','bloodsilk','ashdive','saprot','bloomdust','furnacemouth','pyrestrike','rootbind','maplefall','coalhide','venomshaft','toxicbrand',
        'cloudquill','plumevortex','flockcry','skyblaze','sundrop','undyingwing','cinderban','rebirthsong','wispflight','rotcleaver','riverbeak','ghostfeast','chaintear','yinfork','gravepincer',
        'earthsplit','soulhook','hushseal','dustarrow','ossuary','judgehammer','lawscroll','specterlance','hookstorm','warwrit','darkedict','nightsovereign','veilgate','kingsdoom','soulreturn',
        'jadejet','ratdash','echomaze','hexstone','roughchop','mistarch','gildedrend','shellroll','ironpulse','galeclaws','duskstep','firegather','cragmantle','bonedusk','shieldbash',
        'fogthorn','nightpack','eclipseedge','hexrelic','marrowtide','pincerlock','breachbolt','cragquake','ghostwick','hellmaw','specterfall','bonerise','magmafist','voltwhip','prismfan',
        'inkblight','frostprison','soulcircuit','jadebastion','blazecleave','starpuncture','zephyrwheel','emberkin','veilriposte','mountainseal','riftverdict','skydecree','starkoi','moonhunt','infernosiege',
        'stormcell','mortbrand','permafrost','hoofquake','antlerrush','peakward','earthbellow','shardvolley','ridgeecho','springwell','wardenweight',
        'vaultstrike','irisray','edictchains','sanctumseal','fivefoldarc','faultsight','veinsiphon','hexrebound',
        'astralfall','elixirshock','meridianbind','unweave','cinnabarblight','siderealveil','realmshift','elixircascade',
        'abyssreaver','wraithrush','dreadgaze','souldevour','ghostbind','abyssplate','fiendflare','doomcurrent',
        'pyregauntlet','infernalcombo','bloodnova','thirstfang','wrathbellow','hellcoil','soulcrush','brutalstamp','cinderbulwark','bloodmend','lastfrenzy','ruinseed',
        'riftlance','blinkrift','verdigris','wispflask','mistphase','planeslip','hourbreak','astralprison','ghostchime','phantomtwin','starimplosion','formlessgate',
        'aeonknuckle','quartztrio','geodepike','jadecitadel','mirrorturn','mossrenewal','tideshell','crystaledict','gravitaswell','shardgale','everheart','monolithfall',
        'undyingedge','dirgeflurry','spiritrend','mawritual','ashwing','astraldominion','fataliris','ironram','soulstitch','chronohunt','eclipsecourt','twinfinale',
        'reaper','miasma','soulchain','wingfall','plumage','apostasy','ruinfist','riftwave','doomspark','finality','nullrealm','starfall',
        'jadephalanx','emberbreaker','nightpin','dualscript','bastionedge','swordcascade','chaintalon','dipperpoint','cloudcrescent',
        'jadebreach','magmarift','silentfault','edictpeak','bedrocklift','skydivide','chainravine','starquarry','mistcrest',
        'jadewarden','cinderhorn','ghoststep','vermilionpin','ironpike','moonthread','barbedspirit','astralneedle','cranestrike',
        'trijade','furnacewaltz','shadetrace','sancaiscript','bronzegear','threeimmortals','sickleorbit','eclipsetriad','fantrilogy',
        'vajrabreak','solarclaw','crimsonsever','banishseal','templeknell','dawnbrand','wardlock','demonmirror','lotusascend',
        'garnetwheel','fiendcleaver','butterflyveil','cinnabarstroke','ironbloodgate','eclipsescar','sanguinehook','dipperpulse','phoenixplume',
        'cinnabarguard','riftflame','violetwick','litanyfire','forgefront','wyrmedge','coilblaze','fallinghelios','sunwing',
        'frosttrigram','glacialfault','silverneedles','winteredict','rimeclamp','snowplum','polarlinks','winterstars','snowsilk',
        'jadepeal-single','jadepeal-echo','thunderheel-single','thunderheel-echo','flashstep-single','flashstep-echo','skywarrant-single','skywarrant-echo','stormanvil-single','stormanvil-echo','voltblade-single','voltblade-echo','coilstrike-single','coilstrike-echo','astralpeal-single','astralpeal-echo','cloudsplit-single','cloudsplit-echo',
        'jaderingvine','wildbriar','ivywire','springedict','bamboocuff','orchidbind','woodenlinks','lotusnode','willowgale',
        'tortoisefault','terragauntlet','shalesplit','kunpillar','citadelrise','peakresonance','boulderflail','orbitcollapse','sandfall',
        'sealwheel-fire','sealwheel-ice','sealwheel-thunder','sealwheel-wood','sealwheel-earth',
        'axlecleave-fire','axlecleave-ice','axlecleave-thunder','axlecleave-wood','axlecleave-earth',
        'phantomfan-fire','phantomfan-ice','phantomfan-thunder','phantomfan-wood','phantomfan-earth',
        'heavenedict-fire','heavenedict-ice','heavenedict-thunder','heavenedict-wood','heavenedict-earth',
        'bastionwheel-fire','bastionwheel-ice','bastionwheel-thunder','bastionwheel-wood','bastionwheel-earth',
        'rainbowsword-fire','rainbowsword-ice','rainbowsword-thunder','rainbowsword-wood','rainbowsword-earth',
        'mantrabeads-fire','mantrabeads-ice','mantrabeads-thunder','mantrabeads-wood','mantrabeads-earth',
        'lotusorrery-fire','lotusorrery-ice','lotusorrery-thunder','lotusorrery-wood','lotusorrery-earth',
        'skyplumes-fire','skyplumes-ice','skyplumes-thunder','skyplumes-wood','skyplumes-earth',
        'dewcarapace','emberpeony','mothreturn','springvase','bamboorenew','plumblossom','jadepulse','dawnlotus','swallowrain',
        'brahmabell','lionvambrace','moonguards','trigramedict','gildedgates','swordcanopy','vajramail','sunmudra','garudamantle',
        'mirrorabsolution','torrentpurge','cicadashed','inkwashseal','boulderbrook','stillwaterslice','unboundknot','mindpearl','cranemist',
        'basaltreturn-cast','basaltreturn-first','basaltreturn-last',
        'hornback-cast','hornback-first','hornback-last',
        'obsidianquills-cast','obsidianquills-first','obsidianquills-last',
        'thunderdrum-cast','thunderdrum-first','thunderdrum-last',
        'ramplate-cast','ramplate-first','ramplate-last',
        'scabbardecho-cast','scabbardecho-first','scabbardecho-last',
        'reboundcoil-cast','reboundcoil-first','reboundcoil-last',
        'prismrecoil-cast','prismrecoil-first','prismrecoil-last',
        'squallscale-cast','squallscale-first','squallscale-last',
        'windsealstep','galecharge','nightflicker','talismansail','rampartstride','swordskate','gustswing','astralpace','cloudtread',
        'heartcompass-cast','heartcompass-strike',
        'tigerbreath-cast','tigerbreath-strike',
        'eclipsesight-cast','eclipsesight-strike',
        'celestalscript-cast','celestalscript-strike',
        'silentpeak-cast','silentpeak-strike',
        'swordmind-cast','swordmind-strike',
        'beadfocus-cast','beadfocus-strike',
        'stardipper-cast','stardipper-strike',
        'stillplume-cast','stillplume-strike',
        'shatterstamp','rendingmaul','voidpins','cinnabarfracture','siegebreak','sunderline','hooktear','resonantfault','cycloneshear',
        'goldenknell','oniguard','mothbind','taoedict','soulspire','triadsword','hellpadlock','lotusprison','cranewrit',
        'sunmirror','sunmirror-hit','lionedict','lionedict-hit','nightthief','nightthief-hit','silkwhisk','silkwhisk-hit','runechisel','runechisel-hit','crosscut','crosscut-hit','jadecastnet','jadecastnet-hit','voidgourd','voidgourd-hit','skysweeper','skysweeper-hit',
        'shellreturn-cast','shellreturn-ward','emberrebirth-cast','emberrebirth-ward','reversesand-cast','reversesand-ward','rewritefate-cast','rewritefate-ward','lifeforge-cast','lifeforge-ward','swordrenewal-cast','swordrenewal-ward','linkrenewal-cast','linkrenewal-ward','starlifeline-cast','starlifeline-ward','springroot-cast','springroot-ward',
        'aegisrebound','axereversal','ricochetshade','yieldingpalm','recoilknuckle','ripostemoon','pendulumstar','astralbow','galeunwind',
        'sixfoldvault','eclipsecleaver','voidfeathers','scrollcosmos','heavenfold','myriadone','cosmicshackle','singularstar','cloudconflux',
        'jadepanels','tortoisegate','tortoisegate-1','tortoisegate-2','bloodpulse','skybreaker','shadowrush','silenttriad','seasonwheel','trinityscript','trinityscript-1','trinityscript-2','trinityscript-3','mountainstill','vajrasanctum','vajrasanctum-1','vajrasanctum-2','vajrasanctum-3','swordorbit-1','swordorbit-2','swordorbit-3','swordorbit-4','swordorbit-5','heavensplit','linkmantle','skylockarray','skylockarray-1','skylockarray-2','skylockarray-3',
        'oraclebeads','heavenscript','mistweave','ninefirmaments','jadeheart','bloodtemper','moonslit','inksword','crystalore','clearmind','ringsight','prismheart','featheredge','celestiallance','heavenscript-release','mistweave-break','mistweave-tick','mistweave-regen','ninefirmaments-counter',
        'carapacekeel','marrowforge','batstruts','bamboojoints','mountainbrace','foldedspine','ratchetbones','astralmarrow','craneribs',
        'lotuspulse','warblooddrum','veinflight','breathcenser','rootvigor','circulatingqi','lifewheel','meridianchime','mistcarp',
        'lotusskip','emberstride','mothphase','paperfoldstep','basaltvault','windboard','grappleswing','orbitshift','swallowdrift',
        'jadeaugury','tigergaze','crescenttell','hexagramread','stoneecho','edgeglint','plumbwatch','gambitstone','skyfalcon',
        'omenshiver','fangedimpulse','silkenomen','scarletstroke','faultwhisper','sheathwhistle','scorpionpoise','fatelot','stormpremonition',
        'vajrapress','cinderaxes','riftcrescent','polarconflux','mountainknuckle','unitededges','meteorflail','facetflare','vermilionplume',
        'triorbit','hatchetrush','quintshade','triadtalisman','terracascade','returningsteel','segmentedlash','qinripples','gooseprocession',
        'sunderingweft','tuskrush','scaleweaver','cinnabarcinder','wedgequake','tripleward','barbedreel','astralauger','raindropgold',
        'lotusmantle','ribpyre','ravenfold','trigramward','cliffbulwark','bamboosteel','mailknot','dipperveil','mistparasol',
        'nectarchalice','wolffangdraught','batbanquet','vermilionflask','cruciblepulse','garnetedgerecall','siphonlinks','dreammoth','rougecarp',
        'bodhireturn','emberplumage','nightbloom','seasonscroll','jadeaquifer','bamboorenewal','evergreenknot','seedglass','cranedew',
        'dawngong','blazestandard','riftstride','edictbolt','musterdrum','firstglint','hookvault','openingstone','swifttail',
        'pagodafervor','tigerwarcrest','nightquills','truesamadhifire','warforge','strokesofvalor','cometspines','triadstarbow','galeascent',
        'countermirror','crosscleaver','crescentfeint','wardedscript','bastionram','sheathriposte','snareflail','prismreversal','fanbackdraft',
        'vajrasplinter','bloodmoonrend','lastshadowlotus','bloodscriptstorm','rivenearthfist','brokenstarblade','shacklerupture','eclipsenova','crimsonplunge',
        'undyingwick','lastwarhorn','cicadaveil','sevenlifelights','steadfaststele','swordspineroot','lifeknotlock','soulastrolabe','whiteplumecocoon',
        'lionpursuit','bullrushvictory','ravenrelay','edictsprint','rollingbastion','ridingdawn','harpoonchase','cometcompass','tiderider',
        'templeaftertone','doublehide','mothreflection','taijireflux','bronzeresonator','qinreprise','pendantrelay','spiralconch','lotusrainfall',
        'vajrafocus','emberbreath','violetgaze','vermillionstroke','foldedbastion','focusededges','tautknot','astralprism','cranepinion',
        'malabreath','ashencalm','quietbamboo','mistfallrest','stillhourglass','moonlitrest','pendulumrest','dippermeditation','cloudsailrest',
        'sunglasshymn','phoenixkindle','venomchord','thundertwins','earthchancel','rimeblades','umbralfetters','twilightfugue','galepinwheel',
        'luckycashstep','vermillionescape','papereffigy','auspiciouslot','tortoisesign','swallowfeint','fortuneweave','luckybearing','carpvault',
        'celestialdiadem','mandatetiger','plumtidings','royalwrit','heaventripod','gateswordboon','agelesslock','wishflame','auspiciousstag',
        'jadehammerjab','cinderhew','silkfangcross','inkdartjab','brassknucklejab','starpointthrust','rivetspear','irispearl','cirrusedge','herbhindkick','mossknock','coinfangnip','budvinewhip','scoutbackcut','reedshaft',
        'maneclamp','veinroll','cliffdrop','galeslice','pineneedles','chiefchop','hornlift','carapacepinch','geodesilk','shellsting','shaleclaw','orepunch','echowing','tarfling','runepalm',
        'shalespad','lodestonepull','wardenspear','kingram','veinridge','foxbrush','thornfang','dawnwick','stripevenom','emberpinion','rootmaw','petalwheel','lavascute','pyrelash','mapleknock',
        'venomcenser','marquisquill','sunbirdtalon','wispfingers','ossifiedjab','styxfan','hungrymaw','houndshackle','yakshaspur','tombburrow','corpsepauldron','ferrymanlamp','bonegrasp','inkverdict','warghostguard',
        'wraithbrazier','cloudwhorl','voltstoop','miststep','galesickle','thunderbridge','cloudbuckler','whalespout','astralspindle','elderpleats','stormperch','patrolhalberd','forkedvolley','skyplumes','cinderheart',
        'sandknuckles','brokenstele','shardrelay','sunderedjade','ashstomp','palesleeve','voltmace','kalpabraid','ruinstamp','exileflash','moltenbroad','venerablesun','stardustbrush','voidmolting','orbitlance',
        'milkyfluke','comethound','riftseam','cosmicpiston','raveneclipse','gatepike','raiderhooks','dipperantler','ferryoar','sunmaw','frayedlunge','waywardsword','jadestairs','cloudpavise','treasurebi',
        'cloudcourtfoil','lawstaffseal','relicsalver','vaultbreaker','pillmisfire','edictredline','boundarybars','imperialtassel','nimbusjab','drakespark','axiomprism','tortoiseridge','verdictbolt','pinionguard','mistwyrm',
        'runemallet','lawbalance','gildedsabre','punishbrand','guardianquoit','yingrain','cubpounce','outergaze','godshards','abysscurl','blankveil','miasmaspiral','riftbarb','fossilcage','scioncrown',
        'tidefork','relicauger','tombwick','chaoswing','silkfilament','jadesling','cavefold','wildwisp','banditpommel','loftarrows','wolfsnap','ironstilts','obsidianscutum','phantompelt','umbraflip',
        'wickflick','cairnram','ribshiv','pauldrush','fogfletch','galepaw','gloamshear','ossuaryspark','abyssshriek','cragclamp','rackbolt','clodheave','spectralbow','hellbrand','wraithstiletto',
        'gravegrasp','calderafall','voltlick','miragefletch','eclipsemote','rimebloom','seekarc','jadeward','cinderfalchion','asterfoil','galepleat','regalspear','inkretinue','bastionslab','riftcleaver',
        'verdictscale','orbitrune','duskprong','brimring','stormauger','palesickle','frosttrine','peakantler','cavernkey','pearlpass','trenchmaw','wrathrake','phasepounce','aeonshard','deathlesspair',
        'lanternsoul','grudgefetter','ireknuckle','dreadveil','mournpetal','mimiclick','regalmint','platinumtusk','prismvault','seraphplume','mossroll','runespindle','titanmaul','sanctlance','genesisdawn',
        'hearthlotus','torrentkoi','cycloneeye','thronepeak','aetherbraid','shadefeint','knellsweep','fallenpinion','ruinmorning','lastmeridian','quillplate','tigerlash','gildedhew','wardriposte','briarhart',
        'rootbraid','orchidwand','cedargrain','foamkit','tidalwhisker','tridentlift','ebbaxe','cinderfangs','roarcrest','slagcrescent','sunspark','furrowtusk','bearstrike','stratamallet','megalithgate',
        'drakelingpuff','wyvernscull','azurecoiling','regentorb','sentryiris','jadebracer','keepbell','cosmicloom','voidpupil','stalkerstep','abyssretinue','eventfold',
        'ratfocus','ratslip','oxbastion','oxvital','hareleap','haredew','ramregen','ramrest','hawkmark','hawkneedle','jadehoard','pathscroll','tigerforce','tigerfury','tigersunder',
        'fangvenom','moultslip','twinmiasma','voltshoe','stormcleave','firstgallop','simianfocus','giltpillar','lotdraw','houndguard','lastember','thornreturn','softward',
        'prismcoil','wyrmscale','pierceheart','jadeclutch','cindersnap','wyrmjet','roarbreak','lavabreak','talonpress','solarshower','regalbind','zenithvoid','petirisray','pettrijade','dualsalvo',
        'petfortressmortar','petfortresswall','petgenesisorbit','petgenesislotus','petgenesisdawn','petvoidpupil','petstalkambush','petstalksiphon','petabyssundertow','petabyssfetters','petchaosripples','petchaosprism','petchaosimplosion'].map(function (id) { return 'dungeon_' + id; });
    var spiritSamples = ['spirit_dragon','spirit_mecha','spirit_void','spirit_jade'];
    function sourcesFor(type, npc) {
        if (dungeonSamples.includes(type)) return ['assets/audio/dungeon/' + type.slice(8) + '.mp3'];
        if (spiritSamples.includes(type)) return ['assets/audio/spirit/' + type.slice(7) + '.mp3'];
        if (studySamples.includes(type)) return ['assets/audio/study/' + type.slice(6) + '.mp3'];
        if (kilnSamples.includes(type)) return ['assets/audio/crafting/' + type.slice(5) + '.mp3'];
        if (tradeSamples.includes(type)) return ['assets/audio/trades/' + type.slice(6) + '.mp3'];
        if (drawSamples.includes(type)) return ['assets/audio/curios-draw/' + type.slice(5) + '.mp3'];
        if (combatSamples[type]) return ['assets/audio/cultivation/' + combatSamples[type] + '.mp3'];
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
        var cap = Math.max(SAMPLE_CACHE_CAP, fixedSamples.size + battleSamples.size + SAMPLE_CACHE_ROOM);
        while (sampleRecords.size > cap) {
            var oldest = Array.from(sampleRecords.keys()).find(function (src) {
                return !fixedSamples.has(src) && !sceneSamples.has(src) && !battleSamples.has(src);
            });
            // Even an unusually large scene stays bounded; fixed battle effects retain priority.
            if (oldest === undefined) oldest = Array.from(sampleRecords.keys()).find(function (src) {
                return !fixedSamples.has(src) && !battleSamples.has(src);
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
        if (window.PixelATB) types = types.concat(Object.keys(combatSamples), spiritSamples);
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
        battleSamples.forEach(function (src) { jobs.push(loadSample(src)); });
        trimSamples();
        return Promise.all(jobs).then(function () {});
    }

    // The authored battle cues number over a thousand; keep only the current encounter's.
    function preloadBattle(types) {
        battleSamples = new Set();
        types.forEach(function (type) {
            // Split recordings share a base name, such as "-cast" and "-strike".
            dungeonSamples.forEach(function (id) {
                if (id === type || id.startsWith(type + '-')) battleSamples.add(sourcesFor(id)[0]);
            });
        });
        if (!hasGesture || !audioCtx || !window.fetch) return Promise.resolve();
        return Promise.all(Array.from(battleSamples, retrySample)).then(function () {});
    }

    function retrySample(src) {
        if (sampleRecords.get(src)?.status === 'failed') sampleRecords.delete(src);
        return loadSample(src);
    }

    // A cue outside the preloaded set still plays, joined at the point its animation has reached.
    var lateToken = 0;
    function lateSample(type, npc) {
        var started = performance.now(), token = lateToken, src = sourcesFor(type)[0];
        retrySample(src).then(function () {
            var elapsed = (performance.now() - started) / 1000;
            if (token !== lateToken || elapsed > LATE_LIMIT || !playable()) return;
            if (sampleSound(type, 0, npc, elapsed)) return;
            soundMap[type]();
            counters.synth++;
            lastSource = { type: type, mode: 'synth', source: null };
        }).catch(function () { counters.errors++; });
        return true;
    }

    function resumeContext() {
        if (!audioCtx || audioCtx.state === 'running' || !audioCtx.resume) return;
        resumePending = true;
        Promise.resolve(audioCtx.resume()).then(syncAmbience).catch(function () {
            counters.errors++;
        }).finally(function () { resumePending = false; });
    }

    // iPhone only accepts a finished tap. A resume tried on touch-down can stay pending forever,
    // so a release always tries again instead of waiting for it.
    function unlockOnRelease(event) {
        if (!event || !event.isTrusted || inBackground()) return;
        if (!hasGesture) return unlock(event);
        if (audioCtx.state === 'running') return;
        try { resumeContext(); } catch (_) { resumePending = false; counters.errors++; }
    }

    function unlock(event) {
        if (!event || !event.isTrusted || inBackground()) return;
        try {
            var ctx = ensureAudio();
            if (!ctx) return;
            hasGesture = true;
            applyVolume();
            if (!resumePending) resumeContext();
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

    function sampleSound(type, delay, npc, elapsed) {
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
            if (resolved.startsWith('spell_') && source.playbackRate) {
                source.playbackRate.value = Math.max(.72, Math.min(1.3, Number(npc && npc.rate) || 1));
            }
            if (dungeonSamples.includes(resolved)) {
                var trim = audioCtx.createGain();
                trim.gain.value = Math.max(0, Math.min(1, npc?.trim ?? 1));
                source.connect(trim);
                trim.connect(master);
                trackNode(source, [trim], true);
            } else {
                source.connect(master);
                trackNode(source, [], true);
            }
            if (drawSamples.includes(resolved)) drawNodes.add(source);
            if (resolved === 'npc_open') activeGreeting = source;
            var when = audioCtx.currentTime + (delay || 0);
            var skip = elapsed || 0;
            if (trim && npc?.segment) {
                var [from, to] = npc.segment;
                from = Math.min(from + skip, to - 0.07);
                var volume = trim.gain.value;
                trim.gain.setValueAtTime(0, when);
                trim.gain.linearRampToValueAtTime(volume, when + .009);
                trim.gain.setValueAtTime(volume, when + to - from - .055);
                trim.gain.linearRampToValueAtTime(0, when + to - from);
                source.start(when, from, to - from);
            } else if (resolved.startsWith('dungeon_') && npc?.counterAt) {
                if (npc.release) source.start(when, npc.counterAt + skip);
                else source.start(when, skip, Math.max(0.01, npc.counterAt - skip));
            } else if (skip) source.start(when, skip);
            else source.start(when);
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
        drum: function () {
            tone({ type: 'sine', freq: 128, to: 46, dur: 0.62, gain: 0.26, filterFreq: 420 });
            tone({ type: 'triangle', freq: 210, to: 88, dur: 0.16, gain: 0.1, filterFreq: 900 });
            noise({ filterType: 'lowpass', filterFreq: 900, to: 160, q: 0.7, dur: 0.09, gain: 0.12 });
        },
        lamp_bell: function () { bell(1175, 0, 0.03); bell(1760, 0.09, 0.012); },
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
    spiritSamples.concat(dungeonSamples).forEach(function (id) { soundMap[id] = skillSound; });
    Object.keys(combatSamples).forEach(function (key) {
        soundMap[key] = key === 'boss_phase' ? bossSound : key === 'crit_accent' ? critSound :
            key.startsWith('attack_') ? attackSound : skillSound;
    });

    function playOne(type, npc) {
        if (!playable()) return false;
        if (sampleSound(type, 0, npc)) return true;
        if (dungeonSamples.includes(type) && window.fetch && sampleRecords.get(sourcesFor(type)[0])?.status !== 'failed') return lateSample(type, npc);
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
    window.PixelAudio = { play: playSound, preloadBattle: preloadBattle, preloadDraw: preloadDraw, preloadTrades: preloadTrades, preloadKiln: preloadKiln, preloadStudy: preloadStudy, stopDraw: stopDraw, capture: capture, release: release, discard: discard,
        weatherClock: weatherClock, setAmbience: setAmbience, setVolumes: setVolumes, getSnapshot: getSnapshot, preload: preload, stop: stopAll,
        stopGreeting: function () { if (activeGreeting) stopNode(activeGreeting); } };
    window.__premiumBattleAudio = {
        types: SOUNDS.slice(),
        play: playSound
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
    ['pointerup', 'touchend', 'click'].forEach(function (type) {
        document.addEventListener(type, unlockOnRelease, true);
    });
    document.addEventListener('visibilitychange', backgroundChanged);
    window.addEventListener('blur', function () { blurred = true; backgroundChanged(); });
    window.addEventListener('focus', function () { blurred = false; backgroundChanged(); });
    window.addEventListener('pagehide', stopAll);
    window.addEventListener('pageshow', backgroundChanged);
})();
