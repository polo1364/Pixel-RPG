'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
require('../js/region-world-system.js');
require('../js/region-monster-catalog.js');
require('../js/monster-skills.js');
const {roles,pets}=require('../tmp/party-matrix/catalog.json');
const dir='tmp/party-random/';
const read=file=>fs.readFileSync(file,'utf8').trim().split(/\r?\n/);
const src=read('tmp/party-85824.csv');
src.shift();
const records=new Map(),seeds=new Set(),targets=new Set(),fields=new Set(),tower=new Set();
const totals={total:0,victory:0,defeat:0,actions:0,failures:0,types:{},withoutSkills:{},catalog:{}};
const labels={field:'區域',fiveElement:'五行',tower:'無盡塔',timeDungeon:'時辰秘境',dungeon:'一般副本'};
const ranks={normal:'普通',elite:'精英',boss:'首領',special:'特殊首領'};
const skill=id=>MonsterSkillSystem.getSkill(id)?.name||id;
const casts=new Set(),equipped=new Set();
for(const role of roles){
 const rows=read(dir+role+'.jsonl').map(JSON.parse);
 const loadouts=[...require('../tmp/party-matrix/'+role+'.json'),...require('../tmp/party-sets/'+role+'.json')];
 assert.equal(loadouts.length,rows.length);
 for(const [index,r] of rows.entries()){
  assert.equal(loadouts[index][0],r[1]);
  r.petId=loadouts[index][3];
  const [sets,n,outcome]=r,key=[sets?'sets':'matrix',n,role].join(',');
  assert.ok(['victory','defeat'].includes(outcome),key+' '+r[3]);
  assert.ok(!records.has(key),key);
  records.set(key,r);
  const [seed,target,name,rank,id,hp,load,uses,dot,debuff,petUses]=r[16];
  assert.ok(!seeds.has(seed));seeds.add(seed);
  targets.add(target.join('/'));
  const kind=target[0];
  if(kind==='field')fields.add(id);
  if(kind==='tower')tower.add(target[1]);
  const info=totals.types[kind]??={total:0,victory:0,defeat:0,enemyCast:0,petCast:0,enemyDots:0,enemyDebuffs:0};
  info.total++;info[outcome]++;totals.total++;totals[outcome]++;totals.actions+=r[3];
  if(r[15])totals.failures++;
  if(dot)info.enemyDots++;
  if(debuff)info.enemyDebuffs++;
  if(petUses.length)info.petCast++;
  if(!load.length)totals.withoutSkills[name]=(totals.withoutSkills[name]||0)+1;
  for(const s of load)equipped.add(s);
  if(Object.keys(uses).length)info.enemyCast++;
  for(const s of Object.keys(uses))casts.add(s);
 }
}
const csv=['批次,序號,職業,原配置招式,被動,寵物或靈獸,隨從,生肖行裝,前綴,後綴,特殊詞綴,武器元素,戒指元素,套裝,件數,武器,類型,關卡,敵方名稱,階級,初始生命,敵方技能配置,敵方施放次數,寵物實際施放種類,隨機種子,勝負,總行動,最高灼傷層,最高中毒層,金幣增量,歷練增量,結算生命,檢查'];
for(const line of src){
 const fields=line.split(',').slice(0,16),key=fields.slice(0,3).join(','),r=records.get(key);
 assert.ok(r,key);records.delete(key);
 const [seed,target,name,rank,id,hp,load,uses,dot,debuff,petUses]=r[16];
 const pet=fields[5].split('・')[0];
 const petId=r.petId;
 fields[5]=pet;
 const actual=petUses.map(i=>pets.find(x=>x[0]===petId&&x[1]===i)?.[3]||'技能'+(i+1));
 const targetName=target[0]==='field'?id:target.slice(1).join('/');
 csv.push([...fields,labels[target[0]],targetName,name,ranks[rank],hp,load.map(skill).join('、'),Object.entries(uses).map(([id,n])=>skill(id)+'×'+n).join('、'),actual.join('、'),seed,r[2]==='victory'?'勝':'敗',r[3],r[8],r[9],r[12],r[13],r[14],r[15]||'通過'].join(','));
}
assert.equal(records.size,0);assert.equal(totals.total,85824);assert.equal(csv.length,85825);
for(const target of require('../tmp/party-random/pool.json')){
 if(target[0]!=='tower')assert.ok(targets.has(target.join('/')),target.join('/'));
}
assert.equal(tower.size,100);
const units=RegionMonsterCatalog.monsters.filter(x=>x.type!=='lieutenant');
for(const unit of units)assert.ok(fields.has(unit.id),unit.id);
totals.fieldIDs=fields.size;
totals.towerFloors=tower.size;
for(const kind of ['dungeon','fiveElement']){
 const all=MonsterSkillSystem.catalogs[kind].flatMap(m=>m.skillPool);
 totals.catalog[kind]={total:all.length,loaded:all.filter(s=>equipped.has(s)).length,cast:all.filter(s=>casts.has(s)).length,notCast:all.filter(s=>!casts.has(s)).map(skill)};
}
// Supplementary probes use a separate roster and never count toward 85,824.
if(process.argv.includes('--supplements')){
 const supplemental=['模式,職業,敵人,指定技能,實測效果數值,種子,勝負,行動,結算生命,檢查'];
 for(const mode of ['lieutenants','probes']){
  for(const role of roles){
   const samples=read('tmp/party-random-'+mode+'/'+role+'.jsonl').map(JSON.parse);
   assert.equal(samples.length,mode==='probes'?5:10);
   for(const r of samples){
    assert.equal(r[15],'');
    assert.ok(['victory','defeat'].includes(r[2]));
    const [seed,,name,,,,load]=r[16],probe=mode==='probes';
    if(probe)assert.ok(r[16][12]>0);
    supplemental.push([probe?'指定技能':'副將套用區域首領模板',role,name,probe?skill(load[0]):'',probe?r[16][12]:'',seed,r[2]==='victory'?'勝':'敗',r[3],r[14],'通過'].join(','));
   }
  }
 }
 fs.writeFileSync('tmp/party-random-supplement.csv','\uFEFF'+supplemental.join('\r\n')+'\r\n');
}
fs.writeFileSync('tmp/party-random-85824.csv','\uFEFF'+csv.join('\r\n')+'\r\n');
fs.writeFileSync('tmp/party-random-summary.json',JSON.stringify(totals,null,2)+'\n');
console.log(totals);
assert.equal(totals.failures,0);
