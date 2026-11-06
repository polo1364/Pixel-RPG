'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{step}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/roads-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(v,t)=>{assert.ok(v,t);results.push(t);};
const snapshot=p=>p.evaluate(()=>PixelWorld.getSnapshot());
async function walkTo(p,id,touch=false){
 const initial=await snapshot(p);
 const route=await p.evaluate(id=>{
  const D=PixelWorldData,s=PixelWorld.getSnapshot(),c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(s.mapId),c),target=m.portals.find(v=>v.id===id),npcs=PixelLife.npcs(m.id),boxes=PixelTreasure.boxes(m);
  const start={x:Math.floor(s.position.x/32),y:Math.floor(s.position.y/32)},key=n=>n.x+','+n.y,queue=[start],seen=new Map([[key(start),null]]);
  let end;
  for(let i=0;i<queue.length;i++){
   const n=queue[i];if(n.x===target.x&&n.y===target.y){end=n;break;}
   for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){
    const q={x:n.x+dx,y:n.y+dy},x=(q.x+.5)*32,y=(q.y+.5)*32;
    if(seen.has(key(q))||!D.canStand(m,x,y)||npcs.some(n=>Math.hypot(x-(n.x+.5)*32,y-(n.y+.5)*32)<20)||m.portals.some(v=>v!==target&&!v.road&&Math.hypot(x-(v.x+.5)*32,y-(v.y+.5)*32)<30))continue;
    let probe={x:(n.x+.5)*32,y:(n.y+.5)*32};const direction=dx>0?'right':dx<0?'left':dy>0?'down':'up';
    for(let tick=0;tick<4;tick++)probe=D.move(m,probe,direction,.064,npcs,boxes);
    if(Math.hypot(probe.x-x,probe.y-y)>.1)continue;
    seen.set(key(q),n);queue.push(q);
   }
  }
  if(!end)throw Error('No walking route '+m.id+'/'+id);
  const cells=[];for(let n=end;n;n=seen.get(key(n)))cells.unshift({x:(n.x+.5)*32,y:(n.y+.5)*32});
  return {cells,target};
 },id);
 // Merge straight stretches, but keep corners aligned with cell centres.
 const points=route.cells.filter((n,i,a)=>i===0||i===a.length-1||(a[i+1].x-a[i].x)!==(a[i].x-a[i-1].x)||(a[i+1].y-a[i].y)!==(a[i].y-a[i-1].y));
 await p.locator('#pw-canvas').focus();
 for(const point of points)for(const axis of ['x','y']){
  let stalled=0;
  for(let tick=0;tick<160;tick++){
   const s=await snapshot(p);if(s.mapId!==initial.mapId)return route.target;
   const delta=point[axis]-s.position[axis];if(Math.abs(delta)<1.5)break;
   const direction=axis==='x'?(delta>0?'right':'left'):(delta>0?'down':'up');
   await step(p,direction,touch,Math.min(256,Math.max(16,Math.round(Math.abs(delta)/125*1000))));
   const after=await snapshot(p);if(after.mapId!==initial.mapId)return route.target;
   stalled=Math.abs(after.position[axis]-s.position[axis])<.1?stalled+1:0;
   if(stalled>=3||tick===159)throw Error('Walking stalled '+JSON.stringify({map:initial.mapId,id,point,axis,before:s,after}));
  }
 }
 if(route.target.road&&(await snapshot(p)).mapId===initial.mapId)await step(p,route.target.edge,touch,100);
 return route.target;
}
async function fixture(p,mapId,id){return p.evaluate(({mapId,id})=>{
 PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),q=m.portals.find(v=>v.id===id);
 const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},[dx,dy]=vectors[q.edge||'up'];
 const position={x:(q.x+.5)*32-dx*64,y:(q.y+.5)*32-dy*64};
 gameState.pixelWorld={version:1,mapId,position,facing:q.edge||'up',spawnId:'village'};PixelWorld.enter();return q;
},{mapId,id});}
async function main(){const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  const touch=mode!=='desktop';
  await p.click('#pw-menu');check(await p.getByRole('button',{name:/返回青雲城|返回青禾村/}).count()===0,mode+' no teleport return buttons');await p.keyboard.press('Escape');
  // Test character only: remove random-encounter AP so this verifies roads independently of battle rewards.
  await p.evaluate(()=>{gameState.player.level=999;gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;});
  const contract=()=>p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.inventory,gameState.dungeons,gameState.timeCycleDungeons,gameState.iteration,gameState.pixelStory.dialogue]));
  const before=await contract();
  const graph=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return Object.fromEntries(c.entries.filter(e=>['town','village','region'].includes(e.kind)).map(e=>[e.id,D.makeMap(e,c).portals.filter(v=>v.road)]));});
  const seen=new Set(['village']);
  async function visit(id){
   for(const q of graph[id])if(!seen.has(q.target)){
    seen.add(q.target);await walkTo(p,q.id,touch);let s=await snapshot(p);
    check(s.mapId===q.target,mode+' walk '+id+' → '+q.target);check(s.inputCount===0&&!s.menuOpen,mode+' arrival clears held direction');
    await p.clock.runFor(400);check((await snapshot(p)).mapId===q.target,mode+' no bounce '+q.target);
    if(['town','blackstone_cavern','village/ore_stream','chaos_sea'].includes(q.target))await p.screenshot({path:path.join(out,mode+'-'+q.target.replaceAll('/','-')+'.png')});
    await visit(q.target);const back=graph[q.target].find(v=>v.target===id);await walkTo(p,back.id,touch);check((await snapshot(p)).mapId===id,mode+' return '+q.target+' → '+id);
   }
  }
  await visit('village');check(seen.size===18,mode+' all outdoor maps walked from initial village spawn');check(before===await contract(),mode+' traversal no cost, rewards or gate activation');
  // E cannot jump from an approach. Level gating still rechecks on outward movement.
  let q=await fixture(p,'azure_foothills','next');await p.evaluate(()=>gameState.player.level=1);await p.keyboard.press('e');check((await snapshot(p)).mapId==='azure_foothills',mode+' E cannot teleport along a road');
  await step(p,q.edge,touch,900);check((await snapshot(p)).mapId==='azure_foothills'&&(await p.locator('#pw-message').innerText()).includes('需要等級'),mode+' level lock at road end');
  await p.evaluate(()=>gameState.player.level=999);await step(p,'down',touch,400);await step(p,'up',touch,600);check((await snapshot(p)).mapId==='blackstone_cavern',mode+' blocked road re-arms after stepping back');
  await p.click('#pw-menu');await p.getByRole('button',{name:/保存進度/}).click();const saved=await snapshot(p);await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  const loaded=await snapshot(p);check(loaded.mapId===saved.mapId&&Math.hypot(loaded.position.x-saved.position.x,loaded.position.y-saved.position.y)<1,mode+' road arrival persists through save/reload');
  await p.clock.runFor(400);check((await snapshot(p)).mapId===saved.mapId,mode+' reload does not bounce');
  await p.evaluate(()=>{gameState.player.ap=100;});q=await fixture(p,'town','dungeon:exp');await step(p,'up',touch,900);check((await snapshot(p)).mapId==='town'&&(await p.locator('#pw-message').innerText()).includes('先與'),mode+' special gate still requires keeper');
  await fixture(p,'town','dungeon:exp');await p.evaluate(id=>{gameState.pixelStory.dialogue[id]=true;},q.guardId);await step(p,'up',touch,900);check(await p.locator('#pw-dialog[open] .pw-hub-option').count()===5,mode+' activated special gate opens five original scene destinations');await p.keyboard.press('Escape');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' no viewport overflow');
  for(const file of ['index.html','js/pixel-world-data.js','js/pixel-world-view.js','js/pixel-world-renderer.js','js/pixel-gatekeepers.js','js/pixel-settlements.js']){const r=await p.request.get('http://127.0.0.1:8322/'+file);check(r.status()===200&&Buffer.compare(await r.body(),fs.readFileSync(path.resolve(__dirname,'..',file)))===0,mode+' HTTP current '+file);http.push(file);}
  await c.close();console.log(mode+' roads passed');
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,http,errors},null,2));console.log('PASS roads browser '+results.length);
}finally{await browser.close();}}
if(require.main===module)main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
module.exports={walkTo,fixture};
