'use strict';
// 商店增益道具：數值真的套上、「持續 N 戰」每場戰鬥才扣一次、護身符不倒數。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await fresh(p,'影殺真君');await p.clock.install();
 const buy=await p.evaluate(()=>{
  const P=gameState.player,shop=[...PixelJourneyData.shop('battle'),...PixelJourneyData.shop('other')];
  P.equipment.weapon={id:'qa',name:'qa',type:'weapon',rarity:'common',level:1,atk:1000,def:1000,hp:900000,speed:0};P.gold=999999;
  const snap=()=>{recalculateStats();return {atk:P.atk,def:P.def,crit:P.crit};},out={};
  window.__logs=[];const log=addLog;addLog=function(type,message){window.__logs.push(type+'|'+message);return log.apply(this,arguments);};
  for(const type of ['power_potion','blessing_potion','berserk_potion','exp_potion','luck_potion','smoke_bomb','guardian_charm']){
   const before=snap();buyGeneralItem(shop.find(i=>i.type===type),true);out[type]={before,after:snap()};
  }
  P.hp=P.maxHp;return out;});
 const near=(a,b,t)=>check(Math.abs(a-b)<=1,t+' expected about '+b+' got '+a);
 near(buy.power_potion.after.atk,Math.floor(buy.power_potion.before.atk*1.15),'power potion attack');
 near(buy.power_potion.after.def,Math.floor(buy.power_potion.before.def*1.15),'power potion defense');
 near(buy.blessing_potion.after.atk,Math.floor(buy.blessing_potion.before.atk*1.08),'blessing attack');
 near(buy.blessing_potion.after.def,Math.floor(buy.blessing_potion.before.def*1.08),'blessing defense');
 check(buy.blessing_potion.after.crit===buy.blessing_potion.before.crit+8,'blessing crit +8 '+JSON.stringify(buy.blessing_potion));
 near(buy.berserk_potion.after.atk,Math.floor(buy.berserk_potion.before.atk*1.25),'berserk attack');
 near(buy.berserk_potion.after.def,Math.floor(buy.berserk_potion.before.def*0.9),'berserk defense penalty');
 for(const type of ['exp_potion','luck_potion','smoke_bomb','guardian_charm'])check(buy[type].after.atk===buy[type].before.atk&&buy[type].after.def===buy[type].before.def,type+' leaves stats alone');
 const buffs=()=>p.evaluate(()=>Object.fromEntries((gameState.player.buffs||[]).map(b=>[b.name,b.duration])));
 const start={'強化(攻擊)':3,'強化(防禦)':3,'祝福(攻擊)':5,'祝福(防禦)':5,'祝福(爆擊)':5,'狂戰(攻擊)':5,'狂戰(副作用)':5,'歷練藥水':3,'幸運藥水':3,'煙霧彈':1,'護身符':999};
 assert.deepEqual(await buffs(),start);checks++;
 // 換成沒有攻擊力的武器，讓戰鬥撐過幾輪，確認戰鬥中不倒數。
 await p.evaluate(()=>{const P=gameState.player;P.equipment.weapon={id:'qa',name:'qa',type:'weapon',rarity:'common',level:1,atk:0,hp:900000,speed:0};recalculateStats();P.hp=P.maxHp;
  // 固定帶一個詞綴並拉高氣血，敵人才不會被技能一下打倒。
  const all=[...PREFIX_AFFIXES,...INFIX_AFFIXES,...SUFFIX_AFFIXES],one=all.find(a=>a.id==='vampiric');selectMonsterAffixes=()=>[{...one,effect:{...one.effect}}];rollMonsterAffixCount=()=>1;
  const c=clampMonsterAffixEffects;clampMonsterAffixEffects=function(e){const o=c.apply(this,arguments);e.hp=e.maxHp=400;return o;};});
 await field(p);await walk(p);await p.clock.runFor(3200);
 const phase=()=>p.evaluate(()=>document.querySelector('#pb-screen').dataset.phase);
 check(await phase()==='combat','battle started');
 await p.locator('#pb-screen button:visible',{hasText:'自動'}).first().click();
 let mid=null;
 for(let i=0;i<400&&await phase()==='combat';i++){await p.clock.runFor(700);if(!mid&&await phase()==='combat'&&await p.evaluate(()=>window.__logs.filter(l=>/^戰鬥\|.*第 \d+ 輪/.test(l)).length>=4))mid=await buffs();}
 check(mid,'battle lasted at least four actions '+(await p.evaluate(()=>window.__logs.slice(-8).join(' / '))));
 assert.deepEqual(mid,start,'durations do not tick during the battle');checks++;
 check(await phase()!=='combat','battle finished');
 const logs=await p.evaluate(()=>window.__logs);
 check(logs.some(l=>/勝利/.test(l)),'battle was won '+logs.slice(-6).join(' / '));
 check(logs.some(l=>/煙霧彈生效/.test(l)),'smoke bomb applied');
 check(logs.some(l=>/歷練藥水：歷練\+\d+/.test(l)),'exp potion gave bonus exp');
 assert.deepEqual(await buffs(),{'強化(攻擊)':2,'強化(防禦)':2,'祝福(攻擊)':4,'祝福(防禦)':4,'祝福(爆擊)':4,'狂戰(攻擊)':4,'狂戰(副作用)':4,'歷練藥水':2,'幸運藥水':2,'護身符':999},'one battle costs one charge; charm does not tick');checks++;
 check(!errors.length,'no browser runtime errors: '+errors.join(' | '));
 console.log('PASS shop buff potions '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
