'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const story=require('../js/pixel-story-data.js'),m=require('../art-source/opening-pixel-v3-hd/manifest.json');
const root=path.resolve(__dirname,'..'),npcData=require('../js/pixel-npc-data.js');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const names=Object.fromEntries([...fs.readFileSync(path.join(root,'js/pixel-life.js'),'utf8').matchAll(/\{id:'([^']+)',name:'([^']+)'/g)].map(m=>[m[1],m[2]]));
const villagers=Object.entries(names).map(([id,name])=>({id,name}));
function currentNpc(id){
 const mapId=npcData.location(id,'village'),kind=mapId.startsWith('interior/')?'interior':'village';
 return npcData.candidates({entry:{id:mapId,kind}},villagers).find(n=>n.id===id);
}
assert.equal(m.delivery.durationSeconds,120);assert.equal(m.shots.length,13);
assert.equal(m.delivery.canvasWidth,1920);assert.equal(m.delivery.canvasHeight,1080);
assert.equal(m.assets.filter(a=>a.kind==='hero').length,9);
assert.equal(new Set(m.shots.flatMap(s=>s.characters.filter(c=>c.role==='protagonist').map(c=>c.className))).size,9);
let at=0,count=0;
for(const shot of m.shots){
 assert.equal(shot.start,at);at+=shot.duration;assert.ok(fs.existsSync(path.join(root,shot.image)));
 for(const actor of shot.characters){
  assert.ok(fs.existsSync(path.join(root,actor.reference)),shot.id+' canonical actor art');
  if(actor.role==='npc'){assert.equal(names[actor.id],actor.name,shot.id+' current NPC identity');assert.equal(currentNpc(actor.id)?.name,actor.name,shot.id+' current NPC roster');}
 }
 for(const source of shot.source){if(source.file!=='js/pixel-story-data.js')continue;
  const chapter=story.chapters.find(r=>r.chapterId===source.chapterId);assert.ok(chapter);
  const indices=[...source.field.matchAll(/\[(\d+)\]/g)].map(v=>+v[1]);
  const value=source.field.startsWith('intro')?chapter.intro[indices[0]]:chapter.steps[indices[0]].lines[indices[1]];
  assert.equal(source.text,value);assert.ok(value.includes(source.excerpt));count++;
 }
 for(const c of shot.captions){assert.ok(c.start>=shot.start&&c.end<=at&&c.end>c.start);
  if(shot.id!=='title')assert.ok(shot.source.some(x=>x.text.includes(c.text)),shot.id+' original caption');
  if(c.speaker&&c.speaker!=='序章原文')assert.ok(shot.source.some(x=>{
   if(!x.text.includes(c.text)||!x.chapterId)return false;
   const route=story.chapters.find(r=>r.chapterId===x.chapterId);
   const npc=x.field.startsWith('intro')?route.start:route.steps[+x.field.match(/\[(\d+)\]/)[1]].npc;
   return names[npc]===c.speaker;
  }),shot.id+' correct original speaker');
 }
}
assert.equal(at,120);
// Story/NPC modules grow after film production. Check their referenced text, speakers
// and identities above; keep immutable source-art hashes instead of freezing gameplay.
assert.equal(hash('js/class-art.js'),m.hashes['js/class-art.js'],'Canonical class art mapping');
const normalization=require('../art-source/opening-pixel-v3-hd/normalization.json');
assert.deepEqual(normalization.assets.map(a=>a.id).sort(),m.assets.map(a=>a.id).sort(),'Every film asset has provenance');
for(const asset of normalization.assets){
 assert.equal(hash('art-source/opening-pixel-v3-hd/sources/'+asset.id+'.png'),asset.sourceSha256,'Immutable source '+asset.id);
 assert.equal(hash('art-source/opening-pixel-v3-hd/normalized/'+asset.id+'.png'),asset.normalizedSha256,'Immutable normalized asset '+asset.id);
}
for(const actor of normalization.actors)assert.equal(hash(actor.source),actor.sourceSha256,'Canonical protagonist art '+actor.id);
const timeline=require('../assets/opening/timeline.json');assert.equal(timeline.duration,120);assert.deepEqual(timeline.shots.map(s=>s.captions),m.shots.map(s=>s.captions));
console.log(`PASS film data: 13 ordered scenes, 9 separate protagonists, ${count} verified sources, all captions original, duration 120s.`);
