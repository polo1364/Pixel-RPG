'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const D = require('../js/pixel-world-data.js');
const {sources} = require('./pixel-world-fixtures.js');
const longform = require('../js/pixel-longform-data.js');
const code = fs.readFileSync(path.join(__dirname, '../js/pixel-music.js'), 'utf8');
const rootDir = path.resolve(__dirname, '..');
const catalog = D.createCatalog(sources);
let checks = 0;
function check(value, label) { assert.ok(value, label); checks++; }
function equal(actual, expected, label) { assert.deepEqual(actual, expected, label); checks++; }
const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

function environment(options = {}) {
    const handlers = {document: new Map(), window: new Map()}, players = [], appended = [], actions = [];
    let world = {active: false, mapId: null}, state = {}, opening = false, openingPlaying = false, battle = false;
    const plans = [];
    function listen(scope, type, handler) {
        const list = handlers[scope].get(type) || [];
        list.push(handler); handlers[scope].set(type, list);
    }
    class Audio {
        constructor() {
            this.paused = true; this.currentTime = 0; this.duration = 180; this.volume = 1;
            this.loop = false; this.playCalls = 0; this.pauseCalls = 0; this.srcChanges = 0;
            this._src = null; players.push(this);
        }
        get src() { return this._src; }
        set src(value) { this._src = value; this.srcChanges++; this.currentTime = 0; actions.push(['src', value]); }
        getAttribute(name) { return name === 'src' ? this._src : null; }
        pause() { this.paused = true; this.pauseCalls++; actions.push(['pause', this._src]); }
        play() {
            this.playCalls++; this.paused = false; actions.push(['play', this._src]);
            const plan = plans.shift();
            if (!plan) return Promise.resolve();
            if (plan.reject) {
                this.paused = true;
                return Promise.reject(Object.assign(new Error(plan.reject), {name: plan.reject}));
            }
            const src = this._src;
            return new Promise((resolve, reject) => {
                plan.resolve = resolve;
                plan.fail = name => {
                    if (this._src === src) this.paused = true;
                    reject(Object.assign(new Error(name), {name}));
                };
            });
        }
    }
    const document = {
        hidden: false,
        body: {append: node => appended.push(node)},
        addEventListener: (type, handler) => listen('document', type, handler)
    };
    const window = {
        Audio, PixelWorldData: D,
        PixelWorldBridge: {sources: () => sources, state: () => state},
        PixelWorld: {getSnapshot: () => world},
        PixelBattle: {get active() { return battle; }, get regionBoss() { return state.pixelBattle?.boss; }},
        PixelOpening: {get active() { return opening; }, get musicPlaying() { return openingPlaying; }},
        PixelSettings: {getSnapshot: () => options.settings || {masterVolume: 1, musicVolume: 0.4}},
        addEventListener: (type, handler) => listen('window', type, handler)
    };
    vm.runInNewContext(code, {window, document, Promise, Object, Number, Set}, {filename: 'pixel-music.js'});
    function emit(scope, type, details = {}) {
        for (const handler of handlers[scope].get(type) || []) handler({type, ...details});
    }
    emit('document', 'DOMContentLoaded');
    return {
        music: window.PixelMusic, document, players, appended, actions, plans, emit,
        snapshot: () => window.PixelMusic.getSnapshot(),
        gesture: (type = 'pointerdown', trusted = true) => emit('document', type, {isTrusted: trusted}),
        world: (mapId, active = true) => { world = {active, mapId}; window.PixelMusic.refresh(); },
        battle: (record, active = true) => { state.pixelBattle = record; battle = active; window.PixelMusic.refresh(); },
        opening: (active, playing = true) => { opening = active; openingPlaying = active && playing; window.PixelMusic.refresh(); }
    };
}

async function main() {
    const errors = [];
    const unhandled = error => errors.push(error);
    process.on('unhandledRejection', unhandled);
    try {
        const e = environment();
        const tracks = e.music.tracks;
        equal(Object.keys(tracks).length, 45, '45 music mappings');
        equal(new Set(Object.values(tracks)).size, 45, 'each mapping owns a distinct recording');
        equal(fs.readdirSync(path.join(rootDir, 'music', 'regions-v25')).filter(name => name.endsWith('.mp3')).sort(),
            Object.values(tracks).filter(f => f.startsWith('regions-v25/')).map(f => path.basename(f)).sort(),
            'all new region and boss recordings are mapped exactly once');
        for (const [key, file] of Object.entries(tracks)) {
            check(fs.statSync(path.join(rootDir, 'music', file)).size > 0, key + ': recording exists and is nonempty');
        }

        const fixed = {
            village: '青禾村｜《禾風初行》.mp3', town: '青雲城｜《青雲市聲》.mp3',
            'village/ore_stream': '礦溪村｜《石火溪聲》.mp3', 'village/red_maple': '赤楓村｜《楓影藥香》.mp3',
            'village/lantern_ferry': '渡燈村｜《岸燈未眠》.mp3', 'village/listening_cloud': '聽雲村｜《茶煙聽雲》.mp3',
            'village/star_ford': '星津村｜《星盤長夜》.mp3', 'village/returning_tide': '歸潮村｜《潮盡歸燈》.mp3',
            opening: '開場曲《仙途初啟》.mp3'
        };
        for (const [key, filename] of Object.entries(fixed)) equal(tracks[key], filename, key + ': correct named recording');
        for (const {id} of sources.regions) {
            equal(tracks[id], 'regions-v25/field-' + id + '.mp3', id + ' field');
            equal(tracks['boss/' + id], 'regions-v25/boss-' + id + '.mp3', id + ' boss');
        }
        for (const dungeon of Object.values(sources.dungeons))
            check(tracks['dungeon/' + dungeon.id].startsWith(dungeon.name + '｜'), dungeon.id + ': correct dungeon recording');
        for (const dungeon of Object.values(sources.timeDungeons))
            check(tracks['time/' + dungeon.id].startsWith(dungeon.name + '（' + dungeon.id + '）｜'), dungeon.id + ': correct time realm recording');
        for (const [id, name] of Object.entries({metal: '金行秘境', wood: '木行秘境', water: '水行秘境', fire: '火行秘境', earth: '土行秘境'}))
            check(tracks['element/' + id].startsWith(name + '｜'), id + ': correct elemental recording');
        equal(tracks.endless, '無盡塔｜《一階又一階》.mp3', 'tower recording');

        const expectedMap = entry => {
            if (entry.parentId) return expectedMap(catalog.get(entry.parentId));
            if (['dungeon', 'time', 'element'].includes(entry.kind)) return entry.kind + '/' + entry.sourceId;
            if (entry.kind === 'endless') return 'endless';
            return entry.id;
        };
        for (const entry of catalog.entries) {
            const expected = expectedMap(entry);
            check(Object.hasOwn(tracks, expected), entry.id + ': terminal scene has music');
            equal(e.music.resolveMap(entry.id), expected, entry.id + ': resolves catalogue mapping');
        }
        equal(catalog.entries.filter(entry => entry.kind === 'element').length, 75, 'all 75 elemental floors exercised');
        equal(catalog.entries.filter(entry => entry.kind === 'dungeon').length, 25, 'all 25 dungeon difficulties exercised');
        for (const floor of [1, 2, 30, 100, 9999])
            equal(e.music.resolveMap('endless/' + floor), 'endless', 'dynamic tower floor ' + floor);
        let longformRooms = 0;
        for (const campaign of longform.campaigns) for (const quest of campaign.quests) {
            for (let room = 0; room < quest.rooms.length; room++) {
                equal(e.music.resolveMap('longform/' + quest.id + '/' + room), e.music.resolveMap(quest.originId),
                    quest.id + '/' + room + ': authored investigation room inherits origin');
                longformRooms++;
            }
        }
        check(longformRooms > 0, 'authored longform scenes exercised');
        equal(e.music.resolveMap('unknown-map'), null, 'unknown map does not guess a recording');
        equal(e.players.length, 0, 'no player or playback before a gesture');
        e.gesture('click', false);
        equal(e.players.length, 0, 'synthetic clicks cannot unlock autoplay');
        e.gesture(); await flush();
        equal(e.players.length, 1, 'first trusted gesture creates one player');
        equal(e.snapshot().track, 'opening', 'menu uses opening theme');
        check(!e.snapshot().paused && e.snapshot().loop, 'menu recording plays with native looping');
        equal(e.players[0].preload, 'none', 'music streams on demand rather than preloading all tracks');

        const a = e.players[0];
        a.currentTime = 37;
        const initialPlays = a.playCalls, initialSources = a.srcChanges;
        e.gesture('keydown'); e.music.refresh(); await flush();
        equal([a.playCalls, a.srcChanges, a.currentTime], [initialPlays, initialSources, 37], 'same scene preserves music position and play request');
        const beforeSwitch = e.actions.length;
        e.world('village'); await flush();
        equal(e.snapshot().source, 'music/' + tracks.village, 'village selects the supplied village file');
        equal(a.currentTime, 0, 'new recording starts at its beginning');
        check(e.actions.slice(beforeSwitch).findIndex(action => action[0] === 'pause') <
            e.actions.slice(beforeSwitch).findIndex(action => action[0] === 'src'), 'previous recording pauses before source replacement');
        const room = catalog.entries.find(entry => entry.kind === 'interior' && entry.parentId === 'village');
        a.currentTime = 24; const villagePlays = a.playCalls;
        e.world(room.id); await flush();
        equal([a.currentTime, a.playCalls], [24, villagePlays], 'entering a village room continues the same recording');
        e.world('dungeon/exp/easy'); await flush();
        a.currentTime = 18; const dungeonPlays = a.playCalls;
        e.world('dungeon/exp/abyss'); await flush();
        equal([a.currentTime, a.playCalls], [18, dungeonPlays], 'difficulty changes preserve one dungeon track');
        equal(e.players.length, 1, 'map changes keep a single music player');
        equal(e.appended.length, 1, 'only one audio element is attached');

        e.world('village');
        for (const [challenge, expected] of [
            [{kind: 'dungeon', dungeonId: 'boss'}, 'dungeon/boss'],
            [{kind: 'timeDungeon', dungeonId: '庚申'}, 'time/庚申'],
            [{kind: 'fiveElement', realmId: 'water'}, 'element/water'],
            [{kind: 'tower'}, 'endless']
        ]) {
            e.battle({phase: 'combat', challenge, origin: {mapId: 'village'}, regionId: 'azure_foothills'}); await flush();
            equal(e.snapshot().track, expected, challenge.kind + ': direct challenge overrides underlying village');
            a.currentTime = 29; const combatPlays = a.playCalls;
            e.battle({phase: 'result', challenge, origin: {mapId: 'village'}, regionId: 'azure_foothills'}); await flush();
            equal([e.snapshot().track, a.currentTime, a.playCalls], [expected, 29, combatPlays], challenge.kind + ': result retains challenge recording');
            e.battle(null, false); await flush();
            equal(e.snapshot().track, 'village', challenge.kind + ': closing battle restores world music');
        }
        for (const {id} of sources.regions) {
            e.battle(null, false); e.world(id); await flush();
            a.currentTime = 17;
            e.battle({regionId: id}); await flush();
            equal(a.currentTime, 17, id + ' regular encounter continues');
            e.battle({regionId: id, boss: true}); await flush();
            equal(e.snapshot().track, 'boss/' + id, id + ' boss music');
            a.currentTime = 8;
            e.battle({regionId: id, phase: 'result'}); await flush();
            equal([e.snapshot().track, a.currentTime], [id, 17], id + ' resumes after boss');
        }
        e.battle({regionId: 'chaos_sea', origin: {mapId: 'chaos_sea'}}); await flush();
        equal(e.snapshot().track, 'chaos_sea', 'restored wild battle uses its region even if hidden world is village');
        const quest = longform.campaigns[0].quests.find(q => q.originId === 'village/ore_stream');
        e.battle({challenge: {kind: 'longform', mapId: 'longform/' + quest.id + '/0'}, origin: {mapId: 'village'}});
        equal(e.snapshot().track, 'village/ore_stream', 'investigation battle uses authored scene origin');
        e.battle({challenge: {kind: 'heart'}, origin: {mapId: 'nether_abyss'}});
        equal(e.snapshot().track, 'nether_abyss', 'other trials inherit original scene');
        e.battle(null, false); await flush();

        e.music.setVolumes({masterVolume: 0.5, musicVolume: 0.2, sfxVolume: 0}); await flush();
        equal(a.volume, 0.1, 'master and music volumes multiply independently of SFX mute');
        e.music.setVolumes({sfxVolume: 1});
        equal(a.volume, 0.1, 'SFX adjustment cannot change music volume');
        a.currentTime = 46;
        e.music.setVolumes({musicVolume: 0}); check(a.paused, 'music mute pauses playback');
        e.music.setVolumes({musicVolume: 0.2}); await flush();
        check(!a.paused && a.currentTime === 46, 'unmute resumes position');
        e.music.setVolumes({masterVolume: 0}); check(a.paused, 'master mute pauses music');
        e.music.setVolumes({masterVolume: 1}); await flush();
        e.music.setVolumes({masterVolume: NaN, musicVolume: '0.8'});
        equal(a.volume, 0.2, 'invalid settings do not alter gain');
        e.music.setVolumes({masterVolume: 2, musicVolume: -1}); equal(a.volume, 0, 'volume settings are clamped');
        e.music.setVolumes({masterVolume: 1, musicVolume: 0.4}); await flush();

        for (const [scope, off, on] of [['window', 'blur', 'focus'], ['window', 'pagehide', 'pageshow']]) {
            a.currentTime = 61;
            e.emit(scope, off); check(a.paused, off + ' pauses music');
            e.emit(scope, on); await flush();
            check(!a.paused && a.currentTime === 61, on + ' resumes same recording position');
        }
        e.document.hidden = true; e.emit('document', 'visibilitychange');
        check(a.paused, 'hidden page pauses music');
        e.gesture(); check(a.paused, 'hidden-page gesture cannot resume music');
        e.document.hidden = false; e.emit('document', 'visibilitychange'); await flush();
        check(!a.paused, 'visible page resumes music after prior trusted gesture');
        e.world(null, false); await flush(); a.currentTime = 75;
        e.opening(true); await flush();
        check(!a.paused && e.snapshot().track === 'opening', 'playing film uses the supplied opening music');
        equal(a.volume, 0.35, 'film uses opening volume rather than menu music volume');
        e.music.setVolumes({masterVolume: 0.5, openingVolume: 0.2, musicVolume: 0}); await flush();
        check(!a.paused && a.volume === 0.1, 'opening music has independent gain even when scene music is muted');
        e.music.setVolumes({openingVolume: 0}); check(a.paused, 'opening volume zero pauses film music');
        e.music.setVolumes({openingVolume: 0.35, masterVolume: 1, musicVolume: 0.4}); await flush();
        e.opening(true, false); check(a.paused, 'paused or muted film pauses opening music');
        e.gesture(); check(a.paused, 'other gestures cannot override an explicitly paused or muted film');
        e.opening(true); await flush();
        check(!a.paused && a.currentTime === 75, 'film resume continues current music position');
        e.opening(false); await flush();
        check(!a.paused && a.currentTime === 75 && a.volume === 0.4, 'closing film continues opening music at menu gain');

        const blocked = environment();
        blocked.plans.push({reject: 'NotAllowedError'}); blocked.gesture(); await flush();
        check(blocked.snapshot().blocked && blocked.snapshot().paused, 'autoplay rejection is tracked without throwing');
        blocked.gesture('click'); await flush();
        check(!blocked.snapshot().blocked && !blocked.snapshot().paused, 'later trusted click retries rejected autoplay');

        const racing = environment(), old = {}, next = {};
        racing.plans.push(old); racing.gesture();
        check(racing.snapshot().pending, 'first play promise is pending');
        racing.plans.push(next); racing.world('village');
        old.fail('NotAllowedError'); await flush();
        check(racing.snapshot().pending && !racing.snapshot().blocked && racing.snapshot().track === 'village',
            'stale rejected play cannot mutate current track state or clear its pending request');
        next.resolve(); await flush();
        check(!racing.snapshot().pending && !racing.snapshot().paused, 'new track play completes normally');
        const pending = {};
        racing.plans.push(pending); racing.world('town'); racing.emit('window', 'blur');
        pending.resolve(); await flush();
        check(racing.snapshot().paused && !racing.snapshot().pending, 'late promise resolution cannot resume a blurred page');
        racing.emit('window', 'focus'); await flush();
        check(!racing.snapshot().paused, 'focus resumes after late promise completion');
        equal(racing.players.length, 1, 'rapid switching never creates additional players');

        const failed = environment();
        failed.plans.push({reject: 'NotSupportedError'}); failed.gesture(); await flush();
        check(failed.snapshot().failed && failed.snapshot().paused, 'invalid-media rejection remains contained');
        const failedCalls = failed.players[0].playCalls; failed.music.refresh(); failed.gesture(); await flush();
        equal(failed.players[0].playCalls, failedCalls, 'failed media is not retried in a busy loop');
        failed.world('village'); await flush();
        check(!failed.snapshot().failed && !failed.snapshot().paused, 'another valid scene can play after media failure');
        const unknown = environment(); unknown.world('unknown-map'); unknown.gesture();
        equal(unknown.players.length, 0, 'unknown map remains silent rather than playing unrelated music');
        const muted = environment({settings: {masterVolume: 0, musicVolume: 0.4}}); muted.gesture();
        equal(muted.players.length, 0, 'saved master mute prevents startup playback');
        await new Promise(resolve => setImmediate(resolve));
        equal(errors, [], 'playback rejection paths emit no unhandled promise rejection');
        console.log('PASS pixel music core ' + checks + ' checks (' + longformRooms + ' investigation rooms)');
    } finally {
        process.off('unhandledRejection', unhandled);
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

