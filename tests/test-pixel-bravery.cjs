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
     const player=gameState.player,skill='yu-zhan-yu-yong';
     player.skills=[skill,'lian-huan-gong-shi','yin-xue'];
     if(!PixelBattle.encounter())throw Error('encounter');
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'][i];
     const sound=PixelInsightArt.route('shared/'+skill+'/'+cl).sound;
     const api=SharedSkillSystem,cv=document.createElement('canvas');
     cv.width=480;cv.height=240;
     const ctx=cv.getContext('2d'),events=[],original=window.playSound;
     window.playSound=(key,args)=>{if(key===sound)events.push(args.segment)};
     try{
      for(const cap of [3,7]){
       const state=api.createPassiveCombatState([skill],cap===3?1:100);
       const track=PixelInsightArt.track({...player,classShields:{},sharedPassiveCombat:state});
       const draw=time=>{
        ctx.clearRect(0,0,480,240);
        for(const front of [false,true])track(ctx,front,time,114,184,353,184,102,480,240,[]);
       };
       const mark=()=>ctx.getImageData(0,0,480,240).data.some(Boolean);
       events.length=0;
       api.completePassivePlayerAction(state,{usedActiveSkill:true});
       draw(0);
       if(mark()||events.length)throw Error('premature charge');
       for(let n=1;n<=cap+1;n++){
        api.completePassivePlayerAction(state,{usedActiveSkill:false});
        draw(n*2000);draw(n*2000+180);draw(n*2000+1300);
        if(!mark()||events.length!==Math.min(n,cap))throw Error('stack '+n);
       }
       if(events.some(([a,b])=>!(a>=0&&b>a&&b<=3)))throw Error('audio range');
       state.selected=[];draw(22000);if(mark())throw Error('stale');
      }
     }finally{window.playSound=original}
     return sound;
    },i);
    for(let j=0;j<45&&!await p.isEnabled('[data-command=ultimate]');j++)await p.clock.fastForward(140);
    await p.evaluate(()=>SharedSkillSystem.completePassivePlayerAction(gameState.player.sharedPassiveCombat,{usedActiveSkill:false}));
    await p.clock.runFor(200);
    assert.ok(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes[key]>0,result),role);
    assert.deepEqual(errors,[]);
    console.log(role,width,result);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
