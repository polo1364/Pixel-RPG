'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,step,walk}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/random-encounter-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(v,t){assert.ok(v,t);checks.push(t);}
async function setup(p){await p.goto('http://127.0.0.1:8322');if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','移動遇敵驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();}
async function sample(p,value){await p.evaluate(v=>{const random=Math.random;try{Math.random=()=>v;PixelWorld.resetEncounters();}finally{Math.random=random;}},value);}
async function returnVillage(p){await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;});}
(async()=>{const b=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await setup(p);
  await field(p,'village');await walk(p,{limit:50,untilBattle:false});check(await p.evaluate(()=>!PixelBattle.active&&gameState.player.ap===100),mode+' walking in village never encounters');
  await field(p);await sample(p,0);await p.clock.runFor(5000);check(await p.evaluate(()=>!PixelBattle.active),mode+' standing does not encounter');
  await p.click('#pw-menu');const stopped=await p.evaluate(()=>PixelWorld.getSnapshot().position);await step(p,'right',false,3000);check(await p.evaluate(pos=>JSON.stringify(PixelWorld.getSnapshot().position)===JSON.stringify(pos)&&!PixelBattle.active,stopped),mode+' menu pauses walking and encounter');await p.keyboard.press('Escape');
  await p.keyboard.down('ArrowRight');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.clock.runFor(3000);await p.keyboard.up('ArrowRight');check(await p.evaluate(()=>!PixelBattle.active&&PixelWorld.getSnapshot().inputCount===0),mode+' blur clears movement without encounter');
  await step(p,'left',false,3000);const wall=await p.evaluate(()=>PixelWorld.getSnapshot().position);await step(p,'left',false,5000);check(await p.evaluate(pos=>!PixelBattle.active&&JSON.stringify(pos)===JSON.stringify(PixelWorld.getSnapshot().position),wall),mode+' held movement against wall does not encounter');
  await field(p);await sample(p,0);const ap=await p.evaluate(()=>gameState.player.ap);const distance=await walk(p,{touch:mode!=='desktop'});check(distance>=256&&distance<276,mode+' sampled minimum triggers after eight actual tiles');check(await p.evaluate(v=>gameState.player.ap===v-1&&PixelBattle.phase==='combat'&&PixelWorld.getSnapshot().inputCount===0,ap),mode+' direct encounter costs once and clears input');
  await p.screenshot({path:path.join(out,mode+'-encounter.png')});await returnVillage(p);
  await field(p);await sample(p,.999);const longDistance=await walk(p,{touch:mode!=='desktop'});check(longDistance>=1024&&longDistance<1044,mode+' different random sample triggers after thirty-two tiles');await returnVillage(p);
  // 體力耗盡＝疲憊：照常遇敵、不扣體力（獎勵減半由結算測試負責）。
  await field(p);await p.evaluate(()=>{gameState.player.ap=0;});await walk(p,{touch:mode!=='desktop'});check(await p.evaluate(()=>PixelBattle.phase==='combat'&&gameState.player.ap===0&&gameState.pixelBattle.paidAp===0&&gameState.pixelBattle.fatigued===true),mode+' exhausted stamina still encounters without charging AP');await returnVillage(p);
  await field(p);
  await p.screenshot({path:path.join(out,mode+'-field.png')});
  if(mode==='desktop'){
   await p.evaluate(()=>{gameState.player.ap=80;gameState.player.level=999;});await field(p,'town');await walk(p,{limit:50,untilBattle:false});check(await p.evaluate(()=>!PixelBattle.active),'town walking stays safe');
   const dungeon=await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.find(e=>e.kind==='dungeon').id);await field(p,dungeon);await walk(p,{limit:50,untilBattle:false});check(await p.evaluate(()=>!PixelBattle.active),'dungeon scouting does not trigger field battle');
   for(const kind of ['portal','npc']){
    const corridor=await p.evaluate(kind=>{PixelWorld.leave();const id='azure_foothills',D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(id),c),targets=kind==='portal'?m.portals:PixelLife.npcs(id);
     // Pace beside the target: neither cross an NPC body nor step onto an automatic portal.
     for(const target of targets)for(const offset of [32,-32]){
      const x=(target.x+.5)*32,y=(target.y+.5)*32+offset;
      if(![-24,-12,0,12,24].every(dx=>D.canStand(m,x+dx,y)&&PixelLife.npcs(id).every(n=>Math.hypot(x+dx-(n.x+.5)*32,y-(n.y+.5)*32)>=19)&&m.portals.every(portal=>Math.hypot(x+dx-(portal.x+.5)*32,y-(portal.y+.5)*32)>16)))continue;
      gameState.pixelWorld={version:1,mapId:id,position:{x:x-24,y},facing:'right',spawnId:'village'};PixelWorld.enter();return {left:x-24,right:x+24,y};}
     throw new Error('No safe interaction corridor '+kind);
    },kind);p.encounterCorridor=corridor;await sample(p,0);const walked=await walk(p,{limit:45,untilBattle:false});check(walked>512&&await p.evaluate(()=>!PixelBattle.active&&PixelWorld.getSnapshot().mapId==='azure_foothills'),'movement inside '+kind+' interaction radius stays safe');
   }
   await field(p);await sample(p,0);await p.evaluate(()=>{gameState.player.level=1;window.savedSet=storage.setItem;storage.setItem=()=>{throw new Error('QA full storage');};});await walk(p,{limit:45,untilBattle:false});check(await p.evaluate(()=>!PixelBattle.active&&gameState.player.ap===80&&document.getElementById('pw-message').textContent.includes('存檔失敗')),'automatic encounter save failure returns to map without AP charge');await p.evaluate(()=>{storage.setItem=savedSet;});
   // Return-grace case uses the real battle engine with disposable test equipment.
   await field(p);await sample(p,0);await walk(p);await p.evaluate(()=>{gameState.player.equipment.weapon={id:'qa',name:'驗收武器',type:'weapon',rarity:'common',level:1,atk:1000000,hp:1000000,speed:200};recalculateStats();gameState.player.hp=gameState.player.maxHp;});
   // ATB starts in manual mode. Issue the command instead of waiting at the prompt.
   await p.clock.runFor(5000);
   await p.click('[data-command=attack]');
   await p.clock.runFor(5000);
   await p.waitForFunction(()=>PixelBattle.phase==='result');
   const position=await p.evaluate(()=>PixelWorld.getSnapshot().position);await p.getByRole('button',{name:'返回原地',exact:true}).click();check(await p.evaluate(pos=>JSON.stringify(PixelWorld.getSnapshot().position)===JSON.stringify(pos),position),'victory returns to actual encounter position');await p.clock.runFor(3000);await walk(p,{limit:10,untilBattle:false});check(await p.evaluate(()=>!PixelBattle.active),'post-battle grace prevents immediate re-encounter');
  }
  await c.close();console.log(mode+' random encounters passed');
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS random encounters '+checks.length);
}finally{await b.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
