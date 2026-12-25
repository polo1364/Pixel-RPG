'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/full-simulation/npc-audio');
fs.mkdirSync(out,{recursive:true});
const report={started:new Date().toISOString(),checks:[],canonical:[],assets:[],runtime:[],errors:[],gaps:[],limitations:['HTTP, AudioContext decoding and scheduled playback do not certify subjective voice quality, spoken text, gender, or physical-device audibility.','Pending canonical voices are reported as content gaps; this test does not invent recordings or silently substitute another person.']};
function check(value,label){assert.ok(value,label);report.checks.push(label);}
function save(){fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));}

async function catalog(p){
 const data=await p.evaluate(()=>({people:PixelNPCIdentities.people.map(person=>{const npc={id:person.aliases[0],characterId:person.characterId},id=PixelNPCGreetings.profileFor(npc),profile=PixelNPCGreetings.profiles[id];return {characterId:person.characterId,name:person.name,aliases:person.aliases,status:person.voiceStatus,gender:person.voiceGender,id,phrases:profile?.phrases,sources:profile?.sources,personSources:person.voices,profileStatus:profile?.mediaStatus};}),profiles:Object.entries(PixelNPCGreetings.profiles).map(([id,p])=>({id,sources:p.sources,fallback:p.fallbackSources||[]})),effects:Object.values(PixelAudioManifest.sounds).flatMap(s=>s.sources)}));
 const unique=new Set(data.effects);
 for(const row of data.people){
  check(row.id===row.characterId,'canonical route '+row.characterId);
  check(row.sources?.length===3&&row.phrases?.length===3&&new Set(row.sources).size===3,'three authored phrases '+row.characterId);
  check(JSON.stringify(row.sources)===JSON.stringify(row.personSources)&&row.status===row.profileStatus,'identity and greeting sources agree '+row.characterId);
  row.files=row.sources.map(source=>{const file=path.resolve(root,source);check(file.startsWith(root+path.sep),'workspace audio path '+source);const exists=fs.existsSync(file);return {source,exists,bytes:exists?fs.statSync(file).size:0};});
  if(row.files.some(f=>!f.exists))report.gaps.push({kind:'canonical-voice-content',id:row.characterId,status:row.status,missing:row.files.filter(f=>!f.exists).map(f=>f.source)});
  if(row.status==='ready')check(row.files.every(f=>f.exists&&f.bytes>0),'ready canonical audio exists '+row.characterId);
  report.canonical.push(row);
 }
 for(const profile of data.profiles)for(const src of [...profile.sources,...profile.fallback])unique.add(src);
 report.catalog={canonicalPeople:data.people.length,canonicalSources:new Set(data.people.flatMap(p=>p.sources)).size,readyPeople:data.people.filter(p=>p.status==='ready').length,pendingPeople:data.people.filter(p=>p.status==='pending').length,uniqueReferencedSources:unique.size};
 return [...unique].map(source=>({source,exists:fs.existsSync(path.resolve(root,source))}));
}

async function decodeAll(p,files){
 await p.evaluate(()=>window.npcAuditContext=new AudioContext());
 try{
  for(let start=0;start<files.length;start+=96){
   const rows=await p.evaluate(async list=>{
    const rows=new Array(list.length);let cursor=0;
    async function worker(){while(cursor<list.length){const index=cursor++,file=list[index];try{const response=await fetch(file.source);if(!response.ok){rows[index]={...file,http:response.status,decoded:false};continue;}const bytes=await response.arrayBuffer(),byteLength=bytes.byteLength,audio=await npcAuditContext.decodeAudioData(bytes);let peak=0;for(let c=0;c<audio.numberOfChannels;c++){const values=audio.getChannelData(c);for(let i=0;i<values.length;i++)peak=Math.max(peak,Math.abs(values[i]));}rows[index]={...file,http:response.status,decoded:true,bytes:byteLength,duration:audio.duration,channels:audio.numberOfChannels,sampleRate:audio.sampleRate,peak};}catch(error){rows[index]={...file,decoded:false,error:String(error)};}}}
    await Promise.all(Array.from({length:4},worker));return rows;
   },files.slice(start,start+96));
   for(const row of rows){if(row.exists)check(row.http===200&&row.decoded&&row.duration>0&&row.channels>0&&row.peak>0,'browser fetch/decode nonempty '+row.source);else check(row.http===404&&!row.decoded,'missing file independently confirmed HTTP 404 '+row.source);report.assets.push(row);}
   console.log('audio audited '+report.assets.length+'/'+files.length);save();
  }
 }finally{await p.evaluate(()=>npcAuditContext.close());}
}

async function place(p,spec){
 return p.evaluate(({mapId,id})=>{
  PixelLife.close();PixelJourney.close();PixelWorld.leave();gameState.player.level=1000;gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId),npc=all.find(n=>n.id===id);if(!npc)throw Error('No authored NPC '+mapId+'/'+id);
  const position=[[0,1],[0,-1],[1,0],[-1,0]].map(([x,y])=>({x:(npc.x+x+.5)*32,y:(npc.y+y+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(n=>Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>20));if(!position)throw Error('No adjacent point '+id);
  gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();return {id:npc.id,mapId,name:npc.name,characterId:npc.characterId,species:npc.species,profile:PixelNPCGreetings.profileFor(npc)};
 },spec);
}

async function runtime(p,mode){
 const samples=await p.evaluate(()=>{
  const list=[];for(const group of ['inn','cultivation']){const mapId=PixelVillageDesigns.buildingFor('village',group).roomId,npc=PixelLife.npcs(mapId).find(n=>n.serviceGroup===group);list.push({mapId,id:npc.id,kind:'canonical-pending'});}
  for(const mapId of ['village','azure_foothills']){const npc=PixelLife.npcs(mapId).find(n=>n.species&&PixelNPCGreetings.profiles[PixelNPCGreetings.profileFor(n)]?.sources.length===2);if(npc)list.push({mapId,id:npc.id,kind:'animal'});}
  list.push({mapId:PixelLife.curiosVisit().mapId,id:'town-curios',kind:'merchant'});return list;
 });
 check(samples.length===5,mode+' actual pending, animal and roaming merchant samples');
 for(const spec of samples){
  const placed=await place(p,spec);await p.locator('#pw-canvas').focus();
  const beforeGesture=await p.evaluate(()=>PixelAudio.getSnapshot());
  // A normal trusted movement key triggers the production scene-aware preload.
  await p.keyboard.press('Shift');await p.evaluate(()=>PixelAudio.preload());
  const loaded=await p.evaluate(()=>PixelAudio.getSnapshot());
  const sources=await p.evaluate(({id,kind})=>{const n=PixelLife.npcs(PixelWorld.getSnapshot().mapId).find(n=>n.id===id),profile=PixelNPCGreetings.profiles[PixelNPCGreetings.profileFor(n)];return kind==='merchant'?PixelNPCGreetings.profiles['curios-merchant'].sources:kind==='canonical-pending'&&profile.mediaStatus==='pending'?[]:profile.sources;},spec);
  check(loaded.unlocked&&loaded.failed.length===0&&loaded.pending.length===0,mode+' scene preload resolves '+spec.id);
  check(sources.every(src=>loaded.loaded.includes(src))&&loaded.loaded.filter(s=>s.includes('/npc/')).length<=43,mode+' scene sources loaded within bounded cache '+spec.id);
  const result={mode,...placed,kind:spec.kind,preloadBefore:beforeGesture.loaded.length,preloadAfter:loaded.loaded.length,sources,played:[]};let previous=null;
  for(let turn=0;turn<6;turn++){
   const count=await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open||0);
   if(mode==='mobile')await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
   await p.waitForFunction(count=>(PixelAudio.getSnapshot().playedTypes.npc_open||0)===count+1,count);
   const actual=await p.evaluate(()=>PixelAudio.getSnapshot().lastSource);
   if(sources.length){check(actual.mode==='sample'&&sources.includes(actual.source)&&actual.source!==previous,mode+' authored nonrepeating sample '+spec.id+'/'+turn);previous=actual.source;}
   else check(actual.mode==='synth'&&actual.source===null,mode+' pending identity uses nonverbal cue '+spec.id+'/'+turn);
   result.played.push(actual);
   if(turn===0){const next=p.locator('#pl-body .ps-actions button').filter({hasText:/^(繼續交談|輕聲招呼)$/});if(await next.count()){await next.click();check(await p.evaluate(()=>(PixelAudio.getSnapshot().playedTypes.npc_open||0))===count+1,mode+' dialogue continuation does not replay '+spec.id);}check(await p.locator('#pl-service').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' dialogue fits '+spec.id);await p.screenshot({path:path.join(out,mode+'-'+spec.kind+'-'+report.runtime.length+'.png')});}
   await p.getByRole('button',{name:'返回行旅',exact:true}).click();check(await p.evaluate(()=>PixelAudio.getSnapshot().active===0),mode+' close stops sampled greeting '+spec.id);await p.clock.runFor(100);
  }
  await p.evaluate(()=>PixelAudio.setVolumes({sfxVolume:0}));const count=await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open||0);
  if(mode==='mobile')await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
  check(await p.evaluate(count=>(PixelAudio.getSnapshot().playedTypes.npc_open||0)===count&&PixelAudio.getSnapshot().active===0,count),mode+' mute suppresses dialogue audio '+spec.id);
  await p.getByRole('button',{name:'返回行旅',exact:true}).click();await p.evaluate(()=>PixelAudio.setVolumes({sfxVolume:.72}));await p.clock.runFor(100);report.runtime.push(result);save();
 }
}

async function main(){const browser=await chromium.launch();try{for(const mode of ['desktop','mobile']){const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:900}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.dismiss());await fresh(p);if(mode==='desktop'){const files=await catalog(p);await decodeAll(p,files);}await runtime(p,mode);await context.close();}check(report.errors.length===0,'no browser script exceptions');report.status=report.gaps.length?'verified-with-content-gaps':'passed';report.finished=new Date().toISOString();save();console.log(report.status+' '+report.checks.length+' checks, '+report.assets.filter(a=>a.decoded).length+' decoded, '+report.gaps.length+' canonical people missing recordings');}catch(e){report.status='failed';report.failure=String(e.stack||e);save();throw e;}finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
