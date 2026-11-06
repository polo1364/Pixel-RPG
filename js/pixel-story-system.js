(function(root){
    'use strict';
    const data=typeof module==='object'&&module.exports?require('./pixel-story-data.js'):root.PixelStoryData;
    const inventory=typeof module==='object'&&module.exports?require('./inventory-utils.js'):root.InventoryUtils;
    function normalized(value){const s=value&&typeof value==='object'?value:{};return {...s,version:2,completed:Array.isArray(s.completed)?s.completed.slice():[],claimed:Array.isArray(s.claimed)?s.claimed.slice():[],dialogue:{...s.dialogue},chapters:{...s.chapters},mementos:{...s.mementos},rewardClaims:{...s.rewardClaims},tutorialRead:{...s.tutorialRead}};}
    function view(state,chapterId){
        const list=data.chaptersFor(state.player?.class),story=normalized(state.pixelStory);
        const done=id=>story.completed.includes(id)||story.claimed.includes(id);
        const route=chapterId?list.find(r=>r.chapterId===chapterId):list.find(r=>!done(r.chapterId))||list[list.length-1];if(!route)return null;
        const record=story.chapters[route.chapterId],complete=done(route.chapterId),locked=!!route.prerequisite&&!done(route.prerequisite);
        const started=!!record&&typeof record==='object',step=Number.isInteger(record?.step)?Math.max(0,Math.min(route.steps.length,record.step)):0;
        const target=complete||locked?null:!started||step>=route.steps.length?route.start:route.steps[step].npc||null;
        const targetMap=!started||step>=route.steps.length?route.mapId:route.steps[step].mapId||route.mapId;
        return {route,story,record,complete,locked,started,step,target,targetMap};
    }
    function apply(state,event){const v=view(state,event.chapterId);if(!v||v.complete||v.locked)return false;const {route,story}=v,id=route.chapterId;if(event.chapterId!==id)return false;
        if(event.type==='accept'&&!v.started&&event.npcId===route.start&&event.mapId===route.mapId&&Number.isInteger(event.choice)&&route.choices[event.choice])story.chapters[id]={step:0,choice:event.choice};
        else if(event.type==='talk'&&v.started&&event.mapId===v.targetMap&&route.steps[v.step]?.npc===event.npcId)story.chapters[id]={...v.record,step:v.step+1};
        else if(event.type==='victory'&&v.started&&route.steps[v.step]?.battle&&route.steps[v.step].regionId===event.regionId&&!event.challenge)story.chapters[id]={...v.record,step:v.step+1};
        else if(event.type==='claim'&&event.npcId===route.start&&event.mapId===route.mapId&&v.started&&v.step===route.steps.length){if(!story.completed.includes(id))story.completed.push(id);if(!story.claimed.includes(id))story.claimed.push(id);story.mementos[id]=route.memento;}
        else return false;
        state.pixelStory=story;return true;
    }
    function tutorialPhase(v){return v.complete?'report':!v.started?'start':v.step===v.route.steps.length?'report':v.route.steps[v.step]?.battle?'battle':'investigate';}
    function nextTutorial(state,chapterId){const v=view(state,chapterId);return !v||v.locked?null:v.route.tutorials.find(t=>t.phase===tutorialPhase(v)&&!v.story.tutorialRead[v.route.chapterId+':'+t.id])||null;}
    function readTutorial(state,chapterId,id){const v=view(state,chapterId);if(!v||v.locked||!v.route.tutorials.some(t=>t.id===id))return false;const key=chapterId+':'+id;if(v.story.tutorialRead[key])return false;state.pixelStory={...v.story,tutorialRead:{...v.story.tutorialRead,[key]:true}};return true;}
    function rewardText(reward){return [`靈石 ${reward.gold}`,...reward.supplies.map(s=>(s.kind==='hp'?'小回血丹':'小回氣丹')+' × '+s.quantity),...(reward.enhanceStone?[`強化石 × ${reward.enhanceStone}`]:[])].join('、');}
    // Prepare every stack on a copy before changing any resource or receipt.
    function grantReward(state,chapterId,createItem){const v=view(state,chapterId);if(!v||!v.complete||v.story.rewardClaims[chapterId]||typeof createItem!=='function')return false;
        const prepared=JSON.parse(JSON.stringify(state.inventory||[]));
        for(const supply of v.route.reward.supplies){const item=createItem(supply.kind,supply.quantity);if(!item||!inventory.addStackableItem(prepared,item,state.maxInventory||50).added)return false;}
        state.inventory=prepared;state.player.gold+=v.route.reward.gold;state.materials={...state.materials,enhanceStone:(state.materials?.enhanceStone||0)+v.route.reward.enhanceStone};
        state.pixelStory={...v.story,rewardClaims:{...v.story.rewardClaims,[chapterId]:true}};return true;
    }
    const api={view,apply,normalized,tutorialPhase,nextTutorial,readTutorial,rewardText,grantReward};if(typeof module==='object'&&module.exports)module.exports=api;root.PixelStorySystem=api;
})(typeof window!=='undefined'?window:globalThis);
