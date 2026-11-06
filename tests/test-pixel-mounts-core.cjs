'use strict';
const assert = require('node:assert/strict');
const M = require('../js/pixel-mounts.js');
const D = require('../js/pixel-world-data.js');
const S = require('../js/pixel-save-slots.js');
const realms = ['qi_refining', 'foundation', 'golden_core', 'nascent_soul'].map(id => ({id}));
let checks = 0;
function check(value, label) { assert.ok(value, label); checks++; }
const state = {player:{class:S.names[0],name:'坐騎測試',level:10,cultivation:{realm:'qi_refining'}},inventory:[]};
function finishQuest(state,id) {
 const m=M.getMount(id);state.player.level=m.level;
 state.pixelMounts=M.transition(state,'accept',id,realms).value;
 while(!M.getSnapshot(state,null).available.find(v=>v.id===id).ready){
  const v=M.getSnapshot(state,null).available.find(v=>v.id===id),n=v.node;
  if(n.type==='talk')state.pixelMounts=M.transition(state,'talk',id,realms,Date.now(),{step:v.quest.step,npcId:n.npcId,mapId:n.mapId,choice:0}).value;
  else M.victory(state,{outcome:'victory',regionId:n.regionId});
 }
 return M.transition(state,'claim',id,realms);
}
check(M.getSnapshot(state,'village',false,realms).speed === 125, 'legacy saves walk');
check(!Object.hasOwn(state,'pixelMounts'), 'reading legacy save does not mutate it');
let result = M.transition(state,'claim','beast',realms);
check(!result.ok, 'beast requires completed quest');
check(!M.transition(state,'claim','horse',realms).ok, 'level alone cannot claim');
result = finishQuest(state,'horse');
check(result.ok && !result.value.riding && result.value.selectedId === null, 'claim does not choose or ride');
state.pixelMounts = result.value;
check(!M.transition(state,'claim','horse',realms).ok, 'claim is unique');
check(!M.transition(state,'select','sword',realms).ok, 'unowned sword cannot be selected');
check(!M.transition(state,'toggle',null,realms).ok, 'cannot ride without selection');
state.player.cultivation.realm = 'nascent_soul';
for (const id of ['beast','sword']) state.pixelMounts = finishQuest(state,id).value;
for (const [id,multiplier] of [['horse',1.4],['beast',1.7],['sword',2]]) {
 state.pixelMounts = M.transition(state,'select',id,realms).value;
 state.pixelMounts = M.transition(state,'ride',null,realms).value;
 for (const kind of ['village','town','region']) check(M.getSnapshot(state,kind,false,realms).multiplier === multiplier,id+' permitted '+kind);
 for (const kind of ['interior','dungeon','time','element','endless','longform',null]) check(M.getSnapshot(state,kind,false,realms).activeId === null,id+' suspended '+kind);
 check(M.getSnapshot(state,'region',true,realms).speed === 125,id+' suspended in battle');
 state.player.cultivation.realm = 'qi_refining';
 check(M.getSnapshot(state,'region',false,realms).activeId === id,id+' permanent ownership');
 const before = JSON.stringify(state);
 M.getSnapshot(state,'interior',false,realms);
 check(JSON.stringify(state) === before,id+' scene suppression preserves intent');
 state.pixelMounts = M.transition(state,'dismount',null,realms).value;
 check(state.pixelMounts.selectedId === id && !state.pixelMounts.riding,id+' dismount keeps selection');
 state.player.cultivation.realm = 'nascent_soul';
}
assert.deepEqual(M.normalize({owned:['horse','horse','unknown'],selectedId:'unknown',riding:true}),{version:1,owned:['horse'],selectedId:null,riding:false});checks++;
assert.deepEqual(M.normalize({owned:'sword',selectedId:'sword',riding:true}),{version:1,owned:[],selectedId:null,riding:false});checks++;
check(!M.transition(state,'unknown','horse',realms).ok,'unknown operation rejected');
check(!M.transition(state,'claim','unknown',realms).ok,'unknown mount rejected');
const map={width:30,height:30,tiles:Array.from({length:30},()=>Array(30).fill('path')),props:[]};
for(const [multiplier,speed] of [[1,125],[1.4,175],[1.7,212.5],[2,250]]) {
 let p={x:100,y:100};for(let i=0;i<10;i++)p=D.move(map,p,'right',.1,[],[],multiplier);
 check(Math.abs(p.x-100-speed)<1e-8,'one second speed '+speed);
 check(Math.abs(D.move(map,{x:100,y:100},'right',60,[],[],multiplier).x-100-speed*.1)<1e-8,'long frame clamped '+speed);
 map.tiles[3][5]='wall';p={x:140,y:112};p=D.move(map,p,'right',.1,[],[],multiplier);
 check(p.x<=153 && D.canStand(map,p.x,p.y),'wall cannot be crossed '+speed);map.tiles[3][5]='path';
 const npc=[{x:5,y:3}];p=D.move(map,{x:140,y:112},'right',.1,npc,[],multiplier);
 check(p.x<=157,'NPC collision '+speed);
 p=D.move(map,{x:140,y:112},'right',.1,[],[{x:5,y:3}],multiplier);
 check(p.x<=151,'treasure collision '+speed);
}
for(const bad of [NaN,Infinity,-1,0,'fast'])check(D.move(map,{x:100,y:100},'right',.1,[],[],bad).x===112.5,'invalid speed defaults to walking');
check(Math.abs(D.move(map,{x:100,y:100},'right',.1,[],[],100).x-125)<1e-8,'speed capped at x2');
const portalMap={portals:[{id:'door',x:4.5,y:2.625}]},from={x:148,y:115},to={x:173,y:115};
check(!D.portalAt(portalMap,from)&&!D.portalAt(portalMap,to),'fast grazing step has endpoints outside door');
const crossing=D.portalCrossing(portalMap,from,to);
check(crossing?.portal.id==='door'&&D.portalAt(portalMap,crossing.position)?.id==='door','swept movement catches narrow entrance');
check(!D.portalCrossing(portalMap,from,to,'door'),'latched door ignored');
const roadMap={portals:[{id:'road',road:true,edge:'right',x:4.5,y:2.625}]};
check(!D.portalCrossing(roadMap,from,to,null,'left'),'road requires outward facing');
check(D.portalCrossing(roadMap,from,to,null,'right')?.portal.id==='road','road catches outward movement');
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},manager=S.create(storage);
for(let i=0;i<9;i++){const payload=JSON.parse(JSON.stringify(state));payload.player.class=S.names[i];payload.player.name='坐騎'+i;payload.pixelMounts={version:1,owned:['horse'],selectedId:'horse',riding:i%2===0};manager.put(payload,true);}
for(let i=0;i<9;i++){manager.activate(S.ids[i]);check(manager.current().pixelMounts.riding===(i%2===0),'slot independent '+i);check(S.parse(JSON.stringify(manager.read())).slots[S.ids[i]].pixelMounts.selectedId==='horse','export contains mounts '+i);}
console.log('PASS mounts core '+checks);
