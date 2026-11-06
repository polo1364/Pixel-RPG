(function(root){
    'use strict';
    const thresholds=[30,40,50,60,70];
    let host,notify,draft,busy=false;
    const current=()=>({enabled:!!gameState.autoPotionConfig?.enabled,threshold:Number(gameState.autoPotionConfig?.threshold ?? 50)});
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=action;return n;}
    function reset(){draft=null;}
    function render(target,feedback){
        host=target||host;notify=feedback||notify;draft ||= current();host.replaceChildren();host.classList.add('psu-supplies');
        const heading=el('header','psu-heading');heading.append(el('small','','行前整備 / 隨身藥匣'),el('h3','','自動補給'),el('p','','先決定喝藥時機，再確認行囊裡的生命藥。'));host.append(heading);
        const layout=el('div','psu-layout'),settings=el('section','psu-settings'),stock=el('section','psu-stock');
        const control=el('div','psu-control'),copy=el('div');copy.append(el('h4','','自動喝藥'),el('p','','戰鬥中，氣血不足時使用生命藥。'));
        const toggle=button(draft.enabled?'已開啟':'已關閉',()=>{draft.enabled=!draft.enabled;render();host.querySelector('.psu-toggle').focus();},'psu-toggle');toggle.setAttribute('aria-label','自動喝藥');toggle.setAttribute('aria-pressed',String(!!draft.enabled));const track=el('span','psu-switch');track.setAttribute('aria-hidden','true');toggle.prepend(track);control.append(copy,toggle);settings.append(control);
        const hp=el('div','psu-health'),p=gameState.player;hp.append(el('span','','目前氣血'),el('strong','',`${Math.ceil(p.hp)} / ${Math.ceil(p.maxHp)}`));
        const meter=el('meter');meter.min=0;meter.max=p.maxHp;meter.value=p.hp;meter.setAttribute('aria-label','目前氣血');hp.append(meter);settings.append(hp);
        const threshold=el('div','psu-threshold-value');threshold.append(el('span','','氣血低於'),el('strong','',`${draft.threshold}%`),el('span','','自動喝藥'));settings.append(threshold);
        const field=el('fieldset','psu-thresholds');field.append(el('legend','','選擇補給門檻'));
        // Keep an older custom value visible without silently changing that save.
        const values=thresholds.includes(draft.threshold)?thresholds:[...thresholds,draft.threshold].sort((a,b)=>a-b);
        for(const value of values){const b=button(`${value}%`,()=>{draft.threshold=value;render();host.querySelector(`[data-threshold="${value}"]`).focus();});b.dataset.threshold=value;b.setAttribute('aria-pressed',String(value===draft.threshold));field.append(b);}settings.append(field);
        settings.append(el('p','psu-rule',`${draft.enabled?'低於門檻才喝藥，等於時不觸發。':'自動喝藥已關閉，門檻會保留。'}用藥間隔至少 2 秒。`));
        const actions=el('div','psu-actions'),apply=button('保存補給設定',save,'pj-primary');apply.disabled=JSON.stringify(draft)===JSON.stringify(current());actions.append(apply,button('還原未保存變更',()=>{reset();render();notify('已還原為目前保存的設定。');host.querySelector('.psu-toggle').focus();}));settings.append(actions,el('small','psu-note','離開此頁會捨棄未保存變更。保存設定不會立即消耗藥品。'));
        stock.append(el('small','psu-section-label','出發前確認'),el('h4','','隨身生命藥'),el('p','','優先使用回復量最高的一種。'));
        const available=getAvailableHPPotions(),list=el('ul','psu-potions');
        for(const potion of available){const items=gameState.inventory.filter(i=>i.type==='consumable'&&i.name===potion.name&&i.subtype&&(i.subtype.includes('hp_percent')||i.subtype.includes('hp_fixed')||i.subtype==='hp'||i.subtype==='hp_potion'));
            const item=items[0],row=el('li'),copy=el('div');copy.append(el('strong','',potion.name),el('small','',item.description||'依原藥品效果回復生命'));row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'藥'),copy,el('span','psu-count',`×${items.reduce((n,i)=>n+(i.quantity||1),0)}`));list.append(row);
        }
        if(!available.length)stock.append(el('p','psu-empty','尚未攜帶可自動使用的生命藥。可先至商店補給；沒有藥品時不會扣款或自動購買。'));else stock.append(list);
        stock.append(el('p','psu-stock-note','氣血與體力混合藥不會自動使用，請到行囊手動使用。'));
        const links=el('div','psu-links');links.append(el('p','',root.PixelServiceAccess?.contact('bag')),el('p','',root.PixelServiceAccess?.contact('shop')));stock.append(links);layout.append(settings,stock);host.append(layout);
    }
    function save(){
        if(busy)return;
        if(root.PixelBattle?.active||isBattleInProgress){notify('戰鬥或結算期間無法變更補給設定。');return;}
        const before=JSON.parse(JSON.stringify(gameState));busy=true;
        try{
            gameState.autoPotionConfig={...gameState.autoPotionConfig,...draft};
            // The existing loader reads this legacy field first. Keep both in sync.
            gameState.autoPotionThreshold=draft.threshold;
            if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，補給設定已還原。請重試或匯出備份。');
            notify('補給設定已保存，後續喝藥依原流程生效。');
        }catch(error){gameState=before;notify(error.message);}
        finally{busy=false;render();host.querySelector('.psu-toggle').focus();}
    }
    function handleKey(event){
        if(event.altKey||event.ctrlKey||event.metaKey)return;
        const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step)return;
        const buttons=[...host.querySelectorAll('button:enabled')],i=buttons.indexOf(document.activeElement);if(i<0)return;
        event.preventDefault();buttons[(i+step+buttons.length)%buttons.length].focus();
    }
    root.PixelSupplies={reset,render,handleKey};
})(window);
