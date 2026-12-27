(function (root) {
    'use strict';

    const tracks = Object.freeze({
            "opening": "開場曲《仙途初啟》.mp3",
            "village": "青禾村｜《禾風初行》.mp3",
            "town": "青雲城｜《青雲市聲》.mp3",
            "village/ore_stream": "礦溪村｜《石火溪聲》.mp3",
            "village/red_maple": "赤楓村｜《楓影藥香》.mp3",
            "village/lantern_ferry": "渡燈村｜《岸燈未眠》.mp3",
            "village/listening_cloud": "聽雲村｜《茶煙聽雲》.mp3",
            "village/star_ford": "星津村｜《星盤長夜》.mp3",
            "village/returning_tide": "歸潮村｜《潮盡歸燈》.mp3",
            "azure_foothills": "regions-v25/field-azure_foothills.mp3",
            "boss/azure_foothills": "regions-v25/boss-azure_foothills.mp3",
            "blackstone_cavern": "regions-v25/field-blackstone_cavern.mp3",
            "boss/blackstone_cavern": "regions-v25/boss-blackstone_cavern.mp3",
            "scarlet_forest": "regions-v25/field-scarlet_forest.mp3",
            "boss/scarlet_forest": "regions-v25/boss-scarlet_forest.mp3",
            "nether_abyss": "regions-v25/field-nether_abyss.mp3",
            "boss/nether_abyss": "regions-v25/boss-nether_abyss.mp3",
            "celestial_expanse": "regions-v25/field-celestial_expanse.mp3",
            "boss/celestial_expanse": "regions-v25/boss-celestial_expanse.mp3",
            "tribulation_ruins": "regions-v25/field-tribulation_ruins.mp3",
            "boss/tribulation_ruins": "regions-v25/boss-tribulation_ruins.mp3",
            "stellar_road": "regions-v25/field-stellar_road.mp3",
            "boss/stellar_road": "regions-v25/boss-stellar_road.mp3",
            "grand_void_court": "regions-v25/field-grand_void_court.mp3",
            "boss/grand_void_court": "regions-v25/boss-grand_void_court.mp3",
            "nine_heavens_domain": "regions-v25/field-nine_heavens_domain.mp3",
            "boss/nine_heavens_domain": "regions-v25/boss-nine_heavens_domain.mp3",
            "chaos_sea": "regions-v25/field-chaos_sea.mp3",
            "boss/chaos_sea": "regions-v25/boss-chaos_sea.mp3",
            "dungeon/exp": "修煉之地｜《凝息問道》.mp3",
            "dungeon/gold": "靈石洞府｜《靈礦藏光》.mp3",
            "dungeon/equipment": "古仙遺跡｜《古陣甦醒》.mp3",
            "dungeon/material": "靈材秘境｜《百靈流轉》.mp3",
            "dungeon/boss": "魔尊仙府｜《魔府禁門》.mp3",
            "time/甲子": "初始秘境（甲子）｜《一炁初生》.mp3",
            "time/戊辰": "修煉洞府（戊辰）｜《厚土守心》.mp3",
            "time/庚申": "劍塚秘境（庚申）｜《萬劍藏鋒》.mp3",
            "time/壬子": "靈泉秘境（壬子）｜《泉心映月》.mp3",
            "time/丙午": "火域試煉（丙午）｜《烈焰試心》.mp3",
            "element/metal": "金行秘境｜《金罡列陣》.mp3",
            "element/wood": "木行秘境｜《青藤生陣》.mp3",
            "element/water": "水行秘境｜《玄潮暗流》.mp3",
            "element/fire": "火行秘境｜《赤爐不息》.mp3",
            "element/earth": "土行秘境｜《山鎮八荒》.mp3",
            "endless": "無盡塔｜《一階又一階》.mp3"
    });
    const volumes = {masterVolume: 1, musicVolume: 0.4, openingVolume: 0.35};
    let catalog, audio, track = null, unlocked = false, blurred = false, suspended = false;
    let interruptedField = null;
    let pending = false, request = 0, blocked = false, failed = false;

    function resolveMap(mapId) {
        const seen = new Set();
        while (mapId && !seen.has(mapId)) {
            seen.add(mapId);
            if (Object.hasOwn(tracks, mapId)) return mapId;
            const entry = catalog?.get(mapId);
            if (!entry) return null;
            if (entry.kind === 'dungeon' || entry.kind === 'time' || entry.kind === 'element') {
                const key = entry.kind + '/' + entry.sourceId;
                return Object.hasOwn(tracks, key) ? key : null;
            }
            if (entry.kind === 'endless') return 'endless';
            mapId = entry.parentId;
        }
        return null;
    }

    function sceneTrack() {
        if (root.PixelOpening?.active) return 'opening';
        const world = root.PixelWorld?.getSnapshot();
        const state = root.PixelWorldBridge?.state();
        if (root.PixelBattle?.active) {
            const battle = state?.pixelBattle, challenge = battle?.challenge;
            const bossKey = 'boss/' + battle?.regionId;
            if (!challenge && root.PixelBattle.regionBoss && Object.hasOwn(tracks, bossKey)) return bossKey;
            let key;
            if (challenge?.kind === 'dungeon') key = 'dungeon/' + challenge.dungeonId;
            else if (challenge?.kind === 'timeDungeon') key = 'time/' + challenge.dungeonId;
            else if (challenge?.kind === 'fiveElement') key = 'element/' + challenge.realmId;
            else if (challenge?.kind === 'tower') key = 'endless';
            else if (challenge?.kind === 'longform') key = resolveMap(challenge.mapId);
            if (key && Object.hasOwn(tracks, key)) return key;
            // Other trials inherit their origin; wild encounters retain the region music.
            return resolveMap(challenge ? battle?.origin?.mapId : battle?.regionId) ||
                resolveMap(world?.mapId) || resolveMap(battle?.origin?.mapId);
        }
        if (world?.active) return resolveMap(world.mapId);
        return 'opening';
    }

    function volume() {
        return volumes.masterVolume * (root.PixelOpening?.active ? volumes.openingVolume : volumes.musicVolume);
    }

    function canPlay() {
        return unlocked && !suspended && !document.hidden && !blurred &&
            (!root.PixelOpening?.active || root.PixelOpening.musicPlaying) && volume() > 0 && !!track;
    }

    function pause() {
        request++;
        pending = false;
        audio?.pause();
    }

    function sync() {
        if (audio) audio.volume = volume();
        if (!canPlay()) { pause(); return; }
        if (!audio) {
            audio = new root.Audio();
            audio.id = 'pixel-bgm';
            audio.hidden = true;
            audio.loop = true;
            audio.preload = 'none';
            document.body.append(audio);
        }
        const src = 'music/' + tracks[track];
        if (audio.getAttribute('src') !== src) {
            pause();
            audio.src = src;
            if (interruptedField?.key === track) {
                audio.currentTime = interruptedField.time;
                interruptedField = null;
            }
            failed = false;
            blocked = false;
        }
        audio.volume = volume();
        if (pending || !audio.paused || failed) return;
        const current = ++request;
        pending = true;
        // Only one streamed element exists; old play promises never restart old tracks.
        Promise.resolve(audio.play()).then(() => {
            if (current === request) blocked = false;
        }).catch(error => {
            if (current !== request || error.name === 'AbortError') return;
            blocked = error.name === 'NotAllowedError';
            failed = !blocked;
        }).finally(() => {
            if (current === request) pending = false;
        });
    }

    function refresh() {
        if (!catalog && root.PixelWorldData && root.PixelWorldBridge)
            catalog = root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources());
        const next = sceneTrack();
        const region = next?.startsWith('boss/') ? next.slice(5) : next;
        // Towns and villages have no field ambience, only the sound of their mild weather.
        const here = root.PixelWorld?.getSnapshot?.(), mild = here?.active && root.PixelWeather?.gentle?.(here.mapId) ? here.mapId : null;
        root.PixelAudio?.setAmbience?.(Object.hasOwn(tracks, 'boss/' + region) ? region : mild,
            !!root.PixelBattle?.active);
        if (next !== track) {
            if (next === 'boss/' + track && audio?.getAttribute('src') === 'music/' + tracks[track]) {
                interruptedField = {key: track, time: audio.currentTime};
            } else if (next !== interruptedField?.key) interruptedField = null;
            pause(); track = next; failed = false; blocked = false;
        }
        sync();
    }

    function setVolumes(settings = {}) {
        for (const key of Object.keys(volumes)) {
            if (Number.isFinite(settings[key])) volumes[key] = Math.max(0, Math.min(1, settings[key]));
        }
        sync();
    }

    function unlock(event) {
        if (!event.isTrusted || document.hidden || blurred) return;
        unlocked = true;
        root.PixelOpening?.unlockMusic?.(event);
        refresh();
    }

    root.PixelMusic = {
        tracks, resolveMap, refresh, setVolumes, unlock,
        getSnapshot: () => ({
            track, source: track ? 'music/' + tracks[track] : null, unlocked, blocked, failed,
            paused: !audio || audio.paused, loop: audio ? audio.loop : true,
            currentTime: audio?.currentTime || 0, duration: Number.isFinite(audio?.duration) ? audio.duration : null,
            volume: volume(), pending
        })
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
    // Touch-end/click can unlock media on browsers which reject touch-start playback.
    document.addEventListener('click', unlock, true);
    document.addEventListener('visibilitychange', refresh);
    root.addEventListener('blur', () => { blurred = true; sync(); });
    root.addEventListener('focus', () => { blurred = false; refresh(); });
    root.addEventListener('pagehide', () => { suspended = true; pause(); });
    root.addEventListener('pageshow', () => { suspended = false; refresh(); });
    document.addEventListener('DOMContentLoaded', () => {
        setVolumes(root.PixelSettings?.getSnapshot());
        refresh();
    });
})(window);

