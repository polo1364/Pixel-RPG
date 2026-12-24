'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');
const pets={
 drake_hatchling:['cindersnap'],wyvern:['wyrmjet','roarbreak'],
 elder_dragon:['lavabreak','talonpress'],dragon_god:['solarshower','regalbind','zenithvoid'],
 scout_drone:['petirisray'],assault_mech:['pettrijade','dualsalvo'],
 fortress_golem:['petfortressmortar','petfortresswall'],
 genesis_core:['petgenesisorbit','petgenesislotus','petgenesisdawn'],
 void_gazer:['petvoidpupil'],
 shadow_stalker:['petstalkambush','petstalksiphon'],
 abyss_lord:['petabyssundertow','petabyssfetters'],
 chaos_singularity:['petchaosripples','petchaosprism','petchaosimplosion'],
};
(async()=>{
 const browser=await chromium.launch();
 try{
  const sizes=[[1280,800],[390,844],[844,390]];
  for(const [screen,[width,height]] of sizes.entries()){
   const p=await browser.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   try{
    await fresh(p,'護法真君');await field(p);
    await p.evaluate(async ()=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     const draw=PixelCompanionArt.drawPet,play=window.playSound;
     window.testLog={sounds:[],frames:{}};
     window.playSound=(key,...args)=>{testLog.sounds.push(key);return play(key,...args)};
     PixelCompanionArt.drawPet=(c,clip,t,...args)=>{
      draw(c,clip,t,...args);
      if(t>.48&&clip.member.anchor)testLog.frames[clip.effect.key]=clip.petSkill.sound;
     };
     if(!PixelBattle.encounter())throw Error('encounter');
    });
    await p.clock.runFor(1300);
    await p.evaluate(()=>{window.testEnemy=structuredClone(gameState.activeEncounter.enemySnapshot);cancelActiveBattle()});
    for(const [i,[id,names]] of Object.entries(pets).entries()){
     if(i%sizes.length!==screen)continue;
     await p.evaluate(id=>{
      PixelBattleVfx.stop();
      gameState.pets={...gameState.pets,equipped:1,collection:[{instanceId:1,baseId:id,skills:[],stats:{atk:1}}]};
      PixelBattle.begin(structuredClone(testEnemy));
     },id);
     await p.clock.runFor(120);
     for(const [index,name] of names.entries()){
      await p.evaluate(({id,index})=>{
       if(!PixelBattleVfx.emit({kind:'pet',ownerId:id,skillIndex:index}))throw Error('emit '+id);
       playPetSkillSound(getEquippedPet(),index);
      },{id,index});
      await p.clock.fastForward(620);
      await p.clock.runFor(50);
      const log=await p.evaluate(()=>testLog);
      assert.deepEqual(errors,[]);
      assert.equal(log.frames['pet/'+id+'/'+index],'dungeon_'+name);
      assert.equal(log.sounds.filter(k=>k==='dungeon_'+name).length,1);
      assert.ok(!log.sounds.some(k=>['spirit_mecha','spirit_dragon','spirit_void'].includes(k)));
     }
     console.log(id,width,names.length);
    }
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})();
