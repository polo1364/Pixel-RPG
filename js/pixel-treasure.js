(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    const S=root.PixelTreasureSystem,D=root.PixelWorldData;
    const names={herb:'靈草',iron:'玄鐵',rare_herb:'珍草',rare_metal:'精金'},stats={hp:'氣血',ap:'體力',gold:'靈石'};
    const arts=Object.fromEntries(S.STYLES.map(({key})=>{const image=new Image();image.src=`assets/pixel-world/treasure-chest-${key}.webp`;return [key,image];}));
    let busy=false,selected=null,lastState=null,lastMap=null,lastCheck=0,lastError='',host,notify,receiptId=null,inspected=-1,revealing=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const button=(text,fn)=>{const b=el('button','',text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2)fn();};return b;};
    const blocked=()=>!!(root.PixelBattle?.active||isBattleInProgress||isExploreEncounterPending||battleEndCallback||gameState.endlessMode?.active||root.PixelIteration?.deferring||root.PixelSlotsUI?.suspended);
    const save=()=>persistGameSnapshot({recordOfflineTime:false,silent:true,treasureCommit:true});
    const clone=value=>JSON.parse(JSON.stringify(value));
    function refreshHUD(){recalculateStats();updateUI();updateEquipmentSlots();root.PixelBattle?.updateMapHUD();}
    function label(s=gameState.pixelTreasure){return s?root.PixelCountdown.until(Date.now()+Math.max(0,S.nextReset(s.epoch)-getGameClock().played))+'出現新寶箱':'';}
    function sync(map,paused=false){
        const now=Date.now();if(paused||busy||blocked())return;
        if(lastState===gameState.pixelTreasure&&lastMap===map.id&&now-lastCheck>=0&&now-lastCheck<1000)return;
        lastCheck=now;lastMap=map.id;
        try{
            const seed=gameState.pixelTreasure?.seed||Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16)).join('-');
            const {state:s,changed}=S.ensure(gameState,getGameClock().played,seed);lastState=s;
            const placed=S.place(s,map,root.PixelLife.npcs(map.id),D);
            if((changed||placed||lastError)&&!save())throw Error('尋寶存檔失敗，暫時不能開箱；請恢復儲存空間後重試。');
            lastError='';
            // 讀檔後補上次沒結完的開箱：結算完寶箱已不算「互動中」，要另外放行這一頁，玩家才看得到拿了什麼或被扣了什麼。
            if(s.pending){
                if(settle(false)){root.PixelServiceAccess.withContinuation('treasure',()=>root.PixelJourney.open('treasure'));}
                else root.PixelJourney.open('treasure');
            }
        }catch(e){lastError=e.message;root.PixelWorld?.message(lastError);}
    }
    function boxes(map){const s=gameState.pixelTreasure;return s&&Array.isArray(s.maps?.[map.id])&&s.opened?S.boxes(s,map):[];}
    function near(box){const w=root.PixelWorld?.getSnapshot();return w?.active&&w.mapId===box.mapId&&Math.hypot(w.position.x-(box.x+.5)*32,w.position.y-(box.y+.5)*32)<54;}
    function open(map,id){
        if(blocked()||busy)return;const box=boxes(map).find(b=>b.id===id);if(!box)return;
        const choice={...box,mapId:map.id,mapName:map.entry.name};if(!near(choice))return;
        selected=choice;receiptId=gameState.pixelTreasure.opened[choice.id]?choice.id:null;inspected=-1;root.PixelJourney.open('treasure');
    }
    function generate(box){
        const p=gameState.player;let index=0;
        root.RegionWorldSystem.regions.forEach((r,i)=>{if(root.RegionWorldSystem.isRegionUnlocked(i,p.level,gameState.iteration?.count||0))index=i;});
        const context=getPlayerEquipmentDropContext(index);
        const result=S.outcome(gameState.pixelTreasure,box,p,rng=>generateItem('normal',null,rng,context),(i,quantity)=>({...createLegacyGeneralShopConsumable(root.PixelJourneyData.shop('recovery')[i]),quantity}));
        result.mapId=box.mapId;result.mapName=box.mapName;result.createdAt=Date.now();
        result.rewards.forEach((r,i)=>{if(r.item)r.item.id='treasure:'+gameState.pixelTreasure.seed+':'+box.id+':'+i;});return result;
    }
    function confirm(){
        if(busy||blocked()||!selected||!near(selected))return;
        const s=gameState.pixelTreasure;
        if(s.opened[selected.id])return;
        // The displayed epoch remains valid until its dialogue has finished.
        if(selected.epoch!==s.epoch){notify('寶箱已刷新，請回地圖查看。');return;}
        try{if(!s.pending)s.pending=generate(selected);if(!save())throw Error('結果尚未保存，未發獎或扣款。請重試同一個寶箱。');lastError='';revealing=settle();}
        catch(e){lastError=e.message;}
        render(host,notify);
    }
    function settle(audible=true){
        if(busy||blocked()||!gameState.pixelTreasure?.pending)return false;
        // Save the prepared receipt even when retrying after an earlier write failure.
        if(!save()){lastError='結果尚未保存，未發獎或扣款。請重試。';return false;}
        root.PixelWorld?.capturePosition();const before=JSON.stringify(gameState);busy=true;
        try{
            const sound=captureSound(()=>{
            const s=gameState.pixelTreasure,r=s.pending,newlyOpened=!s.opened[r.id];
            if(s.opened[r.id]){s.pending=null;}else{
                for(const reward of r.rewards){
                    if(reward.kind==='item'){
                        // Inventory automation may mutate an item; keep the held copy pristine.
                        if(!addToInventory(clone(reward.item),false,true))s.held.push({id:reward.item.id,item:clone(reward.item),source:r.mapName});
                    }else{
                        const type=['herb','rare_herb'].includes(reward.material)?'alchemy':'forging';
                        const craft=gameState.player[type] ||= {recipes:[],materials:{},level:1,exp:0};craft.materials ||= {};
                        craft.materials[reward.material]=(Number(craft.materials[reward.material])||0)+reward.quantity;
                    }
                }
                if(r.penalty){const p=gameState.player,{stat,amount}=r.penalty;const loss=Math.min(amount,Math.max(0,p[stat]-(stat==='hp'&&p.hp>0?1:0)));p[stat]-=loss;r.penalty.actual=loss;}
                s.opened[r.id]=r.mapId;s.pending=null;s.history.unshift(r);s.history=s.history.slice(0,40);
            }
            root.PixelActivity?.because('開啟寶箱');if(!save())throw Error('存檔失敗，本次獎勵與扣款已還原；結果保留，可重試。');
            return newlyOpened;
            });
            if(audible&&sound.value)root.PixelAudio?.release(sound,'chest_open');else root.PixelAudio?.discard(sound);
            receiptId=gameState.pixelTreasure.history[0]?.id||null;inspected=-1;lastError='';selected=null;return true;
        }catch(e){gameState=JSON.parse(before);lastError=e.message;return false;}
        finally{busy=false;refreshHUD();}
    }
    function claim(id){
        if(busy||blocked()||gameState.pixelTreasure?.pending)return;
        if(!root.PixelServiceAccess?.hasService('treasure')){notify?.(root.PixelServiceAccess?.contact('treasure'));return;}
        const before=JSON.stringify(gameState);busy=true;
        try{
            const sound=captureSound(()=>{
            const s=gameState.pixelTreasure,index=s.held.findIndex(r=>r.id===id);if(index<0)return false;
            if(!addToInventory(clone(s.held[index].item),false,true))throw Error('行囊仍放不下，物品繼續保留。');
            s.held.splice(index,1);root.PixelActivity?.because('領回寄存物品');if(!save())throw Error('存檔失敗，領取已還原，物品仍保留。');lastError='';return true;
            });
            if(sound.value)root.PixelAudio?.release(sound,'reward');else root.PixelAudio?.discard(sound);
        }catch(e){gameState=JSON.parse(before);lastError=e.message;}
        finally{busy=false;refreshHUD();render(host,notify);}
    }
    function draw(ctx,box,x,y){
        const art=arts[S.style(box.id).key];
        if(!art.complete||!art.naturalWidth){root.PixelImageGate?.need(art);return;}
        const half=art.naturalWidth/2;// Closed and open lids share one body width and one ground line, about two thirds of a person high.
        const size=34,foot=(box.opened?876:770)/art.naturalHeight*size;
        ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(x,y+3,16,4,0,0,Math.PI*2);ctx.fill();
        ctx.drawImage(art,box.opened?half:0,0,half,art.naturalHeight,Math.round(x-size/2),y+5-foot,size,size);ctx.restore();
    }
    function describe(r){
        if(r.type==='empty')return '箱裡空空如也，沒有獎勵或損失。';
        if(r.type==='penalty')return '觸發陷阱 · '+stats[r.penalty.stat]+' −'+(r.penalty.actual??r.penalty.amount);
        return r.rewards.map(v=>v.kind==='item'?v.item.name+' ×'+(v.item.quantity||1):names[v.material]+' ×'+v.quantity).join('、');
    }
    function rewardArt(reward){
        if(reward.kind==='item')return root.PixelUIArt.icon(root.PixelUIArt.itemPath(reward.item),'物');
        const paths={herb:'assets/items/elixir-herb.webp',rare_herb:'assets/items/elixir-herb.webp',iron:'assets/items/rare-metal.webp',rare_metal:'assets/items/rare-metal.webp'};
        return root.PixelUIArt.icon(paths[reward.material],'材');
    }
    function inspectReward(reward,dismissed){
        const box=el('section','ptr-inspection');box.tabIndex=-1;box.setAttribute('aria-label','獎勵物品說明');
        const title=el('header'),copy=el('div');copy.append(el('strong','',reward.kind==='item'?reward.item.name:names[reward.material]||'材料'));
        const dismiss=button('收起',dismissed||(()=>{const previous=inspected;inspected=-1;render(host,notify);host.querySelector(`[data-reward-index="${previous}"]`)?.focus({preventScroll:true});}));
        title.append(rewardArt(reward),copy,dismiss);box.append(title);
        if(reward.kind==='item'){
            const item=reward.item,detail=root.PixelEquipmentDetails?.render(item);
            if(item.description||item.desc)box.append(el('p','',item.description||item.desc));
            if(detail)box.append(detail);
            else{
                if(item.recovery)box.append(el('p','',`回復量：${item.recovery<1?`${Number((item.recovery*100).toFixed(1))}%`:item.recovery}`));
                if(item.duration)box.append(el('p','',`持續 ${item.duration} 戰`));
                box.append(el('p','',`數量：${item.quantity||1}`));
            }
        }else box.append(el('p','',`${names[reward.material]||'材料'} ×${reward.quantity}`),el('p','',['herb','rare_herb'].includes(reward.material)?'加入煉丹材料庫，可於百草丹房使用，不占行囊格子。':'加入煉器材料庫，可於百煉鍛爐使用，不占行囊格子。'));
        return box;
    }
    // 開箱特效的種類：裝備分武器、護具、飾品並帶品階；丹藥與材料各有一種。
    function effect(reward){
        const item=reward.item;if(!item)return {kind:{herb:'herb',rare_herb:'lotus',iron:'iron',rare_metal:'crystal'}[reward.material]||'herb'};
        if(!isPlayerEquipment(item))return {kind:/^ap/.test(item.subtype||'')?'qi':'blood'};
        const grade=root.EquipmentRaritySystem.getGrade(item.rarity),level=root.PixelChestFX?.rank(grade.rank)||0;
        return {kind:item.type==='weapon'?'weapon':['ring','necklace','earring','accessory'].includes(item.type)?'jewel':'armor',color:grade.color,rank:grade.rank,
            level:root.EquipmentRaritySystem.isSetItem(item)?Math.max(2,level):level};
    }
    // 地圖上的開箱：舞台演出，直接點寶箱開啟、點空白處返回。
    function renderStage(s,focus,record,play){
        const leave=()=>root.PixelJourney.close();
        if(focus){
            const pending=!!s.pending;
            root.PixelChestStage.mount(host,{state:pending?'pending':'discovered',receipt:focus.id,chest:S.style(focus.id),place:focus.mapName||'山道遺物',title:pending?'寶箱結算待保存':'發現寶箱',
                hint:pending?'結果已保留，點寶箱重試保存':'點擊寶箱開啟',odds:pending?null:['獎勵 50%','空箱 25%','陷阱 25%'],leave,
                action:{label:pending?'重試保存與結算':'開啟寶箱',run:()=>{if(s.pending){revealing=settle();render(host,notify);}else confirm();}}});
            return;
        }
        let best=-1,color='';
        const cards=record.rewards.map(reward=>{
            const item=reward.item,grade=item&&isPlayerEquipment(item)?root.EquipmentRaritySystem.getGrade(item.rarity):null;
            if(grade){const rank=Number(grade.budgetMultiplier)||0;if(rank>best){best=rank;color=grade.color;}}
            return {art:rewardArt(reward),name:item?item.name:names[reward.material]||'材料',quantity:item?item.quantity||1:reward.quantity,color:grade?.color,
                note:grade?grade.label:item?'補給道具':'製作材料',held:!!item&&s.held.some(entry=>String(entry.id)===String(item.id))};
        });
        const held=cards.some(c=>c.held),loss=record.penalty;
        root.PixelChestStage.mount(host,{state:'opened',result:record.type,receipt:record.id,chest:S.style(record.id),place:record.mapName||'山道遺物',play,fx:record.type==='reward'?record.rewards.map(effect):[{kind:loss?'trap-'+loss.stat:'empty'}],cards,color,leave,
            title:{reward:'獲得獎勵',empty:'空寶箱',penalty:'觸發陷阱！'}[record.type]||'開箱紀錄',
            outcome:record.type==='penalty'?{value:`−${loss.actual??loss.amount}`,label:`${stats[loss.stat]}損失`}:{label:'箱裡空空如也，沒有任何損失。'},
            hint:held?'行囊已滿，待領取的物品可到山海書院領取 · 點空白處返回':'點空白處返回地圖',
            detail:record.type==='reward'?(index,hide)=>inspectReward(record.rewards[index],hide):null});
    }
    function renderBook(s,record){
        const book=el('section','ptr-book'),discovery=el('aside','ptr-discovery'),picture=el('div','ptr-chest-art'),page=el('div','ptr-page');
        book.dataset.receipt=record.id;book.dataset.state='opened';
        const look=S.style(record.id);picture.dataset.style=look.key;picture.classList.add('is-open');picture.setAttribute('role','img');picture.setAttribute('aria-label','已開啟的'+look.name);
        discovery.append(el('small','ptr-location',record.mapName||'山道遺物'),picture,el('h4','',look.name),el('p','','沿路拾得的箱匣，\n記下這一回的收穫。'),el('span','ptr-seal','結果已保存'));
        page.append(el('small','ptr-eyebrow','尋寶所得'),el('h3','',{reward:'箱中有所得',empty:'這次是個空箱',penalty:'機關觸發！'}[record.type]||'開箱紀錄'));
        page.append(el('p','ptr-subtitle',record.type==='reward'?`本次尋得 ${record.rewards.length} 項物資`:'本次開箱已結算，不會再次扣除或發放。'));
        if(record.type==='reward'){
            const list=el('div','ptr-reward-list');
            record.rewards.forEach((reward,index)=>{
                const item=reward.item,equipment=item&&isPlayerEquipment(item),grade=equipment?root.EquipmentRaritySystem.getGrade(item.rarity):null;
                const held=item&&s.held.some(entry=>String(entry.id)===String(item.id)),copy=el('span','ptr-reward-copy');
                copy.append(el('strong','',item?item.name:names[reward.material]||'材料'),el('small','',`${grade?grade.label:item?'補給道具':'製作材料'} · ${held?'待領取':item?'已結算':'已入材料庫'}`));
                const row=button('',()=>{inspected=index;render(host,notify);host.querySelector('.ptr-inspection')?.focus({preventScroll:true});host.querySelector('.ptr-inspection')?.scrollIntoView({block:'nearest'});});row.className='ptr-reward';row.dataset.rewardIndex=String(index);row.style.setProperty('--reward-color',grade?.color||'#889b74');row.setAttribute('aria-pressed',String(inspected===index));
                row.append(rewardArt(reward),copy,el('b','ptr-quantity',`×${item?item.quantity||1:reward.quantity}`),el('span','ptr-chevron','›'));list.append(row);
            });page.append(list);
            if(record.rewards[inspected])page.append(inspectReward(record.rewards[inspected]));
            page.append(el('p','ptr-footnote','點選物品查看效果。裝備與道具依自動整備規則處理，未能收納的物品保留待領。'));
        }else{
            const outcome=el('div','ptr-outcome');outcome.dataset.result=record.type;
            if(record.type==='penalty')outcome.append(el('b','',`−${record.penalty.actual??record.penalty.amount}`),el('strong','',`${stats[record.penalty.stat]}損失`),el('p','',describe(record)));
            else outcome.append(el('b','','—'),el('strong','','沒有獲得物品'),el('p','','箱裡空空如也，沒有任何損失。'));page.append(outcome);
        }
        book.append(discovery,page);host.append(book);
    }
    function render(container,feedback){
        host=container;notify=feedback;const s=gameState.pixelTreasure;host.replaceChildren();host.classList.add('ptr-ledger');
        // 開箱演出只播一次；之後重繪同一筆結果直接顯示完成畫面。
        const play=revealing;revealing=false;
        const focus=s&&(s.pending||selected&&!s.opened[selected.id]&&selected),record=s&&(s.history.find(r=>r.id===receiptId)||(!focus?s.history[0]:null));
        if(focus||record&&receiptId&&!root.PixelServiceAccess?.hasService('treasure')){renderStage(s,focus,record,play);notify(lastError);return;}
        const head=el('header','ptr-heading');head.tabIndex=-1;head.append(el('h3','','尋寶鑑定冊'),el('p','',label(s)));host.append(head);
        if(!s){host.append(el('p','','請先回到地圖開始尋寶。'));return;}
        if(record)renderBook(s,record);
        const held=el('section','ptr-held');held.append(el('h4','',`待領取 · ${s.held.length} 項`),el('p','','待領物品持續保留，於山海書院辦理領取；領取時依自動整備設定處理。'));
        for(const r of s.held){const row=el('article','ptr-item');row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(r.item),'物'),el('span','',r.item.name+' ×'+(r.item.quantity||1)),button('領取',()=>claim(r.id)));row.lastChild.disabled=!!s.pending||!root.PixelServiceAccess?.hasService('treasure');held.append(row);}host.append(held);
        if(root.PixelServiceAccess?.hasService('treasure')){
            const log=el('section','ptr-history');log.append(el('h4','','最近開箱'));if(!s.history.length)log.append(el('p','','尚無開箱紀錄。'));
            for(const r of s.history){const card=el('article','ptr-record');card.dataset.result=r.type;card.append(el('strong','',r.mapName+' · '+({reward:'尋得物資',empty:'空箱',penalty:'陷阱'}[r.type])),el('small','',root.PixelCountdown.ago(r.createdAt)+' · 開箱等級 '+r.level),el('p','',describe(r)));const view=button('查看紀錄',()=>{receiptId=r.id;inspected=-1;render(host,notify);host.scrollTop=0;});card.append(view);log.append(card);}host.append(log);
        }
        notify(lastError);head.focus({preventScroll:true});
    }
    function handleKey(e){if(root.PixelChestStage.handleKey(e,host))return;const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!step||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('.pvp-pager'))return;const buttons=[...(host.querySelector('.pcs-sheet')||host).querySelectorAll('button:enabled')].filter(n=>!n.closest('.pvp-pager')),index=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(Math.max(-1,index)+step+buttons.length)%buttons.length]?.focus();}
    root.PixelTreasure={sync,boxes,open,draw,render,handleKey,label,settle,dismiss(){selected=null;receiptId=null;inspected=-1;},get interacting(){return !!gameState.pixelTreasure?.pending||!!selected&&near(selected);},get pending(){return !!gameState.pixelTreasure?.pending;},get deferring(){return busy;}};
})(window);
