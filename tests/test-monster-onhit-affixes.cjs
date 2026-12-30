'use strict';
// 怪物的吸血與元素狀態只在攻擊真的命中時結算：被玩家閃掉就不吸血、不上狀態。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
(async()=>{const b=await chromium.launch();try{
 const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await fresh(p,'影殺真君');await p.clock.install();
 await p.evaluate(()=>{
  // 固定抽到嗜血＋元素，並把怪物攻擊拉高，吸血量才不會被捨去成 0。
  const all=[...PREFIX_AFFIXES,...INFIX_AFFIXES,...SUFFIX_AFFIXES],pick=id=>{const a=all.find(x=>x.id===id);return {...a,effect:{...a.effect}};};
  selectMonsterAffixes=()=>[pick('vampiric'),pick('elemental')];rollMonsterAffixCount=()=>2;
  const clamp=clampMonsterAffixEffects;clampMonsterAffixEffects=function(enemy){const out=clamp.apply(this,arguments);enemy.atk=3000;enemy.hp=enemy.maxHp=9000000;return out;};
  // 給一把高氣血的測試武器，停止閃避後才挨得住。
  const P=gameState.player;P.equipment.weapon={id:'qa',name:'qa',type:'weapon',rarity:'common',level:1,atk:10,hp:900000,speed:0};recalculateStats();P.hp=P.maxHp;
 });
 await field(p);await walk(p);await p.clock.runFor(3200);
 const names=await p.evaluate(()=>[...document.querySelectorAll('#pb-screen .pb-affix-tag')].map(t=>t.dataset.name).join(','));
 check(names.includes('嗜血')&&names.includes('元素'),'enemy carries lifesteal and elemental affixes ['+names+']');
 check(await p.evaluate(()=>!!gameState.player.classCombat),'class combat runtime exists');
 await p.locator('#pb-screen button:visible',{hasText:'自動'}).first().click();
 const events=async()=>p.evaluate(()=>[...document.querySelectorAll('#pb-combat-log li')].map(li=>li.textContent).map(t=>/閃避/.test(t)&&/^戰鬥/.test(t)?'D':/玩家受到 [\d,]+ 點傷害/.test(t)?'H':/怪物嗜血回復/.test(t)?'L':/怪物觸發了/.test(t)?'X':'').join(''));
 const phase=()=>p.evaluate(()=>document.querySelector('#pb-screen').dataset.phase);
 // 第一段：每一擊都閃掉。
 let seen='';
 for(let i=0;i<80;i++){await p.evaluate(()=>{gameState.player.classCombat.freeDodges=99;});await p.clock.runFor(700);seen=await events();if((seen.match(/D/g)||[]).length>=3||await phase()!=='combat')break;}
 check((seen.match(/D/g)||[]).length>=3,'player dodged at least three attacks '+seen);
 check(!/[HLX]/.test(seen),'no lifesteal or element while every attack is dodged '+seen);
 check(await p.evaluate(()=>!gameState.player.elementalEffects||!Object.keys(gameState.player.elementalEffects).length),'no elemental status on the player after dodges');
 // 第二段：不再保證閃避，命中後才吸血、才上狀態。
 const before=seen.length;
 for(let i=0;i<120;i++){await p.evaluate(()=>{gameState.player.classCombat.freeDodges=0;});await p.clock.runFor(700);seen=await events();const tail=seen.slice(before);if(/L/.test(tail)&&/X/.test(tail)||await phase()!=='combat')break;}
 const tail=seen.slice(before);
 check(/H/.test(tail),'attacks land once dodging stops '+tail);
 check(/L/.test(tail),'lifesteal happens after a landed hit '+tail);
 check(/X/.test(tail),'elemental status happens after a landed hit '+tail);
 check(!/D[^H]*[LX]/.test(tail),'no lifesteal or element between a dodge and the next landed hit '+tail);
 check(/^[^LX]*H/.test(tail),'first lifesteal or element comes after a hit line '+tail);
 check(!errors.length,'no browser runtime errors: '+errors.join(' | '));
 console.log('PASS monster on-hit affixes '+checks+' '+seen);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
