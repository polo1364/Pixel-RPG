'use strict';
// python tools/serve.py on port 8322. Use a fresh browser profile and drive the game's ATB timer.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
 const errors=[];
 const full=process.argv.includes('--full-party')?require('./pixel-party-full.cjs'):null;
 async function createPlayer(role){
 const p=await browser.newPage();
 if(process.argv.includes('--cross'))p.setDefaultTimeout(90000);
 p.on('pageerror',e=>errors.push(e.message));

  if(full)await full.prepare(p);
  await p.goto('http://127.0.0.1:8322');
  await p.click('#po-film-skip');await p.click('#new-game-btn');
  await p.fill('#character-name','疊加試煉');
  await require('./pixel-pager-helpers.cjs').pickClass(p,role);
  await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();
  await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.evaluate(()=>PixelBattleVfx.ready);

await require('./pixel-encounter-helpers.cjs').field(p);
await p.evaluate(()=>{
 const clone=o=>JSON.parse(JSON.stringify(o)),M=MonsterSkillSystem,S=SharedSkillSystem;
 initPetSystem();

 const initial=clone(gameState);
 let now=performance.now(),tick,rand=.37,trace,bars;
 performance.now=()=>now;
 Math.random=()=>rand;
 const start=PixelATB.start,interval=setInterval,log=addLog,ready=buildBridge.getReadyPetSkills.bind(buildBridge);
 window.setInterval=(fn,ms,...args)=>{if(ms===50&&String(fn).includes('actingSide')){tick=fn;return 0}return interval(fn,ms,...args)};
 // 這裡驗證每一招的效果，不驗證選招：有絕招就放，其次放準備好的技能。
 PixelATB.chooseTactic=({player,enemy,ultimate})=>{const s=ultimate?null:SharedSkillSystem.chooseActiveSkill(player.sharedActiveCombat,{level:player.level,player,enemy});return ultimate?{kind:'ultimate'}:s?{kind:'skill',id:s.id}:{kind:'attack'}};
 PixelATB.start=o=>{bars=o.bars;const c=start(o);c.clock.auto=true;return c};
 addLog=(k,v,...a)=>{trace?.logs.push(String(v));if(!window.matrixBatch)return log(k,v,...a)};
 let petIndex=-1;
 buildBridge.getReadyPetSkills=pet=>petIndex<0?ready(pet):ready(pet).filter(s=>s===pet.skills[petIndex]);
 window.stackFight=cfg=>{
  cancelActiveBattle();gameState=clone(initial);tick=null;rand=.37;
  if(cfg.encounter)window.seedEncounter(cfg);
  const {skills=[],gear={},role='護法真君',count=2,pet,comp,delay=0,enemySkill}=cfg;
  trace={cfg,logs:[],turns:[]};
  const p=gameState.player,weapon={id:'weapon',name:'試劍',type:'weapon',level:1,rarity:'mythic',hp:100000,atk:1000,def:150};
  Object.assign(p,{level:50,expToNext:100000,class:role,spiritRoot:null,sharedPassiveCarry:{pursuitReady:!!cfg.carry},skills:skills.length?skills.slice():['ling-li-hui-xiang'],equipment:{weapon}});
  const item=slot=>p.equipment[slot]||=( {id:slot,type:slot,name:slot,level:1,rarity:'mythic'} );
  for(const [slot,element] of Object.entries(gear.elements||{}))Object.assign(item(slot),{element,elementValue:element==='fire'||element==='poison'?.02:.15});
  for(const kind of ['prefix','suffix'])if(gear[kind]){
   const def=[...EQUIPMENT_AFFIXES[kind],...REGIONAL_EQUIPMENT_AFFIXES[kind]].find(d=>d.id===gear[kind]);if(!def)throw Error(gear[kind]);
   item(kind==='prefix'?'weapon':'chest').equipmentAffix={[kind]:clone(def)};
  }
  if(gear.special)item('necklace').equipmentAffix={type:'special',data:clone(EQUIPMENT_AFFIXES.special.find(s=>s.id===gear.special))};
  Object.assign(weapon,gear.stats);
  if(pet){const [id,index]=pet,base=PETS[id];petIndex=cfg.encounter?-1:index;gameState.pets.collection=[{...base,stats:{...base.baseStats},baseId:id,instanceId:1,level:1,exp:0,expToNext:1000}];gameState.pets.equipped=1}
  if(comp){gameState.companions.owned=[{id:comp,level:1}];gameState.companions.active=comp;
   if(cfg.zodiac){
    const items=Object.values(ZODIAC_EQUIPMENT).filter(z=>z.zodiac===comp && (cfg.zodiac===true||cfg.zodiac===z.id||Array.isArray(cfg.zodiac)&&cfg.zodiac.includes(z.id)));
    gameState.companions.equipment={[comp]:Object.fromEntries(items.map(z=>[EQUIPMENT_SLOTS[z.id],z.id]))};
    gameState.companions.ownedEquipment=items.map(z=>({id:z.id,level:cfg.level||1}));
   }
  }
  if(cfg.set){
   const [name,count,twoHanded]=cfg.set;
   if(twoHanded)Object.assign(weapon,{handedness:'two_hand',setSlotValue:2});
   for(const slot of ['weapon','chest','ring','necklace','head','gloves','legs','feet','earring'].slice(0,twoHanded?count-1:count))item(slot).setName=name;
   calculateSetEffects();
  }
  recalculateStats();p.hp=Math.floor(p.maxHp*(cfg.hp||.2));
  if(cfg.encounter){
   const target=window.makeEncounter(cfg,p);
   return window.finishPartyFight(cfg,p,target,trace,()=>{now+=240;tick()});
  }
  const e={name:'試煉妖',baseName:'試煉妖',level:50,hp:cfg.enemyHp||900000,maxHp:1000000,atk:cfg.atk||1200,def:100,speed:100,crit:0,dodge:0,critDmg:150,affixes:[],buffs:[],debuffs:[],gameDifficulty:'normal'};
  e.skillLoadout={monsterName:e.name,skillIds:enemySkill?[enemySkill]:[],revealedSkillIds:[],selectedAt:Date.now()};e.skillRuntime=M.createRuntime(e.skillLoadout);
  gameState.pixelBattle={version:1,phase:'combat',gameDifficulty:'normal',regionId:0,enemyName:e.name,origin:clone(gameState.pixelWorld),rewards:[],logs:[]};
  if(cfg.boss)e.isBoss=true;
  if(cfg.affix)e.affixEffects=cfg.affix;
  if(cfg.dispel)e.buffs.push({type:'test',duration:8});
  if(cfg.full)return window.finishPartyFight(cfg,p,e,trace,()=>{now+=240;tick()},value=>{rand=value});
  const win=()=>{trace.won=true;if(cfg.victory){
   const {hp,gold,exp}=p;
   victory(e);
   trace.settlement={hp:p.hp-hp,gold:p.gold-gold,exp:p.exp-exp};
  }};
  const cancel=battle(e,win,()=>{},{rng:()=>rand,initialAtbState:cfg.enemyFirst?{player:40,enemy:99}:{player:99,enemy:40}});
  try{
   if(!tick)throw Error('timer');
   if(cfg.ultimate&&role==='靈智真君')Object.assign(p.sharedActiveCombat.cooldowns,{'kai-shan-zhan':6,'po-jun-jian-jue':5});
   if(cfg.ultimate)Object.assign(p.classCombat,{ultimateGauge:12,ultimateReady:true});
   if(delay)for(const id of skills)p.sharedActiveCombat.cooldowns[id]=delay+1;
   if(cfg.negative)p.monsterSkillDebuffs=[{stat:'def',name:'削弱',value:15,remainingActions:5}];
   p.lastDamageTaken=300;
   const snap=()=>clone({hp:p.hp,max:p.maxHp,atk:p.atk,def:p.def,crit:p.crit,speed:p.speed,pen:p.armorPen,red:p.dmgRed,steal:p.lifeSteal,accuracy:p.accuracy,critDmg:p.critDmg,combo:p.comboRate,shield:p.shield,bars,cd:p.sharedActiveCombat?.cooldowns,named:p.classShields,petTurns:p.petShieldTurns,last:p.lastDamageTaken,fx:p.sharedSkillEffects,pass:p.sharedPassiveCombat?.runtime,buffs:p.elementCombatBuffs,md:p.monsterSkillDebuffs,enemy:e.hp,ea:e.atk,ed:e.def,es:e.speed,burn:e.burns,poison:e.poisons,deb:e.debuffs,aff:e.equipmentAffixDefenseBreak,...(cfg.detail?{gold:p.goldBonus,exp:p.expBonus,dodge:p.dodge,ignore:p.ignoreDefense,zb:p.zodiacBuffs,cb:p.companionBuffs,bleed:e.debuffs?.bleed,venom:e.equipmentAffixPoison,enemyBuffs:e.buffs,set:p.setEffects,guard:p.zodiacCooldowns,regen:p.hpRegen}: {})});
   trace.before=snap();
   for(let i=0;i<500;i++){
    rand=cfg.rolls?.[trace.turns.length]??cfg.roll??.37;
    if(!window.matrixBatch)document.querySelectorAll('dialog[open] dialog[open]').forEach(d=>d.close());
    now+=240;tick();
    if(trace.settlement){trace.turns.push({action:'victory',...snap()});break}
    if(trace.won&&window.matrixBatch){trace.turns.push({action:'victory',...snap()});break}
    const move=PixelATB.current?.move;
    if(!move?.resolved||move.seen)continue;
    move.seen=true;
    trace.turns.push({action:move.command.skill?.id||move.command.kind,...snap()});
    if(trace.turns.length===count)break;
   }
   if(trace.turns.length<count)throw Error('incomplete '+JSON.stringify(cfg));
  }finally{cancel()}
  trace.after={buffs:clone(p.elementCombatBuffs||{}),shield:p.shield,temporary:[p.zodiacBuffs,p.companionBuffs,p.zodiacCooldowns]};
  return trace;
 };
});
 return p;
 }
 if(full){await full.run(createPlayer,errors);return}
 if(process.argv.includes('--matrix')){
  await require('./pixel-party-matrix.cjs')({browser,createPlayer,errors});return;
 }
 const p=await createPlayer('護法真君');
const out={};
async function run(cases,page=p){
 const entries=Object.entries(cases);
 for(let i=0;i<entries.length;i+=15)Object.assign(out,await page.evaluate(xs=>Object.fromEntries(xs.map(([id,c])=>[id,stackFight(c)])),entries.slice(i,i+15)));
}
const elem=(weapon,ring,chest)=>({elements:{weapon,...(ring?{ring}:{}),...(chest?{chest}:{})}});
if(process.argv.includes('--party-probes')){await require('./pixel-party-probes.cjs')({p,run,out,errors});return}
if(process.argv.includes('--followers')){
 await require('./pixel-follower-stacking.cjs')({p,run,out,elem,errors,createPlayer});return;
}
const cases={
  cloudCovered:{role:'雲霄真君',hp:.0001,gear:elem('earth','earth'),skills:['bu-qu-yi-zhi'],enemyFirst:true,count:1},
  cloudLethal:{role:'雲霄真君',hp:.0001,gear:elem('earth','earth'),skills:['bu-qu-yi-zhi'],enemyFirst:true,count:1,atk:30000},
  lightWeak:{skills:['qing-mu-chan-shen'],gear:elem('light'),enemyHp:300000,roll:.05,count:1},
  doubleFire:{skills:['lie-yan-jian-qi'],gear:elem('fire','fire'),roll:.05,count:5},
  startGauge:{skills:['xian-fa-zhi-ren'],gear:elem('wind'),enemyFirst:true,count:1},
  brave:{skills:['yu-zhan-yu-yong'],gear:{stats:{atk:1500}},count:3},
  desperate:{skills:['jue-jing-fan-ji'],gear:{stats:{atk:1500}},count:1},
  pursuit:{skills:['cheng-sheng-zhui-ji'],gear:{stats:{atk:1500}},count:1,carry:true},
  echo:{skills:['ling-li-hui-xiang','po-jun-jian-jue'],gear:elem('fire'),roll:.05,count:1},
  focus:{skills:['fa-shu-zhuan-zhu','po-jun-jian-jue'],gear:elem('fire'),roll:.05,count:1},
  blessing:{skills:['tian-ming-juan-gu','po-jun-jian-jue'],gear:elem('fire'),roll:.05,count:1},
  breath:{skills:['jing-xin-tiao-xi','po-jun-jian-jue'],gear:elem('fire'),roll:.05,delay:8,count:5},
  resonance:{skills:['yuan-su-gong-ming','po-jun-jian-jue'],gear:elem('fire'),roll:.05,count:1},
  fortune:{skills:['qu-ji-bi-xiong'],gear:{stats:{dodge:10}},roll:.05,enemyFirst:true,count:1},

  noRed:{enemyFirst:true,count:1},
  skillRed:{enemyFirst:true,skills:['hu-ti-gang-qi'],count:1},
  gearRed:{enemyFirst:true,gear:{stats:{dmgRed:8}},count:1},
  bothRed:{enemyFirst:true,skills:['hu-ti-gang-qi'],gear:{stats:{dmgRed:8}},count:1},
  lethalCovered:{enemyFirst:true,gear:{suffix:'magicshield'},skills:['bu-qu-yi-zhi'],atk:30000,count:1},
  lethalSpill:{enemyFirst:true,gear:{suffix:'magicshield'},skills:['bu-qu-yi-zhi'],atk:60000,count:1},
  guardCovered:{enemyFirst:true,role:'雲霄真君',gear:{suffix:'guardian'},skills:['bu-qu-yi-zhi'],atk:30000,roll:.09,count:1},
  noLethal:{enemyFirst:true,role:'雲霄真君',gear:{suffix:'guardian'},skills:['bu-qu-yi-zhi'],atk:60000,roll:.09,count:1},

  soloCrit:{skills:['po-jun-jian-jue'],roll:.05,count:1},
  fireMagic:{skills:['hui-chun-shu'],gear:elem('fire'),count:1,roll:.05},
  shieldExpire:{gear:{suffix:'magicshield'},skills:['jin-gang-hu-ti'],pet:['fortress_golem',1],rolls:[.1],count:4},
  darkGear:{gear:elem('dark'),skills:['po-jun-jian-jue'],enemyHp:300000,count:1},
  skillVoid:{gear:{prefix:'void'},skills:['po-jun-jian-jue'],roll:.05,count:1},
  healBuff:{skills:['sheng-sheng-bu-xi','hui-chun-shu'],gear:elem('light','light','light'),count:1},
  skillReflect:{gear:{suffix:'reflection'},role:'鏈甲真君',ultimate:true,roll:.1},
  gearAndSkill:{gear:{suffix:'resilience',stats:{dmgRed:8}},skills:['hu-ti-gang-qi','yi-shou-wei-gong'],enemyFirst:true,count:2},
  firePair:{gear:elem('fire','fire'),skills:['lie-yan-jian-qi'],pet:['elder_dragon',0],roll:.05,count:3},

 triple:{gear:elem('fire'),skills:['san-cai-lian-zhan'],roll:.05,count:1},
 stackedFire:{gear:elem('fire'),skills:['lie-yan-jian-qi'],pet:['elder_dragon',0],roll:.05,count:2},
 plainHeal:{skills:['hui-chun-shu'],count:1},
 gearCrit:{gear:{prefix:'precise'},role:'影殺真君',ultimate:true,roll:.05,count:1},
 ult:{role:'影殺真君',ultimate:true,roll:.05,count:1},
 ultFire:{gear:elem('fire'),role:'影殺真君',ultimate:true,roll:.05,count:1},
 iceWeak:{gear:elem('ice'),skills:['han-shuang-feng-mai'],roll:.05,count:2},
 earthSkill:{gear:elem('earth'),skills:['po-jia-zhou'],delay:1,rolls:[.05],count:6},
 shieldBreak:{gear:{...elem('earth','earth'),suffix:'magicshield'},pet:['fortress_golem',1],skills:['jin-gang-hu-ti'],roll:.09,atk:100000},
 guardSolo:{skills:['xuan-jia-fan-zhen']},
 reflect:{gear:{suffix:'reflection'}},
 noGuard:{},

 fireSolo:{gear:elem('fire'),roll:.05,count:3},
 venomSolo:{gear:elem('poison'),roll:.05,count:3},
 petEarth:{gear:elem('earth','earth'),pet:['genesis_core',1],roll:.09,atk:45000},
 shieldEarth:{gear:{...elem('earth','earth'),suffix:'magicshield'},enemyFirst:true,atk:35000,roll:.09,count:1},
 cold:{gear:elem('ice'),pet:['chaos_singularity',1],roll:.05,count:4},
 fireFirst:{gear:elem('fire'),skills:['lie-yan-jian-qi'],delay:1,roll:.05,count:4},
 attackGear:{gear:elem('fire'),skills:['po-jun-jian-jue'],roll:.05,count:1},
 petShield:{pet:['genesis_core',1],roll:.09,atk:45000},
 rescue:{gear:{suffix:'guardian'},skills:['bu-qu-yi-zhi'],atk:60000,enemyFirst:true,roll:.05,count:1},

 firePet:{gear:elem('fire'),pet:['elder_dragon',0],roll:.05,count:5},
 poisonSnake:{gear:elem('poison'),comp:'snake',roll:.05,count:5},
 poisonPair:{gear:elem('poison','poison'),comp:'snake',roll:.05,count:3},
 earthFirst:{gear:{...elem('earth'),prefix:'void'},skills:['po-jia-zhou'],delay:1,rolls:[.05],count:8},
 earthLast:{gear:{...elem('earth'),prefix:'void'},skills:['po-jia-zhou'],rolls:[.37,.37,.05],count:7},
 cloudEarth:{gear:elem('earth','earth'),role:'雲霄真君',enemyFirst:true,atk:20000,roll:.09,count:1},
 cloudPlain:{role:'雲霄真君',enemyFirst:true,atk:20000,roll:.09,count:1},
 skillEarth:{gear:elem('earth','earth'),skills:['jin-gang-hu-ti'],atk:35000,roll:.09},
 lightHeal:{gear:elem('light','light','light'),skills:['hui-chun-shu'],count:1},
 stackShield:{gear:{suffix:'magicshield'},skills:['jin-gang-hu-ti'],pet:['fortress_golem',1],roll:.1,count:5},
 dotSkill:{gear:elem('fire'),skills:['lie-yan-jian-qi'],roll:.05,count:4},
 poisonClean:{gear:elem('poison'),skills:['qing-xin-jue'],negative:true,roll:.05,count:4},
 guard:{gear:{suffix:'reflection'},skills:['xuan-jia-fan-zhen']},
};
await run(cases);


const catalog=await p.evaluate(()=>({act:SharedSkillSystem.catalog.filter(s=>s.type==='active').map(s=>s.id),roles:Object.keys(ClassUltimateSystem.catalog),elements:Object.keys(EquipmentElementSystem.ELEMENTS)}));
const pairings={};
for(const id of [...catalog.act,...catalog.roles]){
 const ultimate=catalog.roles.includes(id);
 for(const element of ['none',...catalog.elements]){
  const cfg={count:1,enemyHp:300000,roll:.05,negative:true,gear:element==='none'?{}:elem(element)};
  if(id==="靈智真君")cfg.skills=["kai-shan-zhan","po-jun-jian-jue"];
  if(ultimate)Object.assign(cfg,{role:id,ultimate:true});else cfg.skills=[id];
  pairings[id+'/'+element]=cfg;
 }
}
await run(pairings);
const passives={
 'jian-xin-tong-ming':['atk',500],'tie-gu':['def',100],'qiang-jian-ti-po':['max',20000],'ling-qiao-shen-fa':['speed',10],
 'dong-cha-xian-ji':['accuracy',8],'zhi-ming-zhi-jue':['crit',8],'hui-xin-zhi-li':['critDmg',15],
 'lian-huan-gong-shi':['combo',5],'chuan-jia-jin':['pen',10],'hu-ti-gang-qi':['red',5],'yin-xue':['steal',5]
};
const fields={max:'hp',red:'dmgRed',combo:'comboRate',steal:'lifeSteal',pen:'armorPen'};
const stats={};
for(const [skill,[field,value]] of Object.entries(passives)){
 const prop=fields[field]||field;
 for(const mode of ['baseline','gear','skill','both']){
  const gear=['gear','both'].includes(mode)?{stats:{[prop]:value+({atk:1000,def:150,hp:100000}[prop]||0)}}:{};
  stats[skill+'/'+mode]={gear,skills:['skill','both'].includes(mode)?[skill]:[],count:1};
 }
}
await run(stats);


function validate(out){
 const turns=id=>out[id].turns,first=id=>turns(id)[0],last=id=>turns(id).at(-1);
 for(const [id,r] of Object.entries(out)){
  assert.equal(r.turns.length,r.cfg.count??2,id);
  assert.deepEqual(r.after.buffs,{},id+' leaked element buff');
  for(const t of r.turns){
   assert.ok(t.hp>=0&&t.hp<=t.max&&t.enemy>=0&&t.ed>=0&&t.shield>=0,id);
   assert.ok(Object.values(t.named||{}).reduce((s,n)=>s+n,0)<=t.shield,id+' inconsistent shield pool');
  }
 }
 for(const id of [...catalog.act,...catalog.roles]){
  const plain=first(id+'/none'),damage=300000-plain.enemy;
  for(const element of catalog.elements){
   const key=id+'/'+element,t=first(key);
   assert.equal(t.action,catalog.roles.includes(id)?'ultimate':id,key);
   if(!damage){assert.equal(t.enemy,plain.enemy,key);assert.equal(t.ed,plain.ed,key);continue}
   switch(element){
    case 'fire':case 'poison':{
     const dots=element==='fire'?t.burn:t.poison;
     assert.equal(dots.filter(d=>d.equipmentElement).length,1,key);
     assert.equal(plain.enemy-t.enemy,20000,key);break;
    }
    case 'ice':assert.equal(t.es,85,key);break;
    case 'earth':assert.equal(t.ed,92,key);break;
    case 'wind':assert.ok(t.buffs?.followUpChance?.value>0,key);break;
    case 'dark':assert.ok(t.enemy<plain.enemy&&t.deb.some(d=>d.type==='curse_damageTaken'),key);break;
    case 'light':assert.equal(t.enemy<plain.enemy,['qing-mu-chan-shen','lie-yan-jian-qi','han-shuang-feng-mai'].includes(id),key);break;
    case 'thunder':assert.equal(t.enemy<plain.enemy,id==='影殺真君',key);break;
    default:throw Error('uncovered element '+element);
   }
  }
 }
 for(const [skill,[field]] of Object.entries(passives)){
  const [base,gear,only,both]=['baseline','gear','skill','both'].map(mode=>first(skill+'/'+mode)[field]);
  assert.ok(gear>base&&only>base&&both>gear&&both>only,skill+' '+[base,gear,only,both]);
 }
 const raw=first('noRed').last;
 for(const key of ['skillRed','gearRed','bothRed']){
  const t=first(key);assert.equal(t.last,Math.floor(raw*(1-t.red/100)),key);
 }
 assert.ok(!first('lethalCovered').pass.lethalSurvivalUsed&&first('lethalCovered').last>0);
 assert.ok(first('lethalSpill').pass.lethalSurvivalUsed&&first('lethalSpill').last===out.lethalSpill.before.hp-1);
 assert.ok(!first('cloudCovered').pass.lethalSurvivalUsed&&first('cloudCovered').shield>0);
 assert.ok(first('cloudLethal').pass.lethalSurvivalUsed&&first('cloudLethal').last===out.cloudLethal.before.hp-1);
 assert.ok(first('guardCovered').last>1&&!first('guardCovered').pass.lethalSurvivalUsed);
 for(const k of ['noLethal','rescue'])assert.ok(first(k).last===1&&!first(k).pass.lethalSurvivalUsed);
 for(const k of ['cloudEarth','shieldEarth','petEarth','skillEarth','shieldBreak']){
  assert.ok(last(k).last>0&&last(k).shield>0,k);
  assert.equal(out[k].logs.filter(l=>l.includes('裝備元素獲得')).length,1,k);
 }
 for(const k of ['cloudPlain','petShield'])assert.equal(last(k).shield,0,k);
 assert.ok(last('cloudPlain').last>last('cloudEarth').last);
 assert.ok(last('stackShield').petTurns>0);
 assert.equal(last('shieldExpire').shield,first('shieldExpire').shield-first('shieldExpire').named.shield_generator);
 assert.equal(last('shieldExpire').petTurns,undefined);
 assert.deepEqual(turns('earthFirst').map(t=>t.ed),[46,46,40,81,81,100,100,100]);
 assert.deepEqual(turns('earthLast').map(t=>t.ed),[81,81,37,46,50,100,100]);
 assert.equal(last('earthSkill').ed,100);
 assert.equal(first('skillVoid').ed,50);
 assert.equal(first('triple').burn.length,1);
 assert.equal(first('stackedFire').burn.length,3);
 assert.equal(first('stackedFire').enemy-last('stackedFire').enemy,first('stackedFire').burn.reduce((s,d)=>s+d.damage,0));
 assert.ok(first('stackedFire').burn.some(d=>d.equipmentElement));
 assert.equal(first('fireFirst').burn.length,1);
 assert.equal(first('dotSkill').burn.length,2);
 assert.equal(first('firePair').burn.length,3);
 assert.ok(last('firePet').burn.some(d=>!d.equipmentElement));
 assert.equal(last('poisonSnake').poison.filter(d=>d.equipmentElement).length,2);
 assert.equal(last('poisonSnake').poison.filter(d=>!d.equipmentElement).length,1);
 assert.ok(last('poisonPair').poison.some(d=>d.variant==='guPoison')&&last('poisonPair').poison.some(d=>!d.equipmentElement));
 assert.equal(first('poisonClean').md.length,0);
 assert.deepEqual(turns('cold').map(t=>t.es),[35,50,35,50]);
 assert.ok(first('iceWeak').fx.enemyGaugePenalty&&first('iceWeak').es<100);
 assert.ok(first('gearCrit').enemy<first('ult').enemy&&first('ultFire').enemy<first('ult').enemy);
 assert.equal(first('fireMagic').hp,first('plainHeal').hp);
 assert.ok(first('healBuff').hp>first('lightHeal').hp&&first('lightHeal').hp>first('plainHeal').hp);
 assert.ok(last('guard').enemy<last('guardSolo').enemy&&last('guard').last<last('noGuard').last);
 assert.ok(last('reflect').enemy<last('noGuard').enemy&&last('skillReflect').enemy<900000);
 assert.ok(first('gearAndSkill').pass.guardCounterReady&&last('gearAndSkill').enemy<first('noGuard').enemy);

 assert.ok(first('lightWeak').enemy<first('qing-mu-chan-shen/none').enemy);
 assert.ok(last('doubleFire').burn.filter(d=>d.equipmentElement).length<=2);
 assert.ok(out.startGauge.before.bars.player>40);
 assert.ok(last('brave').pass.braveryStacks===2&&first('brave').enemy-last('brave').enemy>900000-first('brave').enemy);
 for(const k of ['desperate','pursuit'])assert.ok(first(k).enemy<first('brave').enemy,k);
 assert.equal(first('echo').cd['po-jun-jian-jue'],2);
 assert.equal(last('breath').cd['po-jun-jian-jue'],5);
 for(const k of ['focus','blessing','resonance'])assert.ok(first(k).enemy<first('attackGear').enemy,k);
 assert.equal(first('resonance').burn[0].damage,22000);
 assert.ok(first('fortune').pass.fortuneDodges&&first('fortune').bars.player>50);
}


assert.deepEqual(errors,[]);
assert.equal(Object.keys(out).length,406);
validate(out);
fs.mkdirSync('tmp',{recursive:true});
fs.writeFileSync('tmp/equipment-skill-battles.json',JSON.stringify(out));
console.log('PASS 406 equipment and skill battles');
}finally{await browser.close()}
})()
