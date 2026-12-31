'use strict';
// 各方的回合制效果只在自己出手後倒數（敵人減益算敵人出手，玩家增益與元素狀態算玩家出手）；生肖裝備的流血／暈眩存檔後還在。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await fresh(p,'影殺真君');await p.clock.install();
 await p.evaluate(()=>{const P=gameState.player;P.equipment.weapon={id:'qa',name:'qa',type:'weapon',rarity:'common',level:1,atk:0,hp:900000,speed:0};recalculateStats();P.hp=P.maxHp;
  const all=[...PREFIX_AFFIXES,...INFIX_AFFIXES,...SUFFIX_AFFIXES],one=all.find(a=>a.id==='vampiric');selectMonsterAffixes=()=>[{...one,effect:{...one.effect}}];rollMonsterAffixCount=()=>1;
  const c=clampMonsterAffixEffects;clampMonsterAffixEffects=function(e){const o=c.apply(this,arguments);e.hp=e.maxHp=5000000;window.__enemy=e;return o;};
  window.__seq=[];const run=CombatTurnRuntime.runTurn;window.CombatTurnRuntime={...CombatTurnRuntime,runTurn:function(o){const r=run.apply(this,arguments),e=window.__enemy,d=(e.debuffs||[]).find(x=>x.value===17);window.__seq.push([o.actor,d?d.duration:0,(gameState.player.buffs||[]).find(x=>x.name==='測試增益')?.duration||0,gameState.player.elementalEffects?.earth?.duration||0,(e.debuffs||[]).find(x=>x.value===5)?.duration||0]);return r;}};});
 await field(p);await walk(p);await p.clock.runFor(3200);
 const phase=()=>p.evaluate(()=>document.querySelector('#pb-screen').dataset.phase);
 check(await phase()==='combat','battle started');
 const saved=await p.evaluate(()=>{const e=window.__enemy;addDebuff(e,'def_down',17,3);addDebuff(e,'speed_down',5,4);e.zodiacBleed={damage:1,duration:40};e.zodiacStun={duration:1};gameState.player.buffs.push({name:'測試增益',stat:'atk',value:0.1,duration:3});gameState.player.elementalEffects={...(gameState.player.elementalEffects||{}),earth:{duration:3}};
  const copy=cloneEncounterValue(e),rows=PixelBattleStatus.snapshot(gameState.player,e).enemy.statuses;
  return {bleed:copy.zodiacBleed,stun:copy.zodiacStun,debuffs:copy.debuffs,rows:rows.map(r=>[r.id,r.unit,r.remaining])};});
 check(saved.bleed&&saved.bleed.duration===40,'bleed survives the save copy '+JSON.stringify(saved.bleed));
 check(saved.stun&&saved.stun.duration===1,'stun survives the save copy');
 check(Array.isArray(saved.debuffs)&&saved.debuffs.some(d=>d.value===17),'array debuffs still saved');
 const row=id=>saved.rows.find(r=>r[0].startsWith(id));
 check(row('legacy:bleed')&&row('legacy:bleed')[2]===40,'status list shows bleed '+JSON.stringify(saved.rows));
 check(row('legacy:stun')&&row('legacy:stun')[1]==='enemy','status list shows stun on the enemy clock');
 check(row('debuff:def_down')&&row('debuff:def_down')[1]==='enemy'&&row('debuff:def_down')[2]===3,'defense break counts enemy actions');
 await p.evaluate(()=>{window.__seq.length=0;});
 await p.locator('#pb-screen button:visible',{hasText:'自動'}).first().click();
 const done=()=>p.evaluate(()=>window.__seq.filter(s=>s[0]==='enemy').length>=4&&window.__seq.filter(s=>s[0]==='player').length>=4);
 for(let i=0;i<300&&await phase()==='combat'&&!(await done());i++)await p.clock.runFor(700);
 const seq=await p.evaluate(()=>window.__seq);
 const enemyTurns=seq.filter(s=>s[0]==='enemy'),playerTurns=seq.filter(s=>s[0]==='player');
 check(enemyTurns.length>=4&&playerTurns.length>=2,'both sides acted '+JSON.stringify(seq));
 let last=3;for(const [actor,left] of seq){if(actor==='player')check(left===last,'player action leaves the debuff alone '+JSON.stringify(seq));else{check(left===Math.max(0,last-1),'enemy action ticks once '+JSON.stringify(seq));last=left;}}
 check(last===0,'debuff expired after three enemy actions');
 for(const [index,label] of [[2,'player turn buff'],[3,'player element status']]){let left=3;for(const turn of seq){if(turn[0]==='enemy')check(turn[index]===left,label+' ignores enemy actions '+JSON.stringify(seq));else{check(turn[index]===Math.max(0,left-1),label+' ticks once per player action '+JSON.stringify(seq));left=turn[index];}}}
 {let left=4;for(const turn of seq){check(turn[4]===Math.max(0,left-1),'slow still ticks on every action '+JSON.stringify(seq));left=turn[4];}}
 check(!errors.length,'no browser runtime errors: '+errors.join(' | '));
 console.log('PASS enemy debuff clock '+checks+' '+seq.map(s=>s[0][0]+s[1]+s[2]+s[3]+s[4]).join(' '));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
