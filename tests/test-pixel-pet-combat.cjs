'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {field}=require('./pixel-encounter-helpers.cjs');

async function run(browser,id,index,attack,width=1280,height=800){
 const p=await browser.newPage({viewport:{width,height}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:8322');
  await p.click('#po-film-skip');await p.click('#new-game-btn');
  await p.fill('#character-name','靈獸試煉');
  await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
  await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();
  await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.evaluate(()=>PixelBattleVfx.ready);
  await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));
  await field(p);
  await p.evaluate(({id,index,attack})=>{
   initPetSystem();
   const pet=PETS[id],player=gameState.player;
   gameState.pets.collection=[{...pet,stats:{...pet.baseStats},instanceId:1,level:1,exp:0,expToNext:1000,baseId:id}];
   gameState.pets.equipped=1;
   player.skills=['bu-qu-yi-zhi'];
   player.equipment.weapon={id:'pet-test',name:'試煉兵器',type:'weapon',level:1,rarity:'common',atk:1,hp:10000};
   recalculateStats();player.hp=player.maxHp;
   const gen=generateEnemy;
   generateEnemy=function(...args){
    const enemy=gen(...args);
    enemy.hp=enemy.maxHp=50000;enemy.atk=attack;enemy.speed=player.speed;enemy.def=17;enemy.dodge=0;enemy.affixes=[];
    // Isolate incoming hits from random buffs, control and charge skills.
    for(const skill of enemy.skillRuntime.skillIds)enemy.skillRuntime.cooldowns[skill]=8;
    return enemy;
   };
   const init=MonsterBattleSkillBridge.copyInitialAtbState;
   MonsterBattleSkillBridge.copyInitialAtbState=value=>({...init(value),player:65,enemy:0});
   const combat=battle;
   battle=(enemy,onVictory,onDefeat,options={})=>combat(enemy,onVictory,onDefeat,{...options,rng:()=>.18});
   // Keep the real skills and their indices. Allow just the selected skill on the opening turn.
   const ready=buildBridge.getReadyPetSkills.bind(buildBridge);
   let first=true;
   buildBridge.getReadyPetSkills=pet=>{
    const list=ready(pet).filter(s=>first&&s===pet.skills[index]);
    first=false;
    return list;
   };
   window.trace={rounds:[],hits:[],casts:[],incoming:[],audio:[],max:player.maxHp};
   const emit=PixelBattleVfx.emit,sound=window.playSound;
   PixelBattleVfx.emit=e=>{if(e.kind==='pet'&&e.skillIndex!=null)trace.casts.push(e.skillIndex);return emit(e)};
   window.playSound=(k,...args)=>{if(k.startsWith('dungeon_pet')||k==='dungeon_dualsalvo')trace.audio.push(k);return sound(k,...args)};
   const update=updateEnemyHP;
   let previous=50000;
   updateEnemyHP=(hp,max,source)=>{
    if(source==='pet'&&!trace.casts.length)trace.hits.push([previous,hp]);
    previous=hp;
    return update(hp,max,source);
   };
   const absorb=absorbClassShieldDamage;
   absorbClassShieldDamage=amount=>{
    const out=absorb(amount);
    trace.incoming.push([amount,out.remainingDamage]);
    return out;
   };
   const refresh=PixelBattle.refreshStatus;
   PixelBattle.refreshStatus=(enemy,info)=>{
    const out=refresh(enemy,info);
    if(info?.actor&&info.round!=null)trace.rounds.push({actor:info.actor,tag:PixelBattleStatusUI.snapshot.actors[0]?.statuses.find(x=>x.id.startsWith("petShield:"))?.label,hp:player.hp,enemy:enemy.hp,def:enemy.def,shield:player.shield,pet:player.classShields?.shield_generator||0,turns:player.petShieldTurns||0});
    return out;
   };
  },{id,index,attack});
  assert.ok(await p.evaluate(()=>PixelBattle.encounter()));
  await p.clock.runFor(100);
  await p.locator('.atb-auto').click();
  await p.clock.resume();
  await p.waitForFunction(n=>trace.casts.length&&trace.rounds.filter(r=>r.actor==='enemy').length>=n,id==='assault_mech'?0:attack>1000?1:2,{timeout:120000});

  const trace=await p.evaluate(()=>({...window.trace,logs:[...document.querySelectorAll('#pb-screen li')].map(n=>n.textContent).slice(-6)}));
  console.log(id,index,JSON.stringify({hits:trace.hits,max:trace.max,shield:trace.rounds.filter(x=>x.tag||x.actor==='enemy').map(x=>[x.pet,x.turns,x.hp]),incoming:trace.incoming,audio:trace.audio}));
  const expected=await p.evaluate(({index,def})=>{
   const pet=getEquippedPet(),player=gameState.player;
   const raw=CombatBalance.calculateDamage(pet.stats.atk*(index?1:.7),def,0,1);
   return CombatTurnRuntime.scaleOutgoingDamage(Math.floor(raw*PLAYER_PROGRESSION_BALANCE.petCombatScale),CLASSES[player.class],player.level);
  },{id,index,def:trace.rounds[0].def});
  assert.deepEqual(errors,[]);
  assert.deepEqual(trace.casts,[index]);
  assert.deepEqual(trace.audio,[id==='assault_mech'?(index?'dungeon_dualsalvo':'dungeon_pettrijade'):id==='genesis_core'?'dungeon_petgenesislotus':'dungeon_petfortresswall']);
  if(id==='assault_mech'){
   assert.equal(trace.hits.length,index?2:3);
   for(const [before,after] of trace.hits)assert.equal(before-after,expected);
   assert.ok(trace.rounds.some(r=>r.enemy===trace.hits.at(-1)[1]));
  }else{
   const cap=Math.floor(trace.max*.3),start=trace.rounds.find(r=>r.turns===2);
   assert.equal(start?.pet,cap);
   assert.match(start.tag,/敵方剩 2 次出手/);
   const enemies=trace.rounds.filter(r=>r.actor==='enemy');
   const [incoming,spill]=trace.incoming[0];
   assert.ok(incoming>0);
   if(attack>1000){
    assert.ok(incoming>cap);
    assert.equal(spill,incoming-cap);
    assert.equal(enemies[0].pet,0);
    assert.equal(enemies[0].turns,0);
    assert.ok(enemies[0].hp<start.hp);
   }else{
    assert.equal(spill,0);
    assert.equal(enemies[0].hp,start.hp);
    assert.equal(enemies[0].pet,cap-incoming);
    assert.equal(enemies[0].turns,1);
    assert.equal(enemies[1].turns,0);
    assert.equal(enemies[1].pet,0);
    assert.equal(enemies[1].hp,start.hp);
   }
  }
  return trace;
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch();
 try{
  await run(browser,'fortress_golem',1,300,390,844);
  await run(browser,'genesis_core',1,4800,844,390);
  await run(browser,'assault_mech',0,100);
  await run(browser,'assault_mech',1,100);
 }finally{await browser.close()}
})()
