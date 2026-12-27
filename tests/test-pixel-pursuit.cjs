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
     const player=gameState.player,skill='cheng-sheng-zhui-ji';
     player.skills=[skill,'yu-zhan-yu-yong','hu-ti-gang-qi'];
     player.sharedPassiveCarry={pursuitReady:true};
     if(!PixelBattle.encounter())throw Error('encounter');
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'][i];
     const sound=PixelInsightArt.route('shared/'+skill+'/'+cl).sound;
     const api=SharedSkillSystem,cv=document.createElement('canvas');
     cv.width=480;cv.height=240;
     const ctx=cv.getContext('2d'),events=[],original=window.playSound;
     window.playSound=(key,args)=>{if(key===sound)events.push(args.segment)};
     try{
      for(const level of [1,100]){
       const create=carry=>api.createPassiveCombatState([skill],level,carry);
       if(api.finishPassiveBattle(create(),false).pursuitReady)throw Error('loss');
       const state=create(api.finishPassiveBattle(create(),true));
       const actor={...player,classShields:{},sharedPassiveCombat:state,maxHp:100,hp:20,shield:0};
       const track=PixelInsightArt.track(actor);
       const draw=time=>{
        ctx.clearRect(0,0,480,240);
        for(const front of [false,true])track(ctx,front,time,114,184,353,184,102,480,240,[]);
       };
       const mark=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       draw(0);draw(9000);
       if(!mark()||events.length!==1)throw Error('carry');
       if(api.applyPassiveBeforeAttack(state,actor)<=1)throw Error('bonus');
       draw(9100);draw(9350);draw(9700);draw(9800);draw(11000);
       if(mark()||events.length!==2||api.applyPassiveBeforeAttack(state,actor)!==1)throw Error('spent');
       draw(12100);
       if(events.length!==2)throw Error('repeat');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>{
     const actor=gameState.player;
     SharedSkillSystem.applyPassiveBeforeAttack(actor.sharedPassiveCombat,actor);
    });
    await p.clock.runFor(800);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=2,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
