'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const D=require('../js/pixel-world-data.js');
const N=require('../js/pixel-npc-data.js'),S=require('../js/pixel-treasure-system.js');
const {sources}=require('./pixel-world-fixtures');
let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
const floor=props=>({width:30,height:30,props,tiles:Array.from({length:30},()=>Array(30).fill('floor'))});
const walk=(map,start,direction,treasures=[],seconds=.1)=>{let p=start;for(let i=0;i<80;i++)p=D.move(map,p,direction,seconds,[],treasures);return p;};
const center={x:496,y:15.72*32};
const well={x:15,y:15,size:2.1,decoration:3,solid:true};
check(!D.canStand(floor([well]),center.x,center.y),'well footprint blocks standing instead of allowing penetration');
for(const decoration of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]){
 const map=floor([{...well,decoration}]);
 for(const [direction,dx,dy] of [['right',-1,0],['left',1,0],['down',0,-1],['up',0,1]]){
  const start={x:center.x+dx*100,y:center.y+dy*100},p=walk(map,start,direction);
  check((p.x-center.x)*dx+(p.y-center.y)*dy>0,decoration+' '+direction+' stops before crossing base');
  check(D.canStand(map,p.x,p.y),decoration+' '+direction+' stops on valid ground');
  check(JSON.stringify(walk(map,start,direction,[],1000))===JSON.stringify(p),decoration+' '+direction+' long frames cannot tunnel');
 }
 check(walk(map,{x:center.x-100,y:(well.y-3)*32},'right').x>center.x+100,decoration+' artwork above ground contact does not block distant ground');
 const escaped=walk(map,center,'right');
 check(escaped.x>center.x+100,decoration+' overlapping old position can escape');
 const overlap={x:center.x+4,y:center.y};
 check(D.move(map,overlap,'left',.1).x===overlap.x,decoration+' overlap cannot move deeper toward center');
}
const chest={x:15,y:15,opened:false};
for(const opened of [false,true]){
 const p=walk(floor([]),{x:center.x-100,y:center.y},'right',[{...chest,opened}]);
 check(p.x<center.x,'closed/open chest blocks its base: '+opened);
 check(walk(floor([]),center,'right',[{...chest,opened}]).x>center.x+100,'new chest appearing under player permits escape: '+opened);
}
for(const sprite of [0,2,6,15])check(walk(floor([{x:15,y:15,size:3,sprite,solid:false}]),{x:center.x-100,y:center.y},'right').x<center.x,'decorative physical scenery blocks: '+sprite);
for(const sprite of [1,4,5,6,8,11,15]){
 const map=floor([{x:15,y:15,size:3,sprite,solid:true}]);
 check(!D.canStand(map,center.x,center.y),'old physical scenery ground contact participates in collision: '+sprite);
}
for(const sprite of [10,13])check(walk(floor([{x:15,y:15,size:3,sprite,solid:false}]),{x:center.x-100,y:center.y},'right').x>center.x+100,'portal threshold remains open: '+sprite);
const catalog=D.createCatalog(sources),village=D.makeMap(catalog.get('village'),catalog);
check(!D.canStand(village,359.08133971291863,718.7108133971292),'opaque guesthouse side foundation blocks player feet');
for(const entry of catalog.entries){
 const map=D.makeMap(entry,catalog);
 for(const p of map.props.filter(p=>p.decoration!==undefined))check(!D.canStand(map,(p.x+.5)*32,(p.y+.72)*32),entry.id+' physical dressing blocks '+p.name);
 for(const p of map.portals)check(D.canStand(map,(p.x+.5)*32,(p.y+.5)*32),entry.id+' portal threshold remains clear '+p.id);
}
const window={PixelWorldData:D,PixelNPCData:N,PixelWorldBridge:{sources:()=>sources}};
vm.runInNewContext(fs.readFileSync(require.resolve('../js/pixel-life.js'),'utf8'),{window});
const state=S.ensure({},Date.parse('2026-10-02T12:00:00+08:00'),'prop-route-regression').state;
let treasureCount=0;
for(const entry of [...catalog.entries,catalog.get('endless/30')]){
 const map=D.makeMap(entry,catalog),npcs=window.PixelLife.npcs(entry.id);
 S.place(state,map,npcs,D);const treasures=S.boxes(state,map);treasureCount+=treasures.length;
 const queue=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]);
 for(let i=0;i<queue.length;i++)for(const[dx,dy,direction]of[[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]){
  const from=queue[i],to={x:from.x+dx,y:from.y+dy},key=to.x+','+to.y;
  if(seen.has(key)||!D.canStand(map,(to.x+.5)*32,(to.y+.5)*32))continue;
  let p={x:(from.x+.5)*32,y:(from.y+.5)*32};for(let n=0;n<4;n++)p=D.move(map,p,direction,.064,npcs,treasures);
  if(Math.hypot(p.x-(to.x+.5)*32,p.y-(to.y+.5)*32)>.1)continue;
  seen.add(key);queue.push(to);
 }
 for(const portal of map.portals)check(seen.has(portal.x+','+portal.y),entry.id+' portal reachable with physical dressing/NPCs/chests '+portal.id);
 for(const n of [...npcs,...(map.stations||[]),...treasures])check(queue.some(p=>Math.hypot(p.x-n.x,p.y-n.y)*32<54),entry.id+' interaction reachable around blockers '+(n.id||n.name));
}
check(treasureCount>100,'route regression contains actual generated treasure blockers');
console.log('PASS prop collision '+checks+' checks');
