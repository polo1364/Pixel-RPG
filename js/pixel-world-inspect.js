(function(root){
    'use strict';
    // Read-only inspection. All actions still pass through the map's proximity checks.
    function create(panel,canvas,getState,activate){
        const card=document.createElement('section');card.id='pw-inspection';card.hidden=true;
        card.setAttribute('aria-label','地圖物件資訊');
        const heading=document.createElement('strong'),detail=document.createElement('p'),hint=document.createElement('small');
        const actions=document.createElement('div'),use=document.createElement('button'),close=document.createElement('button');
        use.type=close.type='button';close.textContent='關閉';close.setAttribute('aria-label','關閉物件資訊');
        actions.append(use,close);card.append(heading,detail,hint,actions);panel.append(card);
        let selected=null,pointer=null,pinned=false,mapId=null,lastText='';
        function clear(){const focused=card.contains(document.activeElement);selected=null;pointer=null;pinned=false;card.hidden=true;canvas.dataset.hover='';if(focused)canvas.focus({preventScroll:true});}
        close.onclick=clear;
        use.onclick=()=>{if(!selected)return;const s=getState();if(!s||s.blocked)return;activate(selected.kind,selected.item.id);clear();};
        function targets(s){return [
            ...(s.treasures||[]).map(item=>({kind:'treasure',item})),
            ...s.npcs.map(item=>({kind:'npc',item})),
            ...s.map.stations.map(item=>({kind:'station',item})),
            ...s.map.portals.map(item=>({kind:'portal',item})),
        ];}
        function hit(s,p){
            const box=canvas.getBoundingClientRect(),camera=root.PixelWorldData.camera(s.map,s.position,s.view.width,s.view.height,s.view.insetTop,s.view.avoid);
            const x=(p.x-box.left)*s.view.width/box.width+camera.x,y=(p.y-box.top)*s.view.height/box.height+camera.y;
            return targets(s).filter(t=>{
                const dx=x-(t.item.x+.5)*32,dy=y-(t.item.y+.5)*32;
                // NPCs include their nameplate; door art extends above its walk-in threshold.
                const top=t.kind==='npc'?-(t.item.figureHeight||48)-26:t.kind==='portal'?(t.item.door?-104:-90):-46;
                return Math.abs(dx)<(t.kind==='portal'&&t.item.door?48:32)&&dy>=top&&dy<=16;
            }).sort((a,b)=>Math.abs(y-(a.item.y+.5)*32)-Math.abs(y-(b.item.y+.5)*32))[0]||null;
        }
        const cooling=s=>root.PixelMapFeatures?.wait(root.PixelWorldBridge.state(),s.map.id)||0;
        function info(s,t){
            const n=t.item,d=Math.hypot(s.position.x-(n.x+.5)*32,s.position.y-(n.y+.5)*32);
            if(t.kind==='treasure')return {title:n.opened?'已開啟的寶箱':'路邊寶箱',detail:n.opened?'本輪已開啟，待領物品可從尋寶紀錄領取。':'可能有物資，也可能藏有陷阱。',hint:root.PixelTreasure.label()+(d<54?' · 可開啟':' · 距離過遠'),enabled:!n.opened&&d<54,label:'查看寶箱'};
            if(t.kind==='npc')return {title:n.name+' · '+n.role,detail:[root.PixelSidequests?.hint(n.id),root.PixelNPCData.serviceLabels[n.service],...(n.services||[]).map(v=>v[1]),n.topics?.length?'生活話題':null].filter(Boolean).join(' · ')||(n.interaction==='觀察'?'觀察生靈、輕聲招呼':'交談、打聽近況與故事線索'),hint:d<58?'可'+(n.interaction||'交談'):'距離過遠',enabled:d<58,label:n.interaction||'交談'};
            if(t.kind==='station')return {title:n.label,detail:n.service==='feature'?'此地特有的景物。每次互動後要等 30 分鐘，每天第一次可得少量素材。':n.service==='rest'?'青禾村客舍免費回滿氣血；每天第一次另回 30 點體力。':n.service==='rest-pending'?'此處僅提供住宿登記，不提供休養。':'行旅設施',hint:n.service==='feature'&&cooling(s)?root.PixelMapFeatures.waitText(cooling(s))+'後可再互動':d<54?'可使用':'距離過遠',enabled:d<54&&!(n.service==='feature'&&cooling(s)),label:n.verb||'互動'};
            if(n.group==='travel')return {title:n.label,detail:`先完整交談並開通當地守陣人的法陣。只通往已開通據點，最短道路每段 ${root.PixelTravel.RATE} 靈石；迭代後重新開通。`,hint:'行旅法陣',enabled:false,label:'走入法陣'};
            if(n.guardId&&!root.PixelGatekeepers.unlocked(root.PixelWorldBridge.state(),n.guardId))return {title:n.label,detail:`當地守門人：${n.guardName}。完成交談並保存後啟用這座法陣，迭代後重新交談。`,hint:'尚未啟用 · 請先拜訪守門人',enabled:false,label:'先與守門人交談'};
            if(n.group==='longform')return {title:'傳送陣',detail:`選擇目前已解鎖的地圖，每段路程 ${root.PixelTravel.RATE} 靈石；清單會顯示各目的地費用。`,hint:'選擇目的地後確認傳送',enabled:false,label:'走入傳送陣'};
            const destination=n.target?s.catalog.get(n.target):null;
            const status=destination?s.access(destination):null;
            const occupants=destination?.kind==='interior'?s.npcsFor(n.target).map(v=>v.name).join('、'):'';
            return {title:n.label,detail:occupants?'屋內：'+occupants:n.landmark?.caption||(n.group?'試煉入口':`前往${destination?.name||'另一處地圖'}，入口已開放。`),hint:status&&!status.allowed?status.reason:'入口已開放',enabled:false,label:'走入即可進入'};
        }
        function show(s){
            const v=info(s,selected),signature=JSON.stringify(v);
            if(signature!==lastText){heading.textContent=v.title;detail.textContent=v.detail;hint.textContent=v.hint;use.textContent=v.label;use.disabled=!v.enabled;lastText=signature;}
            card.hidden=false;card.dataset.kind=selected.kind;card.dataset.target=selected.item.id;
            actions.hidden=!pinned;card.classList.toggle('is-pinned',pinned);
            if(!pinned&&pointer){
                const bounds=panel.getBoundingClientRect();
                card.style.left=Math.max(8,Math.min(pointer.x-bounds.left+16,bounds.width-card.offsetWidth-8))+'px';
                card.style.top=Math.max(8,Math.min(pointer.y-bounds.top+16,bounds.height-card.offsetHeight-8))+'px';
            }else{card.style.removeProperty('left');card.style.removeProperty('top');}
        }
        canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||pinned)return;const s=getState();if(!s||s.blocked)return;pointer={x:e.clientX,y:e.clientY};selected=hit(s,pointer);if(selected)show(s);else card.hidden=true;canvas.dataset.hover=selected?selected.kind:'';});
        canvas.addEventListener('pointerleave',()=>{if(!pinned)clear();});
        canvas.addEventListener('click',e=>{const s=getState();if(!s||s.blocked)return;const t=hit(s,{x:e.clientX,y:e.clientY});if(!t){clear();return;}selected=t;pinned=true;pointer=null;show(s);(use.disabled?close:use).focus({preventScroll:true});});
        window.addEventListener('blur',clear);
        document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
        function nearby(){const s=getState();if(!s||s.blocked)return;selected=targets(s).find(t=>t.kind==='treasure'&&t.item.id===s.nearTreasure?.id)||targets(s).find(t=>t.item===s.nearNpc)||targets(s).find(t=>t.item===s.nearStation)||targets(s).find(t=>t.item===s.near);if(selected){pinned=true;pointer=null;show(s);(use.disabled?close:use).focus({preventScroll:true});}}
        function update(ctx){
            const s=getState();if(!s||s.blocked||s.moving||s.map.id!==mapId){clear();mapId=s?.map.id;return;}
            if(!selected)return;
            if(selected.kind==='treasure'){const current=targets(s).find(t=>t.kind==='treasure'&&t.item.id===selected.item.id);if(!current){clear();return;}selected=current;}
            if(pointer){selected=hit(s,pointer);if(!selected){clear();return;}}
            show(s);
        }
        function targetAt(p){const s=getState();return s&&!s.blocked?hit(s,p):null;}
        return {update,clear,nearby,targetAt,get active(){return !card.hidden;}};
    }
    root.PixelWorldInspect={create};
})(window);
