'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/npc-service-voices-20261010');
fs.mkdirSync(out,{recursive:true});
const report={checks:0,people:[],errors:[],limitations:['Browser audio decoding and playback scheduling do not certify pronunciation or physical speaker output.']};
function check(value,message){assert.ok(value,message);report.checks++;}
async function place(p,spec){
 return p.evaluate(({mapId,id})=>{
  PixelLife.close();PixelJourney.close();PixelWorld.leave();gameState.player.level=1000;gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId),npc=all.find(n=>n.id===id);if(!npc)throw Error('No authored NPC '+mapId+'/'+id);
  const position=[[0,1],[0,-1],[1,0],[-1,0]].map(([x,y])=>({x:(npc.x+x+.5)*32,y:(npc.y+y+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(n=>Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>20));if(!position)throw Error('No adjacent point '+id);
  gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();return {id:npc.id,mapId,name:npc.name,characterId:npc.characterId,species:npc.species,profile:PixelNPCGreetings.profileFor(npc)};
 },spec);
}

async function main(){
 const queue=JSON.parse(fs.readFileSync(path.join(root,'art-source/npc-overhaul/village-voice-queue.json'),'utf8'));
 const processing=JSON.parse(fs.readFileSync(path.join(root,queue.processingReport),'utf8'));
 check(processing.files.length===216&&queue.people.length===72&&queue.status==='ready','complete approved voice batch');
 const hashes=new Set();
 for(const file of processing.files){const bytes=fs.readFileSync(path.join(root,file.gameFile)),hash=crypto.createHash('sha256').update(bytes).digest('hex');check(hash===file.sha256&&!hashes.has(hash),'unique verified clip '+file.gameFile);hashes.add(hash);}
 const browser=await chromium.launch();
 try{for(const mode of ['desktop','mobile']){
  const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:900}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile'});
  const p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.dismiss());await fresh(p);
  const npcs=await p.evaluate(()=>PixelNPCData.serviceProviders().map(n=>({id:n.id,mapId:n.mapId,characterId:PixelNPCIdentities.profile(n).characterId})));
  check(npcs.length===72&&new Set(npcs.map(n=>n.characterId)).size===72,'72 service identities '+mode);
  check(JSON.stringify(npcs.map(n=>n.characterId).sort())===JSON.stringify(queue.people.map(n=>n.characterId).sort()),'browser roster equals approved queue '+mode);
  for(const spec of npcs){
   const placed=await place(p,spec);await p.locator('#pw-canvas').focus();await p.keyboard.press('Shift');await p.evaluate(()=>PixelAudio.preload());
   const state=await p.evaluate(id=>{const profile=PixelNPCGreetings.profiles[id];return {profile,audio:PixelAudio.getSnapshot()};},spec.characterId);
   check(state.profile.sources.length===3&&new Set(state.profile.sources).size===3,'three distinct greeting sources '+spec.characterId);
   check(state.profile.mediaStatus==='ready'&&state.profile.sources.every(s=>state.audio.loaded.includes(s)),'ready scene clips preload '+spec.characterId);
   check(state.audio.failed.length===0&&state.audio.loaded.filter(s=>s.includes('/npc/')).length<=43,'bounded cache and no decode failures '+spec.characterId);
   let previous=null;const played=[];
   for(let i=0;i<30&&new Set(played).size<state.profile.sources.length;i++){
    const before=await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open||0);
    if(mode==='mobile')await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
    await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.npc_open||0)===n+1,before);
    const current=await p.evaluate(()=>PixelAudio.getSnapshot().lastSource);
    check(current.mode==='sample'&&state.profile.sources.includes(current.source)&&current.source!==previous,'correct nonrepeating voice '+spec.characterId+'/'+i);
    previous=current.source;played.push(current.source);
    check(await p.locator('#pl-service').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'dialogue fits '+mode);
    if(i===0&&report.people.filter(r=>r.mode===mode).length===0){await p.waitForFunction(()=>{const img=document.querySelector('.pl-portrait img');return img?.complete&&img.naturalWidth>0&&!img.hidden;});await p.clock.runFor(100);await p.screenshot({path:path.join(out,mode+'.png')});}
    await p.getByRole('button',{name:'返回行旅',exact:true}).click();
    check(await p.evaluate(()=>PixelAudio.getSnapshot().active===0),'close stops voice '+spec.characterId);await p.clock.runFor(100);
   }
   check(state.profile.sources.every(source=>played.includes(source)),'all three greetings played '+mode+'/'+spec.characterId);
   report.people.push({mode,...placed,played});
  }
  await context.close();console.log('PASS '+mode+': '+report.people.filter(r=>r.mode===mode).length+' NPCs, '+report.people.filter(r=>r.mode===mode).reduce((sum,r)=>sum+r.played.length,0)+' dialogue interactions');
 }
 check(report.errors.length===0,'no browser script errors');report.status='passed';
 }finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));await browser.close();}
 console.log('PASS '+report.checks+' checks');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
