'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const S=require('../js/pixel-longform-system'),D=require('../js/pixel-longform-data');let checks=0;
const check=(v,label)=>{assert.ok(v,label);checks++;};
for(const c of D.campaigns){
 const q=c.quests[2],node=q.steps.find(n=>n.type==='battle');
 const state={player:{class:c.className,hp:0,maxHp:100,gold:56},inventory:[{id:'unchanged'}],pixelStory:{completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],longform:{version:1,campaignId:c.id,quests:{[q.prerequisite]:{complete:true},[q.id]:{accepted:true,step:q.legacyStepIds.indexOf(node.id),evidence:{keep:true},choices:{keep:'records'}}},receipts:{}}}};
 let rewards=0;state.region=7;state.battleProgress=23;state.currentZodiacFloor={kept:true};const context={gameState:state,PixelLongformSystem:S,PixelLongformData:D,REGIONS:Array(10).fill({}),victory:()=>{rewards++;state.player.gold+=10;state.battleProgress++;}};context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync('js/pixel-longform.js','utf8'),context);
 const api=context.PixelLongform,event={kind:'longform',campaignId:c.id,questId:q.id,nodeId:node.id,targetId:node.targetId,mapId:node.mapId,receiptId:c.id+'-receipt'};
 let sourceRegion=null;Object.assign(context,{isBattleInProgress:false,isRuntimeRegionUnlocked:()=>true,crypto:{randomUUID:()=>c.id+'-prepared'},PixelWorld:{getSnapshot:()=>({active:true,mapId:node.mapId,position:{x:16,y:16}})},PixelWorldBridge:{sources:()=>({})},PixelWorldData:{createCatalog:()=>({get:()=>({})}),makeMap:()=>({stations:[{nodeId:node.id,x:0,y:0}]})},PixelBattle:{active:false,challenge:()=>true},generateEnemy:()=>{sourceRegion=context.gameState.region;return {};}});
 state.player.hp=100;check(api.startBattle(S.view(state,q.id))&&sourceRegion===0&&state.region===7,'enemy generation uses target region difficulty and restores origin');state.player.hp=0;
 check(api.validChallenge(event),'authored pending encounter accepted');
 check(!api.validChallenge({...event,mapId:'town'}),'wrong map rejected');check(!api.validChallenge({...event,targetId:'other'}),'wrong object rejected');check(!api.validChallenge({...event,campaignId:'other'}),'wrong class context rejected');check(!api.validChallenge({...event,receiptId:''}),'empty receipt rejected');
 const before=JSON.stringify(state.pixelStory.longform);api.settle('defeat',event);check(JSON.stringify(state.pixelStory.longform)===before&&state.player.hp===10,'defeat keeps investigation and restores safety HP');
 api.settle('victory',event);check(S.view(state,q.id).node.id===q.steps[q.steps.indexOf(node)+1].id,'victory advances to exact next authored event');check(state.pixelStory.longform.quests[q.id].evidence.keep&&Object.keys(state.pixelStory.longform.receipts).length===1,'victory retains investigation and one receipt');check(api.validChallenge(event),'already settled encounter remains valid for receipt restoration');
 const settled=JSON.stringify(state);assert.throws(()=>api.settle('victory',event));checks++;check(JSON.stringify(state)===settled,'duplicate settlement cannot mutate state');
 check(state.player.gold===66&&rewards===1&&state.inventory[0].id==='unchanged','native reward handler runs exactly once');
 check(state.region===7&&state.battleProgress===23&&state.currentZodiacFloor.kept,'native story rewards never advance field or zodiac progress');
 check(!api.validChallenge({...event,regionIndex:-1})&&!api.validChallenge({...event,regionIndex:10}),'out-of-range reward region rejected');
 const changed={...event,receiptId:c.id+'-different'};check(!api.validChallenge(changed),'stale combat cannot be reopened after progression');
}
console.log('PASS longform safety '+checks+' checks');
