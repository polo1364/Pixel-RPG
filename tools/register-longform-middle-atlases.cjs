'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const jobs=JSON.parse(fs.readFileSync('art-source/npc-overhaul/longform-middle-sprite-jobs.json','utf8')),ready=[];
for(const j of jobs){const file=`art-source/npc-overhaul/${j.id}-sprite-frames.json`;if(!fs.existsSync(file))continue;const f=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(f.frames.length,32);assert.equal(f.atlas,j.atlas);assert.ok(fs.existsSync(j.atlas));j.characterIds.forEach((characterId,i)=>ready.push({characterId,spriteAtlas:j.atlas,spriteFrame:f.frames[i],spriteStatus:'ready',spriteGeneration:`art-source/npc-overhaul/${j.id}-sprite-generation.json`}));}
assert.equal(new Set(ready.map(p=>p.characterId)).size,ready.length);fs.writeFileSync('art-source/npc-overhaul/longform-middle-sprite-ready.json',JSON.stringify(ready,null,2)+'\n');console.log(`${ready.length}/288 ready registrations, master roster unchanged.`);
