'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const M=require('../js/pixel-mounts.js'),Q=require('../js/pixel-mount-quest-data.js');
globalThis.PixelMounts=M;
const Log=require('../js/pixel-quest-log.js'),Markers=require('../js/pixel-quest-markers.js');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const view=(state,id)=>M.getSnapshot(state,null).available.find(m=>m.id===id);
const talk=(state,id,choice)=>{const v=view(state,id),n=v.node;return M.transition(state,'talk',id,[],Date.now(),{step:v.quest.step,npcId:n.npcId,mapId:n.mapId,choice});};
check(M.catalog.map(m=>m.level).join(',')==='10,50,100','levels preserved');
check(Object.values(Q.quests).map(q=>q.stages.length).join(',')==='5,5,7','multi-stage stories');
for(const m of M.catalog)for(const route of (m.id==='sword'?[[0,0],[0,1],[1,0],[1,1]]:[[0,0],[1,1]])){
 const state={player:{level:m.level-1,cultivation:{realm:'chaos'}}};
 check(!M.transition(state,'accept',m.id).ok,m.id+' level gate');state.player.level=m.level;
 check(!M.transition(state,'claim',m.id).ok,m.id+' no free reward');
 check(!M.victory(state,{outcome:'victory',regionId:m.regionId})&&!state.pixelMounts,m.id+' unaccepted untouched');
 state.pixelMounts=M.transition(state,'accept',m.id).value;
 check(!M.transition(state,'accept',m.id).ok,m.id+' accept unique');
 let iterations=0,branches=0;
 while(!view(state,m.id).ready){
  const v=view(state,m.id),n=v.node;check(++iterations<50,m.id+' finite path');
  check(Log.collect(state).some(t=>t.id==='mount/'+m.id&&t.progress===v.quest.step&&t.max===v.total),m.id+' log stage');
  check(!M.transition(state,'claim',m.id).ok,m.id+' cannot skip '+n.id);
  const before=JSON.stringify(state);
  if(n.type==='talk'){
   check(Markers.forMap(state,n.mapId)[n.npcId]?.some(marker=>marker.kind==='side'),m.id+' NPC marker '+n.id);
   for(const event of [{step:v.quest.step,npcId:'wrong',mapId:n.mapId},{step:v.quest.step,npcId:n.npcId,mapId:'wrong'},{step:v.quest.step+1,npcId:n.npcId,mapId:n.mapId}])check(!M.transition(state,'talk',m.id,[],Date.now(),event).ok,m.id+' rejects wrong talk');
   check(!M.victory(state,{outcome:'victory',regionId:m.regionId}),m.id+' battles do not skip dialogue');
   if(n.choices){check(!talk(state,m.id,-1).ok,m.id+' invalid choice');check(!talk(state,m.id,undefined).ok,m.id+' choice required');}
   const result=talk(state,m.id,n.choices?route[branches++]:null);check(result.ok,m.id+' advances '+n.id);state.pixelMounts=result.value;
   check(view(state,m.id).quest.step===v.quest.step+1,m.id+' exactly one talk');
   check(!M.transition(state,'talk',m.id,[],Date.now(),{step:v.quest.step,npcId:n.npcId,mapId:n.mapId,choice:0}).ok,m.id+' stale talk rejected');
  }else{
   for(const record of [{outcome:'defeat',regionId:n.regionId},{outcome:'surrender',regionId:n.regionId},{outcome:'victory',regionId:'chaos_sea'},{outcome:'victory',regionId:n.regionId,challenge:{kind:'dungeon'}}])check(!M.victory(state,record),m.id+' excludes wrong battle');
   check(JSON.stringify(state)===before,m.id+' wrong battle is pure');
   for(let i=0;i<n.target;i++)check(M.victory(state,{outcome:'victory',regionId:n.regionId}),m.id+' correct battle '+i);
   check(view(state,m.id).quest.step===v.quest.step+1,m.id+' battle completes stage');
  }
 }
 state.player.level=1;state.pixelMounts=M.transition(state,'claim',m.id).value;
 check(state.pixelMounts.owned.includes(m.id)&&!state.pixelMounts.riding&&!state.pixelMounts.selectedId,m.id+' reward after iteration level reset');
 check(!M.transition(state,'claim',m.id).ok,m.id+' reward unique');
 check(!Log.collect(state).some(t=>t.id==='mount/'+m.id),m.id+' no active completed task');
 check(Object.keys(state.pixelMounts.quests[m.id].choices).length===(m.id==='sword'?2:1),m.id+' choices retained');
 const encoded=JSON.stringify(state.pixelMounts);check(JSON.stringify(M.normalize(state.pixelMounts))===encoded,m.id+' canonical reload');
}
for(const m of M.catalog){
 const ready={player:{level:1},pixelMounts:{version:3,quests:{[m.id]:{accepted:true,progress:m.target}}}};
 check(view(ready,m.id).ready,m.id+' old completed quest remains claimable');check(M.transition(ready,'claim',m.id).ok,m.id+' old completed claim');
 const partial={player:{level:100},pixelMounts:{version:3,quests:{[m.id]:{accepted:true,progress:1}}}};
 const before=JSON.stringify(partial);check(view(partial,m.id).quest.credit===1&&view(partial,m.id).quest.step===0,m.id+' old partial credit');check(JSON.stringify(partial)===before,m.id+' migration read only');
 partial.pixelMounts=M.normalize(partial.pixelMounts);
 let attempts=0;
 while(view(partial,m.id).node.type==='talk' || view(partial,m.id).node.regionId!==m.regionId){
  const n=view(partial,m.id).node;check(++attempts<20,m.id+' migration finite');
  if(n.type==='talk')partial.pixelMounts=talk(partial,m.id,0).value;
  else M.victory(partial,{outcome:'victory',regionId:n.regionId});
 }
 check(view(partial,m.id).quest.progress===1&&view(partial,m.id).quest.credit===0,m.id+' original-region credit applied once');
}
const hostile=M.normalize({owned:['horse'],selectedId:'horse',riding:true,quests:{horse:{accepted:true,version:2,step:99,progress:Infinity,choices:{trace:900,unknown:0}},unknown:{accepted:true,step:99}}});
check(hostile.quests.horse.step===5&&hostile.quests.horse.progress===0&&!Object.keys(hostile.quests.horse.choices).length&&!hostile.quests.unknown,'bounds unknown values');
check(hostile.owned.includes('horse')&&hostile.selectedId==='horse','existing collection untouched');
const provenance=JSON.parse(fs.readFileSync('art-source/menu-icons/mounts-generation.json','utf8')),bytes=fs.readFileSync(provenance.runtime);
check(bytes.readUInt32BE(16)===256&&bytes.readUInt32BE(20)===256,'generated menu icon size');check(crypto.createHash('sha256').update(bytes).digest('hex')===provenance.sha256,'generated icon hash');
console.log('PASS mount quests core '+checks);
