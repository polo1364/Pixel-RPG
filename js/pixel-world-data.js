(function (root) {
    'use strict';

    const TILE = 32;
    const S = root.PixelSettlements || require('./pixel-settlements.js');
    const G = root.PixelGatekeepers || require('./pixel-gatekeepers.js');
    const W = root.PixelWorldLife || require('./pixel-world-life.js');
    const F = root.PixelMapFeatures || require('./pixel-map-features.js');
    const V = root.PixelVillageDesigns || require('./pixel-village-designs.js');
    const BUILDINGS = {
        village: [
            ['inn',10,22,'青禾客舍','inn','save'], ['elder',11,9,'村長家','study','stats'],
            ['herbalist',26,9,'百草藥鋪','herbs','shop'], ['smith',39,26,'爐火鐵匠鋪','forge','character'],
        ],
        town: [
            ['supplies',12,17,'青雲補給所','herbs','shop'], ['archive',22,17,'聽風藏書閣','study','skills'],
            ['curios',33,16,'問玉齋','gallery','stats'], ['collection',44,17,'百器堂','gallery','character'],
            ['inn',12,25,'雲來客棧','inn','save'], ['residence',22,24,'青石居','home','save'],
            ['workshop',33,25,'鑄雲工坊','forge','character'], ['hall',44,26,'修習堂','study','skills'],
        ],
    };
    const REGION_STYLES = [
        ['jade', '竹林茶亭', '山門石橋', 0], ['stone', '玄晶礦脈', '石窟遺門', 1],
        ['autumn', '赤霞神木', '古林祭壇', 2], ['nether', '忘川渡口', '冥燈石陣', 3],
        ['cloud', '凌風亭', '巡天石臺', 4], ['ruin', '殘仙碑林', '劫火遺壇', 5],
        ['star', '觀星臺', '星河渡橋', 6], ['court', '玉階仙闕', '太虛庭園', 7],
        ['gold', '龍脊神壇', '九霄天門', 8], ['chaos', '界海殘碑', '混沌裂隙', 9],
    ];
    const PALETTES = {
        jade: ['#636f57', '#899372', '#c5b299', '#666b67', '#668594', '#c1d1cd', '#c8b89a'],
        stone: ['#56535a', '#76727a', '#aaa096', '#46444e', '#596f81', '#a6b8c3', '#b1c4cd'],
        autumn: ['#79664e', '#a08460', '#c9a17e', '#63514c', '#6e8385', '#c4cdc0', '#d2946f'],
        nether: ['#45404f', '#655c6c', '#91858f', '#302c3b', '#635c80', '#aba0bb', '#bcb0c8'],
        cloud: ['#828d89', '#a8b1a3', '#d9d0c1', '#989da5', '#91a7b7', '#dce4e5', '#e4cec0'],
        ruin: ['#665a57', '#897469', '#b8a08a', '#514950', '#956653', '#c99c7b', '#cdb296'],
        star: ['#424a62', '#68738b', '#a3a8bd', '#32394e', '#65789b', '#b6c5df', '#cbd4e4'],
        court: ['#7a8780', '#a3afa2', '#d7d0c6', '#8d8a97', '#809da7', '#d2dfd9', '#e1c9b7'],
        gold: ['#847960', '#aca080', '#d5bf9c', '#918478', '#819aa4', '#cfdedb', '#e0b48e'],
        chaos: ['#4e465c', '#746780', '#b1a0b3', '#383144', '#897799', '#c5b7d0', '#d6b9cd'],
        fire: ['#77584c', '#a27158', '#c79b7e', '#5c4651', '#ab6750', '#dfac8c', '#e7bea0'],
        water: ['#637d86', '#8a9da5', '#c0c9c6', '#5d6277', '#7c9fb8', '#c5dce0', '#dae7e8'],
        wood: ['#68725b', '#929977', '#b7ad8f', '#576252', '#819489', '#c6d0b9', '#d0c3a1'],
        earth: ['#88735f', '#ae977a', '#ccb295', '#6d5c53', '#949587', '#cecbc0', '#e2cdb5'],
        metal: ['#777b80', '#a0a6a5', '#cdcbc3', '#565b67', '#98aebc', '#d4dfe1', '#e0d3c8'],
    };

    function cleanName(value) { return String(value).replace(/^[^\p{L}\p{N}]+/u, ''); }
    function hash(value) {
        let result = 2166136261;
        for (const c of String(value)) result = Math.imul(result ^ c.charCodeAt(0), 16777619);
        return result >>> 0;
    }
    function random(seed) {
        return function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    }

    function createCatalog(sources) {
        const entries = [];
        const byId = new Map();
        function add(entry) { entries.push(entry); byId.set(entry.id, entry); return entry; }
        add({id: 'village', name: '青禾村', kind: 'village', theme: 'wood', group: '新手村', index: 0});
        add({id: 'town', name: '青雲城', kind: 'town', theme: 'jade', group: '城鎮', index: 0});
        for (const v of S.villages) {
            const parentId=`village/${v.id}`, index=sources.regions.findIndex(r=>r.id===v.region);
            add({id:parentId,name:v.name,kind:'village',theme:v.theme,group:'行旅村落 · 安全區',index,regionId:v.region});
            for (const [key,x,y,name,roomType,service] of v.buildings.filter(b=>b[0]==='home'))
                add({id:`interior/${parentId}/${key}`,name,kind:'interior',theme:v.theme,group:'室內 · 安全區',parentId,door:{x,y:y+1},roomType,service,index,regionId:v.region});
        }
        for (const [parentId, buildings] of Object.entries(BUILDINGS)) for (const [key,x,y,name,roomType,service] of buildings.filter(b=>['elder','residence','curios'].includes(b[0]))) {
            add({id:`interior/${parentId}/${key}`, name, kind:'interior', theme:'wood', group:'室內 · 安全區',
                parentId, door:{x,y:y+1}, roomType, service});
        }
        for(const settlement of V.settlements)for(const building of settlement.buildings){
            const parent=byId.get(settlement.mapId);
            add({id:building.roomId,name:building.name,kind:'interior',theme:settlement.theme,group:'室內 · 安全區',
                parentId:settlement.mapId,door:{...building.door},roomType:building.roomType,service:building.service,
                serviceGroup:building.serviceGroup,villageDesign:true,index:parent.index,regionId:parent.regionId});
        }
        sources.regions.forEach((region, index) => add({
            id: region.id, name: region.name, kind: 'region', theme: REGION_STYLES[index][0],
            group: '山海十境', index, landmarks: REGION_STYLES[index].slice(1, 3),
        }));
        const themes = {exp: 'jade', gold: 'stone', equipment: 'ruin', material: 'wood', boss: 'nether'};
        Object.values(sources.dungeons).forEach(dungeon => {
            Object.entries(dungeon.difficulties).forEach(([difficulty, rule]) => add({
                id: `dungeon/${dungeon.id}/${difficulty}`, name: `${dungeon.name} · ${rule.name}`,
                shortName: dungeon.name, kind: 'dungeon', group: '一般副本', theme: themes[dungeon.id] || 'ruin',
                sourceId: dungeon.id, difficulty, rule,
            }));
        });
        Object.values(sources.timeDungeons).forEach((dungeon, index) => add({
            id: `time/${dungeon.id}`, name: dungeon.name, kind: 'time', group: '時辰秘境',
            sourceId: dungeon.id, theme: ['jade', 'earth', 'metal', 'water', 'fire'][index], rule: dungeon,
        }));
        Object.values(sources.elements).forEach(realm => {
            Object.values(realm.constellations).forEach(constellation => {
                constellation.floors.forEach((floor, floorIndex) => add({
                    id: `element/${realm.id}/${floor.floor}`, name: `${cleanName(realm.name)} · 第 ${floor.floor} 層`,
                    shortName: cleanName(realm.name), kind: 'element', group: '五行秘境', theme: realm.id,
                    sourceId: realm.id, constellationId: constellation.id, floor: floor.floor, floorIndex,
                    rule: {...floor, level: Math.max(floor.level, constellation.unlockLevel)},
                }));
            });
        });
        add({id: 'endless/1', name: '無盡挑戰塔 · 第 1 層', shortName: '無盡挑戰塔',
            kind: 'endless', group: '無盡挑戰', theme: 'gold', floor: 1});
        function get(id) {
            if (byId.has(id)) return byId.get(id);
            const match = /^endless\/(\d+)$/.exec(id);
            const floor = match && Number(match[1]);
            if (floor && Number.isSafeInteger(floor)) return {...byId.get('endless/1'), id, floor,
                name: `無盡挑戰塔 · 第 ${floor} 層`, theme: ['gold', 'court', 'star'][(floor - 1) % 3]};
            return (root.PixelLongformData || require('./pixel-longform-data.js')).scene(id);
        }
        return {entries, get, sources};
    }

    function quotaStillActive(a, b) {
        const left = new Date(a), right = new Date(b);
        return left.setHours(0,0,0,0) >= right.setHours(0,0,0,0);
    }
    function dailyCount(record, now) {
        if (!record) return 0;
        return !record.lastReset || quotaStillActive(record.lastReset, now) ? Number(record.dailyCount) || 0 : 0;
    }
    function checkAccess(entry, state, context) {
        if (!entry) return {allowed: false, reason: '地圖不存在'};
        const player = state?.player;
        if (!player?.class) return {allowed: false, reason: '請先建立或載入角色'};
        const no = reason => ({allowed: false, reason});
        const yes = {allowed: true, reason: '入口已開放'};
        if(entry.chronicle)return (root.PixelLongformSystem || require('./pixel-longform-system.js')).mapAccess(state,entry)?yes:no('請先接取本職業的續作委託');
        const level = Number(player.level) || 0;
        const ap = Number(player.ap) || 0;
        const now = context.now ?? Date.now();
        if (entry.regionId) {
            const required=context.regionUnlockLevel(entry.index,state.iteration?.count||0);
            return level>=required?yes:no(`需要等級 ${required}`);
        }
        if (['town','village','interior'].includes(entry.kind)) return yes;
        if (entry.kind === 'region') {
            const required = context.regionUnlockLevel(entry.index, state.iteration?.count || 0);
            return level >= required ? yes : no(`需要等級 ${required}`);
        }
        if (entry.kind === 'endless') {
            if (level < 30 && !state.endlessMode?.unlocked) return no('需要等級 30 解鎖無盡挑戰塔');
            const endless = state.endlessMode || {};
            const daily = endless.dailyEntered && (endless.lastReset ? quotaStillActive(endless.lastReset, now)
                : !endless.lastEntryDate || quotaStillActive(endless.lastEntryDate+'T00:00:00', now));
            if (daily) return no('今日已進入無盡挑戰');
            if (ap < 10) return no('體力不足（需要 10 點）');
            const checkpoint = Math.max(1, Number(endless.checkpoint) || 1);
            if (entry.floor !== 1 && entry.floor !== checkpoint) return no(`目前可用起始層：1、${checkpoint}`);
            return yes;
        }
        const rule = entry.kind === 'dungeon' && root.ClassTalentSystems
            ? root.ClassTalentSystems.dungeon(state, entry.difficulty, entry.rule) : entry.rule;
        if (level < (rule.level || 0)) return no(`需要等級 ${rule.level}`);
        const requiredAp = rule.ap ?? rule.apCost ?? 0;
        if (ap < requiredAp) return no(`體力不足（需要 ${requiredAp} 點）`);
        if (entry.kind === 'dungeon') {
            const record = state.dungeons?.records?.[`${entry.sourceId}_${entry.difficulty}`];
            if (dailyCount(record, now) >= rule.dailyLimit) return no('今日挑戰次數已用完');
        }
        if (entry.kind === 'time') {
            if (dailyCount(state.timeCycleDungeons?.records?.[entry.sourceId], now) >= rule.dailyLimit) return no('今日挑戰次數已用完');
            if (context.cycleName !== rule.cycleName) return no(`需於 ${rule.cycleName} 時進入（目前 ${context.cycleName}）`);
        }
        return yes;
    }

    // Hand-edited outdoor maps (Tiled → tools/tiled-import.cjs). Only terrain and loose scenery are replaced;
    // portals, buildings, landmarks and their safety passes below stay owned by this generator.
    const AUTHORED_TILES = {g:'grass', p:'path', s:'stone', w:'water', b:'bridge', W:'wall', x:'solid'};
    if (!root.PixelWorldAuthored && typeof require === 'function') { try { require('./pixel-world-authored.js'); } catch (error) { /* optional */ } }
    function authoredFor(entry, width, height) {
        const a = root.PixelWorldAuthored?.maps?.[entry.id];
        return a && a.rows?.length === height && a.rows.every(r => r.length === width) ? a : null;
    }
    function isScenery(p) { return !p.entrance && !p.buildingArt; }

    const roadExit = S.roadExit;
    const Decor = root.PixelRoomDecor || (typeof require === 'function' ? require('./pixel-room-decor.js') : null);
    function furnish(room){
        const actor=V.roomFor(room.id)?.actor;
        return Decor?Decor.dress(room,[...W.ambient(room),...(actor?[actor]:[])]):room;
    }
    function makeMap(entry, catalog, options) {
        if (entry.kind === 'interior') {
            const room=makeInterior(entry);
            if(entry.chronicle){
                // Story rooms place their doors, clues and witnesses first; furnishing then works around them.
                const Scenes=root.PixelLongformScenes || require('./pixel-longform-scenes.js'),scene=Scenes.decorate(room);
                return Decor?Decor.dress(scene,Scenes.people(scene)):scene;
            }
            return entry.id.startsWith('longform/')?room:furnish(entry.villageDesign?room:W.decorate(room));
        }
        const villageDesign=V.settlementFor(entry.id);
        const width = villageDesign?.width || (entry.kind === 'town' ? 56 : 48);
        const height = villageDesign?.height || (entry.kind === 'town' ? 42 : 36);
        const seed = hash(entry.kind === 'dungeon' ? entry.sourceId : entry.id);
        const rng = random(seed);
        const tiles = Array.from({length: height}, () => Array(width).fill('grass'));
        const props = [], portals = [], landmarks = [], stations = [], reserved = new Set();
        const mid = entry.kind==='town'?28:Math.floor(width / 2);
        const spawn = entry.kind === 'village' ? {x: S.village(entry.id)?24:12, y: 25} : {x: mid, y: entry.kind === 'town' ? 28 : height - 7};
        const put = (x, y, tile) => { if (x >= 0 && y >= 0 && x < width && y < height) tiles[y][x] = tile; };
        function rect(x, y, w, h, tile) { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(xx, yy, tile); }
        function path(points, radius = 1) {
            for (let i = 1; i < points.length; i++) {
                let [x, y] = points[i - 1]; const [tx, ty] = points[i];
                const dx = Math.abs(tx - x), dy = Math.abs(ty - y), sx = Math.sign(tx - x), sy = Math.sign(ty - y);
                let error = dx - dy;
                function mark() {
                    for (let yy = y - radius; yy <= y + radius; yy++) for (let xx = x - radius; xx <= x + radius; xx++) {
                        if (xx < 2 || yy < 2 || xx >= width - 2 || yy >= height - 2) continue;
                        if (tiles[yy][xx] !== 'bridge') put(xx, yy, tiles[yy][xx] === 'water' ? 'bridge' : 'path');
                        reserved.add(`${xx},${yy}`);
                    }
                }
                mark();
                while (x !== tx || y !== ty) {
                    const twice = 2 * error;
                    if (twice > -dy) {error -= dy; x += sx;}
                    if (twice < dx) {error += dx; y += sy;}
                    mark();
                }
            }
        }
        function connectPoint(x, y) {
            let closest = [spawn.x, spawn.y], distance = Infinity;
            for (const point of reserved) {
                const [px, py] = point.split(',').map(Number), candidate = Math.abs(x - px) + Math.abs(y - py);
                if (candidate < distance) {distance = candidate; closest = [px, py];}
            }
            path([closest, [x, y]], 1);
        }
        function prop(x, y, sprite, size = 3, solid = true) {
            const item={x, y, sprite, size, solid};
            props.push(item);
            if (solid) {
                put(x, y, 'solid');
                if (sprite === 9) for (let yy = y - 1; yy <= y; yy++) for (let xx = x - 1; xx <= x + 1; xx++) {
                    if (!reserved.has(`${xx},${yy}`)) put(xx, yy, 'solid');
                }
            }
            return item;
        }
        function portal(id, label, x, y, target, group, landmark = null) {
            const point={id, label, x, y, target, group};
            if(landmark){point.landmark=landmark;point.guardianGroup=id;}
            portals.push(point);
            if (entry.kind === 'town') path([[spawn.x, spawn.y], [x, spawn.y], [x, y]], 1);
            else connectPoint(x, y);
            if(group!=='travel')prop(x, y - 1, landmark?.sprite ?? (group === 'endless' ? 12 : target === 'town' ? 10 : 13), landmark ? 4.4 : 3.2, false).entrance={x,y};
            if(group==='longform')props.at(-1).portalArray=true;
        }
        function road(id, label, x, y, target, edge) {
            connectPoint(x, y);
            const horizontal = edge === 'left' || edge === 'right';
            const end = horizontal ? [edge === 'left' ? 0 : width - 1, y] : [x, edge === 'up' ? 0 : height - 1];
            path([[x, y], end], 1);
            // Open the boundary only across the three-tile road; surrounding edges stay solid.
            for (let depth = 0; depth < 3; depth++) for (let lane = -1; lane <= 1; lane++) {
                const px = horizontal ? end[0] + (edge === 'left' ? depth : -depth) : end[0] + lane;
                const py = horizontal ? end[1] + lane : end[1] + (edge === 'up' ? depth : -depth);
                put(px, py, 'path'); reserved.add(`${px},${py}`);
            }
            portals.push({id, label, x: end[0], y: end[1], target, road: true, edge});
        }
        function linked(id, label, target) {
            const {edge, at} = roadExit(entry.id, target), horizontal = edge === 'left' || edge === 'right';
            road(id, label, horizontal ? (edge === 'left' ? 5 : width - 6) : at, horizontal ? at : (edge === 'up' ? 5 : height - 6), target, edge);
        }
        rect(0, 0, width, 2, 'wall'); rect(0, height - 2, width, 2, 'wall');
        rect(0, 0, 2, height, 'wall'); rect(width - 2, 0, 2, height, 'wall');

        const settlement=S.village(entry.id);
        if (settlement) {
            // Fixed village landmarks and roads; seeded dressing stays off the routes.
            if(settlement.layout==='mine') {rect(3,3,10,5,'wall');rect(35,4,9,8,'wall');rect(17,6,15,5,'stone');}
            if(settlement.layout==='grove') {rect(17,5,15,6,'stone');prop(24,7,2,5,false);}
            if(settlement.layout==='ferry') {rect(33,3,4,30,'water');rect(36,12,9,6,'stone');}
            if(settlement.layout==='terrace') {rect(4,4,40,7,'stone');rect(4,26,40,6,'stone');}
            if(settlement.layout==='observatory') {rect(18,4,13,7,'stone');rect(6,29,36,3,'stone');prop(30,8,11,3,false);}
            if(settlement.layout==='shore') {rect(3,29,42,4,'water');rect(30,5,12,10,'stone');}
            path([[12,25],[24,25],[24,18],[24,12],[16,12]],1);
            path([[10,18],[43,18]],1);rect(21,16,7,6,'stone');
            for(const [key,x,y,name] of settlement.buildings.filter(b=>b[0]==='home')) {
                path([[24,18],[24,y+4],[x,y+4],[x,y+1]],1);
                prop(x,y,9,4.5).entrance={x,y:y+1};path([[x,y+3],[x,y+1]],0);
                portals.push({id:`door:${key}`,label:`進入${name}`,x,y:y+1,target:`interior/${entry.id}/${key}`,door:true});
                landmarks.push({x,y:y+3,name});
            }
            const region=catalog.get(settlement.region);
            linked('gate',`前往${region.name}`,region.id);
            landmarks.push({x:16,y:12,name:settlement.local[1]+'的歇腳處'});
        } else if (entry.kind === 'village') {
            // A quiet hamlet: guesthouse in the west, ancient tree in the north,
            // workshops beside the square, and a stream crossed by the east road.
            for (let y = 2; y < height - 2; y++) rect(32 + Math.floor(Math.sin(y / 6)), y, 3, 1, 'water');
            path([[12, 25], [24, 25], [24, 12], [12, 12]], 1);
            path([[12, 25], [12, 18], [24, 18], [40, 18], [43, 18]], 1);
            path([[24, 25], [24, 30], [40, 30], [40, 18]], 1);
            rect(20, 16, 9, 6, 'stone');
            BUILDINGS.village.filter(b=>b[0]==='elder').forEach(([key, x, y, name]) => {
                path([[x, y + 3], [x, y + 4], [24, y + 4], [24, 18]], 1);
                prop(x, y, 9, 4.5).entrance={x,y:y+1};
                path([[x,y+3],[x,y+1]],0);
                portals.push({id:`door:${key}`,label:`進入${name}`,x,y:y+1,target:`interior/village/${key}`,door:true});
                landmarks.push({x, y: y + 3, name});
            });
            rect(5, 28, 12, 5, 'stone');
            path([[12, 25], [12, 30]], 1);
            landmarks.push({x: 12, y: 30, name: '演武場'}, {x: 24, y: 18, name: '青禾廣場'});
            prop(20, 7, 0, 6, true);
            landmarks.push({x: 20, y: 10, name: '鎮界古樹 · 靈光沉寂'});
            [[8, 29], [15, 29]].forEach(([x, y]) => prop(x, y, 8, 1.5, true));
            linked('gate', '前往青雲山麓', catalog.sources.regions[0].id);
            landmarks.push({x: 40, y: 18, name: '青禾村口'});
        } else if (entry.kind === 'town') {
            rect(6, 5, width - 12, height - 10, 'stone');
            path([[mid, height - 6], [mid, 6]], 2);
            path([[7, 13], [width - 8, 13], [width - 8, 30], [7, 30], [7, 13]], 1);
            road('gate', '青雲山麓', mid, 5, catalog.sources.regions[0].id, 'up');
            const groups = [
                ['dungeon:exp', '一般副本', 17, 9, 'dungeon', {sprite:10,color:'#d6ac73',symbol:'副',caption:'五種試煉 · 各五階難度'}],
                ['element:metal', '五行秘境', 38, 9, 'element', {sprite:6,color:'#a9c895',symbol:'五',caption:'金木水火土 · 各十五層'}],
                ['time', '時辰秘境', 48, 20, 'time', {sprite:11,color:'#c6afdc',symbol:'時',caption:'依干支時辰開放'}],
                ['endless', '無盡挑戰塔', 38, 20, 'endless', {sprite:12,color:'#e0b779',symbol:'塔',caption:'逐層挑戰 · 檢查點'}],
            ];
            groups.forEach(([id, label, x, y, group, landmark]) => portal(id, label, x, y, null, group, landmark));
            // Street blocks and gardens occupy the spaces between the portal avenues.
            BUILDINGS.town.filter(b=>['residence','curios'].includes(b[0])).forEach(([key, x, y, name]) => {
                prop(x, y, 9, 5).entrance={x,y:y+1};
                prop(x - 2, y + 2, 0, 3.2);
                prop(x + 2, y + 1, 1, 2.6);
                path([[x,y+3],[x,y+1]],0);
                portals.push({id:`door:${key}`,label:`進入${name}`,x,y:y+1,target:`interior/town/${key}`,door:true});
            });
            [[11, 6], [22, 7], [33, 7], [44, 6], [12, 32], [23, 32], [33, 33], [43, 34]].forEach(([x, y]) => {
                prop(x, y, 8, 3.5, false);
                prop(x + 2, y, 0, 3, false);
            });
            landmarks.push({x: mid, y: height - 8, name: '青雲廣場'});
            const classes = catalog.sources.classes || [];
            classes.forEach((name, i) => {
                const x = 12 + (i % 5) * 7, y = 36 + Math.floor(i / 5) * 2;
                path([[mid, spawn.y], [x, spawn.y], [x, y]], 0);
                landmarks.push({x, y, name: `${name} · 故事預留`});
                prop(x, y - 1, 6, 1.4, false);
            });
        } else {
            // Each region has authored anchors; the seeded details never alter its routes.
            const layout = entry.kind === 'region' ? entry.index : seed % 10;
            const riverX = 30 + layout % 5;
            for (let y = 2; y < height - 2; y++) {
                const bend = Math.floor(Math.sin((y + layout * 3) / 6) * 2);
                rect(riverX + bend, y, 3, 1, 'water');
            }
            if (entry.theme === 'stone') {
                rect(2, 2, width - 4, height - 4, 'wall');
                rect(5, 9, 13, 13, 'grass'); rect(20, 14, 10, 18, 'grass'); rect(34, 4, 9, 22, 'grass');
                rect(37, 7, 3, 7, 'water');
            }
            rect(7 + layout % 4, 5, 9, 4, 'wall');
            rect(5, 23 - layout % 4, 8, 3, 'wall');
            const west = [8 + layout % 3, 12 + layout % 4];
            const east = [39, 16 - layout % 4];
            const north = [mid + (layout % 3 - 1) * 5, 5];
            const south = [mid, spawn.y];
            // Authored route networks: forest fork, cave chambers, grove circuit, abyss
            // causeways, cloud islands, ruined avenues, star zigzag, palace courts,
            // dragon approach and fractured sea. Templates also vary dungeon floors.
            const routes = [
                [[south, [23, 24], [18, 20], west, [12, 8], north], [[18, 20], [27, 16], east, [35, 8], north], [east, [39, 26], [31, 29], south]],
                [[south, [24, 19], west, [8, 7], north], [[24, 19], east, [39, 6], north]],
                [[south, [18, 26], [12, 23], west, [12, 6], north], [north, [33, 8], east, [37, 25], [30, 29], south], [west, [24, 17], east]],
                [[south, [18, 27], [18, 20], west, [7, 8], [19, 8], north], [[18, 20], [29, 24], [38, 23], east, [34, 8], north]],
                [[south, [25, 25], [16, 20], west, [15, 7], north], [[16, 20], [26, 17], [33, 20], east], [[26, 17], [25, 10], north]],
                [[south, [24, 22], [15, 22], west, [8, 6], north], [[24, 22], [35, 22], east, [39, 6], north], [[15, 22], [15, 15], [35, 15], [35, 22]]],
                [[south, [12, 26], [27, 21], west, [25, 10], north], [[27, 21], [39, 24], east, [32, 8], north]],
                [[south, [24, 24], [15, 24], west, [9, 7], north], [[24, 24], [36, 24], east, [39, 7], north], [north, [24, 14], [24, 24]]],
                [[south, [24, 23], [24, 14], north], [[24, 23], [11, 23], west, [18, 8], north], [[24, 23], [38, 25], east, [34, 8], north]],
                [[south, [16, 26], [20, 20], west, [15, 7], north], [[20, 20], [30, 25], [39, 22], east, [29, 12], north]],
            ];
            routes[layout].forEach(route => path(route, 1));
            if (entry.kind === 'region') {
                const previous = entry.index ? catalog.sources.regions[entry.index - 1] : {id: 'town', name: '青雲城'};
                linked('previous', `返回 ${previous.name}`, previous.id);
                if (entry.index === 0) linked('village', '返回青禾村', 'village');
                for(const v of S.villages.filter(v=>v.region===entry.id))linked('settlement',`前往${v.name}`,`village/${v.id}`);
                if (entry.index < catalog.sources.regions.length - 1) {
                    const next = catalog.sources.regions[entry.index + 1];
                    linked('next', `前往 ${next.name}`, next.id);
                } else {
                    landmarks.push({x: north[0], y: north[1], name: '界海盡頭'});
                    prop(north[0], north[1] - 1, 15, 4, false);
                }
                const branch = ['exp', 'gold', 'equipment', 'boss', null, null, null, null, null, null][entry.index];
                if (branch) portal('dungeon', '副本入口', east[0], east[1], null, `dungeon:${branch}`);
            } else {
                portal('exit', '離開副本', mid, height - 4, 'town');
                if (entry.kind === 'element') {
                    if (entry.floor < 15) portal('next', '下一層', north[0], north[1], `element/${entry.sourceId}/${entry.floor + 1}`);
                    if (entry.floor > 1) portal('previous', '上一層', west[0], west[1], `element/${entry.sourceId}/${entry.floor - 1}`);
                } else if (entry.kind === 'endless') {
                    portal('next', '上層 · 需登塔紀錄', north[0], north[1], `endless/${entry.floor + 1}`);
                    if (entry.floor > 1) portal('previous', '下層 · 需登塔紀錄', west[0], west[1], `endless/${entry.floor - 1}`);
                }
                landmarks.push({x: east[0], y: east[1], name: entry.kind==='dungeon'?'試煉臺 · 一般副本挑戰':entry.kind==='time'?'試煉臺 · 時辰秘境挑戰':entry.kind==='element'?'試煉臺 · 五行秘境挑戰':entry.kind==='endless'?'試煉臺 · 無盡塔挑戰':'試煉場 · 封閉'});
                if(entry.kind==='endless')stations.push({id:'tower-challenge',x:east[0],y:east[1],label:'無盡塔挑戰',service:'tower'});
                if(entry.kind==='element')stations.push({id:'element-challenge',x:east[0],y:east[1],label:'五行秘境挑戰',service:'elements'});
                if(entry.kind==='time')stations.push({id:'time-challenge',x:east[0],y:east[1],label:'時辰秘境挑戰',service:'timeDungeons'});
                if(entry.kind==='dungeon')stations.push({id:'dungeon-challenge',x:east[0],y:east[1],label:'一般副本挑戰',service:'dungeons'});
                prop(east[0], east[1] - 1, entry.kind === 'dungeon' ? 7 : 6, 4, false);
            }
            const labels = entry.landmarks || [`${entry.shortName || entry.name}入口`, '靜修石臺'];
            landmarks.push({x: west[0], y: west[1] + 2, name: labels[0]}, {x: mid, y: 20, name: labels[1]});
            prop(west[0] - 2, west[1], layout % 3 === 0 ? 8 : 11, 3.5, false);
            // A cave mouth is readable from the path, without placing a solid wall in its opening.
            prop(north[0], north[1] - 1, ['stone', 'nether'].includes(entry.theme) ? 7 : 11, 3.5, false);
        }
        if(villageDesign){
            // Keep the original roads, local scenery and story homes; extend their safe network to the three districts.
            for(const building of villageDesign.buildings){
                const {x,y,door,landing,footprint}=building;
                path([[spawn.x,spawn.y],[spawn.x,landing.y],[landing.x,landing.y],[door.x,door.y]],1);
                rect(footprint.x,footprint.y,footprint.width,footprint.height,'solid');
                for(let yy=footprint.y;yy<footprint.y+footprint.height;yy++)for(let xx=footprint.x;xx<footprint.x+footprint.width;xx++)reserved.add(`${xx},${yy}`);
                props.push({x,y,sprite:9,size:6,solid:false,buildingArt:building.buildingArt,buildingFrame:building.buildingFrame,
                    serviceGroup:building.serviceGroup,name:building.name,footprint:{...footprint},entrance:{...door}});
                portals.push({id:`door:${building.key}`,label:`進入${building.name}`,x:door.x,y:door.y,
                    target:building.roomId,door:true,serviceGroup:building.serviceGroup,landing:{...landing}});
                landmarks.push({...landing,name:building.name});
            }
            villageDesign.districts.forEach((district,index)=>{
                const building=villageDesign.buildings.find(b=>b.district===index);
                landmarks.push({x:building.landing.x,y:building.landing.y+2,name:district.name});
            });
        }
        // Keep the saved portal/keeper identity; the array now lists unlocked destinations.
        if(['town','village','region'].includes(entry.kind))portal('longform',entry.kind==='town'?'世界傳送':'傳送陣',7,18,null,'longform',
            entry.kind==='town'?{sprite:13,color:'#9ed4de',symbol:'行',caption:'已解鎖地圖 · 靈石傳送'}:null);
        const node=S.node(entry.id);
        if(node)connectPoint(...node.keeperAt);
        for (const point of landmarks) connectPoint(point.x, point.y);
        const themeProps = {autumn: 2, stone: 4, nether: 3, chaos: 3, star: 5, ruin: 11, court: 6, gold: 15, metal: 4, fire: 4, earth: 4};
        let bridges = W.alignBridges({width,height,tiles});
        // Entrance artwork is fixed to its portal, never relocated as ambient scenery.
        W.alignScenery(props.filter(p=>!p.buildingArt&&!p.entrance),bridges,width,height);
        const ambientActors = W.ambient({id:entry.id,entry,spawn});
        const tree = themeProps[entry.theme] ?? 0;
        for (let y = 3; y < height - 3; y++) for (let x = 3; x < width - 3; x++) {
            if (tiles[y][x] !== 'grass' || reserved.has(`${x},${y}`)) continue;
            if (rng() < 0.19 && !props.some(p => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2)) {
                const sprite = rng() < 0.26 ? (entry.theme === 'jade' || entry.theme === 'wood' ? 1 : 5) : rng() < 0.23 ? 4 : tree;
                const size = sprite === 4 ? 2.2 : 2.8 + rng() * 0.7;
                if(W.clearOfBridges({x,y,size},bridges)&&W.clearOfActors({x,y,size},ambientActors))prop(x, y, sprite, size);
            }
        }
        const authored = options?.generated ? null : authoredFor(entry, width, height);
        if (authored) {
            authored.rows.forEach((row, y) => { for (let x = 0; x < width; x++) tiles[y][x] = AUTHORED_TILES[row[x]] || 'grass'; });
            const fixed = props.filter(p => !isScenery(p));
            props.length = 0; props.push(...fixed);
            for (const [x, y, sprite, size, solid] of authored.scenery || []) {
                props.push({x, y, sprite, size, solid: !!solid});
                // A blocker owns its grass cell; one standing on a road or court keeps that surface.
                if (solid && tiles[y]?.[x] === 'grass') put(x, y, 'solid');
            }
            bridges = W.alignBridges({width,height,tiles});
        }
        // Reserve spawn, portal approaches and landmarks even when decorative props are nearby.
        for (const point of [spawn, ...portals, ...landmarks]) {
            if (!['path', 'bridge', 'stone'].includes(tiles[point.y][point.x])) put(point.x, point.y, 'path');
        }
        // Subsequent road connections may cross an earlier reserved square. The building footprint owns
        // collision after all terrain dressing; its front threshold remains outside this rectangle.
        if(villageDesign)for(const building of villageDesign.buildings){
            const f=building.footprint;rect(f.x,f.y,f.width,f.height,'solid');
        }
        const map = {id: entry.id, entry, width, height, seed, tiles, props, portals, landmarks, stations, spawn,bridges,
            palette: PALETTES[entry.theme] || PALETTES.jade};
        // The map editor round-trips the layout before gatekeepers and ambient dressing are attached.
        if (options?.undecorated) return map;
        return W.decorate(F.dress(G.attach(map)));
    }

    function makeInterior(entry) {
        const building=V.roomFor(entry.id);
        if(building)return makeVillageInterior(entry,building);
        const width=32,height=24,tiles=Array.from({length:height},()=>Array(width).fill('void'));
        const props=[],portals=[{id:'exit',label:`離開${entry.name}`,x:16,y:20,target:entry.parentId,door:true}];
        const rect=(x,y,w,h,tile)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)tiles[yy][xx]=tile;};
        rect(2,3,28,19,'wall');rect(3,5,26,16,'floor');rect(12,10,9,7,'rug');
        function furniture(x,y,type,w=3,h=2){rect(x-Math.floor(w/2),y-h+1,w,h,'solid');props.push({x,y,furniture:type,w,h});}
        const type=entry.roomType;
        if(type==='inn'){
            furniture(6,8,'bed',3,3);furniture(6,15,'bed',3,3);furniture(24,8,'cabinet',4,3);furniture(23,14,'table',4,2);
        }else if(type==='forge'){
            furniture(7,8,'forge',5,3);furniture(24,8,'weapons',4,3);furniture(7,15,'table',4,2);furniture(23,14,'anvil',3,2);
        }else if(type==='herbs'){
            furniture(7,8,'cabinet',5,3);furniture(24,8,'herbs',5,3);furniture(7,15,'herbs',4,2);furniture(23,14,'counter',5,2);
        }else if(type==='study'){
            furniture(7,8,'books',5,3);furniture(24,8,'books',5,3);furniture(7,15,'cabinet',4,2);furniture(23,14,'desk',5,2);
        }else if(type==='gallery'){
            furniture(7,8,'weapons',4,3);furniture(24,8,'cabinet',5,3);furniture(7,15,'table',4,2);furniture(23,14,'desk',4,2);
        }else{
            furniture(7,8,'bed',3,3);furniture(24,8,'books',4,3);furniture(7,15,'cabinet',4,2);furniture(23,14,'table',4,2);
        }
        const labels={save:'行旅留冊 · 保存進度',shop:'藥品櫃檯 · 選購補給',character:'整備臺 · 整理裝備',stats:'查閱角色屬性',skills:'研習桌 · 出生技能'};
        const stations=[{id:'room-service',x:23,y:16,label:labels[entry.service],service:entry.service}];
        if(type==='inn')for(const bed of props.filter(p=>p.furniture==='bed')){
            const free=entry.parentId==='village';
            stations.push({id:`bed:${bed.x}:${bed.y}`,x:bed.x,y:bed.y+1,
                label:free?'床鋪 · 免費休息回血':'床鋪 · 住宿尚未開放',service:free?'rest':'rest-pending'});
        }
        return {id:entry.id,entry,width,height,seed:hash(entry.id),tiles,props,portals,stations,
            landmarks:stations.map(s=>({x:s.x,y:s.y,name:s.label})),spawn:{x:16,y:17},palette:PALETTES.wood};
    }

    function makeVillageInterior(entry,building){
        const layout=building.layout,{width,height}=layout;
        const tiles=Array.from({length:height},()=>Array(width).fill('void')),props=[];
        const rect=(x,y,w,h,tile)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(tiles[yy]?.[xx]!==undefined)tiles[yy][xx]=tile;};
        // A one-cell wall surrounds the actual joined room shape, including its alcoves.
        for(const [x,y,w,h]of layout.floors)rect(x-1,y-1,w+2,h+2,'wall');
        for(const r of layout.floors)rect(...r,'floor');
        for(const r of layout.rugs)for(let yy=r[1];yy<r[1]+r[3];yy++)for(let xx=r[0];xx<r[0]+r[2];xx++)if(tiles[yy]?.[xx]==='floor')tiles[yy][xx]='rug';
        for(const r of layout.partitions)rect(...r,'wall');
        for(const r of layout.passages)rect(...r,'floor');
        for(const [x,y,furniture,w,h]of layout.furniture){
            rect(x-Math.floor(w/2),y-h+1,w,h,'solid');props.push({x,y,furniture,w,h});
        }
        // Courtyard features are scenery the player walks around.
        for(const f of layout.features||[])rect(f.x,f.y,f.w,f.h,'solid');
        const stations=[{id:'room-service',...layout.station,label:V.labels[building.serviceGroup],
            service:building.service,serviceGroup:building.serviceGroup}];
        if(building.serviceGroup==='inn')for(const bed of props.filter(p=>p.furniture==='bed')){
            const free=entry.parentId==='village';
            stations.push({id:`bed:${bed.x}:${bed.y}`,x:bed.x,y:bed.y+1,
                label:free?'床鋪 · 免費休息回血':'床鋪 · 住宿尚未開放',service:free?'rest':'rest-pending'});
        }
        const portals=[{id:'exit',label:`離開${entry.name}`,...layout.exit,target:entry.parentId,door:true}];
        return {id:entry.id,entry,width,height,seed:hash(entry.id),tiles,props,portals,stations,
            landmarks:stations.map(s=>({x:s.x,y:s.y,name:s.label})),spawn:{...layout.spawn},
            interiorDesign:layout,palette:PALETTES[entry.theme]||PALETTES.wood};
    }

    const propCollisions = new WeakMap();
    function obstacleBounds(map){
        const props=map.props||[];
        let cached=propCollisions.get(map);
        if(!cached||cached.props!==props||cached.length!==props.length){
            cached={props,length:props.length,bounds:props.map(W.collisionBounds).filter(Boolean)};
            propCollisions.set(map,cached);
        }
        return cached.bounds;
    }
    function overlaps(bounds,x,y,radius){
        return x+radius>bounds.left&&x-radius<bounds.right&&y+radius>bounds.top&&y-radius<bounds.bottom;
    }
    function blocksStep(bounds,x,y,radius,previous){
        if(!overlaps(bounds,x,y,radius))return false;
        if(previous&&overlaps(bounds,previous.x,previous.y,radius)){
            // A refreshed chest or older saved position can overlap a new blocker. Only permit escape.
            const cx=(bounds.left+bounds.right)/2,cy=(bounds.top+bounds.bottom)/2;
            const penetration=(px,py)=>Math.min(px+radius-bounds.left,bounds.right+radius-px,py+radius-bounds.top,bounds.bottom+radius-py);
            if((x-previous.x)*(previous.x-cx)+(y-previous.y)*(previous.y-cy)>=0
                &&penetration(x,y)<=penetration(previous.x,previous.y))return false;
        }
        return true;
    }
    function canStand(map, x, y, radius = 7, previous = null) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
        for (const dx of [-radius, radius]) for (const dy of [-radius, radius]) {
            const tile = map.tiles[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)];
            if (!tile || ['wall', 'water', 'solid','void'].includes(tile)) return false;
        }
        return !obstacleBounds(map).some(bounds=>blocksStep(bounds,x,y,radius,previous));
    }
    function safeLanding(map,point,npcs=[]){
        const wanted=point&&Number.isFinite(point.x)&&Number.isFinite(point.y)?point:
            {x:(map.spawn.x+.5)*TILE,y:(map.spawn.y+.5)*TILE};
        const clear=(x,y)=>canStand(map,x,y)&&npcs.every(n=>Math.hypot(x-(n.x+.5)*TILE,y-(n.y+.5)*TILE)>=19);
        if(clear(wanted.x,wanted.y))return {...wanted};
        // Only rescue an obstructed saved point. Search the spawn's connected floor, avoiding automatic entrances.
        const queue=[map.spawn],seen=new Set([`${map.spawn.x},${map.spawn.y}`]);
        let best=null,distance=Infinity;
        for(let i=0;i<queue.length;i++){
            const p=queue[i],x=(p.x+.5)*TILE,y=(p.y+.5)*TILE,d=(x-wanted.x)**2+(y-wanted.y)**2;
            if(d<distance&&clear(x,y)&&map.portals.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>1.8)){
                best={x,y};distance=d;
            }
            for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
                const nx=p.x+dx,ny=p.y+dy,key=`${nx},${ny}`;
                if(!seen.has(key)&&canStand(map,(nx+.5)*TILE,(ny+.5)*TILE)){seen.add(key);queue.push({x:nx,y:ny});}
            }
        }
        return best||{x:(map.spawn.x+.5)*TILE,y:(map.spawn.y+.5)*TILE};
    }
    function move(map, position, direction, seconds, npcs = [], treasures = [], speedMultiplier = 1) {
        const vectors = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
        if (!vectors[direction]) return {...position};
        const multiplier = Number.isFinite(speedMultiplier) && speedMultiplier > 0 ? Math.min(2, speedMultiplier) : 1;
        const distance = Math.min(0.1, Math.max(0, seconds || 0)) * 125 * multiplier;
        const steps = Math.max(1, Math.ceil(distance / 3));
        const [dx, dy] = vectors[direction];
        let {x, y} = position;
        const chestBounds=treasures.map(box=>({left:(box.x+.5)*TILE-18,right:(box.x+.5)*TILE+18,
            top:(box.y+.5)*TILE-12,bottom:(box.y+.5)*TILE+8}));
        for (let i = 0; i < steps; i++) {
            const nx = x + dx * distance / steps, ny = y + dy * distance / steps;
            if (!canStand(map, nx, ny, 7, {x,y})||chestBounds.some(bounds=>blocksStep(bounds,nx,ny,7,{x,y}))) break;
            // Ground contact only: player radius 7 + NPC radius 12, not the tall artwork.
            const blocked = npcs.some(npc => {
                const cx=(npc.x+.5)*TILE, cy=(npc.y+.5)*TILE;
                if (Math.hypot(nx-cx,ny-cy)>=19) return false;
                // Older saves may overlap an NPC; allow only movement away from its center.
                const escaping=Math.hypot(x-cx,y-cy)<19 && (nx-x)*(x-cx)+(ny-y)*(y-cy)>=0;
                return !escaping;
            });
            if (blocked) break;
            x = nx; y = ny;
        }
        return {x, y};
    }
    // Walking route for mouse travel: corner points of an axis-aligned path from `from` towards `to`.
    // The lattice is anchored on the walker, so the first leg starts exactly where they stand. An
    // unreachable goal yields the route to the closest reachable spot; `blocked(x,y)` adds live obstacles.
    function route(map, from, to, blocked = null, limit = 12000) {
        const STEP = 8, HALF = STEP / 2, cache = new Map();
        // Indices are in half steps so the midpoint of every leg is checked as well as its end.
        const free = (hi, hj) => {
            const key = (hi + 8192) * 16384 + hj + 8192;
            let value = cache.get(key);
            if (value === undefined) {
                const x = from.x + hi * HALF, y = from.y + hj * HALF;
                value = canStand(map, x, y) && !(blocked && blocked(x, y));
                cache.set(key, value);
            }
            return value;
        };
        const gi = Math.round((to.x - from.x) / STEP), gj = Math.round((to.y - from.y) / STEP);
        if (!gi && !gj) return [];
        const vectors = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const remaining = (i, j) => Math.abs(i - gi) + Math.abs(j - gj);
        const heap = [];
        const push = node => {
            let at = heap.push(node) - 1;
            while (at > 0) {
                const parent = (at - 1) >> 1;
                if (heap[parent].f <= node.f) break;
                heap[at] = heap[parent]; at = parent;
            }
            heap[at] = node;
        };
        const pop = () => {
            const top = heap[0], last = heap.pop();
            if (heap.length) {
                let at = 0;
                for (;;) {
                    let child = at * 2 + 1;
                    if (child >= heap.length) break;
                    if (child + 1 < heap.length && heap[child + 1].f < heap[child].f) child++;
                    if (heap[child].f >= last.f) break;
                    heap[at] = heap[child]; at = child;
                }
                heap[at] = last;
            }
            return top;
        };
        const start = {i: 0, j: 0, d: 4, g: 0, f: remaining(0, 0), parent: null};
        const costs = new Map(), closed = new Set();
        const stateKey = n => ((n.i + 4096) * 8192 + n.j + 4096) * 5 + n.d;
        let best = start, bestLeft = remaining(0, 0), goal = null;
        push(start);
        for (let count = 0; heap.length && count < limit; count++) {
            const node = pop(), key = stateKey(node);
            if (closed.has(key)) continue;
            closed.add(key);
            const left = remaining(node.i, node.j);
            if (left < bestLeft) {best = node; bestLeft = left;}
            if (!left) {goal = node; break;}
            for (let d = 0; d < 4; d++) {
                const [dx, dy] = vectors[d], i = node.i + dx, j = node.j + dy;
                if (!free(node.i * 2 + dx, node.j * 2 + dy) || !free(i * 2, j * 2)) continue;
                // Turning costs extra, so routes prefer long straight legs over staircases.
                const g = node.g + 1 + (node.d !== 4 && node.d !== d ? 1.5 : 0);
                const next = {i, j, d, g, f: g + remaining(i, j), parent: node};
                const nextKey = stateKey(next);
                if (closed.has(nextKey) || costs.get(nextKey) <= g) continue;
                costs.set(nextKey, g); push(next);
            }
        }
        const corners = [];
        for (let node = goal || best; node && node.parent; node = node.parent) {
            if (!corners.length || corners[0].d !== node.d) corners.unshift({x: from.x + node.i * STEP, y: from.y + node.j * STEP, d: node.d});
        }
        return corners.map(({x, y}) => ({x, y}));
    }
    function camera(map, position, viewWidth, viewHeight, insetTop = 0, avoid = []) {
        // insetTop: rows hidden behind an overlaid HUD; frame the player in the visible part below it.
        const visible = viewHeight - insetTop;
        const base = {x: map.width*TILE<viewWidth ? (map.width*TILE-viewWidth)/2 : Math.max(0, Math.min(map.width * TILE - viewWidth, position.x - viewWidth / 2)),
            y: map.height*TILE<visible ? (map.height*TILE-visible)/2 - insetTop : Math.max(-insetTop, Math.min(map.height * TILE - viewHeight, position.y - insetTop - visible / 2))};
        if (!avoid.length) return base;
        // Near map edges the clamped camera can park the player under corner controls; push past the edge instead.
        // The push fades in over 64px on the other axis so the camera glides rather than jumps.
        const px = position.x - base.x, py = position.y - base.y, box = {left:px-16, right:px+16, top:py-56, bottom:py+6};
        const shift = {right:0, left:0, down:0, up:0};
        for (const r of avoid) {
            const vertical = r.push === 'down' || r.push === 'up';
            const gap = vertical ? Math.max(0, r.left-box.right, box.left-r.right) : Math.max(0, r.top-box.bottom, box.top-r.bottom);
            const need = {down:r.bottom+6-box.top, up:box.bottom+6-r.top, right:r.right+6-box.left, left:box.right+6-r.left}[r.push];
            if (gap < 64 && need > 0) shift[r.push] = Math.max(shift[r.push], need * (1 - gap / 64));
        }
        return {x: base.x - shift.right + shift.left, y: base.y - shift.down + shift.up};
    }
    function portalAt(map,position,radius=16){
        return map.portals.find(p=>{
            const dx=Math.abs(position.x-(p.x+.5)*TILE),dy=Math.abs(position.y-(p.y+.5)*TILE);
            if(p.road)return ['left','right'].includes(p.edge)?dx<=radius&&dy<=1.5*TILE-7:dy<=radius&&dx<=1.5*TILE-7;
            return Math.hypot(dx,dy)<=radius;
        }) || null;
    }
    function portalCrossing(map, from, to, ignoredId = null, direction = null) {
        const distance = Math.hypot(to.x-from.x,to.y-from.y);
        if (!distance) return null;
        const steps = Math.max(1,Math.ceil(distance/3));
        for (let i=1;i<=steps;i++) {
            const position = {x:from.x+(to.x-from.x)*i/steps,y:from.y+(to.y-from.y)*i/steps};
            const portal = portalAt(map,position);
            if (portal && portal.id!==ignoredId && (!portal.road || !direction || portal.edge===direction)) return {portal,position};
        }
        return null;
    }
    function roadLanding(portal, position, reciprocal) {
        const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},[dx,dy]=vectors[reciprocal.edge];
        const horizontal=dx!==0;
        const lane=Math.max(-TILE,Math.min(TILE,horizontal?position.y-(portal.y+.5)*TILE:position.x-(portal.x+.5)*TILE));
        return {x:(reciprocal.x+.5)*TILE-dx*2*TILE+(horizontal?0:lane),y:(reciprocal.y+.5)*TILE-dy*2*TILE+(horizontal?lane:0)};
    }
    const api = {TILE, PALETTES, createCatalog, checkAccess, roadExit, makeMap, canStand, safeLanding, move, route, camera, portalAt, portalCrossing, roadLanding, hash, random};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelWorldData = api;
})(typeof window !== 'undefined' ? window : globalThis);
