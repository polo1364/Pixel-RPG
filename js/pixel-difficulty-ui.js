(function(root){
    'use strict';
    const D=root.PixelGameDifficulty;
    let draft='normal',requiredDialog=null;
    const element=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
    function picker(selected,onChange,locked=false){
        const group=element('div');group.className='pxs-choices';group.setAttribute('role','group');group.setAttribute('aria-label','遊戲難度');
        for(const [id,p] of Object.entries(D.profiles)){
            const b=element('button',p.name);b.type='button';b.dataset.gameDifficulty=id;
            b.setAttribute('aria-pressed',String(id===selected));b.disabled=locked;
            b.onclick=()=>{onChange(id);group.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.gameDifficulty===id)));};
            group.append(b);
        }
        return group;
    }
    const explanation='開始後永久鎖定，讀檔與輪迴也不能更改。困難：怪物血量 ×1.30／攻擊 ×1.25、戰鬥獎勵 ×1.25；地獄：血量 ×1.65／攻擊 ×1.50、獎勵 ×1.50。簡單：血量 ×0.75／攻擊 ×0.70，獎勵與普通相同。材料數量的小數按機率進位；固定任務、寶箱與首通物品不加倍。';
    function resetDraft(){draft=root.PixelSettings?.getSnapshot().nextGameDifficulty||'normal';}
    function mountCreation(){
        resetDraft();document.getElementById('px-creation-difficulty')?.remove();
        const panel=element('section');panel.id='px-creation-difficulty';panel.className='pxd-panel';
        const heading=element('div');heading.className='pxd-heading';
        const lock=element('p');lock.className='pxd-lock';
        lock.append(element('strong','開始後永久鎖定'),element('span','讀檔與輪迴也不能更改。'));
        heading.append(element('h3','遊戲難度'),lock);
        const body=element('div');body.className='pxd-selection';
        const metrics=element('dl');metrics.className='pxd-metrics';metrics.setAttribute('aria-live','polite');metrics.setAttribute('aria-atomic','true');
        const values=[];
        for(const [key,label,art] of [['hp','怪物血量','qiang-jian-ti-po'],['atk','怪物攻擊','kai-shan-zhan'],['reward','戰鬥獎勵','jian-xin-tong-ming']]){
            const item=element('div');item.className='pxd-metric pxd-metric-'+key;
            const name=element('dt');const icon=element('img');icon.src=root.PixelBirthSkillArt.get(art);icon.alt='';icon.width=24;icon.height=24;
            name.append(icon,element('span',label));
            const value=element('dd');item.append(name,value);metrics.append(item);values.push([key,value]);
        }
        const updateMetrics=()=>{const profile=D.profile(draft);metrics.setAttribute('aria-label',profile.name+'難度倍率');for(const [key,value] of values)value.textContent='×'+profile[key].toFixed(2);};
        updateMetrics();body.append(picker(draft,id=>{draft=id;updateMetrics();}),metrics);
        const rules=element('p');rules.className='pxd-rules';
        rules.append(element('strong','獎勵規則'),element('span','材料數量的小數按機率進位；固定任務、寶箱與首通物品不加倍。'));
        panel.append(heading,body,rules);
        document.getElementById('confirm-character-btn').before(panel);
    }
    function renderSettings(host){
        const panel=element('section');panel.className='pxs-row pxd-panel';
        const inGame=document.getElementById('game-main').style.display!=='none'&&!!gameState.player.class;
        const locked=inGame&&gameState.gameDifficulty!==undefined;
        panel.append(element('h3',locked?'遊戲難度 · '+D.profile(gameState.gameDifficulty).name+'（已鎖定）':'下一個新角色的難度'));
        panel.append(picker(locked?gameState.gameDifficulty:root.PixelSettings.getSnapshot().nextGameDifficulty,
            id=>root.PixelSettings.update({nextGameDifficulty:id}),locked),element('p',explanation));host.append(panel);
    }
    function requireSelection(state,onSaved){
        if(state.gameDifficulty!==undefined)return false;
        if(requiredDialog?.open)return true;
        const dialog=element('dialog');requiredDialog=dialog;dialog.id='px-legacy-difficulty';dialog.className='pxd-panel';
        dialog.setAttribute('aria-labelledby','px-legacy-difficulty-title');
        const title=element('h2','為此角色選擇遊戲難度');title.id='px-legacy-difficulty-title';
        let selected='normal',busy=false;const status=element('p');status.setAttribute('role','status');
        const accept=element('button','確認難度並保存');accept.type='button';accept.id='px-legacy-difficulty-confirm';
        dialog.append(title,element('p','此角色更新後可選擇一次。現有進度保留，保存後永久鎖定。'),picker(selected,id=>{selected=id;}),element('p',explanation),status,accept);
        dialog.addEventListener('cancel',e=>e.preventDefault());
        accept.onclick=()=>{
            if(busy)return;busy=true;accept.disabled=true;
            try{
                D.validate(selected);const snapshot={...state,gameDifficulty:selected};
                storage.setItem(SAVE_KEY,JSON.stringify(snapshot));
                if(JSON.parse(storage.getItem(SAVE_KEY)).gameDifficulty!==selected)throw Error('難度保存驗證失敗。');
                state.gameDifficulty=selected;dialog.close();dialog.remove();requiredDialog=null;onSaved();
            }catch(error){status.textContent='保存失敗，尚未開始遊戲：'+error.message;}
            finally{busy=false;accept.disabled=false;}
        };
        document.body.append(dialog);dialog.showModal();dialog.querySelector('[data-game-difficulty="normal"]').focus();return true;
    }
    root.PixelDifficultyUI={mountCreation,renderSettings,requireSelection,getDraft:()=>draft,get pending(){return !!requiredDialog?.open;}};
})(window);
