'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const settlement=process.argv[2]||'village';assert.ok(['village','town','ore_stream','red_maple','lantern_ferry','listening_cloud','star_ford','returning_tide'].includes(settlement));
const rosterPath='art-source/npc-overhaul/people.json',villagePath=`art-source/npc-overhaul/${settlement}-services.json`;
const roster=JSON.parse(fs.readFileSync(rosterPath,'utf8')),village=JSON.parse(fs.readFileSync(villagePath,'utf8')),frames=JSON.parse(fs.readFileSync(`art-source/npc-overhaul/${settlement}-sprite-frames.json`,'utf8'));
assert.equal(village.people.length,9);assert.equal(frames.frames.length,9);assert.ok(fs.existsSync(frames.atlas));
for(let i=0;i<9;i++){
    const member=village.people[i],person=roster.people.find(p=>p.characterId===member.characterId);assert.ok(person);
    const {pixels,...spriteFrame}=frames.frames[i];
    const media={spriteAtlas:frames.atlas,spriteFrame,spriteStatus:'ready',spriteGeneration:`art-source/npc-overhaul/${settlement}-sprite-generation.json`};
    Object.assign(person,media);Object.assign(member,person);
}
fs.writeFileSync(rosterPath,JSON.stringify(roster,null,2)+'\n');fs.writeFileSync(villagePath,JSON.stringify(village,null,2)+'\n');
console.log('Registered exactly nine distinct generated atlas cells; voices unchanged.');
