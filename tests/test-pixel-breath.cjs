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
     const player=gameState.player,skill='jing-xin-tiao-xi';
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
       const cooldowns={a:3,b:2,c:0};
       const hit=()=>api.completePassivePlayerAction(state,{activeState:{cooldowns},usedActiveSkill:false});
       const visible=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       draw(0);hit();draw(100);draw(9000);
       if(events.length!==1||!visible()||cooldowns.a!==3)throw Error('hold');
       api.resolvePassiveEvent(state,'beforeActiveSkill',{});draw(9200);
       if(visible()||events.length!==1)throw Error('interrupt');
       hit();draw(9500);draw(10000);
       if(!visible()||events.length!==2||cooldowns.a!==3)throw Error('restart');
       hit();draw(10100);draw(10300);
       if(!visible()||events.length!==3||cooldowns.a!==2||cooldowns.b!==1||cooldowns.c!==0)throw Error('release');
       draw(11000);
       if(visible()||events[0][1]!==events[2][0])throw Error('linger');
       hit();draw(11200);hit();draw(11700);
       if(events.length!==5||cooldowns.a!==1)throw Error('repeat');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>{
     const actor=gameState.player;
     SharedSkillSystem.completePassivePlayerAction(actor.sharedPassiveCombat,{activeState:actor.sharedActiveCombat,usedActiveSkill:false});
    });
    await p.clock.runFor(800);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=1,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
