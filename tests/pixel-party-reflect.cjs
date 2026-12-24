'use strict';
// Run with --full-party --dungeons --reflect using the existing cross-test roster.
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir='tmp/party-cross/';
function observe(){
 const perform=MonsterBattleSkillBridge.performEnemyAction;
 MonsterBattleSkillBridge.performEnemyAction=function(enemy,ctx){
  const hit=ctx.applyPlayerHit;
  return perform.call(this,enemy,{...ctx,applyPlayerHit(raw,details){
   const before=enemy.hp,result=hit(raw,details);
   if(enemy.hp<before){
    const terminal=ctx.isTerminal();
    if(!terminal&&ctx.enemyHpRef.value!==enemy.hp)throw Error('counter HP overwritten');
    window.damageChecks.push([details.skillId,before,enemy.hp,ctx.enemyHpRef.value,terminal]);
   }
   return result;
  }});
 };
}
module.exports=async(createPlayer,install,setup,roles,errors)=>{
 const {roster,roles:order}=require('../tmp/party-cross/plan.json');
 assert.deepEqual(roles,order);
 const boss=roster.findIndex(t=>t[3]==='void-court-relic-emperor');
 assert.equal(boss,208);
 const stats={total:0,triggered:0,nonlethal:0,terminal:0,wins:0,losses:0,roles:{},original:null};
 await Promise.all(roles.map(async(role,index)=>{
  const cases=[],records=[];
  let pos=0;
  for(const sets of [false,true]){
   const rows=require('../tmp/party-'+(sets?'sets':'matrix')+'/'+role+'.json');
   for(const row of rows){
    const original=role==='鏈甲真君'&&!sets&&row[0]===686;
    const reflect=['reflection','thorns','golden_guard'].includes(row[7])||['ox','dog'].includes(row[5])||row[18]==='鐵壁守護'||row[1]==='xuan-jia-fan-zhen'||['鏈甲真君','雲霄真君'].includes(role);
    if(original||reflect)for(const i of original?roster.keys():[boss]){
     const seed=(0xa31719b9+Math.imul(index*4000000+pos*roster.length+i,0x9e3779b1))>>>0;
     cases.push([sets,row,role,false,{seed,target:roster[i]}]);
    }
    pos++;
   }
  }
  const page=await createPlayer(role);
  try{
   await page.evaluate(install);await page.evaluate(setup);await page.evaluate(observe);
   for(let i=0;i<cases.length;i+=40){
    const out=await page.evaluate(batch=>batch.map(input=>{
     window.damageChecks=[];
     const [r]=partyRows([input]);
     return [r,window.damageChecks];
    }),cases.slice(i,i+40));
    for(const [r,hits] of out){
     assert.ok(['victory','defeat'].includes(r[2]),r[3]);
     assert.equal(r[15],'');
     const [seed,target]=r[16];
     const entry={sets:r[0],id:r[1],role,seed,target,outcome:r[2],actions:r[3],hits};
     records.push(entry);
     if(seed===628850387)stats.original=entry;
     stats.total++;stats[r[2]==='victory'?'wins':'losses']++;
     if(hits.length)stats.triggered++;
     for(const h of hits)stats[h[4]?'terminal':'nonlethal']++;
    }
   }
   assert.equal(records.length,cases.length);
   stats.roles[role]={settled:records.length,triggered:records.filter(r=>r.hits.length).length};
   fs.writeFileSync(dir+'reflect-'+index+'.jsonl',records.map(r=>JSON.stringify(r)).join('\n')+'\n');
   console.log(role,stats.roles[role]);
  }finally{await page.close()}
 }));
 assert.deepEqual(errors,[]);
 assert.ok(stats.original.hits.some(h=>!h[4]&&h[2]===h[3]));
 assert.ok(stats.terminal>0);
 fs.writeFileSync(dir+'reflect.json',JSON.stringify(stats,null,2));
 console.log(stats);
};
