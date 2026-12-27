(function(root){
    'use strict';
    let cachedState,cachedStory,cachedMounts,cachedClass,cachedMap,cachedSky,cached;
    function collect(state,mapId){
        const markers={};
        const add=(npcId,kind,symbol)=>{const list=markers[npcId]||(markers[npcId]=[]),old=list.find(m=>m.kind===kind);if(old){if(symbol==='?')old.symbol='?';}else list.push({kind,symbol,color:kind==='main'?'#f3c65b':'#80c9ed'});};
        const location=(id,map)=>root.PixelNPCData?.location(id,map)||map;
        const v=root.PixelStorySystem?.view(state);
        if(v&&!v.complete&&!v.locked&&(!v.started||v.step===v.route.steps.length)&&location(v.route.start,v.route.mapId)===mapId)add(v.route.start,'main',v.started?'?':'!');
        const side=root.PixelSidequestSystem;
        if(side)for(const [id,map]of Object.entries(side.people)){const type=side.action(state,id);if(map===mapId&&(type==='accept'||type==='claim'))add(id,'side',type==='claim'?'?':'!');}
        const long=root.PixelLongformSystem,c=long?.campaign(state);
        if(c&&long.unlocked(state))for(const q of c.quests){const view=long.view(state,q.id);if(view.locked||view.complete||view.error)continue;
            if(!view.accepted){for(const p of long.contacts(state,q.id))if(location(p.npcId,p.mapId)===mapId&&(!p.gate||state.pixelStory?.dialogue?.[p.npcId]===true))add(p.npcId,q.kind,'!');}
            else if(view.node?.type==='report'&&view.node.mapId===mapId)add(q.id+':'+view.node.targetId,q.kind,'?');
        }
        for(const m of root.PixelMounts?.getSnapshot(state,null).available || [])if(m.accepted && !m.owned && m.node?.type==='talk' && m.node.mapId===mapId)add(m.node.npcId,'side','?');
        // Weather errands carry their own pale colour: they leave with the sky.
        for(const [id,symbol]of Object.entries(root.PixelWeatherQuests?.marks(mapId)||{}))(markers[id] ||= []).push({kind:'weather',symbol,color:'#d9f1ff'});
        for(const list of Object.values(markers))list.sort((a,b)=>(a.kind==='main'?0:1)-(b.kind==='main'?0:1));
        return markers;
    }
    function forMap(state,mapId){const sky=JSON.stringify(root.PixelWeatherQuests?.marks(mapId)||{});if(sky!==cachedSky||cachedState!==state||cachedStory!==state.pixelStory||cachedMounts!==state.pixelMounts||cachedClass!==state.player?.class||cachedMap!==mapId){cached=collect(state,mapId);cachedState=state;cachedStory=state.pixelStory;cachedMounts=state.pixelMounts;cachedClass=state.player?.class;cachedMap=mapId;cachedSky=sky;}return cached;}
    root.PixelQuestMarkers={collect,forMap};
    if(typeof module==='object'&&module.exports)module.exports=root.PixelQuestMarkers;
})(typeof window!=='undefined'?window:globalThis);
