(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    const modes={enhance:'淬鍊強化',reforge:'重鑄詞條',salvage:'拆解回收'};
    let host,notify,mode='enhance',selected=null,lock='',pending=null,receipt=null,busy=false,fresh=true;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined){if(['p','span','div'].includes(tag)&&(!cls||['pf-level','pf-recycle','pf-rate'].includes(cls)))root.PixelReadability.statsInto(n,text);else n.textContent=text;}return n;};
    const clone=value=>JSON.parse(JSON.stringify(value));
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return b;}
    function entries(){const rows=[],seen=new Set();for(const [slot,item]of Object.entries(gameState.player.equipment||{})){if(isPlayerEquipment(item)&&!seen.has(item)){rows.push({key:'slot:'+slot,item,place:'穿戴中 · '+getEquipmentSlotLabel(item.type,item),equipped:true});seen.add(item);}}for(const [i,item]of gameState.inventory.entries()){if(isPlayerEquipment(item)&&!seen.has(item)){rows.push({key:'bag:'+i,item,place:'行囊',equipped:false});seen.add(item);}}return rows;}
    function current(){return entries().find(e=>e.key===selected);}
    function reset(){mode='enhance';selected=null;lock='';pending=null;receipt=null;fresh=true;}
    function quote(entry,kind=mode,position=lock){
        if(!entry)return {reason:'請先選擇裝備。',costs:[]};const item=entry.item,level=Number(item.enhance||0),costs=[];let reason='',rate=null;
        if(entries().filter(e=>String(e.item.id)===String(item.id)).length!==1)reason='此裝備編號重複，請先匯出備份確認資料。';
        if(kind==='enhance'){
            if(!Number.isInteger(level)||level<0||level>15)reason='強化等級資料異常。';else if(level>=15)reason='已達強化上限 +15。';
            else {rate=ENHANCE_SUCCESS_RATE[level];costs.push({key:'gold',label:'靈石',need:ENHANCE_COST[level],have:gameState.player.gold},{key:'enhanceStone',label:'強化石',need:level>=11?3:level>=6?2:1,have:gameState.materials?.enhanceStone||0});}
        }else if(kind==='reforge'){
            if(!RARITIES.some(r=>(r.id||r.name)===item.rarity))reason='此品質不支援重鑄。';
            const c=getReforgeCosts(item.rarity);costs.push({key:'gold',label:'靈石',need:c.gold,have:gameState.player.gold},{key:'shards',label:'裝備碎片',need:c.shards,have:gameState.player.shards},{key:'reforgeStone',label:'重鑄石',need:c.stones,have:gameState.materials?.reforgeStone||0});
            if(position){if(!root.GeneralShopItems.getLockableAffixes(item).some(a=>a.position===position))reason='指定的詞條無法鎖定。';costs.push({key:'affix_lock_talisman',label:'詞條鎖靈符',need:1,have:getConsumableQuantity('affix_lock_talisman')});}
        }else if(entry.equipped)reason='穿戴中的裝備不能分解，請先卸下。';
        const missing=costs.filter(c=>!Number.isFinite(c.have)||c.have<c.need);if(!reason&&missing.length)reason=missing.map(c=>c.label+'不足').join('、');
        return {reason,costs,rate,level,shards:kind==='salvage'?getSalvageShardAmount(item):0};
    }
    function art(item,cls=''){return root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'裝',cls);}
    function resource(key,label){return root.PixelUIArt.icon(key==='affix_lock_talisman'?root.PixelUIArt.itemPath({subtype:key}):root.PixelUIArt.resourcePath(key),label);}
    function focus(selector){host.querySelector(selector)?.focus({preventScroll:true});}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pf-workshop');host.dataset.mode=mode;if(fresh){host.scrollTop=0;fresh=false;}
        const head=el('header','pf-heading'),copy=el('div');copy.append(el('small','','青禾爐火 / 裝備工坊'),el('h3','','百鍊成器'));head.append(root.PixelUIArt.atlas('daily-quest',mode==='enhance'?7:8,'鍛'),copy,el('p','',`靈石 ${gameState.player.gold}\n裝備碎片 ${gameState.player.shards}`));host.append(head);
        const nav=el('nav','pf-tabs');for(const [key,label]of Object.entries(modes)){const b=button(label,()=>{mode=key;pending=null;receipt=null;lock='';render();focus('.pf-tabs [aria-current]');});if(mode===key)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        if(receipt){showReceipt();return;}
        const rows=entries(),list=el('nav','pf-rack');list.setAttribute('aria-label','選擇工坊裝備');if(!rows.some(e=>e.key===selected))selected=null;
        for(const entry of rows){const b=button('',()=>{selected=entry.key;lock='';pending=null;render();focus('.pf-station h4');host.querySelector('.pf-station')?.scrollIntoView({block:'nearest'});},'pf-item'),copy=el('span');b.dataset.key=entry.key;b.setAttribute('aria-pressed',String(selected===entry.key));copy.append(el('strong','',entry.item.name),el('small','',`${entry.place} · +${entry.item.enhance||0}`));b.append(art(entry.item),copy);list.append(b);}
        const layout=el('div','pf-layout'),station=el('section','pf-station');layout.append(list,station);host.append(layout);
        if(!rows.length)list.append(el('p','','行囊及穿戴欄尚無裝備。'));
        const entry=current();if(!entry){station.append(el('h4','','選一件裝備開始'),el('p','',mode==='salvage'?'分解會永久移除裝備，回收裝備碎片。':'可選擇穿戴中或行囊內的裝備。材料不足時會顯示缺少項目。'));return;}
        const item=entry.item,q=quote(entry),title=el('h4','',item.name);title.tabIndex=-1;const grade=el('p');grade.append(root.PixelReadability.rarity(getEquipmentRarityLabel(item.rarity),root.EquipmentRaritySystem.getGrade(item.rarity).id),document.createTextNode(` · 強化 +${q.level}`));station.append(art(item,'pf-main-art'),el('small','',entry.place),title,grade);
        if(mode==='enhance'){
            station.append(el('div','pf-level',`+${q.level} → ${q.level>=15?'極限':`+${q.level+1}`}`),el('p','pf-rate',q.rate===null?q.reason:`成功率 ${q.rate}%`));
            statTable(station,item,q.level<15?{...item,enhance:q.level+1}:null);
            station.append(el('p','pf-rule',q.level>=11?`失敗會降 1 級；持有煉器護符時自動消耗 1 張保級（目前 ${getConsumableQuantity('forge_guard_charm')} 張）。成功或失敗皆扣靈石與強化石。`:'失敗不降級；成功或失敗皆扣靈石與強化石。'));
            if(q.level>=11)station.append(art({subtype:'forge_guard_charm'},'pf-charm'));
        }else if(mode==='reforge'){
            station.append(el('p','pf-rule','依目前等級與區域重新隨機屬性，可能變強或變弱；強化等級保留。'));
            statTable(station,item,null);const locks=el('fieldset','pf-locks');locks.append(el('legend','','保留一條詞條'));
            for(const a of [{position:'',label:'不鎖詞條'},...root.GeneralShopItems.getLockableAffixes(item)]){const b=button(a.position?`${a.position==='prefix'?'前綴':'後綴'} · ${a.label}`:a.label,()=>{lock=a.position;render();focus('.pf-locks [aria-pressed=true]');});b.setAttribute('aria-pressed',String(lock===a.position));if(a.position&&getConsumableQuantity('affix_lock_talisman')<1)b.disabled=true;locks.append(b);if(a.value?.description)locks.append(el('small','',a.value.description));}station.append(locks,el('small','','鎖定需 1 張詞條鎖靈符；元素詞條不可鎖定。'));
        }else {station.append(el('div','pf-recycle',`回收 ${q.shards} 裝備碎片`),resource('shards','碎'),el('p','pf-rule','裝備會永久移除，包含強化與詞條；不返還原強化材料。套裝與稀有裝備也可手動分解，請仔細核對。'));statTable(station,item,null);}
        const costs=el('ul','pf-costs');for(const c of q.costs){const li=el('li',c.have<c.need?'is-missing':'');li.append(resource(c.key,c.label),el('span','',`${c.label} ${c.need} ／ 持有 ${c.have}`));costs.append(li);}station.append(costs);
        if(q.reason)station.append(el('p','pf-warning',q.reason));const start=button('核對'+modes[mode],()=>prepare(),'pj-primary');start.disabled=!!q.reason;station.append(start);if(pending)confirmation(station);
    }
    function statTable(parent,before,after,label='成功後'){const table=el('table','pf-stats'),head=el('tr');head.append(el('th','','屬性'),el('th','','目前'));if(after)head.append(el('th','',label));const thead=el('thead');thead.append(head);table.append(thead);const body=el('tbody'),a=getEnhancedStats(before),b=after?getEnhancedStats(after):null;for(const key of ['atk','def','hp','speed','crit','critDmg','dmgRed','lifeSteal','armorPen','bossDmg','hpRegen','expBonus','luck','goldBonus','comboRate']){if(!a[key]&&!b?.[key])continue;const row=el('tr'),format=v=>Number(Number(v||0).toFixed(2)),name=({speed:'速度',comboRate:'連擊率'}[key]||getStatName(key)),tone='px-'+root.PixelReadability.category(name);row.append(el('th',tone,name),el('td',tone,format(a[key])));if(b)row.append(el('td',b[key]>a[key]?'px-gain':b[key]<a[key]?'px-loss':tone,format(b[key])));body.append(row);}table.append(body);parent.append(table);const detail=el('details','pf-effects');detail.append(el('summary','','完整裝備效果'));for(const [label,item]of [['目前',before],['操作後',after]]){if(!item)continue;const parsed=new DOMParser().parseFromString(formatItemStats(item,null),'text/html');parsed.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));detail.append(el('h5','',label),root.PixelReadability.stats(parsed.body.textContent));}parent.append(detail);}
    function fingerprint(entry){return JSON.stringify({key:entry.key,item:entry.item,level:gameState.player.level,region:gameState.region,class:gameState.player.class});}
    function prepare(){const entry=current();if(!entry||quote(entry).reason)return;pending={key:entry.key,kind:mode,lock,signature:fingerprint(entry)};render();focus('.pf-confirm button');}
    function confirmation(parent){const box=el('section','pf-confirm');box.setAttribute('aria-label','工坊操作確認');box.append(el('h4','','確認下單'),el('p','',`對「${current().item.name}」執行${modes[mode]}。${mode==='salvage'?'分解後無法取回。':'上列材料將依本次結果消耗。'}`));host.querySelectorAll('button').forEach(b=>b.disabled=true);box.append(button('確認操作',()=>execute(),'pj-primary'),button('取消',()=>{pending=null;render();focus('.pf-station>.pj-primary');}));parent.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){
        if(busy||!pending)return;const action=pending;pending=null;
        if(root.PixelBattle?.active||isBattleInProgress){notify('戰鬥或結算中無法操作工坊。');render();return;}
        const entry=current();if(!entry||entry.key!==action.key||fingerprint(entry)!==action.signature){render();notify('裝備或角色狀態已變更，請重新核對。');return;}
        const q=quote(entry,action.kind,action.lock);if(q.reason){render();notify(q.reason);return;}
        const snapshot=clone(gameState),before=clone(entry.item),save=root.saveGame,guardBefore=getConsumableQuantity('forge_guard_charm');busy=true;
        try{
            root.saveGame=()=>{};let success;const sound=captureSound(()=>{
            if(action.kind==='enhance')success=enhanceEquipment(entry.item.id);
            else if(action.kind==='reforge'){success=reforgeEquipment(entry.item.id,action.lock||null);if(!success)throw Error('重鑄未完成，已還原材料。');}
            else {success=salvageItem(entry.item.id,{keepBag:true});if(!success)throw Error('分解未完成，已還原裝備。');}
            root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，裝備與材料已還原，請重試或匯出備份。');
            });root.PixelAudio?.release(sound,action.kind==='salvage'?'item':success?'craft_success':'craft_fail');
            receipt={kind:action.kind,before,after:action.kind==='salvage'?null:clone(entry.item),title:action.kind==='enhance'?(success?'強化成功':entry.item.enhance<before.enhance?'強化失敗 · 降一級':'強化失敗 · 等級保留'):action.kind==='reforge'?'重鑄完成':'回收完成',q,guardUsed:guardBefore-getConsumableQuantity('forge_guard_charm')};
            selected=entries().find(e=>e.item===entry.item)?.key||null;
        }catch(error){gameState=snapshot;recalculateStats();updateUI();notify(error.message);}
        finally{root.saveGame=save;busy=false;render();if(receipt)host.scrollTop=0;focus(receipt?'.pf-receipt button':'.pf-station>.pj-primary');}
    }
    function showReceipt(){const r=receipt,box=el('section','pf-receipt');box.append(art(r.after||r.before,'pf-main-art'),el('small','','工坊回執 / 已保存'),el('h4','',r.title),el('p','',r.before.name));if(r.after){if(r.kind==='enhance')box.append(el('p','pf-level',`+${r.before.enhance||0} → +${r.after.enhance||0}`));statTable(box,r.before,r.after,'操作後');}else box.append(el('p','pf-recycle',`已取得 ${r.q.shards} 裝備碎片`));if(r.guardUsed)box.append(el('p','',`煉器護符 −${r.guardUsed} · 已保住強化等級`));box.append(el('p','',r.kind==='salvage'?'裝備已移除。':r.q.costs.map(c=>`${c.label} −${c.need}`).join(' · ')),button('返回工坊',()=>{receipt=null;render();focus('.pf-tabs [aria-current]');},'pj-primary'));host.append(box);}
    function handleKey(event){const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;const group=document.activeElement?.closest('.pf-tabs,.pf-rack,.pf-locks,.pf-confirm,.pf-receipt');if(!group)return;const buttons=[...group.querySelectorAll('button:enabled')],i=buttons.indexOf(document.activeElement);if(i<0)return;event.preventDefault();buttons[(i+step+buttons.length)%buttons.length]?.focus();}
    root.PixelWorkshop={reset,render,handleKey};
})(window);
