(function(root){
    'use strict';
    const id='short-rice',title='少了半袋的米',memento='青禾客舍謝箋';
    const people={innkeeper:'interior/village/inn','inn-helper':'interior/village/inn','parcel-carrier':'village','shortweight-vendor':'town'};
    const clues={
        'inn-helper':{name:'收貨時的秤記',text:'禾小春當著客人的面秤過米，只有五斤；袋口的紅繩沒有拆過。'},
        'parcel-carrier':{name:'貨郎的運單',text:'阿篷帶來的運單寫著五斤，米袋未曾開封；禾嫂手上的收條卻寫十斤。'},
    };
    function view(state){
        const raw=state.pixelStory?.sideQuests?.[id]||{};
        const complete=raw.complete===true,accepted=complete||raw.accepted===true;
        const evidence=accepted?Object.keys(clues).filter(key=>Array.isArray(raw.clues)&&raw.clues.includes(key)):[];
        const resolved=complete||(accepted&&evidence.length===2&&raw.resolved===true);
        return {accepted,clues:evidence,resolved,complete,response:[0,1].includes(raw.response)?raw.response:null};
    }
    function action(state,npcId){const v=view(state);if(v.complete)return null;
        if(npcId==='innkeeper')return !v.accepted?'accept':v.resolved?'claim':null;
        if(v.accepted&&Object.hasOwn(clues,npcId)&&!v.clues.includes(npcId))return 'clue';
        if(npcId==='shortweight-vendor'&&v.clues.length===2&&!v.resolved)return 'confront';return null;
    }
    function apply(state,event){
        if(event.questId!==id||event.mapId!==people[event.npcId]||!action(state,event.npcId)||action(state,event.npcId)!==event.type)return false;
        if(event.type==='confront'&&![0,1].includes(event.choice))return false;
        const v=view(state),next={...v};
        if(event.type==='accept')next.accepted=true;
        if(event.type==='clue')next.clues=[...v.clues,event.npcId];
        if(event.type==='confront'){next.resolved=true;next.response=event.choice;}
        if(event.type==='claim')next.complete=true;
        const story=state.pixelStory||{};
        state.pixelStory={...story,sideQuests:{...story.sideQuests,[id]:next}};return true;
    }
    const api={id,title,memento,people,clues,view,action,apply};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelSidequestSystem=api;
})(typeof window!=='undefined'?window:globalThis);
