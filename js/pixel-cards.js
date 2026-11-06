(function(root){
    'use strict';
    const schools=['sword','guard','alchemy','beast','element','karma'];
    const pages={deck:'出戰卡組',collection:'卡牌收藏',fusion:'融合爐',shards:'碎片匣',catalog:'卡牌圖錄'};
    let host,notify,page='deck',school='all',selected=null,target=null,materials=[],group=null,busy=false;
    const api=()=>root.CultivationCardSystem;
    const state=()=>ensureCultivationCardState();
    const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=node('button',cls,text);b.type='button';b.onclick=e=>{if(e.detail<2&&!busy)action();};return b;}
    function cardFor(id){return state().collection.find(c=>isSameCardUuid(c.uuid,id));}
    function template(card){return getCultivationCardTemplate(card.id);}
    function slotOf(card){return state().equipped.findIndex(id=>isSameCardUuid(id,card.uuid));}
    function reset(){page='deck';school='all';selected=null;target=null;materials=[];group=null;}
    function focus(selector){host.querySelector(selector)?.focus({preventScroll:true});}
    function change(next){page=next;selected=null;target=null;materials=[];group=null;render();focus('.pc-tabs [aria-current]');}
    function art(card){const img=node('img','pc-art');const t=template(card);img.alt='';img.loading='lazy';if(t)img.src=root.PixelUIArt.imageURL(`assets/cards/${t.id}.webp`);return img;}
    function tile(card,action){
        const t=template(card),b=button('',action,'pc-card');b.dataset.card=String(card.uuid??card.id);
        b.style.setProperty('--grade',api().getCardRarityColor(card.rarity||'Common'));
        b.append(art(card),node('small','pc-card-meta',`${getCultivationCardSchoolLabel(t?.school)} · ${root.ItemCardUI.cultivationBehaviorLabel(t?.behavior)}`),node('strong','',t?.name||card.name||card.id));
        b.append(node('span','pc-card-grade',card.uuid===undefined?'查看術式':`${getCardRarityLabel(card.rarity)} · ${card.level} 級${slotOf(card)>=0?' · 出戰中':''}`));return b;
    }
    function filters(parent){
        const nav=node('nav','pc-filters');nav.setAttribute('aria-label','卡牌流派');
        for(const id of ['all',...schools]){const b=button(id==='all'?'全部':getCultivationCardSchoolLabel(id),()=>{school=id;render();focus(`.pc-filters [data-school="${id}"]`);});b.dataset.school=id;b.setAttribute('aria-pressed',String(id===school));nav.append(b);}parent.append(nav);
    }
    function render(container=host,feedback=notify){
        host=container;notify=feedback;host.replaceChildren();host.classList.add('pc-book');
        const heading=node('header','pc-heading'),copy=node('div');copy.append(node('small','','隨身珍藏 / 修仙卡術'),node('h3','','萬象卡牌冊'));
        heading.append(copy,node('p','',`${state().collection.length} 張收藏　·　${state().equipped.filter(x=>x!==null).length} / 8 出戰`));host.append(heading);
        const nav=node('nav','pc-tabs');nav.setAttribute('aria-label','卡牌冊分頁');
        for(const [id,label]of Object.entries(pages)){const b=button(label,()=>change(id));if(page===id)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        const body=node('section','pc-page');host.append(body);
        if(selected!==null){details(body);return;}
        if(page==='deck')deck(body);else if(page==='collection'||page==='catalog')collection(body);else if(page==='fusion')fusion(body);else shards(body);
    }
    function deck(body){
        body.append(node('p','pc-help','同名卡限出戰一張；主動卡依卡槽順序輪替。'));
        const grid=node('div','pc-deck');grid.setAttribute('aria-label','八格出戰卡組');body.append(grid);
        state().equipped.forEach((id,index)=>{
            const card=getCultivationCardInstance(id),slot=node('div','pc-slot');
            slot.append(node('span','pc-slot-number',String(index+1).padStart(2,'0')));
            const b=card?tile(card,()=>{selected=card.uuid;render();focus('.pc-back');}):button('＋ 挑選卡牌',()=>{target=index;page='collection';school='all';render();focus('.pc-card, .pc-back');},'pc-empty-slot');
            b.dataset.slot=String(index);slot.append(b);grid.append(slot);
        });
        const resonances=node('section','pc-resonances');resonances.append(node('h4','','流派共鳴'));
        for(const row of api().getSchoolResonances(state().equipped,state().collection)){
            const item=node('details',row.tiers.length?'is-active':''),summary=node('summary','',`${getCultivationCardSchoolLabel(row.school)}　${row.count} 張${row.tiers.length?' · 共鳴已啟用':''}`);item.append(summary);
            for(const tier of [2,4,6])item.append(node('p',row.tiers.includes(tier)?'pc-enabled':'',`${row.tiers.includes(tier)?'已啟用':'未啟用'} · ${tier} 張：${CULTIVATION_RESONANCE_TEXT[row.school][tier]}`));resonances.append(item);
        }body.append(resonances);
    }
    function collection(body){
        if(target!==null)body.append(button('‹ 取消挑選，返回卡組',()=>change('deck'),'pc-back'),node('h4','',`選擇第 ${target+1} 格出戰卡`));
        filters(body);
        const cards=page==='catalog'?api().getAllCardTemplates():state().collection;
        const shown=cards.filter(c=>school==='all'||template(c)?.school===school),grid=node('div','pc-album');body.append(grid);
        if(!shown.length)body.append(node('p','pc-empty','這一頁還沒有卡牌。可開啟出生禮包，或在野外戰鬥與離線修行中取得。'));
        for(const card of shown){const b=tile(card,()=>{selected=card.uuid??card.id;render();focus('.pc-back');});if(target!==null&&!isCultivationCardEligibleForSlot(card,target)){b.disabled=true;b.append(node('span','','已出戰或同名已出戰'));}grid.append(b);}
    }
    function details(body){
        const catalog=page==='catalog',card=catalog?api().getAllCardTemplates().find(t=>t.id===selected):cardFor(selected);
        if(!card){selected=null;render();notify('找不到這張卡牌，已更新收藏。');return;}
        const t=template(card);body.append(button('‹ 返回'+(page==='deck'?'卡組':'清單'),()=>{const id=selected;selected=null;render();[...host.querySelectorAll('[data-card]')].find(b=>b.dataset.card===String(id))?.focus();},'pc-back'));
        const sheet=node('article','pc-detail'),visual=node('div','pc-detail-visual'),copy=node('div','pc-detail-copy');visual.append(art(card));sheet.append(visual,copy);body.append(sheet);
        copy.append(node('small','',`${getCultivationCardSchoolLabel(t?.school)} / ${root.ItemCardUI.cultivationBehaviorLabel(t?.behavior)}`),node('h3','',t?.name||card.name),node('p','',root.ItemCardUI.cultivationTimingText(t)),node('h4','',catalog?'基礎術式':'品階加成後術式'),node('p','pc-effect',root.ItemCardUI.cultivationEffectText(card,t)));
        if(catalog){copy.append(node('p','',`目前持有 ${state().collection.filter(c=>c.id===card.id).length} 張`));return;}
        copy.append(node('p','',`${getCardRarityLabel(card.rarity)} · 等級 ${card.level} / 10`),node('h4','','卡牌詞綴'));
        const affixes=node('ul');for(const affix of card.affixes||[])affixes.append(node('li','',`${affix.name}：${affix.description||affix.desc||''}`));copy.append(affixes);if(!affixes.children.length)copy.append(node('p','','無附加詞綴'));
        const actions=node('div','pc-actions');copy.append(actions);
        const equipped=slotOf(card);
        if(equipped>=0)actions.append(button(`卸下第 ${equipped+1} 格`,()=>transact(()=>unequipCard(equipped+1),'已卸下卡牌。')));
        else if(target!==null){const equip=button(`裝備到第 ${target+1} 格`,()=>transact(()=>equipCard(card.uuid,target+1),'卡牌已出戰。'),'pj-primary');equip.disabled=!isCultivationCardEligibleForSlot(card,target);actions.append(equip);}
        else actions.append(button('選擇出戰卡槽',()=>{
            actions.querySelector('.pc-slot-picker')?.remove();const picker=node('div','pc-slot-picker');
            state().equipped.forEach((id,index)=>{const current=getCultivationCardInstance(id),b=button(`${index+1} · ${current?.name||'空位'}`,()=>confirm(copy,`將「${card.name}」放入第 ${index+1} 格${current?`，換下「${current.name}」`:''}？`,()=>equipCard(card.uuid,index+1),'卡組已保存。'));b.disabled=!isCultivationCardEligibleForSlot(card,index);picker.append(b);});actions.append(picker);picker.querySelector('button:enabled')?.focus();
        },'pj-primary'));
        const cost=getUpgradeShardCost(card.level,card.rarity),owned=state().shards[card.rarity]||0;
        const upgrade=button(card.level>=10?'已達 10 級':`升級 · ${cost} ${getCardRarityLabel(card.rarity)}碎片`,()=>confirm(copy,`「${card.name}」升至 ${card.level+1} 級，消耗 ${cost} 個${getCardRarityLabel(card.rarity)}碎片。`,()=>upgradeCard(card.uuid),'卡牌升級成功。'));
        upgrade.disabled=card.level>=10||owned<cost;actions.append(upgrade,node('small','',`持有 ${owned} 個${getCardRarityLabel(card.rarity)}碎片`));
        const salvage=button(`分解 · 取得 ${getShardAmount(card.rarity)} 碎片`,()=>confirm(copy,`永久分解「${card.name}」${card.level} 級，取得 ${getShardAmount(card.rarity)} 個${getCardRarityLabel(card.rarity)}碎片。`,()=>salvageCard(card.uuid),'卡牌已分解。'));
        salvage.disabled=equipped>=0;actions.append(salvage);if(equipped>=0)actions.append(node('small','','出戰卡須先卸下才能分解。'));
    }
    function shards(body){
        body.append(node('p','pc-help','升級消耗同品階碎片；重複掉落與分解可取得碎片。'));
        const grid=node('dl','pc-shards');for(const grade of api().cardGrades){const row=node('div');row.style.setProperty('--grade',grade.color);const label=node('dt','',grade.label);label.prepend(root.PixelUIArt.icon(root.PixelUIArt.resourcePath('cardShard'),'碎','pu-shard'));row.append(label,node('dd','',String(state().shards[grade.id]||0)));grid.append(row);}body.append(grid);
    }
    function fusion(body){
        body.append(node('p','pc-help','三張同流派、同品階的 10 級卡，融合為下一品階的 1 級卡。第一張材料決定成品卡名，詞綴依融合結果隨機生成或繼承。'));
        const groups=getFusibleCardGroups();
        if(!groups.length){body.append(node('p','pc-empty','尚無可融合組合。先收集並培養三張同流派、同品階的卡牌至 10 級。'));return;}
        const choices=node('div','pc-filters');body.append(choices);
        for(const g of groups){const key=g.series+':'+g.rarity,b=button(`${getCultivationCardSchoolLabel(g.series)} · ${getCardRarityLabel(g.rarity)} (${g.cards.length})`,()=>{group=key;materials=g.cards.slice(0,3).map(c=>c.uuid);render();focus('.pc-fusion-start');});b.setAttribute('aria-pressed',String(group===key));choices.append(b);}
        const g=groups.find(g=>g.series+':'+g.rarity===group);if(!g)return;
        materials=materials.filter(id=>g.cards.some(c=>isSameCardUuid(c.uuid,id)));
        const cost=getFusionCost(g.rarity),first=cardFor(materials[0]),forge=node('section','pc-forge');body.append(forge);
        forge.append(node('small','','三卡煉一'),node('h3','',first?`${first.name} → ${getCardRarityLabel(getNextRarity(g.rarity))}`:'請選擇材料'),node('p','',`已選 ${materials.length} / 3　·　費用 ${cost} 靈石　·　持有 ${gameState.player.gold}`));
        const selectedNames=materials.map(id=>cardFor(id)).filter(Boolean).map((c,i)=>`${i+1}. ${c.name}${slotOf(c)>=0?'（出戰中，融合後卸下）':''}`);forge.append(node('p','',selectedNames.join(' → ')));
        const start=button('確認融合材料',()=>confirm(forge,`消耗 ${selectedNames.join('、')} 與 ${cost} 靈石，取得 1 級「${first.name}」${getCardRarityLabel(getNextRarity(g.rarity))}。材料將消失。`,()=>fuseCards(materials.slice()),'融合完成，成品已放入卡牌收藏。'),'pj-primary pc-fusion-start');start.disabled=materials.length!==3||gameState.player.gold<cost;forge.append(start);
        const grid=node('div','pc-album');body.append(grid);
        for(const card of g.cards){const b=tile(card,()=>{const i=materials.indexOf(card.uuid);if(i>=0)materials.splice(i,1);else if(materials.length<3)materials.push(card.uuid);else{notify('已選三張，請先取消一張材料。');return;}render();[...host.querySelectorAll('[data-card]')].find(b=>b.dataset.card===String(card.uuid))?.focus();});b.setAttribute('aria-pressed',String(materials.includes(card.uuid)));grid.append(b);}
    }
    function confirm(parent,text,action,success){
        host.querySelector('.pc-confirm')?.remove();const box=node('section','pc-confirm');box.setAttribute('aria-label','卡牌操作確認');box.append(node('p','',text));
        const yes=button('確認執行',()=>{yes.disabled=true;cancel.disabled=true;const result=transact(action,success,false);box.replaceChildren(node('p','',result.message),button(result.ok?'完成':'返回重試',()=>{render();focus('.pc-back, .pc-tabs [aria-current]');}));host.querySelectorAll('button').forEach(b=>{if(!box.contains(b))b.disabled=true;});focus('.pc-confirm button');},'pj-primary');
        const cancel=button('取消',()=>{box.remove();focus('.pc-back, .pc-fusion-start');});box.append(yes,cancel);parent.append(box);yes.focus();
    }
    // The existing card commands are synchronous and call saveGame themselves.
    // Defer those writes within this call only, then save once or restore the snapshot.
    function transact(action,success,redraw=true){
        if(busy||root.PixelBattle?.active||isBattleInProgress)return {ok:false,message:'戰鬥或操作中，無法變更卡牌。'};
        busy=true;const before=JSON.parse(JSON.stringify(gameState)),save=root.saveGame;let ok=false,message='';
        try{
            root.saveGame=()=>{};
            if(action()!==true)throw new Error('操作未完成，請確認卡牌、材料與出戰限制。');
            root.saveGame=save;
            if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw new Error('存檔失敗，已還原卡牌與消耗。請重試或匯出備份。');
            ok=true;message=success;
        }catch(error){gameState=before;recalculateStats();updateUI();message=error.message;}
        finally{root.saveGame=save;busy=false;}
        if(ok){target=null;if(selected!==null&&!cardFor(selected))selected=null;}
        if(redraw){render();focus('.pc-back, .pc-tabs [aria-current]');}notify(message);return {ok,message};
    }
    function handleKey(event){
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;
        const group=document.activeElement?.closest('.pc-album,.pc-deck,.pc-tabs,.pc-filters,.pc-slot-picker,.pc-actions,.pc-confirm');if(!group)return;
        const items=[...group.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length),index=items.indexOf(document.activeElement);if(index<0)return;
        let distance=step;if(['ArrowUp','ArrowDown'].includes(event.key)&&['pc-album','pc-deck','pc-slot-picker'].some(c=>group.classList.contains(c)))distance*=getComputedStyle(group).gridTemplateColumns.split(' ').length;
        event.preventDefault();items[(index+distance%items.length+items.length)%items.length]?.focus();
    }
    root.PixelCards={reset,render,handleKey};
})(window);
