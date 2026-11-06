'use strict';
const assert=require('node:assert/strict'),D=require('../js/pixel-story-data.js'),S=require('../js/pixel-story-system.js');
let checks=0;const check=(value,label)=>{assert.ok(value,label);checks++;};
check(D.chapters.length===99,'99 chapters');
check(new Set(D.chapters.map(r=>r.chapterId)).size===99,'unique chapter IDs');
check(new Set(D.chapters.filter(r=>r.finale).map(r=>r.epilogue)).size===9,'nine distinct endings');
for(const base of D.routes)for(const choice of [0,1]){
 const state={player:{class:base.className,gold:0},inventory:[]},chapters=D.chaptersFor(base.className);
 check(chapters.length===11,'eleven chapters per independent character');
 for(const r of chapters){
  const e=(type,extra={})=>({type,chapterId:r.chapterId,mapId:r.mapId,npcId:r.start,...extra});
  check(S.view(state).route.chapterId===r.chapterId,'sequential progression without fixture completion '+r.chapterId);
  check(S.apply(state,e('accept',{choice})),'accept '+r.chapterId);
  for(const step of r.steps){
   check(!S.apply(state,e('claim')),'cannot claim before final confirmation');
   check(S.apply(state,step.battle?e('victory',{regionId:step.regionId}):e('talk',{mapId:step.mapId||r.mapId,npcId:step.npc})),'authored step '+r.chapterId);
   state.pixelStory=JSON.parse(JSON.stringify(state.pixelStory));
  }
  check(S.apply(state,e('claim')),'claim '+r.chapterId);
  check(!S.apply(state,e('claim')),'no repeat reward '+r.chapterId);
  check(S.view(state,r.chapterId).complete,'chapter survives serialization');
 }
 check(state.pixelStory.completed.length===11&&state.pixelStory.claimed.length===11,'all eleven complete once');
 check(Object.keys(state.pixelStory.mementos).length===11,'all eleven mementos retained');
 check(S.view(state).complete&&S.view(state).route.finale&&S.view(state).target===null,'final state has no next task');
 check(!S.apply(state,{type:'accept',chapterId:base.id+'.ch11',mapId:'town',npcId:base.start,choice}),'no phantom chapter');
 check(state.player.gold===0&&state.inventory.length===0,'no extra story economy');
 check(Object.values(state.pixelStory.chapters).every(r=>r.choice===choice),'choices independent and preserved');
}
console.log('PASS all-story sequential core '+checks+' checks');
