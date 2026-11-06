'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const D=require('../js/pixel-world-data.js'),N=require('../js/pixel-npc-data.js'),{sources}=require('./pixel-world-fixtures');
let checks=0;function check(v,m){assert.ok(v,m);checks++;}
const floor={width:30,height:30,tiles:Array.from({length:30},()=>Array(30).fill('floor'))},npc={x:15,y:15},center={x:496,y:496};
const walk=(map,start,dir,npcs,steps=40,delta=.1)=>{let p=start;for(let i=0;i<steps;i++)p=D.move(map,p,dir,delta,npcs);return p;};
for(const [dir,dx,dy]of[['up',0,1],['down',0,-1],['left',1,0],['right',-1,0]]){
 const start={x:center.x+dx*64,y:center.y+dy*64},p=walk(floor,start,dir,[npc]);
 check(Math.hypot(p.x-center.x,p.y-center.y)>=19&&Math.hypot(p.x-center.x,p.y-center.y)<23,dir+' stops at NPC feet');
 check((p.x-center.x)*dx+(p.y-center.y)*dy>0,dir+' never crosses NPC');
 const slow=walk(floor,start,dir,[npc],40,1000);check(JSON.stringify(slow)===JSON.stringify(p),dir+' long frames cannot tunnel');
}
check(walk(floor,{x:400,y:528},'right',[npc]).x>550,'one tile beside NPC remains walkable');
check(walk(floor,center,'right',[npc]).x>600,'old save exactly overlapping NPC can escape');
const overlap={x:center.x+8,y:center.y};check(D.move(floor,overlap,'left',.1,[npc]).x===overlap.x,'overlap cannot move further into NPC');
check(D.move(floor,overlap,'right',.1,[npc]).x>overlap.x,'overlap can move outward');
const window={PixelWorldData:D,PixelNPCData:N,PixelWorldBridge:{sources:()=>sources}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/pixel-life.js'),'utf8'),{window});
const catalog=D.createCatalog(sources);
for(const entry of catalog.entries){
 const map=D.makeMap(entry,catalog),npcs=window.PixelLife.npcs(entry.id),q=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]);
 for(let i=0;i<q.length;i++)for(const[dx,dy,dir]of[[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]){
  const from=q[i],to={x:from.x+dx,y:from.y+dy},key=to.x+','+to.y;if(seen.has(key)||!D.canStand(map,(to.x+.5)*32,(to.y+.5)*32))continue;
  const p=walk(map,{x:(from.x+.5)*32,y:(from.y+.5)*32},dir,npcs,4,.064);
  if(Math.hypot(p.x-(to.x+.5)*32,p.y-(to.y+.5)*32)>.1)continue;
  seen.add(key);q.push(to);
 }
 for(const portal of map.portals)check(seen.has(portal.x+','+portal.y),entry.id+' exit reachable around NPCs: '+portal.id);
 for(const n of npcs)check(q.some(p=>Math.hypot(p.x-n.x,p.y-n.y)*32<58),entry.id+' NPC can be approached: '+n.id);
}
console.log('PASS NPC collision '+checks+' checks');
