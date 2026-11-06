'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const {constant}=require('../tools/build-skill-vfx-catalog.cjs'),game=read('js/game.js');
const data={dungeons:constant(game,'DUNGEONS_DATA'),time:constant(game,'TIME_CYCLE_DUNGEONS'),elements:constant(game,'ZODIAC_DUNGEONS'),tribulation:constant(game,'TRIBULATION_CONFIG'),special:constant(game,'SPECIAL_BOSSES')};
const catalog=JSON.parse(read('assets/battles/monsters-v1/catalog.json'));
const clean=n=>n.replace(/^[^\p{Script=Han}A-Za-z]+/u,'');
const icons={'劍士':'⚔️','騎士':'🛡️','刺客':'🗡️','法師':'🔮','狂戰士':'💥'};
const story=require('../js/pixel-longform-data.js'),fixtures=[];
for(const r of catalog.records){
    if(r.regionId){fixtures.push({id:r.id,enemy:{catalogId:r.id,name:r.name},regionId:r.regionId});continue;}
    for(const b of r.bindings){
        let enemy={},challenge,expected;
        if(b.kind==='dungeon'){expected=clean(data.dungeons[b.dungeonId].difficulties[b.difficulty].enemy.name);challenge={kind:'dungeon',dungeonId:b.dungeonId,difficulty:b.difficulty,dailyConfig:{affixes:[],element:null}};}
        if(b.kind==='time'){expected=data.time[b.cycle].enemy.name;challenge={kind:'timeDungeon',dungeonId:b.cycle};}
        if(b.kind==='element'){const floors=data.elements[b.elementId].constellations[b.constellationId].floors,floorIndex=floors.findIndex(f=>f.floor===b.floor);assert.ok(floorIndex>=0);expected=floors[floorIndex].enemy.name;challenge={kind:'fiveElement',realmId:b.elementId,constellationId:b.constellationId,floorIndex};}
        if(b.kind==='tribulation'){assert.equal(data.tribulation[b.realmId].type,b.type);expected=r.name;challenge={kind:'tribulation',currentRealm:b.realmId};}
        if(b.kind==='heart'){expected=r.name;challenge={kind:'heart'};}
        if(b.kind==='tower'){expected=r.name;enemy.icon=icons[b.typeName];challenge={kind:'tower',floor:{normal:1,elite:5,boss:10}[b.rank]};}
        if(b.kind==='special'){const v=Object.values(data.special).find(v=>v.id===b.enemyId);assert.ok(v);expected=v.name;enemy.id=b.enemyId;}
        if(b.kind==='longform'){const c=story.campaigns.find(c=>c.id===b.campaignId),q=c.quests.find(q=>q.id===b.questId),n=q.steps.find(n=>n.id===b.nodeId);expected=n.enemyName;challenge={kind:'longform',campaignId:c.id,questId:q.id,nodeId:n.id};}
        assert.equal(expected,r.name,r.id+' authoritative identity');enemy.name=expected;
        fixtures.push({id:r.id,enemy,challenge,regionId:r.backgroundId||'azure_foothills'});
    }
}
assert.equal(fixtures.length,492);
module.exports={root,read,data,catalog,fixtures};
