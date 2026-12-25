'use strict';
// Start python tools/serve.py on 8322. All combat runs in a disposable Chromium context.
const {chromium}=require('playwright'),fs=require('node:fs');
const rows=fs.readFileSync('docs/skill-vfx-audit.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>{const [,,key,owner,name,type]=line.split(',');return {key,owner,name,type}}).filter(r=>!['pet/assault_mech/0','pet/assault_mech/1','pet/fortress_golem/1','pet/genesis_core/1'].includes(r.key));
(async()=>{const browser=await chromium.launch();
try{const p=await browser.newPage();
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8322');
  await p.click('#po-film-skip');await p.click('#new-game-btn');
  await p.fill('#character-name','靈獸試煉');
  await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
  await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();
  await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.evaluate(()=>PixelBattleVfx.ready);

await require('./pixel-encounter-helpers.cjs').field(p);
await p.evaluate(()=>{
 const clone=o=>JSON.parse(JSON.stringify(o)),M=MonsterSkillSystem,S=SharedSkillSystem;
 initPetSystem();
 const initial=clone(gameState),classes=['護法真君','狂戰真君','影殺真君','道法真君','鐵壁真君','劍仙真君','鏈甲真君','靈智真君','雲霄真君'],ids=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'];
 let now=performance.now(),tick,trace={ph:[],hits:[],fx:[],s:[],logs:[]},bars,rand=.37,readyIndex;
 performance.now=()=>now;
 Math.random=()=>rand;
 // Drive the actual ATB interval to contact. Keep the production controller, events and settlement.
 const start=PixelATB.start,interval=setInterval,emit=PixelBattleVfx.emit,sound=playSound,ready=buildBridge.getReadyPetSkills.bind(buildBridge);
 // 這裡驗證每一招的效果，不驗證選招：有絕招就放，其次放準備好的技能。
 PixelATB.chooseTactic=({player,enemy,ultimate})=>{const s=ultimate?null:SharedSkillSystem.chooseActiveSkill(player.sharedActiveCombat,{level:player.level,player,enemy});return ultimate?{kind:'ultimate'}:s?{kind:'skill',id:s.id}:{kind:'attack'}};
 PixelATB.start=o=>{bars=o.bars;const c=start(o);c.clock.auto=true;return c};
 window.setInterval=(f,ms,...a)=>{if(ms===50&&String(f).includes('actingSide')){tick=f;return 0}return interval(f,ms,...a)};
 PixelBattleVfx.emit=e=>{trace.fx.push([e.kind,e.skillId,e.ownerId,e.skillIndex,e.phase]);return emit(e)};
 window.playSound=(k,...a)=>{trace.s.push(k);return sound(k,...a)};
 buildBridge.getReadyPetSkills=pet=>ready(pet).filter(s=>s===pet.skills[readyIndex]);
 const perf=MonsterBattleSkillBridge.performEnemyAction;
 MonsterBattleSkillBridge.performEnemyAction=(e,c)=>{const r=perf(e,c);trace.m.push([r.type,r.result?.skillId,r.result?.commands]);return r};
 const companionEnd=triggerCompanionSkill;
 triggerCompanionSkill=(event,...args)=>{const hp=gameState.player.hp;const result=companionEnd(event,...args);if(event==='battle_end')trace.endHeal=gameState.player.hp-hp;return result};
 const log=addLog;
 addLog=(t,m,...a)=>{trace.logs.push(String(m));return log(t,m,...a)};
 const trigger=tryTriggerPlayerSkill;
 tryTriggerPlayerSkill=(...args)=>{const r=trigger(...args);if(r.triggered)trace.effects=r.effects;return r};
 const mf=PixelBattleVfx.monster;
 PixelBattleVfx.monster=e=>{trace.fx.push(['monster',e.skillId,e.monsterId,null,e.phase]);return mf(e)};
 const upd=updateEnemyHP,ph=updatePlayerHP;
 updateEnemyHP=(v,m,s,...args)=>{trace.hits.push([s,v]);return upd(v,m,s,...args)};
 updatePlayerHP=(v,...args)=>{trace.ph.push(v);return ph(v,...args)};
 window.checkBattle=(row,control=false)=>{
  const {key,owner,name,type}=row,[group,a,b]=key.split('/'),normal=group==='normal',monster=type==='monster'||normal&&a==='monster',pet=type==='pet'||normal&&a==='pet',comp=type==='companion',cls=classes[ids.indexOf(group==='shared'?b:a==='class'?b:a)]||classes[0];
  trace={hits:[],ph:[],key,fx:[],s:[],m:[],logs:[],turns:[]};
  try{
   rand=.37;tick=null;cancelActiveBattle();gameState=clone(initial);
   const p=gameState.player,sk=type==='active'||type==='passive'?a:'',active=['fa-shu-zhuan-zhu','tian-ming-juan-gu','ling-li-hui-xiang'].includes(sk);
   const list=sk&&!control?[sk]:[];

   if(b==='sage_revelation'||b==='sage_deduction')list.push('kai-shan-zhan');if(active||b==='sage_revelation'||sk==='jing-xin-tiao-xi'||b==='sage_deduction')list.push('po-jun-jian-jue');
   // An empty selection is auto-filled during a fight. Use a cooldown passive on basic-attack controls.
   if(!list.length)list.push("ling-li-hui-xiang");
   // Exclude random creation bonuses that can cap regeneration before the monkey buff.
   Object.assign(p,{class:cls,spiritRoot:null,equipment:{},level:50,expToNext:100000,skills:list,sharedPassiveCarry:{pursuitReady:true}});
   p.equipment.weapon={id:'trial',type:'weapon',rarity:'common',name:'試劍',level:1,hp:100000,atk:1000,def:150};
   if(sk==='yi-shou-wei-gong')p.equipment.weapon.dmgRed=20;
   if(sk==='yuan-su-gong-ming')Object.assign(p.equipment.weapon,{element:'fire',elementValue:.02});
   if(pet){const id=normal?b:a,base=PETS[id];gameState.pets.collection=[{...base,stats:{...base.baseStats},baseId:id,instanceId:1,level:1,exp:0,expToNext:1000}];gameState.pets.equipped=1;readyIndex=normal?-1:+b}
   if(comp&&!control){gameState.companions.owned=[{id:a,level:1}];gameState.companions.active=a}
   recalculateStats();p.hp=Math.floor(p.maxHp*.2);
   const mon=normal&&monster?RegionMonsterCatalog.getById(b):null;
   const e={name:monster?owner:'試煉妖',baseName:monster?owner:'試煉妖',catalogId:mon?.id||M.getSkill(b)?.vfx?.monsterId||undefined,level:50,hp:300000,maxHp:1000000,atk:1200,def:100,speed:100,crit:0,dodge:0,critDmg:150,affixes:[],buffs:[],debuffs:[],gameDifficulty:'normal'};
   const template=M.getSkill(b)?.template;
   if(template==='revive')e.hp=20;
   const reward=comp&&['戰後治療','靈石加成','歷練加成'].includes(name);
   if(reward){e.hp=1;e.rewardMultipliers={gold:2,exp:2,drop:1}}
   trace.initialStats=[p.atk,p.def,p.speed];trace.template=template;
   const skillIds=type==='monster'?[b]:[];
   e.skillLoadout={monsterName:e.name,skillIds,revealedSkillIds:[],selectedAt:Date.now()};e.skillRuntime=M.createRuntime(e.skillLoadout);
   if(type==='monster'&&!M.getSkill(b))throw Error('missing monster');
   gameState.pixelBattle={version:1,phase:'combat',gameDifficulty:'normal',regionId:0,enemyName:e.name,origin:clone(gameState.pixelWorld),rewards:[],logs:[]};
   const lethal=!control&&(sk==='bu-qu-yi-zhi'||comp&&a==='dog'&&b==='1');
   if(lethal)p.hp=10;
   // The lethal hit must get through the cloud class's opening shield.
   if(lethal&&sk==='bu-qu-yi-zhi')e.atk=30000;
   const enemyFirst=monster||lethal||['qu-ji-bi-xiong','yi-shou-wei-gong'].includes(sk)||comp&&a==='dog'||['chain_guard','cloud_aegis'].includes(b);
   const cancel=battle(e,reward?null:()=>{},()=>{},{rng:()=>rand,initialAtbState:enemyFirst?{player:40,enemy:99}:{player:99,enemy:40}});
   document.querySelector('.pb-intro-skip')?.click();
   if(pet&&!normal)trace.pet={effect:PETS[a].skills[b].effect,atk:getEquippedPet().stats.atk};
   if(!tick)throw Error('timer');
   if(b==='sage_revelation'||b==='sage_deduction')Object.assign(p.sharedActiveCombat.cooldowns,{'kai-shan-zhan':6,'po-jun-jian-jue':b==='sage_revelation'?5:0});
   if(type==='ultimate')Object.assign(p.classCombat,{ultimateGauge:12,ultimateReady:true});
   if(sk==='jing-xin-tiao-xi')p.sharedActiveCombat.cooldowns['po-jun-jian-jue']=9;
   p.lastDamageTaken=130;p.debuffs=[];
   if(['qing-xin-jue','tao_unity','bulwark_immortal'].includes(sk||b))p.monsterSkillDebuffs=[{name:'寒氣',stat:'atk',value:10,remainingActions:4}];
   if(monster)p.buffs=[{name:'增益',type:'audit',duration:10,startTime:Date.now()}];
   if(sk==='qu-san-jue'||pet&&['星辰寂滅','混沌崩塌'].includes(name)){e.monsterSkillBaseAtk=e.atk;e.atk*=1.2;e.monsterSkillBuffs=[{type:'attack',percent:20,remainingActions:2}]}
   if(M.getSkill(b)?.template==='charge')e.monsterSkillShield=100000;
   if(M.getSkill(b)?.template==='cleanseEnemy')e.debuffs=[{type:'atk_down',duration:3,value:10}];
   const snap=()=>clone({last:p.lastDamageTaken,hp:p.hp,max:p.maxHp,enemy:e.hp,atk:p.atk,def:p.def,speed:p.speed,accuracy:p.accuracy,dodge:p.dodge,crit:p.crit,critDmg:p.critDmg,armorPen:p.armorPen,dmgRed:p.dmgRed,comboRate:p.comboRate,lifeSteal:p.lifeSteal,shield:p.shield,bars,ea:e.atk,ed:e.def,es:e.speed,esh:e.monsterSkillShield,buf:p.buffs.length,deb:p.debuffs.length,eb:e.monsterSkillBuffs?.length,gold:p.goldBonus,exp:p.expBonus,pen:p.ignoreDefense,regen:p.hpRegen,edeb:e.debuffs,burn:e.burns,poison:e.poisons,dot:p.monsterSkillDots,md:p.monsterSkillDebuffs,counter:e.monsterCounterStance,rev:e.monsterSkillRevive,cc:p.classCombat,cd:p.sharedActiveCombat?.cooldowns,rt:p.sharedPassiveCombat?.runtime,fx:p.sharedSkillEffects,cb:p.companionBuffs});
   trace.before=snap();
   rand=a==='monkey'&&b==='2'?.88:b==='chain_guard'?.1:sk==='yuan-su-gong-ming'||sk==='yin-xue'||pet||active||sk==='qu-ji-bi-xiong'||sk==='jing-lei-jue'||sk==='zhen-hun-yin'||a==='snake'||(lethal&&comp)||b==='assassin_step'?.001:.37;
   if(trace.pet){
    const {effect:e,atk}=trace.pet;
    const raw=e.type==='true_damage'?atk*e.multiplier:CombatBalance.calculateDamage(atk*(e.multiplier||0),100,(e.armorPen||0)*100,1);
    trace.expected=CombatTurnRuntime.scaleOutgoingDamage(Math.floor(raw*(e.critBonus?1.5:1)*PLAYER_PROGRESSION_BALANCE.petCombatScale),CLASSES[cls],p.level);
   }
   const n=type==='monster'&&['revive','dotPlayer','enemyShield','defense','counterStance','control','playerDebuff','enemyBuff'].includes(template)?2:type==='mechanic'?8:pet&&!normal?2:sk==='jing-xin-tiao-xi'||a==='monkey'?5:['yu-zhan-yu-yong','yi-shou-wei-gong'].includes(sk)?3:1;
   for(let i=0;i<500;i++){
    document.querySelectorAll('dialog[open] dialog[open]').forEach(d=>d.close());now+=240;tick();
    const move=PixelATB.current?.move;
    if(reward&&gameState.pixelBattle?.phase==='result'){trace.reward={gold:gameState.gold,exp:p.exp,hp:p.hp,stats:gameState.pixelBattle.rewards};trace.turns.push({action:'victory',...snap()});break}
    if(!move?.resolved||move.seen)continue;
    move.seen=true;
    trace.turns.push({action:move.command.skill?.id||move.command.kind,...snap()});
    if(trace.turns.length>=n&&!e.skillRuntime?.charging)break;
   }
    if(trace.turns.length<n)throw Error('no move '+JSON.stringify(bars));
   cancel();
  }catch(error){trace.error=error.stack}
  return trace;
 };
});
const all=[];
for(let i=0;i<rows.length;i+=25){
 const batch=rows.slice(i,i+25);

 const result=await p.evaluate(batch=>batch.map(r=>{const t=checkBattle(r);return {...r,...t,...(['passive','companion'].includes(r.type)?{base:checkBattle(r,true)}:{})}}),batch);
 all.push(...result);
 if(result[0].error)console.log(result[0].key,result[0].error.split('\n')[0])
 if(i%200===0)console.log(all.length,'battles checked');
}
function validate(r){
 const {type,key,name,turns,before:p,base,fx,m}=r,[group,a,b]=key.split('/'),[t,u]=turns,z=turns.at(-1),c=base?.turns[0],tags=fx.map(f=>f[1]);
 if(r.error||base?.error||!t||!fx.length||!r.s.length)return false;
 const hurt=t.enemy<p.enemy,hit=t.last>0&&t.last!==130&&Math.min(...r.ph)<p.hp;
 if(type==='normal')return a==='monster'?hit&&fx.some(f=>f[1]==='normal'&&f[2]===b):a==='pet'?r.hits.some(([k,h])=>k==='pet'&&h<p.enemy)&&fx.some(f=>f[2]===b):hurt&&t.action==='attack';
 if(type==='monster')return m[0]?.[1]===b&&tags.includes(b)&&m[0][2].every(cmd=>{
  switch(cmd.type){
   case 'damage':return hit;
   case 'enemyShield':return t.esh>0&&u.esh<t.esh;
   case 'dotPlayer':return t.dot?.[cmd.dotType]?.stacks>0&&u.last>0&&u.last!==130;
   case 'charge':return m[1]?.[0]==='skill'&&z.last!==130&&z.last>0;
   case 'playerDebuff':return t.md?.length&&(cmd.hardControl?u.enemy===t.enemy:t[cmd.stat]<p[cmd.stat]);
   case 'counterStance':return t.counter?.remainingHits&&u.last!==130&&!u.counter;
   case 'healEnemy':return t.enemy>p.enemy;
   case 'revive':return t.rev?.percent>0&&u.enemy===Math.floor(1000000*t.rev.percent/100);
   case 'dispelPlayer':return p.buf>0&&!t.buf;
   case 'enemyBuff':return t.ea>p.ea&&u.ea>p.ea;
   case 'gaugeModifier':return t.bars.player<p.bars.player;
  }
 });
 if(type==='active'){
  if(t.action!==a||!tags.includes(a)||!(t.cd[a]>0))return false;
  switch(a){
   case 'san-cai-lian-zhan':case 'jing-lei-jue':{
    const hits=r.effects.filter(e=>e.type==='damage');
    return hits.length===(a==='jing-lei-jue'?2:3)&&p.enemy-t.enemy>Math.max(...hits.map(h=>h.amount));
   }
   case 'kai-shan-zhan':return hurt&&t.fx.playerGaugePenalty;
   case 'xue-sha-zhan':return hurt&&t.hp>p.hp+p.max*.01;
   case 'lie-yan-jian-qi':return hurt&&t.burn?.length;
   case 'han-shuang-feng-mai':return hurt&&t.fx.enemyGaugePenalty;
   case 'qing-mu-chan-shen':return hurt&&t.ea<p.ea;
   case 'hou-tu-zhen-ji':return hurt&&t.shield>p.shield;
   case 'hui-chun-shu':return t.hp>p.hp+p.max*.1;
   case 'jin-gang-hu-ti':return t.shield>p.shield;
   case 'qing-xin-jue':return !t.md?.length&&t.hp>p.hp+p.max*.05;
   case 'xuan-jia-fan-zhen':return t.fx.reactiveGuard?.hits;
   case 'ji-feng-bu':return t.bars.player>0&&t.fx.dodgeBuff;
   case 'ning-shen-jue':return t.fx.precisionBuff;
   case 'po-jia-zhou':return t.ed<p.ed;
   case 'zhen-hun-yin':return hurt&&t.bars.enemy<p.bars.enemy;
   case 'qu-san-jue':return p.eb&&!t.eb&&t.ea<p.ea;
   case 'ni-ming-jue':return t.hp>p.hp+p.max*.1&&t.fx.damageReduction;
   default:return hurt;
  }
 }
 if(type==='ultimate')return t.action==='ultimate'&&tags.includes(b)&&!t.cc.ultimateReady&&({
 guardian_domain:t.shield>0&&t.cc.incomingReductions,berserker_cleave:hurt,assassin_execution:hurt,tao_unity:!t.md?.length&&t.atk>p.atk&&t.def>p.def&&t.speed>p.speed,bulwark_immortal:!t.md?.length&&t.hp>p.hp+p.max*.2&&t.cc.incomingReductions,sword_heaven:hurt,chain_array:t.cc.counterStance,sage_revelation:Object.values(t.cd).every(n=>n===0)&&t.cc.nextActiveSkillMultiplier>1,cloud_canopy:t.shield>p.shield}[b]);
 if(type==='mechanic')return ({
 guardian_aegis:z.shield>0,berserker_blood:tags.includes(b)&&hurt,assassin_step:t.bars.player===8,tao_balance:[p.atk,p.def,p.speed].every((n,i)=>n>r.initialStats[i]),bulwark_stillness:t.hp>p.hp+p.max*.02,sword_chain:z.cc.swordStacks===4,chain_guard:t.shield>0,sage_deduction:t.cd['kai-shan-zhan']<5,cloud_aegis:p.shield>0&&p.shield>t.shield}[b]);
 if(type==='passive'){
 const stat={'jian-xin-tong-ming':'atk','tie-gu':'def','qiang-jian-ti-po':'max','ling-qiao-shen-fa':'speed','dong-cha-xian-ji':'accuracy','zhi-ming-zhi-jue':'crit','hui-xin-zhi-li':'critDmg','lian-huan-gong-shi':'comboRate','chuan-jia-jin':'armorPen','hu-ti-gang-qi':'dmgRed','yin-xue':'lifeSteal'}[a];
 if(stat)return t[stat]>c[stat]&&(a!=='yin-xue'||t.hp>c.hp);
 switch(a){
 case 'sheng-sheng-bu-xi':return t.hp>c.hp;
 case 'xian-fa-zhi-ren':return p.bars.player>base.before.bars.player;
 case 'yu-zhan-yu-yong':case 'yi-shou-wei-gong':return tags.includes(a)&&z.enemy<base.turns.at(-1).enemy;
 case 'bu-qu-yi-zhi':return t.rt.lethalSurvivalUsed&&t.last===p.hp-1&&t.hp>0&&t.shield===Math.floor(p.max*.1);
 case 'ling-li-hui-xiang':case 'jing-xin-tiao-xi':return z.cd['po-jun-jian-jue']<base.turns.at(-1).cd['po-jun-jian-jue'];
 case 'qu-ji-bi-xiong':return t.rt.fortuneDodges>0&&t.bars.player>p.bars.player;
 case 'yuan-su-gong-ming':return t.rt.resonanceHits&&t.enemy<c.enemy;
 case 'jue-jing-fan-ji':case 'cheng-sheng-zhui-ji':case 'fa-shu-zhuan-zhu':case 'tian-ming-juan-gu':return tags.includes(a)&&t.enemy<c.enemy;
 }
 }

 if(type==='companion'){
  if(r.reward&&(t.enemy!==0||r.logs.some(x=>x.includes('附加 0 點傷害'))))return false;
  const stat={'暴擊提升':'crit','閃避提升':'dodge','防禦加成':'def','HP加成':'max','攻擊加成':'atk','暴傷加成':'critDmg','命中提升':'accuracy','減傷':'dmgRed'}[name];
  if(stat)return t[stat]>c[stat];
  const amount=(row,id)=>row.reward.stats.find(v=>v.type===id)?.amount;
  // This Lv50 trial doubles base rewards. Time-cycle and follower bonuses add before rounding.
  const bonusPaid=(id,raw,delta)=>{
   const bonus=base.before[id]||0;
   const payout=percent=>raw+Math.floor(raw*percent/100);
   return p[id]===bonus+delta&&amount(base,id)===payout(bonus)&&amount(r,id)===payout(bonus+delta);
  };
  switch(name){
   case 'HP回復':return t.hp>c.hp;
   case '戰後治療':return r.endHeal===Math.floor(p.max*.1);
   case '歷練加成':return bonusPaid('exp',390,10);
   case '靈石加成':return bonusPaid('gold',140,a==='dragon'?20:15);
   case '破甲':return a==='rooster'?t.pen===3&&t.enemy<c.enemy:t.ed===95;
   case '毒素傷害':case '毒素加倍':return t.poison?.[0]?.damage===40000&&p.enemy-t.enemy>=40000;
   case '首回必暴':return t.enemy<c.enemy&&r.logs.some(x=>x.includes('暴擊）'));
   case '隨機增益':return z.cb?.length&&z.regen>base.turns.at(-1).regen&&z.hp>base.turns.at(-1).hp;
   case '死亡抵抗':return t.hp>0&&r.logs.some(x=>x.includes('死亡抵抗觸發'));
   case '反傷':return hurt&&p.enemy-t.enemy===Math.floor(t.last*.05);
   case '全屬性加成':return t.max>c.max&&t.def>c.def&&t.atk>c.atk;
   case '真實傷害':return p.enemy-t.enemy>=30000;
  }
 }
 if(type==='pet'){
  if(!fx.some(f=>f[2]===a&&f[3]===+b))return false;
  const e=r.pet.effect,i=r.hits.findIndex(h=>h[0]==='pet'),d=i>0?r.hits[i-1][1]-r.hits[i][1]:0;
  if(e.type==='debuff'){
   const stat={atk:'ea',def:'ed',spd:'es'}[e.stat];
   return t[stat]===Math.floor(p[stat]*(1-e.value))&&(!e.stunChance||!m.length&&t.edeb.some(s=>s.type==='stun')&&!u.edeb.some(s=>s.type==='stun'));
  }
  if(!(d>0&&d===r.expected&&t.enemy===r.hits[i][1]))return false;
  if(e.drainHp&&!r.ph.some((v,j)=>j&&v-r.ph[j-1]===Math.floor(d*e.drainHp)))return false;
  if(e.clearBuffs&&!(p.eb&&!t.eb&&t.ea<p.ea))return false;
  if(e.defenseBreak&&t.ed!==p.ed*(1-e.defenseBreak))return false;
  if(e.burnChance&&!(t.burn?.length&&u.enemy<t.enemy))return false;
  if(e.critBonus&&!r.logs.some(x=>x.includes('暴擊！造成')))return false;
  return true;
 }
 return false;
}
const failed=all.filter(r=>!validate(r));
fs.mkdirSync('tmp',{recursive:true});
fs.writeFileSync('tmp/skill-combat-results.json',JSON.stringify(all));
if(all.length!==1105||new Set(all.map(r=>r.key)).size!==1105||failed.length||errors.length){
 console.error(errors.slice(0,5),failed.slice(0,30).map(r=>[r.key,r.error||r.base?.error||r.name]));
 throw Error('Combat audit: '+all.length+' rows, '+failed.length+' failed, '+errors.length+' page errors');
}
console.log('PASS 1105 combat entries, '+all.filter(r=>r.base).length+' controls');
}finally{await browser.close()}})()
