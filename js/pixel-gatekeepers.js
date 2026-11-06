(function(root){
    'use strict';
    const PREFIX='gatekeeper:';
    const surnames={wood:'禾',jade:'沈',stone:'石',autumn:'葉',nether:'燈',cloud:'雲',ruin:'晏',star:'衡',court:'林',gold:'程',chaos:'潮',metal:'鍾',water:'江',fire:'赤',earth:'陶'};
    const names=['望南','望北','守渡','照歸','聽路','守橋','問風','知返','觀時','守階','引星','映川','青石','定衡','長燈'];
    const appearances=['guide','trainer','zhouyuan','yangong','qingwen','luoxuan','dugui','xuanheng'];
    const key=(mapId,portalId)=>`${PREFIX}${mapId}:${portalId}`;
    const merged={
        'gatekeeper:town:dungeon:exp':['exp','gold','equipment','material','boss'].map(k=>key('town','dungeon:'+k)),
        'gatekeeper:town:element:metal':['metal','wood','water','fire','earth'].map(k=>key('town','element:'+k)),
    };
    function eligible(map,p){return (map.entry.kind!=='interior'||map.entry.chronicle)&&!p.door&&!p.road&&p.group!=='travel';}
    function attach(map){
        let i=0;
        for(const p of map.portals.filter(p=>eligible(map,p))){
            p.guardId=key(map.id,p.id);p.guardName=(surnames[map.entry.theme]||'衛')+names[i++%names.length];
        }
        // Portal hints and the visible keeper must share the registered identity.
        for(const npc of guards(map))map.portals.find(p=>p.guardId===npc.id).guardName=npc.name;
        return map;
    }
    function guards(map){return map.portals.filter(p=>p.guardId).map((p,i)=>({
        id:p.guardId,name:p.guardName,role:p.id==='exit'?'回程法陣守門人':'法陣守門人',mapId:map.id,gatePortal:p.id,
        guardianFamily:map.entry.chronicle?`guardian:longform:${map.entry.campaignId}`:`guardian:${map.entry.theme}:${p.guardianGroup||p.group||map.entry.kind}:${p.id}`,
        x:p.x+(p.x<map.width/2?3:-3),y:p.y,art:`assets/pixel-npcs/${appearances[i%appearances.length]}.png`,
        lines:[`我在${map.entry.name}看守「${p.label}」這座法陣。先認清去處與回程，再向前走。`,
            p.group==='longform'?'這座傳送陣列出目前已解鎖的地圖，每段路程收取 100 靈石，確認目的地與費用後才會傳送。續作委託仍可向我詢問。':p.group?'這道入口會讓你選擇挑戰。等級、體力、次數與時辰條件照原來的規矩，交談不會扣費或開始戰鬥。':p.id==='exit'?'回程陣就在身旁。完成交談並啟用後，走入陣心即可離開；有來時位置便會送你回原處。':'這座法陣只連向標示的道路或樓層。完成交談只啟用當地入口，目的地的等級與進度條件仍會檢查。',
            '這一世的陣印要親自留下。按下完成交談、保存成功後才能使用；迭代後須再拜訪當地守門人。'],
    })).map(n=>root.PixelNPCIdentities?root.PixelNPCIdentities.decorate(n):n);}
    function unlocked(state,id){
        if(typeof id!=='string'||!id.startsWith(PREFIX))return false;
        const dialogue=state?.pixelStory?.dialogue;
        if(dialogue?.[id]===true)return true;
        // Preserve existing unlocks when the city consolidates five entrances into one.
        return (merged[id]||[]).some(key=>dialogue?.[key]===true);
    }
    function reset(state){for(const id of Object.keys(state.pixelStory?.dialogue||{}))if(id.startsWith(PREFIX))delete state.pixelStory.dialogue[id];}
    const api={PREFIX,key,eligible,attach,guards,unlocked,reset};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelGatekeepers=api;
})(typeof window!=='undefined'?window:globalThis);
