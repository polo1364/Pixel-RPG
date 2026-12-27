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
     const player=gameState.player,skill='yi-shou-wei-gong';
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
       const track=PixelInsightArt.track({...player,classShields:{},sharedPassiveCombat:state});
       const draw=time=>{
        ctx.clearRect(0,0,480,240);
        for(const front of [false,true])track(ctx,front,time,114,184,353,184,102,480,240,[]);
       };
       const mark=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       const event=(name,input={})=>api.resolvePassiveEvent(state,name,input);
       event('incomingHit',{damage:100});
       draw(0);
       if(mark()||events.length)throw Error('premature charge');
       event('incomingHit',{damage:100,damageReduced:true});
       draw(50);draw(270);draw(1600);
       event('incomingHit',{damage:100,damageReduced:true});draw(18000);
       if(!mark()||events.length!==1)throw Error('charge lost or duplicated');
       const bonus=event('beforeAttack').attackMultiplier;
       if(Math.abs(bonus-(level===1?1.105:1.2))>.00001)throw Error('bonus');
       draw(18100);draw(18540);draw(20000);
       if(mark()||events.length!==2||event('beforeAttack').attackMultiplier!==1)throw Error('release');
       if(events[0][1]!==events[1][0])throw Error('audio boundary');
       event('incomingHit',{damage:100,damageReduced:true});draw(21000);
       state.selected=[];draw(22000);
       if(mark()||events.length!==3)throw Error('unequip');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>SharedSkillSystem.resolvePassiveEvent(gameState.player.sharedPassiveCombat,'incomingHit',{damage:100,damageReduced:true}));
    await p.clock.runFor(180);
    await p.evaluate(()=>SharedSkillSystem.resolvePassiveEvent(gameState.player.sharedPassiveCombat,'beforeAttack',{}));
    await p.clock.runFor(180);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>=2,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
