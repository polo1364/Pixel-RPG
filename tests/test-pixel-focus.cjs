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
     const player=gameState.player,skill='fa-shu-zhuan-zhu';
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
        for(const front of [false,true])track(ctx,front,time,114,184,353,184,102,480,240,[]);
       };
       const cast=()=>api.resolvePassiveEvent(state,'beforeActiveSkill',{}).activeEffectMultiplier;
       const visible=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       draw(0);api.resolvePassiveEvent(state,'normalAttack',{});draw(100);
       if(events.length||visible())throw Error('normal attack');
       if(cast()<=1)throw Error('bonus');
       draw(200);draw(1300);
       if(events.length!==1||!visible())throw Error('focus');
       draw(3100);
       if(visible())throw Error('linger');
       cast();draw(3500);draw(4800);
       if(events.length!==2||!visible())throw Error('repeat');
       const both=api.createPassiveCombatState([skill,'ling-li-hui-xiang'],level);
       actor.sharedPassiveCombat=both;
       const combined=PixelInsightArt.track(actor);
       api.resolvePassiveEvent(both,'beforeActiveSkill',{});
       api.resolvePassiveEvent(both,'activeSkill',{skillId:'spell',activeState:{cooldowns:{spell:3}}},()=>0);
       for(const time of [0,1000,1800])for(const front of [false,true])combined(ctx,front,time,114,184,353,184,102,480,240,[]);
       if(events.length!==3||both.runtime.echoCount!==1)throw Error('combined');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>{
     const actor=gameState.player;
     SharedSkillSystem.resolvePassiveEvent(actor.sharedPassiveCombat,'beforeActiveSkill',{});
    });
    await p.clock.runFor(800);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=1,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
