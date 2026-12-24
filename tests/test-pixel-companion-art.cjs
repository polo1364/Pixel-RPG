'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const cases={rat:['ratfocus','ratslip'],ox:['oxbastion','oxvital'],rabbit:['hareleap','haredew'],sheep:['ramregen','ramrest'],rooster:['hawkmark','hawkneedle'],pig:['jadehoard','pathscroll'],tiger:['tigerforce','tigerfury','tigersunder']};
  cases.snake=['moultslip','fangvenom','twinmiasma'];
  cases.horse=['voltshoe','stormcleave','firstgallop'];
  cases.monkey=['simianfocus','giltpillar','lotdraw'];
  cases.dog=['houndguard','softward','lastember','thornreturn'];
  cases.dragon=['prismcoil','wyrmscale','pierceheart','jadeclutch'];
  for(const [i,id] of Object.keys(cases).entries()){
   const [width,height]=[[1280,800],[390,844],[844,390]][i%3];
   const p=await b.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   try{
    await fresh(p,'護法真君');await field(p);
    await p.evaluate(async id=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     initCompanionSystem();
     gameState.companions.owned=[{id,level:1,exp:0}];gameState.companions.active=id;
     const draw=PixelCompanionArt.draw,play=window.playSound;
     window.audioLog=[];window.playSound=(k,...args)=>{audioLog.push(k);return play(k,...args)};
     PixelCompanionArt.draw=(c,m,...rest)=>{window.ally=m;return draw(c,m,...rest)};
     if(!PixelBattle.encounter())throw Error('encounter');
    },id);
    await p.clock.runFor(id==='dragon'?5300:3700);
    await p.evaluate(id=>{
     if(!window.ally)throw Error('no active companion '+id);
     const emit=skillIndex=>PixelBattleVfx.emit({kind:'companion',ownerId:id,skillIndex});
     if(id==='sheep'){
      if(!audioLog.includes('dungeon_ramregen'))emit(0);
      if(!audioLog.includes('dungeon_ramrest'))emit(1);
     }else if(id==='rabbit'){
      if(!audioLog.includes('dungeon_haredew'))emit(1);
     }else if(id==='snake'){
      audioLog=audioLog.filter(k=>!['dungeon_fangvenom','dungeon_twinmiasma'].includes(k));
      emit(0);PixelBattleVfx.companion(getActiveCompanion(),'毒素攻擊');
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
       emit(0);emit(2);PixelBattleVfx.companion(getActiveCompanion(),'毒素加倍');
      }));
     }else if(id==='horse'){
      if(!audioLog.includes('dungeon_firstgallop'))emit(2);
     }else if(id==='monkey'){
      gameState.player.companionBuffs=[{name:'隨機增益：防禦',stat:'def',remainingTurns:3}];
      if(!audioLog.includes('dungeon_lotdraw'))emit(2);
     }else if(id==='dog'){
      PixelBattleVfx.companion(getActiveCompanion(),'死亡抵抗觸發');
      if(!audioLog.includes('dungeon_thornreturn'))PixelBattleVfx.companion(getActiveCompanion(),'鐵衛犬反傷');
     }else emit(0);
    },id);
    await p.clock.runFor(1700);
    const log=await p.evaluate(()=>({sounds:audioLog,marks:Array.from(ally.casts.keys())}));
    assert.deepEqual(errors,[]);
    for(const name of cases[id])assert.equal(log.sounds.filter(k=>k==='dungeon_'+name).length,1,id+' '+name+' '+log.sounds);
    assert.ok(!log.sounds.includes('spirit_jade'));
    assert.equal(log.marks.length,({sheep:0,rabbit:1,snake:1,horse:2,dog:2})[id]??cases[id].length);
    if(id==='monkey'){
     await p.evaluate(()=>gameState.player.companionBuffs=[]);
     await p.clock.runFor(100);
     assert.equal(await p.evaluate(()=>ally.casts.size),2);
    }
    console.log(id,width,log.marks.length);
   }finally{await p.close()}
  }
 }finally{await b.close()}
})()
