'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async page=>{
 const report=await page.evaluate(rows=>{
  const late=[];
  const defend=applyPlayerDefenseSpecialEffects;
  applyPlayerDefenseSpecialEffects=function(...args){
   if(gameState.pixelBattle.phase==='result')late.push([args[2],new Error().stack]);
   return defend(...args);
  };
  for(const row of rows){
   const regression=partyRows([[false,row,'鏈甲真君',true]])[0];
   if(late.length||regression[2]!=='victory'||regression[15])throw Error(JSON.stringify([regression,late]));
  }
  const simulate=window.finishPartyFight;
  // Trigger once and then withhold new procs so expiration is observable.
  const runtime=window.CombatTurnRuntime;
  const ticks={burns:0,poisons:0,shields:0};
  const verify=(ok,msg)=>{if(!ok)throw Error(msg)};
  window.finishPartyFight=(cfg,p,e,trace,step,setRandom)=>{
   window.CombatTurnRuntime={...runtime,runTurn(options){
    const {statusEffects,turnEnd}=options.hooks;
    options.hooks.statusEffects=ctx=>{
     const effects=['burns','poisons'].flatMap(key=>(e[key]||[]).map(dot=>({key,dot,left:dot.duration})));
     const hp=e.hp,damage=effects.reduce((sum,x)=>sum+x.dot.damage,0);
     const result=statusEffects(ctx);
     if(e.hp>0&&effects.length){
      verify(hp-e.hp===damage,'dot damage '+JSON.stringify([hp,e.hp,damage,effects]));
      for(const {key,dot,left} of effects){
       verify(dot.duration===left-1&&e[key].includes(dot)===(left>1),'dot expiry');
       if(left===1)ticks[key]++;
      }
     }
     return result;
    };
    options.hooks.turnEnd=ctx=>{
     const before=p.petShieldTurns;
     const result=turnEnd(ctx);
     if(before&&options.actor==='enemy'){
      verify((p.petShieldTurns||0)===before-1,'pet shield duration');
      if(before===1){
       verify(!p.classShields?.shield_generator,'pet shield expiry');
       ticks.shields++;
      }
     }
     setRandom(.87);
     return result;
    };
    return runtime.runTurn(options);
   }};
   try{return simulate(cfg,p,e,trace,step,setRandom)}
   finally{window.CombatTurnRuntime=runtime}
  };
  for(const element of ['fire','poison']){
   const row=stackFight({full:true,skills:['po-jun-jian-jue','cheng-sheng-zhui-ji'],
    pet:['fortress_golem',1],gear:{elements:{weapon:element,ring:element}},atk:100,hp:.9});
   verify(!row[13],'duration trial '+row[13]);
  }
  verify(ticks.burns&&ticks.poisons&&ticks.shields===2,JSON.stringify(ticks));
  const advance=buildBridge.advancePetCooldowns,mark=buildBridge.markPetSkillCast;
  let record;
  const update=updateQuestProgress;
  updateQuestProgress=function(type,amount,...args){
   if(record&&['collect_gold','gain_exp'].includes(type))record[type]=(record[type]||0)+amount;
   return update(type,amount,...args);
  };
  buildBridge.advancePetCooldowns=function(pet){
   const before=this.getPetSkillCooldowns(pet).slice();
   const after=advance.call(this,pet);
   if(this.isPetCooldownEnabled()){
    if(!record.petSteps&&before.some(Boolean))record.errors.push('pet carry');
    record.petSteps++;
   }
   return after;
  };
  buildBridge.markPetSkillCast=function(i,skill){
   const after=mark.call(this,i,skill);
   if(this.isPetCooldownEnabled()){
    record.petCasts++;
   }
   return after;
  };
  window.finishPartyFight=(cfg,p,enemy,trace,step,setRandom)=>{
   const initial=structuredClone(gameState.pixelBattle);
   const series=[];
   for(const lethal of [...Array(10).fill(false),true,false]){
    gameState.pixelBattle=structuredClone(initial);
    const e=structuredClone(enemy);
    if(lethal)e.atk=5000000;
    record={lethal,errors:[],petSteps:0,petCasts:0,pursuit:p.sharedPassiveCarry.pursuitReady,bonus:p.nextEquipmentAttackBonus||0};
    let first=true,previous=0;
    const earned=gameState.stats.totalExpEarned||0;
    const result=simulate(cfg,p,e,trace,()=>{
     step();
     const m=PixelATB.current?.move;
     if(!m?.resolved||m.seen||!p.sharedActiveCombat)return;
     const cd=p.sharedActiveCombat.cooldowns['po-jun-jian-jue']||0;
     if(first){
      record.consumed=[p.sharedPassiveCombat?.carry?.pursuitReady,p.nextEquipmentAttackBonus||0];
      first=false;
     }
     const expected=m.command.kind==='enemy'?previous:m.command.skill?.id==='po-jun-jian-jue'?(cfg.skills.includes('ling-li-hui-xiang')&&cfg.roll<.08&&!lethal?2:3):Math.max(0,previous-1);
     if(cd!==expected)record.errors.push([previous,m.command.kind,cd,expected]);
     previous=cd;
    },()=>setRandom(lethal ? .32 : cfg.roll));
    record.result=result;
    record.expBonus=p.expBonus||0;
    record.streak=gameState.winStreak;
    record.earned=gameState.stats.totalExpEarned-earned;
    record.after=[p.sharedPassiveCarry.pursuitReady,p.nextEquipmentAttackBonus||0,p.hp,p.maxHp];
    if(buildBridge.getPetSkillCooldowns().length)record.errors.push('pet CD survived settlement');
    series.push(record);
   }
   return series;
  };
  const fights=[.045,.32].flatMap(roll=>[true,false].flatMap(beast=>stackFight({
   full:true,roll,skills:['po-jun-jian-jue',beast?'ling-li-hui-xiang':'cheng-sheng-zhui-ji'],
   comp:'rat',zodiac:beast,pet:['drake_hatchling',0],gear:{prefix:'doomsday',special:'greedy',elements:{weapon:'fire',ring:'poison'}},
   hp:.9,enemyHp:190000,atk:400
  })));
  return {ticks,fights,regressions:rows.length};
 },[203,1353].map(i=>require('../tmp/party-matrix/鏈甲真君.json')[i]));
 fs.writeFileSync('tmp/party-chain.json',JSON.stringify(report,null,2));
 for(const [index,r] of report.fights.entries()){
  const n=index%12,streak=n===10?0:n===11?1:n+1;
  const beast=index%24<12;
  assert.equal(r.collect_gold||0,r.result[10]);
  assert.equal(r.gain_exp||0,r.result[11]);
  assert.equal(r.streak,streak);
  // Include the current time-cycle bonus before checking the streak multiplier.
  const base=195+Math.floor(195*r.expBonus/100);
  assert.equal(r.result[11],r.lethal?0:base+Math.floor(base*(streak>=10 ? .5 : streak>=5 ? .3 : streak>=3 ? .1 : 0)));
  assert.equal(r.pursuit,!beast&&n>0&&n<=10);
  assert.equal(r.bonus,n>0&&n<=10?1.5:0);
  assert.deepEqual(r.consumed,[false,0]);
  assert.equal(r.after[0],!beast&&!r.lethal);
  assert.equal(r.after[1],r.lethal?0:1.5);
  if(r.lethal)assert.equal(r.after[2],Math.floor(r.after[3]/10));
  if(beast){
   assert.ok(r.petSteps>0);
   assert.equal(r.petCasts,Math.ceil(r.petSteps/(index<24?2:3)));
  }
  assert.equal(r.earned,r.result[11]);
  assert.deepEqual(r.errors,[]);
  assert.equal(r.result[13],'');
  assert.equal(r.result[0],r.lethal?'defeat':'victory');
 }
 console.log('Passed',report.fights.length,'chain fights',report.regressions,'regressions',report.ticks);
};
