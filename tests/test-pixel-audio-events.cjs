'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const {sceneAudioSources}=require('./pixel-audio-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,combat,approach,lines}=require('./test-pixel-story.cjs');
const {setup,reload}=require('./test-pixel-treasure-browser.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/audio-event-qa'),results=[],errors=[],sampleEvidence=[],sampleBaselines=new WeakMap();
const requireSamples=process.env.PIXEL_AUDIO_REQUIRE_SAMPLES==='1';
const check=(value,label)=>{assert.ok(value,label);results.push(label);console.log(label);};
const count=(p,type)=>p.evaluate(type=>PixelAudio.getSnapshot().playedTypes[type]||0,type);
async function failWrites(p,at=1){await p.evaluate(at=>{window.qaAudioPut=storage.setItem;let writes=0;storage.setItem=(...args)=>{if(++writes>=at)throw Error('QA audio commit failure');return qaAudioPut(...args);};},at);}
async function restoreWrites(p){await p.evaluate(()=>{storage.setItem=qaAudioPut;});}
async function samplesReady(p,label){
 await p.waitForFunction(()=>PixelAudio.getSnapshot().unlocked);
 const ready=await p.evaluate(async()=>{await PixelAudio.preload();return{snapshot:PixelAudio.getSnapshot(),types:Object.keys(PixelAudioManifest.sounds).length,empty:Object.keys(PixelAudioManifest.sounds).filter(t=>!PixelAudioManifest.sounds[t].sources.length)};});
 ready.sources=await sceneAudioSources(p);
 await p.evaluate(()=>{
  window.qaNPCFallbacks=[];
  if(window.qaOriginalAudioPlay)return;
  window.qaOriginalAudioPlay=window.playSound;
  window.playSound=function(type,npc){
   const before=PixelAudio.getSnapshot(),profile=type==='npc_open'?PixelNPCGreetings.profiles[PixelNPCGreetings.profileFor(npc)]:null;
   const person=type==='npc_open'&&npc?PixelNPCIdentities.profile(npc):null;
   const sources=profile?.mediaStatus==='pending'?(person?.aliases.includes('town-curios')?PixelNPCGreetings.profiles['curios-merchant'].sources:[]):profile?.sources||[];
   const played=qaOriginalAudioPlay(type,npc),after=PixelAudio.getSnapshot();
   if(after.counters.synth>before.counters.synth)qaNPCFallbacks.push({type,id:npc?.id,available:sources.filter(src=>before.loaded.includes(src)).length,delta:after.counters.synth-before.counters.synth});
   return played;
  };
 });
 if(requireSamples){assert.equal(ready.types,24,label+' has approved sound types');assert.deepEqual(ready.empty,[],label+' has a sample for every type');assert.deepEqual(ready.snapshot.failed,[],label+' has no failed MP3 loads');assert.deepEqual(ready.snapshot.pending,[],label+' has no pending MP3 loads');assert.ok(ready.sources.every(src=>ready.snapshot.loaded.includes(src)),label+' has decoded every current-scene and fixed sample');assert.ok(ready.snapshot.loaded.length<=160,label+' retains a bounded scene cache');}
 sampleBaselines.set(p,{label,counters:ready.snapshot.counters});
 sampleEvidence.push({label,stage:'ready',types:ready.types,declared:[...new Set(ready.sources)].length,loaded:ready.snapshot.loaded.length,failed:ready.snapshot.failed,pending:ready.snapshot.pending});
}
async function samplesPlayed(p){
 const baseline=sampleBaselines.get(p),snapshot=await p.evaluate(()=>PixelAudio.getSnapshot()),delta={sample:snapshot.counters.sample-baseline.counters.sample,synth:snapshot.counters.synth-baseline.counters.synth,errors:snapshot.counters.errors-baseline.counters.errors};
 const npcFallbacks=await p.evaluate(()=>qaNPCFallbacks);
 sampleEvidence.push({label:baseline.label,stage:'events',delta,npcFallbacks,playedTypes:snapshot.playedTypes,lastSource:snapshot.lastSource});
 if(requireSamples){assert.ok(delta.sample>0,baseline.label+' starts real samples');assert.ok(npcFallbacks.every(e=>e.type==='npc_open'&&e.id&&e.available===0&&e.delta===1),baseline.label+' only pending or cold NPC voices use a nonverbal cue');assert.equal(delta.synth,npcFallbacks.length,baseline.label+' all other events use decoded samples');assert.equal(delta.errors,0,baseline.label+' has no playback errors');}
}
async function extraTransactions(p,mode){
 await p.evaluate(()=>{PixelJourney.close();PixelLife.close();gameState.stats.kills=10;gameState.titles.unlocked=[];gameState.titles.claimable=[];gameState.titles.equippedSlots=[null,null,null];PixelJourney.refresh();});
 await visitService(p,'achievements');
 const title=p.locator('.ph-achievement[data-title="newbie_adventurer"]');
 let before=await count(p,'levelup');await title.getByRole('button',{name:'領取稱號',exact:true}).click();await failWrites(p);await p.locator('.ph-confirm').getByRole('button',{name:'確認',exact:true}).click();
 check(await count(p,'levelup')===before&&await p.evaluate(()=>!gameState.titles.unlocked.includes('newbie_adventurer')),mode+' failed title claim restores ownership without level sound');
 await restoreWrites(p);await p.clock.runFor(1000);await title.getByRole('button',{name:'領取稱號',exact:true}).click();await p.locator('.ph-confirm').getByRole('button',{name:'確認',exact:true}).click();
 await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.levelup||0)===n+1,before);
 check(await p.evaluate(()=>gameState.titles.unlocked.filter(id=>id==='newbie_adventurer').length===1),mode+' saved title claim emits once and grants once');
 await p.evaluate(()=>{PixelJourney.refresh();PixelJourney.refresh();});check(await count(p,'levelup')===before+1,mode+' title audit and rendering do not replay');
 await visitService(p,'achievements');
 const monsterId=await p.evaluate(()=>{PixelJourney.refresh();const m=Object.values(gameState.codex.monsters).find(m=>m.type==='normal');m.discovered=true;m.unlocked=true;m.killCount=10;m.rewardsCollected=[];gameState.player.gold=200;gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;PixelJourney.refresh();return m.id;});
 await visitService(p,'codex');
 await p.locator('[data-monster="'+monsterId+'"]').click();before=await count(p,'reward');await p.locator('[data-milestone="10"]').click();await failWrites(p);await p.locator('.px-confirm').getByRole('button',{name:'確認領取',exact:true}).click();
 check(await count(p,'reward')===before&&await p.evaluate(id=>gameState.player.gold===200&&!gameState.codex.monsters[id].rewardsCollected.includes(10),monsterId),mode+' failed codex reward restores currency without reward sound');
 await restoreWrites(p);await p.getByRole('button',{name:'返回重試',exact:true}).click();await p.clock.runFor(1000);await p.locator('[data-milestone="10"]').click();await p.locator('.px-confirm').getByRole('button',{name:'確認領取',exact:true}).dblclick();
 await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.reward||0)===n+1,before);
 check(await p.evaluate(id=>gameState.player.gold===700&&gameState.codex.monsters[id].rewardsCollected.filter(n=>n===10).length===1,monsterId),mode+' saved codex reward plays once despite double click');
 await p.getByRole('button',{name:'完成',exact:true}).click();check(await count(p,'reward')===before+1,mode+' codex receipt return does not replay');
 await p.evaluate(()=>{gameState.inventory=[{id:'audio-salvage',name:'音效分解測試戒',type:'ring',rarity:'common',enhance:0,atk:1}];gameState.autoEquipment={enabled:false,autoSalvage:false,salvageQuality:['common'],protectSet:true,considerSet:false,stats:{autoEquipped:0,autoSalvaged:0,materialsGained:0}};PixelJourney.refresh();});
 await visitService(p,'autoGear');
 before=await count(p,'item');await p.getByRole('button',{name:'依已存品階分解一次',exact:true}).click();await failWrites(p);await p.getByRole('button',{name:'確認套用',exact:true}).click();
 check(await count(p,'item')===before&&await p.evaluate(()=>gameState.inventory.some(i=>i.id==='audio-salvage')&&gameState.autoEquipment.stats.autoSalvaged===0),mode+' failed auto salvage restores gear and counters without item sound');
 await restoreWrites(p);await p.clock.runFor(1000);await p.getByRole('button',{name:'依已存品階分解一次',exact:true}).click();await p.getByRole('button',{name:'確認套用',exact:true}).dblclick();
 await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.item||0)===n+1,before);
 check(await p.evaluate(()=>!gameState.inventory.some(i=>i.id==='audio-salvage')&&gameState.autoEquipment.stats.autoSalvaged===1),mode+' saved auto salvage plays once and consumes once');
 await p.getByRole('button',{name:'返回整備設定',exact:true}).click();await p.evaluate(()=>PixelJourney.refresh());check(await count(p,'item')===before+1,mode+' auto salvage receipt and render do not replay');
}
async function main(){
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch();
 try{for(const[mode,viewport]of Object.entries({desktop:{width:1440,height:900},mobile:{width:390,height:844}})){
  const context=await browser.newContext({viewport,isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);await samplesReady(p,mode+' fresh');
  check(await p.evaluate(()=>PixelAudio.getSnapshot().unlocked),mode+' trusted gesture unlocks audio');
  await setup(p,'reward');await p.keyboard.press('e');let before=await count(p,'chest_open');
  await failWrites(p);await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();
  check(await count(p,'chest_open')===before,mode+' prepare save failure is silent');
  await restoreWrites(p);await failWrites(p,2);await p.getByRole('button',{name:'重試保存與結算',exact:true}).click();
  check(await count(p,'chest_open')===before,mode+' final chest save failure is silent');
  check(await p.evaluate(()=>gameState.pixelTreasure.pending&&gameState.pixelTreasure.history.length===0),mode+' failed chest remains recoverable');
  await restoreWrites(p);await p.getByRole('button',{name:'重試保存與結算',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.chest_open||0)===n+1,before);
  check(await count(p,'chest_open')===before+1,mode+' chest retry plays once');
  await p.evaluate(()=>{PixelJourney.refresh();PixelTreasure.settle();});
  check(await count(p,'chest_open')===before+1,mode+' chest rerender and repeated settle do not replay');
  await setup(p,'reward');await p.keyboard.press('e');await failWrites(p,3);await p.getByRole('button',{name:'開啟寶箱',exact:true}).click();
  check(await p.evaluate(()=>!!gameState.pixelTreasure.pending),mode+' prepared chest fixture saved before final failure');
  await restoreWrites(p);await samplesPlayed(p);await reload(p);await samplesReady(p,mode+' recovered chest');
  check(await p.evaluate(()=>!gameState.pixelTreasure.pending&&gameState.pixelTreasure.history.length===1),mode+' pending chest recovers after reload');
  check(await count(p,'chest_open')===0,mode+' automatic pending recovery is silent');
  await p.keyboard.press('Escape');await field(p);await failWrites(p);
  check(await p.evaluate(()=>PixelBattle.encounter()===false),mode+' encounter save failure stops battle');
  check(await count(p,'encounter')===0,mode+' failed encounter is silent');await restoreWrites(p);
  check(await p.evaluate(()=>PixelBattle.encounter()===true),mode+' live encounter starts');
  await p.waitForFunction(()=>((PixelAudio.getSnapshot().playedTypes.encounter||0)+(PixelAudio.getSnapshot().playedTypes.boss||0))===1);
  check((await count(p,'encounter'))+(await count(p,'boss'))===1,mode+' new encounter plays once');
  await samplesPlayed(p);await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');await samplesReady(p,mode+' resumed combat');
  check((await count(p,'encounter'))+(await count(p,'boss'))===0,mode+' resumed combat has no encounter replay');
  await failWrites(p);await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();
  check(await p.evaluate(()=>PixelBattle.phase==='result'),mode+' defeat settles in memory');
  check(await count(p,'defeat')===0,mode+' failed battle save suppresses legacy and new defeat sounds');
  await restoreWrites(p);await p.getByRole('button',{name:'重試保存',exact:true}).click();
  await p.waitForFunction(()=>(PixelAudio.getSnapshot().playedTypes.defeat||0)===1);
  check(await count(p,'defeat')===1,mode+' battle retry releases defeat once');
  await samplesPlayed(p);await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');await samplesReady(p,mode+' restored result');
  check(await count(p,'defeat')===0,mode+' restored result is silent');
  await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await combat(p);
  check(await p.evaluate(()=>gameState.pixelBattle.outcome==='victory'),mode+' actual combat reaches victory');
  check(await count(p,'victory')===1,mode+' actual victory emits one result sound');
  await p.clock.runFor(1300); // Victory sound precedes the field victory animation.
  await p.getByRole('button',{name:'返回原地',exact:true}).click();
  await approach(p,'elder');await lines(p);await p.locator('.pst-dialogue-actions button').first().click();
  before=await count(p,'ui_confirm');await failWrites(p);await p.getByRole('button',{name:'接受委託並保存',exact:true}).click();
  check(await count(p,'ui_confirm')===before,mode+' failed quest acceptance has no success sound');
  await restoreWrites(p);await p.getByRole('button',{name:'接受委託並保存',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.ui_confirm||0)===n+1,before);
  check(await count(p,'ui_confirm')===before+1,mode+' saved quest acceptance plays once');
  check(await count(p,'npc_open')>=1,mode+' nearby NPC opening has dialogue sound');
  await p.evaluate(()=>{PixelJourney.close();PixelLife.close();gameState.inventory=[{id:'audio-ring',name:'音效測試戒',type:'ring',rarity:'common',enhance:0,atk:5}];gameState.player.gold=10000;gameState.materials.enhanceStone=10;gameState.autoEquipment.enabled=false;PixelJourney.refresh();});
 await visitService(p,'workshop');
  await p.locator('.pf-item[data-key="bag:0"]').click();await p.locator('.pf-station>.pj-primary').click();before=await count(p,'craft_success');
  await failWrites(p);await p.getByRole('button',{name:'確認操作',exact:true}).click();
  check(await count(p,'craft_success')===before&&await p.evaluate(()=>gameState.inventory[0].enhance===0),mode+' failed workshop save restores gear without success sound');
  await restoreWrites(p);await p.locator('.pf-station>.pj-primary').click();await p.getByRole('button',{name:'確認操作',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.craft_success||0)===n+1,before);
  check(await p.evaluate(()=>gameState.inventory[0].enhance===1),mode+' saved workshop emits one success and upgrades once');
  await p.evaluate(()=>{PixelJourney.refresh();gameState.player.cultivation={realm:'qi_refining',layer:1,cultivationExp:600,cultivationExpToNext:100};gameState.player.cultivationPoints=0;CultivationSystem.reconcilePlayer(gameState.player,{...CultivationSystem.createInitialState(),cultivationPoints:0});PixelJourney.refresh();});
 await visitService(p,'cultivation');
  before=await count(p,'breakthrough');const levelSounds=await count(p,'levelup');await p.locator('.pr-advance').click();await failWrites(p);await p.getByRole('button',{name:'確認開始',exact:true}).click();
  check(await count(p,'breakthrough')===before&&await count(p,'levelup')===levelSounds&&await p.evaluate(()=>gameState.player.cultivation.layer===1),mode+' failed breakthrough suppresses nested level sounds and restores layers');
  await restoreWrites(p);await p.locator('.pr-advance').click();await p.getByRole('button',{name:'確認開始',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.breakthrough||0)===n+1,before);
  check(await p.evaluate(()=>gameState.player.cultivation.layer===5)&&await count(p,'levelup')===levelSounds,mode+' four saved layers emit one breakthrough');
  await p.evaluate(()=>{PixelJourney.refresh();for(const k of ['alchemy','forging']){gameState.player[k]={level:1,exp:0,recipes:[],materials:k==='alchemy'?{herb:100,spirit_stone:100,monster_core:100,rare_herb:100}:{iron:100,spirit_stone:100,monster_core:100,rare_metal:100}};gameState.player.cultivationSystem[k]={...gameState.player[k],unlocked:[]};}gameState.player.ap=100;gameState.player.cultivation.cultivationExp=0;gameState.player.cultivation.cultivationExpToNext=100000;window.qaAudioRandom=Math.random;Math.random=()=>.3;PixelJourney.refresh();});
 await visitService(p,'alchemy');
  await p.locator('[data-recipe="ca_dew_qi"]').click();await p.locator('.pk-start').click();before=await count(p,'craft_success');await failWrites(p);await p.getByRole('button',{name:'確認製作',exact:true}).click();
  check(await count(p,'craft_success')===before&&await p.evaluate(()=>gameState.player.ap===100),mode+' failed crafting save restores cost without success sound');
  await restoreWrites(p);await p.clock.runFor(1000);await p.locator('.pk-start').click();await p.getByRole('button',{name:'確認製作',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.craft_success||0)===n+1,before);
  check(await p.evaluate(()=>gameState.player.ap===93),mode+' saved crafting emits once and pays original cost');
  await p.getByRole('button',{name:'返回製作台',exact:true}).click();await p.evaluate(()=>Math.random=()=>.99);await p.locator('.pk-start').click();before=await count(p,'craft_fail');await p.getByRole('button',{name:'確認製作',exact:true}).click();
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.craft_fail||0)===n+1,before);
  check(await p.evaluate(()=>gameState.player.ap===86),mode+' saved failed roll emits failure sound and retains original cost');
  await p.evaluate(()=>{Math.random=qaAudioRandom;PixelJourney.open('bag');gameState.inventory=[{id:'audio-chest',type:'consumable',subtype:'reincarnation_chest',name:'迭代寶箱'}];});
  before=await count(p,'chest_open');await failWrites(p);await p.evaluate(()=>PixelIteration.openChest('audio-chest'));
  check(await count(p,'chest_open')===before&&await p.evaluate(()=>gameState.inventory.some(i=>i.id==='audio-chest')),mode+' failed iteration chest restores item without sound');
  await restoreWrites(p);await p.clock.runFor(1000);await p.evaluate(()=>PixelIteration.openChest('audio-chest'));
  await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.chest_open||0)===n+1,before);
  check(await p.evaluate(()=>!gameState.inventory.some(i=>i.id==='audio-chest')),mode+' saved iteration chest consumes once and plays once');
  await p.evaluate(()=>PixelIteration.openChest('audio-chest'));check(await count(p,'chest_open')===before+1,mode+' repeated iteration chest action is silent');
  await extraTransactions(p,mode);await samplesPlayed(p);
  await p.screenshot({path:path.join(out,mode+'-events.png')});await context.close();
 }
 check(errors.length===0,'no browser page errors');
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,requireSamples,results,errors,sampleEvidence},null,2));
 console.log('PASS audio events '+results.length);
 }finally{await browser.close();}
}
if(require.main===module)main().catch(error=>{console.error(error);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({requireSamples,results,errors,sampleEvidence,error:String(error)},null,2));process.exitCode=1;});
module.exports={main,extraTransactions};
