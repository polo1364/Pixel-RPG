'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');
const roles=['護法','狂戰','影殺','道法','鐵壁','劍仙','鏈甲','靈智','靈智','雲霄'];
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [i,role] of roles.entries()){
   const [width,height]=[[1280,800],[390,844],[844,390]][i%3];
   const p=await browser.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(10000);
   try{
    await fresh(p,role+'真君');await field(p);
    const art=await p.evaluate(async i=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     const generate=generateEnemy,player=gameState.player;
     generateEnemy=r=>Object.assign(generate(r),{hp:50000,maxHp:50000,atk:1,speed:35,def:0,dodge:0});
     player.skills=i===7?['jian-xin-tong-ming','po-jun-jian-jue','kai-shan-zhan']:['jian-xin-tong-ming','tie-gu','qiang-jian-ti-po'];
     if(!PixelBattle.encounter())throw Error('encounter');
     if(i===7)Object.assign(player.sharedActiveCombat.cooldowns,{'po-jun-jian-jue':3,'kai-shan-zhan':5});
     Object.assign(player.classCombat,{ultimateGauge:12,ultimateReady:true});
     const def=ClassUltimateSystem.catalog[player.class];
     const ultimate=PixelProfessionArt.route(def.ultimate.id,i===8),passive=PixelProfessionArt.route(def.mechanic.id);
     window.layers=new Set();
     const original=ultimate.paint;
     ultimate.paint=(c,id,t,front,arena)=>{layers.add(front);original(c,id,t,front,arena)};
     return {hit:ultimate.hit,sound:ultimate.sound,index:passive.index};
    },i);
    for(let j=0;j<180&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    assert.deepEqual(errors,[]);
    await p.click('[data-command=ultimate]');
    await p.clock.runFor(art.hit*1000+200);
    const result=await p.evaluate(sound=>{
     const move=PixelATB.current.move;
     return [move.contact,move.resolved,layers.size,PixelAudio.getSnapshot().playedTypes[sound]];
    },art.sound);
    console.log(role,width,art.sound,result);
    assert.deepEqual(errors,[]);
    if(i===7)assert.equal(await p.evaluate(()=>gameState.player.classCombat.nextActiveSkillMultiplier),1.25);
    if(i===9)assert(await p.evaluate(()=>gameState.player.classShields.cloud_canopy>0));
    assert.deepEqual(result,[Math.round(art.hit*1000),true,2,1]);
    await p.clock.runFor(760);
    const ok=await p.evaluate(index=>{
     const player=gameState.player,state=player.classCombat;
     const id=ClassUltimateSystem.catalog[player.class].mechanic.id;
     if(id==='sage_deduction')state.sageCooldownActions=3;
     if(id==='guardian_aegis')player.classShields.guardian_aegis=30;
     if(id==='berserker_blood')player.hp=Math.floor(player.maxHp*.24);
     if(index===10)state.swordStacks=2;
     if(id==='chain_guard')player.classShields.chain_guard=30;
     return PixelBattleVfx.emit({kind:'class',skillId:id,className:player.class});
    },art.index);
    assert(ok);
    await p.clock.runFor(255);
    await p.clock.fastForward(2500);
    assert(await p.evaluate(([index,i])=>{
     const id=ClassUltimateSystem.catalog[gameState.player.class].mechanic.id;
     const art=PixelProfessionArt.route(id);
     const classId=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','spirit','cloud'][i];
     const passive=PixelInsightArt.route('shared/jian-xin-tong-ming/'+classId);
     const iron=PixelInsightArt.route('shared/tie-gu/'+classId);
     if((PixelAudio.getSnapshot().playedTypes[iron.sound]||0)!==(i===7?0:1))throw Error(iron.sound);
     const vitality=PixelInsightArt.route('shared/qiang-jian-ti-po/'+classId);
     if((PixelAudio.getSnapshot().playedTypes[vitality.sound]||0)!==(i===7?0:1))throw Error(vitality.sound);
     if(!PixelAudio.getSnapshot().playedTypes[passive.sound])throw Error(passive.sound);
     return PixelAudio.getSnapshot().playedTypes[art.sound+(index===10?'-2':'')]>0;
    },[art.index,i]));
    // Check the staggered movement, accuracy and critical chance cues after swapping passives.
    const [stepSound,sightSound,instinctSound]=await p.evaluate(i=>{
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','spirit','cloud'][i];
     const selected=['ling-qiao-shen-fa','dong-cha-xian-ji','zhi-ming-zhi-jue'];
     gameState.player.sharedPassiveCombat.selected=selected;
     return selected.map(key=>PixelInsightArt.route('shared/'+key+'/'+cl).sound);
    },i);
    await p.clock.runFor(2250);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]||0,sightSound),0);
    await p.clock.runFor(1950);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]||0,instinctSound),0);
    await p.clock.fastForward(950);
    await p.clock.runFor(1650);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],instinctSound),1);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],sightSound),1);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],stepSound),1);
    const [powerSound,comboSound,pierceSound,guardAuraSound,drainSound,renewSound]=await p.evaluate(i=>{
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','spirit','cloud'][i];
     gameState.player.sharedPassiveCombat.selected=['zhi-ming-zhi-jue','hui-xin-zhi-li','lian-huan-gong-shi'];
     return ['hui-xin-zhi-li','lian-huan-gong-shi','chuan-jia-jin','hu-ti-gang-qi','yin-xue','sheng-sheng-bu-xi'].map(key=>PixelInsightArt.route('shared/'+key+'/'+cl).sound);
    },i);
    await p.clock.fastForward(800);
    await p.clock.runFor(1800);
    await p.clock.fastForward(930);
    await p.clock.runFor(1800);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],comboSound),1);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],powerSound),1);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],instinctSound),1);
    await p.evaluate(()=>{gameState.player.sharedPassiveCombat.selected=['hui-xin-zhi-li','lian-huan-gong-shi','chuan-jia-jin']});
    await p.clock.fastForward(900);
    await p.clock.runFor(1900);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],pierceSound),1);
    await p.evaluate(()=>{gameState.player.sharedPassiveCombat.selected=['lian-huan-gong-shi','chuan-jia-jin','hu-ti-gang-qi']});
    await p.clock.fastForward(900);
    await p.clock.runFor(1900);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],guardAuraSound),1);
    await p.evaluate(()=>{gameState.player.sharedPassiveCombat.selected=['chuan-jia-jin','hu-ti-gang-qi','yin-xue']});
    await p.clock.fastForward(900);
    await p.clock.runFor(1900);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],drainSound),1);
    await p.evaluate(()=>{gameState.player.sharedPassiveCombat.selected=['chuan-jia-jin','yin-xue','sheng-sheng-bu-xi']});
    await p.clock.fastForward(900);
    await p.clock.runFor(1900);
    assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key],renewSound),1);
    assert.deepEqual(errors,[]);
   }finally{if(errors.length)console.error(errors.slice(0,2));await p.close()}
  }
 }finally{await browser.close()}
})();
