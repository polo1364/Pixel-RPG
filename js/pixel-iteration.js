(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    let host,notify,pending=null,busy=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2)action();};return b;}
    function reset(){pending=null;}
    function retained(){const items=(gameState.inventory||[]).filter(i=>i?.isReincarnation);for(const item of Object.values(gameState.player.equipment||{}))if(item?.isReincarnation&&!items.some(i=>i.id===item.id))items.push(item);return items;}
    function preview(){const p=gameState.player,it=gameState.iteration;return {requirements:getIterationRequirementStatus(),count:(it.count||0)+1,ip:calculateIterationPoints(),rate:getShardRetentionRate(),shards:Math.floor((p.shards||0)*getShardRetentionRate()),gold:200+(ITERATION_TALENTS.resource.talents.startGold.effect(Number(it.talents?.startGold)||0).startGold||0),retained:retained()};}
    function signature(){return JSON.stringify([gameState.player.class,gameState.player.name,gameState.player.level,gameState.player.gold,gameState.player.shards,gameState.player.equipment,gameState.player.pendingEquipmentReturns,gameState.inventory,gameState.iteration,gameState.stats.kills,gameState.stats.legendaryItems,gameState.maxInventory]);}
    function blocked(){return !!(root.PixelBattle?.active||isBattleInProgress||gameState.endlessMode?.active);}
    function render(container=host,feedback=notify){
        host=container;notify=feedback;host.replaceChildren();host.classList.add('pi-iteration');const v=preview();
        const head=el('header','pi-heading'),text=el('div');text.append(el('small','','十境歸一 / 再啟行旅'),el('h3','','迭代輪迴'),el('p','',`第 ${v.count} 次輪迴 · ${gameState.player.name}`));head.append(text,root.PixelUIArt.hero('iteration'));host.append(head);
        const last=gameState.pixelIteration;if(last&&Number(last.count)===Number(gameState.iteration.count)){const receipt=el('section','pi-receipt');receipt.append(el('strong','',`第 ${last.count} 次迭代已保存`),el('p','',`獲得 ${last.ip} 迭代點；保留 ${last.shards} 裝備碎片；迭代寶箱已交付。`),el('small','','此為上次紀錄，重開頁面不會再次發獎。'));host.append(receipt);}
        const columns=el('div','pi-columns'),gate=el('section','pi-gate');gate.append(root.PixelUIArt.atlas('iteration',11,'迭'),el('h4','','此世修行'),el('p','',`等級 ${v.requirements.level} / ${v.requirements.targetLevel}`),el('p','',`十境魔尊 ${v.requirements.completedBossCount} / ${v.requirements.totalBossCount}`));const regions=el('ul','pi-regions');for(const region of root.RegionWorldSystem.regions){const done=(gameState.iteration.completedBosses||[]).includes(region.id);regions.append(el('li',done?'is-complete':'',`${done?'✓':'○'} ${region.name}`));}gate.append(regions,el('small','','需符合等級與魔尊討伐條件；每次迭代後重新累積。'));columns.append(gate);
        const ledger=el('section','pi-ledger');ledger.append(el('h4','','下一世所得'));const gains=el('div','pi-gains');for(const [label,value,cell]of [['迭代點',`+${v.ip}`,4],['裝備碎片',`${v.shards}`,3],['起始靈石',`${v.gold}`,6]]){const card=el('div');card.append(root.PixelUIArt.atlas('iteration',cell,'迭'),el('small','',label),el('strong','',value));gains.append(card);}ledger.append(gains,el('p','pi-formula',`迭代點＝10＋擊殺 ${gameState.stats.kills||0} ÷ 1000＋傳說掉落 ${gameState.stats.legendaryItems||0} ÷ 10＋裝備碎片 ${gameState.player.shards||0} ÷ 5000（各項向下取整）。`),el('p','pi-formula',`裝備碎片保留 ${Math.round(v.rate*100)}%；起始靈石包含天賦加成。另得迭代寶箱 ×1，從行囊開啟。`));
        const changes=el('div','pi-changes');for(const [title,lines]of [['重置',['等級回到 1、歷練歸零；靈石改為上方起始值。','一般行囊物品清除，包括未開寶箱、禮包及藥品；所有裝備欄清空。','區域回到青雲山麓起點，魔尊、探索進度及連勝歸零；人物回青禾村。','本輪擊殺、物品、傳說掉落與當前連勝統計歸零。','所有行旅法陣及道路／副本入口關閉，須再與當地守陣人或守門人交談啟用。']],['保留',['職業、姓名、出生技能、技能成長、職業天賦點數及配點。','修仙、靈根、功法、心境、法寶、天賦與流派。','旅伴、靈獸、卡牌、材料、收藏、稱號、成就及委託。','副本與無盡塔紀錄、區域難度設定、已完成故事與領獎記錄。',`輪迴裝備 ${v.retained.length} 件收回行囊；既有待取裝備保留。`]]]){const box=el('section');box.append(el('h4','',title));const list=el('ul');for(const line of lines)list.append(el('li','',line));box.append(list);changes.append(box);}ledger.append(changes);columns.append(ledger);host.append(columns);
        if(v.retained.length){const gear=el('details','pi-gear');gear.append(el('summary','',`查看將保留的輪迴裝備（${v.retained.length}）`));const items=el('div');for(const item of v.retained){const row=el('p');row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'器'),el('span','',item.name));items.append(row);}gear.append(items);host.append(gear);}
        const actions=el('nav','pi-actions');const proceed=button('查看最終確認',()=>{pending=signature();notify('');render();host.querySelector('.pi-confirm button').focus();},'pj-primary');proceed.disabled=!v.requirements.canIterate||blocked();actions.append(proceed,button('天賦命盤',()=>root.PixelJourney.open('talents')),button('輪迴套裝收藏',()=>root.PixelJourney.open('sets')));host.append(actions);if(!v.requirements.canIterate)host.append(el('p','pi-hint','尚未符合本輪等級或十境魔尊條件，可先查看保留與重置項目。'));if(blocked())host.append(el('p','pi-hint','請先結束戰鬥或離開本次登塔。'));
        if(pending){host.querySelectorAll('button').forEach(b=>b.disabled=true);const confirm=el('section','pi-confirm');confirm.append(el('h4','','確定結束這一世修行？'),el('p','',`等級 ${v.requirements.level} → 1；獲得 ${v.ip} 迭代點、保留 ${v.shards} 裝備碎片。一般行囊及裝備將清除，只有輪迴裝備保留。保存成功後不能撤銷。`),button('確認迭代並保存',execute,'pj-primary'),button('取消，繼續此世',()=>{pending=null;render();host.querySelector('.pi-actions button').focus();}));host.append(confirm);confirm.scrollIntoView({block:'nearest'});}
    }
    function execute(){
        if(busy||!pending)return;const expected=pending;pending=null;
        if(blocked()||!getIterationRequirementStatus().canIterate){render();notify('目前不能迭代，請先結束挑戰並確認資格。');return;}
        if(expected!==signature()){render();notify('等級、資源或裝備已變動，請重新確認。');return;}
        root.PixelWorld?.capturePosition();const before=JSON.stringify(gameState),v=preview();let message='',committed=false;busy=true;
        try{
            const sound=captureSound(()=>{
            confirmIteration({native:true});if(gameState.iteration.count!==v.count)throw Error('迭代條件已改變，尚未保存。');
            const D=root.PixelWorldData,catalog=D.createCatalog(root.PixelWorldBridge.sources()),map=D.makeMap(catalog.get('village'),catalog);
            gameState.pixelWorld={version:1,mapId:'village',position:{x:(map.spawn.x+.5)*D.TILE,y:(map.spawn.y+.5)*D.TILE},facing:'down',spawnId:'village',returnAnchor:null};
            gameState.pixelIteration={count:v.count,ip:v.ip,shards:v.shards,gold:v.gold,savedAt:Date.now()};
            root.PixelTravel.reset(gameState);
            root.PixelGatekeepers.reset(gameState);
            if(!persistGameSnapshot({recordOfflineTime:false,silent:true,iterationCommit:true}))throw Error('存檔失敗，角色、物品與迭代點數已還原，請重試。');
            });
            root.PixelAudio?.release(sound,'breakthrough');
            committed=true;message='迭代已保存，已回到青禾村。寶箱可從行囊開啟。';
        }catch(error){gameState=JSON.parse(before);recalculateStats();updateUI();updateEquipmentSlots();message=error.message;}
        finally{busy=false;}
        // Move the live actor only after the complete reset and reward were saved.
        if(committed){root.PixelWorld?.returnToVillage();root.PixelWorld?.resetEncounters();}
        render();notify(message);host.scrollTop=0;
    }
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const group=document.activeElement?.closest('.pi-actions,.pi-confirm'),step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];if(!group||!step)return;const nodes=[...group.querySelectorAll('button:enabled')],i=nodes.indexOf(document.activeElement);if(i<0)return;e.preventDefault();nodes[(i+step+nodes.length)%nodes.length]?.focus();}
    function openChest(id){
        if(busy||blocked())return;const item=gameState.inventory.find(i=>i.id===id&&i.subtype==='reincarnation_chest');if(!item)return;
        root.PixelWorld?.capturePosition();const before=JSON.stringify(gameState);let rewards,error;busy=true;
        try{const sound=captureSound(()=>{rewards=openReincarnationChest({native:true});const index=gameState.inventory.findIndex(i=>i.id===id);if(index<0)throw Error('寶箱狀態已改變，請重試。');gameState.inventory.splice(index,1);if(!persistGameSnapshot({recordOfflineTime:false,silent:true,iterationCommit:true}))throw Error('存檔失敗，寶箱與獎勵已還原。');});root.PixelAudio?.release(sound,'chest_open');}
        catch(e){gameState=JSON.parse(before);recalculateStats();updateUI();updateEquipmentSlots();error=e.message;}
        finally{busy=false;}
        if(error){root.PixelJourney.refresh();document.getElementById('pj-notice').textContent=error;return;}
        root.PixelJourney.rewards('迭代寶箱',rewards.map(text=>({text,path:text.includes('輪迴碎片')?'assets/items/reincarnation-shard.webp':text.includes('出生禮包')?'assets/shops/items/forging-material-chest.webp':''})),{chest:true});
    }
    root.PixelIteration={reset,render,handleKey,openChest,get deferring(){return busy;}};
})(window);
