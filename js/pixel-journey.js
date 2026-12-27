(function(root){
    'use strict';
    const slots={weapon:'主手',offhand:'副手',head:'頭冠',chest:'護甲',legs:'護腿',feet:'鞋履',gloves:'手套',ring:'戒指',necklace:'項鍊',earring:'耳飾'};
    const tabs={autoGearSettings:'自動整備設定',offline:'離線收益',quests:'任務',longform:'職業續作',character:'角色裝備',bag:'行囊',shop:'補給交易',stats:'詳細屬性',skills:'出生技能',cards:'卡牌冊',companions:'旅伴',pets:'靈獸',mounts:'坐騎',codex:'圖鑑',daily:'每日委託',achievements:'成就紀錄',titles:'稱號整備',workshop:'裝備工坊',autoGear:'自動整備',shards:'碎片商集',curios:'奇物商人',sets:'套裝收藏',alchemy:'百草丹房',forging:'百煉鍛爐',cultivation:'修行境界',roots:'靈根養成',destiny:'天時命格',techniques:'功法研習',enlightenment:'悟道臺',artifacts:'法寶閣',heart:'心境臺',talents:'天賦命盤',builds:'流派共鳴',dungeons:'一般副本',timeDungeons:'時辰秘境',elements:'五行秘境',tower:'無盡塔',iteration:'迭代輪迴',story:'故事見聞錄',supplies:'補給清單',journal:'行旅日誌',sidequests:'支線記事',treasure:'尋寶紀錄'};
    const navGroups=[
        {label:'角色整備',pages:['character','bag','stats','skills']},
        {label:'收藏與養成',pages:['cards','companions','pets','mounts','codex']},
        {label:'名銜與成就',pages:['achievements','titles']},
    ];
    let dialog,content,notice,screen='bag',category='all',shopTab='recovery',selected=null,equipSlot=null,pending=null,busy=false,offlineReceipt=null,selectedSkill=0,bagQuery='',bagExpansion=false,bagList=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=action;return b;}
    function plain(html){const d=new DOMParser().parseFromString(String(html),'text/html');d.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));return d.body.textContent;}
    // Same condition as css/pixel-phone-landscape.css, which styles the two-column comparison.
    const versusView=root.matchMedia('(orientation:landscape) and (max-height:540px)');
    function itemName(item){return String(item?.name || '未裝備').replace(/^[^\u3400-\u9fffA-Za-z0-9]+/,'');}
    function findItem(id){return gameState.inventory.find(i=>String(i.id)===String(id));}
    function feedback(text){notice.textContent=text;}
    function ensure(){
        if(dialog)return;
        dialog=el('dialog','pj-panel');dialog.id='pj-panel';dialog.setAttribute('aria-labelledby','pj-title');
        const header=el('header','pj-header'),heading=el('div');heading.append(el('small','pj-page-caption','仙途行旅'));
        const title=el('h2','','行囊');title.id='pj-title';heading.append(title);
        const reading=el('select','pj-reading');
        reading.setAttribute('aria-label','閱讀字體');
        for(const [value,label] of [['standard','標準字'],['large','大字'],['largest','特大字']])reading.append(new Option(label,value));
        reading.onchange=()=>root.PixelSettings.update({textSize:reading.value});
        header.append(heading,reading,button('返回地圖',close,'pj-close'));
        const nav=el('nav','pj-nav');nav.setAttribute('aria-label','隨行功能');
        for(const key of navGroups.flatMap(group=>group.pages)){const b=button(tabs[key],()=>open(key));b.dataset.page=key;const hint={character:'穿戴・比較',bag:'物品・補給',stats:'戰力・來源',skills:'效果・重置'}[key];if(hint){const sub=el('small','pj-nav-hint',hint);sub.setAttribute('aria-hidden','true');b.append(sub);}nav.append(b);}
        content=el('div','pj-content');notice=el('p','pj-notice');notice.id='pj-notice';notice.setAttribute('role','status');
        dialog.append(header,nav,content,notice);document.body.append(dialog);
        root.PixelReadability.observe(content);
        dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    }
    function open(page='bag'){
        if(root.PixelTreasure?.pending)page='treasure';
        if(!root.PixelServiceAccess?.require(page))return false;
        if(page==='offline'){const r=root.pendingOfflineRewards||gameState.offline?.pendingRewards;if(r){root.PixelLife?.close({preserveAccess:true});offlineRewards(r);return true;}const none='目前沒有待領的離線收益。';root.PixelWorld?.message(none);const feedback=document.getElementById('pl-feedback');if(feedback)feedback.textContent=none;return false;}
        if(root.PixelBattle?.active||(['quests','longform','sidequests','journal','supplies','roots','destiny','techniques','enlightenment','artifacts','heart','talents','builds','timeDungeons','elements','tower','iteration','story'].includes(page)&&isBattleInProgress))return false;
        offlineReceipt=null;root.PixelLife?.close({preserveAccess:true});ensure();if(page==='quests')root.PixelQuestLog.reset();if(page==='journal')root.PixelJournal.reset();if(page==='longform')root.PixelLongform.reset();if(page==='story')root.PixelStory.reset();if(page==='iteration')root.PixelIteration.reset();if(page==='tower')root.PixelTower.reset();if(page==='elements')root.PixelElements.reset();root.PixelTimeDungeons.stop();if(page==='timeDungeons')root.PixelTimeDungeons.reset();root.PixelDungeons.stop();if(page==='dungeons')root.PixelDungeons.reset();if(['talents','builds'].includes(page))root.PixelBuilds.reset(page);root.PixelHeart.stop();if(page==='heart')root.PixelHeart.reset();if(page==='artifacts')root.PixelArtifacts.reset();if(page==='enlightenment')root.PixelEnlightenment.reset();if(page==='techniques')root.PixelTechniques.reset();root.PixelDestiny.stop();if(['roots','destiny'].includes(page))root.PixelDestiny.reset(page);if(page==='cultivation')root.PixelCultivation.reset();if(['alchemy','forging'].includes(page))root.PixelCrafting.reset(page);if(['curios','sets'].includes(page))root.PixelCurios.reset(page);if(page==='shards')root.PixelShardMarket.reset();if(['autoGear','autoGearSettings'].includes(page))root.PixelAutoGear.reset(page==='autoGearSettings');if(page==='workshop')root.PixelWorkshop.reset();if(page==='cards')root.PixelCards.reset();if(page==='companions')root.PixelCompanions.reset();if(page==='pets')root.PixelPets.reset();if(page==='codex')root.PixelCodex.reset();if(page==='daily')root.PixelDaily.reset();if(['achievements','titles'].includes(page))root.PixelHonors.reset(page);screen=page;selected=null;equipSlot=null;pending=null;category='all';
        bagQuery='';bagExpansion=false;root.PixelWorld?.clearInput();root.PixelWorld?.closeDialog();
        dialog.querySelector('.pj-reading').value=root.PixelSettings.getSnapshot().textSize;
        if(!dialog.open)dialog.showModal();feedback('');render();dialog.querySelector(screen==='quests'?'.pql-filters [aria-pressed=true]':screen==='sidequests'?'.psq-heading':screen==='journal'?'[data-log-filter=all]':screen==='supplies'?'.psu-heading':['talents','builds'].includes(screen)?'.pn-tabs [aria-current=page],[data-build][aria-pressed=true]':screen==='heart'?'.pm-tabs [aria-current=page]':screen==='artifacts'?'.pv-tabs [aria-current=page]':screen==='enlightenment'?'.pe-tabs [aria-current=page]':screen==='techniques'?'.pg-filters select':['roots','destiny'].includes(screen)?'.pd-tabs [aria-current=page]':screen==='cultivation'?'.pr-advance':['alchemy','forging'].includes(screen)?'.pk-filters select':screen==='curios'?'[data-curio-type=weapon]':screen==='sets'?'[data-set-filter=all]':screen==='shards'?'.ps-tabs [aria-current=page]':['autoGear','autoGearSettings'].includes(screen)?'.pa-toggle':screen==='workshop'?'.pf-tabs [aria-current=page]':screen==='cards'?'.pc-tabs [aria-current=page]':screen==='companions'?'.pt-tabs [aria-current=page]':screen==='pets'?'.pp-tabs [aria-current=page]':screen==='codex'?'.px-tabs [aria-current=page]':screen==='daily'?'.pq-filters [aria-current=page]':['achievements','titles'].includes(screen)?'.ph-tabs [aria-current=page]':'.pj-nav [aria-current=page]')?.focus();return true;
    }
    function close(options={}){
        if(!dialog?.open){if(!options.preserveAccess)root.PixelServiceAccess?.clear('close');return;}
        if(offlineReceipt){closeOfflineRewardsModal();offlineReceipt=null;}
        if(!options.preserveAccess)root.PixelServiceAccess?.clear('close');
        pending=null;root.PixelTreasure?.dismiss();root.PixelJournal.stop();root.PixelTimeDungeons.stop();root.PixelDungeons.stop();root.PixelDestiny.stop();root.PixelHeart.stop();dialog.close();root.PixelWorld?.clearInput();document.getElementById('pw-canvas')?.focus({preventScroll:true});
    }
    function render(){
        const bagGrid=screen==='bag'?content.querySelector('.pj-bag-grid'):null;
        const bagScroll=bagGrid?.dataset.category===category?bagGrid.scrollTop:0;
        const loadoutOpen=screen==='bag'&&content.querySelector('.pj-bag-loadout')?.open;
        root.PixelJournal.stop();content.replaceChildren();content.classList.remove('pc-book','pt-travel','pp-sanctuary','pmount-stable','px-journal','pq-board','ph-honors','pf-workshop','pa-auto-gear','ps-market','pcu-curios','pk-crafting','pr-cultivation','pd-destiny','pg-techniques','pg-reading','pe-enlightenment','pv-artifacts','pm-heart','pn-builds','pz-dungeons','py-time','pe5-realm','pw-tower','pi-iteration','pst-journal','psu-supplies','pjl-journal','psq-notebook','ptr-ledger','plf-journal','pql-log');dialog.classList.remove('pj-detail-open');dialog.dataset.screen=screen;
        dialog.classList.toggle('pj-preparation',['character','bag','stats','skills'].includes(screen));
        dialog.classList.toggle('pj-receipt',!!pending?.ack);
        document.getElementById('pj-title').textContent=screen==='bag'?'隨身行囊':tabs[screen] || '行旅消息';
        dialog.querySelector('.pj-page-caption').textContent={bag:'隨身物品 / 行前整備',character:'十部位裝備 / 角色整備',stats:'修行者名錄 / 能力詳解',shop:'青禾村 / 百草藥鋪',skills:'出生技能 / 靈籙研習',reward:'行旅收穫 / 結算紀錄'}[screen] || '仙途行旅';
        const group=navGroups.find(group=>group.pages.includes(screen)),nav=dialog.querySelector('.pj-nav');
        nav.hidden=!group;nav.setAttribute('aria-label',group?.label || '隨行功能');
        nav.querySelectorAll('[data-page]').forEach(n=>{n.hidden=!group?.pages.includes(n.dataset.page)||!root.PixelServiceAccess?.can(n.dataset.page);if(n.dataset.page===screen)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
        if(screen==='reward'){renderRewards();return;}
        if(['talents','builds'].includes(screen)){root.PixelBuilds.render(content,feedback);return;}
        if(screen==='whereabouts'){content.append(el('h3','','雲遊商人行蹤'),el('p','',root.PixelServiceAccess.contact('whereabouts')));return;}
        if(screen==='treasure'){root.PixelTreasure.render(content,feedback);return;}
        if(screen==='quests'){root.PixelQuestLog.render(content);return;}
        if(screen==='sidequests'){root.PixelSidequests.render(content);return;}
        if(screen==='journal'){root.PixelJournal.render(content,feedback);return;}
        if(screen==='supplies'){root.PixelSupplies.render(content);return;}
        if(screen==='longform'){root.PixelLongform.render(content,feedback);return;}
        if(screen==='story'){root.PixelStory.render(content,feedback);return;}
        if(screen==='iteration'){root.PixelIteration.render(content,feedback);return;}
        if(screen==='tower'){root.PixelTower.render(content,feedback);return;}
        if(screen==='elements'){root.PixelElements.render(content,feedback);return;}
        if(screen==='timeDungeons'){root.PixelTimeDungeons.render(content,feedback);return;}
        if(screen==='dungeons'){root.PixelDungeons.render(content,feedback);return;}
        if(screen==='heart'){root.PixelHeart.render(content,feedback);return;}
        if(screen==='artifacts'){root.PixelArtifacts.render(content,feedback);return;}
        if(screen==='enlightenment'){root.PixelEnlightenment.render(content,feedback);return;}
        if(screen==='techniques'){root.PixelTechniques.render(content,feedback);return;}
        if(['roots','destiny'].includes(screen)){root.PixelDestiny.render(content,feedback);return;}
        if(screen==='cultivation'){root.PixelCultivation.render(content,feedback);return;}
        if(['alchemy','forging'].includes(screen)){root.PixelCrafting.render(content,feedback);return;}
        if(['curios','sets'].includes(screen)){root.PixelCurios.render(content,feedback);return;}
        if(screen==='shards'){root.PixelShardMarket.render(content,feedback);return;}
        if(['autoGear','autoGearSettings'].includes(screen)){root.PixelAutoGear.render(content,feedback);return;}
        if(screen==='workshop'){root.PixelWorkshop.render(content,feedback);return;}
        if(screen==='cards'){root.PixelCards.render(content,feedback);return;}
        if(screen==='companions'){root.PixelCompanions.render(content,feedback);return;}
        if(screen==='pets'){root.PixelPets.render(content,feedback);return;}
        if(screen==='mounts'){root.PixelMounts.render(content,feedback);return;}
        if(screen==='codex'){root.PixelCodex.render(content,feedback);return;}
        if(screen==='daily'){root.PixelDaily.render(content,feedback);return;}
        if(['achievements','titles'].includes(screen)){root.PixelHonors.render(content,feedback);return;}
        const summary=el('div','pj-summary');summary.append(el('span','',`靈石 ${gameState.player.gold.toLocaleString()}`),el('span','',`行囊 ${gameState.inventory.length} / ${gameState.maxInventory || 50}`));if(['bag','character','shop'].includes(screen))content.append(summary);
        if(screen==='bag')bag();else if(screen==='character')character();else if(screen==='stats')stats();else if(screen==='shop')shop();else if(screen==='skills')skills();
        if(screen==='bag'){content.querySelector('.pj-bag-grid').scrollTop=bagScroll;if(loadoutOpen)content.querySelector('.pj-bag-loadout').open=true;}
    }
    function layout(){const layout=el('div','pj-workspace'),list=el('section','pj-list'),detail=el('aside','pj-detail');detail.setAttribute('aria-label','所選項目詳情');layout.append(list,detail);content.append(layout);return {list,detail};}
    function choose(b){b.setAttribute('aria-pressed','true');}
    function showDetail(detail){dialog.classList.add('pj-detail-open');detail.prepend(button('‹ 返回清單',()=>{dialog.classList.remove('pj-detail-open');dialog.querySelector('[aria-pressed=true]')?.focus();},'pj-back'));detail.querySelector('button:not(.pj-back)')?.focus({preventScroll:true});}
    function itemIcon(item,fallback,cls){
        const icon=root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),fallback,cls);
        const crest=root.PixelRegalia?.look(item)?.crest;
        if(crest){
            icon.classList.add('pj-set-origin');
            icon.style.setProperty('--set-origin','url("'+new URL(root.PixelUIArt.imageURL(crest),document.baseURI).href+'")');
        }
        return icon;
    }
    function row(item,sub,action){const b=button('',action,'pj-item');const icon=itemIcon(item,item.type==='consumable'?'藥':(slots[getPlayerEquipmentSlot(item)] || '物').slice(0,1));const text=el('span');text.append(el('strong','',itemName(item)),el('small','',sub));b.append(icon,text);return b;}
    function gradeOf(item){return root.EquipmentRaritySystem.getGrade(item.type==='consumable'?root.InventoryUtils.consumableGrade(item):item.rarity);}
    function itemDetails(detail,item){
        const grade=gradeOf(item);detail.dataset.rarity=grade.id;detail.style.setProperty('--item-rarity',grade.color);
        detail.append(itemIcon(item,'物','pj-detail-art'));
        detail.append(item.type==='consumable'?el('small','pj-kicker','行旅道具 · '+grade.label):root.PixelReadability.rarity(getEquipmentRarityLabel(item.rarity),root.EquipmentRaritySystem.getGrade(item.rarity).id),el('h3','',itemName(item)));
        const look=root.PixelRegalia?.look(item);
        if(item.setName&&root.PixelRegalia){const set=root.PixelRegalia.setState(item.setName),line=el('span','pj-set-line',`${set.name}套裝 · 已穿 ${set.shown} / ${set.max} 件`);line.style.setProperty('--set-color',set.color);detail.append(line);}
        if(look)detail.append(el('small','pj-kicker',look.origin+' · '+look.name+'外觀'));
        if(item.enhance>0)detail.append(el('span','px-enhancement',`強化 +${item.enhance}`));
        if(item.description)detail.append(el('p','',item.description));
        const equipmentDetails=root.PixelEquipmentDetails.render(item);
        if(equipmentDetails){detail.append(equipmentDetails);return;}
        const text=item.type==='consumable'?getConsumableEffectLines(item):plain(formatItemStats(item,null));
        if(text){const effects=root.PixelReadability.stats(text);effects.classList.add('pj-effects');detail.append(effects);}
    }
    function getConsumableEffectLines(item){
        const lines=[];if(item.quantity)lines.push(`持有 ${item.quantity} 個`);
        if(item.recovery)lines.push(`回復量：${item.recovery<1?`${item.recovery*100}%` : item.recovery}`);
        const potion=root.ClassTalents?.rank(gameState,'support-06');
        if(item.recovery&&potion)lines.push(`藥理加成 +${4*potion}%`);
        if(item.duration)lines.push(`持續 ${item.duration} 戰`);return lines.join('\n');
    }
    function run(action,keepConfirmation=false){
        if(busy)return;busy=true;const prior=screen,detailOpen=dialog.classList.contains('pj-detail-open');feedback('');
        const log=root.addLog;let latestLog='';
        root.addLog=(type,message,...args)=>{latestLog=`[${type}] ${message}`;return log(type,message,...args);};
        try{const result=action();if(screen===prior&&!keepConfirmation){render();if(detailOpen&&(screen==='shop'||screen==='character'||(screen==='bag'&&findItem(selected))))showDetail(content.querySelector('.pj-detail'));}if(latestLog&&!notice.textContent)feedback(plain(latestLog));return result;}
        finally{root.addLog=log;busy=false;}
    }
    function transact(action){
        const snapshot=JSON.parse(JSON.stringify(gameState)),save=root.saveGame;let requested=false;
        try{
            // Original inventory handlers request saves internally. Commit the whole action once.
            root.saveGame=()=>{requested=true;};
            const perform=()=>{action();root.saveGame=save;if(requested&&!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，物品、靈石與角色狀態已還原，請重試。');};
            const sound=root.PixelAudio?root.PixelAudio.capture(perform):{value:perform()};
            if(requested)root.PixelAudio?.release(sound);else root.PixelAudio?.discard(sound);
            return requested;
        }catch(error){gameState=snapshot;recalculateStats();updateUI();feedback(error.message);return false;}
        finally{root.saveGame=save;}
    }
    // A double tap on a confirm button must not land its second click on whatever the re-render puts there.
    function swallowRepeat(){const guard=event=>{dialog.removeEventListener('click',guard,true);if(event.detail>1){event.preventDefault();event.stopImmediatePropagation();}};dialog.addEventListener('click',guard,true);}
    function confirm(detail,text,action){
        detail.querySelector('.pj-confirm')?.remove();const box=el('section','pj-confirm');box.append(el('p','',text));
        const cancel=button('取消',()=>box.remove());
        const b=button('確認',()=>{if(b.disabled)return;b.disabled=true;if(run(action,true)===false){b.disabled=false;b.textContent='重試';return;}b.textContent='已處理';cancel.textContent='完成';swallowRepeat();cancel.onclick=()=>{const wasDetail=dialog.classList.contains('pj-detail-open');render();if(wasDetail&&screen==='shop')showDetail(content.querySelector('.pj-detail'));};},'pj-primary');
        box.append(b,cancel);detail.append(box);b.focus({preventScroll:true});
        /* Short phones keep actions in a scrolling dock; bring the whole confirmation into it without moving the paged host. */
        const reveal=()=>{const dock=box.closest('.pvp-dock');if(!dock)return;const r=box.getBoundingClientRect(),d=dock.getBoundingClientRect();if(r.bottom>d.bottom+1)dock.scrollTop+=Math.min(r.bottom-d.bottom,r.top-d.top);};reveal();requestAnimationFrame(()=>requestAnimationFrame(reveal));
    }
    function bag(){
        const filters=el('nav','pj-filters');filters.setAttribute('aria-label','物品分類');for(const[k,t]of [['all','全部'],['gear','裝備'],['consumable','道具']]){const b=button(t,()=>{category=k;selected=null;equipSlot=null;render();content.querySelector('.pj-filters [aria-pressed=true]')?.focus({preventScroll:true});});if(k===category)choose(b);filters.append(b);}
        const{list,detail}=layout();list.classList.add('pj-bag-grid');
        const view=button(bagList?'格狀':'清單',()=>{
            bagList=!bagList;
            render();
            content.querySelector('.pj-view-mode')?.focus({preventScroll:true});
        },'pj-view-mode');
        view.setAttribute('aria-label',bagList?'切換格狀檢視':'切換清單檢視');
        filters.append(view);
        list.classList.toggle('pj-reading-list',bagList);
        list.dataset.category=category;list.setAttribute('aria-label','行囊物品格');
        const workspace=list.parentElement;workspace.classList.add('pj-inventory');
        const loadout=el('details','pj-loadout pj-bag-loadout');loadout.setAttribute('aria-label','角色與十部位裝備');loadout.append(el('summary','','已穿戴裝備 · 展開查看 10 個部位'));bagLoadout(loadout);workspace.append(loadout);
        const items=gameState.inventory.filter(i=>i&&(category==='all'||(category==='consumable'?i.type==='consumable':isPlayerEquipment(i))));
        const capacity=gameState.maxInventory || 50,used=gameState.inventory.length;
        const storage=el('div','pj-storage'),meter=el('progress');meter.max=capacity;meter.value=used;meter.setAttribute('aria-label','行囊容量');
        storage.append(el('span','',`已用 ${used} 格 · 剩餘 ${Math.max(0,capacity-used)} 格`),meter);
        const search=el('input','pj-bag-search');search.type='search';search.placeholder='搜尋名稱、部位或品質';search.setAttribute('aria-label','搜尋行囊物品');search.value=bagQuery;
        search.oninput=()=>{bagQuery=search.value;filterBag(list);};
        const count=el('small','pj-search-count');count.setAttribute('role','status');
        const expand=button('＋ 擴充',()=>{bagExpansion=true;selected=null;equipSlot=null;render();const panel=content.querySelector('.pj-detail');panel.scrollIntoView({block:'nearest'});panel.focus({preventScroll:true});},'pj-expand-bag');expand.setAttribute('aria-label','擴充背包');
        const tools=el('div','pj-inventory-tools');tools.append(filters,search,count,expand);content.querySelector('.pj-summary').append(storage);workspace.append(tools);content.prepend(content.querySelector('.pj-summary'));
        for(const item of items){
            const b=button('',()=>{bagExpansion=false;selected=String(item.id);equipSlot=null;render();focusBagDetail();},'pj-item pj-bag-cell');b.dataset.itemId=String(item.id);
            const number=el('span','pj-slot-number',String(gameState.inventory.indexOf(item)+1));number.setAttribute('aria-hidden','true');b.append(number);
            const grade=gradeOf(item);b.dataset.rarity=grade.id;b.style.setProperty('--item-rarity',grade.color);
            b.append(itemIcon(item,item.type==='consumable'?'藥':'物'),el('strong','',itemName(item)));
            const label=item.type==='consumable'?`${grade.label} · 持有 ${item.quantity || 1}`:`${slots[getPlayerEquipmentSlot(item)] || '裝備'} · ${getEquipmentRarityLabel(item.rarity)}`;
            b.append(el('small','pj-bag-type',item.type==='consumable'?'行旅道具':slots[getPlayerEquipmentSlot(item)] || '裝備'));
            if(isPlayerEquipment(item))b.append(el('span','pj-bag-grade',grade.label));
            b.dataset.search=`${itemName(item)} ${label} ${root.PixelRegalia?.look(item)?.name||''} ${item.setName?item.setName+' 套裝':''}`.toLocaleLowerCase();
            b.setAttribute('aria-label',`${itemName(item)}，${label}`);b.title=item.type==='consumable'?`${itemName(item)} · ${label}`:`${itemName(item)} · ${slots[getPlayerEquipmentSlot(item)] || '裝備'}`;
            if(item.type==='consumable')b.append(el('span','pj-stack',`×${item.quantity || 1}`));
            root.PixelRegalia?.mark(b,item);if(selected===String(item.id))choose(b);list.append(b);
        }
        if(!bagList&&category==='all'){
            for(let slot=used+1;slot<=capacity;slot++){
                const empty=el('div','pj-bag-empty');
                empty.setAttribute('aria-label','第 '+slot+' 格，空位');
                empty.append(el('span','pj-slot-number',String(slot)));
                list.append(empty);
            }
        }
        // 電腦版分類檢視：補滿一頁空格，不留大塊空白。
        if(!bagList&&category!=='all'&&items.length&&!document.documentElement.hasAttribute('data-px-phone')&&root.matchMedia('(min-width:1000px) and (min-height:541px)').matches)for(let i=items.length;i%50;i++){const filler=el('div','pj-bag-filler');filler.setAttribute('aria-hidden','true');list.append(filler);}
        list.append(el('p','pj-empty',''));filterBag(list);
        detail.tabIndex=-1;
        detail.append(button('↑ 返回物品格',()=>{const target=[...content.querySelectorAll('[data-item-id]')].find(n=>!n.hidden&&n.dataset.itemId===selected)||content.querySelector('[data-item-id]:not([hidden])')||content.querySelector('.pj-bag-search');target?.scrollIntoView({block:'nearest'});target?.focus({preventScroll:true});},'pj-bag-return'));
        if(bagExpansion){bagExpansionDetails(detail);return;}
        const item=items.find(i=>String(i.id)===selected);
        if(!item){if(equipSlot)bagEquipmentDetails(detail);else bagIdentity(detail);return;}
        const actions=el('div','pj-item-actions');detail.append(button('行囊總覽',()=>{selected=null;render();},'pj-inspect-reset'));
        const versus=isPlayerEquipment(item)&&versusView.matches&&document.documentElement.hasAttribute('data-px-phone');
        if(!versus){itemDetails(detail,item);detail.querySelector('h3').after(actions);}
        if(isPlayerEquipment(item)){
            const slot=getPlayerEquipmentSlot(item),equipped=getDisplayedEquipment(slot);
            if(versus)detail.append(root.PixelEquipmentDetails.compare(item,equipped,slots[slot],gear=>itemIcon(gear,'物'),itemName),actions);
            else detail.append(el('h4','','裝備比較'),el('p','',`目前${slots[slot]}：${itemName(equipped)}`));
            const diffs=el('dl','pj-stat-grid');if(!versus)for(const[key,label]of [['atk','攻擊'],['def','防禦'],['hp','氣血'],['crit','暴擊'],['critDmg','暴傷']]){
                const delta=(getEnhancedStats(item)[key] || 0)-(equipped?getEnhancedStats(equipped)[key] || 0:0);if(delta)diffs.append(el('dt','px-'+root.PixelReadability.category(label),label),el('dd',delta>0?'pj-positive':'pj-negative',`${delta>0?'+':''}${delta}`));
            }if(!versus)detail.append(diffs);actions.append(button('裝備到'+slots[slot],()=>run(()=>transact(()=>{const live=findItem(selected);if(live)equipIntoSlot(live,slot);})), 'pj-primary'));
        }else if(item.type==='consumable')actions.append(button(item.subtype?.startsWith('skill_reset_')?'選擇要重置的技能':'使用物品',()=>{if(item.subtype?.startsWith('skill_reset_'))open('skills');else run(()=>{const live=findItem(selected);if(live?.subtype==='reincarnation_chest')return root.PixelIteration.openChest(live.id);if(live?.subtype==='starter_pack')return useConsumable(live.id);if(live)return transact(()=>useConsumable(live.id));});}, 'pj-primary'));
        const price=getInventorySellPrice(item);actions.append(button(`出售 1 個 · ${price} 靈石`,()=>confirm(actions,`出售「${itemName(item)}」1 個，獲得 ${price} 靈石？`,()=>transact(()=>{const live=findItem(selected);if(live)sellInventoryItem(live.id,1);}))));
    }
    function filterBag(list){
        const items=[...list.querySelectorAll('[data-item-id]')],query=bagQuery.trim().toLocaleLowerCase();let visible=0;
        items.forEach(item=>{item.hidden=!item.dataset.search.includes(query);if(!item.hidden)visible++;});
        list.querySelectorAll('.pj-bag-empty,.pj-bag-filler').forEach(cell=>cell.hidden=!!query);
        const empty=list.querySelector('.pj-empty');empty.hidden=visible>0||(!query&&!!list.querySelector('.pj-bag-empty'));empty.textContent=query?'找不到符合的物品，試試其他名稱或清除搜尋。':category==='all'?'行囊目前是空的。探索地圖或前往商店取得物品。':'這一類還沒有物品。';
        content.querySelector('.pj-search-count').textContent=`顯示 ${visible} / ${items.length} 格`;
    }
    function bagExpansionDetails(detail){
        detail.classList.add('pj-bag-expansion');
        detail.append(button('行囊總覽',()=>{bagExpansion=false;render();},'pj-inspect-reset'),el('h3','','擴充背包'),el('p','',`目前 ${gameState.inventory.length} / ${gameState.maxInventory||50} 格`));
        const scrolls=gameState.inventory.filter(i=>i?.type==='consumable'&&i.subType==='bag_expand'),owned=scrolls.reduce((n,i)=>n+(i.quantity||1),0);
        const use=button(`使用擴充卷 · 持有 ${owned} 張`,()=>confirm(detail,'使用 1 張背包擴充卷，容量永久增加 1 格？',()=>transact(()=>{const live=gameState.inventory.find(i=>i?.type==='consumable'&&i.subType==='bag_expand');if(live)useConsumable(live.id);})), 'pj-primary');use.disabled=!owned||(root.ClassTalents?.permanentCapacity(gameState)??gameState.maxInventory??50)>=100;
        detail.append(el('h4','','使用持有道具'),el('p','','每張永久增加 1 格，最多 100 格。輕囊另計。'),use);
        const offers=root.PixelJourneyData.shop('other'),index=offers.findIndex(i=>i.type==='bag_expand'),offer=offers[index];
        if(offer){
            const bought=Number(gameState.player.shopPurchases?.[offer.type+'_'+offer.name])||0;
            detail.append(el('h4','','藥鋪擴充'),el('p','',`${offer.price} 靈石 / 增加 ${offer.value} 格 · 已購 ${bought} / ${offer.maxPurchase} 次`));
            const purchase=button(bought>=offer.maxPurchase?'已達購買上限':root.PixelServiceAccess.can('shop')?'購買擴充券':'查看購買地點',()=>{if(!root.PixelServiceAccess.require('shop'))return;if(open('shop')){shopTab='other';selected=String(index);render();showDetail(content.querySelector('.pj-detail'));}});purchase.disabled=bought>=offer.maxPurchase;detail.append(purchase);
            if(!root.PixelServiceAccess.can('shop'))detail.append(el('p','pj-bag-hint',root.PixelServiceAccess.contact('shop')));
        }
    }
    function focusBagDetail(){
        const chosen=[...content.querySelectorAll('[data-item-id]')].find(n=>n.dataset.itemId===selected)||content.querySelector(`[data-equipment-slot="${equipSlot}"]`);
        chosen?.focus({preventScroll:true});
        if(root.matchMedia('(max-width:700px)').matches){const detail=content.querySelector('.pj-detail');detail.scrollIntoView({block:'start'});detail.focus({preventScroll:true});}
    }
    function bagLoadout(host){
        const p=gameState.player,grid=el('div','pj-slots'),hero=el('div','pj-hero'),img=el('img');
        img.src=root.PixelCharacterArt.get(p.class).creationPortrait;img.alt = p.class;root.PixelWardrobe?.portrait(img,p.class);hero.append(img,el('small','',p.class));grid.append(hero);host.append(grid);
        const order=['head','chest','legs','weapon','offhand','necklace','earring','ring','gloves','feet'];
        order.forEach((slot,index)=>{
            const item=getDisplayedEquipment(slot),label=slots[slot],b=button('',()=>{bagExpansion=false;equipSlot=slot;selected=null;render();focusBagDetail();},'pj-slot');
            b.dataset.equipmentSlot=slot;b.style.gridColumn=index<5?'1':'3';b.style.gridRow=String(index%5+1);
            if(item){const grade=root.EquipmentRaritySystem.getGrade(item.rarity);b.dataset.rarity=grade.id;b.style.setProperty('--item-rarity',grade.color);}
            const look=root.PixelRegalia?.look(item);
            const copy=el('span','pj-slot-copy');copy.append(el('small','',label),el('strong','',look?.name||itemName(item)));
            b.append(item?itemIcon(item,label.slice(0,1),'pj-slot-art'):root.PixelUIArt.icon(root.PixelUIArt.slotPath(slot),label.slice(0,1),'pj-slot-art is-empty'),copy);
            b.title=label+'：'+itemName(item)+(look?' · '+look.name:'');b.setAttribute('aria-label',b.title);root.PixelRegalia?.mark(b,item);if(equipSlot===slot)choose(b);grid.append(b);
        });
    }
    function bagIdentity(detail){
        detail.classList.add('pj-bag-overview');
        const hero=el('img','pj-pack-hero');
        hero.alt='';hero.src=root.PixelCharacterArt.get(gameState.player.class).creationPortrait;
        detail.append(hero);
        const counts=el('dl','pj-bag-counts');for(const[label,count]of [['裝備',gameState.inventory.filter(isPlayerEquipment).length],['道具',gameState.inventory.filter(i=>i?.type==='consumable').length],['空位',Math.max(0,(gameState.maxInventory||50)-gameState.inventory.length)]]){const cell=el('div');cell.append(el('dt','',label),el('dd','',String(count)),el('small','','格'));counts.append(cell);}detail.append(counts);
        const guide=el('details','pj-bag-guide');guide.append(el('summary','','行囊使用說明'));for(const[title,text]of [['查看與比較','裝備明細會列出屬性、詞綴與套裝效果，並比較目前穿戴的裝備。'],['穿戴與補給','展開已穿戴裝備可換裝或卸下；選取道具後可查看用途並使用。'],['整理空間','出售前會顯示靈石價格，確認後才處理。']]){const row=el('section');row.append(el('h4','',title),el('p','',text));guide.append(row);}detail.append(guide);
        const p=gameState.player,traveler=el('div','pj-bag-traveler');traveler.append(el('strong','',`${p.name} · Lv.${p.level}`),el('small','',p.class),experience());detail.prepend(traveler);
    }
    function bagEquipmentDetails(detail){
        const item=getDisplayedEquipment(equipSlot);
        detail.append(button('行囊總覽',()=>{equipSlot=null;render();},'pj-inspect-reset'),el('small','pj-kicker',slots[equipSlot]));
        if(item){itemDetails(detail,item);detail.append(button('卸下裝備',()=>run(()=>transact(()=>unequipItem(equipSlot)))));}else detail.append(el('h3','','此部位未裝備'));
        const available=gameState.inventory.filter(i=>isPlayerEquipment(i)&&getPlayerEquipmentSlot(i)===equipSlot);
        detail.append(el('h4','','可替換裝備'));
        for(const candidate of available)detail.append(button(`換上 ${itemName(candidate)}`,()=>run(()=>transact(()=>{const live=findItem(candidate.id);if(live)equipIntoSlot(live,equipSlot);}))));
        if(!available.length)detail.append(el('p','','行囊中沒有此部位的裝備。'));
    }
    function experience(){
        const p=gameState.player,row=el('div','pj-experience'),meter=el('progress');
        meter.max=Math.max(1,p.expToNext);meter.value=Math.max(0,p.exp);meter.setAttribute('aria-label','角色經驗值（歷練）');
        row.append(el('span','','歷練'),el('b','',`${Math.floor(p.exp)} / ${p.expToNext}`),meter);return row;
    }
    function character(){
        const metrics=el('div','pj-prep-metrics');for(const[key,label,suffix]of [['atk','攻擊',''],['def','防禦',''],['maxHp','最大氣血',''],['crit','暴擊率','%']]){const cell=el('div');cell.append(el('small','',label),el('b','',`${Number((Number(gameState.player[key])||0).toFixed(1))}${suffix}`));metrics.append(cell);}content.append(metrics);
        const{list,detail}=layout(),p=gameState.player,hero=el('div','pj-hero'),img=el('img');img.src=root.PixelCharacterArt.get(p.class).creationPortrait;img.alt = p.class;root.PixelWardrobe?.portrait(img,p.class);
        const copy=el('div');copy.append(el('h3','',p.name),el('p','',`${p.class} · Lv.${p.level}`),el('p','',`氣血 ${Math.floor(p.hp)} / ${p.maxHp}\n體力 ${Math.floor(p.ap)} / ${p.maxAp}`),experience());hero.append(img,copy);list.classList.add('pj-loadout');
        const grid=el('div','pj-slots');grid.append(hero);list.append(button('↑ 查看裝備效果',()=>{detail.scrollIntoView({block:'start'});(detail.querySelector('.ped-jump-slots')||detail.querySelector('button'))?.focus({preventScroll:true});},'ped-jump-effects'),grid);
        for(const[slot,label]of Object.entries(slots)){const item=getDisplayedEquipment(slot),b=button('',()=>{equipSlot=slot;render();showDetail(content.querySelector('.pj-detail'));},'pj-slot');b.dataset.equipmentSlot=slot;b.style.gridColumn=Object.keys(slots).indexOf(slot)<5?'1':'3';b.style.gridRow=String(Object.keys(slots).indexOf(slot)%5+1);if(item){const grade=root.EquipmentRaritySystem.getGrade(item.rarity);b.dataset.rarity=grade.id;b.style.setProperty('--item-rarity',grade.color);}
            const look=root.PixelRegalia?.look(item),copy=el('span','pj-slot-copy');
            if(look)b.title=label+'：'+itemName(item)+' · '+look.name;
            copy.append(el('small','',label),el('strong','',look?.name||itemName(item)));
            b.append(item?itemIcon(item,label.slice(0,1),'pj-slot-art'):root.PixelUIArt.icon(root.PixelUIArt.slotPath(slot),label.slice(0,1),'pj-slot-art is-empty'),copy);root.PixelRegalia?.mark(b,item);if(equipSlot===slot)choose(b);grid.append(b);}
        if(!equipSlot){detail.append(button('選擇裝備部位 ↓',()=>{list.scrollIntoView({block:'start'});[...list.querySelectorAll('.pj-slot')].find(n=>n.checkVisibility())?.focus({preventScroll:true});},'ped-jump-slots'),root.PixelEquipmentDetails.renderLoadout(),button('查看詳細屬性',()=>open('stats'),'ped-full-stats'));return;}
        const item=getDisplayedEquipment(equipSlot);detail.append(button('‹ 裝備效果總覽',()=>{equipSlot=null;render();content.querySelector('[data-effect-view]')?.focus({preventScroll:true});},'ped-back-overview'),el('small','pj-kicker',slots[equipSlot]));
        if(item){itemDetails(detail,item);detail.append(button('卸下裝備',()=>run(()=>transact(()=>unequipItem(equipSlot)))));}else detail.append(el('h3','','此部位未裝備'));
        detail.append(el('h4','','可替換裝備'));
        const available=gameState.inventory.filter(i=>isPlayerEquipment(i)&&getPlayerEquipmentSlot(i)===equipSlot);
        for(const candidate of available)detail.append(button(`換上 ${itemName(candidate)}`,()=>run(()=>transact(()=>{const live=findItem(candidate.id);if(live)equipIntoSlot(live,equipSlot);}))));
        if(!available.length)detail.append(el('p','','行囊中沒有此部位的裝備。'));
    }
    const statGroups=[['核心戰鬥',{atk:'攻擊',def:'防禦',maxHp:'最大氣血',maxAp:'最大體力',speed:'速度',shield:'護盾'}],['攻擊效果',{crit:'暴擊率',critDmg:'暴擊傷害',comboRate:'連擊率',lifeSteal:'吸血',armorPen:'無視防禦',bossDmg:'首領傷害',monsterDmg:'普通怪傷害',eliteDmg:'精英傷害',regionDmg:'區域傷害',accuracy:'命中',ignoreDefense:'無視防禦（隨從）'}],['生存與抗性',{dmgRed:'減傷',dodge:'閃避',blockChance:'格擋率',blockReduction:'格擋減傷',dotDamageReduction:'持續傷害減免',consecutiveHitReduction:'連擊減傷',critDamageReduction:'暴傷減免',poisonDamageReduction:'毒傷減免',debuffResistance:'負面抗性',executeResistance:'斬殺抗性',lifeStealResistance:'吸血抗性',healingReceivedBonus:'受療加成',positiveEffectDurationBonus:'增益時間'}],['成長與收藏',{hpRegen:'氣血回復',expBonus:'歷練加成',luck:'幸運',goldBonus:'靈石加成',setBonus:'套裝加成',cardBonus:'卡牌加成'}]];
    const statCaps={comboRate:35,crit:50,critDmg:300,dmgRed:60,lifeSteal:30,armorPen:40,bossDmg:50,hpRegen:8,expBonus:100,goldBonus:200};
    function stats(){
        const p=gameState.player,sheet=el('div','pj-attributes'),identity=el('aside','pj-identity'),portrait=el('div','pj-identity-art'),img=el('img');
        img.src=root.PixelCharacterArt.get(p.class).creationPortrait;img.alt = p.class;root.PixelWardrobe?.portrait(img,p.class);portrait.append(img);
        const name=el('div','pj-identity-name');name.append(el('small','','修行者名錄'),el('h3','',p.name),el('p','',`${p.class} · Lv.${p.level}`));identity.append(portrait,name,experience());
        const vitals=el('div','pj-identity-vitals');for(const[key,max,label]of [['hp','maxHp','氣血'],['ap','maxAp','體力']]){
            const row=el('div'),meter=el('progress');meter.max=Math.max(1,p[max]);meter.value=p[key];meter.setAttribute('aria-label',label);
            row.append(el('span','',label),el('b','',`${Math.floor(p[key])} / ${p[max]}`),meter);vitals.append(row);
        }identity.append(vitals,button('前往裝備整備',()=>open('character')));
        const abilities=el('main','pj-abilities'),heading=el('div','pj-attributes-heading');heading.append(el('h3','','戰力總覽'),el('p','','目前角色數值 · 已計入生效加成'));abilities.append(heading);
        const core=el('dl','pj-core-stats');for(const[key,label]of Object.entries(statGroups[0][1])){const cell=el('div');cell.append(el('dt','',label),el('dd','',String(Number((Number(p[key])||0).toFixed(1)))));core.append(cell);}abilities.append(core);
        const nav=el('nav','pj-stat-tabs');nav.setAttribute('aria-label','屬性分類');abilities.append(nav);
        const groups=el('div','pj-attribute-groups'),panels=[];
        for(const[title,fields]of statGroups.slice(1)){
            const section=el('section','pj-attribute-group');section.append(el('h4','',title));
            const dl=el('dl','pj-stat-rows');for(const[key,label]of Object.entries(fields)){
                const value=Number(p[key])||0,row=el('div','pj-stat-row'),valueCell=el('dd'),limit=statCaps[key];row.dataset.stat=key;
                valueCell.append(el('strong','',`${Number(value.toFixed(1))}%`));row.append(el('dt','',label),valueCell);
                if(limit){valueCell.append(el('small','',`上限 ${limit}%`));const meter=el('progress');meter.max=limit;meter.value=Math.max(0,value);meter.setAttribute('aria-label',`${label}：${Number(value.toFixed(1))}%，上限 ${limit}%`);row.append(meter);}dl.append(row);
            }section.append(dl);groups.append(section);panels.push([title,section]);
        }abilities.append(groups);
        const effects=el('section','pj-effect-sources');effects.append(el('h3','','目前效果來源'));
        for(const[label,ids]of [['職業機制',['class-mechanic-name','class-mechanic-description']],['職業絕招',['class-ultimate-name','class-ultimate-description']],['套裝',['set-effect-display']],['元素',['composite-element-display']],['特殊效果',['special-effects-display']]]){
            const text=ids.map(id=>document.getElementById(id)?.textContent?.trim()).filter(Boolean).join('\n');if(!text)continue;
            const row=el('details');row.open=label==='職業機制';row.append(el('summary','',label),el('p','',text));effects.append(row);
        }
        effects.append(button('查看裝備屬性、詞綴與套裝',()=>open('character'),'pj-source-equipment'));
        abilities.append(effects);panels.push(['效果來源',effects]);
        panels.forEach(([title,panel],index)=>{
            panel.id=`pj-stat-panel-${index}`;panel.hidden=index!==0;panel.setAttribute('role','region');panel.setAttribute('aria-label',title);
            const b=button(title,()=>{panels.forEach(([,n],i)=>{n.hidden=i!==index;});nav.querySelectorAll('button').forEach((n,i)=>n.setAttribute('aria-pressed',String(i===index)));});b.dataset.statView=String(index);b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-pressed',String(index===0));nav.append(b);
        });sheet.append(identity,abilities);content.append(sheet);
    }
    function shop(){
        const sign=el('header','pj-shop-sign'),signCopy=el('div');signCopy.append(el('small','','青禾村 · 日常補給'),el('h3','','百草藥鋪'),el('p','','挑選所需補給，於購買明細確認數量與花費。'));sign.append(root.PixelUIArt.portrait({name:'蘇青蘅',art:'assets/pixel-npcs/herbalist.png'}),signCopy);content.append(sign);
        const filters=el('nav','pj-filters');for(const[k,t]of [['recovery','回復'],['battle','戰鬥'],['other','其他']]){const b=button(t,()=>{shopTab=k;selected=null;render();});if(k===shopTab)choose(b);filters.append(b);}content.append(filters);
        const market=el('div','pj-workspace pj-market'),list=el('section','pj-list pj-shop-shelves'),detail=el('aside','pj-detail pj-order'),items=root.PixelJourneyData.shop(shopTab);detail.setAttribute('aria-label','商品購買明細');market.append(list,detail);content.append(market);
        items.forEach((item,index)=>{const b=row({...item,subtype:item.subtype||item.type,type:'consumable'},`${item.price} 靈石`,()=>{selected=String(index);render();showDetail(content.querySelector('.pj-detail'));});b.dataset.shopIndex=index;b.classList.add('pj-product');if(selected===String(index))choose(b);list.append(b);});
        const item=selected===null?null:items[Number(selected)];
        if(!item)return;
        detail.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'物','pj-detail-art'),el('h3','',item.name),el('p','',item.desc),el('p','',`單價 ${item.price} 靈石`));
        if(item.maxPurchase){const bought=gameState.player.shopPurchases?.[item.type+'_'+item.name],today=new Date().setHours(0,0,0,0);const count=item.resetDaily?(bought&&new Date(bought.lastReset).setHours(0,0,0,0)>=today?Number(bought.count)||0:0):Number(bought)||0;detail.append(el('p','',`${item.resetDaily?'每日':'總共'}限購 ${item.maxPurchase} 次 · 剩餘 ${Math.max(0,item.maxPurchase-count)} 次`));}
        const label=el('label','pj-quantity','購買數量'),input=el('input');input.id='pj-buy_quantity';input.type='number';input.min='1';input.max=item.maxPurchase||item.single?'1':String(Number.MAX_SAFE_INTEGER);input.value='1';input.setAttribute('aria-label','購買數量');label.append(input);detail.append(label);
        if(!item.maxPurchase&&!item.single){const amounts=el('div','pj-filters');for(const amount of [1,5,10,'最大'])amounts.append(button(String(amount),()=>{input.value=String(amount==='最大'?Math.max(1,Math.floor(gameState.player.gold/item.price)):amount);input.dispatchEvent(new Event('input'));}));detail.append(amounts);} 
        const total=el('strong','pj-total',`合計 ${item.price} 靈石`);detail.append(total);
        const buy=button('確認購買',()=>{
            const quantity=Number(input.value);if(!Number.isInteger(quantity)||quantity<1||quantity>Number(input.max)){feedback('請輸入有效的整數數量。');return;}
            const cost=item.price*quantity;
            if(cost>gameState.player.gold){feedback(`靈石不足：需要 ${cost}，目前持有 ${gameState.player.gold}。`);return;}
            confirm(detail,`購買「${item.name}」× ${quantity}，合計 ${cost} 靈石。`,()=>transact(()=>{input.value=String(quantity);const before=gameState.player.gold;buyGeneralItemBatch(item,'pj-buy');if(before===gameState.player.gold)feedback('未完成購買，請確認靈石、行囊空間或限購次數。');}));
        },'pj-primary');input.oninput=()=>{total.textContent=`合計 ${item.price*(Number(input.value)||0)} 靈石`;detail.querySelector('.pj-confirm')?.remove();};detail.append(buy,button('查看行囊',()=>open('bag')));
    }
    function skills(){
        const system=getManagedSkillSystem(),heading=el('header','pj-skill-heading');heading.append(el('small','',root.ClassTalents?.rank(gameState,'support-11')?'博學 · 第四式限被動':'三式隨行'),el('h3','','出生技能'),el('p','','主動技能依戰鬥規則施放，被動技能持續生效。使用靈籙可重置指定一式。'));content.append(heading);
        const {list,detail}=layout();list.classList.add('pj-skills');detail.classList.add('pj-skill');
        const ids=root.ClassTalents?.skills(gameState) || gameState.player.skills || [];selectedSkill=Math.min(selectedSkill,Math.max(0,ids.length-1));
        ids.forEach((id,index)=>{const extra=gameState.classTalents?.focusSlot===index?root.ClassTalents?.rank(gameState,'attack-07'):0;const skill=system.getScaledSkill(id,getManagedSkillLevel(),extra),b=button('',()=>{selectedSkill=index;render();content.querySelector(`[data-skill-index="${index}"]`)?.focus({preventScroll:true});},'pj-skill-choice'),copy=el('span');b.dataset.skillIndex=String(index);copy.append(el('small','',`第 ${index+1} 式 · ${skill.type==='active'?'主動技':'被動技'}`),el('strong','',skill.name),el('small','',skill.cooldown?`冷卻 ${skill.cooldown} 次出手`:'持續生效'));b.append(root.PixelUIArt.icon(root.PixelBirthSkillArt?.get(id),'訣','pj-skill-art'),copy);if(index===selectedSkill)choose(b);list.append(b);
            if(index!==selectedSkill)return;
            const card=detail,mark=el('header','pj-skill-mark');mark.append(el('b','',String(index+1).padStart(2,'0')),el('small','',skill.type==='active'?'主動技':'被動技'));card.append(mark,root.PixelUIArt.icon(root.PixelBirthSkillArt?.get(id),'訣','pj-detail-art'),el('h3','',skill.name),el('p','pj-skill-description',skill.description || skill.desc || ''));if(skill.cooldown)card.append(el('p','pj-skill-cooldown',`冷卻 ${skill.cooldown} 次出手`));if(index===3){card.append(el('p','','博學被動 · 請至修行院的職業天賦頁重抽。'));return;}card.append(el('h4','','靈籙重置'));
            for(const scroll of Object.values(root.SkillResetSystem.SCROLLS || {})){
                const owned=findManagedResetScroll(scroll.subtype);const b=button(`以${scroll.name}重置 · 成功率 ${scroll.successRate*100}%`,()=>confirm(card,'重置成功或失敗皆消耗 1 張靈籙，確認繼續？',()=>transact(()=>{openSkillResetConfirm(index);selectSkillResetScroll(scroll.subtype);confirmSkillReset();document.getElementById('skill-reset-modal').classList.remove('active');})));b.prepend(root.PixelUIArt.icon(root.PixelUIArt.itemPath({subtype:scroll.subtype}),'籙','pu-scroll'));b.disabled=!owned;card.append(b);
            }
        });
        if(!ids.length)detail.append(el('p','','尚未選擇出生技能。'));
    }
    function rewards(title,lines,options={}){pending={title,lines,chest:!!options.chest,play:!!options.chest};screen='reward';render();}
    function starterRewards(r){rewards('出生禮包已開啟',[...r.equipment.map(i=>({text:`${itemName(i)}\n${plain(formatItemStats(i,null))}`,path:root.PixelUIArt.itemPath(i)})),...r.companionIds.map(id=>({text:`隨從：${ZODIAC_COMPANIONS[id].name}`,path:`assets/companions/${ZODIAC_COMPANIONS[id].id}.webp`})),...r.cardIds.map(id=>({text:`卡牌：${root.CultivationCardSystem.getCardTemplate(id)?.name || id}`,path:root.PixelUIArt.cardPath(id)})),getStarterPackSupplyText(r.supply),{text:`${r.skillResetScroll.name} ×2`,path:root.PixelUIArt.itemPath(r.skillResetScroll)},...(r.starterTrial ? [getStarterPackMountText(r.starterTrial)+'。請前往靈獸苑選擇坐騎，離開室內後使用地圖「上坐騎」。'] : [])]);}
    function renderChest(){
        const play=pending.play;pending.play=false;
        const cards=pending.lines.map(line=>{const text=plain(line.text).replace(/^[^\p{L}\p{N}]+/u,'').trim(),match=text.match(/^(.*?)\s*×\s*(\d+)$/u);return {name:match?match[1]:text,quantity:match?match[2]:1,art:root.PixelUIArt.icon(line.path,'物')};});
        root.PixelChestStage.mount(content,{state:'opened',result:'reward',title:'獲得獎勵',place:pending.title,cards,play,hint:'點空白處返回地圖',leave:close});
    }
    function renderRewards(){
        if(pending?.chest){renderChest();return;}
        content.append(el('div','pj-receipt-seal','收'),el('small','pj-kicker',offlineReceipt?'客舍保管 / 待領收益':pending?.ack?'行旅紀錄':'結算紀錄'),el('h3','',pending?.title||'已完成'));
        const list=el('ul','pj-rewards');for(const line of pending?.lines||[]){const row=el('li'),copy=el('div','pj-reward-copy');root.PixelReadability.statsInto(copy,plain(String(typeof line==='string'?line:line.text)));if(line.main)row.className='pj-reward-main';if(line.path)row.append(root.PixelUIArt.icon(line.path,'物'));row.append(copy);list.append(row);}content.append(list);
        if(offlineReceipt){
            content.append(el('p','','收益會持續保管；可先返回地圖，於客舍主人處領取。'));
            if(root.PixelServiceAccess?.can('offline'))content.append(button('領取全部離線收益',()=>{if(!root.PixelServiceAccess.require('offline'))return;if(claimOfflineRewards({keepModal:true})){offlineReceipt=null;pending={title:'離線收益已領取',lines:['收益已保存。'],ack:true};render();}else feedback('領取未完成。行囊空間不足或存檔失敗時，收益仍保留，可整理後重試。');},'pj-primary'));
            else content.append(el('p','',root.PixelServiceAccess?.contact('offline')));
        }
        content.append(button('返回地圖',close,offlineReceipt?'':'pj-primary'));
        if(root.PixelServiceAccess?.can('bag'))content.append(button('整理行囊',()=>open('bag')));
    }
    function offlineRewards(r){
        ensure();screen='reward';offlineReceipt=r;
        const minutes=Math.floor(r.offlineHours*60),n=v=>Number(v||0).toLocaleString('en-US');
        const rows=[{text:`靈石 +${n(r.goldReward)}`,main:true},{text:`歷練 +${n(r.expReward)}`,main:true},`離線 ${minutes>=60?Math.floor(minutes/60)+' 小時 ':''}${minutes%60} 分鐘`,
            `時間效率 ×${r.timeCoefficient} · 修行效率 ×${r.efficiencyCoefficient} · 通用加成 ×${r.bonusCoefficient}`,
            `靈石專精 ×${r.goldMultiplier || 1} · 歷練專精 ×${r.expMultiplier || 1}`];
        if(r.offlineGoldPercent<100)rows.push(`離線靈石按 ${r.offlineGoldPercent}% 計算。每日前 100 點勝場體力另有靈石，無須先離線。`);
        if(r.shardReward)rows.push(`裝備碎片 +${n(r.shardReward)}`);
        if(r.companionExpReward)rows.push(`${r.companionName} · 經驗 +${n(r.companionExpReward)}`);
        if(r.petExpReward)rows.push(`${r.petName} · 經驗 +${n(r.petExpReward)}`);
        for(const item of [...(r.itemDrops || []),...(r.consumableDrops || []),...(r.cardDrops || [])])rows.push({text:`${item.name} ×${item.quantity || 1}`,path:root.PixelUIArt.cardPath(item)||root.PixelUIArt.itemPath(item)});
        for(const[key,amount]of Object.entries(r.shardDrops || {}))rows.push({text:`${getCardRarityLabel(key)}卡牌碎片 ×${amount}`,path:root.PixelUIArt.resourcePath('cardShard')});
        rows.push(`基礎靈石 ${n(Math.floor(r.baseGoldPerHour*r.offlineHours))} · 基礎歷練 ${n(Math.floor(r.baseExpPerHour*r.offlineHours))}`);
        if(r.modelVersion===2){
            const efficiency=Math.max(25,Math.min(100,Number(r.efficiencyPercent)||25));
            rows.push(`有效離線上限 8 小時 · 歷練保護兩級上限`, `掛機效率 ${efficiency}%${r.efficiencyLabel?' · '+r.efficiencyLabel:''} · 預估有效擊殺 ${Math.max(0,Math.floor(Number(r.estimatedKills)||0))}`);
            if(efficiency===25)rows.push('目前區域超出穩定掛機戰力');
        }
        pending={title:'離線修行紀錄',lines:rows,ack:true};
        closeOfflineRewardsModal();if(root.PixelWorld?.active&&!dialog.open)dialog.showModal();feedback('修行收益已備妥，於客舍領取。');render();
    }
    function handleKey(event){
        if(!dialog?.open)return;
        if(screen==='character')root.PixelEquipmentDetails.handleKey(event);
        if(['talents','builds'].includes(screen))root.PixelBuilds.handleKey(event);
        if(screen==='treasure')root.PixelTreasure.handleKey(event);
        if(screen==='reward')root.PixelChestStage.handleKey(event,content);
        if(screen==='journal')root.PixelJournal.handleKey(event);
        if(screen==='longform')root.PixelLongform.handleKey(event);
        if(screen==='story')root.PixelStory.handleKey(event);
        if(screen==='iteration')root.PixelIteration.handleKey(event);
        if(screen==='tower')root.PixelTower.handleKey(event);
        if(screen==='elements')root.PixelElements.handleKey(event);
        if(screen==='timeDungeons')root.PixelTimeDungeons.handleKey(event);
        if(screen==='dungeons')root.PixelDungeons.handleKey(event);
        if(screen==='heart')root.PixelHeart.handleKey(event);
        if(screen==='artifacts')root.PixelArtifacts.handleKey(event);
        if(screen==='enlightenment')root.PixelEnlightenment.handleKey(event);
        if(screen==='techniques')root.PixelTechniques.handleKey(event);
        if(['roots','destiny'].includes(screen))root.PixelDestiny.handleKey(event);
        if(screen==='cultivation')root.PixelCultivation.handleKey(event);
        if(['alchemy','forging'].includes(screen))root.PixelCrafting.handleKey(event);
        if(['curios','sets'].includes(screen))root.PixelCurios.handleKey(event);
        if(screen==='shards')root.PixelShardMarket.handleKey(event);
        if(['autoGear','autoGearSettings'].includes(screen))root.PixelAutoGear.handleKey(event);
        if(screen==='workshop')root.PixelWorkshop.handleKey(event);
        if(screen==='cards')root.PixelCards.handleKey(event);
        if(screen==='companions')root.PixelCompanions.handleKey(event);
        if(screen==='pets')root.PixelPets.handleKey(event);
        if(screen==='codex')root.PixelCodex.handleKey(event);
        if(screen==='daily')root.PixelDaily.handleKey(event);
        if(['achievements','titles'].includes(screen))root.PixelHonors.handleKey(event);
        if(event.defaultPrevented)return;
        if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
        let step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step)return;
        const group=document.activeElement?.closest('.pj-list,.pj-nav,.pj-filters,.pj-slots,.pj-stat-tabs');if(!group)return;
        const items=[...group.querySelectorAll('button:not(:disabled):not([hidden])')];const index=items.indexOf(document.activeElement);if(index<0)return;
        if(group.classList.contains('pj-bag-grid')&&['ArrowUp','ArrowDown'].includes(event.key))step*=getComputedStyle(group.querySelector('.pvp-grid')||group).gridTemplateColumns.split(' ').length;
        event.preventDefault();const next=items[((index+step)%items.length+items.length)%items.length];next?.focus();if(group.classList.contains('pj-stat-tabs'))next?.click();
    }
    // Legacy item handlers request refresh before saving; keep the current confirmation until the transaction finishes.
    versusView.addEventListener('change',()=>{if(!dialog?.open||screen!=='bag'||!selected||busy)return;const reading=dialog.classList.contains('pj-detail-open');render();if(reading){dialog.classList.add('pj-detail-open');focusBagDetail();}});
    root.PixelJourney={open,close,handleKey,rewards,starterRewards,offlineRewards,refresh:()=>{if(dialog?.open&&screen!=='reward'&&!busy)render();},get active(){return !!dialog?.open;}};
})(window);
