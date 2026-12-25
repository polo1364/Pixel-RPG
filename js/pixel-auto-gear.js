(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    const grades=['common','uncommon','fine','rare','epic','legendary','mythic','eternal','world','primordial','set'];
    // 套裝不分品階，另給一個和十種品階都不同的顏色。
    const gradeColor=grade=>grade==='set'?'#5fe0a0':root.EquipmentRaritySystem.getGrade(grade).color;
    const defaults=()=>({enabled:false,autoSalvage:false,salvageQuality:['common'],protectSet:true,considerSet:false,stats:{autoEquipped:0,autoSalvaged:0,materialsGained:0}});
    const state=()=>gameState.autoEquipment||defaults(),clone=v=>JSON.parse(JSON.stringify(v));
    let host,notify,draft=null,pending=null,receipt=null,busy=false,fresh=true,settingsOnly=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return b;}
    function reset(onlySettings=false){settingsOnly=onlySettings;draft=null;pending=null;receipt=null;fresh=true;}
    // 連點「確認套用」時，第二下會落在重畫後的畫面；不讓它改到品階勾選。
    let executedAt=-Infinity;const strayClick=e=>{if(e.detail>1&&performance.now()-executedAt<600)e.preventDefault();};
    const qualities=()=>state().salvageQuality||['common'];
    const changed=()=>JSON.stringify([...draft].sort())!==JSON.stringify([...qualities()].sort());
    const fingerprint=()=>JSON.stringify({inventory:gameState.inventory,equipment:gameState.player.equipment,config:state(),class:gameState.player.class,level:gameState.player.level,region:gameState.region,maxInventory:gameState.maxInventory});
    function candidates(selection){const prior=gameState.autoEquipment;try{gameState.autoEquipment=state();return gameState.inventory.filter(i=>isPlayerEquipment(i)&&matchesEquipmentRarityFilters(i,selection)&&!shouldProtectEquipment(i,{preserveBest:false}));}finally{gameState.autoEquipment=prior;}}
    function focus(selector){host.querySelector(selector)?.focus({preventScroll:true});}
    function toggle(parent,key,title,description,image){const card=el('section','pa-rule'),text=el('div','pa-rule-copy');card.dataset.rule=key;card.dataset.enabled=String(!!state()[key]);text.append(el('h4','',title),el('p','',description));const b=button(state()[key]?'已開啟':'已關閉',()=>prepare(key,!state()[key]),'pa-toggle');b.dataset.setting=key;b.setAttribute('aria-label',title);b.setAttribute('aria-pressed',String(!!state()[key]));const track=el('span','pa-switch');track.setAttribute('aria-hidden','true');b.prepend(track);card.append(root.PixelUIArt.icon(image,'整'),text,b);parent.append(card);}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pa-auto-gear');if(fresh){host.scrollTop=0;fresh=false;}if(draft===null)draft=[...qualities()];
        const head=el('header','pa-heading');head.append(el('small','','行前整備'),el('h3','','自動裝備與分解'),el('span','pa-mode',settingsOnly?'隨身規則':'工坊整備'),el('p','',settingsOnly?'保存後，在取得裝備時生效。要立即整理現有行囊，請到工坊。':'在此開啟自動處理，會立即整理現有行囊；操作前會列出確認內容。'));host.append(head);
        if(receipt){showReceipt();return;}
        if(pending){confirmation();return;}
        const rules=el('div','pa-rules');
        toggle(rules,'enabled','自動裝備','取得裝備時，比較整套評分，換上更好的配置。','assets/ui-icons/auto-equip.png');
        toggle(rules,'autoSalvage','自動分解','依下方品階回收裝備，留下穿戴中與受保護的物品。','assets/ui-icons/salvage.png');host.append(rules);
        const workspace=el('div','pa-workspace'),protections=el('section','pa-protections');protections.append(el('small','pa-section-label','保留與評分'),el('h4','','裝備保護'));
        toggle(protections,'protectSet','保護套裝與生肖','這些裝備不會被自動分解。','assets/ui-icons/equipment.png');toggle(protections,'considerSet','評分考慮套裝','換裝評分加入套裝加分與件數門檻。','assets/ui-icons/attributes.png');protections.append(el('p','pa-protection-note','穿戴中的裝備一律保留。更改這兩項只保存規則，不會立即換裝或分解。'));
        const filters=el('section','pa-filters');filters.append(el('small','pa-section-label','回收範圍'),el('h4','','分解哪些品階？'),el('p','','勾選要分解的品階，再按「套用品階」。全不選就不分解。'));
        const grid=el('div','pa-grades');for(const grade of [...new Set([...grades,...draft])]){const label=el('label','pa-grade'),input=el('input');label.dataset.grade=grade;label.style.setProperty('--item-rarity',gradeColor(grade));label.onclick=strayClick;input.type='checkbox';input.value=grade;input.checked=draft.includes(grade);input.onchange=()=>{draft=input.checked?[...draft,grade]:draft.filter(g=>g!==grade);render();host.querySelectorAll('.pa-grade input').forEach(n=>{if(n.value===grade)n.focus({preventScroll:true});});};label.append(input,el('span','',grade==='set'?'所有套裝':getEquipmentRarityLabel(grade)));grid.append(label);}filters.append(grid);
        const actions=el('div','pa-actions'),apply=button('套用品階',()=>prepare('quality',[...draft]),'pj-primary');apply.disabled=!changed();actions.append(apply,el('small','',changed()?'尚未保存 · 離開會捨棄勾選':`已保存 ${qualities().length} 種條件`));filters.append(actions,el('p','pa-salvage-status',state().autoSalvage?(qualities().length?'自動分解已開啟，依已保存的品階處理。':'尚未選擇品階，目前不會自動分解。'):'自動分解目前關閉；可先選好品階。'));workspace.append(filters,protections);host.append(workspace);
        if(!settingsOnly){
        const list=candidates(draft),preview=el('section','pa-preview');preview.append(el('h4','',`符合勾選品階且未受保護 · ${list.length} 件`),el('p','','自動分解不保留「同部位最佳」；已勾選且未受保護的裝備都可能分解。若要先換上更好的裝備，先開啟自動裝備。'));
        const items=el('ul','pa-items');for(const item of list){const row=el('li');row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'裝'),el('span','',`${item.name} · +${item.enhance||0} · ${getEquipmentRarityLabel(item.rarity)}`));items.append(row);}if(!list.length)items.append(el('li','','沒有符合條件的行囊裝備。'));preview.append(items);
        const batch=button('依已存品階分解一次',()=>prepare('batch'),'pa-batch');batch.disabled=changed()||!list.length||!qualities().length;preview.append(batch,el('small','',changed()?'請先套用品階，再執行單次分解。':'此操作不開啟自動分解；分解後無法取回裝備。'));host.append(preview);
        }
        const stats=state().stats||{},ledger=el('dl','pa-ledger');for(const [label,value]of [['累計自動換裝',stats.autoEquipped||0],['累計自動／批量分解',stats.autoSalvaged||0],['累計回收強化石',stats.materialsGained||0]]){const row=el('div');row.append(el('dt','',label),el('dd','',value));ledger.append(row);}host.append(ledger,el('p','pa-note',`持有強化石 ${gameState.materials?.enhanceStone||0} · 材料碎片 ${gameState.materials?.fragment||0}。此頁回收的材料碎片與工坊手動分解取得的裝備碎片分開記錄。`));if(pending)confirmation();
    }
    function prepare(kind,value){if(settingsOnly&&kind==='batch')return;pending={kind,value,signature:fingerprint()};render();focus('.pa-confirm button');}
    function confirmation(){const a=pending,box=el('section','pa-confirm');box.setAttribute('aria-label','自動整備確認');const labels={enabled:'自動裝備',autoSalvage:'自動分解',protectSet:'套裝保護',considerSet:'套裝評分',quality:'分解品階',batch:'單次批量分解'};box.append(el('h4','',`確認${labels[a.kind]}`));if(typeof a.value==='boolean')box.append(el('strong','',a.value?'設定為：開啟':'設定為：關閉'));
        let text;if(settingsOnly)text='只保存後續自動規則，本次不換裝、不分解。';else if(a.kind==='enabled'&&a.value)text='立即依原評分換裝；若自動分解已開啟，再處理剩餘行囊。換裝可能改變實際分解清單。';else if(a.kind==='autoSalvage'&&a.value||a.kind==='quality'&&state().autoSalvage||a.kind==='batch'){const list=candidates(a.kind==='quality'?a.value:qualities());text=`立即分解 ${list.length} 件符合條件的行囊裝備。此操作無法撤回。`;const names=el('ul','pa-confirm-items');for(const item of list)names.append(el('li','',item.name));box.append(names);}else text='只保存設定，本次不會換裝或分解。';box.append(el('p','',text));if(a.kind==='quality')box.append(el('p','',a.value.length?a.value.map(g=>g==='set'?'所有套裝':getEquipmentRarityLabel(g)).join('、'):'不選任何品階'));
        host.querySelectorAll('button,input').forEach(n=>n.disabled=true);box.append(button('確認套用',()=>execute(),'pj-primary'),button('取消',()=>{pending=null;render();focus('.pa-toggle');}));host.append(box);box.scrollIntoView({block:'nearest'});
    }
    function execute(){if(busy||!pending)return;if(!root.PixelServiceAccess?.require(settingsOnly?'autoGearSettings':'autoGear'))return;const action=pending;pending=null;executedAt=performance.now();if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算期間無法變更整備。');return;}if(action.signature!==fingerprint()){render();notify('行囊、裝備或設定已改變，請重新核對。');return;}
        const before=clone(gameState),save=root.saveGame;busy=true;try{const sound=captureSound(()=>{
            gameState.autoEquipment ||= defaults();gameState.autoEquipment.stats ||= defaults().stats;for(const key of ['autoEquipped','autoSalvaged','materialsGained'])gameState.autoEquipment.stats[key] ||= 0;
            root.saveGame=()=>{};
            if(settingsOnly){if(action.kind==='quality')gameState.autoEquipment.salvageQuality=[...action.value];else if(['enabled','autoSalvage','protectSet','considerSet'].includes(action.kind))gameState.autoEquipment[action.kind]=action.value;}
            else if(action.kind==='enabled')toggleAutoEquip(action.value);else if(action.kind==='autoSalvage')toggleAutoSalvage(action.value);else if(action.kind==='protectSet')toggleProtectSet(action.value);else if(action.kind==='considerSet')toggleConsiderSet(action.value);else if(action.kind==='quality')updateSalvageQuality(action.value);else manualSalvageSelected(qualities(),{confirmed:true});
            root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，設定、裝備與回收材料已還原。請重試或匯出備份。');});root.PixelAudio?.release(sound);
            const oldStats=before.autoEquipment?.stats||{},now=state().stats;receipt={equipped:now.autoEquipped-(oldStats.autoEquipped||0),salvaged:now.autoSalvaged-(oldStats.autoSalvaged||0),stones:(gameState.materials?.enhanceStone||0)-(before.materials?.enhanceStone||0),fragments:(gameState.materials?.fragment||0)-(before.materials?.fragment||0)};if(action.kind==='quality')draft=[...qualities()];
        }catch(error){gameState=before;recalculateStats();updateUI();notify(error.message);}finally{root.saveGame=save;busy=false;render();host.scrollTop=0;focus(receipt?'.pa-receipt button':'.pa-toggle');}
    }
    function showReceipt(){const r=receipt,box=el('section','pa-receipt');box.append(root.PixelUIArt.icon('assets/ui-icons/auto-equip.png','整'),el('small','','整備回執 / 已保存'),el('h4','',settingsOnly?'自動規則已保存':'本次處理完成'));const rows=el('dl','pa-ledger');for(const [label,value]of [['換裝次數',r.equipped],['分解件數',r.salvaged],['強化石',`+${r.stones}`],['材料碎片',`+${r.fragments}`]]){const row=el('div');row.append(el('dt','',label),el('dd','',value));rows.append(row);}box.append(settingsOnly?el('p','','後續取得裝備時，會依目前規則處理。本次沒有更換或分解現有裝備。'):rows,button('返回整備設定',()=>{receipt=null;render();focus('.pa-toggle');},'pj-primary'));host.append(box);}
    function handleKey(event){const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;const group=document.activeElement?.closest('.pa-rules,.pa-protections,.pa-grades,.pa-actions,.pa-confirm,.pa-receipt');if(!group)return;const nodes=[...group.querySelectorAll('button:enabled,input:enabled')],index=nodes.indexOf(document.activeElement);if(index<0)return;event.preventDefault();nodes[(index+step+nodes.length)%nodes.length]?.focus();}
    root.PixelAutoGear={reset,render,handleKey};
})(window);
