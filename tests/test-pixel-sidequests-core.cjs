'use strict';
const assert=require('node:assert/strict'),S=require('../js/pixel-sidequest-system.js');let checks=0;
const check=(v,t)=>{assert.ok(v,t);checks++;};
const event=(npcId,type,extra={})=>({questId:S.id,npcId,mapId:S.people[npcId],type,...extra});
for(let slot=0;slot<9;slot++)for(const order of [['inn-helper','parcel-carrier'],['parcel-carrier','inn-helper']])for(const choice of [0,1]){
 const state={player:{gold:0,class:require('../js/pixel-story-data.js').routes[slot].className},inventory:Array(50).fill({id:1}),pixelStory:{completed:['guardian.ch00'],claimed:['guardian.ch00'],sideQuests:{historical:{complete:true}}}},before=JSON.stringify([state.player,state.inventory]);
 check(!S.view(state).accepted,'old save defaults unaccepted');check(!S.apply(state,event('innkeeper','claim')),'cannot claim early');check(!S.apply(state,event('inn-helper','clue')),'cannot collect before accepting');
 check(!S.apply(state,event('innkeeper','accept',{mapId:'village'})),'wrong physical map rejected');check(!S.apply(state,event('innkeeper','accept',{questId:'wrong'})),'unknown quest rejected');
 check(S.apply(state,event('innkeeper','accept')),'all nine classes can accept');check(!S.apply(state,event('innkeeper','accept')),'no duplicate accept');
 for(const id of order){check(!S.apply(state,event('shortweight-vendor','confront',{choice})),'evidence required');check(S.apply(state,event(id,'clue')),'unordered clues');check(!S.apply(state,event(id,'clue')),'no duplicate clue');}
 check(!S.apply(state,event('shortweight-vendor','confront',{choice:7})),'invalid answer rejected');check(!S.apply(state,event('innkeeper','claim')),'confront first');
 check(S.apply(state,event('shortweight-vendor','confront',{choice})),'both responses resolve');check(!S.apply(state,event('shortweight-vendor','confront',{choice})),'duplicate confrontation rejected');
 check(S.apply(state,event('innkeeper','claim')),'complete');check(!S.apply(state,event('innkeeper','claim')),'only one completion');
 const reload=JSON.parse(JSON.stringify(state));check(S.view(reload).complete&&S.view(reload).response===choice,'save roundtrip');check(state.pixelStory.completed[0]==='guardian.ch00'&&state.pixelStory.sideQuests.historical.complete,'main story and other sidequests preserved');check(before===JSON.stringify([state.player,state.inventory]),'zero resources/full bag does not block or consume');
 check(!S.view({pixelStory:{}}).accepted,'other character independent');
}
for(const record of [null,{},'bad',{accepted:true,clues:'bad',resolved:true},{accepted:false,clues:['inn-helper','parcel-carrier']}])check(!S.view({pixelStory:{sideQuests:{[S.id]:record}}}).resolved,'malformed record cannot skip clues');
check(S.view({pixelStory:{sideQuests:{[S.id]:{complete:true}}}}).complete,'completion survives missing intermediate record');
console.log('PASS sidequests core '+checks);
