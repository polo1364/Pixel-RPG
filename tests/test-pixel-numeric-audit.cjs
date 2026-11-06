'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs'),t=create(),h=t.h;
const out=path.resolve(__dirname,'../tmp/numeric-audit');fs.mkdirSync(out,{recursive:true});
const report={catalogs:[],nonFinite:[],negativeCosts:[],starter:[],progression:[],equipment:[],skills:{count:h.api.sharedSkills.length,legalTriples:0},failures:[]};
const names=[...new Set([...['js/game.js','js/game2.js'].map(file=>fs.readFileSync(file,'utf8')).join(' ').matchAll(/\bconst\s+([A-Z][A-Z_0-9]+)\s*=/g)].map(x=>x[1]))];
function scan(value,prefix,seen=new Set()){
 if(typeof value==='number'){
  if(!Number.isFinite(value))report.nonFinite.push(prefix);
  if(value<0&&/(?:price|cost|quantity|expToNext|dailyLimit)$/.test(prefix))report.negativeCosts.push(prefix);
  return 1;
 }
 if(!value||typeof value!=='object'||seen.has(value))return 0;seen.add(value);
 return Object.entries(value).reduce((n,[key,v])=>n+scan(v,prefix+'.'+key,seen),0);
}
for(const name of names){try{const value=vm.runInContext(name,h.context);const numbers=scan(value,name);if(numbers)report.catalogs.push({name,numbers});}catch(error){if(!(error instanceof ReferenceError)&&error.name!=='ReferenceError')throw error;}}
for(const [name,api]of Object.entries(h.context))if(api&&typeof api==='object'&&/(?:System|Content)$/.test(name)){
 for(const key of ['catalog','catalogs','grades','recipes','nodes','paths','definitions','constants'])if(api[key]){const numbers=scan(api[key],name+'.'+key);if(numbers)report.catalogs.push({name:name+'.'+key,numbers});}
}
assert.equal(h.context.MonsterSkillSystem.validateCatalogs().valid,true,'all monster skill catalogs are valid');
// Count legal triples; check catalog IDs and finite scaled effects. Battle coverage is sampled below.
const catalog=h.api.sharedSkills;
assert.equal(new Set(catalog.map(s=>s.id)).size,catalog.length,'shared skill IDs are unique');
for(let a=0;a<catalog.length;a++)for(let b=a+1;b<catalog.length;b++)for(let c=b+1;c<catalog.length;c++)report.skills.legalTriples++;
for(const level of [1,15,16,45,46,100,101,150])for(const skill of catalog)scan(h.context.SharedSkillSystem.getScaledSkill(skill.id,level),'scaledSkill.'+skill.id+'.'+level);
const seeds=Number(process.env.AUDIT_SEEDS||100),classes=Object.keys(h.api.classes),monsters=h.context.audit.MONSTERS.azure_foothills;
const testedSkills=new Set();
for(const cls of classes){
 for(const monster of monsters){
  const samples=[];
  for(let seed=1;seed<=seeds;seed++){
   // Real birth-option generator; cycle through the entire catalog as well as randomized offers.
   const random=rng(seed),skills=h.context.audit.SkillResetSystem.createBirthOption(catalog,[],random);
   assert.equal(new Set(skills).size,3,'real birth option has three distinct legal skills');for(const id of skills)testedSkills.add(id);
   const s=t.state(cls,1,'normal',Array.from(skills));const r=t.fight(s,{seed,monster});samples.push(r);
  }
  const wins=samples.filter(r=>r.outcome==='victory'),times=wins.map(r=>r.seconds).sort((a,b)=>a-b);
  const row={class:cls,monster:monster.name,samples:seeds,winRate:wins.length/seeds,medianSeconds:times[Math.floor(times.length/2)]||null,minRemainingHp:wins.length?Math.min(...wins.map(r=>r.hp)):0};
  report.starter.push(row);if(row.winRate<.95||row.medianSeconds>30)report.failures.push(row);
 }
 console.log('starter audited '+cls);
}
report.skills.testedSkills=[...testedSkills];assert.equal(testedSkills.size,catalog.length,'birth samples exercise every shared skill');
for(let region=0;region<10;region++)for(const grade of h.context.EquipmentRaritySystem.grades){
 const s=t.state(classes[0],h.context.RegionWorldSystem.getRegionBalanceAnchor(region,0));s.region=region;const random=rng(region+81);
 for(let sample=0;sample<30;sample++){
  const item=h.context.audit.generateEquipmentByRarity(grade.id,random,h.context.audit.getPlayerEquipmentDropContext());
  assert.ok(item&&[item.atk,item.def,item.hp].every(n=>Number.isFinite(n)&&n>=0),'generated equipment core values are valid');scan(item,`equipment.${region}.${grade.id}.${sample}`);
 }
 report.equipment.push({region,minimumGrade:grade.id,samples:30});
}
// Boundaries use actual class growth and a literal level-appropriate equipment loadout.
for(let region=0;region<10;region++)for(const cls of classes)for(const difficulty of ['easy','normal','hard','hell']){
 const anchor=h.context.RegionWorldSystem.getRegionBalanceAnchor(region,0);
 const level=Math.max(1,anchor),s=t.state(cls,level,difficulty,catalog.slice(0,3).map(x=>x.id));s.region=region;
 const e=h.context.audit.generateEnemy(h.context.audit.REGIONS[region],false);
 assert.ok([e.hp,e.atk,e.def].every(Number.isFinite));
 const base={atk:s.player.atk,def:s.player.def,hp:s.player.maxHp};
 const missingSlots=t.equip(s,'Fine',region+77);assert.deepEqual(missingSlots,[],'complete legitimate equipment loadout');
 h.api.recalculateStats();const equipped={atk:s.player.atk,def:s.player.def,hp:s.player.maxHp};
 assert.ok(Object.values(equipped).every(Number.isFinite));s.player.hp=s.player.maxHp;
 const r=t.fight(s,{region,seed:region+31});
 report.progression.push({region,level,class:cls,difficulty,base,equipped,outcome:r.outcome,seconds:r.seconds});
}
for(const level of [1,15,16,30,45,46,75,100,101,135,150])for(const cls of classes){
 const s=t.state(cls,level);const first=JSON.stringify([s.player.atk,s.player.def,s.player.maxHp]);h.api.recalculateStats();
 assert.equal(JSON.stringify([s.player.atk,s.player.def,s.player.maxHp]),first,'stat recalculation is idempotent');
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
assert.deepEqual(report.nonFinite,[],'catalog numeric values must be finite');assert.deepEqual(report.negativeCosts,[]);
assert.deepEqual(report.failures,[],'all first-region classes and monsters meet starter acceptance');
console.log(`PASS numeric audit: ${report.catalogs.length} catalogs, ${report.starter.length*seeds} starter battles, ${report.progression.length} progression probes`);
