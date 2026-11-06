'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-longform-data'),S=require('../js/pixel-longform-system');
const expansions=require('../js/pixel-longform-investigations').cases;
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const evidence=new Set(),nodes=new Set(),flows=new Set();
for(const c of D.campaigns){
 const state={player:{class:c.className},pixelStory:{completed:[c.id+'.ch10'],longform:{version:1,campaignId:c.id,quests:{},receipts:{}}}};
 for(const vol of c.volumes){
  const main=c.quests.filter(q=>q.volume===vol.number&&q.kind==='main'),side=c.quests.filter(q=>q.volume===vol.number&&q.kind==='side');
  check(main.length===5&&side.length===4,c.id+'/'+vol.number+' composition');
  check(main[0].prerequisite===(vol.number===1?null:`${c.id}.v${String(vol.number-1).padStart(2,'0')}.m05`),'cross-volume prerequisite');
  check(main.slice(2,4).every(q=>q.steps.some(n=>n.type==='battle')),'authored battle events');
  for(const q of [...main,...side]){
   check(q.legacyStepIds.length===(q.kind==='main'?8:4),'legacy event count');
   const expansion=expansions[q.id],added=(expansion?.beforeDecision.length||0)+(expansion?.beforeReport.length||0);
   check(q.steps.length===q.legacyStepIds.length+added,'exact authored event count');
   check(JSON.stringify(q.steps.filter(n=>q.legacyStepIds.includes(n.id)).map(n=>n.id))===JSON.stringify(q.legacyStepIds),'legacy relative order retained');
   check(q.steps.at(-1).type==='report','conclusion exists');
   const choice=q.steps.find(n=>n.id===q.decisionId);
   check(choice.options.length===2&&choice.options[0].aftermath!==choice.options[1].aftermath,'distinct consequences');
   check(q.rooms.length>=2&&q.rooms.length<=4,'finite reachable scene set');
   flows.add(q.steps.slice(0,4).map(n=>n.type+':'+n.targetId).join(','));
   for(const e of q.evidence){check(!evidence.has(e.id),'stable unique evidence');evidence.add(e.id);check(e.text.length>10,'real authored evidence');}
   for(const n of q.steps){check(!nodes.has(n.id),'unique event id');nodes.add(n.id);check(D.scene(n.mapId)?.questId===q.id,'scene reference');check(n.lines.every(t=>typeof t==='string'&&t.trim()),'authored event prose');}
   if(q.prerequisite)state.pixelStory.longform.quests[q.prerequisite]={complete:true};
   const local=S.contacts(state,q.id).find(p=>p.gate);
   if(local){
    state.pixelStory.dialogue||={};
    if(state.pixelStory.dialogue[local.npcId]){check(S.apply(state,{type:'accept',questId:q.id,...local}),'same activated guardian can offer a later case');check(state.pixelStory.dialogue[local.npcId]===true,'accepting another case retains the gate');delete state.pixelStory.longform.quests[q.id];}
    delete state.pixelStory.dialogue[local.npcId];check(!S.apply(state,{type:'accept',questId:q.id,...local}),'local guardian must first be spoken to');state.pixelStory.dialogue[local.npcId]=true;check(S.apply(state,{type:'accept',questId:q.id,...local}),'enabled local guardian offers the commission');
   }
   state.pixelStory.longform.quests[q.id]={complete:true};
  }
 }
 check(c.quests.filter(q=>q.volume===12&&q.kind==='main').at(-1).steps.find(n=>n.type==='choice').options.every(o=>o.aftermath.length>20),'new ending has both authored outcomes');
}
const totalAdded=Object.values(expansions).reduce((sum,e)=>sum+e.beforeDecision.length+e.beforeReport.length,0);
check(nodes.size===6048+totalAdded,'exact actual stable event total');check(flows.size>=4,'investigation order varies');
// Volume-one saves predate the extension: keep their IDs and step order.
for(const c of D.campaigns)for(const q of c.quests.filter(q=>q.volume===1)){
 const suffixes=q.kind==='main'?['witness-a','record-a','witness-b','record-b','inference','decision','aftermath','report']:['witness-a','record-a','decision','report'];
 check(JSON.stringify(q.legacyStepIds)===JSON.stringify(suffixes.map(s=>q.id+'.'+s)),'volume-one saves retain event identities and order');
}
console.log('PASS longform authored content '+checks+' checks');
