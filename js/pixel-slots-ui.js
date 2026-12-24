(function (root) {
    'use strict';
    const S = root.PixelSaveSlots, freshState = JSON.stringify(gameState);
    let manager, storageError = '', creating = false, priorState = null, suspended = false, overwriteId = null;
    try { manager = S.create(localStorage); storageError=manager.issue; } catch (e) { storageError = e.message; }
    const originalGet = storage.getItem, originalSet = storage.setItem;
    function ready() { if (!manager) throw new Error(storageError || '無法使用永久存檔。'); return manager; }
    storage.getItem = key => {
        if (key !== S.KEY) return originalGet(key);
        if (!manager || manager.issue) return null;
        const value = manager.current(); return value ? JSON.stringify(value) : null;
    };
    storage.setItem = (key, value) => {
        if (key !== S.KEY) return originalSet(key,value);
        return ready().put(JSON.parse(value));
    };
    function blocked() {
        if(root.PixelTreasure?.pending)return '請先保存寶箱結算，再切換角色。';
        if(root.PixelBattle?.active)return '請先完成交戰或結算，再切換角色。';
        if (isBattleInProgress || isExploreEncounterPending || battleEndCallback || gameState.endlessMode?.active)
            return '戰鬥或挑戰進行中，請完成後再切換角色。';
        if (document.getElementById('offline-rewards-modal')?.classList.contains('active')
            || document.querySelector('.starter-pack-reward-modal')) return '請先完成獎勵結算。';
        return '';
    }
    function report(message) {
        storageError = message;
        const node = document.getElementById('ps-status'); if (node) node.textContent = message;
        root.PixelWorld?.message(message);
        if(creating){
            const screen=document.getElementById('skill-selection').style.display==='flex'?'skill-selection':'character-creation';
            let error=document.getElementById('ps-creation-error');
            if(!error){error=document.createElement('p');error.id='ps-creation-error';error.setAttribute('role','alert');}
            error.textContent=message;document.getElementById(screen).prepend(error);
        } else if(!root.PixelWorld?.active && !node){open();}
    }
    function attempt(fn) { try { return fn(); } catch (e) { report(e.message); return false; } }
    function saveCurrent() {
        if (creating) throw new Error('請先完成或取消目前的創角。');
        const reason = blocked(); if (reason) throw new Error(reason);
        if (hasSaveableGameState() && !persistGameSnapshot({recordOfflineTime:true,silent:true})) throw new Error('角色存檔失敗，已保留目前角色，未切換。請匯出備份後重試。');
        if(ready().issue)throw new Error('存檔無法讀取，請先從角色名冊恢復備份或匯入存檔。');
        storageError='';
        return true;
    }
    function reloadTo(id) {
        // The pagehide hooks must not write the outgoing character into the new slot.
        suspended = true; root.PixelServiceAccess?.clear(); root.PixelWorld?.leave(); location.reload();
    }
    function switchTo(id) { return attempt(() => {
        saveCurrent(); sessionStorage.setItem('pixel_rpg_resume_slot',id);
        try { ready().activate(id); } catch(e){sessionStorage.removeItem('pixel_rpg_resume_slot');throw e;}
        reloadTo(id); return true;
    }); }
    function beginCreation(id) { return attempt(() => {
        saveCurrent();
        root.PixelServiceAccess?.clear();stopAutoExplore();priorState = JSON.stringify(gameState); creating = true; overwriteId = null;
        document.getElementById('ps-creation-error')?.remove();
        root.PixelWorld?.leave(); close();
        gameState = JSON.parse(freshState);
        root.ClassTalents?.ensure(gameState);
        const now = Date.now(); gameState.apRegenTime = now; gameState.hpRegenTime = now;
        gameState.stats.startTime = now; gameState.offline.lastOnlineTime = now;
        selectedClass = null;
        document.getElementById('game-main').style.display = 'none';
        document.getElementById('character-name').value = '';
        document.querySelectorAll('.class-choice-card').forEach(card => {
            card.classList.remove('is-selected'); card.setAttribute('aria-pressed','false');
            card.style.removeProperty('border'); card.style.removeProperty('box-shadow');
        });
        showCharacterCreation();
        root.PixelDifficultyUI?.mountCreation();
        if (id) document.querySelector(`.class-choice-card[aria-label="${S.names[S.ids.indexOf(id)]}"]`)?.click();
        return true;
    }); }
    function canCreate(name) {
        return attempt(() => {
            if (!creating) throw new Error('請從角色欄位開始建立新角色。');
            overwriteId = null;
            const id=S.idFor(name), existing=ready().read().slots[id];
            if (existing) {
                if (!confirm(`此職業已有角色「${existing.player.name}」（${name} · Lv.${existing.player.level}）。\n\n確定以新角色覆蓋？原角色進度將被替換，其他職業保留。完成創角時會先保存覆蓋前備份，可從角色名冊恢復。`)) return false;
                overwriteId = id;
            }
            document.getElementById('ps-creation-error')?.remove();
            return true;
        });
    }
    function finishCreation() { return attempt(() => {
        if (!creating) return true;
        gameState.pixelWorld = {version:1,mapId:'village',position:null,facing:'down',spawnId:'village',returnAnchor:null};
        gameState.pixelStory = {version:1,completed:[],claimed:[],dialogue:{}};
        const difficulty=root.PixelDifficultyUI.getDraft();root.PixelGameDifficulty.validate(difficulty);
        const priorDifficulty=gameState.gameDifficulty;gameState.gameDifficulty=difficulty;
        try{ready().put(getSaveSnapshot(),true,overwriteId===S.idFor(gameState.player.class));}catch(error){if(priorDifficulty===undefined)delete gameState.gameDifficulty;else gameState.gameDifficulty=priorDifficulty;throw error;}
        creating = false; priorState = null;overwriteId = null;storageError='';document.getElementById('ps-creation-error')?.remove();return true;
    }); }
    function cancelCreation() {
        if (!creating) return;
        if (priorState) gameState = JSON.parse(priorState);
        creating = false; priorState = null; overwriteId = null;
    }
    function exportData(all = true) { return attempt(() => {
        // Export is a recovery route even when persistent writes fail.
        const payload = hasSaveableGameState() ? getSaveSnapshot() : ready().issue ? null : ready().current();
        let value = payload;
        if (all) { value = ready().read(); if (payload && !creating) { const id=S.idFor(payload.player.class); value.slots[id]=payload; value.activeId=id; } }
        const text=ready().issue?ready().raw():JSON.stringify(value,null,2);
        const url = URL.createObjectURL(new Blob([text],{type:'application/json'}));
        const a = document.createElement('a'); a.href=url; a.download=`pixel-rpg-${all?'nine-slots':'character'}-${Date.now()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(url),1000); return true;
    }); }
    async function importFile(file) {
        if (!file) return false;
        try {
            const reason=blocked(); if(reason) throw new Error(reason);
            if(creating) throw new Error('請先完成或取消創角。');
            if(file.size>20*1024*1024) throw new Error('存檔檔案過大。');
            const value=JSON.parse(await file.text()), incoming=S.parse(value);
            const bundle=value.format==='pixel-rpg-slots';
            if(!confirm(bundle?'匯入九角色備份將取代全部欄位；目前資料會先備份。確定匯入？':'匯入角色將取代相同職業欄位；其他職業保留。確定匯入？')) return false;
            if(!ready().issue)saveCurrent();
            // Keep every original payload field; the existing loader performs gameplay migrations.
            const next=bundle?incoming:ready().read();
            if(!bundle){const id=incoming.activeId;next.slots[id]=incoming.slots[id];next.activeId=id;}
            sessionStorage.setItem('pixel_rpg_resume_slot',next.activeId || '');
            try { ready().import(next); } catch(e){sessionStorage.removeItem('pixel_rpg_resume_slot');throw e;}
            reloadTo(next.activeId || ''); return true;
        } catch(e){report('匯入失敗：'+e.message);return false;}
    }
    let dialog;
    function recover(source='backup') { return attempt(()=>{
        const reason=blocked();if(reason)throw new Error(reason);
        if(creating)throw new Error('請先完成或取消創角。');
        const label=source==='before_overwrite'?'覆蓋前九角色備份':source==='before_import'?'匯入前備份':'上次備份';
        if(!confirm('恢復'+label+'將取代目前存檔，現有資料會先另存備份。確定恢復？'))return false;
        sessionStorage.setItem('pixel_rpg_resume_slot','recover');
        try{ready().recover(source);}catch(e){sessionStorage.removeItem('pixel_rpg_resume_slot');throw e;}
        reloadTo('recover');return true;
    }); }
    function close() { if(dialog?.open)dialog.close(); root.PixelWorld?.clearInput(); }
    function button(text,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;}
    function open() {
        root.PixelWorld?.clearInput(); root.PixelWorld?.closeDialog();
        if(!dialog){dialog=document.createElement('dialog');dialog.id='ps-slots';dialog.className='pixel-panel';document.body.append(dialog);root.PixelReadability.observe(dialog);dialog.addEventListener('cancel',()=>root.PixelWorld?.clearInput());}
        dialog.replaceChildren();const h=document.createElement('h2');h.textContent='行旅名冊 · 九職業';
        const status=document.createElement('p');status.id='ps-status';status.setAttribute('role','status');status.textContent=storageError || blocked() || '各職業獨立保存裝備、物品與所在位置。';
        const list=document.createElement('div');list.className='ps-grid';
        const bundle=manager?.read(),slots=bundle?.slots || {};
        S.ids.forEach((id,i)=>{const p=slots[id]?.player;const b=button(p?`${S.names[i]} · ${p.name} · Lv.${p.level}`:`${S.names[i]} · 建立角色`,()=>p?switchTo(id):beginCreation(id));b.dataset.slot=id;
            const img=document.createElement('img');img.src=`assets/pixel-characters/${id}-portrait.png`;img.alt='';const copy=document.createElement('span');copy.className='ps-slot-copy';const name=document.createElement('strong');name.textContent=S.names[i];const detail=document.createElement('span');detail.textContent=p?`${p.name} · Lv.${p.level}`:'尚未踏上旅程';const state=document.createElement('small');state.textContent=p?(bundle.activeId===id?'目前角色':'繼續旅程'):'建立角色';copy.append(name,detail,state);b.replaceChildren(img,copy);b.classList.toggle('ps-slot-empty',!p);if(p&&bundle.activeId===id)b.setAttribute('aria-current','true');list.append(b);});
        const actions=document.createElement('div');actions.className='ps-actions';actions.setAttribute('aria-label','存檔備份與恢復');
        actions.append(button('匯出九角色',()=>exportData(true)),button('匯出目前角色',()=>exportData(false)),button('匯入存檔',()=>document.getElementById('ps-import').click()),button('恢復上次備份',()=>recover()),button('恢復匯入前備份',()=>recover('before_import')),button('恢復覆蓋前備份',()=>recover('before_overwrite')),button('關閉',close));
        const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.id='ps-import';input.hidden=true;input.onchange=()=>importFile(input.files[0]);
        dialog.append(h,status,list,actions,input);if(!dialog.open)dialog.showModal();
    }
    root.PixelSlotsUI={open,close,beginCreation,canCreate,finishCreation,cancelCreation,switchTo,exportData,importFile,blocked,
        get active(){return !!dialog?.open;}, get suspended(){return suspended||creating;},get creating(){return creating;},
        slots:()=>ready().read(), report};
    document.addEventListener('DOMContentLoaded',()=>{
        const start=document.getElementById('start-screen');
        const buttonEl=button('角色名冊',open);buttonEl.id='ps-roster-entry';
        start.querySelector('.dawn-options').prepend(buttonEl);
        if(storageError){const p=document.createElement('p');p.textContent='存檔未載入：'+storageError;p.setAttribute('role','alert');start.append(p);}
        const cancel=button('取消創角，返回名冊',()=>{
            cancelCreation();document.getElementById('skill-selection').style.display='none';
            backToMenu();open();
        });cancel.id='ps-cancel-creation';document.getElementById('confirm-skill-btn').after(cancel);
        try{const resume=sessionStorage.getItem('pixel_rpg_resume_slot');
            if(resume){sessionStorage.removeItem('pixel_rpg_resume_slot');loadGame();}
        }catch(e){report('無法讀取角色切換狀態：'+e.message);}
    });
})(window);
