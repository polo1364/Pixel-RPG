// 開箱舞台：只負責畫面演出。獎勵在呼叫前已結算並存檔，跳過或關閉都不影響所得。
(function(root){
    'use strict';
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    // 關閉與開啟兩張圖疊放，動畫只切換透明度與位移，不改變版面。
    function chest(opened,action,look){
        const box=el(action?'button':'div','pcs-chest'),art=el('span','ptr-chest-art');
        art.classList.toggle('is-open',opened);if(look)art.dataset.style=look.key;art.append(el('i','pcs-shut'),el('i','pcs-open'));box.append(art);
        if(action){box.type='button';box.setAttribute('aria-label',action.label);box.onclick=e=>{e.stopPropagation();if(e.detail<2)action.run();};}
        else{box.setAttribute('role','img');box.setAttribute('aria-label',opened?'已開啟的寶箱':'尚未開啟的寶箱');}
        return box;
    }
    function card(data,index,inspect){
        const n=el(inspect?'button':'div','ptr-reward pcs-card');if(inspect)n.type='button';
        n.dataset.rewardIndex=String(index);n.style.setProperty('--pcs-order',String(index));n.style.setProperty('--reward-color',data.color||'#d8c08a');
        const icon=el('span','pcs-icon');icon.append(data.art);if(Number(data.quantity)>1)icon.append(el('b','ptr-quantity',`×${data.quantity}`));
        n.append(icon,el('strong','',data.name));if(data.note)n.append(el('small','',data.note));
        if(data.held)n.append(el('em','pcs-held','待領取'));
        if(inspect)n.onclick=()=>inspect(index);
        return n;
    }
    /* options：state(discovered|pending|opened)、result(reward|empty|penalty)、place、title、hint、action、
       cards、outcome{value,label}、odds、color、play、fx[{kind,level,color}]、detail(index)=>節點、leave()。 */
    function mount(host,options){
        // 關著的寶箱一出現就先備好特效圖，開啟時不必等。
        root.PixelChestFX?.load();
        const o=options,opened=o.state==='opened',stage=el('section','ptr-book pcs-stage'),play=!!o.play&&!root.PixelSettings?.reducedMotion();
        stage.tabIndex=-1;stage.setAttribute('aria-label',o.title);stage.dataset.state=o.state;if(o.receipt)stage.dataset.receipt=o.receipt;
        if(opened)stage.dataset.result=o.result;if(o.color)stage.style.setProperty('--pcs-glow',o.color);
        stage.style.setProperty('--pcs-count',String(o.cards?.length||1));stage.classList.toggle('is-playing',play);
        const head=el('header','pcs-head');if(o.place)head.append(el('small','ptr-location',o.place));head.append(el('h3','',o.title));
        const scene=el('div','ptr-discovery pcs-scene'),rays=el('i','pcs-rays'),burst=el('span','pcs-burst');
        for(let i=0;i<12;i++){const spark=el('i');spark.style.setProperty('--pcs-turn',i*30+'deg');spark.style.setProperty('--pcs-far',(i%3)*22+92+'px');burst.append(spark);}
        for(const n of [rays,burst])n.setAttribute('aria-hidden','true');
        scene.append(rays,chest(opened,o.action,o.chest),burst);
        const loot=el('div','ptr-page pcs-loot');
        if(o.cards?.length){const list=el('div','ptr-reward-list pcs-cards');o.cards.forEach((data,i)=>list.append(card(data,i,o.detail?show:null)));loot.append(list);}
        else if(o.outcome){const box=el('div','ptr-outcome pcs-outcome');box.dataset.result=o.result;if(o.outcome.value)box.append(el('b','',o.outcome.value));box.append(el('strong','',o.outcome.label));loot.append(box);}
        else if(o.odds){const odds=el('div','ptr-odds');for(const text of o.odds)odds.append(el('span','',text));loot.append(odds);}
        const hint=el('p','pcs-hint',o.hint);stage.append(head,scene,loot,hint);host.append(stage);
        // 順序固定：蓄光 → 開蓋 → 最大獎的特效演完一次 → 標題與獎勵才出場。
        const reveal=play&&root.PixelChestFX?.plan(o.fx),started=()=>hint.getAnimations?.()[0]?.currentTime;
        if(reveal){stage.style.setProperty('--pcs-open',reveal.open+'s');stage.style.setProperty('--pcs-loot',reveal.loot+'s');}
        const fx=reveal&&root.PixelChestFX.mount(scene,reveal,()=>{const at=started();return at==null?null:at/1000;});stage.classList.toggle('has-fx',!!fx);
        const finish=()=>{stage.classList.remove('is-playing');fx?.stop();};
        // 提示文字是最後出場的元素，它播完就代表整段演出結束。
        hint.addEventListener('animationend',finish);
        function hide(){
            const sheet=stage.querySelector('.pcs-sheet');if(!sheet)return false;const index=sheet.dataset.index;sheet.remove();
            stage.querySelector(`[data-reward-index="${index}"]`)?.focus({preventScroll:true});return true;
        }
        function show(index){
            finish();stage.querySelector('.pcs-sheet')?.remove();
            const sheet=el('div','pcs-sheet');sheet.dataset.index=String(index);sheet.append(o.detail(index,hide));stage.append(sheet);
            sheet.querySelector('button')?.focus({preventScroll:true});
        }
        function next(){if(stage.classList.contains('is-playing'))finish();else if(!hide()&&opened)o.leave();}
        stage.addEventListener('click',e=>{
            if(e.target.closest('.pcs-sheet>*'))return;
            // 點卡片是看說明，不是返回。
            if(o.detail&&e.target.closest('.pcs-card'))return;
            if(e.detail<2)next();
        });
        // 卡片尚未出場時點到它，這一下當作跳過演出。
        stage.addEventListener('click',e=>{
            const hit=e.target.closest('.pcs-card');
            if(hit&&stage.classList.contains('is-playing')&&Number(getComputedStyle(hit).opacity)<.9){e.stopPropagation();finish();}
        },true);
        stage.pcsNext=()=>{if(!opened&&o.action)o.action.run();else next();};
        stage.focus({preventScroll:true});return stage;
    }
    // 焦點不在按鈕上時，Enter／空白鍵／E 等同點一下舞台。
    function handleKey(event,host){
        const stage=host?.querySelector('.pcs-stage');if(!stage||event.altKey||event.ctrlKey||event.metaKey)return false;
        if(!['Enter',' ','e','E'].includes(event.key)||event.target.closest?.('button,select,input'))return false;
        event.preventDefault();if(!event.repeat)stage.pcsNext();return true;
    }
    root.PixelChestStage={mount,handleKey};
})(window);
