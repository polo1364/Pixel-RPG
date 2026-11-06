'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),{constant}=require('../tools/build-skill-vfx-catalog.cjs');
fs.mkdirSync(path.join(root,'tmp/battle-background-qa'),{recursive:true});
require('../js/region-world-system.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
function freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
const gameState=freeze({player:{hp:79,ap:35,gold:271,exp:19},activeEncounter:{enemy:{hp:123,atk:17},rewards:{gold:11,exp:13}},inventory:[],stats:{kills:2}});
const unchangedState=JSON.stringify(gameState),noSideEffect=()=>{throw Error('Battle backgrounds must not consume combat RNG or save progress');};
const context=vm.createContext({window:{gameState},gameState,saveGame:noSideEffect,localStorage:{setItem:noSideEffect,removeItem:noSideEffect},Math:Object.assign(Object.create(Math),{random:noSideEffect})});
vm.runInContext(read('js/pixel-battle-backgrounds.js'),context,{filename:'js/pixel-battle-backgrounds.js'});
const api=context.window.PixelBattleBackgrounds;
const catalog=JSON.parse(read('assets/battles/backgrounds/catalog.json')),records=JSON.parse(read('art-source/battle-backgrounds/generation-record.json')).records,checks=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
(async()=>{
 const game=read('js/game.js');
 check(JSON.stringify(RegionWorldSystem.regions.map(r=>r.id))===JSON.stringify(Object.keys(api.regions)),'all actual world regions covered');
 const sources=[['dungeon','dungeonId',api.dungeons,constant(game,'DUNGEONS_DATA')],['timeDungeon','dungeonId',api.timeDungeons,constant(game,'TIME_CYCLE_DUNGEONS')],['fiveElement','realmId',api.elements,constant(game,'ZODIAC_DUNGEONS')]];
 for(const[kind,field,mapping,source]of sources){
  check(JSON.stringify(Object.keys(mapping).sort())===JSON.stringify(Object.keys(source).sort()),kind+' source coverage');
  for(const[key,id]of Object.entries(mapping)){
   const challenge=freeze({kind,[field]:key,enemy:{hp:123,atk:17},rewards:{gold:11,exp:13}}),before=JSON.stringify(challenge),arena={dataset:{},style:{}};
   check(api.select('chaos_sea',challenge)===id,kind+' '+key+' overrides field');
   check(api.apply(arena,'chaos_sea',challenge)===id&&arena.dataset.background===id&&arena.style.backgroundImage==='url("'+api.path(id)+'")',kind+' '+key+' renders selected background');
   check(JSON.stringify(challenge)===before,kind+' '+key+' preserves encounter mechanics');
  }
 }
 for(const region of RegionWorldSystem.regions){check(api.select(region.id)===region.id,region.id+' field');check(api.regions[region.id]===region.name,region.id+' name');}
 check(api.select('chaos_sea',{kind:'longform'})==='chaos_sea','story combat follows region');
 check(api.select('chaos_sea',{kind:'tower'})==='tower','tower dedicated background');
 check(api.select('chaos_sea',{kind:'heart'})==='nether_abyss','heart background');
 check(api.select('chaos_sea',{kind:'tribulation'})==='celestial_expanse','tribulation background');
 for(const bad of ['unknown','__proto__','constructor','toString',null]){check(api.select(bad)==='azure_foothills','invalid region '+bad);check(api.select('scarlet_forest',{kind:'dungeon',dungeonId:bad})==='scarlet_forest','invalid dungeon '+bad);}
 check(catalog.length===26&&new Set(catalog.map(r=>r.id)).size===26,'26 catalog identities');
 check(new Set(catalog.map(r=>hash(r.asset))).size===26,'26 different image hashes');
 const expected=new Set([...Object.keys(api.regions),...Object.values(api.dungeons),...Object.values(api.timeDungeons),...Object.values(api.elements),'tower']);
 check(catalog.every(r=>expected.has(r.id)),'catalog equals runtime mapping');
 for(const row of catalog){
  check(row.asset===api.path(row.id),row.id+' asset route');
  const meta=await sharp(path.join(root,row.asset)).metadata(),thumb=await sharp(path.join(root,row.thumbnail)).metadata(),source=records.find(r=>r.id===row.id);
  check(meta.width===1774&&meta.height===887&&meta.width===row.width&&meta.height===row.height,row.id+' wide size');
  check(!meta.hasAlpha&&meta.channels===3,row.id+' opaque floor');
  check(thumb.width===480&&thumb.height===240,row.id+' thumbnail');
  check(source.sha256===hash(row.asset)&&fs.existsSync(path.join(root,source.source))&&!!source.prompt,row.id+' source provenance');
 }
 const arena={dataset:{},style:{}};api.apply(arena,'chaos_sea',{kind:'tower'});check(arena.dataset.background==='tower'&&arena.style.backgroundImage.includes(api.path('tower')),'apply arena route');
 // Assert runtime isolation instead of comparing game.js with an optional, obsolete rollout snapshot.
 check(JSON.stringify(context.gameState)===unchangedState&&JSON.stringify(context.window.gameState)===unchangedState,'background selection/rendering preserve gameplay state');
 fs.writeFileSync(path.join(root,'tmp/battle-background-qa/core.json'),JSON.stringify({checks:checks.length,results:checks},null,2));console.log('PASS battle backgrounds '+checks.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
