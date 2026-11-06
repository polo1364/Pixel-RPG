'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-story-data'),S=require('../js/pixel-story-system'),Side=require('../js/pixel-sidequest-system'),Long=require('../js/pixel-longform-system');
Object.assign(globalThis,{PixelStoryData:D,PixelStorySystem:S,PixelSidequestSystem:Side,PixelLongformSystem:Long});
const Log=require('../js/pixel-quest-log');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
for(const route of D.routes){
 const state={player:{class:route.className},pixelStory:{completed:[],claimed:[],chapters:{}}};
 check(!Log.collect(state).length,'new character has no accepted tasks');
 for(const chapter of D.chaptersFor(route.className)){
  state.pixelStory={completed:chapter.prerequisite?[chapter.prerequisite]:[],chapters:{[chapter.chapterId]:{step:0,choice:0}}};
  const before=JSON.stringify(state),tasks=Log.collect(state),task=tasks.find(t=>t.id===chapter.chapterId);
  check(task?.kind==='main'&&task.status==='進行中'&&task.progress===0,'active main classified '+chapter.chapterId);
  check(task.objectives[0].includes(chapter.steps[0].label),'current objective '+chapter.chapterId);
  check(JSON.stringify(state)===before,'read-only collect '+chapter.chapterId);
  const battle=chapter.steps.findIndex(s=>s.battle);
  if(battle>=0){state.pixelStory.chapters[chapter.chapterId].step=battle;check(Log.collect(state).find(t=>t.id===chapter.chapterId).objectives[0].includes(chapter.steps[battle].regionId),'battle destination uses encounter region');}
  state.pixelStory.chapters[chapter.chapterId].step=chapter.steps.length;
  check(Log.collect(state).find(t=>t.id===chapter.chapterId)?.status==='可回報','ready to report '+chapter.chapterId);
  state.pixelStory.completed.push(chapter.chapterId);
  check(!Log.collect(state).some(t=>t.id===chapter.chapterId),'completed main hidden '+chapter.chapterId);
 }
 const campaign=Long.campaign(state),q=campaign.quests[0];
 state.pixelStory={completed:[campaign.id+'.ch10'],longform:{version:1,campaignId:campaign.id,quests:{},receipts:{}}};
 check(!Log.collect(state).length,'unaccepted sequel hidden');
 state.pixelStory.longform.quests[q.id]={accepted:true,cursorId:q.steps[0].id};
 check(Log.collect(state).find(t=>t.id===q.id)?.kind==='main','sequel main classified');
 state.pixelStory.longform.quests[q.id].cursorId='invalid';
 check(Log.collect(state).find(t=>t.id===q.id)?.status==='進度待確認','invalid cursor displayed without crash');
 state.pixelStory.longform.quests[q.id].cursorId=q.steps[0].id;
 const side=campaign.quests.find(q=>q.kind==='side');
 if(side.prerequisite)state.pixelStory.longform.quests[side.prerequisite]={complete:true};
 state.pixelStory.longform.quests[side.id]={accepted:true,cursorId:side.steps.find(n=>n.type==='report').id};
 check(Log.collect(state).find(t=>t.id===side.id)?.status==='可回報'&&Log.collect(state).find(t=>t.id===side.id)?.kind==='side','sequel side ready and classified');
}
const state={player:{class:D.routes[0].className},pixelStory:{sideQuests:{[Side.id]:{accepted:true,clues:[]}}}};
check(Log.collect(state).find(t=>t.id===Side.id)?.objectives.length===2,'both missing side clues displayed');
state.pixelStory.sideQuests[Side.id].clues=['inn-helper'];
check(Log.collect(state).find(t=>t.id===Side.id)?.objectives.length===1,'collected clue disappears from next steps');
state.pixelStory.sideQuests[Side.id]={accepted:true,clues:Object.keys(Side.clues),resolved:true};
check(Log.collect(state).find(t=>t.id===Side.id)?.status==='可回報','street quest report state');
state.pixelStory.sideQuests[Side.id].complete=true;
const now=new Date(2026,9,4,12).getTime();
state.dailyQuests={lastReset:now,completed:['done'],quests:[{id:'active',name:'討伐',desc:'擊敗五隻怪物',accepted:true,target:5,progress:2},{id:'ready',name:'收集',desc:'收集道具',accepted:true,target:2,progress:7},{id:'done',accepted:true,target:1,progress:1},{id:'open',accepted:false,target:1,progress:1}]};
check(Log.collect(state,now).length===2,'only accepted unfinished daily commissions');
check(Log.collect(state,now).find(t=>t.id==='active').kind==='side','daily classified as side');
check(Log.collect(state,now)[0].status==='可領獎'&&Log.collect(state,now)[0].progress===2,'ready tasks first and progress clamped');
check(!Log.collect(state,now+86400000).length,'previous-day daily quests hidden without resetting save');
console.log('PASS quest log core '+checks);
