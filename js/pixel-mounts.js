(function (root) {
    'use strict';
    const Q = root.PixelMountQuestData || require('./pixel-mount-quest-data.js');
    const catalog = Object.freeze([
        Object.freeze({id:'horse', name:'行旅馬', level:10, questTitle:Q.quests.horse.title, regionId:'azure_foothills', regionName:'青雲山麓', target:3, multiplier:1.4, description:'鞍韉備妥，沿村鎮與山路穩步前行。'}),
        Object.freeze({id:'beast', name:'青角妖獸', level:50, questTitle:Q.quests.beast.title, regionId:'blackstone_cavern', regionName:'玄石洞窟', target:5, multiplier:1.7, description:'青鱗護身，踏過山間古道的獨立坐騎。'}),
        Object.freeze({id:'sword', name:'行旅飛劍', level:100, questTitle:Q.quests.sword.title, regionId:'scarlet_forest', regionName:'赤霞古林', target:8, multiplier:2, description:'立身劍上，貼近地面御風而行；仍須沿可通行道路。'}),
    ]);
    const allowedKinds = new Set(['village','town','region']);
    const trialDuration = 72 * 60 * 60 * 1000;
    const trialCatalog = Object.freeze(catalog.map(m => Object.freeze({...m, id:'starter_' + m.id, assetId:m.id, name:'新手' + m.name, temporary:true})));
    const getMount = id => catalog.find(m => m.id === id) || trialCatalog.find(m => m.id === id);
    const assetId = id => getMount(id)?.assetId || id;
    let host = null, notify = null, busy = false, expiryTimer = null;
    function realms() {
        return typeof CULTIVATION_REALMS !== 'undefined' ? CULTIVATION_REALMS : [];
    }
    function normalize(value, now = Date.now()) {
        const ids = new Set(catalog.map(m => m.id));
        const owned = [...new Set(Array.isArray(value?.owned) ? value.owned.filter(id => ids.has(id)) : [])];
        const trial = value?.starterTrial;
        let starterTrial = null;
        if (trial?.claimed === true) {
            const valid = trialCatalog.some(m => m.id === trial.mountId) && Number.isSafeInteger(trial.grantedAt) && trial.grantedAt > 0
                && Number.isSafeInteger(trial.expiresAt) && trial.expiresAt === trial.grantedAt + trialDuration;
            // Keep the claim marker even if a damaged record cannot be used.
            starterTrial = valid ? {...trial, claimed:true} : {claimed:true, mountId:null, grantedAt:0, expiresAt:0};
        }
        const trialSelected = starterTrial && starterTrial.mountId === value?.selectedId && starterTrial.expiresAt > now;
        const selectedId = owned.includes(value?.selectedId) || trialSelected ? value.selectedId : null;
        const quests = {};
        for (const m of catalog) {
            const q = value?.quests?.[m.id];
            if (q?.accepted !== true) continue;
            const stages = Q.quests[m.id].stages;
            if (q.version !== 2) {
                const credit = Number.isSafeInteger(q.progress) ? Math.max(0,Math.min(m.target,q.progress)) : 0;
                quests[m.id] = {version:2,accepted:true,step:credit === m.target ? stages.length : 0,progress:0,choices:{},credit:credit === m.target ? 0 : credit};
                continue;
            }
            const choices = {};
            for (const stage of stages) if (stage.choices && Number.isInteger(q.choices?.[stage.id]) && stage.choices?.[q.choices[stage.id]]) choices[stage.id] = q.choices[stage.id];
            const next = {version:2,accepted:true,step:Number.isSafeInteger(q.step) ? Math.max(0,Math.min(stages.length,q.step)) : 0,progress:0,choices,credit:Number.isSafeInteger(q.credit) ? Math.max(0,Math.min(m.target,q.credit)) : 0};
            const node = Q.node(m.id,next);
            if (node?.type === 'battle' && Number.isSafeInteger(q.progress)) next.progress = Math.max(0,Math.min(node.target,q.progress));
            quests[m.id] = next;
        }
        return {version:Object.keys(quests).length ? 4 : starterTrial ? 2 : 1, owned, selectedId, riding:!!selectedId && value?.riding === true,
            ...(Object.keys(quests).length ? {quests} : {}),
            ...(starterTrial ? {starterTrial} : {})};
    }
    function rollStarterMount(rng = Math.random) {
        const roll = Math.min(.9999999999, Math.max(0, Number(rng()) || 0));
        return trialCatalog[roll < .6 ? 0 : roll < .9 ? 1 : 2].id;
    }
    function grantStarterTrial(state, id, now = Date.now()) {
        const value = normalize(state?.pixelMounts, now);
        if (value.starterTrial?.claimed || !trialCatalog.some(m => m.id === id) || !Number.isSafeInteger(now) || now <= 0) return {ok:false};
        value.version = value.quests ? 4 : 2;
        value.starterTrial = {claimed:true, mountId:id, grantedAt:now, expiresAt:now + trialDuration};
        return {ok:true, value};
    }
    function syncExpiration(state, now = Date.now()) {
        if (!getMount(state?.pixelMounts?.selectedId)?.temporary) return false;
        const value = normalize(state.pixelMounts, now);
        if (value.selectedId === state.pixelMounts.selectedId) return false;
        state.pixelMounts = value;
        return true;
    }
    function getSnapshot(state, kind, battleActive = false, realmCatalog = realms(), now = Date.now()) {
        const value = normalize(state?.pixelMounts, now);
        const level = Number.isFinite(state?.player?.level) ? state.player.level : 0;
        const available = catalog.map(m => {
            const quest = value.quests?.[m.id], node = Q.node(m.id,quest), total = Q.quests[m.id].stages.length;
            return {...m, owned:value.owned.includes(m.id), eligible:level >= m.level, quest, node,
                accepted:!!quest?.accepted, progress:quest?.step || 0, total, ready:quest?.step === total,
                objective:quest?.step === total ? '回坐騎頁回報並取得'+m.name : objective(m.id,quest)};
        });
        const trial = value.starterTrial, trialMount = getMount(trial?.mountId);
        if (trialMount) available.push({...trialMount, owned:true, eligible:false, expiresAt:trial.expiresAt,
            remaining:Math.max(0, trial.expiresAt - now), expired:trial.expiresAt <= now});
        const selected = getMount(value.selectedId);
        const activeId = value.riding && allowedKinds.has(kind) && !battleActive ? value.selectedId : null;
        const multiplier = activeId ? selected.multiplier : 1;
        return {...value, available, activeId, multiplier, speed:125 * multiplier};
    }
    // Pure transition: only the caller may commit the returned value to a character save.
    function objective(id,quest) {
        const node = Q.node(id,quest);if (!node) return '回坐騎頁回報';
        return node.label + (node.type === 'battle' ? `（${quest?.progress || 0} / ${node.target}）` : '');
    }
    function advance(id,quest) {
        quest.step++; quest.progress = 0;
        const node = Q.node(id,quest), m = getMount(id);
        if (node?.type === 'battle' && node.regionId === m.regionId && quest.credit > 0) {
            quest.progress = Math.min(node.target,quest.credit);quest.credit = 0;
            if (quest.progress === node.target) {quest.step++;quest.progress=0;}
        }
    }
    function transition(state, action, id, realmCatalog = realms(), now = Date.now(), event = null) {
        const snapshot = getSnapshot(state, null, false, realmCatalog, now), value = normalize(state?.pixelMounts, now);
        const item = getMount(id);
        const fail = message => ({ok:false, message});
        if (action === 'accept') {
            if (!item || item.temporary) return fail('這隻坐騎沒有可接取的任務。');
            if (value.owned.includes(id)) return fail('已永久取得這隻坐騎。');
            if (value.quests?.[id]?.accepted) return fail('已接取這個坐騎任務。');
            if (!snapshot.available.find(m => m.id === id).eligible) return fail(`角色達到 Lv.${item.level} 後可接取。`);
            value.version = 4;
            value.quests = {...value.quests, [id]:{version:2,accepted:true,step:0,progress:0,choices:{},credit:0}};
        } else if (action === 'talk') {
            const quest = value.quests?.[id], node = Q.node(id,quest);
            if (!quest || value.owned.includes(id) || node?.type !== 'talk' || event?.step !== quest.step || event?.npcId !== node.npcId || event?.mapId !== node.mapId) return fail('人物或任務階段已變動，請重新交談。');
            if (node.choices && (!Number.isInteger(event.choice) || !node.choices[event.choice])) return fail('請先選擇你的回答。');
            if (node.choices) quest.choices[node.id] = event.choice;
            advance(id,quest);
        } else if (action === 'claim') {
            if (!item) return fail('坐騎不存在。');
            if (item.temporary) return fail('限時新手坐騎由首次開啟出生禮包取得。');
            if (value.owned.includes(id)) return fail('已領取這隻坐騎。');
            const quest = snapshot.available.find(m => m.id === id);
            if (!quest.accepted || !quest.ready) return fail(`請先完成「${item.questTitle}」的調查與試煉。下一步：${quest.objective}`);
            value.owned.push(id);
        } else if (action === 'select') {
            const available = snapshot.available.find(m => m.id === id);
            if (!item || !available?.owned) return fail('請先領取這隻坐騎。');
            if (available.expired) return fail('這隻新手坐騎已到期，請選擇其他坐騎。');
            value.selectedId = id;
        } else if (['ride','toggle','dismount'].includes(action)) {
            if (action !== 'dismount' && !value.selectedId) return fail('請先到坐騎頁選擇已取得的坐騎。');
            value.riding = action === 'ride' || (action === 'toggle' && !value.riding);
        } else return fail('坐騎操作不存在。');
        return {ok:true, value, message:action === 'accept' ? `已接取「${item.questTitle}」，請親自完成調查與試煉。` : action === 'talk' ? '坐騎任務已保存。下一步：'+objective(id,value.quests[id]) : action === 'claim' ? `已完成任務並取得${item.name}，尚未自動換乘。` : action === 'select' ? `已選擇${item.name}。` : value.riding ? '已準備騎乘，村鎮與野外生效。' : '已下坐騎，保留目前選擇。'};
    }
    function victory(state, record) {
        if (record?.outcome !== 'victory' || record.challenge) return false;
        const value = normalize(state?.pixelMounts);
        let changed = false;
        for (const m of catalog) {
            const q = value.quests?.[m.id];
            const node = Q.node(m.id,q);
            if (q?.accepted && !value.owned.includes(m.id) && node?.type === 'battle' && record.regionId === node.regionId) {
                q.progress++;if (q.progress >= node.target) advance(m.id,q);changed = true;
            }
        }
        if (changed) state.pixelMounts = value;
        return changed;
    }
    function enterScene(state, kind) {
        if (kind !== 'interior' || !state?.pixelMounts?.riding) return false;
        state.pixelMounts = {...state.pixelMounts, riding:false};
        return true;
    }
    function blocked() {
        return !!(root.PixelBattle?.active || gameState.pixelBattle || root.PixelTreasure?.pending || root.PixelTreasure?.deferring
            || root.PixelIteration?.deferring || gameState.endlessMode?.active
            || (typeof isBattleInProgress !== 'undefined' && isBattleInProgress));
    }
    function perform(action, id = null, event = null) {
        if (busy) return {ok:false, message:'請稍候。'};
        if (blocked()) return {ok:false, message:'請先完成目前的戰鬥、挑戰或結算，再操作坐騎。'};
        if (action === 'talk' && !root.PixelMountQuestUI?.near(event?.npcId,event?.mapId)) return {ok:false,message:'請親自到目標人物附近交談。'};
        const result = transition(gameState, action, id, realms(), Date.now(), event);
        if (!result.ok) return result;
        if (result.value.riding && ['ride','toggle'].includes(action) && root.PixelWorld?.getSnapshot().mapKind === 'interior') return {ok:false,message:'室內無法騎乘，請到村鎮或野外再上坐騎。'};
        const present = Object.hasOwn(gameState, 'pixelMounts'), previous = gameState.pixelMounts;
        busy = true;
        try {
            root.PixelWorld?.clearInput();
            gameState.pixelMounts = result.value;
            if (!root.PixelWorldBridge.save()) throw Error('存檔失敗，坐騎操作已還原，請重試。');
            if (action === 'accept' || action === 'claim') root.playSound?.(action === 'claim' ? 'quest_complete' : 'ui_confirm');
        } catch (error) {
            if (present) gameState.pixelMounts = previous; else delete gameState.pixelMounts;
            return {ok:false, message:error.message};
        } finally { busy = false; }
        return result;
    }
    const el = (tag, cls, text) => {const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node;};
    function button(text, action, id, cls = '') {
        const node = el('button', cls, text); node.type = 'button'; node.dataset.mountAction = action; if (id) node.dataset.mountId = id;
        node.onclick = () => {const result = perform(action, id); notify(result.message); render(); host.querySelector(`[data-mount-id="${id || ''}"][data-mount-action="${action}"]`)?.focus({preventScroll:true});};
        return node;
    }
    function render(container = host, feedback = notify) {
        clearInterval(expiryTimer);
        host = container; notify = feedback; host.replaceChildren(); host.classList.add('pmount-stable');
        syncExpiration(gameState);
        const world = root.PixelWorld?.getSnapshot(), kind = world?.mapKind;
        const snapshot = getSnapshot(gameState, kind, !!root.PixelBattle?.active);
        const head = el('header','pmount-heading'); head.append(el('small','','山海道途 / 坐騎名錄'),el('h3','','坐騎'),el('p','',snapshot.selectedId ? `目前選擇：${getMount(snapshot.selectedId).name} · ${snapshot.riding ? '已準備騎乘' : '步行中'}` : '依角色等級接取任務，完成後選擇坐騎伴你行旅。')); host.append(head);
        const grid = el('div','pmount-cards');
        for (const m of snapshot.available) {
            const card = el('article','pmount-card'); card.dataset.mount = m.id;
            const preview = el('canvas'); preview.width = 240; preview.height = 190; preview.setAttribute('aria-label',`${gameState.player.class}騎乘${m.name}預覽`);
            const draw = () => {const ctx = preview.getContext('2d'); ctx.clearRect(0,0,240,190); ctx.save(); ctx.translate(120,167); ctx.scale(2,2); root.PixelMountArt?.draw(ctx,m.id,gameState.player.class,0,0,'down',0,false); ctx.restore();};
            root.PixelMountArt?.ready(m.id,gameState.player.class).then(() => {if (preview.isConnected) draw();});
            const status = el('small','',m.temporary ? trialStatus(m) : m.owned ? '已永久取得' : m.accepted ? `${m.ready ? '可回報領獎' : '任務進行中'} · 階段 ${m.progress} / ${m.total}` : `Lv.${m.level} 解鎖任務`);
            if (m.temporary) status.dataset.trialStatus = m.id;
            card.append(preview,el('h4','',m.name),el('strong','pmount-speed',`移動速度 +${Math.round((m.multiplier-1)*100)}%`),el('p','',m.description),status);
            const actions = el('div','pmount-actions');
            if (!m.temporary && (!m.owned || m.accepted)) {
                const quest = el('section','pmount-quest'); quest.append(el('h5','',m.questTitle),el('p','',Q.quests[m.id].intro));
                if (m.accepted) {
                    quest.append(el('strong','pmount-next',m.owned ? '任務已完成 · 坐騎已永久收錄' : '下一步：'+m.objective));
                    const progress = el('progress'); progress.max=m.total; progress.value=m.progress; progress.setAttribute('aria-label',m.questTitle+'階段'); quest.append(progress);
                    const journal = el('details','pmount-journal');journal.append(el('summary','','查看任務記事與選擇'));
                    const stages = el('ol');Q.quests[m.id].stages.forEach((stage,index) => {
                        const n = Q.node(m.id,m.quest,index), label = stage.branches && !Object.hasOwn(m.quest.choices,stage.branchFrom) ? (stage.type === 'talk' ? '依調查選擇走訪人物' : '依選擇完成野外試煉') : n.label;
                        const row = el('li',index < m.progress ? 'is-done' : index === m.progress ? 'is-current' : '',label);
                        const choice = stage.choices?.[m.quest.choices[stage.id]];if(choice)row.append(el('small','','選擇：'+choice.label));stages.append(row);
                    });journal.append(stages);quest.append(journal);
                    if (m.quest.credit) {
                        const applicable = Q.quests[m.id].stages.some((stage,index) => index >= m.progress && Q.node(m.id,m.quest,index).type === 'battle' && Q.node(m.id,m.quest,index).regionId === m.regionId);
                        quest.append(el('small','','保留舊版勝場 '+m.quest.credit+' 場；'+(applicable ? '抵扣原區域的試煉；改選其他區域則須另行完成。' : '本次分支不採用原區域勝場，記錄仍保留。')));
                    }
                }
                card.append(quest);
            }
            if (!m.owned) {
                const action = button(m.accepted ? '回報並取得坐騎' : '接取坐騎任務',m.accepted ? 'claim' : 'accept',m.id,'pj-primary'); action.disabled = m.accepted ? !m.ready : !m.eligible; actions.append(action);
            }
            else {const choose = button(m.expired ? '已到期' : m.id === snapshot.selectedId ? '目前坐騎' : '選為坐騎','select',m.id); choose.disabled = m.expired || m.id === snapshot.selectedId; actions.append(choose);
                if (m.id === snapshot.selectedId && kind !== 'interior') actions.append(button(snapshot.riding ? '下坐騎' : '上坐騎','toggle',null,'pj-primary'));}
            card.append(actions); grid.append(card);
        }
        host.append(grid,el('p','pmount-rule','村鎮與野外可騎乘；進入室內自動下坐騎，離開後須自行上坐騎。副本與試煉暫停騎乘。坐騎不增加戰鬥能力、不額外消耗體力；低空御劍仍沿可通行道路。'));
        if (snapshot.starterTrial && snapshot.starterTrial.expiresAt > Date.now()) {
            expiryTimer = setInterval(() => {
                if (!host?.isConnected || !root.PixelJourney?.active || host.closest('#pj-panel')?.dataset.screen !== 'mounts') {clearInterval(expiryTimer); return;}
                const current = getSnapshot(gameState, kind, !!root.PixelBattle?.active);
                const trial = current.available.find(m => m.temporary);
                if (!trial || trial.expired) {if (trial?.expired) notify('新手坐騎已到期，請選擇其他坐騎。'); render(); return;}
                host.querySelector('[data-trial-status]').textContent = trialStatus(trial);
            },1000);
        }
    }
    function trialStatus(m) {
        const seconds = Math.ceil(m.remaining / 1000), hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60);
        return `${m.expired ? '已到期' : `剩餘 ${hours} 小時 ${minutes} 分 ${seconds % 60} 秒`} · 到期：${new Date(m.expiresAt).toLocaleString('zh-TW',{hour12:false})}（離線也計時）`;
    }
    const api = {catalog, trialCatalog, trialDuration, getMount, assetId, normalize, rollStarterMount, grantStarterTrial, syncExpiration, getSnapshot, transition, victory, enterScene, perform, render};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelMounts = api;
})(typeof window === 'undefined' ? globalThis : window);
