'use strict';
// 被動的攻擊加成（以守為攻、乘勝追擊、愈戰愈勇、絕境反擊）也要乘到主動技能傷害上；
// 五行輪轉的傷害算元素傷害，吃「元素共鳴」；天命眷顧普通攻擊也會擲。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');
(async()=>{
 const browser=await chromium.launch();let checks=0;const ok=(c,l)=>{assert.ok(c,l);checks++;};
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
  await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','加成測試');
  await pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  const r=await p.evaluate(()=>{
   const S=SharedSkillSystem,player=gameState.player,out={};
   const run=(skills,effects,context={})=>{
    player.skills=skills;player.level=1;player.hp=context.playerHp??player.maxHp;player.classCombat=null;
    player.sharedPassiveCombat=S.createPassiveCombatState(skills,player.level);player.sharedSkillEffects={};
    const enemy={hp:1e7,maxHp:1e7,def:0,buffs:[],debuffs:[]};
    return applySharedActiveSkillEffects({skillId:'t',skillName:'測試',effects},{enemy,atbState:{player:0,enemy:0},playerHp:player.hp,...context});
   };
   const plain=['tie-gu','qiang-jian-ti-po','ling-qiao-shen-fa'];
   out.base=run(plain,[{type:'damage',amount:1000}]).damage;
   out.boosted=run(plain,[{type:'damage',amount:1000}],{attackMultiplier:1.2}).damage;
   out.counter=run(plain,[{type:'damage',amount:1000,counter:true}],{attackMultiplier:1.2}).damage;
   out.below=run(plain,[{type:'damage',amount:1000}],{attackMultiplier:0.5}).damage;
   const hpBefore=Math.floor(player.maxHp/2);
   out.heal=run(plain,[{type:'heal',amount:10}],{attackMultiplier:2,playerHp:hpBefore}).healed;
   out.plainElement=run(plain,[{type:'damage',amount:1000,element:'fire'}]).damage;
   out.resonance=run(['yuan-su-gong-ming','tie-gu','qiang-jian-ti-po'],[{type:'damage',amount:1000,element:'fire'}]).damage;
   out.resonancePlain=run(['yuan-su-gong-ming','tie-gu','qiang-jian-ti-po'],[{type:'damage',amount:1000}]).damage;
   out.resonancePercent=S.getScaledSkill('yuan-su-gong-ming',1).values.elementalDamagePercent;
   out.both=run(['yuan-su-gong-ming','tie-gu','qiang-jian-ti-po'],[{type:'damage',amount:1000,element:'fire'}],{attackMultiplier:1.2}).damage;
   const wheel=S.resolveActiveSkill(S.getScaledSkill('wu-xing-lun-zhuan',1),{level:1,player:{hp:100,maxHp:100,atk:100,armorPen:0},enemy:{hp:1e6,maxHp:1e6,def:0},rng:()=>.5});
   out.wheelElement=wheel.effects.find(e=>e.type==='damage')?.element||null;
   out.wheelText=S.getScaledSkill('wu-xing-lun-zhuan',1).description;
   const st=S.createPassiveCombatState(['tian-ming-juan-gu'],1),v=S.getScaledSkill('tian-ming-juan-gu',1).values;
   out.mandateHit=S.resolvePassiveEvent(st,'beforeNormalAttack',{player},()=>(v.procChancePercent-0.1)/100).attackMultiplier;
   out.mandateMiss=S.resolvePassiveEvent(st,'beforeNormalAttack',{player},()=>(v.procChancePercent+0.1)/100).attackMultiplier;
   out.mandateBonus=v.effectBonusPercent;
   out.mandateNone=S.resolvePassiveEvent(S.createPassiveCombatState(['tie-gu'],1),'beforeNormalAttack',{player},()=>0).attackMultiplier;
   return out;
  });
  ok(r.base===1000,'skill damage unchanged without a passive attack bonus: '+r.base);
  ok(r.boosted===1200,'passive attack bonus multiplies skill damage: '+r.boosted);
  ok(r.counter===1000,'counter damage keeps its own cap: '+r.counter);
  ok(r.below===1000,'multiplier never lowers skill damage: '+r.below);
  ok(r.heal===10,'healing is not scaled by the attack bonus: '+r.heal);
  ok(r.plainElement===1000,'element damage unchanged without resonance: '+r.plainElement);
  ok(r.resonance===Math.floor(1000*(1+r.resonancePercent/100)),'resonance raises wheel element damage: '+r.resonance);
  ok(r.resonancePlain===1000,'resonance ignores non-element skill damage: '+r.resonancePlain);
  ok(r.both===Math.floor(1200*(1+r.resonancePercent/100)),'attack bonus and resonance stack: '+r.both);
  ok(['fire','ice','thunder','wood','earth'].includes(r.wheelElement),'wheel damage carries an element: '+r.wheelElement);
  ok(!r.wheelText.includes('隨機元素效果')&&r.wheelText.includes('傷害屬性'),'wheel description no longer promises an effect: '+r.wheelText);
  ok(Math.abs(r.mandateHit-(1+r.mandateBonus/100))<1e-9,'mandate boosts a normal attack when it procs: '+r.mandateHit);
  ok(r.mandateMiss===1,'mandate does nothing when the roll misses');
  ok(r.mandateNone===1,'no mandate without the passive');
  assert.deepEqual(errors,[]);checks++;
 }finally{await browser.close();}
 console.log('PASS skill attack bonus '+checks);
})();
