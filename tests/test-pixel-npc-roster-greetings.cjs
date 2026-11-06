'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'..'),builder=path.join(root,'tools/build-npc-identity-roster.cjs');
const rosterPath=path.join(root,'art-source/npc-overhaul/people.json'),original=fs.readFileSync(rosterPath,'utf8'),seed=JSON.parse(original);
const actualRequire=createRequire(builder),source=fs.readFileSync(builder,'utf8');
let checks=0;
function build(roster){
 const writes=new Map();
 const safeFs={...fs,readFileSync(file,...args){return path.resolve(file)===rosterPath?JSON.stringify(roster):fs.readFileSync(file,...args);},
  mkdirSync(){},writeFileSync(file,data){writes.set(path.resolve(file),String(data));}};
 vm.runInNewContext(source,{require:name=>name==='node:fs'?safeFs:actualRequire(name),__dirname:path.dirname(builder),console:{log(){}}},{filename:builder,timeout:30000});
 return {roster:JSON.parse(writes.get(rosterPath)),writes};
}
const fixture=structuredClone(seed),get=(r,id)=>r.people.find(p=>p.characterId===id);
const ready=get(fixture,'person-19ylnq2'),authored=get(fixture,'person-oegosw'),fallback=get(fixture,'person-1ceugx1');
ready.voices=[1,2,3].map(i=>`assets/audio/npc/individual/${ready.characterId}-design1-${i}.mp3`);
ready.voiceStatus='ready';ready.greetings=['被褥才曬好呢。','名字記在客簿上。','燈還替你留著。'];
authored.voiceStatus='pending';authored.greetingsSource='authored';authored.greetings=['刃口朝外，別傷著手。','先看缺口，再點材料。','敲得響，不代表打得好。'];
fallback.voiceStatus='pending';delete fallback.greetingsSource;delete fallback.greetings;
const result=build(fixture);
const falseGuide=result.roster.people.find(p=>p.aliases.includes('false-guide'));
assert.equal(falseGuide.gender,'male','authored male pronoun survives roster rebuild');checks++;
assert.equal(falseGuide.voiceGender,'male','voice direction follows authored identity');checks++;
assert.equal(falseGuide.voiceIdentity.gender,'male','voice identity metadata stays synchronized');checks++;
assert.deepEqual(get(result.roster,ready.characterId).greetings,ready.greetings,'rebuild must retain text matching ready recordings');checks++;
assert.deepEqual(get(result.roster,authored.characterId).greetings,authored.greetings,'rebuild must retain explicitly authored pending greetings');checks++;
assert.equal(get(result.roster,fallback.characterId).greetings.length,3,'unwritten pending NPC still gets three fallback lines');checks++;
assert.deepEqual(result.roster.people.map(p=>p.characterId),seed.people.map(p=>p.characterId),'canonical identity set remains unchanged');checks++;
const browser={};vm.runInNewContext(result.writes.get(path.join(root,'js/pixel-npc-roster.js')),browser);
assert.equal(JSON.stringify(browser.PixelNPCIdentityRoster.people.find(p=>p.characterId===ready.characterId).greetings),JSON.stringify(ready.greetings),'browser roster keeps the same recorded text');checks++;
assert.deepEqual(get(result.roster,ready.characterId).voices,ready.voices,'rebuild preserves registered versioned recordings');checks++;
const second=build(result.roster);
assert.deepEqual(get(second.roster,ready.characterId).voices,ready.voices,'repeated rebuild preserves registered versioned recordings');checks++;
assert.deepEqual(get(second.roster,ready.characterId).greetings,ready.greetings,'repeated rebuild preserves recorded text');checks++;
for(const invalid of [[],['one','two'],['one','','three'],['one',null,'three']]){
 const broken=structuredClone(fixture);get(broken,ready.characterId).greetings=invalid;
 assert.throws(()=>build(broken),/Invalid preserved greetings/,'invalid recorded text must not silently fall back');checks++;
}
assert.equal(fs.readFileSync(rosterPath,'utf8'),original,'test never changes the live roster');checks++;
const liveBrowser={};vm.runInNewContext(fs.readFileSync(path.join(root,'js/pixel-npc-roster.js'),'utf8'),liveBrowser);
assert.equal(JSON.stringify(liveBrowser.PixelNPCIdentityRoster.people),JSON.stringify(seed.people),'live browser and source rosters match completely');checks++;
assert.equal(seed.people.find(p=>p.aliases.includes('false-guide')).voiceGender,'male','live Bao Lu voice metadata follows authored dialogue');checks++;
console.log(`PASS ${checks} roster greeting checks; all builder writes captured in memory`);
