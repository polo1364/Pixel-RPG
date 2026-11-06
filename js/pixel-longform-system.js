(function(root){
    'use strict';
    const D=root.PixelLongformData||(typeof require==='function'?require('./pixel-longform-data.js'):null);
    const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
    function campaign(state){return D.campaigns.find(c=>c.className===state?.player?.class)||null;}
    function unlocked(state){const c=campaign(state);return !!c&&[...(state.pixelStory?.completed||[]),...(state.pixelStory?.claimed||[])].includes(c.id+'.ch10');}
    function record(state){const value=state?.pixelStory?.longform;return value?.version===1&&value.campaignId===campaign(state)?.id?value:{version:1,campaignId:campaign(state)?.id,quests:{},receipts:{}};}
    function quest(state,id){return campaign(state)?.quests.find(q=>q.id===id)||null;}
    function contacts(state,id){const c=campaign(state),q=quest(state,id);if(!c||!q)return [];const maps=[...new Set([q.originId,c.volumes[q.volume-1].regionId])].filter(id=>id!==c.startMap);return [{npcId:c.start,mapId:c.startMap},...maps.map(mapId=>({npcId:'gatekeeper:'+mapId+':longform',mapId,gate:true}))];}
    function priorOutcome(state,id){const q=quest(state,id),previous=q?.prerequisite&&quest(state,q.prerequisite);if(!previous)return null;const decision=previous.steps.find(n=>n.id===previous.decisionId),choice=decision?.options.find(o=>o.id===record(state).quests?.[previous.id]?.choices?.[decision.id]);return choice?{questId:previous.id,title:previous.title,...choice}:null;}
    function view(state,id){
        const c=campaign(state);if(!c)return null;const saved=record(state),q=id?quest(state,id):c.quests.find(q=>q.kind==='main'&&!saved.quests?.[q.id]?.complete);
        if(!q)return null;const r=saved.quests?.[q.id]||{};let step=0,error=null;
        if(r.complete===true)step=q.steps.length;
        else if(own(r,'cursorId')){step=q.steps.findIndex(n=>n.id===r.cursorId);if(step<0)error='事件游標無法辨識，請保留存檔並重新載入相符版本。';}
        else if(r.accepted===true){const legacyStep=Number.isInteger(r.step)?r.step:0;step=q.steps.findIndex(n=>n.id===q.legacyStepIds[legacyStep]);if(step<0)error='舊事件進度無法辨識，請保留存檔以便恢復。';}
        const prerequisite=q.prerequisite&&!saved.quests?.[q.prerequisite]?.complete;
        return {campaign:c,quest:q,record:r,step,node:error?null:q.steps[step]||null,error,accepted:r.accepted===true,complete:r.complete===true,locked:!unlocked(state)||!!prerequisite};
    }
    function action(state,id,event){
        const v=view(state,id);if(!v||v.locked||v.complete||v.error)return false;
        if(!v.accepted)return event.type==='accept';
        const n=v.node;return !!n&&event.nodeId===n.id&&event.type===n.type;
    }
    function apply(state,event){
        if(!event||!action(state,event.questId,event))return false;
        const v=view(state,event.questId),saved=record(state),old=v.record,n=v.node;
        if(event.type!=='accept'){
            if(event.mapId!==n.mapId||event.targetId!==n.targetId)return false;
            if(n.requiresEvidence?.some(id=>old.evidence?.[id]!==true))return false;
            if(n.type==='deduce'&&event.answer!==n.answer)return false;
            if(n.type==='choice'&&!n.options.some(o=>o.id===event.choice))return false;
            if(n.type==='battle'&&(event.outcome!=='victory'||event.challengeKind!=='longform'||typeof event.receiptId!=='string'||!event.receiptId||own(saved.receipts,event.receiptId)))return false;
        }else if(!contacts(state,event.questId).some(p=>p.npcId===event.npcId&&p.mapId===event.mapId&&(!p.gate||state.pixelStory?.dialogue?.[p.npcId]===true)))return false;
        const next={...old,accepted:true,step:event.type==='accept'?0:v.step+1,evidence:{...old.evidence},choices:{...old.choices}};
        next.cursorId=qCursor(v.quest,next.step);
        if(n&&event.type!=='accept')next.events={...old.events,[n.id]:true};
        if(n?.evidenceId&&event.type!=='accept')next.evidence={...next.evidence,[n.evidenceId]:true};
        if(n?.type==='choice'&&event.type!=='accept')next.choices={...next.choices,[n.id]:event.choice};
        if(event.type==='report'){next.complete=true;next.cursorId=null;}
        const receipts={...saved.receipts,...(n?.type==='battle'&&event.type!=='accept'?{[event.receiptId]:{questId:event.questId,nodeId:n.id}}:{})};
        state.pixelStory={...state.pixelStory,longform:{...saved,version:1,campaignId:v.campaign.id,quests:{...saved.quests,[event.questId]:next},receipts}};
        return true;
    }
    function mapAccess(state,entry){const v=view(state,entry.questId);return !!v&&v.accepted&&!v.locked&&v.campaign.id===entry.campaignId;}
    function qCursor(q,step){return q.steps[step]?.id||null;}
    function lines(state,id){const v=view(state,id),n=v?.node;if(!n)return [];
        const decision=v.quest.steps.find(s=>s.id===n.decisionNode),chosen=decision?.options.find(o=>o.id===v.record.choices?.[decision.id]);
        if(chosen){
            if(n.linesByChoice)return [...n.lines,...n.linesByChoice[chosen.id]];
            if(n.id.startsWith(v.quest.id+'.deep-'))return [...n.lines];
            return n.type==='report'?[chosen.aftermath,...n.lines.filter(line=>!decision.options.some(o=>o.aftermath===line))]:[chosen.aftermath];
        }
        const prior=n.type==='talk'&&n.targetId==='voice-a'?priorOutcome(state,id):null;
        return prior?[`「${prior.title}」的具名記事記下了先前的決定。`,prior.aftermath,...n.lines]:n.lines;
    }
    const api={campaign,unlocked,record,quest,contacts,priorOutcome,view,apply,action,mapAccess,lines};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelLongformSystem=api;
})(typeof window!=='undefined'?window:globalThis);
