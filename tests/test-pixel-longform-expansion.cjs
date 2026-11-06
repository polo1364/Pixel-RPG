'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const world=require('../js/pixel-world-data');
const {sources}=require('./pixel-world-fixtures');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
function fixture(q){const id=q.id,evidence=id+'.deep-proof';return {
 rooms:['接應屋','查證室','證人住處','覆核臺'],people:[{id:'deep-witness',name:'補充證人',x:20,y:10}],evidence:[{id:evidence,title:'補充證據',text:'一份足以比對原案並指出具體時間差異的原始記錄。'}],
 beforeDecision:[
  {id:id+'.deep-talk',type:'talk',targetId:'deep-witness',room:2,label:'聽補充證人',lines:['請先核對我留下的時間。']},
  {id:id+'.deep-inspect',type:'inspect',targetId:'deep-proof',room:2,position:[8,12],label:'核对時間',lines:['記錄確實留下時間差。'],evidenceId:evidence},
  {id:id+'.deep-deduce',type:'deduce',targetId:'deep-reason',room:3,position:[16,8],label:'確認先後',lines:['判斷兩次記錄的先後。'],requiresEvidence:[evidence],answer:'later',hint:'第二份時間较晚。',options:[{id:'later',label:'第二次较晚'},{id:'same',label:'兩次相同'}]},
  {id:id+'.deep-review',type:'event',targetId:'deep-review',room:3,position:[20,12],label:'留下覆核',lines:['把不確定處與已確認處分開。']}
 ],beforeReport:[{id:id+'.deep-followup',type:'talk',targetId:'deep-witness',room:2,label:'告知處理',lines:['補充證人重新看了記事。'],decisionNode:q.decisionId,linesByChoice:{people:['人證分支實際回應。'],records:['記錄分支實際回應。']}}]
};}
function load(cases){const ctx={require:id=>require(path.resolve(__dirname,'../js',id)),PixelLongformInvestigations:{cases}};vm.createContext(ctx);
 for(const file of ['data','system','scenes'])vm.runInContext(fs.readFileSync(`js/pixel-longform-${file}.js`,'utf8'),ctx);
 return {D:ctx.PixelLongformData,S:ctx.PixelLongformSystem,scenes:ctx.PixelLongformScenes,ctx};
}
// Historical save assertions must use the original route, even after live author modules are populated.
const base=load({}).D;
const cases=Object.fromEntries(base.campaigns.flatMap(c=>c.quests.map(q=>[q.id,fixture(q)]))),{D,S,scenes}=load(cases);
function fresh(c,q){return {player:{class:c.className,hp:100,maxHp:100,gold:77},inventory:[{id:'kept'}],pixelStory:{completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],longform:{version:1,campaignId:c.id,quests:q.prerequisite?{[q.prerequisite]:{complete:true}}:{},receipts:{}}}};}
for(const c of D.campaigns)for(const q of c.quests){
 const original=base.campaigns.find(v=>v.id===c.id).quests.find(v=>v.id===q.id),old={steps:original.legacyStepIds.map(id=>original.steps.find(n=>n.id===id))},state=fresh(c,q);
 for(let i=0;i<old.steps.length;i++){
  state.pixelStory.longform.quests[q.id]={accepted:true,step:i};const before=JSON.stringify(state),v=S.view(state,q.id);
  check(v.node.id===old.steps[i].id,'every historical pending event stays exact '+old.steps[i].id);
  check(JSON.stringify(state)===before,'view is read only');
  const resumed=fresh(c,q),evidence={},choices={};for(const n of old.steps.slice(0,i)){if(n.evidenceId)evidence[n.evidenceId]=true;if(n.type==='choice')choices[n.id]='people';}
  resumed.pixelStory.longform.quests[q.id]={accepted:true,step:i,evidence,choices};
  let remaining=q.steps.length+1;while(!S.view(resumed,q.id).complete&&remaining--){const node=S.view(resumed,q.id).node,event={questId:q.id,type:node.type,nodeId:node.id,targetId:node.targetId,mapId:node.mapId};if(node.type==='deduce')event.answer=node.answer;if(node.type==='choice')event.choice='people';if(node.type==='battle')Object.assign(event,{outcome:'victory',challengeKind:'longform',receiptId:q.id+'-legacy-'+i});assert.ok(S.apply(resumed,event),'historical route remains finishable '+node.id);}
  check(S.view(resumed,q.id).complete,'every old pending event can safely finish its expanded quest');
 }
 state.pixelStory.longform.quests[q.id]={accepted:true,step:old.steps.length,complete:true};
 check(S.view(state,q.id).complete&&!S.view(state,q.id).node,'historical completed record stays complete');
 check(!S.apply(state,{type:'accept',questId:q.id,npcId:c.start,mapId:'town'}),'completed record never restarts');
 state.pixelStory.longform.quests[q.id]={step:4};check(S.view(state,q.id).step===0&&!S.view(state,q.id).accepted,'unaccepted record defaults to first event');
}
for(const branch of ['people','records'])for(const index of [0,2,5]){
 const c=D.campaigns[0],q=c.quests[index],state=fresh(c,q),beforeLegacy=JSON.stringify([state.player,state.inventory,state.pixelStory.completed]);
 check(S.apply(state,{type:'accept',questId:q.id,npcId:c.start,mapId:'town'}),'new expanded quest accepted');
 check(state.pixelStory.longform.quests[q.id].cursorId===q.steps[0].id,'accept writes stable first cursor');
 for(const n of q.steps){
  const event={type:n.type,questId:q.id,nodeId:n.id,targetId:n.targetId,mapId:n.mapId};
  if(n.type==='deduce'){
   const clone=JSON.parse(JSON.stringify(state));clone.pixelStory.longform.quests[q.id].evidence={};
   check(!S.apply(clone,{...event,answer:n.answer}),'missing evidence blocks inference');
   check(!S.apply(state,{...event,answer:'wrong'}),'wrong inference cannot advance');event.answer=n.answer;
  }
  if(n.type==='choice')event.choice=branch;
  if(n.type==='battle')Object.assign(event,{outcome:'victory',challengeKind:'longform',receiptId:q.id+'-'+branch});
  if(n.id.endsWith('.deep-followup')){
   assert.deepEqual(Array.from(S.lines(state,q.id)),['補充證人重新看了記事。',branch==='people'?'人證分支實際回應。':'記錄分支實際回應。']);checks++;
  }
  check(!S.apply(state,{...event,mapId:'town'}),'expanded event requires correct physical map');
  check(S.apply(state,event),'full expanded route advances '+n.id);const persisted=JSON.parse(JSON.stringify(state));
  check(persisted.pixelStory.longform.quests[q.id].events[n.id]===true,'actually completed event survives save roundtrip '+n.id);
  check(S.view(persisted,q.id).node?.id===q.steps[q.steps.indexOf(n)+1]?.id,'persisted cursor resolves next event');
  check(!S.apply(state,event),'duplicate event rejected');
 }
 check(state.pixelStory.longform.quests[q.id].cursorId===null&&S.view(state,q.id).complete,'completion clears cursor');
 check(JSON.stringify([state.player,state.inventory,state.pixelStory.completed])===beforeLegacy,'engine leaves legacy story inventory and economy unchanged');
}
const c=D.campaigns[0],q=c.quests[0];
for(const cursorId of ['unknown',null,7]){
 const state=fresh(c,q);state.pixelStory.longform.quests[q.id]={accepted:true,step:0,cursorId};const before=JSON.stringify(state),v=S.view(state,q.id);
 check(v.error&&!v.node,'invalid existing cursor fails closed');check(!S.apply(state,{type:'accept',questId:q.id,npcId:c.start,mapId:'town'}),'invalid cursor cannot restart');check(JSON.stringify(state)===before,'invalid cursor preserves recoverable original record');
}
{
 const state=fresh(c,q),node=q.steps.find(n=>n.id.endsWith('.deep-inspect'));state.pixelStory.longform.quests[q.id]={accepted:true,step:0,cursorId:node.id};
 check(S.view(state,q.id).node.id===node.id,'cursor wins over outdated numeric index');
}
const catalog=world.createCatalog(sources);
for(const room of q.rooms.keys()){
 const entry=D.scene(`longform/${q.id}/${room}`),map=world.makeMap({...entry,chronicle:false},catalog);map.entry=entry;
 const ctx=load({[q.id]:fixture(q)}).ctx;ctx.PixelWorldData=world;ctx.PixelGatekeepers=require('../js/pixel-gatekeepers');
 const decorated=ctx.PixelLongformScenes.decorate(map),people=scenes.people(map);
 vm.runInContext(fs.readFileSync('js/pixel-npc-data.js','utf8'),ctx);const placed=ctx.PixelNPCData.forMap(decorated,world.canStand);
 for(const node of q.steps.filter(n=>n.mapId===entry.id)){
  if(node.type==='talk'||node.type==='report'){check(people.some(p=>p.longformTarget===node.targetId),'every NPC objective physically exists');check(placed.some(p=>p.longformTarget===node.targetId&&world.canStand(decorated,(p.x+.5)*32,(p.y+.5)*32)),'production safe placement preserves accessible NPC objective');}
  else check(decorated.stations.some(s=>s.nodeId===node.id),'every expanded station has its own node ID');
 }
 const witness=people.find(p=>p.longformTarget==='deep-witness');if(witness)check(witness.x===20&&witness.y===10,'authored NPC coordinate respected');
 if(witness){const actual=placed.find(p=>p.longformTarget==='deep-witness');check(actual.x===20&&actual.y===10,'safe authored candidate survives native placement unchanged');}
 check(decorated.portals.some(p=>p.id==='exit'&&p.guardId),'guarded exit retained');
 if(room<q.rooms.length-1)check(decorated.portals.some(p=>p.id==='room'),'room door retained');
}
for(const mutate of [
 f=>{f.beforeDecision[0].targetId='phantom';},f=>{f.beforeDecision[1].evidenceId='missing';},f=>{f.beforeDecision[2].requiresEvidence=['missing'];},
 f=>{f.beforeDecision[0].room=4;},f=>{f.beforeDecision[1].position=[99,12];},f=>{f.beforeReport[0].decisionNode='wrong';},
 f=>{f.beforeReport[0].linesByChoice.records=[];},f=>{f.beforeReport[0].linesByChoice=null;},f=>{f.beforeDecision.push({...f.beforeDecision[0]});},f=>{f.beforeDecision[2].requiresEvidence=[q.id+'.evidence-never'];},f=>{f.beforeDecision[3].targetId=f.beforeDecision[1].targetId;},f=>{f.beforeReport[0].requiresEvidence=[q.id+'.deep-proof'];},f=>{f.beforeReport=[{...f.beforeDecision[2],id:q.id+'.deep-post-deduce',targetId:'post-deduce'}];}
]){const f=fixture(q);mutate(f);assert.throws(()=>load({[q.id]:f}),/調查擴充/);checks++;}
assert.throws(()=>load({[q.id]:null}),/調查擴充/);checks++;
assert.throws(()=>load({'missing.quest':fixture(q)}),/案件不存在/);checks++;
for(const id of ['__proto__','constructor','unscoped-proof','other.v01.m01.deep-proof',q.id+'.']){
 const f=fixture(q);f.evidence[0].id=id;f.beforeDecision[1].evidenceId=id;f.beforeDecision[2].requiresEvidence=[id];
 assert.throws(()=>load({[q.id]:f}),/證物 ID/);checks++;
}
{
 const f=fixture(q),id=q.id+'.__proto__';f.evidence[0].id=id;f.beforeDecision[1].evidenceId=id;f.beforeDecision[2].requiresEvidence=[id];
 const loaded=load({[q.id]:f}),state=fresh(c,q),inspect=loaded.D.campaigns[0].quests[0].steps.find(n=>n.id.endsWith('.deep-inspect'));
 state.pixelStory.longform.quests[q.id]={accepted:true,cursorId:inspect.id};
 check(loaded.S.apply(state,{questId:q.id,type:'inspect',nodeId:inspect.id,targetId:inspect.targetId,mapId:inspect.mapId}),'scoped special-name evidence inspection succeeds');
 check(Object.hasOwn(loaded.S.view(state,q.id).record.evidence,id),'evidence collection creates own key');
 const restored=JSON.parse(JSON.stringify(state)),deduction=loaded.S.view(restored,q.id).node;
 check(loaded.S.apply(restored,{questId:q.id,type:'deduce',nodeId:deduction.id,targetId:deduction.targetId,mapId:deduction.mapId,answer:deduction.answer}),'collected scoped evidence permits deduction after save roundtrip');
}
for(const receiptId of ['__proto__','constructor','f47ac10b-58cc-4372-a567-0e02b2c3d479']){
 const battleQuest=c.quests[2],state=fresh(c,battleQuest),battle=battleQuest.steps.find(n=>n.type==='battle');
 state.pixelStory.longform.quests[battleQuest.id]={accepted:true,cursorId:battle.id};
 const event={questId:battleQuest.id,type:'battle',nodeId:battle.id,targetId:battle.targetId,mapId:battle.mapId,outcome:'victory',challengeKind:'longform',receiptId};
 check(S.apply(state,event),'battle receipt accepts special or native UUID key');
 const saved=JSON.parse(JSON.stringify(state));check(Object.hasOwn(saved.pixelStory.longform.receipts,receiptId),'battle receipt is own serialized key');
 check(saved.pixelStory.longform.receipts[receiptId].nodeId===battle.id,'receipt preserves exact battle identity');
 saved.pixelStory.longform.quests[battleQuest.id].cursorId=battle.id;const before=JSON.stringify(saved);
 check(!S.apply(saved,event),'existing receipt cannot apply again after restoration');check(JSON.stringify(saved)===before,'duplicate receipt rejection preserves complete state');
}
{
 const f=fixture(q);f.people[0].x=7;f.people[0].y=8;const loaded=load({[q.id]:f});loaded.ctx.PixelWorldData=world;loaded.ctx.PixelGatekeepers=require('../js/pixel-gatekeepers');
 const entry=loaded.D.scene(`longform/${q.id}/2`),map=world.makeMap({...entry,chronicle:false},catalog);map.entry=entry;
 assert.throws(()=>loaded.scenes.decorate(map),/不可抵達/);checks++;
}
// Exercise the production UI transaction, not a reimplementation of rollback.
class Element{constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.classList={add(){}};}append(...children){this.children.push(...children);}replaceChildren(){this.children=[];}setAttribute(){}find(text){return this.textContent===text?this:this.children.map(n=>n.find(text)).find(Boolean);}}
function descendants(element){return [element,...element.children.flatMap(descendants)];}
{
 const state=fresh(c,q),host=new Element('div'),ctx={gameState:state,PixelLongformSystem:S,PixelLongformData:D,isBattleInProgress:false,PixelLife:{npcs:()=>[]},PixelNPCData:{location:(id,map)=>map},PixelGatekeepers:{unlocked:()=>false},PixelWorld:{getSnapshot:()=>null},PixelJourney:{open(){},close(){}},document:{createElement:tag=>new Element(tag),getElementById:()=>null}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync('js/pixel-longform.js','utf8'),ctx);
 const original=base.campaigns[0].quests[0];
 state.pixelStory.longform.quests[q.id]={accepted:true,step:original.steps.length,complete:true,choices:{[q.decisionId]:'records'}};
 const before=JSON.stringify(state);ctx.PixelLongform.render(host);ctx.PixelLongform.openQuest(q.id);
 const people=host.children.find(n=>n.className==='plf-people');
 check(!descendants(people).some(n=>n.textContent==='補充證人'),'legacy completion does not pretend new witness was visited');
 const archive=descendants(host).find(n=>n.className==='plf-people plf-added-notes');
 check(!!archive&&!!archive.find('補充訪談與現場記事'),'completed save can read new investigation appendix');
 check(!!archive.find('記錄分支實際回應。')&&!archive.find('人證分支實際回應。'),'read-only appendix includes only the saved consequence');
 check(JSON.stringify(state)===before,'reading completed appendix changes no progress rewards or save fields');
 state.pixelStory.longform.quests[q.id]={accepted:true,step:original.steps.findIndex(n=>n.id===q.decisionId),choices:{}};
 let node=S.view(state,q.id).node;
 check(S.apply(state,{questId:q.id,type:'choice',nodeId:node.id,targetId:node.targetId,mapId:node.mapId,choice:'people'}),'legacy choice still advances');
 check(!state.pixelStory.longform.quests[q.id].events[q.id+'.deep-talk'],'adopting cursor does not backfill skipped new visits');
 while((node=S.view(state,q.id).node)&&node.id!==q.id+'.deep-followup'){
  const event={questId:q.id,type:node.type,nodeId:node.id,targetId:node.targetId,mapId:node.mapId};
  if(node.type==='battle')Object.assign(event,{outcome:'victory',challengeKind:'longform',receiptId:'knowledge-battle'});
  check(S.apply(state,event),'legacy post-choice route advances');
 }
 ctx.PixelLongform.render(host);
 check(!descendants(host.children.find(n=>n.className==='plf-people')).some(n=>n.textContent==='補充證人'),'unvisited followup witness is not in personal notes');
 check(S.apply(state,{questId:q.id,type:node.type,nodeId:node.id,targetId:node.targetId,mapId:node.mapId}),'actual followup visit is recorded');
 ctx.PixelLongform.render(host);
 check(descendants(host.children.find(n=>n.className==='plf-people')).some(n=>n.textContent==='補充證人'),'actually visited new witness is present in personal notes');
}
{
 const state=fresh(c,q),host=new Element('div'),ctx={gameState:state,PixelLongformSystem:S,PixelLongformData:D,isBattleInProgress:false,PixelBattle:{active:false},PixelWorld:{capturePosition(){},getSnapshot:()=>({active:true,mapId:'town',position:{x:16,y:16}})},PixelNPCData:{location:(id,map)=>map},PixelLife:{npcs:()=>[{id:c.start,x:0,y:0}]},PixelJourney:{open(){},close(){}},persistGameSnapshot:()=>false,document:{createElement:tag=>new Element(tag),getElementById:()=>null}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync('js/pixel-longform.js','utf8'),ctx);
 ctx.PixelLongform.render(host);const before=JSON.stringify(ctx.gameState);host.find('接受續作委託並保存').onclick({detail:1});
 check(JSON.stringify(ctx.gameState)===before,'failed expanded acceptance save rolls back full game state and cursor');
 const added=q.steps.find(n=>n.id.endsWith('.deep-inspect'));ctx.gameState.pixelStory.longform.quests[q.id]={accepted:true,step:0,cursorId:added.id,evidence:{kept:true},choices:{kept:'records'}};
 ctx.PixelWorld.getSnapshot=()=>({active:true,mapId:added.mapId,position:{x:(8+.5)*32,y:(12+.5)*32}});ctx.PixelWorldBridge={sources:()=>({}),state:()=>ctx.gameState};ctx.PixelWorldData={createCatalog:()=>({get:()=>({})}),makeMap:()=>({stations:[{nodeId:added.id,x:8,y:12}]})};
 // Use the real scoped service gate; a permissive continuation stub would hide access regressions.
 vm.runInContext(fs.readFileSync('js/pixel-service-access.js','utf8'),ctx);
 ctx.PixelJourney.open=feature=>ctx.PixelServiceAccess.can(feature);
 check(!ctx.PixelServiceAccess.can('longform'),'station journal has no access before physical interaction');
 const atStation=ctx.PixelWorld.getSnapshot;ctx.PixelWorld.getSnapshot=()=>({...atStation(),position:{x:0,y:0}});
 check(!ctx.PixelLongform.openNode(q.id)&&!ctx.PixelServiceAccess.can('longform'),'distant station cannot open journal or grant access');
 ctx.PixelWorld.getSnapshot=atStation;
 check(ctx.PixelLongform.openNode(q.id),'production UI opens added event at real matching station');const beforeAdded=JSON.stringify(ctx.gameState);host.find('確認記錄並保存').onclick({detail:1});
 check(JSON.stringify(ctx.gameState)===beforeAdded,'failed added-event save restores evidence choices cursor and entire state');
 check(ctx.PixelServiceAccess.can('longform')&&!ctx.PixelServiceAccess.can('shop'),'station continuation grants only its own journal');
 ctx.PixelWorld.getSnapshot=()=>({...atStation(),mapId:'town'});
 check(!ctx.PixelServiceAccess.can('longform'),'changing maps expires station continuation');
 ctx.gameState.pixelStory.longform.quests[q.id]={accepted:true,cursorId:'unknown',step:0};ctx.PixelLongform.render(host);check(!!host.find(S.view(ctx.gameState,q.id).error),'corrupted cursor renders readable recovery note');
}
console.log('PASS longform expansion '+checks+' checks');
