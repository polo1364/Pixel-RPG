(function(root){
    'use strict';
    const groups={
        inn:['character','bag','stats','offline'],forge:['workshop','forging','artifacts','autoGear'],herbs:['shop','alchemy','heart'],
        cultivation:['skills','techniques','talents','builds','enlightenment','cultivation','roots','destiny','iteration'],
        commissions:['quests','story','sidequests','longform','daily','journal'],collection:['shards','cards','sets','whereabouts'],
        sanctuary:['companions','pets','mounts'],archive:['codex','achievements','titles','treasure'],travel:['atlas','dungeons','timeDungeons','elements','tower'],
    };
    const labels={inn:'客舍',forge:'百煉工坊',herbs:'百草藥鋪',cultivation:'修行院',commissions:'委託所',collection:'藏珍閣',sanctuary:'靈獸苑',archive:'山海書院',travel:'行旅驛站'};
    const settings=new Set(['supplies','autoGearSettings']);
    const personal=new Set(['character','bag','stats']);
    let session=null;
    const world=()=>root.PixelWorld?.getSnapshot();
    const state=()=>{const s=root.PixelWorldBridge?.state();return [root.PixelSlotsUI?.slots()?.activeId||'',s?.player?.class||'',s?.player?.name||''].join(':');};
    const groupFor=feature=>Object.keys(groups).find(key=>groups[key].includes(feature));
    function clear(){session=null;}
    function live(){
        if(!session)return false;
        const w=world();
        if(!w?.active||w.mapId!==session.mapId||state()!==session.state){clear();return false;}
        if(session.kind==='continuation')return true;
        const npc=root.PixelLife?.npcs(w.mapId).find(n=>n.id===session.npcId);
        if(!npc||Math.hypot(w.position.x-(npc.x+.5)*32,w.position.y-(npc.y+.5)*32)>=58){clear();return false;}
        return true;
    }
    function begin(npc){
        clear();const w=world();npc=w?.active&&npc?root.PixelLife?.npcs(w.mapId).find(n=>n.id===npc.id):null;
        if(!w?.active||!npc||Math.hypot(w.position.x-(npc.x+.5)*32,w.position.y-(npc.y+.5)*32)>=58)return false;
        const allowed=Array.isArray(npc.services)?npc.services.map(s=>Array.isArray(s)?s[0]:s):groups[npc.serviceGroup]||[];
        const pages=allowed.filter(p=>groups[npc.serviceGroup]?.includes(p));
        if(npc.service==='curios')pages.push('curios');
        // Element realm merchants keep their original local merchant interface.
        if(npc.service==='elements'&&!npc.serviceGroup)pages.push('elements');
        session={kind:'npc',npcId:npc.id,mapId:w.mapId,state:state(),pages:new Set(pages)};
        return true;
    }
    function can(feature){
        if(settings.has(feature)||personal.has(feature))return !!world()?.active;
        if(feature==='treasure'&&root.PixelTreasure?.interacting)return true;
        return live()&&session.pages.has(feature);
    }
    function contact(feature){
        if(feature==='curios'||feature==='whereabouts')return '奇物交易需找到雲遊商人本人。今日行蹤：'+(root.PixelLife?.curiosVisit()?.name||'請向藏珍閣詢問')+'。';
        const group=groupFor(feature),w=world();const local=w?.active&&root.PixelLife?.npcs(w.mapId).find(n=>n.serviceGroup===group&&(n.services||[]).some(s=>(Array.isArray(s)?s[0]:s)===feature));
        if(local)return `請靠近${local.name}（${local.role||labels[group]}）交談後辦理。`;
        const settlement=root.PixelVillageDesigns?.settlements.find(s=>s.mapId===w?.mapId||s.buildings.some(b=>b.roomId===w?.mapId));
        const building=root.PixelVillageDesigns?.buildingFor(settlement?.mapId||w?.mapId,group),provider=building&&root.PixelLife?.npcs(building.roomId).find(n=>n.serviceGroup===group);
        return `請前往${building?.name||labels[group]||'對應館舍'}${provider?'找'+provider.name:''}，靠近館內服務人物交談後辦理。`;
    }
    function requireAccess(feature){
        if(can(feature))return true;
        const text=contact(feature);root.PixelWorld?.message(text);
        for(const id of ['pj-notice','pl-feedback']){const n=root.document?.getElementById(id);if(n)n.textContent=text;}
        return false;
    }
    function withContinuation(feature,action){
        const w=world();if(!w?.active)return false;
        session={kind:'continuation',mapId:w.mapId,state:state(),pages:new Set([feature])};
        return action();
    }
    root.PixelServiceAccess={groups,hasService:feature=>live()&&session.kind==='npc'&&session.pages.has(feature),begin,can,require:requireAccess,contact,clear,withContinuation,get provider(){return live()?session.npcId||null:null;}};
})(window);
