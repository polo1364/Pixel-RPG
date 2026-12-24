'use strict';
// Requires the two original --matrix runs and their party-85824.csv.
// node tests/test-pixel-equipment-skill-stacking.cjs --full-party --dungeons
// Run separately with --lieutenants or --locked-skills for supplementary coverage.
// node tests/pixel-party-dungeon-report.cjs --supplements
const fs=require('node:fs'),assert=require('node:assert/strict');
function setup(){
 const pool=[];
 for(const [id,d] of Object.entries(DUNGEONS_DATA))for(const k of Object.keys(d.difficulties))pool.push(['dungeon',id,k]);
 for(const [id,d] of Object.entries(ZODIAC_DUNGEONS))for(const [cid,c] of Object.entries(d.constellations))
  c.floors.forEach((f,i)=>pool.push(['fiveElement',id,cid,i]));
 for(const id of Object.keys(TIME_CYCLE_DUNGEONS))pool.push(['timeDungeon',id]);
 for(let i=0;i<REGIONS.length;i++)pool.push(['field',i,false],['field',i,true]);
 for(let i=0;i<20;i++)pool.push(['tower',i]);
 // Mulberry32, independent stream per fight. No scripted rolls, ATB lead or forced ultimate.
 window.seedEncounter=cfg=>{
  let seed=cfg.encounter.seed;
  Math.random=()=>{
   let x=seed=(seed+0x6D2B79F5)|0;
   x=Math.imul(x^(x>>>15),x|1);
   x^=x+Math.imul(x^(x>>>7),x|61);
   return ((x^(x>>>14))>>>0)/4294967296;
  };
 };
 let current;
 const mark=buildBridge.markPetSkillCast;
 buildBridge.markPetSkillCast=function(index,skill){
  if(current)current.petUses.add(index);
  return mark.call(this,index,skill);
 };
 const perform=MonsterBattleSkillBridge.performEnemyAction;
 MonsterBattleSkillBridge.performEnemyAction=function(enemy,context){
  const hp=enemy.hp,resistance=gameState.player.debuffResistance||0;
  const result=perform.call(this,enemy,context);
  if(!context.isTerminal?.()&&context.enemyHpRef&&context.enemyHpRef.value!==enemy.hp){
   throw Error('enemy HP mismatch after '+result.result?.skillId+': '+hp+' -> '+enemy.hp+' vs '+context.enemyHpRef.value);
  }
  const id=current?.encounter.probe;
  if(id&&result.result?.skillId===id&&!current.proof){
   const debuff=gameState.player.monsterSkillDebuffs?.find(d=>d.stat==='speed');
   current.resistance=resistance;
   current.proof=id==='element-2-1-03'?enemy.hp-hp:id==='element-3-1-02'?debuff?.value:enemy.monsterSkillShield;
  }
  return result;
 };
 window.makeEncounter=(cfg,p)=>{
  current=cfg;cfg.petUses=new Set();
  const [kind,id,k,i]=cfg.encounter.target;
  let e,c;
  p.expToNext=1e9;
  gameState.dungeons||={records:{}};
  gameState.dungeons.records||={};
  const challenge=PixelBattle.challenge;
  PixelBattle.challenge=(enemy,context)=>{e=enemy;c=context;return true};
  try{
   if(kind==='dungeon'){
    const data=DUNGEONS_DATA[id].difficulties[k];
    p.ap-=data.ap;
    startDungeonBattle(id,k,data,getDungeonRecord(id,k),data.ap,{native:true});
   }else if(kind==='fiveElement'){
    const realm=ZODIAC_DUNGEONS[id],floor=realm.constellations[k].floors[i];
    p.ap-=floor.ap;
    e=createZodiacEnemy(floor.enemy,realm.element);
    attachMonsterSkills(e,{source:kind,region:REGIONS[gameState.region].name,fiveElement:realm.element,fiveElementRank:floor.floor,rank:floor.floor});
    c={kind,realmId:id,constellationId:k,floorIndex:i,apCost:floor.ap,battleStartTime:Date.now()};
    gameState.currentZodiacFloor={realmId:id,constellationId:k,floorIndex:i,floor,realm};
   }else if(kind==='timeDungeon'){
    const cycle=getCurrentTimeCycle;
    getCurrentTimeCycle=()=>({...cycle(),name:TIME_CYCLE_DUNGEONS[id].cycleName});
    try{challengeTimeCycleDungeon(id,{native:true})}finally{getCurrentTimeCycle=cycle}
   }else if(kind==='tower'){
    ensureEndlessModeState();
    Object.assign(gameState.endlessMode,{active:true,unlocked:true,currentFloor:id,buffStats:{},currentPlayerHp:p.hp,lastRewardedFloor:null});
    // Select the scheduled tower archetype only. Affix, loadout and battle rolls stay random.
    const roll=Math.random;
    if(k!==undefined)Math.random=()=>{Math.random=roll;return (k+.5)/5};
    try{e=startEndlessFloor({native:true})}finally{Math.random=roll}
    if(k!==undefined&&e.icon!==['⚔️','🛡️','🗡️','🔮','💥'][k])throw Error('tower type mismatch');
    c={kind,floor:id,battleStartTime:Date.now()};
   }else{
    gameState.region=id;
    if(kind==='lieutenant'){
     // These entries are in the codex only. Use the regional boss stat template for this separate probe.
     const rid=REGIONS[id].id,original=REGION_BOSSES[rid],unit=RegionMonsterCatalog.getLieutenant(rid);
     REGION_BOSSES[rid]={...unit,catalogId:unit.id,baseName:unit.name,skillTemplateName:'守山靈獸'};
     try{do{e=generateEnemy(REGIONS[id],true)}while(e.isSpecialBoss)}
     finally{REGION_BOSSES[rid]=original}
     if(e.catalogId!==unit.id)throw Error('wrong lieutenant');
    }else if(kind==='catalog'){
     const region=REGIONS[id],roll=Math.random;
     const list=k==='elite'?ELITE_MONSTERS[region.id]:MONSTERS[region.id];
     const boss=k==='boss'||k==='special';
     // Only pin the identity draw(s), before the game's stat and combat rolls.
     const draws=boss?[k==='special'?0:.5]:[k==='elite'?0:.99,(list.findIndex(u=>u.catalogId===i)+.5)/list.length];
     Math.random=()=>draws.length?draws.shift():roll();
     try{e=generateEnemy(region,boss)}finally{Math.random=roll}
     if(e.catalogId!==i||draws.length)throw Error('catalog mismatch '+i+' '+e.catalogId);
    }else e=generateEnemy(REGIONS[id],k);
   }
  }finally{PixelBattle.challenge=challenge}
  if(!e)throw Error('Missing enemy '+cfg.encounter.target);
  if(cfg.encounter.probe){
   const id=cfg.encounter.probe;
   e.skillLoadout={...e.skillLoadout,skillIds:[id]};
   e.skillRuntime=MonsterSkillSystem.createRuntime(e.skillLoadout);
   if(id==='element-2-1-03')e.hp=Math.floor(e.maxHp*.5);
  }
  cfg.ap=p.ap;
  cfg.startHP=e.hp;
  cfg.runtime=e.skillRuntime;
  gameState.pixelBattle={version:1,phase:'combat',gameDifficulty:'normal',regionId:gameState.region,enemyName:e.name,origin:structuredClone(gameState.pixelWorld),rewards:[],logs:[],challenge:c};
  return e;
 };
 window.checkMonsterTurn=(cfg,p,e,check)=>{
  check(!e.monsterSkillShield||e.monsterSkillShield>0&&e.monsterSkillShield<=Math.floor(e.maxHp*.4),'monster shield cap');
  const computed={...e};
  applyDebuffs(computed);
  for(const stat of ['atk','def','speed']){
   if(e[stat]!==computed[stat]){
    check(false,'lost '+stat);
    cfg.difference??=[stat,e[stat],computed[stat],structuredClone(e.monsterSkillBuffs||[]),structuredClone(e.debuffs),structuredClone(p.sharedSkillEffects)];
   }
  }
  const dots=Object.values(p.monsterSkillDots||{}),debuffs=p.monsterSkillDebuffs||[];
  if(dots.length)cfg.dots=true;
  if(debuffs.length)cfg.debuffs=true;
  check(dots.every(d=>d.remainingActions>0&&d.remainingActions<=3&&d.stacks>0&&d.stacks<=2),'enemy dot');
  check(debuffs.every(d=>d.remainingActions>0),'expired monster debuff');
  check(new Set(debuffs.map(d=>d.name)).size===debuffs.length,'duplicate monster debuff');
  check(Object.values(e.skillRuntime?.cooldowns||{}).every(cd=>Number.isInteger(cd)&&cd>=0),'monster cooldown');
  check((e.monsterSkillBuffs||[]).every(b=>b.remainingActions>0),'expired monster buff');
 };
 window.checkEncounter=(cfg,e,end,r,check)=>{
  const won=end.outcome==='victory',c=r.challenge,b=r.challengeResult,p=gameState.player;
  const amount=k=>r.rewards.filter(x=>x.type===k).reduce((a,x)=>a+x.amount,0);
  check(!buildBridge.getPetSkillCooldowns().length,'pet CD retained');
  if(c)check(!!b,'missing result');
  if(!c||c.kind==='fiveElement'){
   check(end.kills===+won,'kills');
   check(end.gold===amount('gold')&&end.exp===amount('exp'),'receipt amounts');
   if(c)check(b.cleared===won&&!gameState.currentZodiacFloor,'floor');
  }else if(c.kind==='tower'){
   check(won?b.stage==='reward'&&gameState.endlessMode.lastRewardedFloor===c.floor:b.stage==='defeat'&&p.hp===p.maxHp,'tower');
   check(end.gold===(b.reward?.gold||0)&&end.exp===(b.reward?.exp||0),'tower rewards');
  }else{
   check(p.ap-cfg.ap===(won?0:c.apCost),'refund');
   check(end.gold===(b.rewards?.gold||0)&&end.exp===(b.rewards?.exp||0),'rewards');
   const record=c.kind==='dungeon'?getDungeonRecord(c.dungeonId,c.difficulty):gameState.timeCycleDungeons.records[c.dungeonId];
   check(record.dailyCount===+won,'daily');
  }
  if(cfg.encounter.probe){
   const id=cfg.encounter.probe;
   const expected=id==='element-2-1-03'?Math.floor(e.maxHp*.1):id==='element-3-1-02'?18*(1-cfg.resistance/100):Math.floor(e.maxHp*.4);
   check(cfg.proof===expected,'probe '+id+' '+cfg.proof+'/'+expected);
  }
  check(!won||p.hp>0,'victory hp');
 };
 window.encounterSummary=(cfg,e,t,issues)=>[cfg.encounter.seed,cfg.encounter.target,e.baseName||e.name,e.isSpecialBoss?'special':e.isBoss?'boss':e.isElite?'elite':'normal',e.catalogId||'',cfg.startHP,e.skillLoadout?.skillIds||[],cfg.runtime?.uses||{},!!cfg.dots,!!cfg.debuffs,[...cfg.petUses],issues.size?[cfg.difference,t.logs.slice(-6)]:[],cfg.proof||0];
 return pool;
}
module.exports=async(createPlayer,install,roles,errors)=>{
 if(process.argv.includes('--reflect'))return require('./pixel-party-reflect.cjs')(createPlayer,install,setup,roles,errors);
 if(process.argv.includes('--cross-replay')){
  const cases=fs.readFileSync(process.argv[process.argv.indexOf('--cross-replay')+1],'utf8').trim().split('\n').map(JSON.parse);
  for(const {role,row,seed,target,r} of cases){
   const page=await createPlayer(role);
   await page.evaluate(install);await page.evaluate(setup);
   const group=r[0]?'sets':'matrix';
   const input=require('../tmp/party-'+group+'/'+role+'.json').find(x=>x[0]===r[1]);
   const [out]=await page.evaluate(xs=>partyRows(xs),[[r[0],input,role,false,{seed,target}]]);
   await page.close();
   console.log(role,row,seed,target,out.slice(2,4),out[15],out[16]?.[11]);
   assert.ok(['victory','defeat'].includes(out[2]),out[3]);
   assert.equal(out[15],'');
  }
  assert.deepEqual(errors,[]);
  return;
 }
 if(process.argv.includes('--cross'))return require('./pixel-party-cross.cjs')(createPlayer,install,setup,roles,errors);
 const probes=process.argv.includes('--locked-skills')?[
  ['dungeon-06-02','dungeon','gold','easy'],['dungeon-11-02','dungeon','equipment','easy'],
  ['element-2-1-03','fiveElement','wood','virgo',0],['element-3-1-02','fiveElement','water','cancer',0],
  ['element-5-1-02','fiveElement','earth','taurus',0]
 ]:null;
 const extra=process.argv.includes('--lieutenants');
 const pilot=process.argv.includes('--pilot'),dir='tmp/party-random'+(probes?'-probes':extra?'-lieutenants':pilot?'-pilot':'');
 fs.mkdirSync(dir,{recursive:true});
 const jobs=pilot?roles.slice(0,1):roles.slice();
 const rootSeed=0xa39bc534;
 async function work(role){
  const index=roles.indexOf(role);
  const rows=[false,true].flatMap(sets=>require('../tmp/party-'+(sets?'sets':'matrix')+'/'+role+'.json').map(row=>[sets,row,role,false]));
  if(extra)for(let j=0;j<10;j++)rows[j]=rows[j*288+index*12];
  const file=dir+'/'+role+'.jsonl';
  if(!process.argv.includes('--resume')||!fs.existsSync(file))fs.writeFileSync(file,'');
  const done=fs.readFileSync(file,'utf8').trim().split('\n').filter(Boolean);
  const limit=probes?probes.length:extra?10:pilot?870:rows.length;
  let p,pool;
  for(let i=done.length;i<limit;i+=10){
   if(!p||i%2000===0){
    if(p)await p.close();
    p=await createPlayer(role);await p.evaluate(install);pool=await p.evaluate(setup);
    if(i===0&&!index)fs.writeFileSync(dir+'/pool.json',JSON.stringify(pool));
   }
   const batch=rows.slice(i,Math.min(limit,i+10)).map((r,j)=>{
    const n=i+j,cycle=Math.floor(n/pool.length);
    const target=probes?probes[n].slice(1):extra?['lieutenant',n]:pool[(n+index*17+cycle*11)%pool.length].slice();
    if(target[0]==='tower')target[1]+=1+20*((cycle+index)%5);
    const seed=(rootSeed+Math.imul(index*10000+n,0x9e3779b1))>>>0;
    return [...r,{seed,target,probe:probes?.[n][0]}];
   });
   const out=await p.evaluate(xs=>partyRows(xs),batch);
   fs.appendFileSync(file,out.map(r=>JSON.stringify(r)+'\n').join(''));
   if(i%500===0)console.log(role,i,out[0].slice(0,6));
   if(out.every(r=>r[2]==='error'))throw Error(out[0].join('/'));
  }
  if(p)await p.close();
  console.log('complete',role);
 }
 await Promise.all(Array.from({length:probes||extra?Math.min(3,jobs.length):jobs.length},async()=>{while(jobs.length)await work(jobs.shift())}));
 assert.deepEqual(errors,[]);
 for(const role of pilot?roles.slice(0,1):roles){
  const records=fs.readFileSync(dir+'/'+role+'.jsonl','utf8').trim().split('\n').map(JSON.parse);
  assert.ok(records.length>0);
  for(const row of records){
   assert.notEqual(row[2],'error',role+' '+row[1]+' '+row[3]);
   assert.equal(row[15],'',role+' '+row[1]+' '+row[15]);
  }
 }
 if(!extra&&!pilot&&!probes)require('./pixel-party-dungeon-report.cjs');
};
