(function(root){
    'use strict';
    const KEY='pixel_rpg_settings';
    const defaults=Object.freeze({version:1,quality:'standard',textSize:'standard',motion:'system',landmarks:false,autoBattle:false,battleSpeed:'1',autoPotion:40,masterVolume:1,musicVolume:.4,sfxVolume:.72,openingVolume:.35,nextGameDifficulty:'normal'});
    const volumeKeys=['masterVolume','musicVolume','sfxVolume','openingVolume'];
    const choices={quality:['eco','standard','clear'],textSize:['standard','large','largest'],motion:['system','reduce','full'],battleSpeed:['1','1.5','2'],autoPotion:[0,30,40,50,70],nextGameDifficulty:['easy','normal','hard','hell']};
    const media=root.matchMedia('(prefers-reduced-motion: reduce)');
    // 戰鬥時鐘：速度條、出手動畫與技能特效都讀這裡，倍速時三者一起變快。標準速度下與系統時間相同。
    const battleClock=(()=>{let speed=1,real=performance.now(),scaled=real;const at=time=>scaled+(time-real)*speed;
        return {now:()=>at(performance.now()),at,get speed(){return speed;},set(value){if(value===speed)return;const time=performance.now();scaled=at(time);real=time;speed=value;}};})();
    root.PixelBattleClock=battleClock;
    let settings={...defaults},temporary=false,dialog,content,status,returnFocus,tab='display',confirmation=null,busy=false;
    function normalize(value){
        const next={...defaults};
        if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==1)return next;
        for(const key of Object.keys(choices))if(choices[key].includes(value[key]))next[key]=value[key];
        for(const key of ['landmarks','autoBattle'])if(typeof value[key]==='boolean')next[key]=value[key];
        for(const key of volumeKeys)if(Number.isFinite(value[key]))next[key]=Math.max(0,Math.min(1,value[key]));
        return next;
    }
    try{settings=normalize(JSON.parse(localStorage.getItem(KEY)));}catch(_){temporary=true;}
    function reducedMotion(){return settings.motion==='reduce'||(settings.motion==='system'&&media.matches);}
    function renderRatio(dpr,scale){
        const standard=Math.max(2,Math.min(dpr,2)*scale);
        return settings.quality==='eco'?1:settings.quality==='clear'?Math.max(standard,3*scale):standard;
    }
    function apply(){
        const doc=document.documentElement;
        doc.style.setProperty('--px-reading-scale',settings.textSize==='large'?'1.15':settings.textSize==='largest'?'1.3':'1');
        doc.dataset.pxText=settings.textSize;doc.dataset.pxMotion=reducedMotion()?'reduce':'full';
        battleClock.set(Number(settings.battleSpeed)||1);
        root.PixelWorld?.applyDisplaySettings();
        root.PixelAudio?.setVolumes(settings);root.PixelMusic?.setVolumes(settings);root.PixelOpening?.setVolumes(settings);
        if(reducedMotion())document.querySelectorAll('.pb-damage').forEach(node=>node.getAnimations().forEach(animation=>animation.cancel()));
    }
    function notify(message){if(status)status.textContent=message+(temporary?' · 設定僅本次生效，無法保存偏好。':'');}
    function sound(type='ui_confirm'){root.playSound?.(type);}
    function update(patch){
        settings=normalize({...settings,...patch,version:1});temporary=false;
        try{
            const value=JSON.stringify(settings);localStorage.setItem(KEY,value);
            if(localStorage.getItem(KEY)!==value)throw Error('readback');
        }catch(_){temporary=true;}
        apply();syncControls();notify('設定已套用');return {...settings};
    }
    function button(text,action,cls=''){
        const node=document.createElement('button');node.type='button';node.className=cls;node.textContent=text;
        node.onclick=event=>{if(!busy&&event.detail<2)action();};return node;
    }
    function row(title,hint){
        const node=document.createElement('section');node.className='pxs-row';
        const copy=document.createElement('div'),heading=document.createElement('h3'),description=document.createElement('p');
        heading.textContent=title;description.textContent=hint;copy.append(heading,description);node.append(copy);return node;
    }
    function segments(key,labels){
        const node=document.createElement('div');node.className='pxs-choices';node.setAttribute('role','group');
        node.setAttribute('aria-label',{'quality':'畫質','textSize':'閱讀字體','motion':'動畫效果','battleSpeed':'戰鬥速度'}[key]);
        choices[key].forEach((value,index)=>{
            const item=button(labels[index],()=>{update({[key]:value});sound();});item.dataset.preference=key;item.dataset.value=value;node.append(item);
        });return node;
    }
    function exitBlocked(){
        if(!root.PixelWorld?.active)return '目前位於主選單。';
        const reason=root.PixelSlotsUI?.blocked();if(reason)return reason.replaceAll('切換角色','返回主選單');
        if(root.PixelTreasure?.deferring||root.PixelBattle?.deferring||root.PixelIteration?.deferring)return '請先完成目前的結算。';
        return '';
    }
    function syncControls(){
        if(!dialog)return;
        dialog.querySelectorAll('[data-preference]').forEach(node=>{
            const key=node.dataset.preference;node.setAttribute('aria-pressed',String(settings[key]===node.dataset.value));
        });
        const toggle=dialog.querySelector('#pxs-landmarks');
        if(toggle){toggle.setAttribute('aria-checked',String(settings.landmarks));toggle.textContent=settings.landmarks?'開啟':'關閉';}
        for(const key of volumeKeys){
            const input=dialog.querySelector('#pxs-'+key),output=dialog.querySelector('#pxs-'+key+'-value'),mute=dialog.querySelector('#pxs-'+key+'-mute');
            const value=Math.round(settings[key]*100);
            if(input){input.value=value;input.setAttribute('aria-valuetext',value===0?'靜音':value+'%');}
            if(output)output.textContent=value===0?'靜音':value+'%';
            if(mute)mute.disabled=value===0;
        }
        const full=dialog.querySelector('#pxs-fullscreen');
        if(full){full.disabled=!document.fullscreenEnabled;full.textContent=document.fullscreenElement?'退出全螢幕':'切換全螢幕';}
        const reason=exitBlocked();
        dialog.querySelectorAll('[data-game-action]').forEach(node=>{node.disabled=!!reason;node.title=reason;});
        dialog.querySelectorAll('[data-tab]').forEach(node=>node.setAttribute('aria-pressed',String(tab===node.dataset.tab)));
    }
    async function fullscreen(){
        try{
            if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();
            sound();notify('全螢幕狀態已切換');
        }catch(_){sound('ui_error');notify('瀏覽器無法切換全螢幕，請使用瀏覽器的全螢幕功能。');}
        syncControls();
    }
    function confirmationTrigger(kind){return dialog.querySelector(kind==='reset'?'#pxs-reset':'#pxs-return-menu');}
    function cancelConfirmation(){
        const kind=confirmation;confirmation=null;render();sound('ui_cancel');const trigger=confirmationTrigger(kind);
        (trigger&&!trigger.disabled?trigger:dialog.querySelector('#pxs-close')).focus({preventScroll:true});
    }
    function confirmAction(kind){
        confirmation=kind;render();sound();const confirm=dialog.querySelector('#pxs-confirm-accept');
        confirm.focus({preventScroll:true});confirm.scrollIntoView({block:'nearest'});
    }
    function commitConfirmation(){
        if(busy||!dialog.open||!confirmation)return;
        if(confirmation==='reset'){confirmation=null;update(defaults);render();sound();notify('已恢復預設設定');confirmationTrigger('reset').focus({preventScroll:true});return;}
        busy=true;
        const result=root.PixelWorld.returnToMainMenu();busy=false;
        if(!result.ok){sound('ui_error');notify(result.message);syncControls();return;}
        close(false);document.getElementById('new-game-btn').focus({preventScroll:true});
    }
    // Player-facing summary of controls and core loops; keep in sync with pixel-world-view.js handleKey.
    const HELP=[
        ['移動與互動',[['方向鍵／WASD','按住移動；觸控裝置按住畫面左下搖桿並拖往要走的方向'],['滑鼠','點擊地面自動走過去，按住則持續移動'],['手把','左搖桿或十字鍵移動；A 互動、X 查看、Y 坐騎、B／Start 選單、Back 背包；選單與戰鬥中十字鍵選擇、A 確認、B 返回'],['E','與面前的人物交談、進門或使用設施'],['F','查看附近的人物、設施或入口'],['R','騎乘或收起坐騎（取得坐騎後）'],['B／C','開啟背包／人物'],['Esc','開啟行旅選單；在視窗中則為返回'],['1～5','戰鬥輪到自己時，依序對應指令列由左至右的五個指令'],['Enter／空白鍵／E','開寶箱時繼續下一步']]],
        ['地圖景物與夥伴',[['特色景物','青雲城、各村與各地區各有一座可互動的景物，靠近後按互動；每次互動後要等 30 分鐘，每天第一次可得少量素材'],['天氣','各地天氣會隨機變化，長短不一，名稱旁會顯示目前天氣；每個地區有自己的特殊天氣，山海全圖會列出哪裡正在發生。雨後若出現彩虹，當天第一次互動景物可多得一份素材'],['天氣見聞','特殊天氣出現時，當地人物頭上會有淺藍色驚嘆號，可接限定支線，共九件、玩法各不相同。接下後天氣變了也不會失敗；目標太遠時，角色身旁會有箭頭指路。每件每天一次、每天合計三件，進度在支線記事查看；集滿九件紀念物可領取稱號「觀天客」'],['寵物與隨從','停下腳步後可以摸摸牠們，也可以直接點牠；同一隻要隔一分鐘才能再摸']]],
        ['主線與任務',[['任務追蹤','地圖上方的任務列顯示目前目標與所在地區，人物頭上的標記代表可交談的劇情'],['主線選項','與人物交談時，「主線 ·」開頭的選項會推進故事'],['等級門檻','部分地區需要指定等級，未達時地圖下方會提示所需等級']]],
        ['戰鬥與成長',[['遇敵','在野外戰鬥區行走會隨機遇敵，每戰消耗 1 點體力；氣血歸零時不會遇敵。體力耗盡會進入疲憊：仍會遇敵且不扣體力，但該場歷練、靈石與掉落減半，也不計每日勝場獎勵'],['自動戰鬥','可隨時切換手動與自動出招，勝利獲得歷練、靈石與掉落'],['每日勝場獎勵','每天前 100 點體力打贏的戰鬥，另加發歷練與靈石；野外、副本、時辰秘境與五行秘境共用，歷練隨等級提高'],['戰鬥結算','結算畫面停留 5 秒後自動返回，倒數顯示在返回按鈕上；想慢慢看就點一下畫面，倒數會停止。登塔途中需要選擇時不會倒數'],['體力','每 2 分鐘回 1 點；上限 100，每提升一個大境界 +10（最多 +100）。體力滿了之後的回復會存進餘力（最多 100），體力減少時自動補回。已擁有的坐騎加快回復（行旅馬 5%、青角妖獸 10%、行旅飛劍 15%，取最高）。青禾村客舍每天第一次休息另回 30 點。藥鋪的體力藥每日限購合計 60 點體力（戰鬥掉落與任務獎勵不受限）。五行秘境戰敗退還一半體力；煉丹、煉器、製作失敗退還一半體力，一般副本與時辰秘境戰敗全額退還'],['恢復','氣血可在客棧休息或使用藥品恢復，戰鬥中請在自己的回合選擇「用藥」'],['修煉與裝備','歷練滿後可突破境界；裝備可強化、分解']]],
        ['進度',[['行動日誌','地圖上的「日誌」會記下獲得、分解、戰鬥與其他行為，可分類查看；按「展開」能往回看之前的紀錄，每個角色保留最近 300 則'],['保存','在「系統」頁或行旅選單保存目前角色與位置；共有九個存檔欄位']]]
    ];
    function render(){
        content.replaceChildren();syncControls();
        const heading=document.createElement('h2'),intro=document.createElement('p');intro.className='pxs-intro';
        heading.textContent={display:'畫面設定',sound:'聲音設定',system:'系統',help:'操作說明'}[tab];
        intro.textContent={display:'調整清晰度與閱讀體驗',sound:'音量即時生效，調到 0 即可靜音。首次開場點一下畫面即可播放音樂。',system:'管理進度與遊戲設定',help:'鍵盤、觸控與主要系統的玩法摘要'}[tab];
        content.append(heading,intro);
        if(tab==='display'){
            const quality=row('畫質','依裝置效能選擇');quality.append(segments('quality',['節能','標準','清晰']));
            const text=row('閱讀字體','調整選單、對話與紀錄文字');
            const example=document.createElement('div');example.className='pxs-text-controls';example.append(segments('textSize',['標準','大','特大']));
            const sample=document.createElement('p');sample.className='pxs-preview';sample.textContent='走過山河，尋你的修行之路。';example.append(sample);text.append(example);
            const motion=row('動畫效果','調整介面、預覽與戰鬥飄字');motion.append(segments('motion',['跟隨系統','減少動畫','完整動畫']));
            const speed=row('戰鬥速度','加快出手與技能演出，不影響傷害與機率');speed.append(segments('battleSpeed',['標準','1.5 倍','2 倍']));
            const landmarks=row('地標名稱','顯示地圖上的地名標示');
            const toggle=button('',()=>{update({landmarks:!settings.landmarks});sound();},'pxs-switch');toggle.id='pxs-landmarks';toggle.setAttribute('role','switch');toggle.setAttribute('aria-label','地標名稱');landmarks.append(toggle);
            const full=row('全螢幕',document.fullscreenEnabled?'切換為全螢幕顯示':'此瀏覽器未提供全螢幕切換');
            const action=button('',fullscreen);action.id='pxs-fullscreen';full.append(action);content.append(quality,text,motion,speed,landmarks,full);
        }else if(tab==='sound'){
            for(const[key,title,hint] of [['masterVolume','總音量','同時調整背景音樂、遊戲音效與開場影片'],['musicVolume','背景音樂音量','調整主選單與各場景的循環配樂'],['sfxVolume','音效音量','調整戰鬥、互動與提示音'],['openingVolume','開場音量','調整開場動畫的《仙途初啟》配樂']]){
                const item=row(title,hint),controls=document.createElement('div');controls.className='pxs-sound-controls';
                const input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.step='1';input.id='pxs-'+key;input.setAttribute('aria-label',title);
                input.oninput=()=>update({[key]:Number(input.value)/100});
                const output=document.createElement('output');output.id=input.id+'-value';output.setAttribute('for',input.id);
                const mute=button('靜音',()=>update({[key]:0}));mute.id=input.id+'-mute';mute.setAttribute('aria-label',title+'靜音');
                controls.append(input,output,mute);item.append(controls);content.append(item);
            }
            const preview=row('試聽音效','依目前總音量與音效音量播放');
            const listen=button('試聽音效',()=>{sound();notify(settings.masterVolume*settings.sfxVolume===0?'目前已靜音，請調高總音量與音效音量。':'已播放試聽音效');});listen.id='pxs-preview-sound';preview.append(listen);content.append(preview);
        }else if(tab==='help'){
            for(const[title,lines] of HELP){
                const section=document.createElement('section');section.className='pxs-help';
                const h=document.createElement('h3');h.textContent=title;section.append(h);
                // One element per entry so the shared pager can split pages between rows.
                for(const[k,v] of lines){const item=document.createElement('p'),key=document.createElement('b'),text=document.createElement('span');item.className='pxs-help-row';key.textContent=k;text.textContent=v;item.append(key,text);section.append(item);}
                content.append(section);
            }
        }else{
            root.PixelDifficultyUI?.renderSettings(content);
            const save=row('保存進度','保存目前角色與位置');
            const saveButton=button('保存進度',()=>{const result=root.PixelWorld.saveProgress();sound(result.ok?'ui_confirm':'ui_error');notify(result.message);syncControls();});saveButton.dataset.gameAction='save';save.append(saveButton);
            const back=row('返回主選單','確認並保存後返回');
            const backButton=button('返回主選單',()=>confirmAction('return'));backButton.id='pxs-return-menu';backButton.dataset.gameAction='return';back.append(backButton);
            const reset=row('恢復預設設定','重設畫面與聲音偏好，不影響角色進度');
            const resetButton=button('恢復預設設定',()=>confirmAction('reset'));resetButton.id='pxs-reset';reset.append(resetButton);content.append(save,back,reset);
            const reason=exitBlocked();if(reason){const note=document.createElement('p');note.className='pxs-intro';note.textContent=reason;content.append(note);}
            if(confirmation){
                const panel=document.createElement('section');panel.className='pxs-confirm';panel.setAttribute('role','group');
                const title=document.createElement('h3'),copy=document.createElement('p');title.textContent=confirmation==='reset'?'恢復預設設定？':'返回主選單？';
                copy.textContent=confirmation==='reset'?'將恢復畫面與聲音預設值，角色進度與物品不受影響。':'將先保存目前角色與位置。';
                const controls=document.createElement('div');controls.append(button('取消',cancelConfirmation));
                const confirm=button(confirmation==='reset'?'恢復預設':'保存並返回',commitConfirmation,'pxs-danger');confirm.id='pxs-confirm-accept';controls.append(confirm);panel.append(title,copy,controls);content.append(panel);
            }
        }
        syncControls();
    }
    function ensure(){
        if(dialog)return;
        dialog=document.createElement('dialog');dialog.id='px-settings';dialog.setAttribute('aria-labelledby','pxs-title');
        dialog.innerHTML='<header class="pxs-header"><small>仙途行旅</small><h1 id="pxs-title">遊戲設定</h1><button type="button" id="pxs-close" aria-label="關閉遊戲設定">關閉 ×</button></header><div class="pxs-layout"><nav class="pxs-tabs" aria-label="設定分類"></nav><div class="pxs-content"></div></div><footer class="pxs-footer"><p role="status"></p><button type="button" id="pxs-resume">返回遊戲</button></footer>';
        document.body.append(dialog);content=dialog.querySelector('.pxs-content');status=dialog.querySelector('[role=status]');
        for(const[id,text] of [['display','畫面'],['sound','聲音'],['system','系統'],['help','說明']]){
            const item=button(text,()=>{tab=id;confirmation=null;render();sound();notify('設定即時生效');content.scrollTop=0;});item.dataset.tab=id;
            dialog.querySelector('nav').append(item);
        }
        dialog.querySelector('#pxs-close').onclick=()=>close();dialog.querySelector('#pxs-resume').onclick=()=>close();
        dialog.addEventListener('cancel',event=>{event.preventDefault();if(confirmation)cancelConfirmation();else close();});
    }
    function open(){
        if(dialog?.open)return true;
        if(root.PixelOpening?.active||root.PixelBattle?.active||root.PixelLife?.active||root.PixelSlotsUI?.active)return false;
        root.PixelWorld?.clearInput();
        if(document.getElementById('pw-dialog')?.open)root.PixelWorld?.closeDialog();
        returnFocus=document.activeElement;
        ensure();tab='display';confirmation=null;render();
        dialog.querySelector('#pxs-resume').textContent=root.PixelWorld?.active?'返回遊戲':'返回主選單';
        dialog.showModal();sound();notify('設定即時生效');dialog.querySelector('#pxs-close').focus();return true;
    }
    function close(restoreFocus=true){
        if(!dialog?.open)return;dialog.close();confirmation=null;sound('ui_cancel');root.PixelWorld?.clearInput();
        if(restoreFocus&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    }
    function handleKey(event){
        if(!dialog?.open)return;event.stopImmediatePropagation();
        if(event.type==='keydown'&&event.key==='Escape'){event.preventDefault();if(confirmation)cancelConfirmation();else close();}
    }
    root.PixelSettings={open,close,update,getSnapshot:()=>({...settings}),reducedMotion,renderRatio,handleKey,get active(){return !!dialog?.open;}};
    media.addEventListener('change',apply);document.addEventListener('fullscreenchange',syncControls);
    document.addEventListener('keydown',handleKey,true);document.addEventListener('keyup',handleKey,true);
    document.addEventListener('DOMContentLoaded',()=>document.getElementById('home-settings-btn').addEventListener('click',open));
    apply();
})(window);
