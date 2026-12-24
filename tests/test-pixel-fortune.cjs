'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch();
 try{
  const roles=['護法','狂戰','影殺','道法','鐵壁','劍仙','鏈甲','靈智','雲霄'];
  for(const [i,role] of roles.entries()){
   const [width,height]=[[1280,800],[390,844],[844,390]][i%3];
   const p=await browser.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   try{
    await fresh(p,role+'真君');await field(p);
    const result=await p.evaluate(async i=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     const player=gameState.player,skill='qu-ji-bi-xiong';
     player.skills=[skill,'yu-zhan-yu-yong','hu-ti-gang-qi'];
     if(!PixelBattle.encounter())throw Error('encounter');
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'][i];
     const sound=PixelInsightArt.route('shared/'+skill+'/'+cl).sound;
     const api=SharedSkillSystem,cv=document.createElement('canvas');
     cv.width=480;cv.height=240;
     const ctx=cv.getContext('2d'),events=[],original=window.playSound;
     window.playSound=(key,args)=>{if(key===sound)events.push(args.segment)};
     try{
      for(const level of [1,100]){
       const state=api.createPassiveCombatState([skill],level);
       const actor={class:player.class,sharedPassiveCombat:state};
       const track=PixelInsightArt.track(actor);
       const draw=time=>{
        ctx.clearRect(0,0,480,240);
        const pass=front=>track(ctx,front,time,114,184,353,184,102,480,240,[]);
        const stride=pass(false);pass(true);return stride;
       };
       const gauges={player:60};
       const visible=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       draw(0);api.rollPassiveDodge(state,gauges,10,()=>.9);draw(100);
       if(events.length||visible()||gauges.player!==60)throw Error('miss');
       api.rollPassiveDodge(state,gauges,10,()=>0);draw(200);
       if(!(draw(750)?.dx<0)||!visible()||events.length!==1||gauges.player!==70)throw Error('dodge');
       draw(1800);
       if(visible())throw Error('linger');
       gauges.player=97;
       const hit=api.applyPassiveIncomingHit(state,{hp:120,maxHp:120},50,{gauges,rng:()=>0});
       draw(2000);draw(2500);
       if(events.length!==2||!visible()||gauges.player!==100||hit.damage!==0)throw Error('repeat');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>{
     const actor=gameState.player;
     SharedSkillSystem.rollPassiveDodge(actor.sharedPassiveCombat,{player:60},10,()=>0);
    });
    await p.clock.runFor(800);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=1,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
