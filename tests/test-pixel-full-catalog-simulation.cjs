'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/catalog');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
async function phase(page,name,action){
 const rows=await page.evaluate(action);results.push(...rows.map(row=>({phase:name,...row})));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));
 console.log(name,rows.length,'failed',rows.filter(row=>!row.ok).length);
}
(async()=>{const browser=await chromium.launch();try{
 const context=await browser.newContext(),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 await p.evaluate(()=>{
  window.catalogBase=JSON.stringify(gameState);
  window.catalogCheck=(ok,message)=>{if(!ok)throw Error(message);};
  window.catalogCase=(rows,id,action)=>{try{const detail=action();rows.push({id,ok:true,...detail});}catch(error){rows.push({id,ok:false,error:error.stack});}};
  window.catalogReset=()=>{gameState=JSON.parse(catalogBase);gameState.autoPotion=false;gameState.autoPotionConfig.enabled=false;gameState.player.level=150;gameState.player.gold=1e9;gameState.region=9;gameState.player.cultivation={realm:'true_immortal',layer:1,cultivationExp:0,cultivationExpToNext:1e9};const state=CultivationSystem.createInitialState();state.cultivationPoints=1e7;state.enlightenment.points=1e9;state.ap=100;for(const kind of ['alchemy','forging']){state[kind].level=50;for(const key of Object.keys(state[kind].materials))state[kind].materials[key]=1e6;}CultivationSystem.reconcilePlayer(gameState.player,state);gameState.player.cultivationCatalysts=Object.fromEntries(CultivationContent.forgingRecipes.map(recipe=>[recipe.id,100]));CultivationExpandedUI.ensureState();recalculateStats();gameState.player.hp=gameState.player.maxHp;};
 });
 await phase(p,'recipes',()=>{
  const rows=[],rng=Math.random;
  try{for(const kind of ['alchemy','forging'])for(const recipe of CultivationContent[kind+'Recipes'])for(const outcome of ['success','failure'])catalogCase(rows,kind+':'+recipe.id+':'+outcome,()=>{
   catalogReset();Math.random=()=>outcome==='success'?.01:.9999;
   const state=CultivationExpandedUI.ensureState(),ap=gameState.player.ap,before={...state[kind].materials};
   const result=CultivationExpandedUI.craftItem(kind,recipe.id,{native:true});catalogCheck(result.ok,'craft rejected '+result.reason);
   catalogCheck(result.roll.success===(outcome==='success'||!!recipe.guaranteed),'unexpected roll');
   catalogCheck(gameState.player.ap===ap-recipe.apCost,'AP cost');
   for(const [id,cost]of Object.entries(recipe.materials))catalogCheck(gameState.player[kind].materials[id]===before[id]-cost,'material '+id);
   catalogCheck(persistGameSnapshot({recordOfflineTime:false,silent:true}),'save');
   return {success:result.roll.success,guaranteed:!!recipe.guaranteed,apCost:recipe.apCost,resultType:recipe.result.type};
  });}finally{Math.random=rng;}return rows;
 });
 await phase(p,'techniques',()=>{
  const rows=[];for(const entry of CultivationContent.techniques)catalogCase(rows,entry.id,()=>{
   catalogReset();let spent=0;for(let level=1;level<=10;level++){const before=gameState.player.cultivationPoints,result=CultivationExpandedUI.upgrade(entry.id,{native:true});catalogCheck(result.ok,'upgrade '+level+': '+result.reason);catalogCheck(gameState.player.cultivationSystem.techniqueLevels[entry.id]===level,'level');catalogCheck(gameState.player.cultivationPoints===before-entry.costs[level-1],'points');spent+=entry.costs[level-1];}
   catalogCheck(!CultivationExpandedUI.upgrade(entry.id,{native:true}).ok,'max level');catalogCheck(CultivationExpandedUI.togglePrimary(entry.id,true,{native:true}).ok,'primary on');catalogCheck(CultivationExpandedUI.togglePrimary(entry.id,false,{native:true}).ok,'primary off');
   return {levels:10,pointsSpent:spent};
  });return rows;
 });
 await phase(p,'enlightenment',()=>{
  const rows=[];catalogReset();for(const entry of [...CultivationContent.enlightenmentNodes].sort((a,b)=>a.layer-b.layer))catalogCase(rows,entry.id,()=>{
   const before=gameState.player.enlightenment.points,result=CultivationExpandedUI.learn(entry.id,{native:true});catalogCheck(result.ok,'learn '+result.reason);catalogCheck(gameState.player.enlightenment.points===before-entry.cost,'points');catalogCheck(!CultivationExpandedUI.learn(entry.id,{native:true}).ok,'duplicate');return {effectStatus:'record-only; production explicitly discloses inactive bonuses'};
  });for(const entry of Object.values(ENLIGHTENMENT_PATHS))catalogCase(rows,'path:'+entry.id,()=>{for(let i=0;i<entry.maxLevel;i++)catalogCheck(enlightenPath(entry.id,{native:true}),'path level '+i);catalogCheck(!enlightenPath(entry.id,{native:true}),'path max');return {levels:entry.maxLevel};});return rows;
 });
 await phase(p,'cards',()=>{
  const rows=[];catalogReset();for(const template of CultivationCardSystem.getAllCardTemplates())for(const rarity of RARITY_ORDER)catalogCase(rows,template.id+':'+rarity,()=>{
   const card={...CultivationCardSystem.createCardInstance(template.id,rarity),uuid:'full-'+template.id+'-'+rarity,level:1};
   gameState.cards.collection=[card];gameState.cards.equipped=Array(8).fill(null);gameState.cards.slot1=null;gameState.cards.slot2=null;gameState.cards.shards[rarity]=1e6;
   catalogCheck(equipCultivationCard(card.uuid,0),'equip');let spent=0;
   for(let level=1;level<10;level++){const cost=getUpgradeShardCost(level,rarity);catalogCheck(upgradeCard(card.uuid),'upgrade '+level);spent+=cost;}
   catalogCheck(gameState.cards.shards[rarity]===1e6-spent&&card.level===10,'cost or level');catalogCheck(!upgradeCard(card.uuid),'max');catalogCheck(Number.isFinite(gameState.player.atk)&&Number.isFinite(gameState.player.maxHp),'finite stats');return {levels:10,shardsSpent:spent};
  });return rows;
 });
 await phase(p,'companions',()=>{
  const rows=[];catalogReset();gameState.companions={owned:Object.keys(ZODIAC_COMPANIONS).map(id=>({id,level:1,exp:0,expToNext:100})),active:null,equipment:{},zodiacEquipment:{},ownedEquipment:Object.keys(ZODIAC_EQUIPMENT).map(id=>({id,level:1})),shards:1e6,cooldowns:{},migrated:true};initCompanionSystem();
  for(const id of Object.keys(ZODIAC_COMPANIONS))catalogCase(rows,id,()=>{equipCompanion(id);catalogCheck(gameState.companions.active===id,'active');recalculateStats();catalogCheck(Number.isFinite(gameState.player.atk),'finite');});
  for(const entry of Object.values(ZODIAC_EQUIPMENT))catalogCase(rows,'equipment:'+entry.id,()=>{equipCompanion(entry.zodiac);catalogCheck(equipCompanionEquipment(entry.id),'equipment');catalogCheck(upgradeCompanionEquipment(entry.id),'upgrade');catalogCheck(gameState.companions.ownedEquipment.find(e=>e.id===entry.id).level===2,'level');});return rows;
 });
 await phase(p,'talents',()=>{
  const rows=[];catalogReset();gameState.iteration.availableIP=1e6;gameState.iteration.totalIP=1e6;gameState.iteration.talents={};for(const [series,group]of Object.entries(ITERATION_TALENTS))for(const [id,entry]of Object.entries(group.talents))catalogCase(rows,id,()=>{
   for(let level=0;level<entry.maxLevel;level++){const before=gameState.iteration.availableIP,result=upgradeTalent(series,id,{native:true});catalogCheck(result.ok&&gameState.iteration.availableIP===before-entry.cost[level],'level '+level);}
   catalogCheck(!upgradeTalent(series,id,{native:true}).ok,'max');return {levels:entry.maxLevel};
  });return rows;
 });
 await phase(p,'titles',()=>{
  const rows=[];catalogReset();gameState.iteration.count=10;gameState.titles.unlocked=[];gameState.titles.claimable=Object.keys(TITLES_DATA);gameState.titles.equippedSlots=[null,null,null];
  for(const id of Object.keys(TITLES_DATA))catalogCase(rows,id,()=>{claimTitle(id);catalogCheck(gameState.titles.unlocked.filter(value=>value===id).length===1,'claim');claimTitle(id);catalogCheck(gameState.titles.unlocked.filter(value=>value===id).length===1,'duplicate');catalogCheck(equipTitleToSlot(id,0),'equip');catalogCheck(gameState.titles.equippedSlots[0]===id,'slot');catalogCheck(Number.isFinite(gameState.player.maxHp),'finite');});return rows;
 });
 await phase(p,'pets',()=>{
  const rows=[];for(const family of ['dragon','mecha','void']){
   catalogReset();gameState.pets.eggs=[{family,obtainedAt:Date.now()}];gameState.pets.collection=[];gameState.pets.shards[family]=1e6;gameState.materials.evolutionStone=1e6;gameState.materials.eternalSource=1e6;
   catalogCase(rows,family+':hatch',()=>{catalogCheck(hatchPetEgg(0),'hatch');catalogCheck(gameState.pets.eggs.length===0,'egg consumed');});
   const pet=gameState.pets.collection[0];if(!pet)continue;
   for(let stage=0;stage<4;stage++){
    const id=pet.baseId;catalogCase(rows,id,()=>{catalogCheck(equipPet(pet.instanceId),'equip');catalogCheck(getEquippedPet().baseId===id,'active');pet.level=100;const next=pet.evolution||pet.awakening;if(next){const method=pet.evolution?evolvePet:awakenPet;catalogCheck(method(pet.instanceId),'evolve/awaken');catalogCheck(pet.baseId===next.nextStage,'result');}else{catalogCheck(!evolvePet(pet.instanceId)&&!awakenPet(pet.instanceId),'terminal stage');}return {next:next?.nextStage||null};});
   }
  }return rows;
 });
 await phase(p,'daily',()=>{
  const rows=[];for(const quest of DAILY_QUEST_POOL)catalogCase(rows,quest.id,()=>{
   catalogReset();generateDailyQuests();gameState.dailyQuests.quests=[{...quest,accepted:true,progress:0}];gameState.dailyQuests.completed=[];gameState.dailyQuests.lastReset=Date.now();
   updateQuestProgress(quest.type,quest.target);const live=gameState.dailyQuests.quests[0];catalogCheck(live.progress>=quest.target,'progress');claimQuestReward(quest.id);catalogCheck(gameState.dailyQuests.completed.includes(quest.id),'claim');const count=gameState.dailyQuests.totalCompleted,gold=gameState.player.gold;claimQuestReward(quest.id);catalogCheck(gameState.dailyQuests.totalCompleted===count&&gameState.player.gold===gold,'duplicate');
  });return rows;
 });
 await phase(p,'roots-destinies',()=>{
  const rows=[],rng=Math.random;try{
   for(const id of Object.keys(SPIRIT_ROOTS))catalogCase(rows,'root:'+id,()=>{catalogReset();gameState.player.spiritRoot=id;gameState.player.spiritRootQuality=0;gameState.inventory=[{id:'root-pills',name:'靈根丹',type:'consumable',quantity:100}];Math.random=()=>0;for(let quality=1;quality<SPIRIT_ROOT_QUALITIES.length;quality++){upgradeSpiritRoot();catalogCheck(gameState.player.spiritRootQuality===quality,'quality '+quality);}return {qualities:SPIRIT_ROOT_QUALITIES.length};});
   for(const id of Object.keys(MINGGE_DATA))catalogCase(rows,'destiny:'+id,()=>{catalogReset();gameState.player.mingge=id;gameState.player.minggeLevel=1;for(let level=2;level<=10;level++){upgradeMingge();catalogCheck(gameState.player.minggeLevel===level,'level '+level);}recalculateStats();catalogCheck(Number.isFinite(gameState.player.atk)&&Number.isFinite(gameState.player.maxHp),'finite');return {levels:10};});
  }finally{Math.random=rng;}return rows;
 });
 await phase(p,'artifact-recipes',()=>{
  const rows=[],rng=Math.random;try{for(const [id,recipe]of Object.entries(FORGING_RECIPES))for(const success of [true,false])catalogCase(rows,id+':'+success,()=>{catalogReset();Math.random=()=>success?0:.99999;const ap=gameState.player.ap,result=craftTreasure(id,{native:true});catalogCheck(result.ok,'craft');catalogCheck(result.success===success,'outcome');catalogCheck(gameState.player.ap===ap-recipe.apCost,'AP');return {success};});}finally{Math.random=rng;}return rows;
 });
 await phase(p,'shop',()=>{
  const rows=[];for(const tab of ['recovery','battle','other'])for(const item of PixelJourneyData.shop(tab))catalogCase(rows,tab+':'+item.name,()=>{
   catalogReset();gameState.inventory=[];gameState.player.shopPurchases={};gameState.player.gold=1e9;const before=gameState.player.gold;buyGeneralItem(item);catalogCheck(gameState.player.gold===before-item.price,'price');catalogCheck(persistGameSnapshot({recordOfflineTime:false,silent:true}),'save');return {type:item.type,price:item.price};
  });return rows;
 });
 await p.evaluate(()=>{catalogReset();saveGame();});await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);assert.deepEqual(errors,[]);await context.close();
}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));}
assert.ok(results.every(row=>row.ok),'catalog failures');console.log('PASS full catalog',results.length);
})().catch(error=>{console.error(error);process.exitCode=1;});
