'use strict';
// Exercise the actual browser renderers at eight offsets without advancing a save.
// Expose private lookup tables only on the test page. Never edit the served files.
const assert=require('node:assert/strict');
const fs=require('node:fs'),{chromium}=require('playwright');
const manifest=fs.readFileSync('docs/skill-vfx-batches.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.slice(1,-1).split('","'));
const catalog=require('../assets/battles/skill-preview/catalog.json');
const built=require('../tools/build-skill-vfx-catalog.cjs').build().effects;
assert.equal(manifest.length,1109);
assert.equal(new Set(manifest.map(r=>r[3])).size,1109);
for(const entries of [catalog.effects,built]){
 const names=new Map(entries.map(e=>[e.key,e.name]));
 assert.equal(entries.length,manifest.length);
 for(const row of manifest)assert.equal(names.get(row[3]),row[5],row[3]);
}
// Legacy monsters may have no live encounter. Use their preview sprite as a fixture.
const castNames={};
for(const [i,row] of manifest.entries()){
 const group=row[1];
 if(!/^B05-0[1-7]$/.test(group))continue;
 const art=fs.readFileSync('previews/sword-vfx/'+group.toLowerCase()+'/arts.js','utf8');
 const n=art.match(/castNames:\[([^\]]+)/),fallback=art.match(/castNames:Array\(\d+\).fill\('([^']+)'/);
 castNames[row[3]]=fallback?fallback[1]:n[1].split(',')[i-manifest.findIndex(r=>r[1]===group)].replaceAll(/['" ]/g,'');
}
const base='http://127.0.0.1:8322/';
(async()=>{
const b=await chromium.launch();
try{
const p=await b.newPage();
const errors=[];p.on('pageerror',e=>errors.push(e.message));
for(const [file,at,hook] of [
 ['pixel-companion-art','function trigger(','window.auditAlly={routes,petSkills,paint};'],
 ['audio-enhance','function sourcesFor(','window.auditSamples=dungeonSamples;window.auditAudio=sourcesFor;']
]){
 await p.route('**/js/'+file+'.js*',async route=>{
  const response=await route.fetch(),body=await response.text();
  if(!body.includes(at))throw Error(file);
  await route.fulfill({response,body:body.replace(at,hook+at)});
 });
}
await p.goto(base);await p.evaluate(()=>PixelBattleVfx.ready);
const list=await p.evaluate(({manifest,catalog,castNames})=>{
 const byKey=new Map(catalog.effects.map(e=>[e.key,e]));
 window.jobs=[];
 return manifest.map(([batch,group,status,key,owner,name,kind])=>{
  const e=byKey.get(key),row={batch,group,key,owner,name,kind};
  if(!e)return {...row,error:'catalog'};
  const a=key.split('/'),id=e.id;
  const event=a[0]==='normal'?{kind:a[1]==='class'?'normal':a[1],ownerId:a[2],skillId:'normal',className:owner}:
   a[0]==='shared'?{kind:'shared',skillId:id,className:owner}:
   a[0]==='class'?{kind:'class',skillId:id,className:owner}:
   a[0]==='monster'?{kind:'monster',ownerId:a[1],skillId:id}:
   {kind:a[0],ownerId:a[1],skillIndex:Number(a[2])};
  const resolved=PixelBattleVfx.resolve(event)?.key;
  if(resolved!==key)throw Error('event '+key+' -> '+resolved);
  const route=a[0]==='monster'?PixelDungeonArt.route(id):
   a[0]==='normal'?PixelNormalArt.route(key):
   a[0]==='shared'?PixelBattleVfx.sharedArt(key)||PixelInsightArt.route(key):
   a[0]==='class'?PixelProfessionArt.route(id):
   a[0]==='pet'?auditAlly.petSkills.get(key):auditAlly.routes.get(key);
  jobs.push({e,route,owner,model:castNames[key]});
  const sound=route?.sound==='dungeon_swordorbit'?route.sound+'-1':route?.sound;
  return {...row,catName:e.name,target:e.target,sound,src:sound&&auditAudio(sound)?.[0],hit:route?.hit??.61,seg:route?.segment,idx:route?.index??route?.id,trim:route?.trim,tracked:route?.tracked,extra:Object.entries(route??{}).filter(([k,v])=>k!=="sound"&&typeof v==="string"&&v.startsWith("dungeon_")).map(([,v])=>v)};
 });
},{manifest,catalog,castNames});

assert.equal(new Set(list.map(x=>x.sound)).size,list.length);
const sounds=await p.evaluate(async()=>{
 const ctx=new OfflineAudioContext(1,44100,44100);
 const samples=[...new Set(auditSamples)];
 const out=[];
 for(let i=0;i<samples.length;i+=8){
  out.push(...await Promise.all(samples.slice(i,i+8).map(async key=>{
   const src=auditAudio(key)[0];
   try{
    const f=await fetch(src);if(!f.ok)throw Error(f.status);
    const buf=await ctx.decodeAudioData(await f.arrayBuffer());
    const pcm=new Float32Array(buf.length);
    for(let j=0;j<buf.numberOfChannels;j++){
     const ch=buf.getChannelData(j);for(let n=0;n<pcm.length;n++)pcm[n]+=ch[n]/buf.numberOfChannels;
    }
    let peak=0,power=0;const env=[];
    for(let n=0;n<pcm.length;n++){peak=Math.max(peak,Math.abs(pcm[n]));power+=pcm[n]**2;const t=Math.floor(n/441);env[t]=(env[t]||0)+pcm[n]**2}
    const digest=await crypto.subtle.digest('SHA-256',pcm);
    return {key,src,duration:buf.duration,peak,rms:Math.sqrt(power/pcm.length),hash:[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join(''),env};
   }catch(e){return {key,src,error:String(e)}}
  })));
 }
 return out;
});

const audio=new Map(sounds.map(s=>[s.key,s]));
for(const s of sounds)assert.ok(!s.error&&s.peak>.001,s.key+' '+(s.error||'silent'));
assert.equal(new Set(sounds.map(s=>s.hash)).size,sounds.length,'duplicate PCM');
for(const row of list){
 const a=audio.get(row.sound);
 assert.ok(row.src&&a&&a.src===row.src&&(row.trim??1)>0,row.key);
 for(const key of row.extra)assert.ok(audio.has(key),key);
 if(row.seg){
  const [start,end]=row.seg;
  assert.ok(start>=0&&end<=a.duration+.03&&a.env.slice(Math.floor(start*100),Math.ceil(end*100)).some(n=>n>.0001),row.key);
 }
}
const result=[];
for(let start=0;start<list.length;start+=40){
const block=await p.evaluate(async start=>{
 const cv=document.createElement('canvas');cv.width=480;cv.height=240;
 const c=cv.getContext('2d',{willReadFrequently:true});
 const result=[];
 const role='劍仙真君',heroArt=[PixelBattleCharacterArt.get(role),PixelBattleCharacterArt.sprite(role)];
 await heroArt[1].decode();
 for(const {e,route:r,owner,model} of jobs.slice(start,start+40)){
  try{
   const arr=[],counts=[];
   const kind=e.key.split('/')[0],hero=kind==='shared'||kind==='class'||e.key.startsWith('normal/class/')||e.key.startsWith('normal/pet/');
   const sx=hero?105:362,tx=r.tracked||kind==='class'||r.profession?362:e.target==='player'?105:362,ty=184;
   let foe=[];
   if(kind==='monster'&&r.caster){
    const alias=owner.replace(/^火行(?=妖獸|妖王|魔尊)/,'烈焰').replace(/^土行(?=妖獸|妖王|魔尊)/,'大地');
    const art=PixelMonsterArt.get(e.key.split('/')[1])||PixelMonsterArtData.records.find(x=>x.name===alias)||PixelMonsterArt.resolve({name:owner})||PixelMonsterArtData.records.find(x=>x.name===model);
    if(art){const im=new Image();im.src=art.file;await im.decode();foe=[art,im]}
   }
   const arena={px:105,py:184,sx,sy:184,tx,ty,width:480,height:240,counterAge:-1,value:2,since:.12,recent:.4,shield:true,actions:2,stacks:2,cap:5,stage:1,elapsed:.63,boon:'damage',unityCount:2,actors:{hero:heroArt,foe}};
   for(const dt of [-.72,-.48,-.22,-.075,.045,.155,.34,.49]){
    const t=Math.max((r.hit??.61)*.28,(r.hit??.61)+dt);cv.width=480;arena.elapsed=Math.max(0,dt);arena.stage=2;arena.stacks=arena.cap=3;
    if(kind==='pet'||kind==='companion'){
     c.translate(tx,133);auditAlly.paint(c,r.id,t,0,'atk',-200,0);
    }else{
     for(const front of [false,true])(r.paint||PixelDungeonArt.paint)(c,r.index,t,front,arena);
    }
    const data=c.getImageData(0,0,480,240).data;
    let count=0;for(let n=3;n<data.length;n+=4)if(data[n]>8)count++;
    counts.push(count);arr.push(...new Uint8Array(await crypto.subtle.digest('SHA-256',data)));
   }
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(arr)))].map(x=>x.toString(16).padStart(2,'0')).join('');
   result.push({key:e.key,actorMissing:!!r.caster&&!foe[0],counts,hash});
  }catch(err){result.push({key:e.key,error:String(err)})}
 }
 return result;
},start);
result.push(...block);
}

// Opening delays and short normal attacks can leave the first or last sample empty.
for(const v of result)assert.ok(!v.error&&!v.actorMissing&&v.counts.slice(2,7).every(n=>n>0),v.key+' '+(v.error||'missing art'));
assert.equal(result.length,list.length);
assert.equal(new Set(result.map(v=>v.hash)).size,list.length,'duplicate sampled animation');
assert.deepEqual(errors,[]);
console.log('PASS',result.length,'effects,',sounds.length,'decoded audio files');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
