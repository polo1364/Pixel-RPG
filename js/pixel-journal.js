(function(root){
    'use strict';
    const filters=[['all','全部'],['戰鬥','戰鬥'],['技能','技能'],['掉落','掉落'],['系統','系統']];
    let host,notify,observer,list,count,select,confirmation,filter='all',pending=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=action;return n;}
    function stop(){observer?.disconnect();observer=null;}
    function reset(){stop();filter='all';pending=false;}
    const source=()=>document.querySelector('#battle-log .log-content');
    const entries=()=>[...(source()?.querySelectorAll('.log-entry[data-log-type]')||[])];
    function render(target,feedback){
        stop();host=target;notify=feedback;host.replaceChildren();host.classList.add('pjl-journal');
        const heading=el('header','pjl-heading'),copy=el('div');copy.append(el('small','','本次旅程 / 記事簿'),el('h3','','行旅日誌'),el('p','','保留最近 200 則標準日誌，最新紀錄在前。重新整理後重新開始記錄。'));heading.append(copy);host.append(heading);
        const controls=el('nav','pjl-controls');controls.setAttribute('aria-label','日誌分類');
        for(const [key,label]of filters){const b=button(label,()=>choose(key));b.dataset.logFilter=key;controls.append(b);}
        const label=el('label','pjl-other','其他類型');select=el('select');select.setAttribute('aria-label','其他日誌類型');select.onchange=()=>choose(select.value||'all');label.append(select);controls.append(label);host.append(controls);
        const toolbar=el('div','pjl-toolbar');count=el('p');count.setAttribute('role','status');toolbar.append(count,button('清除已顯示紀錄',askClear,'pjl-clear'));host.append(toolbar);
        confirmation=el('section','pjl-confirm');confirmation.hidden=true;confirmation.setAttribute('aria-label','清除日誌確認');host.append(confirmation);
        list=el('ol','pjl-entries');list.setAttribute('aria-label','行旅紀錄');host.append(list,el('p','pjl-note','排隊中的新訊息會陸續加入。無盡塔戰鬥使用獨立紀錄，不在這份標準日誌中。'));
        refresh();const origin=source();if(origin){observer=new MutationObserver(refresh);observer.observe(origin,{childList:true,subtree:true,characterData:true});}
    }
    function choose(value){if(pending)return;filter=value;refresh();}
    function refresh(){
        const all=entries(),shown=all.filter(n=>filter==='all'||n.dataset.logType===filter);
        const extra=[...new Set(all.map(n=>n.dataset.logType).filter(t=>!filters.some(([key])=>key===t)))];
        if(filter!=='all'&&!filters.some(([key])=>key===filter)&&!extra.includes(filter))extra.push(filter);
        select.replaceChildren(el('option','','選擇類型'));select.firstChild.value='';
        for(const type of extra){const option=el('option','',type);option.value=type;select.append(option);}select.value=extra.includes(filter)?filter:'';
        host.querySelectorAll('[data-log-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.logFilter===filter)));
        count.textContent=`${filter==='all'?'全部':filter} · ${shown.length} / ${all.length} 則`;
        const fragment=document.createDocumentFragment();
        for(const entry of shown.reverse()){
            const row=el('li'),meta=el('div','pjl-meta');meta.append(el('span','pjl-type',entry.dataset.logType),el('time','',root.PixelCountdown.ago(Number(entry.dataset.logAt||NaN))));
            // Read text only; never copy legacy message markup or handlers into the new page.
            const style=root.PixelLogStyle,raw=entry.querySelector('.log-text')?.textContent?.trim()||entry.textContent.trim(),text=style?style.strip(raw).trim():raw,message=el('p','pjl-message');
            // 數字另外標出來，傷害與回復量才看得清楚。
            text.split(/(\d[\d,]*(?:\.\d+)?%?)/).forEach((part,index)=>{if(part)message.append(index%2?el('b','',part):part);});
            if(style){row.dataset.family=style.family(entry.dataset.logType);row.dataset.tone=style.tone(entry.dataset.logType,text);}
            row.append(meta,message);fragment.append(row);
        }
        if(!shown.length)fragment.append(el('li','pjl-empty',all.length?'此分類目前沒有紀錄。':'目前沒有紀錄，繼續行旅後會陸續記下。'));
        list.replaceChildren(fragment);host.querySelector('.pjl-clear').disabled=pending||!all.length;
    }
    function askClear(){
        if(pending||!entries().length)return;pending=true;confirmation.hidden=false;confirmation.replaceChildren(el('h4','','清除這份日誌？'),el('p','','將移除所有分類中已顯示的標準日誌，無法復原。待輸出的訊息仍會繼續加入；角色進度、物品與獎勵不受影響。'));
        host.querySelectorAll('.pjl-controls button,.pjl-controls select,.pjl-clear').forEach(n=>n.disabled=true);
        confirmation.append(button('保留紀錄',cancel),button('確認清除',clear,'pjl-confirm-clear'));confirmation.querySelector('button').focus();confirmation.scrollIntoView({block:'nearest'});
    }
    function cancel(){pending=false;confirmation.hidden=true;confirmation.replaceChildren();host.querySelectorAll('.pjl-controls button,.pjl-controls select').forEach(n=>n.disabled=false);refresh();host.querySelector('.pjl-clear:enabled,[data-log-filter="all"]')?.focus();}
    function clear(){
        if(!pending)return;
        if(root.PixelBattle?.active||isBattleInProgress){cancel();notify('戰鬥或結算期間無法清除日誌。');return;}
        // Preserve the original queue and completion callback. Only displayed entries are cleared.
        clearBattleLog({confirmed:true});filter='all';cancel();notify('已清除已顯示紀錄。排隊中的訊息仍會照常加入。');
    }
    function handleKey(event){
        if(event.altKey||event.ctrlKey||event.metaKey||document.activeElement===select)return;
        const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step)return;
        const nodes=[...host.querySelectorAll('button:enabled,select:enabled')].filter(n=>!n.closest('[hidden]')),i=nodes.indexOf(document.activeElement);if(i<0)return;
        event.preventDefault();nodes[(i+step+nodes.length)%nodes.length].focus();
    }
    root.PixelJournal={reset,stop,render,handleKey};
})(window);
