'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/skills');fs.mkdirSync(out,{recursive:true});
const t=create(),h=t.h,S=h.context.SharedSkillSystem,C=h.context.ClassUltimateSystem,M=h.context.MonsterSkillSystem;
vm.runInContext('globalThis.fullSkillAudit={tryTriggerPlayerSkill,tryCastClassUltimate,applyClassCombatEvent,resolveSharedPassive};',h.context);
const api=h.context.fullSkillAudit,results=[],errors=[];
const clone=value=>JSON.parse(JSON.stringify(value));
function finite(value,label,seen=new Set()){
 if(typeof value==='number')assert.ok(Number.isFinite(value),label+' must be finite');
 if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);
 for(const [key,entry]of Object.entries(value))finite(entry,label+'.'+key,seen);
}
function record(group,id,variant,fn){try{const evidence=fn();finite(evidence,id);results.push({group,id,variant,ok:true,evidence});}catch(error){errors.push({group,id,variant,error:error.stack});results.push({group,id,variant,ok:false,error:error.message});}}
function fresh(cls='護法真君',level=50,skills=[]){
 const state=t.state(cls,level,'normal',skills);state.autoPotion=false;state.autoPotionConfig.enabled=false;
 state.player.hp=Math.max(1,Math.floor(state.player.maxHp*.2));state.player.debuffs=[{type:'audit',duration:2}];state.player.lastDamageTaken=50;
 state.player.buffs=[{name:'audit-buff',type:'audit',duration:3}];state.player.classCombat=C.createRuntime(cls);
 state.player.sharedActiveCombat=S.createActiveCombatState(skills);state.player.sharedPassiveCombat=S.createPassiveCombatState(skills,level);state.player.sharedSkillEffects={};
 return state;
}
function enemy(){return {name:'技能隔離目標',hp:20000,maxHp:100000,atk:80,def:20,speed:100,buffs:[{name:'audit-enemy-buff',duration:3}],debuffs:[]};}
const active=S.catalog.filter(s=>s.type==='active'),passive=S.catalog.filter(s=>s.type==='passive');
for(const skill of active)for(const level of [1,16,76,150])record('shared-active',skill.id,'level-'+level,()=>{
 const state=fresh('護法真君',level,[skill.id]),e=enemy(),atbState={player:10,enemy:80};
 const before=clone({player:state.player,enemy:e,atbState});
 const result=api.tryTriggerPlayerSkill('onAttack',state.player.atk,{enemy:e,atbState,rng:()=>0,playerHp:state.player.hp});
 assert.equal(result.triggered,true);assert.ok(result.effects.length>0);assert.ok(state.player.sharedActiveCombat.cooldowns[skill.id]>0);
 if(result.effects.some(f=>f.type==='damage'))assert.ok(result.damage>0,'production damage applied');
 else assert.notEqual(JSON.stringify({player:state.player,enemy:e,atbState}),JSON.stringify(before),'non-damage effect changes live state');
 assert.ok(state.player.hp>=0&&state.player.hp<=state.player.maxHp);
 return {name:skill.name,level,rank:S.getRank(level),effects:clone(result.effects),damage:result.damage,playerHpBefore:before.player.hp,playerHpAfter:state.player.hp,shield:state.player.shield||0,cooldown:state.player.sharedActiveCombat.cooldowns[skill.id],runtime:clone(state.player.sharedSkillEffects),gauges:atbState};
});
// Conditional alternate branches use the real selector/resolver, not fabricated effects.
record('shared-active-branch','qu-san-jue','no-enemy-buff',()=>{const state=fresh('護法真君',50,['qu-san-jue']),e=enemy();e.buffs=[];const r=api.tryTriggerPlayerSkill('onAttack',state.player.atk,{enemy:e,atbState:{player:0,enemy:0},rng:()=>0});assert.ok(r.triggered&&r.damage>0);return r;});
for(const id of ['hui-chun-shu','ni-ming-jue','qing-xin-jue','jie-shi-fan-ji'])record('shared-active-branch',id,'ineligible',()=>{const state=fresh('護法真君',50,[id]);state.player.hp=state.player.maxHp;state.player.debuffs=[];state.player.lastDamageTaken=0;const r=api.tryTriggerPlayerSkill('onAttack',state.player.atk,{enemy:enemy(),atbState:{player:0,enemy:0},rng:()=>0});assert.equal(r.triggered,false);assert.equal(state.player.sharedActiveCombat.cooldowns[id],0);return r;});
const statKeys={
 'jian-xin-tong-ming':'atk','tie-gu':'def','qiang-jian-ti-po':'maxHp','ling-qiao-shen-fa':'speed','dong-cha-xian-ji':'accuracy','zhi-ming-zhi-jue':'crit','hui-xin-zhi-li':'critDmg','lian-huan-gong-shi':'comboRate','chuan-jia-jin':'armorPen','hu-ti-gang-qi':'dmgRed','yin-xue':'lifeSteal'
};
for(const skill of passive)for(const level of [1,150])record('shared-passive',skill.id,'level-'+level,()=>{
 if(statKeys[skill.id]){
  const key=statKeys[skill.id],baseline=fresh('護法真君',level,[]).player[key],state=fresh('護法真君',level,[skill.id]);
  assert.ok(state.player[key]>=baseline,'production passive must not lower '+key);
  const normalized={atk:1000,def:1000,maxHp:1000,hp:1000,speed:100,accuracy:0,crit:0,critDmg:100,comboRate:0,armorPen:0,dmgRed:0,lifeSteal:0},applied=S.applyPassiveBonusesToStats(normalized,[skill.id],level);
  assert.ok(applied[key]>normalized[key],'formal passive stat resolver produces positive effect');
  return {kind:'production-stat-calculation',stat:key,before:baseline,after:state.player[key],delta:state.player[key]-baseline,roundingNote:state.player[key]===baseline?'small-stat integer rounding':'',resolverBefore:normalized[key],resolverAfter:applied[key]};
 }
 const state=fresh('護法真君',level,[skill.id]),combat=state.player.sharedPassiveCombat,triggers=[],events=[];
 const activeState=S.createActiveCombatState(['po-jun-jian-jue']);activeState.cooldowns['po-jun-jian-jue']=5;
 const context={player:state.player,damage:state.player.maxHp+10,damageReduced:true,allowDodge:false,activeState,skillId:'po-jun-jian-jue',onTrigger:id=>triggers.push(id)};
 const sequence=['battleStart','normalAttack','normalAttack','incomingHit','beforeAttack','kill','beforeAttack','beforeActiveSkill','activeSkill','afterAction','dodgeCheck','dodge','elementalDamage'];
 for(const event of sequence){const r=S.resolvePassiveEvent(combat,event,context,()=>0);events.push({event,result:clone(r)});}
 assert.ok(triggers.includes(skill.id),'event callback confirms actual passive trigger');
 if(skill.id==='bu-qu-yi-zhi')assert.ok(events.find(e=>e.event==='incomingHit').result.damage<state.player.hp,'lethal hit reduced');
 if(skill.id==='ling-li-hui-xiang'||skill.id==='jing-xin-tiao-xi')assert.ok(activeState.cooldowns['po-jun-jian-jue']<5,'cooldown effect consumed');
 return {kind:'production-event-resolver',triggers,events:events.filter(e=>Object.values(e.result).some(v=>typeof v==='number'&&v!==0&&v!==1)),cooldowns:clone(activeState.cooldowns),runtime:clone(combat.runtime)};
});
for(const [cls,definition]of Object.entries(C.catalog))record('class-mechanic',definition.mechanic.id,cls,()=>{
 const state=fresh(cls,50,['po-jun-jian-jue','kai-shan-zhan']);state.player.sharedActiveCombat.cooldowns={'po-jun-jian-jue':3,'kai-shan-zhan':5};
 const context={atbState:{player:0,enemy:0},playerHpRef:{value:state.player.hp},rng:()=>0,damage:100,completed:true,hit:true,skillId:'po-jun-jian-jue',cooldowns:Object.entries(state.player.sharedActiveCombat.cooldowns).map(([skillId,remaining])=>({skillId,remaining}))};
 const events=[];for(const event of ['battleStart','afterAttack','beforeDamage','crit','recalculate','incomingHit','afterIncomingHit','activeSkillCast',...Array(12).fill('afterAction')]){const r=api.applyClassCombatEvent(event,context);if(Object.keys(r).length)events.push({event,result:clone(r)});}
 const expected={guardian_aegis:e=>e.result.shield>0,berserker_blood:e=>e.result.damageMultiplier>1,assassin_step:e=>e.result.gaugeGain>0,tao_balance:e=>e.result.atkMultiplier>1,bulwark_stillness:e=>e.result.heal>0,sword_chain:e=>e.result.swordStacks>0,chain_guard:e=>e.result.shield>0,sage_deduction:e=>e.result.reduceSkillCooldown?.targetSkillId,cloud_aegis:e=>e.result.shield>0};
 assert.ok(events.some(expected[definition.mechanic.id]),'mechanic effect must occur');
 return {class:cls,name:definition.mechanic.name,events,shield:state.player.shield||0,hp:state.player.hp,gauges:context.atbState,cooldowns:clone(state.player.sharedActiveCombat.cooldowns)};
});
for(const [cls,definition]of Object.entries(C.catalog))for(const branch of cls==='靈智真君'?['no-active','two-cooling']:['default'])record('class-ultimate',definition.ultimate.id,branch,()=>{
 const ids=branch==='two-cooling'?['po-jun-jian-jue','kai-shan-zhan']:[],state=fresh(cls,50,ids),p=state.player;
 if(ids.length)for(const id of ids)p.sharedActiveCombat.cooldowns[id]=5;
 for(let action=0;action<12;action++)C.finishAction(p.classCombat,{completed:true});
 const context={rng:()=>0,playerHpRef:{value:p.hp}},r=api.tryCastClassUltimate(enemy(),{player:0,enemy:0},context);
 assert.equal(r.triggered,true);assert.ok(r.commands.length>0);assert.equal(p.classCombat.ultimateGauge,0);
 if(r.commands.some(c=>c.type==='damage'))assert.ok(r.damage>0);if(r.commands.some(c=>c.type==='shield'))assert.ok(p.shield>0);
 if(branch==='two-cooling')assert.ok(Object.values(p.sharedActiveCombat.cooldowns).every(v=>v===0));
 return {class:cls,name:definition.ultimate.name,result:clone(r),hp:p.hp,shield:p.shield||0,runtime:clone(p.classCombat)};
});
record('integration-regression','sage_deduction','exclude-just-cast-skill',()=>{
 const state=fresh('靈智真君',50,['po-jun-jian-jue','kai-shan-zhan']);state.player.sharedActiveCombat.cooldowns['po-jun-jian-jue']=2;
 const context={enemy:enemy(),atbState:{player:0,enemy:0},rng:()=>0};
 const cast=api.tryTriggerPlayerSkill('onAttack',state.player.atk,context);
 assert.equal(cast.skillName,S.getScaledSkill('kai-shan-zhan',50).name,'fixture selects the uncooling skill');
 const cooldowns=Object.entries(state.player.sharedActiveCombat.cooldowns).map(([skillId,remaining])=>({skillId,remaining}));
 const effect=api.applyClassCombatEvent('activeSkillCast',{skillId:cast.skillId,cooldowns,atbState:context.atbState,rng:()=>0});
 const evidence={returnedSkillId:cast.skillId||null,castName:cast.skillName,cooldownsBefore:cooldowns,cooldownsAfter:clone(state.player.sharedActiveCombat.cooldowns),effect:clone(effect)};
 fs.writeFileSync(path.join(out,'sage-exclusion-probe.json'),JSON.stringify(evidence,null,2));
 assert.equal(effect.reduceSkillCooldown?.targetSkillId,'po-jun-jian-jue','sage must reduce another skill, not the one just cast');
 return evidence;
});
const definitions=[...Object.values(M.catalogs.region).flat(),...M.catalogs.dungeon,...M.catalogs.fiveElement,...h.context.RegionMonsterCatalog.monsters.map(m=>M.getByMonsterId(m.id)).filter(Boolean)];
const skillIds=[...new Set(definitions.flatMap(d=>[d.fixedSkillId,...d.skillPool]).filter(Boolean))].sort();
assert.equal(M.validateCatalogs().valid,true);
const bridge=h.context.MonsterBattleSkillBridge;
for(const id of skillIds)record('monster-skill',id,'production-selector-resolver-executor',()=>{
 const skill=M.getSkill(id),state=fresh('護法真君',50,[]),p=state.player,e=enemy();p.shopHpBonus=100000;h.api.recalculateStats();p.hp=Math.floor(p.maxHp*.6);p.shield=0;
 const definition=definitions.find(d=>d.fixedSkillId===id||d.skillPool.includes(id));e.name=definition.name;e.catalogId=definition.monsterId;e.skillRuntime=M.createRuntime({monsterName:definition.name,skillIds:[id]});
 const playerHpRef={value:p.hp},enemyHpRef={value:e.hp},atbState={player:80,enemy:0},logs=[];
 const context={player:p,playerHpRef,enemyHpRef,atbState,rng:()=>0,round:1,playerActionCounter:0,addLog:(type,message)=>logs.push({type,message}),recalculateStats:h.api.recalculateStats};
 const before={hp:p.hp,enemyHp:e.hp,buffs:p.buffs.length,playerAtk:p.atk,enemyAtk:e.atk};
 let action=bridge.performEnemyAction(e,context),followup=null;
 assert.ok(['skill','charge'].includes(action.type),'formal selector must choose '+id);assert.equal(action.result.skillId,id);assert.ok(action.result.commands.length>0);assert.ok(e.skillRuntime.revealedSkillIds.includes(id));
 const normalized={attack:'damage',healing:'healEnemy',defense:'enemyShield',control:'playerDebuff'}[skill.template]||skill.template;
 if(normalized==='charge'){
  assert.equal(action.type,'charge');const waiting=bridge.performEnemyAction(e,context);assert.equal(waiting.type,'chargeWaiting');
  bridge.recordChargeResponse(e,{playerActionCounter:1,completed:true,hit:false,damage:0});context.playerActionCounter=1;
  followup=bridge.performEnemyAction(e,context);assert.equal(followup.charged,true);assert.ok(p.hp<before.hp,'charge completed damage consumed');
 }else if(normalized==='damage')assert.ok(p.hp<before.hp,'damage applied');
 else if(normalized==='healEnemy')assert.ok(e.hp>before.enemyHp,'enemy healed');
 else if(normalized==='enemyShield')assert.ok(e.monsterSkillShield>0,'enemy shield armed');
 else if(normalized==='playerDebuff')assert.ok(p.monsterSkillDebuffs?.length>0,'debuff applied');
 else if(normalized==='enemyBuff')assert.ok(e.monsterSkillBuffs?.length>0,'enemy buff applied');
 else if(normalized==='gaugeModifier')assert.ok(atbState.player!==80,'gauge modified');
 else if(normalized==='dispelPlayer')assert.ok(p.buffs.length<before.buffs,'buff removed');
 else if(normalized==='dotPlayer'){followup=bridge.beginPlayerAction(p,{...context,enemy:e});assert.ok(followup.damage>0,'DOT actually ticked');}
 else if(normalized==='counterStance'){followup=bridge.resolveEnemyCounterStance(e,p,context);assert.ok(followup.damage>0,'counter actually hit');}
 else if(normalized==='revive'){e.hp=0;enemyHpRef.value=0;followup=bridge.tryMonsterSkillRevive(e,{enemyHpRef});assert.ok(followup>0,'revive actually restored HP');assert.equal(bridge.tryMonsterSkillRevive(e,{enemyHpRef}),0,'cannot revive twice');}
 else assert.fail('Missing actual-consumption check for template '+normalized);
 assert.ok(p.hp>=0&&p.hp<=p.maxHp);finite(e,'enemy');finite(p,'player');
 return {name:skill.name,template:skill.template,monsterId:definition.monsterId,commands:clone(action.result.commands),before,after:{hp:p.hp,enemyHp:e.hp,shield:e.monsterSkillShield||0,buffs:p.buffs.length,gauge:atbState.player,debuffs:clone(p.monsterSkillDebuffs||[])},followup:followup?clone(followup):null,uses:clone(e.skillRuntime.uses),logs};
});
// Actual production ATB scheduling for all nine classes. Long-lived fixtures isolate triggers from balance.
for(const cls of Object.keys(C.catalog))record('scheduler',cls,'90-seconds',()=>{
 const state=fresh(cls,50,['po-jun-jian-jue','kai-shan-zhan','sheng-sheng-bu-xi']);state.player.shopHpBonus=1000000;h.api.recalculateStats();state.player.hp=state.player.maxHp;
 const e=enemy();e.hp=e.maxHp=10000000;e.atk=1;e.def=1;e.skillRuntime=M.createRuntime({monsterName:e.name,skillIds:['spirit-slime-spit']});e.skillLoadout={monsterName:e.name,skillIds:['spirit-slime-spit'],revealedSkillIds:[]};
 const calls={active:0,ultimate:0,monster:0},originalShared=h.context.SharedSkillSystem,originalClass=h.context.ClassUltimateSystem,originalMonster=h.context.MonsterSkillSystem;
 h.context.SharedSkillSystem={...S,resolveActiveSkill(...args){const r=S.resolveActiveSkill(...args);if(r?.effects?.length)calls.active++;return r;}};
 h.context.ClassUltimateSystem={...C,resolveUltimate(...args){const r=C.resolveUltimate(...args);if(r.length)calls.ultimate++;return r;}};
 h.context.MonsterSkillSystem={...M,resolveSkill(...args){const r=M.resolveSkill(...args);if(r.commands.length)calls.monster++;return r;}};
 let tick=null,now=0;const originalInterval=h.context.setInterval,originalNow=h.context.performance.now;
 h.context.setInterval=(callback,...args)=>{tick=callback;return originalInterval(callback,...args);};h.context.performance.now=()=>now;
 let cancel;try{cancel=h.api.battle(e,()=>{},()=>{},{rng:rng(37)});assert.equal(typeof tick,'function');for(let i=0;i<1800;i++){now+=50;tick();}assert.ok(calls.active>0&&calls.monster>0,'ATB must execute player and enemy resolver');assert.ok(calls.ultimate>0,'ATB must execute class ultimate');finite(state.player,'scheduler player');return {calls,seconds:90,hp:state.player.hp,enemyHp:e.hp};}
 finally{if(typeof cancel==='function')cancel();h.context.setInterval=originalInterval;h.context.performance.now=originalNow;h.context.SharedSkillSystem=originalShared;h.context.ClassUltimateSystem=originalClass;h.context.MonsterSkillSystem=originalMonster;}
});
const groups=Object.fromEntries([...new Set(results.map(r=>r.group))].map(group=>{const rows=results.filter(r=>r.group===group);return [group,{scenarios:rows.length,passed:rows.filter(r=>r.ok).length,ids:new Set(rows.filter(r=>r.ok).map(r=>r.id)).size}];}));
const report={generatedAt:new Date().toISOString(),method:'Real production resolver/selector/effect-executor in isolated production VM; actual ATB scheduler integration for nine classes. Deterministic condition and RNG fixtures. Not natural-balance or browser rendering acceptance.',denominators:{sharedActive:active.length,sharedPassive:passive.length,classMechanics:Object.keys(C.catalog).length,classUltimates:Object.keys(C.catalog).length,monsterSkillIds:skillIds.length},groups,results,errors};
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({denominators:report.denominators,groups,failures:errors.map(e=>({group:e.group,id:e.id,error:e.error.split('\n')[0]}))},null,2));
assert.equal(errors.length,0,'full skill simulation failures; inspect tmp/full-simulation/skills/results.json');
if(process.argv.includes('--browser'))(async()=>{
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{fresh}=require('./test-pixel-story.cjs'),{field,walk}=require('./pixel-encounter-helpers.cjs');
 const browser=await chromium.launch(),browserResults=[],pageErrors=[];
 try{for(const [mode,width,height,cls]of [['desktop',1440,900,'護法真君'],['portrait',390,844,'靈智真君'],['landscape',844,390,'雲霄真君']]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),page=await context.newPage();page.on('pageerror',e=>pageErrors.push(e.message));
  await fresh(page,cls);await page.evaluate(()=>{gameState.player.skills=['po-jun-jian-jue','tie-gu','qiang-jian-ti-po'];gameState.player.skill=gameState.player.skills[0];gameState.autoPotion=false;gameState.player.shopHpBonus=10000;recalculateStats();gameState.player.hp=gameState.player.maxHp;gameState.player.ap=100;window.fullSkillObserved=[];const source=window.SharedSkillSystem;window.SharedSkillSystem={...source,resolveActiveSkill(...args){const result=source.resolveActiveSkill(...args);if(result?.effects?.length)window.fullSkillObserved.push(result.skillId);return result;}};});
  await field(page);await walk(page,{touch:mode!=='desktop'});
  for(let i=0;i<160;i++){if(await page.evaluate(()=>fullSkillObserved.length>0))break;await page.clock.runFor(400);}
  const observed=await page.evaluate(()=>({triggered:fullSkillObserved,log:document.getElementById('pb-combat-log')?.textContent||'',phase:PixelBattle.phase}));
  assert.ok(observed.triggered.includes('po-jun-jian-jue'),'browser scheduler must fire active skill');assert.match(observed.log,/破軍劍訣/,'native battle journal shows skill');
  await page.screenshot({path:path.join(out,mode+'-skill-integration.png')});browserResults.push({mode,class:cls,ok:true,...observed});await context.close();
 }}finally{await browser.close();fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify({method:'Fresh isolated Chromium contexts; actual movement starts encounters; one active-skill UI integration sample per viewport. Not all skill visuals.',results:browserResults,pageErrors},null,2));}
 assert.equal(pageErrors.length,0);console.log('PASS skill browser integration: '+browserResults.length+' viewport samples');
})().catch(error=>{console.error(error);process.exitCode=1;});
