'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const D=require('../js/pixel-world-data.js'),N=require('../js/pixel-npc-data.js'),{sources}=require('./pixel-world-fixtures');
const G=require('../js/pixel-gatekeepers.js');
const W=require('../js/pixel-world-life.js');
const catalog=D.createCatalog(sources),records=[],visit=N.curiosVisit(catalog,Date.UTC(2026,9,8));let checks=0;
function check(v,m){assert.ok(v,m);checks++;}
// Authored placement contract, independent of candidates()/forMap(): services live
// indoors and the curios merchant appears only at the day's roaming destination.
const classIds=['fanglan','chiheng','yeqi','qingwen','zhouyuan','baishuang','yangong','qisuan','lingyu'];
const expectedResidents={
    village:['herb-apprentice','village-guide','parcel-carrier','array-keeper:village'],
    town:[...classIds,'chestnut-seller','retired-guide','false-guide','shortweight-vendor','array-keeper:town'],
    'interior/village/elder':[], 'interior/town/curios':[], 'interior/town/residence':[],
};
const serviceGroups=['inn','forge','herbs','cultivation','commissions','collection','sanctuary','archive','travel'];
const retainedRooms={
    village:{inn:['inn','innkeeper','inn-helper'],forge:['smith','smith'],herbs:['herbalist','herbalist'],cultivation:['cultivation','trainer']},
    town:{inn:['inn','city-innkeeper','tea-guest'],forge:['workshop','city-smith'],herbs:['supplies','city-herbalist','town-supplies'],cultivation:['hall','hall-tutor'],collection:['collection','town-sets','town-shards','card-trader'],archive:['archive','archive-guide']},
};
for(const settlement of ['village','town'])for(const group of serviceGroups){
    const [room,...ids]=retainedRooms[settlement][group]||[group,`service:${settlement}:${group}`];
    expectedResidents[`interior/${settlement}/${room}`]=ids;
}
for(const [village,specialty] of [['ore_stream','forge'],['red_maple','herbs'],['lantern_ferry','herbs'],['listening_cloud','herbs'],['star_ford','forge'],['returning_tide','herbs']]){
    expectedResidents[`village/${village}`]=[`array-keeper:village/${village}`,`resident:${village}:local`];
    expectedResidents[`interior/village/${village}/home`]=[];
    for(const group of serviceGroups){
        const room=group===specialty?'shop':group;
        expectedResidents[`interior/village/${village}/${room}`]=[group==='inn'?`resident:${village}:inn`:group===specialty?`resident:${village}:specialist`:`service:${village}:${group}`];
    }
}
const regionIds=['azhao','yuelie','wenmo','lusheng','dugui','luoxuan','xiaoman','mengjian','axing','xuanheng'];
for(const entry of [...catalog.entries,catalog.get('endless/30'),catalog.get('endless/9999')]){
    const map=D.makeMap(entry,catalog),before=JSON.stringify(map),npcs=N.forMap(map,D.canStand,[],visit.mapId);
    if(entry.id==='village'){check(['herb-apprentice','village-guide','parcel-carrier','array-keeper:village'].every(id=>npcs.some(n=>n.id===id)),'original village residents remain alongside new interactive children and animals');}
    const residents=['town','village','interior'].includes(entry.kind)?expectedResidents[entry.id]
        :entry.kind==='region'?[regionIds[entry.index]]
        :entry.kind==='element'?[`element-merchant:${entry.sourceId}`]
        :['dungeon','time','endless'].includes(entry.kind)?[`guide:${entry.kind}:${entry.sourceId||'tower'}`]:undefined;
    check(Array.isArray(residents),entry.id+' has an explicit expected roster');
    const expected=[...residents,...G.guards(map).map(n=>n.id),...W.ambient(map).map(n=>n.id),...(entry.id===visit.mapId?['town-curios']:[])];
    assert.deepEqual(npcs.map(n=>n.id).sort(),expected.sort(),entry.id+' exact NPC roster');checks++;
    check(JSON.stringify(map)===before,entry.id+' original map geometry unchanged');
    const queue=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]);
    for(let i=0;i<queue.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const x=queue[i].x+dx,y=queue[i].y+dy,key=x+','+y;
        if(seen.has(key)||!D.canStand(map,(x+.5)*32,(y+.5)*32))continue;
        seen.add(key);queue.push({x,y});
    }
    for(const n of npcs){
        check(seen.has(n.x+','+n.y),entry.id+' '+n.id+' reachable from spawn');
        check(map.portals.every(p=>Math.hypot(n.x-p.x,n.y-p.y)>=3),entry.id+' '+n.id+' clear of portals');
        check(n.lines.length>=2 && n.lines.every(t=>typeof t==='string'&&t.length>10),n.id+' complete ambient dialogue');
        check(fs.existsSync(path.resolve(__dirname,'..',n.art)),n.id+' artwork exists');
    }
    if(entry.kind==='town')for(let i=0;i<classIds.length;i++){
        const npc=npcs.find(n=>n.id===classIds[i]);
        check(npc.x===12+i%5*7&&npc.y===36+Math.floor(i/5)*2,'class reservation '+i+' preserved');
    }
    records.push({map:entry.id,npcs:npcs.map(n=>({id:n.id,name:n.name,x:n.x,y:n.y,art:n.art}))});
}
const names=[...N.townStory,...N.regions];
check(new Set(names.map(n=>n.art)).size===19,'19 named story figures have different assets');
const sprites=fs.readdirSync(path.resolve(__dirname,'../assets/pixel-npcs')).filter(n=>n.endsWith('.png'));
check(sprites.length===28,'28 appearance types including exclusive curios merchant');
check(new Set(sprites.map(f=>crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../assets/pixel-npcs',f))).digest('hex'))).size===28,'no duplicate sprite file contents');
fs.mkdirSync(path.resolve(__dirname,'../tmp/npc-world-qa'),{recursive:true});
fs.writeFileSync(path.resolve(__dirname,'../tmp/npc-world-qa/placement-results.json'),JSON.stringify({checks,maps:records.length,placements:records.reduce((n,r)=>n+r.npcs.length,0),records},null,2));
console.log(`PASS NPC placement: ${checks} checks across ${records.length} maps`);
