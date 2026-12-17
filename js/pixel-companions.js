(function(root){
    'use strict';
    const pages={company:'同行整備',roster:'旅伴名冊',gear:'行裝庫'};
    const slots={weapon:'武器',armor:'護甲',accessory:'飾品'};
    let host,notify,page='company',selected=null,gearId=null,filter='owned',gearFilter='all',busy=false;
    const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=node('button',cls,text);b.type='button';b.onclick=e=>{if(e.detail<2&&!busy)action();};return b;}
    function state(){initCompanionSystem();return gameState.companions;}
    function owned(id){return state().owned.find(c=>(typeof c==='string'?c:c.id)===id);}
    function equipment(id){return state().ownedEquipment.find(e=>e.id===id);}
    function equipped(id){return Object.values(state().equipment||{}).some(slots=>slots&&typeof slots==='object'&&Object.values(slots).includes(id));}
    function reset(){page='company';selected=null;gearId=null;filter='owned';gearFilter='all';}
    function focus(selector){const element=host.querySelector(selector);element?.focus({preventScroll:true});if(element?.closest('.pt-roster-list'))element.scrollIntoView({block:'nearest',inline:'nearest'});}
    function change(next){page=next;selected=null;gearId=null;notify('');render();focus('.pt-tabs [aria-current]');}
    function image(id,gear=false){const img=node('img',gear?'pt-gear-art':'pt-portrait');img.alt='';img.decoding='async';const catalog=gear?ZODIAC_EQUIPMENT:ZODIAC_COMPANIONS;if(catalog[id])img.src=root.PixelUIArt.imageURL(`assets/${gear?'companion-equipment':'companions'}/${catalog[id].id}.webp`);return img;}
    function stats(values,multiplier=1){const dl=node('dl','pt-stat-lines');for(const [key,value]of Object.entries(values||{})){if(typeof value!=='number'||!value)continue;dl.append(node('dt','',getStatName(key)),node('dd','',`${value>0?'+':''}${Number((value*multiplier*100).toFixed(2))}%`));}return dl;}
    function render(container=host,feedback=notify){
        host=container;notify=feedback;host.replaceChildren();host.scrollTop=0;host.classList.add('pt-travel');
        const head=node('header','pt-heading'),text=node('div');text.append(node('small','','結伴行旅 / 生肖靈契'),node('h3','','同行有伴'));
        head.append(text,node('p','',`${state().owned.length} 位旅伴　·　隨從碎片 ${state().shards||0}`));host.append(head);
        const nav=node('nav','pt-tabs');nav.setAttribute('aria-label','旅伴分頁');for(const [key,label]of Object.entries(pages)){const b=button(label,()=>change(key));if(page===key)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        const body=node('section','pt-page');host.append(body);
        if(page==='company')company(body);else if(page==='roster')roster(body);else if(gearId)gearDetail(body);else gearList(body);
    }
    function progression(parent,id){
        const c=ZODIAC_COMPANIONS[id],entry=owned(id);if(!entry)return;
        const section=node('section','pt-growth'),meter=node('progress');meter.max=entry.expToNext||100;meter.value=entry.level>=c.maxLevel?meter.max:entry.exp||0;meter.setAttribute('aria-label',c.name+'經驗');
        section.append(node('strong','',`等級 ${entry.level||1} / ${c.maxLevel}`),node('span','',entry.level>=c.maxLevel?'已達成長上限':`經驗 ${entry.exp||0} / ${entry.expToNext||100}`),meter,node('small','','同行時獲得戰鬥與離線經驗。'));parent.append(section);
    }
    function skills(parent,id){
        const c=ZODIAC_COMPANIONS[id],entry=owned(id),level=entry?.level||1,list=node('section','pt-skills');list.append(node('h4','','同行本領'));
        for(const skill of c.skills||[]){const item=node('article');item.append(node('h4','',skill.name),node('p','',skill.description||''));if(entry&&level>1){const adjusted=stats(skill.effect,1+(level-1)*.01);if(adjusted.children.length)item.append(node('small','','目前等級的技能數值'),adjusted);}list.append(item);}parent.append(list);
    }
    function company(body){
        const id=state().active,c=ZODIAC_COMPANIONS[id];
        if(!c||!owned(id)){const empty=node('div','pt-empty');empty.append(node('strong','','旅途尚無同行者'),node('p','','開啟出生禮包或在野外取得隨從後，到旅伴名冊選擇同行。'),button('選擇同行旅伴',()=>change('roster'),'pj-primary'));body.append(empty);return;}
        const scene=node('div','pt-company'),portrait=node('figure','pt-companion-stage'),caption=node('figcaption');caption.append(node('small','',getCompanionRarityLabel(c.rarity)),node('h3','',c.name),node('p','',c.description));portrait.append(root.PixelFollowers.portrait(image(id),id),caption);scene.append(portrait);
        const camp=node('div','pt-camp');progression(camp,id);const loadout=node('section','pt-loadout');loadout.append(node('h4','','專屬行裝'));
        for(const [slot,label]of Object.entries(slots)){
            const itemId=state().equipment?.[id]?.[slot],item=ZODIAC_EQUIPMENT[itemId],row=node('div','pt-equipped');row.dataset.equipmentSlot=slot;
            const view=button('',()=>{page='gear';gearFilter=id;gearId=item?itemId:null;render();focus('.pt-back, .pt-gear-row');},'pt-equipped-view'),copy=node('span');copy.append(node('small','',label),node('strong','',item?.name||'尚未裝備'),node('small','',item?`等級 ${equipment(itemId)?.level||1}`:'挑選對應生肖的器物'));
            if(item)view.append(image(itemId,true));else view.append(node('span','pt-slot-mark',label.slice(0,1)));view.append(copy);row.append(view);
            if(item)row.append(button('卸下',()=>perform('unequipGear',itemId,slot),'pt-small'));loadout.append(row);
        }camp.append(loadout);
        const set=state().equipment?.[id]?getZodiacSetInfo(id):{hasSet:false,equippedCount:0},setBox=node('section','pt-set');setBox.append(node('h4','',`三件同行契 · ${set.equippedCount} / 3`),node('p','',set.hasSet?set.setBonus.description:`集齊三件 ${c.name} 專屬裝備，啟用套裝效果。`));if(set.hasSet)setBox.classList.add('is-active');camp.append(setBox);
        const actions=node('div','pt-actions');actions.append(button('更換旅伴',()=>change('roster'),'pj-primary'),button('讓旅伴休息',()=>perform('unequip',id)));camp.append(actions);scene.append(camp);body.append(scene);skills(body,id);
    }
    function roster(body){
        const filters=node('nav','pt-filters');filters.setAttribute('aria-label','旅伴篩選');for(const [key,label]of [['owned','已結契'],['all','十二生肖']]){const b=button(label,()=>{filter=key;selected=null;render();focus('.pt-filters [aria-pressed=true]');});b.setAttribute('aria-pressed',String(filter===key));filters.append(b);}body.append(filters);
        const values=Object.values(ZODIAC_COMPANIONS).filter(c=>filter==='all'||owned(c.id));
        if(!values.length){body.append(node('div','pt-empty','尚未結契。開啟出生禮包，或從野外掉落取得第一位旅伴。'));return;}
        if(!values.some(c=>c.id===selected))selected=values.find(c=>c.id===state().active)?.id||values[0].id;
        const layout=node('div','pt-roster'),list=node('div','pt-roster-list');list.setAttribute('aria-label','旅伴名冊');layout.append(list);
        for(const c of values){const entry=owned(c.id),b=button('',()=>{selected=c.id;render();focus('.pt-roster-list [aria-pressed=true]');},'pt-roster-row'),copy=node('span');b.dataset.companion=c.id;b.setAttribute('aria-pressed',String(selected===c.id));copy.append(node('strong','',c.name),node('small','',entry?`Lv.${entry.level||1} · ${state().active===c.id?'同行中':'已結契'}`:'尚未結契'));b.append(image(c.id),copy);list.append(b);}
        const detail=node('article','pt-roster-detail'),c=ZODIAC_COMPANIONS[selected],entry=owned(selected),portrait=node('div','pt-roster-portrait');portrait.append(root.PixelFollowers.portrait(image(selected),selected));detail.append(portrait,node('small','',getCompanionRarityLabel(c.rarity)),node('h3','',c.name),node('p','',c.description));progression(detail,c.id);
        const actions=node('div','pt-actions');detail.append(actions);
        if(entry){const active=state().active===c.id;actions.append(button(active?'同行中':'邀請同行',()=>perform('equip',c.id),'pj-primary'));actions.firstChild.disabled=active;
            const salvage=button('解除靈契 · 50 碎片',()=>confirm(detail,`分解「${c.name}」將失去這位旅伴及其成長進度，取得 50 隨從碎片。持有器物保留。`,()=>perform('salvage',c.id,null,false)));salvage.disabled=active||state().owned.length<=1;actions.append(salvage);if(active||state().owned.length<=1)actions.append(node('small','',active?'同行者需先休息，才能解除靈契。':'至少保留一位旅伴。'));
        }else detail.append(node('p','pt-acquisition','可由出生禮包與野外掉落結契；靈石招募尚未開放。'));
        skills(detail,c.id);layout.append(detail);body.append(layout);
    }
    function gearList(body){
        const filters=node('nav','pt-filters');filters.setAttribute('aria-label','行裝篩選');
        for(const [id,label]of [['all','全部行裝'],...Object.values(ZODIAC_COMPANIONS).filter(c=>owned(c.id)||state().ownedEquipment.some(e=>ZODIAC_EQUIPMENT[e.id]?.zodiac===c.id)).map(c=>[c.id,c.name])]){const b=button(label,()=>{gearFilter=id;render();focus('.pt-filters [aria-pressed=true]');});b.setAttribute('aria-pressed',String(gearFilter===id));filters.append(b);}body.append(filters);
        const items=state().ownedEquipment.filter(e=>ZODIAC_EQUIPMENT[e.id]&&(gearFilter==='all'||ZODIAC_EQUIPMENT[e.id].zodiac===gearFilter));
        if(!items.length){body.append(node('div','pt-empty','尚無對應行裝。取得生肖專屬裝備後，可在此裝配、升級或分解。'));return;}
        const list=node('div','pt-gear-list');body.append(list);
        for(const entry of items){const item=ZODIAC_EQUIPMENT[entry.id],b=button('',()=>{gearId=entry.id;render();focus('.pt-back');},'pt-gear-row'),copy=node('span');b.dataset.gear=entry.id;copy.append(node('small','',`${ZODIAC_COMPANIONS[item.zodiac]?.name} · ${slots[getEquipmentSlot(item.id)]}`),node('strong','',item.name),node('small','',`Lv.${entry.level||1} · ${equipped(entry.id)?'已裝配':'可整備'}`));b.append(image(entry.id,true),copy);list.append(b);}
    }
    function salvageAmount(item,level){const base={common:5,rare:15,epic:30,legendary:50}[item.rarity]||5;return base+Math.floor(base*(level-1)*.1);}
    function gearDetail(body){
        const entry=equipment(gearId),item=ZODIAC_EQUIPMENT[gearId];if(!entry||!item){gearId=null;gearList(body);return;}
        body.append(button('‹ 返回行裝庫',()=>{gearId=null;render();focus('.pt-gear-row');},'pt-back'));
        const article=node('article','pt-gear-detail'),art=node('div','pt-gear-display'),copy=node('div','pt-gear-copy');art.append(image(item.id,true));article.append(art,copy);body.append(article);
        const companion=ZODIAC_COMPANIONS[item.zodiac],level=entry.level||1,isEquipped=equipped(item.id),cost=level*10+20;
        copy.append(node('small','',`${companion?.name} 專屬 · ${slots[getEquipmentSlot(item.id)]}`),node('h3','',item.name),node('p','',item.description||''),node('strong','',`等級 ${level} / 10`),stats(item.effects,1+(level-1)*.1));if(item.special)copy.append(node('h4','','特殊效果'),node('p','',item.special));
        const actions=node('div','pt-actions');copy.append(actions);
        const storedSlot=Object.entries(state().equipment?.[item.zodiac]||{}).find(([,id])=>id===item.id)?.[0];
        const equip=button(isEquipped?'卸下行裝':'裝配行裝',()=>perform(isEquipped?'unequipGear':'equipGear',item.id,storedSlot||getEquipmentSlot(item.id)),'pj-primary');equip.disabled=!isEquipped&&(!owned(item.zodiac)||state().active!==item.zodiac);actions.append(equip);if(equip.disabled)actions.append(node('small','',`先邀請 ${companion?.name} 同行，才能裝配。`));
        const upgrade=button(level>=10?'已達 10 級':`升級 · ${cost} 隨從碎片`,()=>confirm(copy,`「${item.name}」升至 ${level+1} 級，消耗 ${cost} 隨從碎片。`,()=>perform('upgrade',item.id,null,false)));upgrade.disabled=level>=10||(state().shards||0)<cost;actions.append(upgrade,node('small','',`持有 ${state().shards||0} 隨從碎片`));
        const salvage=button(`分解 · ${salvageAmount(item,level)} 隨從碎片`,()=>confirm(copy,`永久分解「${item.name}」等級 ${level}，取得 ${salvageAmount(item,level)} 隨從碎片。`,()=>perform('salvageGear',item.id,null,false)));salvage.disabled=isEquipped;actions.append(salvage);if(isEquipped)actions.append(node('small','','已裝配的行裝必須先卸下才能分解。'));
    }
    function confirm(parent,text,action){
        host.querySelector('.pt-confirm')?.remove();const box=node('section','pt-confirm');box.setAttribute('aria-label','旅伴操作確認');box.append(node('p','',text));
        const yes=button('確認執行',()=>{yes.disabled=true;const result=action();box.replaceChildren(node('p','',result.message),button(result.ok?'完成':'返回重試',()=>{render();focus('.pt-back, .pt-tabs [aria-current]');}));host.querySelectorAll('button').forEach(b=>{if(!box.contains(b))b.disabled=true;});focus('.pt-confirm button');},'pj-primary');box.append(yes,button('取消',()=>{box.remove();focus('.pt-back, .pt-roster-list [aria-pressed=true]');}));parent.append(box);yes.focus();
    }
    function command(kind,id,slot){
        const s=state(),entry=owned(id),item=equipment(id),definition=ZODIAC_EQUIPMENT[id];
        switch(kind){
            case 'equip':if(!entry||!ZODIAC_COMPANIONS[id])throw Error('尚未取得這位旅伴。');equipCompanion(id);return '旅伴已同行，配置已保存。';
            case 'unequip':if(!s.active)throw Error('目前沒有同行旅伴。');unequipCompanion();return '旅伴正在休息，行裝配置已保留。';
            case 'equipGear':if(!item||!owned(definition?.zodiac)||s.active!==definition.zodiac)throw Error('請先邀請對應旅伴同行。');equipZodiacEquipment(id);return '行裝已裝配，效果已更新。';
            case 'unequipGear':if(!item||!definition||s.equipment?.[definition.zodiac]?.[slot]!==id)throw Error('這件行裝目前未裝配。');unequipZodiacEquipment(definition.zodiac,slot);return '行裝已卸下。';
            case 'upgrade':if(!item||!definition||item.level>=10||(s.shards||0)<item.level*10+20)throw Error('碎片不足或行裝已達上限。');upgradeEquipment(id);return '行裝升級完成，效果已更新。';
            case 'salvage':if(!decomposeZodiac(id,{confirmed:true}))throw Error('無法解除靈契，請確認同行狀態及保留人數。');return '靈契已解除，碎片已保存。';
            case 'salvageGear':if(!decomposeZodiacEquipment(id,{confirmed:true}))throw Error('無法分解，請先卸下行裝。');return '行裝已分解，碎片已保存。';
            default:throw Error('未知旅伴操作。');
        }
    }
    // Reuse synchronous original commands; commit once and restore all affected state on failure.
    function perform(kind,id,slot=null,redraw=true){
        if(busy||root.PixelBattle?.active||isBattleInProgress)return {ok:false,message:'戰鬥或結算中無法變更旅伴。'};
        const before=JSON.parse(JSON.stringify(gameState)),save=root.saveGame;let ok=false,message='';busy=true;
        try{root.saveGame=()=>{};message=command(kind,id,slot);recalculateStats();updateUI();root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，已還原旅伴、行裝與碎片。請重試或匯出備份。');ok=true;}
        catch(error){gameState=before;recalculateStats();updateUI();message=error.message;}
        finally{root.saveGame=save;busy=false;}
        if(redraw){render();focus('.pt-back, .pt-roster-list [aria-pressed=true], .pt-tabs [aria-current]');}notify(message);return {ok,message};
    }
    function handleKey(event){
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;
        const group=document.activeElement?.closest('.pt-tabs,.pt-filters,.pt-roster-list,.pt-gear-list,.pt-actions,.pt-loadout,.pt-confirm');if(!group)return;
        const items=[...group.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length),index=items.indexOf(document.activeElement);if(index<0)return;
        event.preventDefault();items[(index+step+items.length)%items.length]?.focus();
    }
    root.PixelCompanions={reset,render,handleKey};
})(window);
