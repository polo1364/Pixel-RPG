(function (root) {
    'use strict';
    const villagers = [
        {id:'innkeeper',name:'禾嫂',role:'客舍主人',x:10,y:25,lines:['進村先歇歇腳。客舍旁就是旅人的落腳處。','你的行囊和落腳位置都能記在行旅名冊裡。離開前記得保存進度。'],service:'save'},
        {id:'elder',name:'沈長青',role:'青禾村長',x:11,y:12,lines:['鎮界古樹的靈光已經沉寂三夜。從山麓回來的人，都說遠山的封印不太對勁。','先認識村裡的人吧。藥鋪在東邊，鐵匠在村南；等準備妥當，再走過村口的橋。'],service:null},
        {id:'herbalist',name:'蘇青蘅',role:'百草藥師',x:26,y:12,lines:['藥不能代替準備，卻能讓人多一次回家的機會。','藥櫃裡的草香還新鮮。這些是今早備好的藥，價錢都記在牌上。'],service:'shop'},
        {id:'smith',name:'陸鍛',role:'爐火鐵匠',x:39,y:29,lines:['兵器合不合手，拿起來就知道。到工坊選一件裝備，我會先把材料與風險說清楚。','強化能提升裝備；重鑄會重新隨機屬性，有鎖靈符便能留住一條詞綴。不再使用的裝備可拆成碎片。'],service:'workshop'},
        {id:'trainer',name:'秦朔',role:'演武場教頭',x:12,y:30,lines:['先看清自己的長處，再決定下一步怎麼走。','演武場能查看屬性、研習功法，也能確認修行境界。選好主修，再往山裡走。'],service:'stats'},
        {id:'treekeeper',name:'阿榆',role:'守樹人',x:20,y:10,lines:['往日站在這裡，閉上眼也能看見一點綠光。如今只剩葉子的聲音。','我會繼續守著它。你若往山裡去，也請平安回來。'],service:null},
    ].map(n=>({...n,art:`assets/pixel-npcs/${n.id}.png`}));
    const mapNpcs=new Map();
    let npcCatalog,curiosSchedule;
    function curiosVisit(now=getGameClock().played) {
        npcCatalog ||= root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources());
        if(curiosSchedule?.day!==root.PixelNPCData.curiosDay(now)){
            if(curiosSchedule)mapNpcs.delete(curiosSchedule.mapId);
            curiosSchedule=root.PixelNPCData.curiosVisit(npcCatalog,now);
            mapNpcs.delete(curiosSchedule.mapId);
        }
        return curiosSchedule;
    }
    function npcs(mapId) {
        const visit=curiosVisit();
        if(!mapNpcs.has(mapId)){
            const D=root.PixelWorldData;
            npcCatalog ||= D.createCatalog(root.PixelWorldBridge.sources());
            const entry=npcCatalog.get(mapId);
            mapNpcs.set(mapId,entry?root.PixelNPCData.forMap(D.makeMap(entry,npcCatalog),D.canStand,villagers,visit.mapId):[]);
        }
        return mapNpcs.get(mapId);
    }
    function nearby(mapId,position,facing) {
        // A wandering animal must not steal the talk prompt from a resident who is also in reach.
        // When two people are in reach (town story NPCs stand two tiles apart), prefer the one the
        // character faces; the score bonus only re-orders NPCs already within talking range.
        const [fx,fy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[facing]||[0,0];
        let closest=null,distance=58,person=null,personScore=Infinity;
        for(const n of npcs(mapId)){
            const dx=(n.x+.5)*32-position.x,dy=(n.y+.5)*32-position.y,d=Math.hypot(dx,dy);
            if(d<distance){closest=n;distance=d;}
            const score=d-(d>0&&(dx*fx+dy*fy)/d>.7?12:0);
            if(!n.ambient&&d<58&&score<personScore){person=n;personScore=score;}
        }
        return person||closest;
    }
    function curiosAccess() {
        const visit=curiosVisit(),world=root.PixelWorld?.getSnapshot();
        if(world?.active&&world.mapId===visit.mapId){
            const npc=npcs(visit.mapId).find(n=>n.id==='town-curios');
            if(npc&&Math.hypot(world.position.x-(npc.x+.5)*32,world.position.y-(npc.y+.5)*32)<58)return '';
        }
        return `奇物商人今日駐留「${visit.name}」，請到商人身邊交談後抽取。`;
    }
    let dialog, body, legacy, observer, active=false, home=null;
    const moved=new Map();
    function button(text,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;}
    function ensure() {
        if(dialog)return;
        dialog=document.createElement('dialog');dialog.id='pl-service';dialog.className='pixel-panel';dialog.setAttribute('aria-labelledby','pl-title');
        const header=document.createElement('header');header.className='pl-header';
        const title=document.createElement('h2');title.id='pl-title';
        header.append(title,button('返回行旅',close));
        body=document.createElement('div');body.id='pl-body';
        legacy=document.createElement('div');legacy.id='pl-legacy';
        const feedback=document.createElement('p');feedback.id='pl-feedback';feedback.setAttribute('role','status');
        dialog.append(header,body,legacy,feedback);document.body.append(dialog);
        root.PixelReadability.observe(body);
        dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
        dialog.addEventListener('click',()=>setTimeout(()=>{
            if(!active)return;
            const wallet=document.getElementById('pl-wallet');if(wallet)wallet.textContent=`靈石 ${gameState.player.gold}`;
            if(home==='character')character();
        },0));
        const log = document.querySelector('#battle-log .log-content');
        if(log)new MutationObserver(()=>{
            if(!active)return;
            const logs=document.querySelectorAll('#log-container .log-entry, #battle-log .log-entry');
            const last=logs[logs.length-1];
            // Message only: the legacy entry also carries a wall-clock time.
            if(last)feedback.textContent=(last.querySelector('.log-text')||last).textContent.trim();
        }).observe(log,{childList:true,subtree:true,characterData:true});
    }
    function visible(node) {
        return node.classList.contains('active') || ['block','flex','grid'].includes(node.style.display);
    }
    function hostModals() {
        if(!active)return;
        document.querySelectorAll('.modal, #bag-hover-compare-panel').forEach(node=>{
            if(node.id==='bag-hover-compare-panel'){
                if(!dialog.contains(node)){moved.set(node,{parent:node.parentNode,next:node.nextSibling});dialog.append(node);}
                return;
            }
            if(dialog.contains(node)||!visible(node))return;
            moved.set(node,{parent:node.parentNode,next:node.nextSibling});
            legacy.append(node);
        });
    }
    function resetModals() {
        observer?.disconnect();observer=null;
        for(const[node,origin]of [...moved].reverse()){
            node.classList.remove('active');node.style.removeProperty('display');
            if(node.id==='bag-hover-compare-panel'){node.hidden=true;delete node.dataset.pixelPinned;node.classList.remove('is-mobile-open','is-equipment-modal');}
            if(node.classList.contains('starter-pack-reward-modal')){node.remove();continue;}
            if(origin.parent?.isConnected)origin.parent.insertBefore(node,origin.next?.parentNode===origin.parent?origin.next:null);
        }
        moved.clear();legacy?.replaceChildren();
    }
    function close(options={}) {
        if(!options.preserveAccess)root.PixelServiceAccess?.clear('close');
        if(!options.preserveAccess)root.PixelJourney?.close();
        root.PixelAudio?.stopGreeting?.();
        if(!dialog)return;active=false;resetModals();dialog.close();root.PixelWorld?.clearInput();
        document.getElementById('pw-canvas')?.focus({preventScroll:true});
    }
    function handleKey(event) {
        if(root.PixelJourney?.active){root.PixelJourney.handleKey(event);return;}
        if (!active || !dialog.classList.contains('pl-conversation') || event.altKey || event.ctrlKey || event.metaKey) return;
        const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
        if (!step) return;
        event.preventDefault();
        const options=[...body.querySelectorAll('.ps-actions button:not(:disabled)')].filter(b=>b.getClientRects().length);
        if (!options.length) return;
        const current=options.indexOf(document.activeElement);
        const next=current<0 ? (step>0?0:options.length-1) : (current+step+options.length)%options.length;
        options[next].focus({preventScroll:true});
        options[next].scrollIntoView({block:'nearest',inline:'nearest'});
    }
    function start(title, conversation=false) {
        ensure();resetModals();body.replaceChildren();legacy.replaceChildren();home=null;
        dialog.classList.toggle('pl-conversation',conversation);
        delete dialog.dataset.serviceGroup;
        root.PixelWorld?.clearInput();root.PixelWorld?.closeDialog();active=true;
        document.getElementById('pl-title').textContent=title;
        document.getElementById('pl-feedback').textContent='';
        const wallet=document.createElement('p');wallet.id='pl-wallet';wallet.textContent=`靈石 ${gameState.player.gold}`;body.append(wallet);
        if(!dialog.open)dialog.showModal();
        observer=new MutationObserver(hostModals);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
    }
    function original(action) { action();hostModals(); }
    const slotNames={weapon:'主手',offhand:'副手',head:'頭部',chest:'身體',legs:'腿部',feet:'腳部',gloves:'手套',ring:'戒指',necklace:'項鍊',earring:'耳環'};
    function character() {
        document.getElementById('pl-character-view')?.remove();
        const content=document.createElement('section');content.id='pl-character-view';body.append(content);
        const p=gameState.player, art=root.PixelCharacterArt.get(p.class);
        const summary=document.createElement('div');summary.className='pl-character';
        const img=document.createElement('img');img.src=art.portrait;img.alt=p.class;
        const text=document.createElement('div');const name=document.createElement('h3');name.textContent=p.name+' · '+p.class;
        const stats=document.createElement('p');stats.textContent=`Lv.${p.level}　氣血 ${Math.floor(p.hp)}/${p.maxHp}　體力 ${Math.floor(p.ap)}/${p.maxAp}\n攻擊 ${p.atk}　防禦 ${p.def}　靈石 ${p.gold}`;
        text.append(name,stats,button('查看完整屬性',()=>open('stats')));summary.append(img,text);content.append(summary);
        const grid=document.createElement('div');grid.className='pl-equipment';
        for(const[slot,label]of Object.entries(slotNames)){
            const item=getDisplayedEquipment(slot);const b=button(`${label}：${item?.name || '未裝備'}`,()=>original(()=>openEquipmentModal(slot)));b.dataset.equipmentSlot=slot;
            const row=document.createElement('div');row.append(b);
            if(item)row.append(button('卸下',()=>{unequipItem(slot);open('character');}));grid.append(row);
        }
        content.append(grid,button('打開背包',()=>open('bag')));
    }
    function open(feature) {
        if(!root.PixelServiceAccess?.require(feature))return false;
        if(feature==='atlas'){root.PixelJourney?.close({preserveAccess:true});close({preserveAccess:true});return root.PixelWorld.openAtlas();}
        if(root.PixelJourney)return root.PixelJourney.open(feature);
        const titles={character:'角色與裝備',stats:'詳細屬性',bag:'背包與道具',shop:'百草藥鋪 · 一般商店'};
        start(titles[feature] || '村中生活');
        home=feature;
        const nav=document.createElement('nav');nav.className='pl-nav';
        for(const[key,name]of Object.entries(titles))nav.append(button(name,()=>open(key)));
        body.append(nav);
        if(feature==='character')character();
        else {const actions={stats:openStatsModal,bag:openBagModal,shop:openShopModal};original(actions[feature]);}
    }
    // Same colours as the markers over NPC heads: gold for the main story, blue for the rest.
    // Phones split the label into badge, title and status; the desktop keeps the plain text.
    function questLabel(option) {
        const text=option.textContent,parts=text.split(' · ');
        const kind=parts.some(p=>/^主線(?: |$)/.test(p))?'main':parts.some(p=>/^支線(?: |$)/.test(p))?'side':'mount';
        option.dataset.quest=kind;
        if(!document.documentElement.hasAttribute('data-px-phone'))return;
        const status=text.match(/[!?] 可(?:接取|回報)/)?.[0];
        const title=parts.map(p=>p.replace(/[!?] 可(?:接取|回報)/,'').trim()).filter(p=>p&&!['主線','支線','坐騎任務'].includes(p)).join(' · ');
        const span=(name,value)=>{const n=document.createElement('span');n.className=name;n.textContent=value;return n;};
        option.setAttribute('aria-label',text);
        option.replaceChildren(span('pl-quest-kind',{main:'主線',side:'支線',mount:'坐騎'}[kind]),span('pl-quest-title',title));
        if(status)option.append(span('pl-quest-status',status));
    }
    function talk(id) {
        if(root.PixelBattle?.active)return;
        const world=root.PixelWorld?.getSnapshot();
        if(!world?.active)return;
        const npc=npcs(world.mapId).find(n=>n.id===id);if(!npc)return;
        if(Math.hypot(world.position.x-(npc.x+.5)*32,world.position.y-(npc.y+.5)*32)>=58)return;
        const lines=root.PixelWeatherQuests?.ambientLines(npc)||root.PixelLongform?.ambientLines(npc)||root.PixelSidequests?.ambientLines(npc)||root.PixelStory?.ambientLines?.(npc)||npc.lines;
        start(npc.name+' · '+npc.role,true);root.PixelServiceAccess?.begin(npc);root.playSound?.('npc_open',npc);
        dialog.dataset.serviceGroup=npc.serviceGroup||'dialogue';
        let line=0;const text=document.createElement('p');text.className='pl-dialogue';text.setAttribute('aria-live','polite');
        const actions=document.createElement('div');actions.className='ps-actions';
        const scene=document.createElement('div');scene.className='pl-dialogue-scene';
        const copy=document.createElement('div'),speaker=root.PixelReadability.label(npc.name,'dialogue');copy.className='pl-dialogue-copy';copy.append(speaker,text,actions);
        scene.append(root.PixelUIArt.portrait(npc),copy);body.append(scene);
        const render=()=>{speaker.textContent=npc.name+(npc.interaction==='觀察'?' · 生靈觀察':' · 人物對話');speaker.dataset.kind='dialogue';root.PixelReadability.textInto(text,lines[line],{kind:'dialogue'});actions.replaceChildren();
            if(line<lines.length-1)actions.append(button(npc.interaction==='觀察'?'輕聲招呼':'繼續交談',()=>{line++;render();}));
            else {
                if(npc.travelNode||npc.gatePortal){
                    const feedback=document.getElementById('pl-feedback');
                    const isOpen=npc.gatePortal?root.PixelGatekeepers.unlocked(gameState,id):root.PixelTravel.unlocked(gameState,npc.travelNode);
                    if(isOpen)feedback.textContent=npc.gatePortal?'此世入口已啟用。走入當地陣心即可使用。':'此世法陣已開通。走入陣心即可選擇目的地。';
                    else actions.append(button(npc.gatePortal?'完成交談，啟用入口':'完成交談，開通法陣',()=>{
                        const world=root.PixelWorld.getSnapshot();
                        if(root.PixelWorldBridge.ready() || world.mapId!==(npc.mapId||npc.travelNode) || Math.hypot(world.position.x-(npc.x+.5)*32,world.position.y-(npc.y+.5)*32)>=58)return;
                        if(npc.gatePortal?root.PixelGatekeepers.unlocked(gameState,id):root.PixelTravel.unlocked(gameState,npc.travelNode)){render();return;}
                        const before=JSON.stringify(gameState.pixelStory);
                        const story=gameState.pixelStory ||= {version:1,completed:[],claimed:[],dialogue:{}};
                        story.dialogue ||= {};story.dialogue[id]=true;
                        if(persistGameSnapshot({recordOfflineTime:false,silent:true}))render();
                        else {gameState.pixelStory=before?JSON.parse(before):undefined;feedback.textContent='存檔失敗，法陣尚未啟用；請重試。';}
                    }));
                    actions.append(button('告辭',close));actions.firstChild.focus({preventScroll:true});return;
                }
                if(!npc.ambient){
                    const story=gameState.pixelStory || (gameState.pixelStory={version:1,completed:[],claimed:[],dialogue:{}});
                    story.dialogue ||= {};story.dialogue[id]=true;
                    persistGameSnapshot({recordOfflineTime:false,silent:true});
                }
                if(npc.service==='save')actions.append(button('保存進度',()=>{document.getElementById('pl-feedback').textContent=persistGameSnapshot({recordOfflineTime:true,silent:false})?'進度與位置已保存。':'存檔失敗，請匯出備份。';}));
                else if(npc.service==='elements')actions.append(button('拜訪五行煉器師',()=>root.PixelElements.open(npc.id.split(':')[1],1,'merchant')));
                else if(npc.service&&!(npc.services||[]).some(s=>(Array.isArray(s)?s[0]:s)===npc.service))actions.append(button(root.PixelNPCData.serviceLabels[npc.service] || npc.service,()=>open(npc.service)));
                for(const entry of npc.services || []){const [feature,label]=Array.isArray(entry)?entry:[entry,root.PixelNPCData.serviceLabels[entry]||entry];const option=button(label,()=>open(feature));option.dataset.service=feature;actions.append(option);}
                for(const [label,reply] of npc.topics || [])actions.append(button(label,()=>{
                    speaker.textContent=npc.name+' · 人物對話';speaker.dataset.kind='dialogue';root.PixelReadability.textInto(text,root.PixelSidequests?.topicReply(npc,label,reply)||reply,{kind:'dialogue'});actions.replaceChildren(button('再聊別的',render),button('告辭',close));
                    actions.firstChild.focus({preventScroll:true});
                }));
                // Quest offers go before services, main story first: otherwise a provider NPC's
                // first quest lands on page 2 behind the service buttons and new players miss it.
                const services=actions.children.length;
                root.PixelStory?.offer(npc,actions);
                root.PixelLongform?.offer(npc,actions);
                root.PixelSidequests?.offer(npc,actions,{text,label:speaker,back:render});
                root.PixelWeatherQuests?.offer(npc,actions,{text,label:speaker,back:render});
                root.PixelMountQuestUI?.offer(npc,actions,{text,label:speaker,back:render});
                const offers=[...actions.children].slice(services);offers.forEach(questLabel);
                actions.prepend(...offers);
                actions.append(button('告辭',close));
            }
            actions.querySelector('button')?.focus({preventScroll:true});
        };render();
    }
    root.PixelLife={open,close,talk,handleKey,get active(){return active || !!root.PixelJourney?.active;},
        npcs,curiosVisit,curiosAccess,
        nearby};
})(window);
