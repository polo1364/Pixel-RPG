'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),file=path.join(root,'art-source/npc-overhaul/people.json');
const roster=JSON.parse(fs.readFileSync(file,'utf8')),byId=new Map(roster.people.map(p=>[p.characterId,p])),seen=new Set();
for(const input of process.argv.slice(2)){
    const document=JSON.parse(fs.readFileSync(path.resolve(root,input),'utf8'));
    for(const entry of Array.isArray(document)?document:document.entries){
        assert.ok(!seen.has(entry.characterId),'duplicate registration '+entry.characterId);seen.add(entry.characterId);
        const person=byId.get(entry.characterId);assert.ok(person,'unknown person '+entry.characterId);
        assert.equal(entry.spriteStatus,'ready');
        const art=entry.spriteAtlas||entry.sprite;assert.ok(/^assets\/[a-zA-Z0-9_/-]+\.png$/.test(art));assert.ok(fs.existsSync(path.join(root,art)),art);
        if(entry.spriteAtlas){assert.ok(entry.spriteFrame?.rect&&entry.spriteFrame?.bounds);}
        for(const key of ['sprite','spriteAtlas','spriteFrame','spriteStatus','spriteGeneration'])if(entry[key]!==undefined)person[key]=entry[key];
        if(entry.presentationCorrection?.age)person.presentation={...person.presentation,age:entry.presentationCorrection.age,source:'explicit authored child role'};
    }
}
fs.writeFileSync(file,JSON.stringify(roster,null,2)+'\n');
console.log('Registered '+seen.size+' verified individual sprites; voice state untouched.');
