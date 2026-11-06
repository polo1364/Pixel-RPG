'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const D=require('../js/pixel-longform-data'),S=require('../js/pixel-longform-system'),W=require('../js/pixel-world-data'),N=require('../js/pixel-npc-data');
const {sources,regionUnlockLevel}=require('./pixel-world-fixtures');const catalog=W.createCatalog(sources);let checks=0;
function check(v,label){assert.ok(v,label);checks++;}
check(D.campaigns.length===9,'nine campaigns');check(D.playableUnits===972,'all twelve volumes: 540 main and 432 sides');check(D.plannedUnits===972,'full target is explicitly distinct from current content');
const allIds=new Set(),titles=new Set();
for(const c of D.campaigns){
 check(c.volumes.length===12&&c.volumes.every(v=>v.status==='playable-draft'&&!v.playtimeVerified),'playable drafts do not imply verified duration');
 check(c.quests.filter(q=>q.kind==='main').length===60&&c.quests.filter(q=>q.kind==='side').length===48,'twelve-volume composition');
 const fresh={player:{class:c.className},pixelStory:{completed:[],claimed:[]}};
 check(!S.unlocked(fresh)&&!S.apply(fresh,{type:'accept',questId:c.quests[0].id,npcId:c.start,mapId:'town'}),'requires original finale');
 for(const branch of ['people','records']){
  const state={player:{class:c.className,level:1,gold:123},inventory:[{id:'kept'}],pixelStory:{version:2,completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],dialogue:{elder:true},sideQuests:{'short-rice':{complete:true}}}};
  const original=JSON.stringify([state.player,state.inventory,state.pixelStory.completed,state.pixelStory.sideQuests]);
  check(S.unlocked(state),'legacy completed finale allows continuation without a new level requirement');
  for(const q of c.quests){
   if(branch==='people'){check(!allIds.has(q.id),'unique stable quest id');allIds.add(q.id);check(!titles.has(q.title),'authored independent title');titles.add(q.title);}
   check(!S.apply(state,{type:'report',questId:q.id}),'no remote premature completion');
   const accept={type:'accept',questId:q.id,npcId:c.start,mapId:'town'};
   check(!S.apply(state,{...accept,npcId:'wrong'}),'wrong contact rejected');
   check(S.apply(state,accept),'accept after prerequisite');check(!S.apply(state,accept),'cannot accept twice');
   for(const n of q.steps){
    const e={type:n.type,questId:q.id,nodeId:n.id,targetId:n.targetId,mapId:n.mapId};
    check(!S.apply(state,{...e,mapId:'town'}),'wrong physical map rejected');check(!S.apply(state,{...e,nodeId:'wrong'}),'stale node rejected');
    if(n.type==='deduce'){check(!S.apply(state,{...e,answer:'blame'}),'wrong inference does not advance');e.answer=n.answer;}
    if(n.type==='choice'){check(!S.apply(state,{...e,choice:'invalid'}),'invalid choice rejected');e.choice=branch;}
    if(n.type==='battle'){Object.assign(e,{challengeKind:'longform',receiptId:q.id+branch,outcome:'victory'});check(!S.apply(state,{...e,challengeKind:'dungeon'}),'ordinary challenge never counts');check(!S.apply(state,{...e,outcome:'defeat'}),'defeat keeps investigation');check(!S.apply(state,{...e,receiptId:''}),'empty receipt rejected');}
    check(S.apply(state,e),'valid current event advances');check(!S.apply(state,e),'event never applies twice');
    check(S.view(JSON.parse(JSON.stringify(state)),q.id).step===S.view(state,q.id).step,'save roundtrip retains node');
   }
   check(S.view(state,q.id).complete,'every choice reaches conclusion');
   if(q.prerequisite)check(S.priorOutcome(state,q.id)?.id===branch,'following testimony retains the prior branch outcome');
   for(const room of q.rooms.keys()){
    const entry=catalog.get(`longform/${q.id}/${room}`),m=W.makeMap(entry,catalog),people=N.forMap(m,W.canStand);
    check(W.checkAccess(entry,state,{regionUnlockLevel,now:Date.now()}).allowed,'accepted story scene requires no extra grind');
    const queue=[m.spawn],seen=new Set([m.spawn.x+','+m.spawn.y]);
    for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+dx,y=queue[i].y+dy,key=x+','+y;if(seen.has(key)||!W.canStand(m,(x+.5)*32,(y+.5)*32))continue;seen.add(key);queue.push({x,y});}
    for(const target of [...m.stations,...m.portals,...people])check(seen.has(target.x+','+target.y),'scene target reachable '+m.id+'/'+target.id);
    check(m.portals.find(p=>p.id==='exit').guardId,'scene exit has local gatekeeper');
    check(people.every(p=>fs.existsSync(p.art)),'reuses real actor assets');
   }
  }
  check(original===JSON.stringify([state.player,state.inventory,state.pixelStory.completed,state.pixelStory.sideQuests]),'legacy story, economy and bag unchanged');
 }
 const other={player:{class:D.campaigns.find(x=>x.id!==c.id).className},pixelStory:{completed:[c.id+'.ch10']}};
 check(!S.apply(other,{type:'accept',questId:c.quests[0].id,npcId:c.start,mapId:'town'}),'another class cannot use campaign');
}
check(allIds.size===972&&titles.size===972,'972 distinct authored units');
console.log('PASS longform core '+checks+' checks');
