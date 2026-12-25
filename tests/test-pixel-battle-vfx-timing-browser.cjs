'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const {field,walk}=require('./pixel-encounter-helpers.cjs'),root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/vfx-timing-fix-20261005');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],httpFailures=[],coverage={};const check=(value,name)=>{assert.ok(value,name);checks.push(name);};
let legacyBridge=null;
if(process.env.VFX_TIMING_BASELINE){const rows=JSON.parse(fs.readFileSync(process.env.VFX_TIMING_BASELINE,'utf8').replace(/^\uFEFF/,'')),row=rows.find(r=>r.file==='js/game.js'),source=fs.readFileSync(path.join(root,row.backup),'utf8');legacyBridge=source.slice(source.indexOf('function createMonsterSkillBattleBridge('),source.indexOf('        window.MonsterBattleSkillBridge ='));assert.ok(legacyBridge.endsWith('\n')&&legacyBridge.includes('return {copyInitialAtbState'));}
async function setup(p,owner=null,live=false){
 await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','特效時機回歸');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);
 await p.evaluate(()=>{gameState.player.skills=['bu-qu-yi-zhi'];gameState.player.ap=50;window.timingEvents=[];const emit=PixelBattleVfx.emit;PixelBattleVfx.emit=e=>{timingEvents.push(structuredClone(e));return emit(e);};});
 if(owner)await p.evaluate(id=>{
  gameState.companions.owned=[{id,level:1}];gameState.companions.active=id;gameState.player.equipment.weapon={id:'timing-qa',name:'回歸武器',type:'weapon',level:1,rarity:'common',atk:1,hp:100000};recalculateStats();gameState.player.hp=gameState.player.maxHp;
  const generate=generateEnemy;generateEnemy=function(...args){const enemy=generate(...args);enemy.hp=enemy.maxHp=5000;enemy.affixes=[];enemy.dodge=0;return enemy;};
  const initial=MonsterBattleSkillBridge.copyInitialAtbState;MonsterBattleSkillBridge.copyInitialAtbState=value=>({...initial(value),player:50,enemy:0});
  const combat=battle;battle=(enemy,onVictory=null,onDefeat=null,options={})=>combat(enemy,onVictory,onDefeat,{...options,rng:()=>.01});
 },owner);
 await walk(p);await p.clock.runFor(100);
 check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0&&timingEvents.length===0&&gameState.activeEncounter.atbState.completedPlayerActionCount===0),'movement encounter has no premature guardian or survival clip');
 await p.screenshot({path:path.join(out,(await p.evaluate(()=>innerWidth))+'-before-action.png')});
 await watchState(p);
 await p.evaluate(async live=>{window.timingEnemy=structuredClone(gameState.activeEncounter.enemySnapshot);window.timingCatalog=await fetch('assets/battles/skill-preview/catalog.json').then(r=>r.json());if(!live)cancelActiveBattle();else{gameState.player.sharedActiveCombat=SharedSkillSystem.createActiveCombatState([]);gameState.player.crit=100;}},live);
}
// 護盾、疊層這類持續特效直接依角色狀態繪製，不進播放清單：把那一層單獨畫到空白畫布，數實際畫出的像素。
async function watchState(p){
 await p.evaluate(()=>{
  window.paintState=(art,args)=>{const c=document.createElement('canvas');c.width=900;c.height=600;const ctx=c.getContext('2d',{willReadFrequently:true});for(const front of [false,true])art.draw(ctx,front,...(args||[performance.now(),260,460,660,360,170,900,600,[]]));return ctx.getImageData(0,0,900,600).data;};
  window.countInk=d=>{let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>16)n++;return n;};
  window.stateInk=()=>window.stateArt?countInk(paintState(stateArt)):0;
 });
}
// 真正開一場戰鬥：確認回合流程有把雲霄護盾畫到戰鬥畫面上。
async function liveShield(p,mode){
 await p.evaluate(()=>{PixelBattleVfx.stop();cancelActiveBattle();const track=PixelProfessionArt.track;window.liveInk=0;
  PixelProfessionArt.track=player=>{const art=track(player);if(!art)return art;return {...art,draw(ctx,front,...args){const c=document.createElement('canvas');c.width=ctx.canvas.width;c.height=ctx.canvas.height;const ink=c.getContext('2d',{willReadFrequently:true});art.draw(ink,front,...args);liveInk=Math.max(liveInk,countInk(ink.getImageData(0,0,c.width,c.height).data));return art.draw(ctx,front,...args);}};};
  gameState.player.class='雲霄真君';gameState.player.skills=[];gameState.player.classCombat=null;gameState.player.classShields={};gameState.player.classShieldOrder=[];gameState.player.hp=gameState.player.maxHp;gameState.companions.active=null;battle(Object.assign(structuredClone(timingEnemy),{hp:4000,maxHp:4000,atk:1}));});
 for(let i=0;i<60&&!await p.evaluate(()=>liveInk>200);i++){await p.clock.runFor(50);await p.waitForTimeout(20);}
 const live=await p.evaluate(()=>({ink:liveInk,shield:gameState.player.classShields?.cloud_aegis,atb:PixelATB.active}));check(live.atb&&live.shield>0&&live.ink>200,mode+' live battle paints the cloud shield '+JSON.stringify(live));
 await p.screenshot({path:path.join(out,mode+'-live-shield.png')});await p.evaluate(()=>cancelActiveBattle());
}
async function waitInk(p,name){for(let i=0;i<40&&!await p.evaluate(()=>stateInk()>200);i++){await p.clock.runFor(50);await p.waitForTimeout(20);}const ink=await p.evaluate(()=>stateInk());check(ink>200,name+' is drawn from live state '+ink);}
async function scene(p,role,ids=[],companionId=null){
 await p.evaluate(({role,ids,companionId})=>{
  PixelBattleVfx.stop();gameState.player.class=role;gameState.player.skills=ids;gameState.player.hp=gameState.player.maxHp=1000;gameState.player.shield=0;gameState.player.classShields={};gameState.player.classShieldOrder=[];gameState.player.classShieldBreakEffects={};
  gameState.player.sharedPassiveCombat=SharedSkillSystem.createPassiveCombatState(ids,gameState.player.level);gameState.player.sharedActiveCombat=SharedSkillSystem.createActiveCombatState(ids);gameState.companions.active=companionId;gameState.companions.owned=companionId?[{id:companionId,level:1}]:[];
  timingEvents=[];initializeClassCombat(()=>.5);PixelBattle.begin(timingEnemy);window.stateArt=PixelProfessionArt.track(gameState.player);
 },{role,ids,companionId});await p.clock.runFor(100);
}
// 一次性特效的長度依動畫而定，最長不超過 3.5 秒。
async function settle(p){for(let i=0;i<35&&await p.evaluate(()=>PixelBattleVfx.snapshot.playing);i++)await p.clock.runFor(100);}
async function waitClip(p,key){await p.waitForFunction(key=>PixelBattleVfx.lastEffect?.key===key,key);await p.clock.runFor(100);}
(async()=>{const browser=await chromium.launch();try{
 await Promise.all((process.env.VFX_TIMING_COMPANIONS_ONLY?[]:[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]).map(async([mode,width,height])=>{
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpFailures.push(r.url());});await setup(p);
  check(await p.locator('#pb-screen').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' battle fits');
  await scene(p,'雲霄真君');await waitInk(p,mode+' cloud shield');await p.clock.runFor(2200);check(await p.evaluate(()=>gameState.player.classShields.cloud_aegis>0&&stateInk()>200),mode+' legitimate cloud opening shield remains');
  await p.screenshot({path:path.join(out,mode+'-cloud-shield.png')});
  await p.evaluate(()=>{window.wholeShield=paintState(stateArt);absorbClassShieldDamage(10000);stateInk();});await p.clock.runFor(700);check(await p.evaluate(()=>{const d=paintState(stateArt);let n=0;for(let i=3;i<d.length;i+=4)if(Math.abs(d[i]-wholeShield[i])>32)n++;return gameState.player.classShields.cloud_aegis===0&&n>200;}),mode+' broken shield no longer looks whole');
  if(mode==='desktop'){
   const roles=await p.evaluate(()=>timingCatalog.classNames);
   for(const role of roles){await scene(p,role);if(role==='雲霄真君')await waitInk(p,role+' opening shield');check(await p.evaluate(role=>timingEvents.every(e=>role==='雲霄真君'&&e.skillId==='cloud_aegis')&&PixelBattleVfx.snapshot.playing===0,role),role+' correct opening gate');}coverage.classes=roles.length;
   const passives=await p.evaluate(()=>SharedSkillSystem.catalog.filter(s=>s.type==='passive').map(s=>s.id));for(const id of passives){await scene(p,'護法真君',[id]);check(await p.evaluate(()=>timingEvents.length===0&&PixelBattleVfx.snapshot.playing===0),id+' not blindly seeded at opening');}coverage.passives=passives.length;
   const owners=await p.evaluate(()=>Object.keys(ZODIAC_COMPANIONS));for(const id of owners){await scene(p,'護法真君',[],id);check(await p.evaluate(()=>timingEvents.length===0&&PixelBattleVfx.snapshot.playing===0),id+' no untriggered companion clips');}coverage.companions=owners.length;
   await scene(p,'護法真君',['bu-qu-yi-zhi']);
   await p.evaluate(()=>{for(let i=0;i<3;i++)applyClassCombatEvent('afterAction',{completed:true});});check(await p.evaluate(()=>timingEvents.length===0),'guardian waits for fourth completed action');
   await p.evaluate(()=>applyClassCombatEvent('afterAction',{completed:true}));await waitInk(p,'guardian shield');check(await p.evaluate(()=>gameState.player.classShields.guardian_aegis>0),'guardian actual fourth action shows shield');await p.evaluate(()=>absorbClassShieldDamage(10000));await p.clock.runFor(700);check(await p.evaluate(()=>stateInk()===0),'guardian shield exits with matching key');
   await p.evaluate(()=>SharedSkillSystem.applyPassiveIncomingHit(gameState.player.sharedPassiveCombat,gameState.player,2000,{allowDodge:false,onTrigger:emitSharedPassiveVfx}));await waitInk(p,'survival');check(await p.evaluate(()=>timingEvents.some(e=>e.skillId==='bu-qu-yi-zhi'&&e.phase==='main')),'survival animates on lethal hit');
   await scene(p,'劍仙真君');await p.evaluate(()=>applyClassCombatEvent('afterAttack',{hit:true}));await waitInk(p,'sword stack');await p.clock.runFor(2000);check(await p.evaluate(()=>stateInk()>200&&gameState.player.classCombat.swordStacks===1),'sword effect starts with real stack');await p.evaluate(()=>applyClassCombatEvent('afterAttack',{hit:false}));await p.clock.runFor(700);check(await p.evaluate(()=>stateInk()===0&&gameState.player.classCombat.swordStacks===0),'sword miss clears stack effect');
   await scene(p,'雲霄真君');await waitInk(p,'first stage shield');await p.evaluate(()=>{PixelBattle.begin(timingEnemy);window.stateArt=PixelProfessionArt.track(gameState.player);});await waitInk(p,'recreated stage shield');check(await p.evaluate(()=>gameState.player.classShields.cloud_aegis>0),'recreated stage restores one actual shield');

   const routing=await p.evaluate(legacySource=>{
    const original=window.MonsterSkillSystem,monster=PixelBattleVfx.monster,observed=[];PixelBattleVfx.monster=e=>{const effect=PixelBattleVfx.resolve({kind:'monster',ownerId:e.monsterId,skillId:e.skillId});observed.push({event:structuredClone(e),target:e.target||effect?.target,key:effect?.key});return true;};
    const oldBridge=legacySource?eval('('+legacySource+')')(()=>window.MonsterSkillSystem):null;
    function run(effect,bridge){const runtime=original.createRuntime({monsterName:effect.owner,skillIds:[effect.id]}),enemy={name:effect.owner,catalogId:effect.ownerId,atk:100,def:10,hp:500,maxHp:1000,skillRuntime:runtime},player={hp:500,maxHp:1000,def:0,shield:0},atbState={player:0,enemy:0};let rolls=0;observed.length=0;
     const action=bridge.performEnemyAction(enemy,{player,runtime,atbState,rng:()=>{rolls++;return .5;},playerActionCounter:0});return {state:{enemy,player,atbState,rolls,type:action.type,result:action.result,applied:action.applied},events:structuredClone(observed)};}
    const rows=[];try{for(const effect of timingCatalog.effects.filter(e=>e.category==='monster')){window.MonsterSkillSystem={...original,chooseAction:()=>({type:'skill',skillId:effect.id})};const current=run(effect,MonsterBattleSkillBridge),before=oldBridge?run(effect,oldBridge):null;rows.push({id:effect.id,template:effect.template,events:current.events,parity:before?JSON.stringify(current.state)===JSON.stringify(before.state):null});}}finally{window.MonsterSkillSystem=original;PixelBattleVfx.monster=monster;}return rows;
   },legacyBridge);coverage.monsters=routing.length;fs.writeFileSync(path.join(out,'monster-routing.json'),JSON.stringify(routing,null,2));
   for(const row of routing){check(row.events.length>0,row.id+' has bridge events');if(legacyBridge)check(row.parity,row.id+' gameplay parity');if(['defense','healing'].includes(row.template))check(row.events.every(e=>e.target==='enemy'),row.id+' caster target');if(row.template==='charge')check(row.events.every(e=>e.event.phase==='enter'&&e.target==='enemy'),row.id+' charge caster');}

   const cases=await p.evaluate(()=>{const effects=timingCatalog.effects.filter(e=>e.category==='monster');return {revive:effects.find(e=>e.template==='revive'&&e.lifecycle),shield:effects.find(e=>e.template==='defense'),charge:effects.find(e=>e.template==='charge')};});
   for(const type of ['shield','revive','charge']){
    await scene(p,'護法真君');const effect=cases[type];await p.evaluate(effect=>{window.timingMonster={name:effect.owner,catalogId:effect.ownerId,hp:500,maxHp:1000,atk:100,skillRuntime:MonsterSkillSystem.createRuntime({skillIds:[effect.id]})};window.timingMonsterContext={player:{hp:500,maxHp:1000,def:0},enemy:timingMonster,runtime:timingMonster.skillRuntime,atbState:{player:0,enemy:0},rng:()=>.5,playerActionCounter:0};MonsterBattleSkillBridge.applyMonsterSkillCommands({skillId:effect.id,skillName:effect.name,commands:[effect.template==='defense'?{type:'enemyShield',amount:10}:effect.template==='revive'?{type:'revive',amount:30}:{type:'charge',skillId:effect.id,interruptible:true}]},timingMonsterContext);},effect);await waitClip(p,effect.key);await p.clock.runFor(2100);check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===1),type+' persists until actual state exit');
    if(type==='shield'){await p.evaluate(()=>MonsterBattleSkillBridge.absorbEnemySkillShield(timingMonster,10000,timingMonsterContext));check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'alias shield break clears effect');}
    if(type==='revive'){await p.evaluate(()=>{timingMonster.hp=0;window.timingRestored=MonsterBattleSkillBridge.tryMonsterSkillRevive(timingMonster,timingMonsterContext);});await p.clock.runFor(100);check(await p.evaluate(()=>timingRestored===300&&PixelBattleVfx.snapshot.playing===1),'revive clears preparation and preserves burst');await settle(p);check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'revive burst finishes normally');}
    if(type==='charge'){await p.evaluate(()=>{MonsterBattleSkillBridge.recordChargeResponse(timingMonster,{completed:true,playerActionCounter:1,hit:false,damage:0});timingMonsterContext.playerActionCounter=1;MonsterBattleSkillBridge.performEnemyAction(timingMonster,timingMonsterContext);});await p.clock.runFor(100);check(await p.evaluate(()=>PixelBattleVfx.lastEffect.target==='player'),'released charge hits player');await settle(p);check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'charge release stops persistent preparation');}
   }
   await scene(p,'護法真君');const dual=await p.evaluate(()=>{const candidates=timingCatalog.effects.filter(e=>e.category==='monster'&&e.template==='defense');return candidates.filter(e=>e.ownerId===candidates.find(e=>candidates.filter(x=>x.ownerId===e.ownerId).length>1).ownerId);});
   await p.evaluate(rows=>{window.dualEnemy={name:rows[0].owner,catalogId:rows[0].ownerId,hp:1000,maxHp:1000,skillRuntime:MonsterSkillSystem.createRuntime({skillIds:rows.map(e=>e.id)})};for(const e of rows)MonsterBattleSkillBridge.applyMonsterSkillCommands({skillId:e.id,skillName:e.name,commands:[{type:'enemyShield',amount:10}]},{enemy:dualEnemy});},dual);await p.waitForFunction(()=>PixelBattleVfx.snapshot.playing===2);await p.evaluate(()=>MonsterBattleSkillBridge.absorbEnemySkillShield(dualEnemy,10000));check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'shared shield pool clears all originating skill keys');
   await scene(p,'護法真君');const debuffs=await p.evaluate(()=>{const a=timingCatalog.effects.filter(e=>e.category==='monster'&&e.template==='playerDebuff'),owner=a.find(e=>a.filter(x=>x.ownerId===e.ownerId).length>1).ownerId;return a.filter(e=>e.ownerId===owner).slice(0,2);});
   await p.evaluate(rows=>{window.expiryEnemy={name:rows[0].owner,catalogId:rows[0].ownerId,hp:1000,maxHp:1000,skillRuntime:MonsterSkillSystem.createRuntime({skillIds:rows.map(e=>e.id)})};window.expiryPlayer={hp:500,maxHp:1000};window.expiryContext={enemy:expiryEnemy,player:expiryPlayer};window.applyExpiry=e=>MonsterBattleSkillBridge.applyMonsterSkillCommands({skillId:e.id,skillName:e.name,commands:[{type:'playerDebuff',stat:'atk',amount:10}]},expiryContext);applyExpiry(rows[0]);MonsterBattleSkillBridge.completePlayerAction(expiryPlayer,expiryContext);applyExpiry(rows[1]);},debuffs);await p.waitForFunction(()=>PixelBattleVfx.snapshot.playing===2);await p.evaluate(()=>MonsterBattleSkillBridge.completePlayerAction(expiryPlayer,expiryContext));check(await p.evaluate(()=>expiryPlayer.monsterSkillDebuffs.length===1&&PixelBattleVfx.snapshot.playing===1),'one expired debuff clears only its own clip');await p.evaluate(()=>MonsterBattleSkillBridge.completePlayerAction(expiryPlayer,expiryContext));check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'last debuff clears remaining clip');
   await scene(p,'護法真君',[],'dog');await p.evaluate(()=>PixelBattleVfx.companion(getActiveCompanion(),'死亡抵抗 效果結束'));check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),'companion expiration text does not cast again');
  }
  await liveShield(p,mode);
  await p.evaluate(()=>{PixelBattleVfx.stop();});check(await p.evaluate(()=>!PixelBattleVfx.active&&PixelBattleVfx.snapshot.playing===0&&document.querySelectorAll('.pb-vfx-canvas').length===0),mode+' stop clears stage');await context.close();
 }));
 for(const owner of ['snake','horse']){
  const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpFailures.push(r.url());});await setup(p,owner,true);await p.locator('.atb-auto').click();await p.clock.runFor(4500);
  if(process.env.VFX_TIMING_COMPANIONS_ONLY){const trace=await p.evaluate(()=>({phase:PixelBattle.phase,atb:gameState.activeEncounter?.atbState,enemy:gameState.activeEncounter?.enemySnapshot,companion:getActiveCompanion(),events:timingEvents,logs:[...document.querySelectorAll('#pb-screen li')].map(n=>n.textContent)}));fs.writeFileSync(path.join(out,owner+'-trace.json'),JSON.stringify(trace,null,2));console.log(JSON.stringify({owner,phase:trace.phase,atb:trace.atb,events:trace.events,logs:trace.logs}));}
  check(await p.evaluate(id=>timingEvents.some(e=>e.kind==='companion'&&e.ownerId===id&&e.skillIndex===(id==='snake'?0:2)),owner),owner+' actual ATB action emits proc after opening');
  if(owner==='snake')check(await p.evaluate(()=>timingEvents.some(e=>e.kind==='companion'&&e.ownerId==='snake'&&e.skillIndex===2)),'snake poison amplification emits on actual crit');await context.close();
 }
 check(errors.length===0,'no JS runtime errors');check(httpFailures.length===0,'no HTTP failures');fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks:checks.length,coverage,baselineCompared:!!legacyBridge,errors,httpFailures,results:checks},null,2));console.log('PASS VFX timing browser '+checks.length+' '+JSON.stringify(coverage));
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'browser-failure.json'),JSON.stringify({checks,errors,httpFailures,coverage,error:String(e)},null,2));console.error(e);process.exitCode=1;});
