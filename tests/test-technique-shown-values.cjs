'use strict';
// 功法效果表顯示的是實際生效的數字（已乘修行成長倍率），與套用到屬性的加成相同；
// 五行的「技能傷害」目前沒有任何戰鬥程式讀取，要標成尚未生效。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','功法數值');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const info=await p.evaluate(()=>{const list=CultivationContent.techniques,scale=PLAYER_PROGRESSION_BALANCE.cultivationCombatScale;
   const pick=k=>list.find(e=>e.tier===1&&k in e.effects[0].bonus);const sword=pick('atk'),five=pick('skillDamage');
   const base=CultivationSystem.reconcilePlayer(gameState.player);const zero=calculateCultivationProgressBonuses(gameState.player);
   const s=JSON.parse(JSON.stringify(base));s.techniqueLevels[sword.id]=1;CultivationSystem.reconcilePlayer(gameState.player,s);const one=calculateCultivationProgressBonuses(gameState.player);
   const raw=sword.effects.find(v=>v.level===1).bonus,next=sword.effects.find(v=>v.level===2).bonus;
   return {scale,sword:{id:sword.id,name:sword.name,raw,next,applied:Object.fromEntries(Object.keys(raw).map(k=>[k,Math.round(((one[k]||0)-(zero[k]||0))*100)/100]))},five:{id:five.id,name:five.name}};});
  const open=async name=>{await p.evaluate(()=>PixelServiceAccess.withContinuation('techniques',()=>PixelJourney.open('techniques')));await p.clock.runFor(400);await p.locator('.pj-content button',{hasText:name}).first().click();await p.clock.runFor(400);return p.evaluate(()=>({text:document.querySelector('.pg-book')?.innerText||'',rows:[...document.querySelectorAll('.pg-effects tr')].map(r=>[r.className,...[...r.children].map(c=>c.textContent)])}));};
  const a=await open(info.sword.name);
  ok(info.scale>1,'balance scale is applied at all: '+info.scale);
  for(const [k,v] of Object.entries(info.sword.raw)){
   const want=Math.round(v*info.scale*100)/100,row=a.rows.find(r=>r[2]&&r[2].startsWith('+'+want));
   ok(info.sword.applied[k]===want,`${k} applied ${info.sword.applied[k]} equals shown ${want}`);
   ok(!!row,`${k} table shows the applied value +${want}`);
   ok(!a.rows.some(r=>r[2]==='+'+v||r[2]==='+'+v+'%'),`${k} table no longer shows the unscaled +${v}`);
  }
  const k0=Object.keys(info.sword.next)[0],next=Math.round(info.sword.next[k0]*info.scale*100)/100;
  ok(a.rows.some(r=>r[3]&&r[3].startsWith('+'+next)),'next layer column is scaled too: +'+next);
  ok(a.text.includes('數值已含修行成長倍率'),'book explains the numbers include the scale');
  const b=await open(info.five.name);
  ok(b.rows.some(r=>r[0]==='pg-inactive'&&r[1]==='技能傷害'),'skill damage row is marked inactive');
  ok(b.text.includes('技能傷害')&&b.text.includes('目前尚未生效'),'warning names skill damage: '+info.five.name);
  ok(await p.evaluate(()=>{const before=String(tryTriggerPlayerSkill)+String(applySharedActiveSkillEffects);return !/player\.skillDamage\b/.test(before);}),'no combat code reads player.skillDamage');
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS technique shown values '+checks);
})();
