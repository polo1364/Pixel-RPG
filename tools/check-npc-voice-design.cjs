'use strict';
// Read-only staging check. Passing does not certify pronunciation or publish audio.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),batch='art-source/audio/npc-voice-design-20261009';
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const briefs=read(`${batch}/briefs.json`),report=read(`${batch}/processing-report.json`),receipts=read(`${batch}/download-receipts.json`);
const queue=read('art-source/npc-overhaul/village-voice-queue.json'),roster=read('art-source/npc-overhaul/people.json');
const people=new Map(roster.people.map(p=>[p.characterId,p])),expected=new Set(queue.people.map(p=>p.characterId));
assert.equal(queue.people.length,expected.size,'duplicate queue identity');
assert.equal(queue.characters,queue.people.reduce((sum,p)=>sum+p.takes.reduce((n,t)=>n+[...t.text].length,0),0),'queue character total drift');
const expectedProduction=new Map();
for(const p of queue.people){
 const canonical=people.get(p.characterId);assert.ok(canonical,'unknown queue identity');
 for(const field of ['name','gender','age'])assert.equal(p[field],canonical[field],`queue ${field}`);
 assert.equal(p.takes.length,3,'queue must contain three takes');
 for(const [index,take] of p.takes.entries()){
  assert.equal(take.text,canonical.greetings[index],'queue subtitle drift');
  assert.equal(take.path,canonical.voices[index],'queue audio path drift');
  expectedProduction.set(`${p.characterId}:${index+1}`,take);
 }
}
assert.equal(briefs.customTraining,false);assert.equal(briefs.sharedBaseModelAllowed,true);
const registeredIds=report.registeredCharacters||[];
assert.equal(new Set(registeredIds).size,registeredIds.length,'duplicate registered character');
assert.deepEqual(briefs.registeredCharacters||[],registeredIds);
assert.equal(briefs.gameAssetsReplaced,registeredIds.length>0);assert.equal(report.gameAssetsReplaced,registeredIds.length>0);
assert.equal(briefs.people.length,expected.size);
assert.deepEqual(new Set(briefs.people.map(p=>p.characterId)),expected,'staging must cover exactly the service queue');
const lines=new Set(),directions=new Set(),prompts=new Set(),voices=new Set(),byId=new Map();
const old=read('art-source/audio/npc-individual-20261009/processing-report.json');
const legacyLines=new Set(old.files.map(f=>f.text));
for(const p of briefs.people){
 const canonical=people.get(p.characterId);
 for(const key of ['name','gender','age','service','aliases'])assert.deepEqual(p[key],canonical[key],`${p.name}: canonical ${key}`);
 assert.equal(p.greetings.length,3,`${p.name}: three takes required`);
 for(const text of p.greetings){
  assert.ok(typeof text==='string'&&text.trim(),`${p.name}: blank line`);
  assert.ok(!lines.has(text),`${p.name}: repeated authored greeting`);
  assert.ok(!legacyLines.has(text),`${p.name}: legacy template copied`);lines.add(text);
 }
 for(const [key,seen] of [['direction',directions],['designPrompt',prompts]]){
  assert.ok(typeof p[key]==='string'&&p[key].trim(),`${p.name}: missing ${key}`);
  assert.ok(!seen.has(p[key]),`${p.name}: repeated ${key}`);seen.add(p[key]);
 }
 assert.ok(p.canonEvidence&&p.directionSource);
 if(p.providerVoiceId){assert.ok(!voices.has(p.providerVoiceId),'designed voice ID reused');voices.add(p.providerVoiceId);}
 byId.set(p.characterId,p);
}
assert.equal(briefs.authoredCharacters,byId.size);assert.equal(briefs.authoredGreetings,lines.size);
function verifyHash(file,sha){
 const absolute=path.resolve(root,file);
 assert.ok(absolute.startsWith(root+path.sep),'evidence must remain inside project');
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex'),sha,file);
}
const takes=new Map(),keys=new Set();
assert.equal(receipts.files.length,report.files.length,'every processed clip needs one receipt');
for(const f of report.files){
 const p=byId.get(f.characterId),key=`${f.characterId}:${f.take}`;
 assert.ok(p&&Number.isInteger(f.take)&&f.take>=1&&f.take<=3,'unknown character or take');
 assert.ok(!keys.has(key),'duplicate processed take');keys.add(key);
 assert.equal(f.name,p.name);assert.equal(f.text,p.greetings[f.take-1],'recorded text must match draft');
 assert.ok(p.providerVoiceId);assert.equal(f.voiceId,p.providerVoiceId,'wrong character voice');
 const matches=receipts.files.filter(r=>r.characterId===f.characterId&&r.take===f.take);
 assert.equal(matches.length,1,'missing or duplicate download receipt');
 for(const field of ['name','text','voiceId','model','source','sha256','downloadName'])assert.equal(f[field],matches[0][field],`receipt ${field}`);
 verifyHash(f.source,f.sha256);verifyHash(f.previewFile,f.previewSha256);
 assert.ok(Number.isFinite(f.durationSeconds)&&f.durationSeconds>0,'invalid duration');
 assert.ok(Number.isFinite(f.peakDbFS)&&f.peakDbFS<=-3,'invalid peak');
 takes.set(f.characterId,(takes.get(f.characterId)||0)+1);
}
// Historical assets are retained; the queue selects the current mixed-generation report.
assert.equal(old.files.length,expectedProduction.size,'historical report missing or extra takes');
for(const f of old.files)verifyHash(f.gameFile,f.sha256);
const active=read(queue.processingReport);
assert.equal(active.files.length,expectedProduction.size,'production report missing or extra takes');
const productionKeys=new Set();
for(const f of active.files){
 const key=`${f.characterId}:${f.take}`,take=expectedProduction.get(key);
 assert.ok(take&&!productionKeys.has(key),'unknown or duplicate production take');productionKeys.add(key);
 assert.equal(f.gameFile,take.path,'production path drift');assert.equal(f.text,take.text,'production subtitle drift');
 verifyHash(f.gameFile,f.sha256);
}
for(const id of registeredIds){
 const draft=byId.get(id),person=people.get(id);assert.ok(draft&&person,'unknown registered identity');
 assert.equal(takes.get(id),3,'registered NPC requires three verified recordings');
 assert.deepEqual(person.greetings,draft.greetings);assert.equal(person.voiceIdentity.providerVoiceId,draft.providerVoiceId);
 for(const f of report.files.filter(f=>f.characterId===id)){
  assert.equal(person.voices[f.take-1],f.gameFile);verifyHash(f.gameFile,f.previewSha256);verifyHash(f.master,f.masterSha256);
 }
}
console.log(JSON.stringify({status:'PASS',authoredCharacters:byId.size,uniqueGreetings:lines.size,designedVoiceIds:voices.size,downloadedGreetings:report.files.length,completeThreeTakeSets:[...takes.values()].filter(n=>n===3).length,historicalHashesUnchanged:old.files.length,activeProductionClips:active.files.length,registeredCharacters:registeredIds.length,humanListeningVerified:false,gameAssetsReplaced:report.gameAssetsReplaced},null,2));
