'use strict';
// 怪物詞綴「說明寫的效果有沒有真的套到敵人身上」。顯示由 test-pixel-battle-affixes-browser 負責。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await fresh(p,'影殺真君');
 const r=await p.evaluate(()=>{
  const out={};
  // 疊層詞綴：疊滿後要維持滿層加成，不能掉回原傷害。
  for(const [name,list,id] of [['astral',INFIX_AFFIXES,'astral'],['stride',REGIONAL_MONSTER_AFFIXES,'stellar_stride']]){
   const e={name:'測試',hp:1000,maxHp:1000,atk:1000,def:1000};applyMonsterAffixes(e,[list.find(a=>a.id===id)],1);
   out[name]={max:e.affixEffects.maxStacks,step:e.affixEffects.stackingAtk,hits:[]};
   for(let i=0;i<10;i++){const hit=applyMonsterAffixOnAttack(e,1000,gameState.player);out[name].hits.push(typeof hit==='object'?hit.damage:hit);}
  }
  // 五行層：每個詞綴各抽一次，看數值與戰鬥用的效果欄位。
  const ids=Object.keys(affixEffects),random=Math.random;out.zodiac={};
  try{for(let i=0;i<ids.length;i++){
   const rolls=[0,(i+.5)/ids.length];Math.random=()=>rolls.length?rolls.shift():.99;
   const e=createZodiacEnemy({name:'試煉',hp:1000,atk:1000,def:1000,crit:0},'fire');
   out.zodiac[ids[i]]={affixes:e.affixes,hp:e.hp,maxHp:e.maxHp,atk:e.atk,def:e.def,crit:e.crit,fx:e.affixEffects||null};
  }}finally{Math.random=random;}
  out.table=Object.fromEntries(ids.map(id=>[id,affixEffects[id].effect]));
  // 血量低時加攻、加防：副本與五行層共用的寫入方式。
  const low={};applyLowHpAffixEffects(low,affixEffects.tidal.effect);applyLowHpAffixEffects(low,affixEffects.enraged.effect);out.low=low;
  out.dungeonUsesLow=String(startDungeonBattle).includes('applyLowHpAffixEffects');
  // 說明與實際值：被上限壓過的詞綴要標出實際數字，沒被壓的不加註。
  const pick=id=>({...[...PREFIX_AFFIXES,...INFIX_AFFIXES,...SUFFIX_AFFIXES].find(x=>x.id===id)});
  const apply=(ids,fixed)=>{const e={name:'測試',hp:1000,maxHp:1000,atk:1000,def:1000};applyMonsterAffixes(e,fixed||ids.map(pick),1);return {notes:e.affixes.map(x=>x.actualNote),total:e.affixStatNote,atk:e.atk,def:e.def,hp:e.maxHp,fx:e.affixEffects};};
  out.notes={furious:apply(['furious']),swift:apply(['swift']),pair:apply(['furious','frenzy']),colossus:apply(['colossus']),legendary:apply(['legendary']),mix:apply(['shielded']),wall:apply(['fortified'])};
  out.bosses=Object.values(SPECIAL_BOSSES).map(boss=>({name:boss.name,list:boss.abilities.map(x=>({id:x.id,description:x.description||''})),applied:apply(null,boss.abilities.map(x=>({...x,effect:{...x.effect}})))}));
  return out;
 });
 for(const key of ['astral','stride']){
  const {max,step,hits}=r[key];
  for(let i=0;i<hits.length;i++)check(hits[i]===Math.floor(1000*(1+step*Math.min(max,i+1))),`${key} hit ${i+1} keeps stack bonus (${hits[i]})`);
 }
 const near=(a,b)=>Math.abs(a-b)<1e-9;
 for(const [id,effect] of Object.entries(r.table)){
  const e=r.zodiac[id];check(e.affixes?.length===1&&e.affixes[0]===id,`zodiac rolled ${id}`);
  const all=effect.allStatsMultiplier||1;
  check(e.atk===Math.floor(Math.floor(1000*(effect.atkMultiplier||1))*all),`${id} atk`);
  check(e.def===Math.floor(Math.floor(1000*(effect.defMultiplier||1))*all),`${id} def`);
  check(e.hp===Math.floor(Math.floor(1000*(effect.hpMultiplier||1))*all)&&e.maxHp===e.hp,`${id} hp`);
  check(near(e.crit||0,(effect.critRate||0)*100),`${id} crit`);
  for(const k of ['lifeSteal','damageReduction','reflect','regen'])check(near(e.fx?.[k]||0,effect[k]||0),`${id} ${k}`);
  check(near(e.fx?.lowHpAtkBonus||0,effect.lowHpAtkBonus||0),`${id} low hp attack`);
  check(near(e.fx?.lowHpDefMultiplier||0,effect.lowHpDefMultiplier||0),`${id} low hp defense`);
  if(effect.lowHpAtkBonus)check(near(e.fx.lowHpThreshold,effect.lowHpThreshold),`${id} attack threshold`);
  if(effect.lowHpDefMultiplier)check(near(e.fx.lowHpDefThreshold,effect.lowHpThreshold),`${id} defense threshold`);
 }
 check(r.low.lowHpDefMultiplier===2&&r.low.lowHpDefThreshold===.3&&r.low.lowHpAtkBonus===.5&&r.low.lowHpThreshold===.5,'low hp effects keep separate thresholds');
 check(r.dungeonUsesLow,'dungeon affixes apply low hp effects');
 const n=r.notes;
 check(n.furious.atk===1150&&n.furious.notes[0].includes('攻擊 +15%')&&n.furious.total==='','single capped affix notes its real attack bonus');
 check(n.swift.notes[0]===''&&n.swift.total==='','uncapped affix has no note');
 check(n.pair.atk===1150&&n.pair.total.includes('攻擊 +15%'),'stacked attack affixes show the capped total');
 check(n.colossus.notes[0].includes('防禦 +20%')&&n.colossus.notes[0].includes('氣血 +20%'),'hp and defense caps are both noted');
 check(n.legendary.notes[0].includes('攻擊 +15%')&&n.legendary.notes[0].includes('防禦 +20%')&&n.legendary.notes[0].includes('氣血 +20%'),'all-stats affix notes every capped stat');
 check(n.mix.notes.every(x=>x==='')&&n.mix.total==='','affix exactly at the cap stays unannotated');check(n.wall.notes[0].includes('氣血 +20%'),'hp affix over the cap is noted');
 check(r.bosses.length>=4,'special bosses listed');
 for(const boss of r.bosses){
  for(const a of boss.list)check(a.description.length>3,`${boss.name} ${a.id} has its own description`);
 }
 const voidBoss=r.bosses.find(x=>x.list.some(a=>a.id==='void')),undying=r.bosses.find(x=>x.list.some(a=>a.id==='immortal'));
 check(voidBoss.applied.fx.armorPen===.45&&voidBoss.applied.notes.some(x=>x.includes('破甲 45%')),'limited armor penetration is noted');
 check(undying.applied.fx.revivePercent===.3&&undying.applied.notes.some(x=>x.includes('復活回復 30%')),'limited revive is noted');
 check(!errors.length,'no browser runtime errors: '+errors.join(' | '));
 console.log('PASS monster affix effects '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
