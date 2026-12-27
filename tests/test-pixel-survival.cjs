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
     const player=gameState.player,skill='bu-qu-yi-zhi';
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
       const actor={...player,classShields:{},sharedPassiveCombat:state,maxHp:100,hp:20,shield:0};
       const track=PixelInsightArt.track(actor);
       const draw=time=>{
        ctx.clearRect(0,0,480,240);
        for(const front of [false,true])track(ctx,front,time,114,184,353,184,102,480,240,[]);
       };
       const mark=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       const hit=n=>api.applyPassiveIncomingHit(state,actor,n,{allowDodge:false});
       draw(0);
       if(hit(19).shieldHits||events.length)throw Error('premature');
       actor.hp-=hit(20).damage;
       if(actor.hp!==1||actor.shield!==10)throw Error('survival');
       draw(100);draw(950);draw(2000);actor.shield=1;draw(9000);
       if(!mark()||events.length!==1)throw Error('hold');
       actor.shield=0;draw(9050);draw(9700);
       if(mark()||events.length!==2||hit(1).damage!==1)throw Error('spent');
       actor.shield=25;draw(12000);
       if(mark()||events.length!==2)throw Error('reactivated');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>{
     const actor=gameState.player;
     SharedSkillSystem.applyPassiveIncomingHit(actor.sharedPassiveCombat,actor,actor.maxHp*5,{allowDodge:false});
    });
    await p.clock.runFor(300);
    await p.evaluate(()=>{gameState.player.shield=0});
    await p.clock.runFor(150);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=2,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
