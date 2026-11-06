(function (root) {
    'use strict';
    const S = root.PixelSettlements || require('./pixel-settlements.js');
    const RATE = 100;
    function unlocked(state,id) {
        return !!S.node(id) && state?.pixelStory?.dialogue?.[S.guardId(id)] === true;
    }
    function reset(state) {
        if (!state.pixelStory?.dialogue) return;
        for (const n of S.nodes) delete state.pixelStory.dialogue[S.guardId(n.id)];
    }
    // Only outdoor roads count. Rooms, challenge exits and arrays never shorten fares.
    function route(catalog,source,target) {
        if (!S.node(source) || !S.node(target)) return null;
        const graph = new Map(catalog.sources.regions.map(r=>[r.id,[]]));
        for (let i=1;i<catalog.sources.regions.length;i++) {
            const a=catalog.sources.regions[i-1].id,b=catalog.sources.regions[i].id;
            graph.get(a).push(b); graph.get(b).push(a);
        }
        for (const n of S.nodes) {
            if (!graph.has(n.region) || !catalog.get(n.id)) continue;
            graph.set(n.id,[n.region]); graph.get(n.region).push(n.id);
        }
        const queue=[[source]],seen=new Set([source]);
        for (let i=0;i<queue.length;i++) {
            const path=queue[i],last=path[path.length-1];
            if (last===target) return path;
            for (const next of graph.get(last)||[]) {
                if (!seen.has(next)) { seen.add(next); queue.push([...path,next]); }
            }
        }
        return null;
    }
    function quote(state,catalog,context,source,target,checkAccess) {
        const no=reason=>({allowed:false,reason});
        if (!S.node(source) || !S.node(target)) return no('法陣據點不存在');
        if (!unlocked(state,source)) return no('請先完成當地守陣人對話，開通這一世的法陣');
        if (source===target) return no('你已在此處');
        if (!unlocked(state,target)) return no(`尚未完成${S.node(target).name}守陣人對話`);
        const access=checkAccess(catalog.get(target),state,context);
        if (!access.allowed) return no(access.reason);
        const path=route(catalog,source,target);
        if (!path) return no('道路尚未連通，不能估算傳送距離');
        const distance=path.length-1,cost=distance*RATE,gold=state.player?.gold;
        if (!Number.isFinite(gold) || gold<cost) return {allowed:false,reason:`靈石不足（需要 ${cost}）`,distance,cost,path};
        return {allowed:true,reason:`${distance} 段道路 · ${cost} 靈石`,distance,cost,path};
    }
    const mapGraphs=new WeakMap();
    function destinationRoute(catalog,source,target){
        let graph=mapGraphs.get(catalog);
        if(!graph){
            graph=new Map();
            const connect=(a,b)=>{if(!graph.has(a))graph.set(a,new Set());if(!graph.has(b))graph.set(b,new Set());graph.get(a).add(b);graph.get(b).add(a);};
            const D=root.PixelWorldData||require('./pixel-world-data.js');
            for(const entry of catalog.entries){
                if(entry.parentId)connect(entry.id,entry.parentId);
                if(!['town','village','region'].includes(entry.kind))continue;
                for(const portal of D.makeMap(entry,catalog).portals){
                    if(portal.target)connect(entry.id,portal.target);
                    else if(portal.group&&portal.group!=='longform'&&portal.group!=='travel'){
                        const [kind,sourceId]=portal.group.split(':');
                        for(const destination of catalog.entries.filter(e=>e.kind===kind&&(!sourceId||e.sourceId===sourceId)))connect(entry.id,destination.id);
                    }
                }
            }
            mapGraphs.set(catalog,graph);
        }
        const normalize=id=>catalog.get(id)?.kind==='endless'?'endless/1':id;
        // Accepted investigation rooms are dynamic catalogue entries with an outdoor origin.
        const neighbors=id=>{const entry=catalog.get(id);return entry?.chronicle?[entry.parentId]:[...(graph.get(normalize(id))||[]),...(catalog.get(target)?.chronicle&&catalog.get(target).parentId===id?[target]:[])];};
        const queue=[[source]],seen=new Set([normalize(source)]);
        for(let i=0;i<queue.length;i++){
            const path=queue[i],last=path.at(-1);if(normalize(last)===normalize(target))return [...path.slice(0,-1),target];
            for(const next of neighbors(last))if(!seen.has(normalize(next))){seen.add(normalize(next));queue.push([...path,next]);}
        }
        return null;
    }
    function destinationQuote(state,catalog,context,source,target,checkAccess){
        if(source===target)return {allowed:false,reason:'你已在此處'};
        const status=checkAccess(catalog.get(target),state,context);if(!status.allowed)return status;
        const path=destinationRoute(catalog,source,target);if(!path)return {allowed:false,reason:'道路尚未連通'};
        const distance=path.length-1,cost=distance*RATE,allowed=Number.isFinite(state.player?.gold)&&state.player.gold>=cost;
        return {allowed,reason:allowed?`${distance} 段路程 · ${cost} 靈石`:`靈石不足（需要 ${cost}）`,distance,cost,path};
    }
    const api={RATE,unlocked,reset,route,quote,destinationRoute,destinationQuote};
    if (typeof module==='object' && module.exports) module.exports=api;
    root.PixelTravel=api;
})(typeof window!=='undefined'?window:globalThis);
