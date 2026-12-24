'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const pilot=process.argv.includes('--pilot');
const dir='tmp/party-full'+(pilot?'-pilot':'');
exports.prepare=async p=>{
 for(const file of ['pixel-battle','pixel-atb']){
  await p.route('**/js/'+file+'.js*',async route=>{
   const res=await route.fetch();
   let body=await res.text();
   // Only omit rendering. Preserve the production simulation, ATB, callbacks and receipt creation.
   for(const method of file==='pixel-atb'?['paint','display']:['renderResult']){
    const pattern=new RegExp('function '+method+'\\([^)]*\\)\\s*\\{');
    assert.ok(pattern.test(body));body=body.replace(pattern,'$&if(window.matrixBatch)return;');
   }
   if(file==='pixel-atb')body=body.replace("if(document.hidden||","if(!window.matrixBatch&&(document.hidden||").replace("document.querySelector('#pvp-info[open]')){","document.querySelector('#pvp-info[open]'))){");
   await route.fulfill({response:res,body});
  });
 }
};
function install(){
 const noop=()=>{};
 const epoch=Date.now()-performance.now();
 Date.now=()=>Math.floor(epoch+performance.now());
 window.matrixBatch=true;
 saveGame=updateUI=updateEnemyHP=updatePlayerHP=playSound=persistActiveEncounter=noop;
 persistGameSnapshot=()=>true;
 for(const key of ['refreshStatus','updateEnemy','updatePlayer','gauges','log'])PixelBattle[key]=noop;
 for(const key of Object.keys(PixelBattleVfx))if(typeof PixelBattleVfx[key]==='function')PixelBattleVfx[key]=noop;
 if(window.PixelClassVfx)PixelClassVfx.reveal=noop;
 if(window.PixelConditionVfx)PixelConditionVfx.impact=noop;
 const lunar=isLunarNewYearLogin(new Date());
 isLunarNewYearLogin=()=>lunar;
 const keys=new Map(),resolve=resolveMonsterCodexKey;
 resolveMonsterCodexKey=k=>{if(!keys.has(k))keys.set(k,resolve(k));return keys.get(k)};
 window.playCombatVfx=window.playMonsterCombatVfx=window.playElementalVfx=()=>Promise.resolve(false);
 let verify,quest;
 const update=updateQuestProgress;
 updateQuestProgress=function(type,amount,...rest){
  if(quest&&['collect_gold','gain_exp'].includes(type))quest[type]=(quest[type]||0)+amount;
  return update(type,amount,...rest);
 };
 const advance=buildBridge.advancePetCooldowns,mark=buildBridge.markPetSkillCast;
 buildBridge.advancePetCooldowns=function(pet){
  if(!this.isPetCooldownEnabled())return advance.call(this,pet);
  const before=this.getPetSkillCooldowns(pet).slice();
  const after=advance.call(this,pet);
  verify(before.every((cd,i)=>after[i]===Math.max(0,cd-1)),'pet tick');
  return after;
 };
 buildBridge.markPetSkillCast=function(i,skill){
  verify(!(this.getPetSkillCooldowns()[i]>0),'early pet');
  const after=mark.call(this,i,skill);
  if(this.isPetCooldownEnabled())verify(after[i]===(skill.cooldown??3),'pet reset');
  return after;
 };
 const finish=PixelBattle.finish;
 let end;
 PixelBattle.finish=(outcome,enemy,stats)=>{
  const p=gameState.player,hp=p.hp,gold=p.gold,exp=p.exp,kills=gameState.stats.kills;
  const accepted=finish(outcome,enemy,stats);
  end={outcome,accepted,count:(end?.count||0)+1,hp,gold:p.gold-gold,exp:p.exp-exp,kills:gameState.stats.kills-kills,enemy:enemy.hp};
  return accepted;
 };
 window.finishPartyFight=(cfg,p,e,trace,step,setRandom)=>{
  const issues=new Set(),check=(cond,msg)=>{if(!cond)issues.add(msg)};
  end=null;verify=check;quest={};
  const earned=gameState.stats.totalExpEarned||0;
  const options=cfg.encounter?{}:{rng:()=>Math.random(),initialAtbState:{player:99,enemy:40}};
  if(cfg.encounter?.probe)options.initialAtbState={player:0,enemy:99};
  const cancel=battle(e,null,null,options);
  let acts=0,attacks=0,casts=0,dots=0,shields=0,maxBurn=0,maxPoison=0,cd=0,first='',ult=0,petTicks=0;
  const active=cfg.skills.length===2?cfg.skills[0]:null;
  if(!cfg.encounter){
  if(cfg.ultimate)Object.assign(p.classCombat,{ultimateGauge:12,ultimateReady:true});
  p.monsterSkillDebuffs=[{stat:'def',name:'削弱',value:15,remainingActions:5}];
  p.lastDamageTaken=300;
  }
  try{
   if(!cfg.encounter)setRandom(.045);
   for(let i=0;!end&&i<600000;i++){
    step();
    if(end){acts++;break}
    const move=PixelATB.current?.move;
    if(!move?.resolved||move.seen)continue;
    move.seen=true;acts++;
    const action=move.command.skill?.id||move.command.kind;
    if(!first)first=action;
    if(action!=='enemy')attacks++;
    if(action==='ultimate')ult++;
    const next=p.sharedActiveCombat?.cooldowns?.[active]||0;
    if(action===active){casts++;check(cd<=1,'early cast')}
    check(next>=0&&Number.isInteger(next),'invalid CD');
    if(action==='enemy')check(next===cd,'enemy CD');
    if(action!=='enemy'&&action!==active&&cd>0)check(next<cd,'CD stalled');
    if(action!==active)check(next<=cd,'CD increased');
    cd=next;
    if(cfg.encounter)window.checkMonsterTurn(cfg,p,e,check);
    check(p.hp>0&&p.hp<=p.maxHp&&e.hp>0&&e.hp<=e.maxHp&&p.shield>=0,'range');
    check(Object.values(p.classShields||{}).reduce((a,b)=>a+b,0)<=p.shield,'shield pool');
    if(p.shield)shields++;
    if(p.petShieldTurns)petTicks++;
    check(!p.petShieldTurns||p.petShieldTurns<=2,'pet duration');
    check((e.debuffs||[]).every(d=>d.duration>0),'expired debuff');
    check(!(p.sharedSkillEffects?.enemyDefenseDown?.actions<=0),'expired break');
    for(const buff of Object.values(p.elementCombatBuffs||{}))check(!(buff.duration<=0),'expired element');
    for(const d of [...(e.burns||[]),...(e.poisons||[])])check(d.duration>0&&d.damage>=0,'expired dot');
    const burn=e.burns?.length||0,poison=e.poisons?.length||0;
    if(burn+poison)dots++;
    maxBurn=Math.max(maxBurn,burn);maxPoison=Math.max(maxPoison,poison);
    check((e.burns||[]).filter(d=>d.equipmentElement).length<=6&&(e.poisons||[]).filter(d=>d.equipmentElement).length<=6,'dot cap');
    for(const b of [...(p.zodiacBuffs||[]),...(p.companionBuffs||[])])check(b.remainingTurns>0,'expired buff');
    check((p.zodiacBuffs?.length||0)<=1&&(p.companionBuffs?.length||0)<=1,'duplicate buff');
    if(acts>30000)break;
   }
   if(!end)throw Error('timeout '+acts+' '+[e.hp,e.maxHp,p.hp,p.maxHp,attacks,casts,e.skillLoadout?.skillIds,JSON.stringify(e.skillRuntime?.uses)]+' '+trace.logs.slice(-10));
   const receipt=gameState.pixelBattle;
   const amount=k=>receipt.rewards.filter(r=>r.type===k).reduce((a,b)=>a+b.amount,0);
   const won=end.outcome==='victory';
   check(end.count===1&&end.accepted&&receipt.phase==='result'&&receipt.outcome===end.outcome,'receipt');
   check(won?end.enemy<=0&&end.hp>0:end.hp<=0,'outcome');
   if(cfg.encounter)window.checkEncounter(cfg,e,end,receipt,check);
   else{
   check((quest.collect_gold||0)===end.gold&&(quest.gain_exp||0)===end.exp,'quest');
   check((gameState.stats.totalExpEarned||0)-earned===end.exp,'stats');
   check(!buildBridge.getPetSkillCooldowns().length,'pet CD retained');
   check(end.kills===+won,'kills');
   check(end.gold===amount('gold')&&(!won||end.gold>0),'gold');
   check(end.exp===amount('exp')&&(!won||end.exp>0),'exp');
   }
   check(!p.sharedActiveCombat&&!p.sharedPassiveCombat&&!p.sharedSkillEffects&&!p.classCombat&&!p.elementCombatBuffs&&!p.petShieldTurns&&!p.zodiacBuffs?.length&&!p.companionBuffs?.length,'cleanup');
   check(!p.shield,'shield retained');
   check(!p.tempBuffs?.dodgeNext&&!p.equipmentAffixExtraAttackReady,'proc retained');
   if(!cfg.encounter)check(first===(active||(cfg.ultimate?'ultimate':'attack')),'first');
   check(!p.classShields&&!p.sharedSkillEffects&&!p.monsterSkillDebuffs?.length&&!Object.keys(p.monsterSkillDots||{}).length,'statuses retained');
   const result=[end.outcome,acts,attacks,casts,ult,dots,maxBurn,maxPoison,shields,petTicks,end.gold,end.exp,p.hp,[...issues].join('|')];
   if(cfg.encounter)result.push(window.encounterSummary(cfg,e,trace,issues));
   if(cfg.debug)result.push([end,receipt.rewards.map(x=>[x.type,x.amount]),p.shield,trace.logs.slice(-8)]);
   return result;
  }finally{if(!end)cancel()}
 };
 window.partyRows=rows=>rows.map(([sets,row,role,debug,encounter])=>{
  const [n,action,pass,id,index,comp,prefix,suffix,special,weapon,ring]=row;
  const skills=['attack','ultimate'].includes(action)?[pass]:[action,pass];
  const zodiac=sets?Object.values(ZODIAC_EQUIPMENT).filter(z=>z.zodiac===comp).filter((_,i)=>row[21]&(1<<i)).map(z=>z.id):true;
  try{return [sets,n,...stackFight({full:true,debug,encounter,role,comp,zodiac,skills,pet:[id,index],ultimate:action==='ultimate',carry:true,
   gear:{prefix,suffix,special,elements:{weapon,ring}},set:sets?row.slice(18,21):null})]}
  catch(err){return [sets,n,'error',String(err),err.stack?.slice(0,400)]}
 });
}
exports.run=async(createPlayer,errors)=>{
 fs.mkdirSync(dir,{recursive:true});
 const roles=require('../tmp/party-matrix/catalog.json').roles;
 if(process.argv.includes('--dungeons'))return require('./pixel-party-dungeons.cjs')(createPlayer,install,roles,errors);
 if(process.argv.includes('--chains')){
  const p=await createPlayer(roles[0]);
  await p.evaluate(install);
  await require('./pixel-party-chain.cjs')(p);
  assert.deepEqual(errors,[]);
  return;
 }
 // Re-run an earlier prefix after a fix, plus every failed row. Keep ordering stable.
 const replay=process.argv.find(s=>s.startsWith('--replay='));
 const limit=replay?Number(replay.split('=')[1]):0;
 if(replay)assert.ok(!pilot&&Number.isInteger(limit)&&limit>=0);
 async function work(role){
  let p;
  const rows=[false,true].flatMap(sets=>require('../tmp/party-'+(sets?'sets':'matrix')+'/'+role+'.json').map(row=>[sets,row,role,pilot]));
  const list=pilot?rows.filter((_,i)=>i%321===0):rows;
  const start=Date.now(),file=dir+'/'+role+'.jsonl';
  if(!replay&&(pilot||!fs.existsSync(file)||!process.argv.includes('--resume')))fs.writeFileSync(file,'');
  const done=fs.readFileSync(file,'utf8').split('\n').filter(Boolean);
  done.forEach((line,i)=>{const row=JSON.parse(line);assert.equal(row[0],list[i][0]);assert.equal(row[1],list[i][1][0])});
  if(replay)assert.equal(done.length,list.length);
  const indices=list.map((_,i)=>i).filter(i=>{
   if(!replay)return i>=done.length;
   const row=JSON.parse(done[i]);
   return i<limit||row[2]==='error'||row[15];
  });
  for(let i=0;i<indices.length;i+=10){
   // Recycle isolated pages between completed fights to bound browser memory.
   if(!p||i%1000===0){
    if(p)await p.close();
    p=await createPlayer(role);await p.evaluate(install);
   }
   const batch=indices.slice(i,i+10);
   const out=await p.evaluate(xs=>partyRows(xs),batch.map(index=>list[index]));
   assert.equal(out.length,batch.length);
   if(replay)out.forEach((r,j)=>{done[batch[j]]=JSON.stringify(r)});
   else fs.appendFileSync(file,out.map(r=>JSON.stringify(r)+'\n').join(''));
   if(i%500===0||pilot)console.log(role,i+out.length,Date.now()-start,out[0].slice(0,16));
   if(out.every(r=>r[2]==='error'))throw Error(out[0].join('/'));
  }
  if(replay)fs.writeFileSync(file,done.join('\n')+'\n');
  await p?.close();console.log('complete',role,indices.length);
 }
 const queue=pilot?[roles[0]]:roles.slice();
 await Promise.all(Array.from({length:Math.min(9,queue.length)},async()=>{while(queue.length)await work(queue.shift())}));
 assert.deepEqual(errors,[]);
 if(!pilot)require('./pixel-party-full-report.cjs');
};

