'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const D=require('../js/pixel-world-data'),N=require('../js/pixel-npc-data'),G=require('../js/pixel-gatekeepers');
const {sources}=require('./pixel-world-fixtures'),c=D.createCatalog(sources);let checks=0,total=0;const ids=new Set();
function check(v,t){assert.ok(v,t);checks++;}
for(const e of [...c.entries,c.get('endless/30'),c.get('endless/9999')]){
 const m=D.makeMap(e,c),before=JSON.stringify(m),npcs=N.forMap(m,D.canStand),guards=npcs.filter(n=>n.gatePortal);
 check(guards.length===m.portals.filter(p=>G.eligible(m,p)).length,e.id+' every outdoor/challenge gateway guarded');
 check(JSON.stringify(m)===before,e.id+' NPC placement never modifies terrain');
 if(e.kind==='interior')check(!guards.length,e.id+' room doors unchanged');
 for(const n of guards){
  const p=m.portals.find(p=>p.id===n.gatePortal);check(p.guardId===n.id&&p.guardName===n.name,n.id+' correct local gate');
  check(!ids.has(n.id),n.id+' unique per map and difficulty/floor');ids.add(n.id);total++;
  check(fs.existsSync(n.art),n.id+' asset exists');
  check(Math.hypot(n.x-p.x,n.y-p.y)<=8,n.id+' guardian within eight tiles');
  const q=[m.spawn],seen=new Set([m.spawn.x+','+m.spawn.y]);
  for(let i=0;i<q.length;i++)for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q[i].x+dx,y=q[i].y+dy,k=x+','+y;if(seen.has(k)||!D.canStand(m,(x+.5)*32,(y+.5)*32))continue;seen.add(k);q.push({x,y});}
  check(seen.has(n.x+','+n.y),n.id+' reachable exit keeper');
  check(n.lines.length===3,n.id+' full local dialogue');
 }
}
const state={pixelStory:{dialogue:{elder:true,'array-keeper:village':true}}};
check(!G.unlocked(state,'gatekeeper:town:gate'),'old save defaults locked');
state.pixelStory.dialogue['gatekeeper:town:gate']=true;check(G.unlocked(state,'gatekeeper:town:gate'),'local flag unlocks only source');
check(!G.unlocked(state,'gatekeeper:azure_foothills:previous'),'reciprocal gateway separate');
state.pixelStory.dialogue['gatekeeper:endless/30:next']=true;G.reset(state);
check(!G.unlocked(state,'gatekeeper:town:gate')&&!G.unlocked(state,'gatekeeper:endless/30:next')&&state.pixelStory.dialogue.elder&&state.pixelStory.dialogue['array-keeper:village'],'reset only gateway flags');
console.log('PASS gatekeeper data '+checks+' checks; '+total+' guards across '+(c.entries.length+2)+' map variants');
