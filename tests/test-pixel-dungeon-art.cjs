'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const catalog=require('../assets/battles/skill-preview/catalog.json');
const wildCast={
 "boss-abyss-01": "終焉魔尊",
 "boss-abyss-02": "終焉魔尊",
 "boss-abyss-03": "終焉魔尊",
 "boss-abyss-04": "終焉魔尊",
 "boss-abyss-05": "終焉魔尊",
 "boss-abyss-06": "終焉魔尊",
 "boss-abyss-07": "終焉魔尊",
 "boss-abyss-08": "終焉魔尊",
 "boss-realm-01": "仙庭遺皇",
 "boss-realm-02": "仙庭遺皇",
 "boss-realm-03": "仙庭遺皇",
 "boss-realm-04": "仙庭遺皇",
 "boss-realm-05": "仙庭遺皇",
 "boss-realm-06": "仙庭遺皇",
 "boss-realm-07": "仙庭遺皇",
 "boss-realm-08": "仙庭遺皇",
 "boss-cavern-01": "洞府巡守",
 "boss-cavern-02": "洞府巡守",
 "boss-cavern-03": "洞府巡守",
 "boss-cavern-04": "洞府巡守",
 "boss-cavern-05": "洞府巡守",
 "boss-cavern-06": "洞府巡守",
 "boss-cavern-07": "洞府巡守",
 "boss-cavern-08": "洞府巡守",
 "region-elite-14-skill": "天罰化身",
 "region-elite-15-skill": "死亡魔尊",
 "region-elite-16-skill": "水行魔尊",
 "boss-mountain-01": "天域雲鹿",
 "boss-mountain-02": "天域雲鹿",
 "boss-mountain-03": "天域雲鹿",
 "boss-mountain-04": "天域雲鹿",
 "boss-mountain-05": "天域雲鹿",
 "boss-mountain-06": "天域雲鹿",
 "boss-mountain-07": "天域雲鹿",
 "boss-mountain-08": "天域雲鹿",
 "region-normal-31-skill": "暗影魔尊",
 "region-normal-32-skill": "水行妖獸",
 "region-elite-01-skill": "雷部龍裔",
 "region-elite-02-skill": "靈泉守護者",
 "region-elite-03-skill": "黑風刀客",
 "region-elite-04-skill": "雲闕劍侍",
 "region-elite-05-skill": "天罡風伯",
 "region-elite-06-skill": "火域守護者",
 "region-elite-07-skill": "劍士・妖王",
 "region-elite-08-skill": "符紋石偶",
 "region-elite-09-skill": "虛空掠奪者",
 "region-elite-10-skill": "神律執行者",
 "region-elite-11-skill": "法師・守護者",
 "region-elite-12-skill": "陰煞夜叉",
 "region-elite-13-skill": "烈焰魔尊",
 "region-normal-16-skill": "流寇箭手",
 "region-normal-17-skill": "玄石妖狼",
 "region-normal-18-skill": "刺客・試煉者",
 "region-normal-19-skill": "亡骨巫師",
 "region-normal-20-skill": "回聲岩蝠",
 "region-normal-21-skill": "石殼蠍",
 "region-normal-22-skill": "山賊斥候",
 "region-normal-23-skill": "斷崖石衛",
 "region-normal-24-skill": "流寇箭手",
 "region-normal-25-skill": "鎖魂骨犬",
 "region-normal-26-skill": "刺客・妖王",
 "region-normal-27-skill": "腐骨骷髏",
 "region-normal-28-skill": "燼土戰偶",
 "region-normal-29-skill": "斷層巨蜥",
 "region-normal-30-skill": "流寇箭手",
 "spirit-slime-spit": "靈脈甲蟲",
 "region-normal-02-skill": "尋寶鼠",
 "region-normal-03-skill": "回聲岩蝠",
 "region-normal-04-skill": "混沌霧妖",
 "region-normal-05-skill": "山賊斥候",
 "region-normal-06-skill": "流寇箭手",
 "region-normal-07-skill": "鐵鬃野狼",
 "region-normal-08-skill": "靈脈甲蟲",
 "region-normal-09-skill": "玄鐵甲蟲",
 "region-normal-10-skill": "玄石妖狼",
 "region-normal-11-skill": "刺客・試煉者",
 "region-normal-12-skill": "霞林火靈",
 "region-normal-13-skill": "礦脈傀儡",
 "region-normal-14-skill": "腐骨骷髏",
 "region-normal-15-skill": "洞府巡守"
};
const regional=[
 "special-immortal-01","special-immortal-02","special-immortal-03","special-immortal-04","special-immortal-05","special-immortal-06","special-immortal-07","special-immortal-08","special-immortal-09","special-immortal-10","special-immortal-11","special-immortal-12",
 "special-eternal-01","special-eternal-02","special-eternal-03","special-eternal-04","special-eternal-05","special-eternal-06","special-eternal-07","special-eternal-08","special-eternal-09","special-eternal-10","special-eternal-11","special-eternal-12",
 "special-void-01","special-void-02","special-void-03","special-void-04","special-void-05","special-void-06","special-void-07","special-void-08","special-void-09","special-void-10","special-void-11","special-void-12",
 "special-rage-01","special-rage-02","special-rage-03","special-rage-04","special-rage-05","special-rage-06","special-rage-07","special-rage-08","special-rage-09","special-rage-10","special-rage-11","special-rage-12",
 ...Object.keys(wildCast),
 "nether-earth-corpse-general-cleave", "nether-soul-reaper-scythe", "nether-soul-reaper-seal", "nether-bone-mage-bolt", "nether-bone-mage-ward", "nether-underworld-judge-gavel", "nether-underworld-judge-sentence", "nether-soul-stealing-general-lance", "nether-soul-stealing-general-chain", "nether-soul-stealing-general-command", "nether-emperor-wraith-edict", "nether-emperor-wraith-charge", "nether-emperor-wraith-barrier", "nether-emperor-wraith-judgment", "nether-emperor-wraith-revive",
 "scarlet-crimson-feather-marquis-lance", "scarlet-crimson-feather-marquis-storm", "scarlet-crimson-feather-marquis-rally", "scarlet-burning-sky-vermilion-plunge", "scarlet-burning-sky-vermilion-charge", "scarlet-burning-sky-vermilion-shield", "scarlet-burning-sky-vermilion-prison", "scarlet-burning-sky-vermilion-renewal", "nether-ghostflame-wisp-bolt", "nether-rotted-skeleton-slash", "nether-river-crow-peck", "nether-soul-eater-flame-burn", "nether-chain-bone-hound-rend", "nether-yinsha-yaksha-strike", "nether-tomb-beetle-bite",
 "scarlet-flame-fox-pounce", "scarlet-vine-serpent-coil", "scarlet-forest-fire-spirit-bolt", "scarlet-striped-spider-venom", "scarlet-ember-bird-dive", "scarlet-tree-parasite-sap", "scarlet-fireleaf-sprite-pollen", "scarlet-lava-lizard-breath", "scarlet-burning-python-strike", "scarlet-burning-python-coil", "scarlet-redmist-treant-smash", "scarlet-redmist-treant-bark", "scarlet-venomfire-priest-bolt", "scarlet-venomfire-priest-hex",
 "azure-chief-blade-raid", "azure-bandit-volley", "azure-blackwind-rally", "azure-greenhorn-charge", "azure-ridge-barrier", "azure-rockfall-barrage", "azure-earthpulse-renewal", "blackstone-iron-counter", "blackstone-crystal-thread", "blackstone-earthfire-sting", "blackstone-oreplate-fortification", "blackstone-resonance-shock", "blackstone-obsidian-splash", "blackstone-rune-bolt", "blackstone-fault-tail", "blackstone-rift-armor", "blackstone-magnetic-crush", "blackstone-weapon-pull", "blackstone-rune-thunder", "blackstone-seal-prison", "blackstone-shell-ram", "blackstone-obsidian-rebound", "blackstone-strata-ward", "blackstone-vein-roar", "blackstone-crystal-dragon-charge", "blackstone-deepvein-armor", "blackstone-geomagnetic-prison", "blackstone-core-regeneration",
 "azure-mountain-roar","blackstone-stonefang-rush","azure-herb-kick", "azure-mossstone-smash", "azure-shadow-pounce", "azure-vine-snare", "azure-ambush-cleave", "azure-cloudpiercer-arrow", "azure-ironmane-rend", "azure-vein-spit", "azure-clifffall-crush", "azure-cliff-bulwark", "azure-blackwind-flash", "azure-gale-cleave", "azure-pineroot-prison", "azure-ancient-sap-renewal"];
const effects=catalog.effects.filter(e=>e.category==='monster'&&(regional.includes(e.id)||/^element-[1-5]-/.test(e.id)||/^dungeon-(0[1-9]|1[0-9]|2[0-5])-/.test(e.id)));
assert.equal(effects.length,351);
async function check(browser,width,height){
 const page=await browser.newPage({viewport:{width,height}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 try{
  await fresh(page,'劍仙真君');
  await field(page);
  await page.evaluate(async()=>{
   await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
   await PixelBattleCharacterArt.sprite(gameState.player.class).decode();
   if(!PixelBattle.encounter())throw Error('encounter');
   window.drawn=[];
   const draw=PixelDungeonArt.draw;
   PixelDungeonArt.draw=function(ctx,p,front,t,...args){
    drawn.push([p.effect.id,front,Math.round(t-p.start)]);
    return draw(ctx,p,front,t,...args);
   };
  });
  await page.clock.runFor(150);
  const refined=await page.evaluate(()=>PixelRefinedArt.ids.filter(id=>PixelDungeonArt.route(id).paint===PixelRefinedArt.paint));
  assert.equal(refined.length,25);
  const pair=await page.evaluate(()=>PixelRefinedArt.ids.filter(id=>PixelDungeonArt.route(id).paint===PixelRefinedArt.drawPair));
  assert.deepEqual(pair,['element-4-4-02','element-3-3-03']);
  const sources=new Set();
  for(const effect of effects){
   const result=await page.evaluate(async e=>{
    const name=e.castName||e.owner.replace(/^火行(?=妖獸|妖王|魔尊)/,'烈焰').replace(/^土行(?=妖獸|妖王|魔尊)/,'大地');
    const record=PixelMonsterArt.records.find(a=>a.name===name);
    const original=MonsterSkillSystem;
    const runtime=original.createRuntime({monsterName:e.owner,skillIds:[e.id]});
    const enemy={name,baseName:name,id:record.id,catalogId:e.castName?undefined:record.id,catalogMonsterName:e.owner,level:10,atk:100,def:10,hp:500,maxHp:1000,skillRuntime:runtime};
    PixelBattle.begin(enemy);
    const image=document.querySelector('.pb-figure img');
    if(image?.src)await image.decode();
    drawn.length=0;
    try{
     window.MonsterSkillSystem={...original,chooseAction:()=>({type:'skill',skillId:e.id})};
     const context={player:{hp:500,maxHp:1000,def:0,shield:0},runtime,atbState:{player:0,enemy:0},rng:()=>.5,playerActionCounter:0};
     MonsterBattleSkillBridge.performEnemyAction(enemy,context);
     if(PixelDungeonArt.route(e.id).counterAt){
      window.triggerCounter=()=>MonsterBattleSkillBridge.resolveEnemyCounterStance(enemy,context.player,context);
     }
     if(e.template==='charge'){
      if(PixelBattleVfx.lastEffect.target!=='enemy'||PixelAudio.getSnapshot().playedTypes[PixelDungeonArt.route(e.id).sound])throw Error('charge entry');
      runtime.charging.responseRecorded=true;
      MonsterBattleSkillBridge.performEnemyAction(enemy,{...context,playerActionCounter:1});
      if(PixelAudio.getSnapshot().playedTypes[PixelDungeonArt.route(e.id).sound]!==1)throw Error('charge release');
     }
    }finally{window.MonsterSkillSystem=original}
    const {lastSource,playedTypes}=PixelAudio.getSnapshot();
    return {source:lastSource,last:PixelBattleVfx.lastEffect,count:playedTypes[lastSource.type]};
   },{...effect,castName:wildCast[effect.id]});
   // 開戰同一瞬間就出招時，音效會邊載入邊補播；等原音到位再核對。
   await page.waitForFunction(id=>PixelAudio.getSnapshot().lastSource?.type===PixelDungeonArt.route(id).sound,effect.id,{timeout:5000});
   Object.assign(result,await page.evaluate(()=>{const {lastSource,playedTypes}=PixelAudio.getSnapshot();return {source:lastSource,count:playedTypes[lastSource.type]};}));
   assert.equal(result.last.key,effect.key);
   assert.equal(result.last.target,effect.target);
   assert.equal(result.source.mode,'sample');
   assert.match(result.source.source,/audio\/dungeon\//);
   sources.add(result.source.source);
   const hit=await page.evaluate(id=>PixelDungeonArt.route(id).hit,effect.id);
   await page.clock.fastForward(Math.floor(hit*1000)-30);
   await page.clock.runFor(70);
   const layers=await page.evaluate(id=>drawn.filter(([key])=>key===id).map(v=>v[1]),effect.id);
   assert(layers.includes(false)&&layers.includes(true),effect.id);
   if(process.env.B01_SHOTS)await page.screenshot({path:'tmp/dungeon-'+width+'-'+effect.id+'.png'});
   await page.clock.fastForward(3200);
   await page.clock.runFor(50);
   if(effect.lifecycle&&effect.template!=='charge'){
    const state=await page.evaluate(({e,type})=>{
     const event={monsterId:e.ownerId,skillId:e.id,stableKey:'monster:'+e.ownerId+':'+e.id};
     PixelBattleVfx.monster({...event,phase:'enter',persistent:true});
     const held=drawn.some(([key,front,ms])=>key===e.id&&front&&ms>3000);
     const count=PixelAudio.getSnapshot().playedTypes[type];
     if(PixelDungeonArt.route(e.id).counterAt){
      window.triggerCounter();
      window.triggerCounter();
      if(PixelAudio.getSnapshot().playedTypes[type]!==count+1)throw Error('counter must release once');
     }else PixelBattleVfx.monster({...event,phase:'exit'});
     return {held,count};
    },{e:effect,type:result.source.type});
    assert.deepEqual(state,{held:true,count:result.count},effect.id);
    if(['dungeon-14-03','blackstone-iron-counter','blackstone-obsidian-rebound','region-normal-09-skill','region-normal-21-skill','region-elite-07-skill','boss-cavern-08','special-eternal-05'].includes(effect.id)){
     assert.equal(await page.evaluate(()=>PixelBattleVfx.snapshot.playing),1);
     await page.clock.fastForward(1800);
     await page.clock.runFor(50);
    }
   }
   assert.equal(await page.evaluate(()=>PixelBattleVfx.snapshot.playing),0,effect.id);
  }
  assert.equal(sources.size,351);
  assert.equal(await page.evaluate(()=>PixelDungeonArt.route('dungeon-26-01')),undefined);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'351 monster skills, samples, layers and persistent states');
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch();
 try{for(const [w,h] of [[1280,800],[390,844],[844,390]])await check(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
