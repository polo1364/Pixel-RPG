'use strict';
// 「時空」詞綴：怪物出手後觸發時，速度條回滿並立刻再出手；靠時空多出來的那一手不會再觸發。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 for(const [mode,opt] of [['desktop',{viewport:{width:1440,height:900}}],['landscape',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
  const p=await (await b.newContext(opt)).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await fresh(p,'影殺真君');await p.clock.install();
  await p.evaluate(()=>{
   // 固定抽到時空，並把套用上限後的機率改成必中，其餘照舊。
   const temporal={...[...PREFIX_AFFIXES,...INFIX_AFFIXES,...SUFFIX_AFFIXES].find(a=>a.id==='temporal')};selectMonsterAffixes=()=>[{...temporal,effect:{...temporal.effect}}];rollMonsterAffixCount=()=>1;
   const clamp=clampMonsterAffixEffects;clampMonsterAffixEffects=function(enemy){const out=clamp.apply(this,arguments);if(enemy?.affixEffects?.resetChance)enemy.affixEffects.resetChance=1;return out;};
   const P=gameState.player;P.maxHp=P.hp=5000000;
  });
  await field(p);await walk(p,{touch:mode!=='desktop'});await p.clock.runFor(3200);
  const tags=await p.evaluate(()=>[...document.querySelectorAll('#pb-screen .pb-affix-tag')].map(t=>t.dataset.name||t.textContent).join(','));check(tags.includes('時空'),'enemy carries the temporal affix '+mode+' ['+tags+'] '+await p.evaluate(()=>document.querySelector('#pb-screen')?.dataset.phase+' '+document.querySelector('#pb-screen')?.innerText.replace(/\s+/g,' ').slice(0,160)));
  await p.locator('#pb-screen button:visible',{hasText:'自動'}).first().click();
  let log=[];
  for(let i=0;i<90;i++){await p.clock.runFor(700);log=await p.evaluate(()=>[...document.querySelectorAll('#pb-combat-log li')].map(li=>li.textContent));if(log.filter(t=>/時空詞綴觸發/.test(t)).length>=2||await p.evaluate(()=>document.querySelector('#pb-screen').dataset.phase)!=='combat')break;}
  // 只看「誰出手」與「時空觸發」三種事件的順序。
  const events=log.map(t=>/時空詞綴觸發/.test(t)?'T':/^戰鬥 · 第 \d+ 輪　玩家|^技能 · /.test(t)?'P':/^戰鬥 · 第 \d+ 輪/.test(t)?'E':'').filter(Boolean).join('');
  console.log(mode,events,'|',log.filter(t=>/時空/.test(t))[0]);check(/T/.test(events),'temporal affix triggered '+mode+' '+events);
  check(!/T[^E]*P/.test(events.replace(/TE/g,'')),'triggered enemy acts again before the player '+mode+' '+events);
  check(/TE/.test(events),'bonus enemy action follows the trigger '+mode+' '+events);
  check(!/TET/.test(events),'bonus action does not chain another trigger '+mode+' '+events);
  check(!log.some(t=>/[\u{1F000}-\u{1FAFF}\u23F1]/u.test(t)),'trigger line has no emoji '+mode);
  check(!errors.length,'no browser runtime errors '+mode+': '+errors.join(' | '));
  await p.context().close();
 }
 console.log('PASS monster temporal affix '+checks);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
