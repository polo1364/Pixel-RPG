(function (root) {
    'use strict';
    const D = root.PixelWorldData, R = root.PixelWorldRenderer;
    const FADE_CONTROLS = '.pw-header nav,.pw-location,.pw-minimap,.pw-dpad,.pw-stick,.pw-action,#pw-message,.pac-window';
    const KEY_DIRECTIONS = {arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right'};
    const REGION_PINS = [[34, 64], [22, 49], [38, 40], [10, 30], [15, 16], [36, 15], [51, 16], [66, 18], [80, 18], [93, 15]];

    function create(bridge) {
        const catalog = D.createCatalog(bridge.sources());
        const follow = root.PixelFollowers?.createTrail();
        let active = false, map = null, position = null, ground = null, near = null, nearNpc = null;
        let lastFrame = 0, frame = 0, previousFocus = null, previousViewport = null, returnAnchor = null;
        let showLandmarks = root.PixelSettings?.getSnapshot().landmarks || false, modalFocus = null, entryTimer = null;
        let facing = 'down', walkTime = 0, moving = false;
        let walkTarget = null, walkPath = null, heldPointer = null, walkPlan = {target: null, time: 0}, walkStuck = 0;
        let markerHUD = null;
        let encounterRemaining = 0, portalLatch = null, nearStation = null, nearTreasure = null, nearPet = null, retinue = [], stoodAt = 0;
        const inputs = new Map();
        // Analog aim from the touch stick or a gamepad: a direction vector, or null when centred.
        let analog = null, padVector = null, stickPointer = null;
        const panel = document.createElement('section');
        panel.id = 'pixel-world'; panel.hidden = true;
        panel.setAttribute('aria-label', '世界地圖探索');
        panel.innerHTML = `
            <header class="pw-header">
                <details id="pw-task-tracker" class="pw-location"><summary><span class="pw-place"><strong id="pw-title">青雲城</strong><small id="pw-safety">安全區</small><small id="pw-weather" hidden></small><small id="pw-shichen" title="遊戲內時辰，遊玩時才流逝"></small></span><span class="pw-location-toggle" aria-hidden="true">▾</span></summary><div class="pw-location-body"><span id="pw-kind">共用城鎮</span><button id="pw-story" hidden></button><button id="pw-tutorial" hidden></button><button id="pw-sidequest" hidden></button></div></details>
                <div id="pw-status" class="pw-traveller"><div class="pw-portrait-frame"><img id="pw-portrait" alt=""></div><div class="pw-vitals"><strong id="pw-player-name"></strong><div class="pw-meter"><span>氣血</span><progress id="pw-hp-bar" max="100" aria-label="氣血"></progress><b id="pw-hp"></b></div><div class="pw-meter pw-meter-ap"><span>體力</span><progress id="pw-ap-bar" max="100" aria-label="體力"></progress><b id="pw-ap"></b></div><div class="pw-meter pw-meter-exp"><span>歷練</span><progress id="pw-exp-bar" max="100" aria-label="角色經驗值（歷練）"></progress><b id="pw-exp"></b></div></div></div>
                <nav aria-label="地圖選單"><button id="pw-bag" title="背包與道具"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6V4h8v2M6 7h12v14H6zM8 7V5m8 2V5M6 13h12M9 13v3h6v-3"/></svg><span>背包</span></button><button id="pw-character" title="角色裝備與人物狀態"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6" r="4"/><path d="M4 22v-4a8 8 0 0 1 16 0v4z"/></svg><span>人物</span></button><button id="pw-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h13v16H6zM6 3H3v4h3m13 12h2v3H6v-3M9 7h7M9 11h7M9 15h5"/></svg><span>行旅選單</span></button><button id="pw-settings" aria-label="遊戲設定" title="遊戲設定"><span class="pw-settings-icon" aria-hidden="true">⚙</span><span>設定</span></button></nav>
            </header>
            <div id="pw-curios-announcement" role="status" aria-live="polite"></div>
            <div class="pw-stage">
                <canvas id="pw-canvas" tabindex="0" aria-label="可行走地圖，使用方向鍵、WASD 或手把移動，也可用滑鼠點擊或按住地面移動並自動繞過障礙，沿道路走到盡頭或走入房門自動切圖，E 互動，F 查看資訊，R 上下坐騎"></canvas>
                <canvas id="pw-labels" aria-hidden="true"></canvas>
                <div id="pw-loading" role="status" hidden>載入地圖中…</div>
                <div class="pw-minimap" id="pw-minimap" role="button" tabindex="0" aria-label="開啟完整地圖" title="開啟完整地圖"><span class="pw-north" aria-hidden="true">北</span><canvas id="pw-mini" width="150" height="150" aria-label="目前地圖小地圖"></canvas><span id="pw-coordinates"></span></div>
                <div id="pw-message" role="status" aria-live="polite"></div>
                <section id="pw-activity"></section>
                <div class="pw-controls">
                    <div class="pw-stick" aria-label="移動搖桿：按住並拖往要走的方向"><span class="pw-stick-knob" aria-hidden="true"></span><span data-direction="up" aria-hidden="true">▲</span><span data-direction="left" aria-hidden="true">◀</span><span data-direction="right" aria-hidden="true">▶</span><span data-direction="down" aria-hidden="true">▼</span></div>
                    <div class="pw-action"><button id="pw-mount" type="button">上坐騎</button><button id="pw-inspect" hidden aria-label="查看附近物件資訊">查看資訊</button><span id="pw-near"></span><button id="pw-interact" disabled>互動</button></div>
                </div>
            </div>
            <dialog id="pw-dialog" aria-labelledby="pw-dialog-title">
                <div class="pw-dialog-head"><div><span>仙途行旅</span><h2 id="pw-dialog-title"></h2></div><button id="pw-close-dialog" aria-label="關閉選單">關閉 ✕</button></div>
                <div id="pw-dialog-body"></div>
            </dialog>`;
        document.body.append(panel);
        const el = id => panel.querySelector(`#${id}`);
        el('pw-task-tracker').addEventListener('toggle',()=>{markerHUD=null;measureInset();});
        // The tracker drops down under the HUD; picking an entry or tapping elsewhere folds it again.
        el('pw-task-tracker').querySelector('.pw-location-body').addEventListener('click',event=>{if(event.target.closest('button'))el('pw-task-tracker').open=false;});
        document.addEventListener('pointerdown',event=>{const tracker=el('pw-task-tracker');if(tracker.open&&!tracker.contains(event.target))tracker.open=false;},true);
        if(root.ResizeObserver){const overlays=new ResizeObserver(()=>{if(active)measureInset();});panel.querySelectorAll('.pw-header,'+FADE_CONTROLS).forEach(n=>overlays.observe(n));}
        root.PixelReadability.observe(el('pw-dialog-body'));
        const canvas = el('pw-canvas'), ctx = canvas.getContext('2d'), miniCtx = el('pw-mini').getContext('2d');
        el('pw-minimap').addEventListener('click',()=>openLocalMap());
        el('pw-minimap').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();openLocalMap();}});
        const labels = el('pw-labels'), labelCtx = labels.getContext('2d');
        let labelPixelRatio = 0;
        let viewWidth = 1, viewHeight = 1, viewInsetTop = 0, viewAvoid = [], fadeTargets = [];
        const dialog = el('pw-dialog');
        const hud=panel.querySelector('.pw-header');
        const compact=document.createElement('button');
        compact.id='pw-compact';compact.type='button';compact.textContent='收合';
        compact.setAttribute('aria-label','收合角色資訊');
        compact.setAttribute('aria-controls','pw-status');
        compact.setAttribute('aria-expanded','true');
        compact.onclick=()=>{
            const folded=hud.classList.toggle('pw-folded');
            compact.setAttribute('aria-expanded',String(!folded));
            compact.setAttribute('aria-label',folded?'展開角色資訊':'收合角色資訊');
            compact.textContent=folded?'展開':'收合';
        };
        hud.append(compact);
        // Ground canvases are 13-66 MB each; free the old backing store at once instead of waiting for GC (long sessions crashed after ~30 map changes).
        function replaceGround(next){if(ground&&ground!==next&&'width' in ground){ground.width=0;ground.height=0;}ground=next;}
        // 先放掉舊地面再建新的，免得新舊兩張整張地圖大小的畫布同時存在。
        function rebuildGround(){replaceGround(null);replaceGround(R.createGround(map));}
        [R.terrain,R.interiorTiles,R.interiorProps].forEach(image=>image.addEventListener('load', () => {if (map) rebuildGround();}));
        const access = entry => D.checkAccess(entry, bridge.state(), bridge.context());
        const mountSnapshot = () => root.PixelMounts.getSnapshot(bridge.state(), map?.entry.kind, !!root.PixelBattle?.active);
        const stateSnapshot = () => ({active, view: {width: viewWidth, height: viewHeight, insetTop: viewInsetTop, avoid: viewAvoid}, mapId: map?.id || null, mapKind: map?.entry.kind || null, position: position && {...position}, facing, moving,
            mountId: mountSnapshot().activeId, moveSpeed: mountSnapshot().speed, encounterRemaining,
            animationFrame: root.PixelCharacterArt?.frame(facing, walkTime, moving, bridge.state().player.class), className: bridge.state().player.class,
            nearPortal: near?.id || null, nearNpc: nearNpc?.id || null, nearStation: nearStation?.id || null, nearTreasure:nearTreasure?.id || null, menuOpen: modalOpen(), inputCount: inputs.size,showLandmarks});
        const modalOpen = () => !!root.PixelBattle?.active || dialog.open || !!root.PixelLife?.active || !!root.PixelSlotsUI?.active || !!root.PixelSettings?.active;
        const inspection=root.PixelWorldInspect.create(panel,canvas,()=>active&&map?{
            map,position,catalog,view:{width:viewWidth,height:viewHeight,insetTop:viewInsetTop,avoid:viewAvoid},moving,blocked:modalOpen()||!!root.PixelTreasure?.pending||document.hidden,near,nearNpc,nearStation,nearTreasure,treasures:root.PixelTreasure?.boxes(map)||[],
            npcs:root.PixelLife.npcs(map.id),npcsFor:root.PixelLife.npcs,access,
        }:null,(kind,id)=>{
            if(!active||modalOpen())return;
            if(kind==='treasure'){clearInput();root.PixelTreasure.open(map,id);}
            else if(kind==='npc'){clearInput();root.PixelLife.talk(id);}
            else if(kind==='station'){
                const station=map.stations.find(s=>s.id===id);
                if(station&&Math.hypot(position.x-(station.x+.5)*32,position.y-(station.y+.5)*32)<54){
                    const previous=nearNpc;nearNpc=null;nearStation=station;interact();nearNpc=previous;
                }
            }
        });
        function capturePosition() {
            if (root.PixelIteration?.deferring || !active || !position || !map) return;
            bridge.state().pixelWorld = {version:1,mapId:map.id,position:{...position},facing,spawnId:'village',
                returnAnchor: returnAnchor && {id:returnAnchor.id,position:{...returnAnchor.position}}};
        }
        function restorePosition() {
            const saved=bridge.state().pixelWorld;
            let entry=saved && catalog.get(saved.mapId), point=saved?.position;
            const anchor=saved?.returnAnchor, origin=anchor && catalog.get(anchor.id);
            const anchorOk=!!(origin && ['town','village','region','interior'].includes(origin.kind) && access(origin).allowed && anchor.position
                && Number.isFinite(anchor.position.x) && Number.isFinite(anchor.position.y)
                && D.canStand(D.makeMap(origin,catalog),anchor.position.x,anchor.position.y));
            if (!entry || !access(entry).allowed || !point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
                // 所在場景已不能進入（體力、次數或時辰不符）：先回到進場前的位置，沒有才回青禾村。
                if (anchorOk) {setMap(origin,anchor.position,true); returnAnchor=null; capturePosition();}
                else setMap(catalog.get('village'));
                return;
            }
            setMap(entry,point,true);
            facing=['down','left','right','up'].includes(saved.facing)?saved.facing:'down';
            if(anchorOk) returnAnchor=anchor;
            capturePosition();
        }

        function clearInput() {
            inspection.clear();
            moving = false; walkTime = 0;
            inputs.clear();
            resetStick(); padVector = null;
            walkTarget = null; walkPath = null; heldPointer = null;
        }
        // Mouse walking: a click sets a destination, holding keeps following the cursor. Movement stays
        // four-directional through D.move, so collisions, portals and encounters behave as with the keys.
        function worldPoint(clientX, clientY) {
            const box = canvas.getBoundingClientRect(), off = D.camera(map, position, viewWidth, viewHeight, viewInsetTop, viewAvoid);
            return {x: (clientX - box.left) * viewWidth / box.width + off.x, y: (clientY - box.top) * viewHeight / box.height + off.y};
        }
        function blockingNpcs() {
            const npcs = root.PixelLife?.npcs(map.id) || [];
            return root.PixelNpcPatrol ? root.PixelNpcPatrol.blocking(npcs) : npcs;
        }
        function planWalk() {
            const npcs = blockingNpcs(), T = D.TILE;
            const chests = (root.PixelTreasure?.boxes(map) || []).map(box => ({left:(box.x+.5)*T-18, right:(box.x+.5)*T+18, top:(box.y+.5)*T-12, bottom:(box.y+.5)*T+8}));
            const goal = walkTarget.portal;
            // Same contact rules as D.move, plus: never cut through another entrance on the way.
            const blocked = (x, y) => chests.some(b => x+7>b.left && x-7<b.right && y+7>b.top && y-7<b.bottom)
                || npcs.some(npc => Math.hypot(x-(npc.x+.5)*T, y-(npc.y+.5)*T) < 19)
                || map.portals.some(p => p !== goal && p.id !== portalLatch && D.portalAt({portals:[p]}, {x, y}, 20));
            walkPath = D.route(map, position, walkTarget, blocked);
            if (goal?.road) {
                // Road exits only trigger when walked into along their edge; finish with a push that way.
                const [dx, dy] = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]}[goal.edge], last = walkPath.at(-1) || position;
                walkPath.push({x: last.x + dx * 24, y: last.y + dy * 24});
            }
            walkPlan = {target: walkTarget, time: performance.now()};
        }
        // 走進入口與切圖要清掉輸入，但拇指還按在搖桿上時保留它，不必抬手重按；鍵盤由按住時的重複訊號接回（見 handleKey）。
        function clearInputKeepStick() {
            const knob = panel.querySelector('.pw-stick'), held = stickPointer !== null && knob ? {pointer: stickPointer, aim: analog, at: knob.firstElementChild.style.transform} : null;
            clearInput();
            if (held) {stickPointer = held.pointer; analog = held.aim; knob.classList.add('pressed'); knob.firstElementChild.style.transform = held.at;}
        }
        function resetStick() {
            stickPointer = null; analog = null;
            const stick = panel.querySelector('.pw-stick');
            if (stick) {stick.classList.remove('pressed'); stick.firstElementChild.style.transform = '';}
        }
        // Analog aim: the nearest of the four directions, or both axes at once when held on a diagonal.
        // Each axis still goes through D.move, so walls, people, chests and doorways behave as with the keys.
        function analogStep(aim, step, delta) {
            const ax = Math.abs(aim.x), ay = Math.abs(aim.y), horizontal = ax >= ay;
            const major = horizontal ? (aim.x > 0 ? 'right' : 'left') : (aim.y > 0 ? 'down' : 'up');
            if (Math.min(ax, ay) < Math.max(ax, ay) * .414) return {direction: major, landing: step(major).landing};
            const minor = horizontal ? (aim.y > 0 ? 'down' : 'up') : (aim.x > 0 ? 'right' : 'left');
            const first = step(major, delta * Math.SQRT1_2);
            if (first.crossing) return {direction: major, landing: first.landing};
            return {direction: major, landing: step(minor, delta * Math.SQRT1_2, first.landing).landing};
        }
        function walkStep(step) {
            if (heldPointer?.drag || heldPointer && performance.now() - heldPointer.since > 300) {
                heldPointer.drag = true;
                const point = worldPoint(heldPointer.x, heldPointer.y);
                if (walkTarget.portal || Math.hypot(point.x - walkTarget.x, point.y - walkTarget.y) > 8) walkTarget = point;
            }
            // Following the cursor re-plans a few times a second rather than every frame.
            if (!walkPath || walkPlan.target !== walkTarget && performance.now() - walkPlan.time > 160) planWalk();
            while (walkPath.length) {
                const point = walkPath[0], dx = point.x - position.x, dy = point.y - position.y;
                if (Math.abs(dx) < .5 && Math.abs(dy) < .5) {
                    // Settle exactly on the corner so the next leg stays on the checked line.
                    if (D.canStand(map, point.x, point.y)) position = {x: point.x, y: point.y};
                    walkPath.shift(); continue;
                }
                const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y', gap = axis === 'x' ? dx : dy;
                const direction = axis === 'x' ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
                const result = step(direction);
                if (result.landing.x === position.x && result.landing.y === position.y && Math.abs(gap) <= 3) {
                    // A corner hugging a wall: the mover's next sub-step would pass it, so close the last gap directly.
                    const corner = {...position, [axis]: point[axis]};
                    if (D.canStand(map, corner.x, corner.y)) {walkStuck = 0; return {direction, landing: corner};}
                }
                if (result.landing.x === position.x && result.landing.y === position.y) {
                    // Something moved into the way: look for another route a few times, then give up.
                    if (++walkStuck > 3) {walkStuck = 0; walkPath = []; if (!heldPointer) walkTarget = null;}
                    else walkPath = null;
                    return null;
                }
                // Never overshoot a corner; the skipped stretch was already collision-checked.
                if (!result.crossing && (point[axis] - result.landing[axis]) * gap < 0) result.landing[axis] = point[axis];
                walkStuck = 0;
                return {direction, landing: result.landing};
            }
            if (!heldPointer) walkTarget = null;
            return null;
        }
        function message(text) { el('pw-message').textContent = text; }
        let announcedCuriosDay=null;
        function announceCurios(force=false) {
            const visit=root.PixelLife.curiosVisit();
            if(!force&&announcedCuriosDay===visit.day)return;
            announcedCuriosDay=visit.day;
            const text=`奇物商人今日駐留：${visit.name}`;
            el('pw-curios-announcement').textContent=text+' · 每八個遊戲日更換去處';
            message(text+'，可向藏珍閣詢問行蹤。');
            root.addLog?.('系統',text+'。');
            if(document.querySelector('#pj-panel[open][data-screen=curios]'))root.PixelJourney.refresh();
            resize();
        }
        function resize() {
            if (!active) return;
            panel.style.setProperty('--pw-announcement-height',el('pw-curios-announcement').offsetHeight+'px');
            markerHUD = null;
            const box = canvas.getBoundingClientRect();
            const scale = box.width > 900 ? 1.2 : 1;
            // Keep camera and movement in world pixels; only increase the backing buffer.
            viewWidth = Math.max(1, Math.round(box.width / scale));
            viewHeight = Math.max(1, Math.round(box.height / scale));
            labelPixelRatio = window.devicePixelRatio || 1;
            const renderRatio = root.PixelSettings?.renderRatio(labelPixelRatio,scale) ?? Math.max(2, Math.min(labelPixelRatio, 2) * scale);
            canvas.width = Math.round(viewWidth * renderRatio);
            canvas.height = Math.round(viewHeight * renderRatio);
            labels.width = Math.max(1, Math.round(box.width * labelPixelRatio));
            labels.height = Math.max(1, Math.round(box.height * labelPixelRatio));
            measureInset();
        }
        function measureInset(){
            // The HUD overlays the canvas; when it spans the screen centre, keep the player framed below it.
            const box=canvas.getBoundingClientRect(),hud=panel.querySelector('.pw-header').getBoundingClientRect();
            const covers=hud.height&&hud.left<box.left+box.width/2&&hud.right>box.left+box.width/2;
            viewInsetTop=covers?Math.max(0,Math.min(viewHeight*.6,(hud.bottom-box.top)*viewHeight/box.height)):0;
            // A HUD in the top-left corner (wide screens) pushes the player down near map edges.
            const sx=viewWidth/box.width,sy=viewHeight/box.height;
            viewAvoid=covers||!hud.height?[]:[{left:(hud.left-box.left)*sx,right:(hud.right-box.left)*sx,top:(hud.top-box.top)*sy,bottom:(hud.bottom-box.top)*sy,push:'down'}];
            // Small controls fade instead when the player walks underneath them.
            fadeTargets=[...panel.querySelectorAll(FADE_CONTROLS)].map(node=>({node,rect:node.getBoundingClientRect()}));
        }
        function fadeControls(){
            const box=canvas.getBoundingClientRect(),sx=box.width/viewWidth,sy=box.height/viewHeight;
            const off=D.camera(map,position,viewWidth,viewHeight,viewInsetTop,viewAvoid),x=box.left+(position.x-off.x)*sx,y=box.top+(position.y-off.y)*sy;
            const left=x-12*sx,right=x+12*sx,top=y-48*sy,bottom=y+2*sy;
            for(const {node,rect} of fadeTargets)node.classList.toggle('pw-faded',!!rect.width&&rect.left<right&&rect.right>left&&rect.top<bottom&&rect.bottom>top);
        }
        function applyDisplaySettings(){showLandmarks=root.PixelSettings.getSnapshot().landmarks;resize();}
        function markerObstacles(){
            const story=bridge.state().pixelStory;
            if(markerHUD&&markerHUD.story===story&&markerHUD.map===map)return markerHUD.rects;
            const box=canvas.getBoundingClientRect(),sx=viewWidth/box.width,sy=viewHeight/box.height;
            const rects=[...panel.querySelectorAll('.pw-header,.pw-header nav,.pw-location,.pw-location-body,.pw-minimap')].filter(n=>n.checkVisibility?.()!==false).map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>({left:(r.left-box.left)*sx,right:(r.right-box.left)*sx,top:(r.top-box.top)*sy,bottom:(r.bottom-box.top)*sy}));
            markerHUD={story,map,rects};return rects;
        }
        function saveProgress(){
            const reason=root.PixelSlotsUI?.blocked();
            if(reason)return {ok:false,message:reason.replaceAll('切換角色','保存或返回主選單')};
            if(root.PixelTreasure?.deferring||root.PixelBattle?.deferring||root.PixelIteration?.deferring)return {ok:false,message:'請先完成目前的結算。'};
            if(!active)return {ok:false,message:'目前位於主選單。'};
            const rollback=JSON.stringify(bridge.state());capturePosition();
            try{if(!bridge.save())throw Error('存檔失敗，進度尚未寫入，請重試保存。');}
            catch(error){gameState=JSON.parse(rollback);return {ok:false,message:error.message};}
            return {ok:true,message:'角色進度與位置已保存。'};
        }
        function returnToMainMenu(){
            const result=saveProgress();if(!result.ok)return result;
            bridge.stopIdle();leave();
            document.getElementById('game-main').style.display='none';
            document.getElementById('character-creation').style.display='none';
            document.getElementById('skill-selection').style.display='none';
            document.getElementById('start-screen').style.display='flex';
            return result;
        }
        function openDialog(title, className = '') {
            clearInput(); modalFocus = document.activeElement;
            el('pw-dialog-title').textContent = title;
            el('pw-dialog-body').replaceChildren();dialog.querySelector(':scope>.pw-menu-footer')?.remove();
            dialog.className = className;
            if (!dialog.open) dialog.showModal();
            el('pw-close-dialog').focus();
        }
        function closeDialog() {
            if (dialog.open) {dialog.close();root.PixelServiceAccess?.clear('dialog');}
            clearInput();
            if (modalFocus?.isConnected && !dialog.contains(modalFocus)) modalFocus.focus();
            else canvas.focus({preventScroll: true});
        }
        function resetEncounters() {
            // Distance in world pixels: independent of frame rate and input device.
            const bonus = root.ClassTalents?.rank(bridge.state(), 'support-16') || 0;
            // 8～32 格：最短仍留兩秒左右的喘息，最長可走八秒多，間隔才不會每次都差不多。
            encounterRemaining = D.TILE * (8 + Math.floor(Math.random() * 25)) * (1 + bonus / 10);
        }
        // 剛進地圖時，畫面用到的圖還沒到齊就先蓋住，到齊的同一格才掀開；最多等 8 秒，避免斷線時卡住。
        let freshMap = false, freshSince = null;
        function coverUntilReady(now) {
            if (!freshMap) return;
            const gate = root.PixelImageGate;
            for (const image of map.entry.kind === 'interior' ? [R.interiorTiles, R.interiorProps] : [R.terrain]) if (!image.naturalWidth) gate?.need(image);
            freshSince ??= now;
            const waiting = !!gate?.waiting && now - freshSince < 8000;
            el('pw-loading').hidden = !waiting;
            if (!waiting) freshMap = false;
        }
        // Copy the departing scene, with and without the traveller, before the map is replaced.
        function sceneShot(portal) {
            if (!root.PixelTeleportFX || !active || document.hidden || !ground?.width || !canvas.width) return null;
            const settings = root.PixelSettings?.getSnapshot?.();
            if (root.PixelSettings?.reducedMotion?.() || settings?.quality === 'eco') return null;
            const copy = paint => {const n = document.createElement('canvas'); n.width = canvas.width; n.height = canvas.height; paint(n.getContext('2d')); return n;};
            const view = {width: viewWidth, height: viewHeight, insetTop: viewInsetTop, avoid: viewAvoid}, scrap = document.createElement('canvas').getContext('2d');
            const state = {openedGates: bridge.state().pixelStory?.dialogue || {}, labelCtx: scrap, facing, npcs: root.PixelLife?.npcs(map.id) || [], treasures: root.PixelTreasure?.boxes(map) || [], hideActor: true};
            const offset = D.camera(map, position, viewWidth, viewHeight, viewInsetTop, viewAvoid);
            return {from: map.entry, at: {x: (portal ? (portal.x + .5) * D.TILE : position.x) - offset.x, y: (portal ? (portal.y + .5) * D.TILE : position.y) - offset.y}, full: copy(c => c.drawImage(canvas, 0, 0)),
                bare: copy(c => {c.setTransform(canvas.width / viewWidth, 0, 0, canvas.height / viewHeight, 0, 0); R.draw(c, map, ground, position, view, state);})};
        }
        // The new map is already live and saved underneath; the effect only covers the change.
        function showTeleport(shot, quick = false) {
            if (!shot || !active) return;
            root.PixelTeleportFX.play({...shot, host: panel, stage: canvas, view: {width: viewWidth, height: viewHeight}, to: map.entry, quick, ready: () => !freshMap,
                arrive: () => {const o = D.camera(map, position, viewWidth, viewHeight, viewInsetTop, viewAvoid); return {x: position.x - o.x, y: position.y - o.y};}});
        }
        function setMap(entry, landing, restoring = false) {
            root.PixelTeleportFX?.stop();
            root.PixelServiceAccess?.clear('map');
            resetEncounters();
            facing = 'down';
            map = D.makeMap(entry, catalog);
            if(entry.kind==='region'){
                const boss=root.RegionMonsterCatalog?.getBoss(map.id);
                if(boss)root.PixelBattleMotion?.preloadRegionBoss?.(boss.id);
                // Decode the same WebP used by the arena and its zoom layer before combat.
                if(root.PixelBattleBackgrounds&&root.Image){
                    const background=new Image();
                    background.src=root.PixelBattleBackgrounds.path(map.id);
                    background.decode?.().catch(()=>{ /* CSS will retry on entry. */ });
                }
            }
            freshMap = true; freshSince = null;
            root.PixelMounts.enterScene(bridge.state(), entry.kind);
            updateMountButton();
            position = D.safeLanding(map,landing,root.PixelLife?.npcs(map.id)||[]);
            rebuildGround(); near = null; nearStation = null; portalLatch = D.portalAt(map,position,28)?.id || null;
            clearInputKeepStick();
            el('pw-title').textContent = entry.name;
            el('pw-task-tracker').open = false;
            el('pw-kind').textContent = entry.group;
            root.PixelStory?.refreshTracker();root.PixelLongform?.refreshTracker();root.PixelSidequests?.refreshTracker();
            const safeZone=['town','village','interior'].includes(entry.kind),combatZone=['region','dungeon','time','element','endless'].includes(entry.kind);
            el('pw-safety').dataset.zone=safeZone?'safe':combatZone?'combat':'exploration';
            el('pw-safety').textContent=entry.kind==='region'?'戰鬥區 · 每戰 1 體力':safeZone?'安全區':combatZone?'戰鬥區 · 試煉之地':'場景探索';
            showWeather(true);
            root.PixelBattle?.updateMapHUD();
            message('');
            if (dialog.open) closeDialog();
            root.PixelTreasure?.sync(map);
            updateNearby();
            root.PixelMusic?.refresh();
        }
        // Finish resumed battles before opening the map.
        function requestEntry() {
            clearTimeout(entryTimer);
            const attempt = () => {
                entryTimer = null;
                if (active) return;
                if (bridge.ready()) { entryTimer = setTimeout(attempt, 250); return; }
                enter();
            };
            // Enter before the next paint, so loading never flashes the legacy HUD.
            attempt();
        }
        function enter() {
            if (active) return true;
            const blocked = bridge.ready();
            if (blocked) { root.alert(blocked); return false; }
            clearTimeout(entryTimer); entryTimer = null;
            bridge.stopIdle();
            previousFocus = document.activeElement;
            const viewport = document.querySelector('meta[name="viewport"]');
            previousViewport = viewport?.getAttribute('content');
            viewport?.setAttribute('content', 'width=device-width, initial-scale=1.0');
            document.getElementById('app-root').inert = true;
            document.body.classList.add('pixel-world-active');
            panel.hidden = false; active = true; returnAnchor = null;root.PixelActivity?.mount(el('pw-activity'));
            root.PixelCharacterArt?.sprite(bridge.state().player.class);
            restorePosition(); announceCurios(true); resize(); canvas.focus({preventScroll: true});
            lastFrame = performance.now(); frame = requestAnimationFrame(tick);
            return true;
        }
        function leave() {
            if(root.PixelBattle?.active)return false;
            clearTimeout(entryTimer); entryTimer = null;
            if (!active) return;
            root.PixelTeleportFX?.stop();
            capturePosition(); root.PixelLife?.close();root.PixelServiceAccess?.clear('leave');
            clearInput(); if (dialog.open) dialog.close();
            active = false; cancelAnimationFrame(frame);
            panel.hidden = true; document.body.classList.remove('pixel-world-active');
            document.getElementById('app-root').inert = false;
            const viewport = document.querySelector('meta[name="viewport"]');
            if (previousViewport !== null) viewport?.setAttribute('content', previousViewport);
            previousFocus?.focus({preventScroll: true});
            map = null; replaceGround(null); position = null; returnAnchor = null;
            root.PixelMusic?.refresh();
        }
        function changeMap(id, portal) {
            if(root.PixelBattle?.active)return false;
            const entry = catalog.get(id), result = access(entry);
            if (!result.allowed) { message(result.reason); return false; }
            root.PixelServiceAccess?.clear('map');
            const dungeon = type => !['town', 'village', 'region', 'interior'].includes(type);
            if ((dungeon(entry.kind) && !dungeon(map.entry.kind)) || (entry.chronicle&&!map.entry.chronicle)) {
                returnAnchor = {id: map.id, position: {...position}};
            }
            let landing = null;
            if (['region', 'town', 'village'].includes(entry.kind)) {
                const destination = D.makeMap(entry, catalog);
                const reciprocal = destination.portals.find(p => p.target === map.id);
                if (reciprocal) landing = portal?.road && reciprocal.road ? D.roadLanding(portal,position,reciprocal)
                    : {x: (reciprocal.x + 0.5) * D.TILE, y: (reciprocal.y + 2.5) * D.TILE};
            }
            // Roads and doors are walked through; only arrays carry the traveller by light.
            const shot = portal && !portal.road && !portal.door ? sceneShot(portal) : null;
            setMap(entry, landing);
            showTeleport(shot, !portal?.group);
            if(portal?.road){facing=portal.edge;capturePosition();}
            if (portal) message(`已抵達 ${entry.name} · 此次切圖未消耗資源`);
            return true;
        }
        function updateNearby() {
            near = map.portals.find(p => Math.hypot(position.x - (p.x + 0.5) * D.TILE, position.y - (p.y + 0.5) * D.TILE) < 58) || null;
            nearNpc = root.PixelLife?.nearby(map.id,position,facing) || null;
            const currentNode = map.entry.questId && root.PixelLongformSystem?.view(bridge.state(),map.entry.questId)?.node?.id;
            const stationNearby = s=>Math.hypot(position.x-(s.x+.5)*D.TILE,position.y-(s.y+.5)*D.TILE)<54;
            nearStation = (currentNode && map.stations?.find(s=>s.nodeId===currentNode&&stationNearby(s))) || map.stations?.find(stationNearby) || null;
            nearStation = root.PixelWeatherQuests ? root.PixelWeatherQuests.station(map,position,nearStation) : nearStation;
            // An animal wandering past must not take the button away from the errand.
            if(nearStation?.service==='weather')nearNpc=null;
            nearTreasure = (root.PixelTreasure?.boxes(map)||[]).filter(b=>!b.opened&&Math.hypot(position.x-(b.x+.5)*D.TILE,position.y-(b.y+.5)*D.TILE)<54).sort((a,b)=>Math.hypot(position.x-(a.x+.5)*32,position.y-(a.y+.5)*32)-Math.hypot(position.x-(b.x+.5)*32,position.y-(b.y+.5)*32))[0] || null;
            // Pets are always close by, so they only offer themselves once the player stands still with nothing else to do.
            if(moving)stoodAt=performance.now();
            nearPet=!nearNpc&&!nearStation&&!nearTreasure&&!near&&!moving&&performance.now()-stoodAt>450?root.PixelPetLife?.target(retinue,position)||null:null;
            const cooling=!nearNpc&&nearStation?.service==='feature'?root.PixelMapFeatures.wait(bridge.state(),map.id):0;
            const interact = el('pw-interact'), disabled = (!nearNpc && !nearStation && !nearTreasure && !near?.guardId && !nearPet) || !!cooling || modalOpen();
            if (interact.disabled !== disabled) interact.disabled = disabled;
            interact.hidden = !nearNpc && !nearStation && !nearTreasure && !near?.guardId && !nearPet;
            el('pw-inspect').hidden=nearStation?.service==='weather'||(!nearNpc&&!nearStation&&!near&&!nearTreasure)||modalOpen();
            for (const [node, text] of [
                [el('pw-near'), nearNpc ? `${nearNpc.name} · ${nearNpc.role}` : nearStation ? nearStation.label+(cooling?` · ${root.PixelMapFeatures.waitText(cooling)}後可再互動`:'') : nearTreasure ? '寶箱 · 可能有物資，也可能藏有陷阱' : near?.guardId&&!root.PixelGatekeepers.unlocked(bridge.state(),near.guardId)?`${near.label} · 先與${near.guardName}交談`:near ? near.label : nearPet ? root.PixelPetLife.nameOf(nearPet.actor.id) : ''],
                [interact.firstChild, nearNpc ? (nearNpc.interaction||'交談')+' ' : nearStation?.service==='rest' ? '休息 ' : nearStation?.verb ? cooling?'冷卻中 ':nearStation.verb+' ' : nearTreasure ? '查看寶箱 ' : nearPet ? root.PixelPetLife.verb(nearPet.actor.id)+' ' : '互動 '],
                [el('pw-coordinates'), `${Math.floor(position.x / D.TILE)}, ${Math.floor(position.y / D.TILE)} · 北 ↑`],
            ]) if (node.textContent !== text) node.textContent = text;
        }
        function groupEntries(group) {
            if (group === 'time') return catalog.entries.filter(e => e.kind === 'time');
            if (group === 'endless') {
                const checkpoint = Math.max(1, Number(bridge.state().endlessMode?.checkpoint) || 1);
                return checkpoint > 1 ? [catalog.get('endless/1'), catalog.get(`endless/${checkpoint}`)] : [catalog.get('endless/1')];
            }
            const [kind, sourceId] = group.split(':');
            return catalog.entries.filter(e => e.kind === kind && (!sourceId || e.sourceId === sourceId));
        }
        function entryButton(entry, onClick, enabled) {
            const status = access(entry), button = document.createElement('button');
            button.className = 'pw-entry' + (status.allowed ? '' : ' locked');
            const title = document.createElement('strong'); title.textContent = entry.name;
            const description = document.createElement('small'); description.textContent = status.reason;
            button.append(title, description);
            if (enabled && !status.allowed) button.disabled = true;
            button.addEventListener('click', () => onClick(entry));
            return button;
        }
        function chooseDestinations(portal) {
            const source=map.id, quote=id=>root.PixelTravel.destinationQuote(bridge.state(),catalog,bridge.context(),source,id,D.checkAccess);
            openDialog('傳送陣','pw-teleport-dialog pw-teleport-map-dialog');
            const body=el('pw-dialog-body'),note=document.createElement('p');note.className='pw-dialog-note';note.setAttribute('role','status');
            note.textContent=`所在地：${map.entry.name} · 持有 ${bridge.state().player.gold.toLocaleString()} 靈石 · 每段路程 ${root.PixelTravel.RATE} 靈石`;
            const candidates=[...catalog.entries],checkpoint=Number(bridge.state().endlessMode?.checkpoint)||1;
            if(checkpoint>1)candidates.push(catalog.get(`endless/${checkpoint}`));
            for(const quest of root.PixelLongformSystem.campaign(bridge.state())?.quests||[]){
                if(!root.PixelLongformSystem.view(bridge.state(),quest.id).accepted)continue;
                quest.rooms.forEach((_,room)=>candidates.push(catalog.get(`longform/${quest.id}/${room}`)));
            }
            const available=candidates.filter(e=>e&&e.id!==source&&access(e).allowed&&Number.isFinite(quote(e.id).cost));
            const layout=document.createElement('div');layout.className='pw-teleport-atlas';
            const chart=document.createElement('div'),legend=document.createElement('p');legend.className='pw-teleport-legend';legend.textContent='● 可傳送地點　◎ 目前位置　◆ 試煉入口';
            const scroll=document.createElement('div');scroll.className='pw-teleport-map-scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label','傳送地圖，可捲動查看各地');
            const world=document.createElement('div');world.className='pw-teleport-map';
            const art=document.createElement('img');art.src='assets/pixel-world/world-overview.png';art.alt='山海十境世界地圖';world.append(art);
            const svgNS='http://www.w3.org/2000/svg',roads=document.createElementNS(svgNS,'svg');roads.setAttribute('viewBox','0 0 100 100');roads.setAttribute('preserveAspectRatio','none');roads.classList.add('pw-teleport-route');world.append(roads);
            const detail=document.createElement('aside');detail.className='pw-teleport-detail';detail.setAttribute('aria-label','選定傳送地點');
            const coordinates=new Map(),pins=[];
            const current=document.createElement('h3');current.textContent='選擇地圖上的傳送點';const instructions=document.createElement('p');instructions.textContent='點選地標查看目的地與費用。村鎮內的屋舍、副本難度與秘境樓層可在選定地標後切換。';detail.append(current,instructions);
            function select(entry,pin){
                detail.replaceChildren();for(const marker of pins)marker.button.setAttribute('aria-pressed',String(marker===pin));
                const title=document.createElement('h3');title.textContent=pin.label;
                const label=document.createElement('label');label.textContent='目的地';label.htmlFor='pw-teleport-destination';
                const select=document.createElement('select');select.id='pw-teleport-destination';
                for(const optionEntry of pin.entries){const option=document.createElement('option');option.value=optionEntry.id;option.textContent=optionEntry.name;select.append(option);}select.value=entry.id;
                select.onchange=()=>showFare(pin.entries.find(e=>e.id===select.value));
                const fare=document.createElement('div');fare.className='pw-teleport-fare';
                function showFare(chosen){
                    const price=quote(chosen.id);fare.replaceChildren();
                    const category=document.createElement('p');category.textContent=chosen.group;
                    const cost=document.createElement('strong');cost.textContent=`${price.cost} 靈石`;
                    const route=document.createElement('p');route.className='pw-teleport-itinerary';route.textContent=price.path.map(id=>catalog.get(id)?.name||id).join(' → ');
                    const remaining=document.createElement('p');remaining.textContent=price.allowed?`傳送後剩餘 ${(bridge.state().player.gold-price.cost).toLocaleString()} 靈石`:price.reason;
                    const button=document.createElement('button');button.dataset.teleportTo=chosen.id;button.textContent=`傳送至 ${chosen.name}`;button.disabled=!price.allowed;button.onclick=()=>confirmDestination(chosen);
                    fare.append(category,cost,route,remaining,button);
                    roads.replaceChildren();const points=price.path.map(id=>coordinates.get(id)||coordinates.get(catalog.get(id)?.parentId)).filter(Boolean);
                    if(points.length>1){const line=document.createElementNS(svgNS,'polyline');line.setAttribute('points',points.map(p=>p.join(',')).join(' '));roads.append(line);}
                }
                detail.append(title,label,select,fare);showFare(entry);
            }
            function pin(label,x,y,entries,special=false){
                const reachable=entries.filter(e=>available.some(a=>a.id===e.id)),isCurrent=entries.some(e=>e.id===source);
                if(!reachable.length&&!isCurrent)return;
                const button=document.createElement('button');button.className='pw-teleport-pin';button.dataset.teleportPin=entries[0].id;button.dataset.kind=special?'special':'place';button.classList.toggle('current',isCurrent);
                button.style.left=`${x}%`;button.style.top=`${y}%`;button.setAttribute('aria-pressed','false');
                if(isCurrent)button.setAttribute('aria-current','location');
                const name=document.createElement('span');name.textContent=(isCurrent?'◎ ':special?'◆ ':'● ')+label;
                const fee=document.createElement('small');fee.textContent=isCurrent?'目前位置':`${Math.min(...reachable.map(e=>quote(e.id).cost))} 靈石${reachable.length>1?' 起':''}`;
                button.append(name,fee);const marker={button,label,entries:reachable};pins.push(marker);
                button.disabled=!reachable.length;button.onclick=()=>{select(reachable[0],marker);if(root.matchMedia('(max-width:760px)').matches)detail.scrollIntoView({block:'nearest',behavior:'instant'});};
                for(const entry of entries)coordinates.set(entry.id,[x,y]);world.append(button);
            }
            const localEntries=id=>[catalog.get(id),...available.filter(e=>e.parentId===id)];
            pin('青禾村',28,82,localEntries('village'));pin('青雲城',50,76,localEntries('town'));
            const villagePins={red_maple:[43,49],returning_tide:[88,26],listening_cloud:[17,23],lantern_ferry:[19,37]};
            for(const v of root.PixelSettlements.villages)pin(v.name,...(villagePins[v.id]||v.pin),localEntries(`village/${v.id}`));
            catalog.sources.regions.forEach((region,i)=>pin(region.name,...REGION_PINS[i],localEntries(region.id)));
            for(const[id,x,y]of [['exp',30,71],['gold',10,56],['equipment',54,49],['material',63,87],['boss',7,43]]){const entries=groupEntries(`dungeon:${id}`);pin(entries[0].shortName,x,y,entries,true);}
            pin('五行秘境',85,77,candidates.filter(e=>e.kind==='element'),true);pin('時辰秘境',86,55,groupEntries('time'),true);pin('無盡挑戰塔',70,44,groupEntries('endless'),true);
            const hint=document.createElement('p');hint.className='pw-teleport-map-hint';hint.textContent='地圖可橫向與縱向捲動 · 僅標示已解鎖的傳送點';
            scroll.append(world);chart.append(legend,scroll,hint);layout.append(chart,detail);body.append(note,layout);
            const here=coordinates.get(source);if(here){scroll.scrollLeft=world.offsetWidth*here[0]/100-scroll.clientWidth/2;scroll.scrollTop=world.offsetHeight*here[1]/100-scroll.clientHeight/2;}
            function confirmDestination(entry){
                const price=quote(entry.id);if(!price.allowed){note.textContent=price.reason;return;}
                openDialog('確認傳送','pw-teleport-dialog');const content=el('pw-dialog-body'),summary=document.createElement('p');summary.className='pw-dialog-note';
                summary.textContent=`${map.entry.name} → ${entry.name} · ${price.distance} 段路程 · 費用 ${price.cost} 靈石。傳送後剩餘 ${bridge.state().player.gold-price.cost} 靈石。`;
                const actions=document.createElement('div');actions.className='pw-teleport-actions';const confirm=document.createElement('button'),cancel=document.createElement('button');
                confirm.textContent=`確認傳送 · ${price.cost} 靈石`;cancel.textContent='取消';cancel.onclick=()=>chooseDestinations(portal);let finished=false;
                confirm.onclick=()=>{
                    if(finished)return;
                    const blocked=bridge.ready(),latest=quote(entry.id);
                    if(blocked||root.PixelTreasure?.pending||map.id!==source||!root.PixelGatekeepers.unlocked(bridge.state(),portal.guardId)||Math.hypot(position.x-(portal.x+.5)*D.TILE,position.y-(portal.y+.5)*D.TILE)>=72){summary.textContent=blocked||'目前不能使用這座傳送陣，請回到法陣重新選擇。';return;}
                    if(!latest.allowed||latest.cost!==price.cost){summary.textContent=latest.allowed?'費用已改變，請重新選擇目的地。':latest.reason;return;}
                    const shot=sceneShot(portal);capturePosition();const before=JSON.stringify(bridge.state()),oldMap=map,oldPosition=position,oldFacing=facing,oldAnchor=returnAnchor;
                    const destination=D.makeMap(entry,catalog),arrival=destination.portals.find(p=>p.group==='longform');
                    const landing=D.safeLanding(destination,arrival?{x:(arrival.x+.5)*D.TILE,y:(arrival.y+1.5)*D.TILE}:undefined,root.PixelLife.npcs(entry.id));
                    finished=true;
                    // Stage only position and fare. Publish the new scene after their single save succeeds.
                    map=destination;position=landing;facing='down';returnAnchor=entry.chronicle||!['town','village','region','interior'].includes(entry.kind)?{id:source,position:{...oldPosition}}:null;
                    bridge.state().player.gold-=latest.cost;root.PixelActivity?.because('傳送至 '+entry.name);
                    try{if(!bridge.save())throw Error('存檔失敗');}
                    catch(error){gameState=JSON.parse(before);map=oldMap;position=oldPosition;facing=oldFacing;returnAnchor=oldAnchor;finished=false;summary.textContent='傳送未完成：存檔失敗，靈石與位置已還原，可重試。';return;}
                    setMap(entry,landing);capturePosition();showTeleport(shot);root.PixelBattle?.updateMapHUD();message(`已抵達 ${entry.name} · 傳送花費 ${latest.cost} 靈石`);
                };
                actions.append(cancel,confirm);content.append(summary,actions);confirm.focus();
            }

        }
        function choosePortal(portal, parent = null) {
            if(portal.group==='longform'){chooseDestinations(portal);return;}
            if(map.id==='town'&&['dungeon','element'].includes(portal.group)){
                openDialog(portal.label,'pw-hub-dialog');
                const hint=document.createElement('p'),list=document.createElement('div');
                hint.className='pw-dialog-note';hint.textContent=portal.group==='dungeon'?'先選擇試煉種類，再選難度。':'先選擇五行，再選擇樓層。';
                list.className='pw-hub-options';
                const details=portal.group==='dungeon'?{
                    exp:['修','#d6ac73','經驗修煉'],gold:['財','#dec47a','靈石收益'],equipment:['器','#9bc0ce','裝備蒐集'],material:['材','#abc68e','靈材蒐集'],boss:['戰','#d79d8c','首領挑戰'],
                }:{metal:['金','#d8bf7b','金行'],wood:['木','#a7c98e','木行'],water:['水','#95c5dc','水行'],fire:['火','#dc9d87','火行'],earth:['土','#c8af8f','土行']};
                for(const [sourceId,[symbol,color,description]] of Object.entries(details)){
                    const group=portal.group+':'+sourceId,entries=groupEntries(group);if(!entries.length)continue;
                    const button=document.createElement('button'),mark=document.createElement('span'),text=document.createElement('span'),title=document.createElement('strong'),note=document.createElement('small');
                    button.type='button';button.className='pw-hub-option';button.dataset.portalGroup=group;button.style.setProperty('--hub-color',color);
                    mark.className='pw-hub-symbol';mark.textContent=symbol;mark.setAttribute('aria-hidden','true');
                    title.textContent=entries[0].shortName;const available=entries.filter(e=>access(e).allowed).length;
                    note.textContent=available?description+' · '+available+' / '+entries.length+(portal.group==='dungeon'?' 階可進入':' 層可進入'):access(entries[0]).reason;
                    button.disabled=!available;text.append(title,note);button.append(mark,text);
                    button.onclick=()=>choosePortal({...portal,group,label:entries[0].shortName},portal);list.append(button);
                }
                el('pw-dialog-body').append(hint,list);list.querySelector('button:not(:disabled)')?.focus();return;
            }
            openDialog(portal.label);
            if(parent){
                const back=document.createElement('button');back.type='button';back.className='pw-hub-back';back.textContent='← 返回'+parent.label;back.onclick=()=>choosePortal(parent);el('pw-dialog-body').append(back);
            }
            const hint = document.createElement('p'); hint.className = 'pw-dialog-note';
            hint.textContent = '選擇目的地';
            const list = document.createElement('div'); list.className = 'pw-entry-list';
            for (const entry of groupEntries(portal.group)) list.append(entryButton(entry, chosen => {
                // Recheck live rules (especially time-of-day) on the final click.
                if (!changeMap(chosen.id, portal)) { hint.textContent = access(chosen).reason; }
            }, true));
            el('pw-dialog-body').append(hint, list);
        }
        // 客舍歇息：可以只休息，也可以歇到指定的時辰（每個現實日限次數）。
        function restMenu() {
            const blocked=bridge.ready();
            if(blocked){message(blocked);return;}
            openDialog('客舍歇息','pw-rest');
            const now=getCurrentTimeCycle(),left=getRestSkipLeft(),note=document.createElement('p');note.className='pw-dialog-note';
            note.textContent=`現在是${now.name}時。歇到指定時辰今日還可 ${left} / ${REST_SKIP_DAILY_LIMIT} 次（每日重置）；寶箱與奇物商人不會因此提早。`;
            const plain=document.createElement('button');plain.type='button';plain.className='pw-rest-plain';plain.textContent='只休息 · 回滿氣血';plain.onclick=()=>{closeDialog();restAtBed();};
            const grid=document.createElement('div');grid.className='pw-rest-grid';
            for(const o of getRestSkipOptions()){
                const b=document.createElement('button'),name=document.createElement('strong'),when=document.createElement('small'),tags=document.createElement('span');
                b.type='button';b.disabled=left<=0;b.dataset.restIndex=o.index;name.textContent=o.dizhi+'時';when.textContent=`${o.tomorrow?'明日':'今日'} · ${o.name}`;
                for(const [text,kind] of [[o.dungeon,'dungeon'],[o.timing,o.timing==='吉時'?'good':'bad']]){if(!text)continue;const tag=document.createElement('em');tag.dataset.kind=kind;tag.textContent=text;tags.append(tag);}
                b.append(name,when,tags);b.onclick=()=>restTo(o);grid.append(b);
            }
            el('pw-dialog-body').append(note,plain,grid);plain.focus();
        }
        function restTo(option) {
            const state=bridge.state(),player=state.player,before={hp:player.hp,rested:state.gameClock.rested,skip:state.restSkip};
            if(!restSkipTo(option.index)){closeDialog();message('今日歇到指定時辰的次數已用完。');return;}
            if(Number.isFinite(player.maxHp)&&player.maxHp>0)player.hp=Math.max(player.hp,player.maxHp);
            capturePosition();closeDialog();
            if(bridge.save())message(`一覺睡到${option.name}時，氣血已回滿，進度已保存。今日還可 ${getRestSkipLeft()} 次。`);
            else{player.hp=before.hp;state.gameClock.rested=before.rested;state.restSkip=before.skip;recalculateStats();message('歇息未完成：存檔失敗，請重試或先匯出備份。');}
            showWeather(true);root.PixelBattle?.updateMapHUD();
        }
        function restAtBed() {
            const blocked=bridge.ready();
            if(blocked){message(blocked);return;}
            const player=bridge.state().player, previousHp=player.hp;
            if(!Number.isFinite(player.maxHp)||player.maxHp<=0||!Number.isFinite(previousHp)){
                message('目前氣血資料異常，無法休息。');return;
            }
            // 客舍每天第一次休息另回 30 點體力（不超過上限）；體力已滿時不佔用當天這一次。
            const state=bridge.state(), today=new Date().setHours(0,0,0,0), previousAp=player.ap, previousDay=state.innApRestDay;
            const apGain=previousDay!==today&&Number.isFinite(previousAp)&&previousAp<player.maxAp?Math.min(30,Math.ceil(player.maxAp-previousAp)):0;
            if(previousHp>=player.maxHp&&!apGain){message(previousDay===today&&previousAp<player.maxAp?'氣血已滿，今天已在客舍養過體力。':'氣血已滿，無須休息。');return;}
            player.hp=player.maxHp;
            if(apGain){player.ap=Math.min(player.maxAp,previousAp+apGain);state.innApRestDay=today;}
            capturePosition();
            const healed=Math.ceil(player.hp-previousHp), parts=[healed>0?`回復 ${healed} 點氣血`:'', apGain?`回復 ${apGain} 點體力（每日一次）`:''].filter(Boolean).join('、');
            if(bridge.save())message(`免費休息完成，${parts}，進度已保存。`);
            else{player.hp=previousHp;player.ap=previousAp;state.innApRestDay=previousDay;message('休息未完成：存檔失敗，請重試或先匯出備份。');}
            root.PixelBattle?.updateMapHUD();
        }
        function interact() {
            if(root.PixelTreasure?.pending){root.PixelJourney.open('treasure');return;}
            if(root.PixelBattle?.active)return false;
            if (!active || modalOpen() || (!near && !nearNpc && !nearStation && !nearTreasure && !nearPet)) return;
            clearInput();
            if(nearPet&&!near&&!nearNpc&&!nearStation&&!nearTreasure){petTouch(nearPet);return;}
            if (nearNpc) {root.PixelLife.talk(nearNpc.id);return;}
            if(nearTreasure&&!nearStation){root.PixelTreasure.open(map,nearTreasure.id);return;}
            if(nearStation){
                nearStation=root.PixelWeatherQuests?.station(map,position,nearStation)||nearStation;
                if(nearStation.service==='weather'){const said=root.PixelWeatherQuests.use(map,nearStation,position,()=>bridge.save());if(said)message(said);updateNearby();return;}
                if(nearStation.service==='longform'){root.PixelLongform.interact(nearStation);return;}
                if(nearStation.service==='feature'){const left=root.PixelMapFeatures.wait(bridge.state(),map.id);if(left){message(`${nearStation.label}：還要 ${root.PixelMapFeatures.waitText(left)}才能再互動。`);return;}const got=root.PixelMapFeatures.use(map,nearStation,()=>bridge.save());if(got)message(got.gain?`${nearStation.label}：獲得 ${got.gain}`:`${nearStation.label}：今天的素材已經領過，明天會再有。`);return;}
                // 場內試煉臺直接開啟該場的挑戰選單，不必再走去找引路人；只開放這一頁。
                if(['tower','elements','timeDungeons','dungeons'].includes(nearStation.service)){const page=nearStation.service;root.PixelServiceAccess.withContinuation(page,()=>root.PixelJourney.open(page));return;}
                if(nearStation.service==='rest'){restMenu();return;}
                if(nearStation.service==='rest-pending'){message('此處僅提供住宿登記；休養可前往青禾村客舍。');return;}
                if(nearStation.service==='save'){capturePosition();message(bridge.save()?'進度與室內位置已保存。':'存檔失敗，請從角色名冊匯出備份。');}
                else root.PixelLife.open(nearStation.service);
                return;
            }
            if(!near?.road)usePortal(near);
        }
        function petTouch(member){
            if(!root.PixelPetLife.touch(member,position))return;
            const dx=member.x-position.x,dy=member.y-position.y;
            facing=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
        }
        // A click or tap on a pet greets it, unless a person, door or chest is standing in the same spot.
        canvas.addEventListener('click',e=>{
            if(!active||!map||modalOpen()||!retinue.length)return;
            const box=canvas.getBoundingClientRect(),camera=D.camera(map,position,viewWidth,viewHeight,viewInsetTop,viewAvoid);
            const member=root.PixelPetLife?.at(retinue,(e.clientX-box.left)*viewWidth/box.width+camera.x,(e.clientY-box.top)*viewHeight/box.height+camera.y);
            if(member&&!inspection.targetAt({x:e.clientX,y:e.clientY}))petTouch(member);
        });
        function usePortal(portal) {
            if(portal.road&&facing!==portal.edge)return;
            clearInputKeepStick();
            if(portal.guardId&&!root.PixelGatekeepers.unlocked(bridge.state(),portal.guardId)){
                message(`請先與${portal.guardName}完成交談，啟用「${portal.label}」法陣。`);return;
            }
            if (portal.id === 'exit' && (map.entry.kind!=='interior'||map.entry.chronicle) && returnAnchor) {
                const anchor = returnAnchor, shot = portal.door ? null : sceneShot(portal); returnAnchor = null;
                setMap(catalog.get(anchor.id), anchor.position); showTeleport(shot, true); return;
            }
            if (portal.group) choosePortal(portal);
            else changeMap(portal.target, portal);
        }
        function openMenu() {
            if(root.PixelTreasure?.pending){root.PixelJourney.open('treasure');return;}
            if(root.PixelBattle?.active)return false;
            if (!active) return;
            openDialog('行旅選單','pw-travel-dialog');
            const body = el('pw-dialog-body');
            const list = document.createElement('div'); list.className = 'pw-menu-sections';
            const sections = [
                ['隨身整備', [
                    ['背包與道具', '隨時使用補給、整理行囊', () => root.PixelLife.open('bag')],
                    ['角色與裝備', '隨時查看人物與更換裝備', () => root.PixelLife.open('character')],
                    ['詳細屬性', '查看人物狀態、戰力與屬性來源', () => root.PixelLife.open('stats')],
                    ['補給清單', '查看隨身生命藥與數量', () => root.PixelLife.open('supplies')],
                ]],
                ['自動規則', [
                    ['自動整備設定', '保存後續自動換裝、分解與保護規則', () => root.PixelLife.open('autoGearSettings')],
                ]],
                ['系統設定', [
                    ['遊戲設定', '聲音、畫面、控制與返回主選單', () => root.PixelSettings.open()],
                    ['九職業角色名冊', '切換角色、匯入與匯出備份', () => root.PixelSlotsUI.open()],
                    ['保存進度', '保存目前位置與角色資料', () => {capturePosition(); message(bridge.save()?'進度與位置已保存。':'存檔失敗，請從角色名冊匯出備份。');closeDialog();}],
                    [showLandmarks ? '隱藏地標名稱' : '顯示地標名稱', '靠近時顯示額外地標名稱', () => {if(root.PixelSettings)root.PixelSettings.update({landmarks:!showLandmarks});else showLandmarks=!showLandmarks;closeDialog();}],
                ]],
            ];
            const entries=sections.flatMap(([group,actions])=>actions.map(([text,hint,action])=>({group,text,hint,action})));
            const common=['背包與道具','角色與裝備','詳細屬性','補給清單','自動整備設定','遊戲設定','九職業角色名冊','保存進度'];
            let selected='常用入口';
            const browser=document.createElement('div');browser.className='pw-menu-browser';
            const toolbar=document.createElement('div');toolbar.className='pw-menu-searchbar';
            const label=document.createElement('label');label.htmlFor='pw-menu-search';label.textContent='搜尋功能';
            const search=document.createElement('input');search.id='pw-menu-search';search.type='search';search.placeholder='搜尋功能或設定';search.autocomplete='off';
            const clear=document.createElement('button');clear.textContent='清除';clear.setAttribute('aria-label','清除搜尋');clear.hidden=true;
            const status=document.createElement('p');status.className='pw-menu-status';status.setAttribute('role','status');
            toolbar.append(label,search,clear);
            search.addEventListener('keydown',event=>{
                if(event.isComposing)return;
                if(event.key==='ArrowDown'||event.key==='Enter'){
                    event.preventDefault();
                    list.querySelector('button')?.focus();
                }
            });
            const layout=document.createElement('div');layout.className='pw-menu-layout';
            const nav=document.createElement('nav');nav.className='pw-menu-categories';nav.setAttribute('aria-label','功能分類');
            list.id='pw-menu-results';list.tabIndex=0;list.setAttribute('aria-label','功能列表');
            function render() {
                const query=search.value.trim().toLocaleLowerCase(),words=query.split(/\s+/).filter(Boolean);
                const matches=query ? entries.filter(entry=>words.every(word=>`${entry.text} ${entry.hint} ${entry.group}`.toLocaleLowerCase().includes(word)))
                    : selected==='常用入口' ? common.map(text=>entries.find(entry=>entry.text===text)) : entries.filter(entry=>entry.group===selected);
                clear.hidden=!search.value;
                nav.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(!query&&button.dataset.menuCategory===selected)));
                status.textContent=query ? `找到 ${matches.length} 個功能` : `${selected} · ${matches.length} 個功能`;
                list.replaceChildren();list.scrollTop=0;
                if (!matches.length) {
                    const empty=document.createElement('p');empty.className='pw-menu-empty';empty.textContent='找不到符合的功能，試試其他名稱或用途，或清除搜尋查看分類。';list.append(empty);return;
                }
                const groups=query ? sections.map(([heading])=>heading) : [selected];
                for(const heading of groups) {
                    const actions=query ? matches.filter(entry=>entry.group===heading) : matches;
                    if(!actions.length)continue;
                    const section=document.createElement('section'),title=document.createElement('h3');section.dataset.menuGroup=heading;title.textContent=heading;section.append(title);
                    const grid=document.createElement('div');grid.className='pw-menu-actions';
                    for(const {group,text,hint,action} of actions) {
                        const button=document.createElement('button'),strong=document.createElement('strong'),small=document.createElement('small');
                        button.dataset.menuGroup=group;strong.textContent=text;small.textContent=hint;
                        const icon=document.createElement('span');icon.className='pw-menu-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=text==='遊戲設定'?'⚙':text[0];
                        const art=root.PixelUIArt.menu(text);if(art)icon.replaceChildren(art);
                        button.append(icon,strong,small);button.onclick=action;grid.append(button);
                    }
                    section.append(grid);list.append(section);
                }
            }
            for(const heading of [selected,...sections.map(([heading])=>heading)]) {
                const button=document.createElement('button'),text=document.createElement('span'),count=document.createElement('small');
                button.dataset.menuCategory=heading;button.setAttribute('aria-controls',list.id);
                text.textContent=heading;count.textContent=heading===selected ? common.length : entries.filter(entry=>entry.group===heading).length;count.setAttribute('aria-hidden','true');
                button.append(text,count);button.onclick=()=>{selected=heading;search.value='';render();};nav.append(button);
            }
            search.addEventListener('input',event=>{if(!event.isComposing)render();});search.addEventListener('compositionend',render);
            clear.onclick=()=>{search.value='';render();search.focus();};
            layout.append(nav,list);
            const footer=document.createElement('div');footer.className='pw-menu-footer';
            const resume=document.createElement('button');resume.textContent='繼續行旅';resume.onclick=closeDialog;
            footer.append(status,resume);browser.append(toolbar,layout);body.append(browser);body.after(footer);render();
        }
        function openLocalMap() {
            if(root.PixelTreasure?.pending||root.PixelBattle?.active||!active)return false;
            openDialog('地圖 · '+(map.entry?.name||el('pw-title').textContent),'pw-localmap-dialog');
            const T=D.TILE,body=el('pw-dialog-body'),layout=document.createElement('div');layout.className='pw-localmap';
            const stage=document.createElement('div');stage.className='pw-localmap-stage';
            const chart=document.createElement('canvas'),scale=Math.max(4,Math.min(16,Math.floor(960/Math.max(map.width,map.height))));
            chart.width=map.width*scale;chart.height=map.height*scale;chart.setAttribute('role','img');
            const g=chart.getContext('2d');
            for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
                const tile=map.tiles[y][x];
                g.fillStyle=tile==='path'||tile==='bridge'||tile==='stone'||tile==='floor'?'#d5c5b5':tile==='water'?'#668594':tile==='wall'||tile==='solid'?'#45404b':tile==='void'?'#29262e':'#7a8270';
                g.fillRect(x*scale,y*scale,scale,scale);
            }
            const groups=new Map();
            for(const portal of map.portals){const key=portal.label||portal.id,item=groups.get(key)||{label:key,x:0,y:0,n:0,road:!!portal.road};item.x+=portal.x+.5;item.y+=portal.y+.5;item.n++;groups.set(key,item);}
            const exits=[...groups.values()].map(v=>({label:v.label,road:v.road,x:v.x/v.n,y:v.y/v.n})).sort((a,b)=>a.y-b.y||a.x-b.x);
            const npcs=root.PixelLife?.npcs(map.id)||[],r=Math.max(7,Math.round(scale*.9));
            g.fillStyle='#3d8f7b';g.strokeStyle='#10201b';g.lineWidth=2;
            for(const npc of npcs){g.beginPath();g.arc((npc.x+.5)*scale,(npc.y+.5)*scale,Math.max(3,scale*.38),0,Math.PI*2);g.fill();g.stroke();}
            g.font='700 '+Math.round(r*1.25)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
            exits.forEach((exit,i)=>{const x=Math.min(chart.width-r-1,Math.max(r+1,exit.x*scale)),y=Math.min(chart.height-r-1,Math.max(r+1,exit.y*scale));
                g.fillStyle=exit.road?'#e8cf8a':'#f1ead6';g.strokeStyle='#1b1712';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#1b1712';g.fillText(String(i+1),x,y+1);});
            const px=position.x/T*scale,py=position.y/T*scale;
            g.fillStyle='#fff';g.beginPath();g.arc(px,py,Math.max(6,scale*.7),0,Math.PI*2);g.fill();g.fillStyle='#e0603a';g.beginPath();g.arc(px,py,Math.max(4,scale*.5),0,Math.PI*2);g.fill();
            chart.setAttribute('aria-label',`${map.entry?.name||'目前地圖'}完整地圖，共 ${exits.length} 個出入口`);
            stage.append(chart);
            const side=document.createElement('aside');side.className='pw-localmap-side';
            const here=document.createElement('p');here.className='pw-localmap-here';here.textContent=`目前位置 ${Math.floor(position.x/T)}, ${Math.floor(position.y/T)}`;
            const legend=document.createElement('p');legend.className='pw-localmap-legend';
            for(const [kind,text] of [['you','你'],['npc','人物'],['road','道路出口'],['door','門口／法陣']]){const item=document.createElement('span');item.dataset.kind=kind;item.textContent=text;legend.append(item);}
            const list=document.createElement('ol');list.className='pw-localmap-exits';list.setAttribute('aria-label','出入口');
            exits.forEach((exit,i)=>{const item=document.createElement('li'),mark=document.createElement('b'),text=document.createElement('span');mark.textContent=String(i+1);mark.dataset.kind=exit.road?'road':'door';text.textContent=exit.label;item.append(mark,text);list.append(item);});
            const world=document.createElement('button');world.type='button';world.className='pw-localmap-world';world.textContent='山海全圖 →';world.addEventListener('click',()=>{root.PixelServiceAccess.withContinuation('atlas',()=>openAtlas());});
            side.append(here,world,legend,list);layout.append(stage,side);body.append(layout);
            return true;
        }
        // The sky changes at irregular times; look once a second and touch the page only when the words change.
        let weatherAt=0;
        function showWeather(now){
            if(now!==true){if(now-weatherAt<1000)return;weatherAt=now;}
            {const c=getCurrentTimeCycle(),t=c.name+'時';if(el('pw-shichen').textContent!==t)el('pw-shichen').textContent=t;}
            const badge=el('pw-weather'),text=root.PixelWeather?.label(map.id,new Date())||'';
            if(badge.textContent===text&&badge.hidden===!text)return;
            badge.textContent=text;badge.hidden=!text;
            badge.dataset.special=String(root.PixelWeather.special(root.PixelWeather.scene(map.id,new Date()).weather));
        }
        function openAtlas() {
            if(!root.PixelServiceAccess?.require('atlas'))return false;
            if(root.PixelTreasure?.pending){root.PixelJourney.open('treasure');return;}
            if(root.PixelBattle?.active)return false;
            if (!active) return;
            openDialog('山海全圖', 'pw-atlas-dialog');
            const body = el('pw-dialog-body');
            const wrapper = document.createElement('div'); wrapper.className = 'pw-atlas-layout';
            const mapScroll = document.createElement('div'); mapScroll.className = 'pw-world-scroll';
            const world = document.createElement('div'); world.className = 'pw-world-art';
            const img = document.createElement('img'); img.src = 'assets/pixel-world/world-overview.png'; img.alt = '由青雲城、山麓通往天域與混沌界海的世界全景'; world.append(img);
            const svgNS='http://www.w3.org/2000/svg',roads=document.createElementNS(svgNS,'svg');
            roads.classList.add('pw-atlas-roads');roads.setAttribute('viewBox','0 0 100 100');roads.setAttribute('preserveAspectRatio','none');roads.setAttribute('aria-hidden','true');world.append(roads);
            const coordinates=new Map(),roadGroups=[],skies=[];
            const kind=entry=>['town','village','interior'].includes(entry.kind)?'settlement':entry.kind==='region'?'region':'special';
            const legend=document.createElement('ul');legend.className='pw-atlas-legend';legend.setAttribute('aria-label','地圖圖例');
            for(const[type,label]of [['road','可通行道路'],['locked','未開放道路'],['settlement','城鎮／村落'],['region','野外'],['special','特殊入口'],['current','目前位置']]){
                const item=document.createElement('li');item.dataset.atlasKind=type;item.textContent=label;legend.append(item);
            }
            const note=document.createElement('p');note.className='pw-atlas-note';note.textContent='沿道路步行切圖；點選地標查看路線與條件。特殊入口另依挑戰規則進入。';
            const detail = document.createElement('aside'); detail.className = 'pw-world-detail';
            const current = document.createElement('p'); current.className = 'pw-dialog-note'; current.textContent = `所在地：${map.entry.name}`;
            detail.append(current);
            const selected = document.createElement('div'); selected.setAttribute('aria-live', 'polite'); detail.append(selected);
            function showEntries(title, entries, route) {
                selected.replaceChildren();
                selected.dataset.atlasKind=kind(entries[0]);
                const selectedId=entries[0].kind==='interior'?entries[0].parentId:entries[0].id;
                for(const button of world.querySelectorAll('.pw-world-pin'))button.setAttribute('aria-pressed',String(button.dataset.mapId===selectedId));
                for(const group of roadGroups)group.classList.toggle('selected',group.dataset.from===selectedId||group.dataset.to===selectedId);
                const heading = document.createElement('h3'); heading.textContent = title;
                const directions = document.createElement('p'); directions.textContent = route;
                selected.append(heading, directions);
                const list = document.createElement('div'); list.className = 'pw-atlas-list';
                for (const entry of entries) {
                    const allowed=access(entry).allowed;
                    const row = document.createElement('div'); row.className = 'pw-entry' + (allowed ? '' : ' locked');row.dataset.atlasKind=kind(entry);
                    const name = document.createElement('strong'); name.textContent = entry.name;
                    const status = document.createElement('small'); status.textContent = allowed?'已開放 · '+access(entry).reason:'未開放 · '+access(entry).reason;status.dataset.atlasState=allowed?'open':'locked';
                    const node=root.PixelSettlements.node(entry.id);
                    if(node&&access(entry).allowed)status.textContent='安全區 · 沿道路步行抵達';
                    if(root.PixelWeather?.has(entry.id))status.textContent+=' · 目前天氣：'+root.PixelWeather.name(root.PixelWeather.scene(entry.id,new Date()).weather,entry.id);
                    row.append(name, status); list.append(row);
                }
                selected.append(list);
            }
            function pin(label, x, y, entries, route) {
                const button = document.createElement('button'); button.className = 'pw-world-pin';
                button.dataset.mapId=entries[0].id;button.dataset.atlasKind=kind(entries[0]);
                button.style.left = `${x}%`; button.style.top = `${y}%`;
                const marker=document.createElement('span');marker.className='pw-pin-marker';marker.setAttribute('aria-hidden','true');marker.textContent=kind(entries[0])==='settlement'?'■':kind(entries[0])==='region'?'●':'◆';button.append(marker,document.createTextNode(label));
                if (entries.some(e => e.id === map.id || e.id === map.entry.parentId)) {button.classList.add('current');button.setAttribute('aria-current','location');marker.textContent='◎';}
                if (!entries.some(e => access(e).allowed)) {button.classList.add('locked');const lock=document.createElement('span');lock.setAttribute('aria-hidden','true');lock.textContent=' ×';button.append(lock);}
                button.title=label+' · '+(kind(entries[0])==='special'?'特殊入口':kind(entries[0])==='settlement'?'城鎮／村落':'野外')+' · '+(entries.some(e=>access(e).allowed)?'已開放':access(entries[0]).reason);
                button.onclick = () => showEntries(label, entries, button.dataset.roadDirections || route);
                const sky=root.PixelWeather?.scene(entries[0].id,new Date()).weather;
                if(sky&&root.PixelWeather.special(sky)){
                    const text=root.PixelWeather.name(sky,entries[0].id);button.dataset.weather=sky;button.title+=' · 目前'+text;const errand=root.PixelWeatherQuests?.offering(entries[0].id);skies.push(label+' '+text+(errand?`（可接「${errand}」）`:''));
                }
                if(kind(entries[0])!=='special')coordinates.set(entries[0].id,{x,y});
                world.append(button);
            }
            pin('青禾村', 28, 80, [catalog.get('village')], '行旅起點：青禾村口 ⇄ 青雲山麓 ⇄ 青雲城。可與村民交談、購買補給、整理裝備及保存行旅進度。');
            pin('青雲城', 50, 76, [catalog.get('town')], '城北道路通往青雲山麓；城內特殊入口通往副本與秘境。');
            const villagePins={red_maple:[43,49],returning_tide:[88,26],listening_cloud:[17,23],lantern_ferry:[19,37]};
            for(const v of root.PixelSettlements.villages)pin(v.name,...(villagePins[v.id]||v.pin),[catalog.get(`village/${v.id}`)],
                `${catalog.get(v.region).name}${root.PixelSettlements.roadSide(v.region,`village/${v.id}`)}側支路 ↔ ${v.name}${root.PixelSettlements.roadSide(`village/${v.id}`,v.region)}側村口。村內有客舍、專職商鋪與居民房屋。`);
            catalog.sources.regions.forEach((region, i) => pin(region.name, ...REGION_PINS[i], [catalog.get(region.id)],
                `${i ? catalog.sources.regions[i - 1].name : '青雲城'} → ${region.name}${i < 9 ? ` → ${catalog.sources.regions[i + 1].name}` : ' · 世界盡頭'}`));
            const dungeonPins = [['exp', 30, 71], ['gold', 9, 56], ['equipment', 54, 49], ['material', 63, 87], ['boss', 5.5, 43]];
            dungeonPins.forEach(([id, x, y]) => {
                const entries = groupEntries(`dungeon:${id}`);
                pin(entries[0].shortName, x, y, entries, '青雲城 · 副本入口');
            });
            pin('五行秘境', 85, 77, catalog.entries.filter(e => e.kind === 'element'), '青雲城五行秘境入口 → 選擇金、木、水、火、土，每系十五層。');
            pin('時辰秘境', 86, 55, groupEntries('time'), '由青雲城時辰入口進入，依當前干支時辰開放。');
            pin('無盡挑戰塔', 70, 44, groupEntries('endless'), '由青雲城塔門進入；只可選第一層或既有檢查點。');
            if(skies.length){const line=document.createElement('p');line.className='pw-dialog-note pw-atlas-weather';line.textContent='特殊天氣：'+skies.join('、');current.after(line);}
            const links=new Set();
            for(const[id,from]of coordinates){
                const scene=D.makeMap(catalog.get(id),catalog);
                const directions={up:'北口',down:'南口',left:'西口',right:'東口'};
                world.querySelector(`.pw-world-pin[data-map-id="${id}"]`).dataset.roadDirections='道路連接 · '+scene.portals.filter(p=>p.road).map(p=>`${directions[p.edge]} ↔ ${catalog.get(p.target).name}`).join('；');
                for(const exit of scene.portals.filter(p=>p.road&&coordinates.has(p.target))){
                    const key=[id,exit.target].sort().join('|');if(links.has(key))continue;links.add(key);
                    const to=coordinates.get(exit.target),group=document.createElementNS(svgNS,'g');
                    group.dataset.from=id;group.dataset.to=exit.target;group.classList.add('pw-atlas-road');
                    if(!access(catalog.get(id)).allowed||!access(catalog.get(exit.target)).allowed)group.classList.add('locked');
                    const d=`M ${from.x} ${from.y} Q ${(from.x+to.x)/2+1.5} ${(from.y+to.y)/2} ${to.x} ${to.y}`;
                    for(const layer of ['border','surface']){const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);path.setAttribute('vector-effect','non-scaling-stroke');path.classList.add(`pw-road-${layer}`);group.append(path);}
                    roads.append(group);roadGroups.push(group);
                }
            }
            showEntries(map.entry.name, [map.entry], '目前所在地');
            mapScroll.append(world);const chart=document.createElement('div');chart.className='pw-atlas-chart';chart.append(legend,mapScroll,note);wrapper.append(chart, detail); body.append(wrapper);
        }

        function tick(now) {
            if (!active) return;
            // 先排下一幀：這一幀裡任何模組出錯，地圖也不會就此停住。
            frame = requestAnimationFrame(tick);
            announceCurios();
            if (root.PixelMounts.syncExpiration(bridge.state())) message('新手坐騎的三天期限已到，已改為步行。');
            root.PixelTreasure?.sync(map,modalOpen()||document.hidden);
            const delta = Math.min((now - lastFrame) / 1000, 0.1); lastFrame = now;
            moving = false;
            let travelled = 0;
            updateMountButton();
            // 傳送特效遮著畫面時不走動，免得在看不見的情況下遇敵或踩進別的入口。
            if (!modalOpen() && !root.PixelTreasure?.pending && !root.PixelTeleportFX?.active && !document.hidden && document.hasFocus()) {
                const step = (direction, seconds = delta, from = position) => {
                    const next = D.move(map, from, direction, seconds, blockingNpcs(), root.PixelTreasure?.boxes(map) || [], mountSnapshot().multiplier);
                    const crossing = D.portalCrossing(map, from, next, portalLatch, direction);
                    return {crossing: !!crossing, landing: crossing ? crossing.position : next};
                };
                const pressed = Array.from(inputs.values()).at(-1), aim = pressed ? null : analog || padVector;
                // Keys, the touch stick and a gamepad always win over a mouse destination.
                if (pressed || aim) {walkTarget = null; walkPath = null;}
                const walk = pressed ? {direction: pressed, landing: step(pressed).landing} : aim ? analogStep(aim, step, delta) : walkTarget ? walkStep(step) : null;
                if (walk) {
                    facing = walk.direction;
                    const landing = walk.landing;
                    travelled = Math.hypot(landing.x - position.x, landing.y - position.y);
                    moving = landing.x !== position.x || landing.y !== position.y;
                    position = landing;
                }
            } else {walkTarget = null; walkPath = null;}
            // Advance the gait only by the distance actually walked, including partial wall contact.
            walkTime = moving ? walkTime + travelled / 125 : 0;
            const motion = root.PixelSettings?.getSnapshot?.().motion;
            root.PixelNpcPatrol?.update(D, map, root.PixelLife?.npcs(map.id) || [], position, delta,
                modalOpen() || !!root.PixelTreasure?.pending || document.hidden
                || motion === 'reduce' || motion !== 'full' && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
            updateNearby();
            // A contact fires once. Loading on a door or closing a chooser requires stepping off first.
            if(portalLatch&&D.portalAt(map,position,28)?.id!==portalLatch)portalLatch=null;
            const contact=D.portalAt(map,position);
            const entered=travelled>0&&!modalOpen()&&contact&&contact.id!==portalLatch&&(!contact.road||facing===contact.edge);
            if(entered){portalLatch=contact.id;walkTarget=null;walkPath=null;usePortal(contact);}
            if (!entered && travelled > 0 && map.entry.kind === 'region' && !near && !nearNpc
                && bridge.state().player.hp > 0) {
                // 體力耗盡仍會遇敵（疲憊）；走動時提示規則。
                if (bridge.state().player.ap < 1 && el('pw-message').textContent === '') message('體力耗盡，已進入疲憊：仍會遇敵且不扣體力，但歷練、靈石與掉落減半。');
                encounterRemaining -= travelled;
                if (encounterRemaining <= 0) {
                    resetEncounters();
                    root.PixelBattle?.encounter();
                }
            } else if (!entered && travelled > 0 && map.entry.kind === 'region' && !near && !nearNpc && el('pw-message').textContent === '') {
                // Encounters pause silently without stamina or HP; tell the walking player why.
                const p = bridge.state().player;
                if (p.hp <= 0) message('氣血已盡，野外不會遇敵；請先休息或服藥恢復。');
            }
            // The desktop command layout also fills wide screens at 561px and taller.
            // Keep simulation above running, including timers and encounter transitions.
            if (root.PixelBattle?.phase === 'combat' && (window.innerWidth <= 1440 || window.innerHeight >= 561) &&
                document.getElementById('pb-screen')?.classList.contains('waiting-atb')) {
                return;
            }
            if (labelPixelRatio !== (window.devicePixelRatio || 1)) resize();
            labelCtx.setTransform(1, 0, 0, 1, 0, 0);
            labelCtx.clearRect(0, 0, labels.width, labels.height);
            labelCtx.setTransform(labels.width / viewWidth, 0, 0, labels.height / viewHeight, 0, 0);
            ctx.setTransform(canvas.width / viewWidth, 0, 0, canvas.height / viewHeight, 0, 0);
            const mountId=mountSnapshot().activeId;
            root.PixelImageGate?.begin();
            R.draw(ctx, map, ground, position, {width: viewWidth, height: viewHeight, insetTop: viewInsetTop, avoid: viewAvoid},
                {near, showLandmarks, openedGates:bridge.state().pixelStory?.dialogue||{}, travelUnlocked:root.PixelTravel.unlocked(bridge.state(),map.id), labelCtx, className: bridge.state().player.class, facing, walkTime, moving, mountId,
                    hideActor:!!root.PixelTeleportFX?.hiding,followers:retinue=root.PixelTeleportFX?.hiding?[]:follow?.(bridge.state(),map,position,facing,mountId,now)||[],
                    npcs:root.PixelLife?.npcs(map.id) || [],questMarkers:root.PixelQuestMarkers?.forMap(bridge.state(),map.id)||{},markerObstacles:markerObstacles(),nearNpc,treasures:root.PixelTreasure?.boxes(map)||[]});
            coverUntilReady(now);
            showWeather(now);
            inspection.update(ctx);
            fadeControls();
            R.minimap(miniCtx, map, position);
        }
        function handleKey(event) {
            if (!active) return;
            const key = (event.key || '').toLowerCase();
            if (event.type === 'keyup') { inputs.delete(`key:${key}`); return; }
            // Capture before legacy bubbling listeners; native Tab/button activation remain available.
            event.stopImmediatePropagation();
            if(root.PixelSettings?.active){root.PixelSettings.handleKey(event);return;}
            if(root.PixelBattle?.active){root.PixelATB?.current?.commandKey?.(event);if(gameState.pixelBattle?.challenge?.kind==='tower')root.PixelTower.handleKey(event);if(KEY_DIRECTIONS[key]||['e','m','b'].includes(key))event.preventDefault();return;}
            if (root.PixelLife?.active || root.PixelSlotsUI?.active) {
                if(key==='escape'){event.preventDefault();root.PixelLife?.close();root.PixelSlotsUI?.close();}
                else root.PixelLife?.handleKey(event);
                return;
            }
            if(dialog.open && event.target.id==='pw-menu-search' && !event.isComposing && (key==='arrowdown'||key==='enter')){
                event.preventDefault();
                dialog.querySelector('#pw-menu-results button')?.focus();
                return;
            }
            if (key === 'tab' && dialog.open) return;
            if (dialog.open) {
                if (key === 'escape') {event.preventDefault(); closeDialog();}
                return;
            }
            if(key==='escape'&&inspection.active){event.preventDefault();inspection.clear();return;}
            if(key==='escape'&&el('pw-task-tracker').open){event.preventDefault();el('pw-task-tracker').open=false;return;}
            // 小地圖聚焦時按 Enter／空白鍵開完整地圖（這裡攔在最前面，小地圖自己的按鍵監聽收不到）。
            if ((key === 'enter' || key === ' ') && event.target.id === 'pw-minimap') {event.preventDefault(); if (!event.repeat) openLocalMap(); return;}
            // Ctrl／Alt／Meta 組合鍵（例如 Ctrl+S）不當成移動。
            if (KEY_DIRECTIONS[key] && !event.altKey && !event.ctrlKey && !event.metaKey) {
                event.preventDefault();
                if (!event.repeat) { inputs.delete(`key:${key}`); inputs.set(`key:${key}`, KEY_DIRECTIONS[key]); }
                // 切圖、關閉對話後輸入會被清掉；鍵還按著時靠重複訊號接回，不必放開重按。
                else if (!inputs.has(`key:${key}`)) inputs.set(`key:${key}`, KEY_DIRECTIONS[key]);
            } else if ((key === 'b' || key === 'c') && !event.altKey && !event.ctrlKey && !event.metaKey) {
                event.preventDefault();if(!event.repeat)root.PixelLife.open(key==='b'?'bag':'character');
            } else if ((key === 'r' || key === 'f') && !event.altKey && !event.ctrlKey && !event.metaKey) {
                // R rides or dismounts, F inspects what is nearby; both act only while their button is usable.
                event.preventDefault(); if (event.repeat) return;
                const button = el(key === 'r' ? 'pw-mount' : 'pw-inspect');
                if (!button.hidden && !button.disabled) button.click();
            } else if (key === 'e' || key === 'escape') {
                event.preventDefault(); if (event.repeat) return;
                if (key === 'e') interact(); else openMenu();
            // 空白鍵只擋頁面捲動；聚焦在按鈕上時要讓它照常觸發按鈕。
            } else if (key === ' ' && !event.target.closest?.('button,a,input,select,textarea,summary,[role=button]')) event.preventDefault();
        }
        document.addEventListener('keydown', handleKey, true);
        document.addEventListener('keyup', handleKey, true);
        window.addEventListener('blur', clearInput);
        document.addEventListener('visibilitychange', clearInput);
        window.addEventListener('resize', () => {clearInput(); resize();});
        // Touch stick: hold and drag; the knob follows the thumb inside the ring.
        const stick = panel.querySelector('.pw-stick');
        function aimStick(event) {
            const box = stick.getBoundingClientRect(), radius = box.width / 2, reach = radius * .62;
            let x = event.clientX - box.left - radius, y = event.clientY - box.top - radius;
            const length = Math.hypot(x, y);
            if (length > reach) {x = x / length * reach; y = y / length * reach;}
            stick.firstElementChild.style.transform = `translate(${x}px,${y}px)`;
            // A small dead zone keeps a resting thumb from drifting the traveller.
            analog = length > radius * .18 ? {x, y} : null;
        }
        stick.addEventListener('pointerdown', event => {
            if (modalOpen() || !active || stickPointer !== null) return;
            event.preventDefault(); stick.setPointerCapture(event.pointerId);
            stickPointer = event.pointerId; stick.classList.add('pressed'); aimStick(event);
        });
        stick.addEventListener('pointermove', event => {if (event.pointerId === stickPointer) aimStick(event);});
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => stick.addEventListener(type, event => {if (event.pointerId === stickPointer) resetStick();}));
        stick.addEventListener('contextmenu', event => event.preventDefault());
        // Gamepads (standard mapping). On the map the left stick or D-pad moves, A talks (E), X inspects (F),
        // Y rides (R), B or Start opens the menu (Esc) and Back opens the bag. In menus and battle the
        // D-pad moves focus between buttons, A presses the focused one and B goes back.
        const PAD_KEYS = {0: 'e', 1: 'Escape', 2: 'f', 3: 'r', 8: 'b', 9: 'Escape'};
        const padHeld = new Set();
        let padFrame = 0, padRepeat = {dir: 0, at: 0};
        function sendKey(key) {
            const target = document.activeElement && document.activeElement !== document.body ? document.activeElement : canvas;
            for (const type of ['keydown', 'keyup']) target.dispatchEvent(new KeyboardEvent(type, {key, bubbles: true, cancelable: true}));
        }
        function padFocus(step) {
            const scope = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
            const items = [...scope.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')]
                .filter(node => !node.disabled && node.getClientRects().length && !node.closest('[hidden],[inert]'));
            if (!items.length) return;
            const index = items.indexOf(document.activeElement);
            const next = index < 0 ? items[0] : items[(index + step + items.length) % items.length];
            next.focus({focusVisible: true}); next.scrollIntoView?.({block: 'nearest'});
        }
        function pollPad() {
            padFrame = 0;
            const pad = [...(navigator.getGamepads?.() || [])].find(p => p?.connected);
            if (!pad) {padVector = null; padHeld.clear(); return;}
            padFrame = requestAnimationFrame(pollPad);
            if (!active || document.hidden) {padVector = null; return;}
            const held = index => !!pad.buttons[index]?.pressed;
            let x = pad.axes[0] || 0, y = pad.axes[1] || 0;
            if (Math.hypot(x, y) < .3) x = y = 0;
            x += (held(15) ? 1 : 0) - (held(14) ? 1 : 0); y += (held(13) ? 1 : 0) - (held(12) ? 1 : 0);
            const menu = modalOpen();
            padVector = !menu && (x || y) ? {x, y} : null;
            if (menu && (x || y)) {
                // One focus step per push, repeating while held.
                const dir = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : Math.sign(y), now = performance.now();
                if (padRepeat.dir !== dir || now >= padRepeat.at) {padFocus(dir); padRepeat = {dir, at: now + (padRepeat.dir === dir ? 140 : 380)};}
            } else padRepeat = {dir: 0, at: 0};
            for (const [index, key] of Object.entries(PAD_KEYS)) {
                if (!held(index)) {padHeld.delete(index); continue;}
                if (padHeld.has(index)) continue;
                padHeld.add(index);
                if (!menu) sendKey(key);
                else if (key === 'e') {
                    const focused = document.activeElement;
                    if (focused && focused !== document.body && focused.matches('button,a[href],input,select,[tabindex]')) focused.click(); else padFocus(1);
                } else if (key === 'Escape') sendKey(key);
            }
        }
        root.addEventListener('gamepadconnected', () => {if (!padFrame) padFrame = requestAnimationFrame(pollPad);});
        canvas.addEventListener('pointerdown', event => {
            if (!active || !map || modalOpen() || root.PixelTreasure?.pending || event.button !== 0 || event.pointerType === 'touch') return;
            // People, facilities and chests keep their click-to-inspect card; a door or road is walked to.
            const target = inspection.targetAt({x: event.clientX, y: event.clientY});
            if (target && target.kind !== 'portal') return;
            walkTarget = target ? {x: (target.item.x + .5) * D.TILE, y: (target.item.y + .5) * D.TILE, portal: target.item} : worldPoint(event.clientX, event.clientY);
            walkStuck = 0;
            walkPath = null;
            heldPointer = {id: event.pointerId, x: event.clientX, y: event.clientY, since: performance.now(), drag: false};
            canvas.setPointerCapture(event.pointerId);
        });
        canvas.addEventListener('pointermove', event => {
            if (heldPointer?.id !== event.pointerId) return;
            if (Math.hypot(event.clientX - heldPointer.x, event.clientY - heldPointer.y) > 6) heldPointer.drag = true;
            if (heldPointer.drag) {heldPointer.x = event.clientX; heldPointer.y = event.clientY;}
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => canvas.addEventListener(type, event => {
            if (heldPointer?.id === event.pointerId) heldPointer = null;
        }));
        el('pw-inspect').onclick=inspection.nearby;
        for(const[id,text]of Object.entries({'pw-menu':'行旅選單：隨身整備、自動規則與系統設定','pw-inspect':'查看附近人物、設施或入口資訊','pw-interact':'靠近人物或設施後互動'}))if(el(id))el(id).title=text;
        for(const[id,key]of Object.entries({'pw-mount':'R','pw-inspect':'F','pw-interact':'E'}))el(id).setAttribute('aria-keyshortcuts',key);
        el('pw-menu').onclick = openMenu;
        el('pw-bag').onclick=()=>root.PixelLife.open('bag');
        el('pw-character').onclick=()=>root.PixelLife.open('character');
        el('pw-settings').onclick=()=>root.PixelSettings.open();
        el('pw-interact').onclick = interact; el('pw-close-dialog').onclick = closeDialog;
        dialog.addEventListener('cancel', event => {event.preventDefault(); closeDialog();});
        dialog.addEventListener('close', clearInput);
        el('pw-mount').addEventListener('click', () => {
            if (map?.entry.kind === 'interior' || modalOpen() || root.PixelTreasure?.pending) return;
            clearInput();
            if (!mountSnapshot().selectedId) {root.PixelLife.open('mounts'); return;}
            message(root.PixelMounts.perform('toggle').message);
        });
        function updateMountButton() {
            const snapshot = mountSnapshot(), button = el('pw-mount');
            button.hidden = map?.entry.kind === 'interior';
            const text = snapshot.riding ? (snapshot.activeId ? '下坐騎' : '取消騎乘') : '上坐騎';
            if (button.textContent !== text) button.textContent = text;
            button.disabled = modalOpen() || !!root.PixelTreasure?.pending;
            button.title = snapshot.riding && !snapshot.activeId ? '此處暫時步行，返回村鎮或野外後恢復騎乘' : '選擇坐騎後，上下坐騎';
        }
        function returnToVillage(){
            const entry=catalog.get('village');returnAnchor=null;
            if(active){setMap(entry);capturePosition();}
            else{const village=D.makeMap(entry,catalog);bridge.state().pixelWorld={version:1,mapId:'village',position:{x:(village.spawn.x+.5)*D.TILE,y:(village.spawn.y+.5)*D.TILE},facing:'down',spawnId:'village',returnAnchor:null};}
        }
        return {visitLongform:(questId,room)=>changeMap(`longform/${questId}/${room}`),visitTower:floor=>changeMap(`endless/${floor}`),visitElement:(id,floor)=>changeMap(`element/${id}/${floor}`),visitTimeDungeon:id=>changeMap(`time/${id}`),visitDungeon:(id,difficulty)=>changeMap(`dungeon/${id}/${difficulty}`),enter, requestEntry, leave, openAtlas,returnToVillage,resetEncounters, getSnapshot: stateSnapshot, capturePosition,clearInput,closeDialog,message,applyDisplaySettings,saveProgress,returnToMainMenu,
            get active() {return active;}};
    }
    root.PixelWorldView = {create};
    document.addEventListener('DOMContentLoaded', () => {
        root.PixelWorld = create(root.PixelWorldBridge);
        document.getElementById('pixel-world-entry')?.addEventListener('click', () => root.PixelWorld.enter());
    });
})(window);
