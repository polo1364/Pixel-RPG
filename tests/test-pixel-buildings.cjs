'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/buildings-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(v,t){assert.ok(v,t);checks.push(t);}
async function snapshot(p){return p.evaluate(()=>PixelWorld.getSnapshot());}
async function move(p,direction,ms=900,touch=false){
 if(touch){const r=await p.locator(`[data-direction=${direction}]`).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.clock.runFor(ms);await p.mouse.up();}
 else{const key='Arrow'+direction[0].toUpperCase()+direction.slice(1);await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);}
}
// Only the isolated context is positioned near a door. Crossing it always uses actual input.
async function approach(p,mapId,portalId,offset=2){
 await p.evaluate(({mapId,portalId,offset})=>{
  PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),door=m.portals.find(v=>v.id===portalId);
  const [dx,dy]=({left:[1,0],right:[-1,0],up:[0,1],down:[0,-1]})[door.edge||'up'];
  const position={x:(door.x+.5+dx*offset)*D.TILE,y:(door.y+.5+dy*offset)*D.TILE};if(!D.canStand(m,position.x,position.y))throw Error('Blocked approach '+mapId+'/'+portalId);
  // This regression isolates door/contact behavior; local gate dialogue is covered separately.
  if(door.guardId){gameState.pixelStory.dialogue ||= {};gameState.pixelStory.dialogue[door.guardId]=true;}
  gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();
 },{mapId,portalId,offset});
 await p.locator('#pw-canvas').focus();
}
async function shot(p,name){await p.evaluate(async()=>{await Promise.all([PixelWorldRenderer.interiorProps,PixelWorldRenderer.interiorTiles].map(image=>image.decode()));});await p.clock.runFor(60);await p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});}
(async()=>{let browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const options={viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'};
  let c=await browser.newContext(options),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  // Headless Chromium's GPU process fails (SharedImageManager mailbox error) after ~50 fake-clock map loads in one browser (shared GPU process).
  // A real-time 70-house run in Chromium and the packaged app stays stable, so relaunch the browser every 20 houses.
  let visited=0;
  const recycle=async()=>{if(++visited%20)return;await c.close();await browser.close();browser=await chromium.launch();c=await browser.newContext(options);p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);};
  const rooms=await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.filter(e=>e.kind==='interior'&&e.id.startsWith('interior/village/')));
  check(rooms.length===70,mode+' ten original houses and sixty settlement houses have interiors');
  for(const room of rooms.filter(e=>mode==='desktop'||e.id==='interior/village/inn'||e.id==='interior/village/herbalist')){
   await recycle();if(room.regionId)await p.evaluate(()=>gameState.player.level=999);
   const key=room.id.split('/').at(-1);await approach(p,room.parentId,'door:'+key);
   const before=await p.evaluate(()=>({ap:gameState.player.ap,gold:gameState.player.gold,inventory:JSON.stringify(gameState.inventory)}));
   await move(p,'up',1200,mode!=='desktop');check((await snapshot(p)).mapId===room.id,mode+' walking enters '+room.id);
   await p.clock.runFor(1200);check((await snapshot(p)).mapId===room.id&&(await snapshot(p)).inputCount===0,mode+' arrival never loops '+room.id);
   if(mode==='desktop'||key==='inn')await shot(p,mode+'-'+room.parentId+'-'+key);
   if(key==='herbalist'){
    // The counter is staffed: talk to the herbalist inside this room, then use the existing shop.
    await require('./pixel-service-test-helpers.cjs').visitService(p,'shop');
    check(await p.locator('#pj-panel[data-screen=shop]').isVisible(),mode+' indoor herb counter opens native shop');await p.keyboard.press('Escape');
    // Restore the interior entrance for the independent exit test.
    await p.evaluate(id=>{PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(id),c);gameState.pixelWorld={version:1,mapId:id,position:{x:(m.spawn.x+.5)*32,y:(m.spawn.y+.5)*32},facing:'down',spawnId:'village'};PixelWorld.enter();},room.id);
   }
   await move(p,'down',1200,mode!=='desktop');const after=await snapshot(p);
   check(after.mapId===room.parentId&&Math.abs(after.position.x-(room.door.x+.5)*32)<1,mode+' exit returns to original house '+room.id);
   await p.clock.runFor(1000);check((await snapshot(p)).mapId===room.parentId,mode+' exterior landing stays outside');
   check(await p.evaluate(b=>gameState.player.ap===b.ap&&gameState.player.gold===b.gold&&JSON.stringify(gameState.inventory)===b.inventory,before),mode+' enter/exit has no cost or rewards');
  }
  await approach(p,'village','gate');await move(p,'right',900,mode!=='desktop');check((await snapshot(p)).mapId==='azure_foothills',mode+' field gate automatically changes map');
  await approach(p,'azure_foothills','village');await move(p,'left',900,mode!=='desktop');check((await snapshot(p)).mapId==='village',mode+' return gate automatically changes map');
  if(mode==='desktop'){
   await approach(p,'village','door:inn',0);await move(p,'right',80);check((await snapshot(p)).mapId==='village','loading on a threshold does not trigger immediately');
   await move(p,'right',400);await move(p,'left',650);check((await snapshot(p)).mapId==='interior/village/inn','door re-arms after stepping away');
   await p.click('#pw-menu');await p.getByRole('button',{name:/保存進度/}).click();await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check((await snapshot(p)).mapId==='interior/village/inn','saved interior restored after real reload');
   await p.evaluate(()=>gameState.player.level=1);await approach(p,'azure_foothills','next');await move(p,'up');check((await snapshot(p)).mapId==='azure_foothills'&&await p.locator('#pw-message').innerText().then(t=>t.includes('需要等級')),'locked region stays locked on automatic contact');
   await p.evaluate(()=>{gameState.pixelStory.dialogue ||= {};gameState.pixelStory.dialogue[PixelGatekeepers.key('town','dungeon:exp')]=true;});await approach(p,'town','dungeon:exp');await move(p,'up');check(await p.locator('#pw-dialog.pw-hub-dialog[open]').isVisible()&&(await snapshot(p)).mapId==='town','multi-destination gate automatically opens chooser');
   await p.keyboard.press('Escape');await move(p,'up',80);check(!await p.locator('#pw-dialog.pw-hub-dialog[open]').isVisible(),'closing chooser does not immediately reopen it');
   await move(p,'right',400);await move(p,'left',650);check(await p.locator('#pw-dialog.pw-hub-dialog[open]').isVisible(),'chooser re-arms after leaving threshold');
   await p.keyboard.press('Escape');
  }
  await c.close();console.log(mode+' buildings passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS buildings '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
