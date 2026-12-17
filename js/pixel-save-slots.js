(function (root) {
    'use strict';
    const KEY = 'pixel_rpg_game_save';
    const names = ['護法真君','狂戰真君','影殺真君','道法真君','鐵壁真君','劍仙真君','鏈甲真君','靈智真君','雲霄真君'];
    const ids = ['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'];
    const clone = value => JSON.parse(JSON.stringify(value));
    const idFor = name => ids[names.indexOf(name)] || null;
    function validatePayload(value) {
        if(value?.gameDifficulty!==undefined&&!['easy','normal','hard','hell'].includes(value.gameDifficulty))throw new Error('遊戲難度格式不正確。');
        if (!value || typeof value !== 'object' || Array.isArray(value) || !idFor(value.player?.class)
            || typeof value.player.name !== 'string' || !value.player.name.trim()
            || !Array.isArray(value.inventory)) throw new Error('角色存檔格式不正確，未覆寫現有資料。');
        if(value.inventory.some(item=>!item || typeof item!=='object' || Array.isArray(item)))throw new Error('背包物品格式不正確。');
        for(const list of [value.player.skills,value.cards?.collection,value.achievements]){
            if(list!=null && !Array.isArray(list))throw new Error('角色收藏或技能格式不正確。');
        }
        for(const list of [value.cards?.collection,value.pets?.owned,value.pets?.collection,value.pets?.eggs,value.iteration?.reincarnationEquipment]){
            if(list!=null && (!Array.isArray(list) || list.some(item=>!item || typeof item!=='object' || Array.isArray(item))))throw new Error('收藏項目格式不正確。');
        }
        return value;
    }
    function parse(raw) {
        if (!raw) return {format:'pixel-rpg-slots', schemaVersion:2, revision:0, activeId:null, slots:{}};
        const value = typeof raw === 'string' ? JSON.parse(raw) : clone(raw);
        if (value?.format !== 'pixel-rpg-slots') {
            validatePayload(value);
            const id = idFor(value.player.class);
            return {format:'pixel-rpg-slots', schemaVersion:2, revision:0, activeId:id, slots:{[id]:value}};
        }
        if (value.schemaVersion !== 2) throw new Error('不支援此版本的角色存檔。');
        if (!value.slots || Array.isArray(value.slots) || typeof value.slots !== 'object') throw new Error('角色欄位格式不正確。');
        for (const [id, payload] of Object.entries(value.slots)) {
            validatePayload(payload);
            if (!ids.includes(id) || idFor(payload.player.class) !== id) throw new Error('角色與職業欄位不符。');
        }
        if (value.activeId !== null && !Object.hasOwn(value.slots, value.activeId)) throw new Error('目前角色欄位不存在。');
        return value;
    }
    function create(rawStorage) {
        // Cache the baseline: another tab may read, but cannot silently overwrite this session.
        let baseline = rawStorage.getItem(KEY), document, issue='';
        try { document=parse(baseline); } catch(e) { issue=e.message; document=parse(null); }
        function commit(next, replaceDamaged=false) {
            if(issue && !replaceDamaged)throw new Error('原存檔無法讀取，請從名冊匯入或恢復備份：'+issue);
            // Validate the same serialized snapshot that will be written and verified.
            if (rawStorage.getItem(KEY) !== baseline) throw new Error('另一個分頁已更新存檔，請先匯出目前角色，再重新整理。');
            next.revision = (Number(document.revision) || 0) + 1;
            const text = JSON.stringify(next);
            const checked = parse(text);
            if (baseline) {
                const old = issue ? null : JSON.parse(baseline);
                if (issue) {
                    rawStorage.setItem(KEY + '_damaged_backup',baseline);
                    if(rawStorage.getItem(KEY + '_damaged_backup')!==baseline)throw new Error('損壞存檔備份失敗，未覆寫資料。');
                } else if (old.format !== 'pixel-rpg-slots' && !rawStorage.getItem(KEY + '_legacy_backup_v1')) {
                    rawStorage.setItem(KEY + '_legacy_backup_v1', baseline);
                    if (rawStorage.getItem(KEY + '_legacy_backup_v1') !== baseline) throw new Error('舊存檔備份失敗，已停止遷移。');
                }
                if(!issue){
                    rawStorage.setItem(KEY + '_backup', baseline);
                    if (rawStorage.getItem(KEY + '_backup') !== baseline) throw new Error('存檔備份失敗，未切換角色。');
                }
            }
            rawStorage.setItem(KEY, text);
            if (rawStorage.getItem(KEY) !== text) throw new Error('存檔寫入驗證失敗，未切換角色。');
            baseline = text; document = checked; issue='';
            return true;
        }
        function put(payload, isNew = false, overwrite = false) {
            validatePayload(payload);
            const id = idFor(payload.player.class), next = {...document,slots:{...document.slots}};
            if (overwrite && !isNew) throw new Error('只有建立新角色時才能覆蓋職業欄位。');
            const replacing = isNew && overwrite && Object.hasOwn(next.slots,id);
            const locked=next.slots[id]?.gameDifficulty;
            if(!replacing&&locked!==undefined&&payload.gameDifficulty!==locked)throw new Error('角色遊戲難度已鎖定，不能變更。');
            if (isNew && Object.hasOwn(next.slots,id) && !replacing) throw new Error('此職業已有角色，請使用角色切換。');
            if (!isNew && next.activeId && next.activeId !== id) throw new Error('目前角色與存檔欄位不符，已停止寫入。');
            next.slots[id] = payload; next.activeId = id;
            if (replacing) preserve('_before_overwrite');
            return commit(next);
        }
        function preserve(suffix) {
            if(rawStorage.getItem(KEY)!==baseline)throw new Error('另一個分頁已更新存檔，請先匯出再重新整理。');
            if(!baseline)return;
            rawStorage.setItem(KEY+suffix,baseline);
            if(rawStorage.getItem(KEY+suffix)!==baseline)throw new Error('操作前備份失敗，未覆寫現有存檔。');
        }
        function preserveDifficultyLocks(next) {
            for(const [id,current] of Object.entries(document.slots)){
                const incoming=next.slots[id],locked=current.gameDifficulty;
                if(!incoming||locked===undefined)continue;
                if(incoming.gameDifficulty===undefined)incoming.gameDifficulty=locked;
                else if(incoming.gameDifficulty!==locked)throw new Error('此職業角色遊戲難度已鎖定，匯入或恢復不能變更。');
            }
            return next;
        }
        return {
            read: () => clone(document),
            get issue(){return issue;},
            raw: () => baseline,
            current: () => {if(issue)throw new Error(issue);return document.activeId ? clone(document.slots[document.activeId]) : null;},
            put,
            activate(id) {
                if (!Object.hasOwn(document.slots,id)) throw new Error('找不到此職業角色。');
                const next = clone(document); next.activeId = id; return commit(next);
            },
            import(raw) { const next=preserveDifficultyLocks(parse(raw));preserve('_before_import');return commit(next,true); },
            recover(source='backup') {
                if(!['backup','before_import','before_overwrite','legacy_backup_v1'].includes(source))throw new Error('備份來源不正確。');
                const backup = rawStorage.getItem(KEY + '_'+source) || (source==='backup' ? rawStorage.getItem(KEY + '_legacy_backup_v1') : null);
                if (!backup) throw new Error('沒有可恢復的備份。');
                const parsed = parse(backup);
                const next = source==='before_overwrite' ? parsed : preserveDifficultyLocks(parsed);
                preserve('_before_recovery');return commit(next,true);
            },
        };
    }
    const api = {KEY,names,ids,idFor,parse,validatePayload,create};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelSaveSlots = api;
})(typeof window === 'undefined' ? globalThis : window);
