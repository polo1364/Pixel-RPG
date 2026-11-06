'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-story-data'),S=require('../js/pixel-story-system'),I=require('../js/inventory-utils');
const Side=require('../js/pixel-sidequest-system'),Long=require('../js/pixel-longform-system');
require('../js/pixel-npc-data');
const M=require('../js/pixel-quest-markers');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;},clone=v=>JSON.parse(JSON.stringify(v));
let uid=1;const make=(kind,quantity)=>I.normalizeConsumableItem({id:uid++,type:'consumable',name:kind==='hp'?'小回血丹':'小回氣丹',quantity});
for(const base of D.routes){
 const state={player:{class:base.className,gold:200},inventory:[],maxInventory:50,pixelStory:{completed:[],claimed:[],dialogue:{old:true},unknown:'keep'}};
 let total=200,stones=0;
 for(const r of D.chaptersFor(base.className)){
  const n=Number(r.chapterId.split('.ch')[1]);
  check(r.reward.gold===100*(n+1)&&r.reward.enhanceStone===n*2,'reward schedule '+r.chapterId);
  check(r.tutorials.length>0&&new Set(r.tutorials.map(t=>t.id)).size===r.tutorials.length,'unique tutorial topics');
  const before=JSON.stringify(state);check(!S.grantReward(state,r.chapterId,make)&&JSON.stringify(state)===before,'unfinished cannot claim');
  const tip=S.nextTutorial(state,r.chapterId);check(tip?.phase==='start'||n===10,'new chapter first tip');
  if(tip){check(S.readTutorial(state,r.chapterId,tip.id),'read saved independently');check(!S.readTutorial(state,r.chapterId,tip.id),'read is idempotent');check(!S.view(state,r.chapterId).started,'teaching never starts story');}
  state.pixelStory.completed.push(r.chapterId);
  check(S.grantReward(state,r.chapterId,make),'legacy completion can claim '+r.chapterId);
  total+=r.reward.gold;stones+=r.reward.enhanceStone;
  check(state.player.gold===total&&state.materials.enhanceStone===stones,'exact resources');
  const receipt=JSON.stringify(state);check(!S.grantReward(state,r.chapterId,make)&&JSON.stringify(state)===receipt,'no duplicate reward');
  check(state.pixelStory.unknown==='keep'&&state.pixelStory.dialogue.old,'unknown and dialogue preserved');
  Object.assign(state,clone(state));check(!S.grantReward(state,r.chapterId,make),'serialization preserves receipt');
 }
 check(state.inventory.find(i=>i.name==='小回血丹').quantity===10&&state.inventory.find(i=>i.name==='小回氣丹').quantity===22,'all chapter potions stack');
}
const full={player:{class:D.routes[0].className,gold:10},inventory:[make('hp',7),{id:88,type:'equipment',name:'保留裝備'}],maxInventory:2,pixelStory:{claimed:['guardian.ch00']}};
const before=JSON.stringify(full);check(!S.grantReward(full,'guardian.ch00',make)&&JSON.stringify(full)===before,'first stack fits but second does not: entire transaction unchanged');
full.inventory=[make('hp',7),make('ap',8)];check(S.grantReward(full,'guardian.ch00',make),'full bag existing stacks accept');check(full.inventory[0].quantity===12&&full.inventory[1].quantity===10,'correct stacking');
check(!S.grantReward(full,'cloud.ch00',make),'cross-class claim rejected');check(!S.readTutorial(full,'cloud.ch00','move'),'cross-class tutorial rejected');
let state={player:{class:'雲霄真君'},pixelStory:{}};
const actual=global.PixelNPCData.location('innkeeper','village');
let marks=M.collect(state,actual).innkeeper;check(marks.length===2&&marks[0].kind==='main'&&marks[1].kind==='side'&&marks.every(m=>m.symbol==='!'),'same NPC main left side right');
check(!M.collect(state,'village').innkeeper,'real interior home respected');
state.pixelStory={chapters:{'cloud.ch00':{step:D.forClass('雲霄真君').steps.length}},sideQuests:{[Side.id]:{accepted:true,resolved:true,clues:Object.keys(Side.clues)}}};
marks=M.collect(state,actual).innkeeper;check(marks.every(m=>m.symbol==='?'),'ready main and side report question marks');
state.pixelStory={claimed:['cloud.ch00'],sideQuests:{[Side.id]:{complete:true}}};check(!M.collect(state,actual).innkeeper,'claimed legacy story hides marks even if reward awaits');
for(const c of global.PixelLongformData.campaigns){
 state={player:{class:c.className},pixelStory:{claimed:[c.id+'.ch10']}};
 for(const kind of ['main','side']){
  const q=c.quests.find(q=>q.kind===kind&&!q.prerequisite)||c.quests.find(q=>q.kind===kind);
  if(q.prerequisite)state.pixelStory.longform={version:1,campaignId:c.id,quests:{[q.prerequisite]:{complete:true}},receipts:{}};
  marks=M.collect(state,global.PixelNPCData.location(c.start,c.startMap))[c.start];
  check(marks?.some(m=>m.kind===kind&&m.symbol==='!'),'sequel accept '+c.id+' '+kind);
  const report=q.steps.find(s=>s.type==='report');state.pixelStory.longform={version:1,campaignId:c.id,quests:{...(state.pixelStory.longform?.quests||{}),[q.id]:{accepted:true,cursorId:report.id}},receipts:{}};
  check(M.collect(state,report.mapId)[q.id+':'+report.targetId]?.some(m=>m.kind===kind&&m.symbol==='?'),'sequel report '+kind);
  state.pixelStory.longform.quests[q.id].complete=true;check(!M.collect(state,report.mapId)[q.id+':'+report.targetId],'sequel complete hides report');
 }
}
state={player:{class:'護法真君'},pixelStory:{}};const cached=M.forMap(state,'village');check(M.forMap(state,'village')===cached,'unchanged frames reuse marker query');state.pixelStory={chapters:{'guardian.ch00':{step:0}}};check(!M.forMap(state,'village').elder,'quest update invalidates markers');
check(!S.readTutorial(state,'guardian.ch02','realm'),'locked chapter teaching rejected');
const legacy={player:{class:'護法真君'},pixelStory:{claimed:['guardian.ch00','guardian.ch01']}};
check(S.nextTutorial(legacy,'guardian.ch00').id==='return','legacy complete without step records gets report guidance');
check(S.nextTutorial(legacy,'guardian.ch01').id==='daily','legacy completed chapter does not restart opening tutorial');
console.log('PASS quest guidance core '+checks+' checks');
