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
    const key=await p.evaluate(async i=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     const player=gameState.player;
     player.skills=['yin-xue','xian-fa-zhi-ren','sheng-sheng-bu-xi'];
     if(!PixelBattle.encounter())throw Error('encounter');
     const cl=['guardian','berserker','shadow','dao','iron','sword','chain','spirit','cloud'][i];
     return PixelInsightArt.route('shared/xian-fa-zhi-ren/'+cl).sound;
    },i);
    const plays=()=>p.evaluate(k=>PixelAudio.getSnapshot().playedTypes[k]||0,key);
    for(let j=0;j<45&&!await plays();j++)await p.clock.fastForward(140);
    assert.equal(await plays(),1,role);
    await p.clock.fastForward(3100);
    await p.clock.runFor(100);
    assert.equal(await plays(),1);
    assert.deepEqual(errors,[]);
    console.log(role,width,key);
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
