'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');
const effects=require('../assets/battles/skill-preview/catalog.json').effects.filter(e=>['po-jun-jian-jue','kai-shan-zhan','zhui-hun-ci','san-cai-lian-zhan','zhu-xie-yi-ji','xue-sha-zhan','lie-yan-jian-qi','han-shuang-feng-mai','jing-lei-jue','qing-mu-chan-shen','hou-tu-zhen-ji','wu-xing-lun-zhuan','hui-chun-shu','jin-gang-hu-ti','qing-xin-jue','xuan-jia-fan-zhen','ji-feng-bu','ning-shen-jue','po-jia-zhou','zhen-hun-yin','qu-san-jue','ni-ming-jue','jie-shi-fan-ji','tai-xu-gui-yi'].includes(e.id));
(async()=>{
 const browser=await chromium.launch();
 try{
  const samples=new Set();
  // 預設每招抽一個職業（職業逐招輪替），完整 216 組要近一小時，加 --full 才全跑。
  const full=process.argv.includes('--full'),ids=[...new Set(effects.map(e=>e.id))],owners=[...new Set(effects.map(e=>e.owner))];
  for(const [i,e] of effects.entries()){
   if(!full&&e.owner!==owners[ids.indexOf(e.id)%owners.length])continue;
   const [width,height]=[[1280,800],[390,844],[844,390]][i%3];
   const p=await browser.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(10000);
   await fresh(p,e.owner);await field(p);
   if(e.id==='jing-lei-jue'||e.id==='zhen-hun-yin')await p.evaluate(bonus=>{
    const shared=window.SharedSkillSystem;
    window.SharedSkillSystem={...shared,resolveActiveSkill(skill,context){
     return shared.resolveActiveSkill(skill,{...context,rng:()=>bonus?0:.999});
    }};
   },i%2===0);
   if(e.id==='wu-xing-lun-zhuan')await p.evaluate(index=>{
    const shared=window.SharedSkillSystem;
    window.SharedSkillSystem={...shared,rollWheelElement:()=>shared.rollWheelElement(()=>index/5),
     resolveActiveSkill(skill,context){
      const result=shared.resolveActiveSkill(skill,context);
      if(skill.id==='wu-xing-lun-zhuan')window.resolvedElement=result.effects[0].element;
      return result;
     }};
   },i%5);
   await p.evaluate(async ([id,purge])=>{
    await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
    const generate=generateEnemy;
    generateEnemy=r=>window.testEnemy=Object.assign(generate(r),{...(id==="qu-san-jue"?{buffs:purge?[{id:"a"},{id:"b"}]:[]}:{}),hp:50000,maxHp:50000,atk:1,speed:35,def:0,dodge:0});
    gameState.player.skills=[id];
    if(!PixelBattle.encounter())throw Error('encounter');
    gameState.player.sharedActiveCombat.selected=[id];
    window.passes=[];
    const draw=PixelDungeonArt.draw;
    PixelDungeonArt.draw=function(c,clip,front,...args){
     if(clip.effect?.id===id)passes.push(front);
     return draw(c,clip,front,...args);
    };
   },[e.id,i%2===0]);
   for(let j=0;j<150&&!await p.isEnabled('[data-command=skill]');j++)await p.clock.runFor(120);
   if(e.id==='hui-chun-shu'||e.id==='qing-xin-jue'||e.id==='ni-ming-jue')await p.evaluate(id=>{
    const player=gameState.player;
    player.hp=Math.floor(player.maxHp*(id==='ni-ming-jue'?.2:.4));
    window.hpBeforeHeal=player.hp;
    if(id==='qing-xin-jue')player.debuffs=[{id:'first'},{id:'second'}];
   },e.id);
   if(e.id==='jie-shi-fan-ji')await p.evaluate(capped=>{
    const player=gameState.player;
    player.lastDamageTaken=capped?player.atk*5:1;
   },i%2===0);
   if(e.id==='tai-xu-gui-yi')await p.evaluate(n=>{
    gameState.player.buffs=Array.from({length:n},(_,i)=>({id:'test'+i,duration:4}));
   },i%5);
   await p.click('[data-command=skill]');
   await p.click('[data-skill='+e.id+']');
   const hit=await p.evaluate(key=>PixelBattleVfx.sharedArt(key).hit,e.key);
   if(e.id==='hui-chun-shu'||e.id==='qing-xin-jue'||e.id==='ni-ming-jue'){
    await p.clock.runFor(Math.round(hit*1000)-90);
    assert(await p.evaluate(()=>gameState.player.hp===window.hpBeforeHeal));
    if(e.id==='qing-xin-jue')assert.equal(await p.evaluate(()=>gameState.player.debuffs.length),2);
    await p.clock.runFor(270);
    if(e.id==='qing-xin-jue')assert.deepEqual(await p.evaluate(()=>gameState.player.debuffs.map(d=>d.id)),['second']);
    assert(await p.evaluate(()=>gameState.player.hp>window.hpBeforeHeal));
   }else await p.clock.runFor(Math.round(hit*1000)+180);
   const result=await p.evaluate(key=>{
    const move=PixelATB.current.move,art=PixelBattleVfx.sharedArt(key,move?.command.wheelElement);
    const sound=move?.command.purge===false?art.impactSound:art.sound;
    return {contact:move?.contact,resolved:move?.resolved,count:PixelAudio.getSnapshot().playedTypes[sound],
     layers:passes.includes(true)&&passes.includes(false),sound};
   },e.key);
   console.log(e.owner,width,result);
   assert.deepEqual(errors,[]);
   assert.equal(result.contact,Math.round(hit*1000));
   assert(result.resolved&&result.layers);
   assert.equal(result.count,1);
   if(e.id==='lie-yan-jian-qi'){
    await p.clock.runFor(1150);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,flame=atb.activeFlame(performance.now());
     if(!flame)return false;
     flame.burn.duration=1;
     if(atb.activeFlame(5000)?.remaining!==1)return false;
     flame.burn.duration=0;
     return !atb.activeFlame(5100);
    }));
   }
   if(e.id==='han-shuang-feng-mai'){
    await p.clock.runFor(930);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
     if(!atb.activeFrost()||SharedSkillSystem.getGaugeSpeedMultiplier(state,'enemy')!==.85)return false;
     SharedSkillSystem.completeGaugeAction(state,'enemy');
     return !atb.activeFrost()&&SharedSkillSystem.getGaugeSpeedMultiplier(state,'enemy')===1;
    }));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='zhen-hun-yin'){
    assert.equal(await p.evaluate(()=>PixelATB.current.move.command.gaugeCut),i%2===0);
   }
   if(e.id==='jing-lei-jue'){
    const echo=await p.evaluate(key=>{
     const art=PixelBattleVfx.sharedArt(key);
     return [PixelATB.current.move.command.bonusLightning,PixelAudio.getSnapshot().playedTypes[art.echo]||0];
    },e.key);
    assert.deepEqual(echo,i%2===0?[true,1]:[false,0]);
   }
   if(e.id==='qing-mu-chan-shen'){
    await p.clock.runFor(950);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
     const enemy={atk:1};
     if(atb.activeVines()?.penalty.actions!==2)return false;
     SharedSkillSystem.completeEnemyAction(state,enemy);
     if(atb.activeVines()?.penalty.actions!==1)return false;
     SharedSkillSystem.completeEnemyAction(state,enemy);
     return !atb.activeVines()&&!state.enemyAttackDown;
    }));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='po-jia-zhou'){
    await p.clock.runFor(950);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
     const enemy={def:0};
     if(atb.activeFracture()?.penalty.actions!==2)return false;
     SharedSkillSystem.completeEnemyAction(state,enemy);
     if(atb.activeFracture()?.penalty.actions!==1)return false;
     SharedSkillSystem.completeEnemyAction(state,enemy);
     return !atb.activeFracture()&&!state.enemyDefenseDown;
    }));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='hou-tu-zhen-ji'||e.id==='jin-gang-hu-ti'){
    await p.clock.runFor(1040);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,player=gameState.player;
     if(!atb.activeShield())return false;
     player.classShields={guardian_aegis:5};
     player.shield=6;
     if(atb.activeShield()?.remaining!==1)return false;
     player.shield=5;
     if(atb.activeShield())return false;
     player.shield=10;
     return !atb.activeShield();
    }));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='wu-xing-lun-zhuan'){
    const element=['fire','ice','thunder','wood','earth'][i%5];
    assert.equal(await p.evaluate(()=>window.resolvedElement),element);
    assert(result.sound.endsWith('-'+element));
   }
   if(e.id==='xuan-jia-fan-zhen'){
    await p.clock.runFor(940);
    for(let j=0;j<2;j++){
     assert(await p.evaluate(j=>{
      const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
      const guard=state.reactiveGuard,mark=atb.activeReactive();
      if(!mark||guard!==mark.guard||guard.hits!==2-j)return false;
      const hit=SharedSkillSystem.resolvePlayerIncomingHit(state,200);
      atb.guardHit(guard,hit.reflectDamage);
      return guard.hits===1-j&&mark.lastCounter===(j===1)&&
       PixelAudio.getSnapshot().playedTypes[mark.art.responses[j]]===1;
     },j));
     await p.clock.runFor(595);
    }
    assert(await p.evaluate(()=>!PixelATB.current.activeReactive()));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='ji-feng-bu'){
    await p.clock.runFor(950);
    assert(await p.evaluate(success=>{
     const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
     const buff=state.dodgeBuff;
     if(!buff||atb.activeWind()?.buff!==buff||buff.hits!==1||buff.percent!==25)return false;
     const hit=SharedSkillSystem.resolvePlayerIncomingHit(state,100,()=>success?0:.99);
     atb.windCheck(buff,hit.dodged);
     return !state.dodgeBuff&&atb.activeWind()?.dodged===success;
    },i%2===0));
    await p.clock.runFor(520);
    assert(await p.evaluate(()=>!PixelATB.current.activeWind()));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='ning-shen-jue'){
    for(let j=0;j<160&&!await p.isEnabled('[data-command=attack]');j++)await p.clock.runFor(130);
    const strike=await p.evaluate(()=>{
     const mark=PixelATB.current.activeFocus();
     if(mark?.buff.actions!==1||mark.buff!==gameState.player.sharedSkillEffects.precisionBuff)throw Error('focus missing');
     return mark.art.strike;
    });
    await p.click('[data-command=attack]');
    await p.clock.runFor(1500);
    assert(await p.evaluate(sound=>!gameState.player.sharedSkillEffects.precisionBuff&&
     !PixelATB.current.activeFocus()&&PixelAudio.getSnapshot().playedTypes[sound]===1,strike));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='qu-san-jue'){
    assert.deepEqual(await p.evaluate(()=>[PixelATB.current.move.command.purge,testEnemy.buffs.map(b=>b.id)]),i%2===0?[true,['b']]:[false,[]]);
   }
   if(e.id==='ni-ming-jue'){
    await p.clock.runFor(950);
    assert(await p.evaluate(()=>{
     const atb=PixelATB.current,state=gameState.player.sharedSkillEffects;
     const mark=atb.activeWard(),buff=state.damageReduction;
     if(!mark||mark.buff!==buff||buff.hits!==1||buff.percent!==35)return false;
     const hit=SharedSkillSystem.resolvePlayerIncomingHit(state,100);
     atb.wardHit(buff);
     return hit.damage===65&&!state.damageReduction&&PixelAudio.getSnapshot().playedTypes[mark.art.ward]===1;
    }));
    await p.clock.runFor(570);
    assert(await p.evaluate(()=>!PixelATB.current.activeWard()));
    assert.deepEqual(errors,[]);
   }
   if(e.id==='jie-shi-fan-ji'){
    assert.equal(await p.evaluate(()=>PixelATB.current.move.command.counterCapped),i%2===0);
   }
   if(e.id==='tai-xu-gui-yi'){
    assert.equal(await p.evaluate(()=>PixelATB.current.move.command.unityCount),i%5);
   }
   samples.add(result.sound);
   await p.close();
  }
  assert.equal(samples.size,full?216:ids.length);
 }finally{await browser.close()}
})();
