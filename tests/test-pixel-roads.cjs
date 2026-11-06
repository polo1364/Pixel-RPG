'use strict';
const assert=require('node:assert/strict');
const D=require('../js/pixel-world-data'),N=require('../js/pixel-npc-data');
const {sources}=require('./pixel-world-fixtures'),catalog=D.createCatalog(sources);
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
const ordinary=catalog.entries.filter(e=>['village','town','region','interior'].includes(e.kind));
const visited=new Set(['village']),queue=['village'];
for(let i=0;i<queue.length;i++){
 const m=D.makeMap(catalog.get(queue[i]),catalog);
 for(const p of m.portals.filter(p=>p.road||p.door))if(!visited.has(p.target)){visited.add(p.target);queue.push(p.target);}
}
check(ordinary.filter(e=>e.kind!=='interior').length===18&&ordinary.every(e=>visited.has(e.id)),'all 18 outdoor maps and current interiors reachable from village without a special gateway');
let roadCount=0;
for(const e of ordinary){
 const m=D.makeMap(e,catalog),npcs=N.forMap(m,D.canStand),walkable=(x,y)=>D.canStand(m,(x+.5)*32,(y+.5)*32)&&npcs.every(n=>Math.hypot(x-n.x,y-n.y)*32>=20);
 const q=[m.spawn],seen=new Set([m.spawn.x+','+m.spawn.y]);
 for(let i=0;i<q.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=q[i].x+dx,y=q[i].y+dy,key=x+','+y;if(seen.has(key)||!walkable(x,y))continue;seen.add(key);q.push({x,y});}
 check(!m.portals.some(p=>p.group==='travel'),e.id+' no ordinary teleport array');
 for(const p of m.portals.filter(p=>p.road||p.door)){
  check(seen.has(p.x+','+p.y),e.id+'/'+p.id+' physically reachable around NPC collision');
  if(!p.road)continue;roadCount++;
  check(!p.guardId&&!p.group&&!p.door,e.id+'/'+p.id+' ordinary road requires no keeper');
  const horizontal=['left','right'].includes(p.edge),opposite={left:'right',right:'left',up:'down',down:'up'};
  check(horizontal?p.x===(p.edge==='left'?0:m.width-1):p.y===(p.edge==='up'?0:m.height-1),e.id+'/'+p.id+' exit at boundary');
  const dest=D.makeMap(catalog.get(p.target),catalog),r=dest.portals.find(q=>q.road&&q.target===m.id);
  check(r&&r.edge===opposite[p.edge],e.id+'/'+p.id+' reciprocal opposite road edge');
  for(const lane of [-32,0,32]){
   const pos={x:(p.x+.5)*32+(horizontal?0:lane),y:(p.y+.5)*32+(horizontal?lane:0)};
   check(D.canStand(m,pos.x,pos.y)&&D.portalAt(m,pos)?.id===p.id,e.id+'/'+p.id+' full lane contact '+lane);
   const landing=D.roadLanding(p,pos,r);
   check(D.canStand(dest,landing.x,landing.y)&&!D.portalAt(dest,landing,28),e.id+'/'+p.id+' safe landing without loop '+lane);
  }
 }
}
check(roadCount===34,'17 bidirectional outdoor road links');
const town=D.makeMap(catalog.get('town'),catalog);
check(town.portals.filter(p=>p.group).every(p=>p.guardId),'special challenge gateways retain guardian activation');
check(D.makeMap(catalog.get('endless/30'),catalog).portals.every(p=>p.guardId&&!p.road),'special tower floors retain their gate rules');
console.log(`PASS roads data: ${checks} checks, ${ordinary.length} ordinary maps, ${roadCount/2} roads`);
