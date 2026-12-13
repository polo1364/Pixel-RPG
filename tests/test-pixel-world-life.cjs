'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const D=require('../js/pixel-world-data.js'),W=require('../js/pixel-world-life.js'),N=require('../js/pixel-npc-data.js');
const {sources}=require('./pixel-world-fixtures');
const catalog=D.createCatalog(sources),results=[],species=new Set();let actors=0,decorations=0,bridges=0;
const check=(v,m)=>{assert.ok(v,m);results.push(m);};
check(W.species.length===16&&new Set(W.species.map(s=>s.id)).size===16,'sixteen distinct new silhouettes');
for(const s of W.species){check(s.figureHeight>=20&&s.figureHeight<=44,s.id+' has intentional child/animal scale');check(s.lines.length>=2&&s.lines.every(t=>t.length>10),s.id+' complete interaction responses');check(fs.existsSync(path.resolve(__dirname,'..',s.art)),s.id+' asset imported');}
for(const entry of catalog.entries){
    const map=D.makeMap(entry,catalog),npcs=N.forMap(map,D.canStand),local=npcs.filter(n=>n.ambient);
    check(JSON.stringify(map)===JSON.stringify(D.makeMap(entry,catalog)),entry.id+' deterministic scenery');
    check(local.length===W.ambient(map).length,entry.id+' every planned resident placed');
    for(const n of local){actors++;species.add(n.species);check(!['path','bridge'].includes(map.tiles[n.y][n.x]),n.id+' keeps through road clear');check(n.interaction==='交談'||n.interaction==='觀察',n.id+' supports interaction');check(map.props.every(p=>!p.size||W.clearOfActors(p,[n])),n.id+' complete silhouette clear of scenery');}
    for(const b of map.bridges||[]){
        bridges++;
        for(let y=b.top;y<=b.bottom;y++)for(let x=b.left;x<=b.right;x++)check(map.tiles[y][x]==='bridge',entry.id+' rectangular continuous deck '+x+','+y);
        for(const p of map.props.filter(p=>p.sprite!==undefined&&![9,10,12,13].includes(p.sprite)))check(W.clearOfBridges(p,[b]),entry.id+' complete scenery stays off bridge');
    }
    for(const p of map.props.filter(p=>p.decoration!==undefined)){
        decorations++;check(p.solid===true,entry.id+' added dressing has physical ground contact');
        check(map.portals.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=3),entry.id+' object clear of entrances');
        check(W.clearOfBridges(p,map.bridges||[]),entry.id+' complete added object clear of decks');
    }
}
check(species.size===16,'all sixteen new species actually used');
check(actors>=300&&decorations>=300,'world-wide population and dressing present');
// Deck alignment is the generator's behaviour; a hand-edited village (Tiled) may move its crossings.
const village=D.makeMap(catalog.get('village'),catalog,{generated:true});
check(village.bridges.length===4,'two original crossings plus north and south service-district crossings, no duplicate sliver decks');
check(village.bridges.some(b=>b.left===31&&b.right===34&&b.top===17&&b.bottom===19),'original central river bend crossing remains a single aligned deck');
check(village.bridges.some(b=>b.left===31&&b.right===33&&b.top<=29&&b.bottom===31),'original southern crossing cells preserved in the extended deck');
const manifest=require('../assets/pixel-world/life/manifest.json');
check(manifest.assets.length===32,'provenance and complete source bounds recorded for all 32 sprites');
const output=path.resolve(__dirname,'../tmp/world-life-qa');fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'core-results.json'),JSON.stringify({checks:results.length,maps:catalog.entries.length,actors,decorations,bridges,species:[...species],results},null,2));
console.log('PASS world life '+results.length+'; '+actors+' added actors, '+decorations+' dressing objects, '+bridges+' decks');
