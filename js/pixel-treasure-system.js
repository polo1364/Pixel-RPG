(function(root){
    'use strict';
    // 每個遊戲日刷新一批；傳進來的 now 是實際遊玩累積的時間（遊戲時鐘的 played），不是現實時刻。
    const PERIOD=typeof GAME_DAY_MS==='number'?GAME_DAY_MS:3*60*60*1000, OFFSET=0;
    const epoch=now=>Math.floor((now+OFFSET)/PERIOD);
    const nextReset=value=>(value+1)*PERIOD-OFFSET;
    const hash=value=>{let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
    function random(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};}
    function group(entry){return entry.kind==='endless'?'endless':['dungeon','time','element'].includes(entry.kind)?entry.kind+'/'+entry.sourceId:entry.id;}
    // At most three chests per map, and never inside a building.
    const limit=entry=>entry.kind==='interior'?0:3;
    const STYLES=[{key:'stone',name:'青石玉璧匣'},{key:'bronze',name:'古銅饕餮鼎箱'},{key:'cloud',name:'烏木祥雲箱'},{key:'rattan',name:'行腳藤編箱'}];
    // The look follows the saved id, so it never changes, and neighbours on one map always differ.
    function style(id){const cut=String(id).lastIndexOf(':');return STYLES[(hash(String(id).slice(0,cut))%4+(Number(String(id).slice(cut+1))||0))%4];}
    function count(state,entry){return Math.floor(random(hash(state.seed+':'+state.epoch+':'+group(entry)))()*(limit(entry)+1));}
    function ensure(game,now,seed){
        let changed=false,s=game.pixelTreasure;
        if(!s){s=game.pixelTreasure={version:1,clock:'game',seed,epoch:epoch(now),maps:{},previous:{},opened:{},pending:null,held:[],history:[]};changed=true;}
        if(s.version!==1||!Number.isSafeInteger(s.epoch)||typeof s.seed!=='string'||!s.maps||!s.previous||!s.opened||!Array.isArray(s.held)||!Array.isArray(s.history))throw Error('尋寶存檔格式不正確，請恢復備份。');
        // 舊存檔的期別是現實的六小時制：現有寶箱留著，從目前的遊戲日重新起算。
        if(s.clock!=='game'){s.clock='game';s.epoch=epoch(now);changed=true;}
        if(!s.pending&&epoch(now)>s.epoch){s.previous=s.maps;s.maps={};s.opened={};s.epoch=epoch(now);changed=true;}
        return {state:s,changed};
    }
    function candidates(map,npcs,D){
        const key=p=>p.x+','+p.y,free=(x,y)=>D.canStand(map,(x+.5)*32,(y+.5)*32)&&npcs.every(n=>Math.hypot(x-n.x,y-n.y)*32>=20);
        const queue=[map.spawn],seen=new Set([key(map.spawn)]);
        for(let i=0;i<queue.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
            const x=queue[i].x+dx,y=queue[i].y+dy,k=x+','+y;if(!seen.has(k)&&free(x,y)){seen.add(k);queue.push({x,y});}
        }
        const avoid=[map.spawn,...map.portals,...(map.stations||[]),...npcs];
        return queue.filter(p=>free(p.x,p.y)&&avoid.every(n=>Math.hypot(n.x-p.x,n.y-p.y)>=3)
            &&!map.props.some(n=>Math.hypot(n.x-p.x,n.y-p.y)<(n.furniture?Math.max(n.w,n.h)/2+1:1.8))
            &&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has((p.x+dx)+','+(p.y+dy))));
    }
    function place(s,map,npcs,D){
        if(s.maps[map.id])return false;
        let pool=candidates(map,npcs,D),wanted=count(s,map.entry);
        const previous=new Set((s.previous[map.id]||[]).map(p=>p.x+','+p.y));
        const fresh=pool.filter(p=>!previous.has(p.x+','+p.y));if(fresh.length>=wanted)pool=fresh;
        const rng=random(hash(s.seed+':'+s.epoch+':positions:'+map.id));
        for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
        const picked=[];for(const p of pool){if(picked.length>=wanted)break;if(picked.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=3))picked.push(p);}
        s.maps[map.id]=picked.map((p,i)=>({...p,id:s.epoch+':'+group(map.entry)+':'+i}));return true;
    }
    function boxes(s,map){// Saves from before the limit may still hold a fourth chest or one indoors until the next refresh.
        return (s.maps[map.id]||[]).slice(0,limit(map.entry)).filter(p=>!s.opened[p.id]||s.opened[p.id]===map.id).map(p=>({...p,opened:!!s.opened[p.id],epoch:s.epoch}));}
    const tier=level=>level>=76?4:level>=51?3:level>=26?2:1;
    function outcome(s,box,player,makeEquipment,makeSupply){
        const rng=random(hash(s.seed+':outcome:'+box.id)),roll=rng();
        const result={id:box.id,epoch:box.epoch,level:player.level,type:roll<.5?'reward':roll<.75?'empty':'penalty',rewards:[]};
        if(result.type==='reward'){
            const n=1+Math.floor(rng()*3),t=tier(player.level);
            for(let i=0;i<n;i++){
                const kind=Math.floor(rng()*3);
                if(kind===0){const item=makeEquipment(rng);if(!item)throw Error('裝備生成失敗，寶箱尚未開啟。');result.rewards.push({kind:'item',item});}
                else if(kind===1){const index=rng()<.5?t-1:4+Math.min(2,t-1),quantity=1+Math.floor(rng()*2);result.rewards.push({kind:'item',item:makeSupply(index,quantity)});}
                else{const pool=t<3?['herb','iron']:['herb','iron','rare_herb','rare_metal'],material=pool[Math.floor(rng()*pool.length)];result.rewards.push({kind:'material',material,quantity:1+Math.floor(rng()*t)});}
            }
        }else if(result.type==='penalty'){
            const stat=['hp','ap','gold'][Math.floor(rng()*3)];result.penalty={stat,amount:stat==='hp'?Math.min(Math.max(0,player.hp-1),Math.ceil(player.maxHp*.1)):stat==='ap'?Math.min(Math.max(0,player.ap),5):Math.max(0,Math.min(Math.floor(player.gold*.02),200))};
        }
        return result;
    }
    const api={PERIOD,epoch,nextReset,hash,random,group,limit,STYLES,style,count,ensure,candidates,place,boxes,tier,outcome};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelTreasureSystem=api;
})(typeof window!=='undefined'?window:globalThis);
