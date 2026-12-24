'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/longform-qa');fs.mkdirSync(out,{recursive:true});const checks=[],errors=[];
const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
const openingHandlers=new WeakSet();
async function fresh(p,name){if(!openingHandlers.has(p)){await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());openingHandlers.add(p);}/* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','續作驗證');await p.getByRole('button',{name,exact:true}).click();await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));}
// Isolated browser characters are positioned at real NPCs/objects. Every quest
// event and gate activation below uses the production UI and persistence path.
async function place(p,mapId,targetId,kind='npc'){
 await p.evaluate(({mapId,targetId,kind})=>{
  PixelJourney.close();PixelLife.close();PixelWorld.leave();if(kind==='npc')mapId=PixelNPCData.location(targetId,mapId);
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),npcs=PixelLife.npcs(mapId);
  const target=kind==='npc'?npcs.find(n=>n.id===targetId):kind==='portal'?m.portals.find(n=>n.id===targetId):m.stations.find(n=>n.id===targetId);
  if(!target)throw Error('Missing target '+mapId+'/'+targetId);
  const options=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(target.x+dx+.5)*32,y:(target.y+dy+.5)*32}));
  const position=options.find(v=>D.canStand(m,v.x,v.y)&&npcs.every(n=>n.id===targetId||Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>(kind==='station'?58:20))&&m.portals.every(n=>n.id===targetId||Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>28));
  if(!position)throw Error('No approach '+mapId+'/'+targetId);
  const before=gameState.pixelWorld,from=PixelLongformData.scene(before?.mapId),to=PixelLongformData.scene(mapId),anchor=from&&to&&from.questId===to.questId?before.returnAnchor:null;
  gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village',returnAnchor:anchor};PixelWorld.enter();
 },{mapId,targetId,kind});await p.clock.runFor(80);
}
async function advanceLines(p){while(await p.locator('.plf-actions').getByRole('button',{name:'繼續',exact:true}).count())await p.locator('.plf-actions').getByRole('button',{name:'繼續',exact:true}).click();}
async function accept(p,id,fail=false){
 const contact=await p.evaluate(()=>{const c=PixelLongformSystem.campaign(gameState);return {id:c.start,map:c.startMap};});
 await place(p,contact.map,contact.id);await p.evaluate(id=>PixelServiceAccess.withContinuation('longform',()=>PixelLongform.openQuest(id)),id);await p.locator(`[data-quest="${id}"]`).click();
 // Normalize the artificial level/stat fixture before comparing a failed-save rollback.
 if(fail){await p.evaluate(()=>{recalculateStats();checkAndRecoverResources();window.lfBefore=JSON.stringify(gameState);window.lfPut=storage.setItem;storage.setItem=()=>{throw Error('QA save failure');};});await p.getByRole('button',{name:'接受續作委託並保存',exact:true}).click();check(await p.evaluate(()=>JSON.stringify(gameState)===lfBefore),'accept failure restores complete state');await p.evaluate(()=>storage.setItem=lfPut);}
 await p.getByRole('button',{name:'接受續作委託並保存',exact:true}).dblclick();check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).step===0,id),'accepted once '+id);
}
async function activateGate(p,mapId,portalId){const guard=await p.evaluate(({mapId,portalId})=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.makeMap(c.get(mapId),c).portals.find(x=>x.id===portalId).guardId;},{mapId,portalId});await place(p,mapId,guard);await p.keyboard.press('e');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'完成交談，啟用入口',exact:true}).click();check(await p.evaluate(id=>PixelGatekeepers.unlocked(gameState,id),guard),'gate dialogue persists '+mapId);}
async function runQuest(p,id,branch='people'){
 const q=await p.evaluate(id=>PixelLongformSystem.quest(gameState,id),id),nodes=q.steps;
 for(const n of nodes){
  await place(p,n.mapId,['talk','report'].includes(n.type)?`${id}:${n.targetId}`:n.targetId,['talk','report'].includes(n.type)?'npc':'station');await p.keyboard.press('e');
  if(['talk','report'].includes(n.type)){while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.locator('#pl-service').getByRole('button',{name:'續作 · '+n.label+' · '+(q.kind==='main'?'主線':'支線')+(n.type==='report'?' ? 可回報':''),exact:true}).click();}
  await advanceLines(p);
  if(n.type==='choice')await p.locator('.plf-actions').getByRole('button',{name:n.options.find(o=>o.id===branch).label,exact:true}).click();
  else if(n.type==='deduce'){
   await p.locator('.plf-actions').getByRole('button',{name:n.options.find(o=>o.id!==n.answer).label,exact:true}).click();check(await p.evaluate(({id,nodeId})=>PixelLongformSystem.view(gameState,id).node.id===nodeId,{id,nodeId:n.id}),'wrong inference keeps current node '+id);
   await p.locator('.plf-actions').getByRole('button',{name:n.options.find(o=>o.id===n.answer).label,exact:true}).click();
  }else if(n.type==='battle'){
   await p.getByRole('button',{name:'開始劇情交鋒',exact:true}).click();check(await p.evaluate(()=>PixelBattle.phase==='combat'&&gameState.pixelBattle.challenge.kind==='longform'),'story battle actually starts');
   await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');check(await p.evaluate(()=>gameState.pixelBattle.challenge.kind==='longform'),'unfinished story battle restores');
   await require('./pixel-encounter-helpers.cjs').settle(p);
   check(await p.evaluate(()=>PixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='victory'),'story battle settles through original combat');
   // The native loader adds null/zero element fields and catalog names (baseName/catalogKey); compare the same normalization on both sides.
   const receipts=await p.evaluate(()=>JSON.stringify(gameState.pixelStory.longform.receipts)),rewards=await p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.stats.kills,gameState.inventory.map(item=>{const n=EquipmentElementSystem.normalizeElementItem(item);delete n.baseName;delete n.catalogKey;return n;})]));
   await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');check(await p.evaluate(expected=>JSON.stringify(gameState.pixelStory.longform.receipts)===expected,receipts),'settled story receipt restores without second progression');
   const restoredRewards=await p.evaluate(()=>JSON.stringify([gameState.player.gold,gameState.player.exp,gameState.stats.kills,gameState.inventory.map(item=>{const n=EquipmentElementSystem.normalizeElementItem(item);delete n.baseName;delete n.catalogKey;return n;})]));if(restoredRewards!==rewards)console.log('Native reward reload difference',JSON.stringify({before:JSON.parse(rewards),after:JSON.parse(restoredRewards)}));
   check(restoredRewards===rewards,'native loot, XP and kill count never duplicate on restore');
   await p.getByRole('button',{name:'返回續作記事',exact:true}).click();
  }else await p.getByRole('button',{name:n.type==='report'?'結案並收錄記事':'確認記錄並保存',exact:true}).dblclick();
  check(await p.evaluate(({id,nodeId})=>PixelLongformSystem.view(gameState,id).node?.id!==nodeId,{id,nodeId:n.id}),'node progresses once '+n.id);
 }
 check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).complete,id),'quest complete '+id);
}
async function main(){const browser=await chromium.launch();try{
 const classes=require('../js/pixel-longform-data').campaigns;
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const targets=mode==='desktop'?classes:[classes[0]];
  for(const c of targets){const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p,c.className);
   await p.evaluate(()=>PixelServiceAccess.withContinuation('longform',()=>PixelJourney.open('longform')));check(await p.locator('.plf-note').innerText().then(t=>t.includes('混沌界海')),'fresh role cannot skip original ending');
   await p.evaluate(id=>{gameState.pixelStory={version:2,completed:[id+'.ch10'],claimed:[id+'.ch10'],dialogue:{elder:true}};gameState.player.level=135;gameState.player.hp=gameState.player.maxHp;gameState.player.atk=3000;gameState.player.def=500;gameState.player.ap=100;},c.id);
   await accept(p,c.quests[0].id,mode==='desktop'&&c.id==='guardian');
   check(await p.locator('.plf-journal').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'no journal horizontal overflow '+mode+'/'+c.id);check(await p.evaluate(()=>innerWidth===visualViewport.width),'native viewport '+mode);
   if(c.id==='guardian')await p.screenshot({path:path.join(out,mode+'-journal.png')});
   await activateGate(p,'town','longform');await place(p,'town','longform','portal');await p.evaluate(()=>PixelServiceAccess.withContinuation('longform',()=>PixelJourney.open('longform')));await p.getByRole('button',{name:'進入本案接應屋',exact:true}).click();check(await p.evaluate(id=>PixelWorld.getSnapshot().mapId===`longform/${id}/0`,c.quests[0].id),'physical unlocked array enters scene');await p.clock.runFor(100);
   if(c.id==='guardian')await p.screenshot({path:path.join(out,mode+'-scene.png')});
   await runQuest(p,c.quests[0].id,mode==='portrait'?'records':'people');
   if(mode==='desktop'&&c.id==='guardian'){
    await accept(p,c.quests[5].id);await runQuest(p,c.quests[5].id);
    await accept(p,c.quests[1].id);await runQuest(p,c.quests[1].id);
    await accept(p,c.quests[2].id);await runQuest(p,c.quests[2].id);
    await activateGate(p,`longform/${c.quests[2].id}/0`,'exit');
   }
   await p.evaluate(()=>{PixelWorld.capturePosition();persistGameSnapshot({recordOfflineTime:false,silent:true});});await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).complete,c.quests[0].id),'reload preserves first-case completion '+mode+'/'+c.id);
   await p.evaluate(()=>PixelServiceAccess.withContinuation('longform',()=>PixelJourney.open('longform')));await p.locator('.plf-volumes button').nth(1).click();check(await p.locator('.plf-quests button').count()===9,'second volume has all five main and four side quests');check(await p.locator('.plf-page h4').innerText()===c.quests.find(q=>q.volume===2).title,'volume navigation shows its own case');
   if(mode==='desktop'){
    const later=c.quests.find(q=>q.volume===2&&q.kind==='main');
    check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).locked,later.id),'later volume cannot skip preceding conclusion');
    await p.evaluate(id=>{gameState.pixelStory.longform.quests[id]={complete:true};},later.prerequisite);
    await activateGate(p,later.originId,'longform');await place(p,later.originId,'gatekeeper:'+later.originId+':longform');await p.evaluate(id=>PixelServiceAccess.withContinuation('longform',()=>PixelLongform.openQuest(id)),later.id);
    await p.getByRole('button',{name:'接受續作委託並保存',exact:true}).click();check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).accepted,later.id),'local guardian accepts later-volume case '+c.id);
    await place(p,later.originId,'longform','portal');await p.evaluate(id=>PixelServiceAccess.withContinuation('longform',()=>PixelLongform.openQuest(id)),later.id);await p.getByRole('button',{name:'進入本案接應屋',exact:true}).click();
    check(await p.evaluate(id=>PixelWorld.getSnapshot().mapId===`longform/${id}/0`,later.id),'village array enters later-volume scene');
    await activateGate(p,`longform/${later.id}/0`,'exit');
    await p.evaluate(()=>{PixelWorld.capturePosition();persistGameSnapshot({recordOfflineTime:false,silent:true});});await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
    await p.evaluate(id=>{PixelJourney.close();PixelLife.close();const w=PixelWorld.getSnapshot(),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(w.mapId),c),exit=m.portals.find(p=>p.id==='exit');const saved=JSON.parse(JSON.stringify(gameState.pixelWorld));saved.position={x:(exit.x+.5)*32,y:(exit.y-.5)*32};PixelWorld.leave();gameState.pixelWorld=saved;PixelWorld.enter();},later.id);await p.keyboard.down('ArrowDown');await p.clock.runFor(300);await p.keyboard.up('ArrowDown');
    check(await p.evaluate(origin=>PixelWorld.getSnapshot().mapId===origin,later.originId),'scene exit restores village anchor after reload');
    await runQuest(p,later.id,c.id==='guardian'?'records':'people');
    const finale=c.quests.find(q=>q.volume===12&&q.kind==='main'&&q.id.endsWith('m05'));
    await p.evaluate(id=>{gameState.pixelStory.longform.quests[id]={complete:true};},finale.prerequisite);await accept(p,finale.id);await runQuest(p,finale.id,c.id==='guardian'?'people':'records');
    const side=c.quests.find(q=>q.volume===12&&q.kind==='side'&&q.id.endsWith('s04'));
    await accept(p,side.id);await runQuest(p,side.id);
   }
   await context.close();
  }
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,timing:'fixture tests are not human-playtime measurements'},null,2));console.log('PASS longform browser '+checks.length+' checks');
}finally{await browser.close();}}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={fresh,place,accept,activateGate,advanceLines};
