'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const roles=['護法','狂戰','影殺','道法','鐵壁','劍仙','鏈甲','靈智','雲霄'];
  for(const [i,role] of roles.entries()){
   const [width,height]=[[1280,800],[390,844],[844,390]][i%3];
   const p=await b.newPage({viewport:{width,height}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   try{
    await fresh(p,role+'真君');await field(p);
    const sound=await p.evaluate(async i=>{
     await Promise.all([PixelBattleVfx.ready,PixelAudio.preload()]);
     gameState.player.skills=[];
     const pets=["drake_hatchling","wyvern","elder_dragon","dragon_god","scout_drone","assault_mech","fortress_golem","genesis_core","void_gazer","shadow_stalker","abyss_lord","chaos_singularity"];
     gameState.pets={...gameState.pets,equipped:1,collection:[{instanceId:1,baseId:pets[i]}]};
     if(!PixelBattle.encounter())throw Error('encounter');
     const cl=PixelBattleCharacterArt.get(gameState.player.class).id;
     const log=window.normalLog={frames:0,sounds:[]};
     const draw=PixelNormalArt.drawPlayer,play=window.playSound;
     PixelNormalArt.drawPlayer=(...args)=>{log.frames++;return draw(...args)};
     window.playSound=(k,...args)=>{log.sounds.push(k);return play(k,...args)};
     const enemies=["azure-herb-hare", "azure-moss-ape", "azure-treasure-rat", "azure-vine-sprite", "azure-bandit-scout", "azure-bandit-archer", "azure-iron-wolf", "azure-spirit-borer", "azure-cliff-guard", "azure-blackwind-swordsman", "azure-ancient-pine-spirit", "azure-blackwind-chief", "azure-greenhorn-king", "blackstone-iron-beetle", "blackstone-crystal-spider", "blackstone-shell-scorpion", "blackstone-stone-wolf", "blackstone-ore-golem", "blackstone-echo-bat", "blackstone-obsidian-slime", "blackstone-rune-construct",
       "blackstone-fault-lizard", "blackstone-magnet-golem", "blackstone-cavern-warden", "blackstone-shell-king", "blackstone-vein-dragon", "scarlet-flame-fox", "scarlet-vine-serpent", "scarlet-forest-fire-spirit", "scarlet-striped-spider", "scarlet-ember-bird", "scarlet-tree-parasite", "scarlet-fireleaf-sprite", "scarlet-lava-lizard", "scarlet-burning-python", "scarlet-redmist-treant",
       "scarlet-venomfire-priest", "scarlet-crimson-feather-marquis", "scarlet-burning-sky-vermilion", "nether-ghostflame-wisp", "nether-rotted-skeleton", "nether-river-crow", "nether-soul-eater-flame", "nether-chain-bone-hound", "nether-yinsha-yaksha", "nether-tomb-beetle", "nether-earth-corpse-general", "nether-soul-reaper", "nether-bone-mage", "nether-underworld-judge", "nether-soul-stealing-general",
       "nether-emperor-wraith", "celestial-cloud-wind-spirit", "celestial-thunder-falcon", "celestial-cloud-deer", "celestial-windblade-eagle", "celestial-thunderhorn-beast", "celestial-cloudstep-guard", "celestial-skywhale", "celestial-starwind-skiff", "celestial-wind-elder", "celestial-storm-warbird", "celestial-golden-patrol", "celestial-thunder-patrol-general", "celestial-sky-kunpeng", "tribulation-ember",
       "tribulation-sand-puppet", "tribulation-stela-wisp", "tribulation-lightning-shard", "tribulation-broken-immortal-arm", "tribulation-ash-golem", "tribulation-fallen-immortal-wisp", "tribulation-lightning-stone-beast", "tribulation-eternal-flame", "tribulation-ruin-foreman", "tribulation-fallen-immortal", "tribulation-fire-war-puppet", "tribulation-ancient-venerable", "stellar-sand-beast", "stellar-void-worm", "stellar-orbit-guard",
       "stellar-galaxy-whale", "stellar-meteor-hound", "stellar-rift-walker", "stellar-stardust-puppet", "stellar-void-raven", "stellar-gate-general", "stellar-void-raider", "stellar-xuanji-beast", "stellar-ferryman", "stellar-star-devourer", "void-court-remnant-soldier", "void-court-runaway-sword", "void-court-jade-puppet", "void-court-heaven-patrol", "void-court-treasure-fragment",
       "void-court-cloud-sword-attendant", "void-court-law-guard", "void-court-relic-attendant", "void-court-sky-general", "void-court-chaotic-furnace", "void-court-law-enforcer", "void-court-boundary-general", "void-court-relic-emperor", "nine-heavens-divine-soldier", "nine-heavens-thunder-drake", "nine-heavens-law-light", "nine-heavens-divine-tortoise", "nine-heavens-punishment-spear", "nine-heavens-feather-guard", "nine-heavens-cloud-dragon-envoy",
       "nine-heavens-rune-puppet", "nine-heavens-law-executor", "nine-heavens-golden-dragon-general", "nine-heavens-punishment-avatar", "nine-heavens-divine-guard", "nine-heavens-responsive-dragon", "chaos-young-beast", "chaos-outer-spirit", "chaos-ancient-shadow", "chaos-seaeye-squid", "chaos-faceless-traveler", "chaos-mist-demon", "chaos-rift-parasite", "chaos-ancient-remains", "chaos-evil-god-scion",
       "chaos-tide-lord", "chaos-ancient-warframe", "chaos-sea-tombkeeper", "chaos-progenitor-dragon", "小靈蟲", "尋寶鼠", "洞中蝙蝠", "山野小妖", "山賊嘍囉", "流寇箭手", "野狼", "鐵甲蟲", "玄鐵甲蟲", "妖狼", "影殺刺客",
       "火靈學徒", "石傀儡", "骷髏兵", "重甲妖兵", "迷霧箭手", "黑風妖狼", "暗影殺手", "骨靈法師", "深淵巨蝠", "岩甲魔蟹", "強弩盜匪", "土石巨人", "亡靈射手", "地獄魔犬", "鬼影刺客",
       "幽冥骷髏", "熔岩巨魔", "雷電魔蜥", "幻影弓手", "暗黑法師", "寒冰魔靈", "雷電追蹤者", "靈石守護者", "烈焰狂徒", "星光劍客", "風暴行者", "火靈君主", "暗影劍仙", "石靈守衛", "虛空行刑者",
       "雷霆執法者", "星界法師", "暗夜妖王", "煉獄魔君", "雷電魔王", "死神使者", "寒冰魔君", "守山靈獸", "洞府守護者", "秘境之主", "深淵魔尊", "狂暴魔尊", "虛空魔靈", "永恆石靈", "不滅魔尊",
       "靈魂殘影", "怨念殘影", "憤怒殘影", "恐懼殘影", "絕望殘影", "貪婪的寶箱怪", "黃金寶箱怪王", "白金寶箱巨獸", "鑽石寶箱主宰", "神話寶箱神", "遠古魔像", "符文魔像", "泰坦魔像", "聖殿守護神", "創世泰坦",
       "烈焰精靈", "洪流精靈", "颶風精靈", "大地精靈王", "乙太元素神", "暗影魔尊", "死亡魔尊", "墮天魔尊", "毀滅魔尊", "終焉魔尊", "金行妖獸", "金行妖王", "金行魔尊", "金行守護者", "木行妖獸",
       "木行妖王", "木行魔尊", "木行守護者", "水行妖獸", "水行妖王", "水行魔尊", "水行守護者", "火行妖獸", "火行妖王", "火行魔尊", "火行守護者", "土行妖獸", "土行妖王", "土行魔尊", "土行守護者"];
     log.enemy={};
     const group=enemies.filter((_,n)=>n%9===i);
     window.petTest=()=>{
      for(const ownerId of pets.filter((_,n)=>n%9===i)){
       const art=PixelNormalArt.route('normal/pet/'+ownerId),paint=art.paint;
       log.enemy[ownerId]=0;
       art.paint=(...args)=>{if(args[2]>.5)log.enemy[ownerId]++;return paint(...args)};
       PixelBattleVfx.emit({kind:'pet',ownerId});
       if(log.sounds.filter(k=>k===art.sound).length!==1)throw Error('pet sound '+ownerId);
      }
     };
     window.nextNormalGroup=()=>{
      for(const ownerId of group.splice(0,4)){
       const art=PixelNormalArt.route('normal/monster/'+ownerId),paint=art.paint;
       log.enemy[ownerId]=0;
       art.paint=(...args)=>{if(args[3])log.enemy[ownerId]++;return paint(...args)};
       PixelBattleVfx.emit({kind:'monster',skillId:'normal',ownerId,phase:'main'});
       if(log.sounds.filter(k=>k===art.sound).length!==1)throw Error('monster sound '+ownerId);
      }
      return group.length;
     };
     return PixelNormalArt.route('normal/class/'+cl).sound;
    },i);
    await p.evaluate(()=>window.petTest());
    await p.clock.runFor(1100);
    let remaining;
    do{
     remaining=await p.evaluate(()=>window.nextNormalGroup());
     await p.clock.runFor(350);
    }while(remaining);
    const attack=p.locator('[data-command="attack"]');
    for(let j=0;j<60&&await attack.isDisabled();j++)await p.clock.runFor(150);
    await attack.click();await p.clock.runFor(700);
    const log=await p.evaluate(()=>normalLog);
    assert.deepEqual(errors,[]);
    assert.ok(log.frames>0&&Object.values(log.enemy).every(n=>n>0),JSON.stringify(log));
    assert.equal(log.sounds.filter(x=>x===sound).length,1,JSON.stringify(log));
    assert.ok(!log.sounds.some(x=>x.startsWith('attack_')));
    console.log(role,width,sound,log.frames);
   }finally{await p.close()}
  }
 }finally{await b.close()}
})()
