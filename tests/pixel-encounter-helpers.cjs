'use strict';
const assert=require('node:assert/strict');
// Disposable browser fixture: find a clear corridor, then use actual movement input.
async function field(p,mapId='azure_foothills'){
 const corridor=await p.evaluate(id=>{
  PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(id),c);
  PixelTreasure.sync(m,false);
  const boxes=PixelTreasure.boxes(m),npcs=PixelLife.npcs(id),safe=(x,y)=>D.canStand(m,x,y)&&m.portals.every(v=>Math.hypot(x-(v.x+.5)*32,y-(v.y+.5)*32)>100)&&npcs.every(v=>Math.hypot(x-(v.x+.5)*32,y-(v.y+.5)*32)>100)&&boxes.every(v=>Math.hypot(x-(v.x+.5)*32,y-(v.y+.5)*32)>80);
  for(let y=2;y<m.height-2;y++)for(let x=2;x<m.width-5;x++){
   const left=(x+.5)*32,right=(x+3.5)*32,py=(y+.5)*32;
   if(![0,1,2,3].every(k=>safe(left+k*32,py)))continue;
   gameState.pixelWorld={version:1,mapId:id,position:{x:left,y:py},facing:'right',spawnId:'village'};PixelWorld.enter();return {left,right,y:py};
  }
  throw new Error('No safe test corridor: '+id);
 },mapId);p.encounterCorridor=corridor;return corridor;
}
async function step(p,direction,touch=false,ms=128){
 if(touch){const r=await p.locator('.pw-stick').boundingBox(),[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[direction];await p.mouse.move(r.x+r.width*(.5+dx*.4),r.y+r.height*(.5+dy*.4));await p.mouse.down();await p.clock.runFor(ms);await p.mouse.up();}
 else{const key='Arrow'+direction[0].toUpperCase()+direction.slice(1);await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);}
}
async function walk(p,{touch=false,limit=80,untilBattle=true}={}){
 let distance=0,direction='right';
 for(let n=0;n<limit;n++){
  const before=await p.evaluate(()=>({position:PixelWorld.getSnapshot().position,active:PixelBattle.active}));if(before.active)break;
  if(before.position.x>=p.encounterCorridor.right-16)direction='left';if(before.position.x<=p.encounterCorridor.left+16)direction='right';
  await step(p,direction,touch);
  const after=await p.evaluate(()=>({position:PixelWorld.getSnapshot().position,active:PixelBattle.active}));distance+=Math.hypot(after.position.x-before.position.x,after.position.y-before.position.y);
  if(after.active)break;
 }
 if(untilBattle&&!(await p.evaluate(()=>PixelBattle.active)))console.log('WALK FAILED',distance,p.encounterCorridor,await p.evaluate(()=>({world:PixelWorld.getSnapshot(),msg:document.getElementById('pw-message').textContent,ap:gameState.player.ap,focus:document.hasFocus(),phase:PixelBattle.phase,callback:!!battleEndCallback})));
 if(untilBattle)assert.equal(await p.evaluate(()=>PixelBattle.phase),'combat','walking starts a random encounter');
 return distance;
}
// Round-based combat waits for a command, and the receipt only appears after the
// defeat animation: enable auto, then advance until the receipt is visible.
async function settle(p,limit=240){
 for(let i=0;i<limit;i++){
  if(await p.evaluate(()=>{const o=document.querySelector('.pb-outcome');if(PixelBattle.phase==='result'&&o&&!o.hidden)return true;document.querySelector('.atb-auto[aria-pressed=false]')?.click();return false;}))return;
  await p.clock.runFor(400);
 }
 throw Error('battle did not settle');
}
module.exports={field,step,walk,settle};
