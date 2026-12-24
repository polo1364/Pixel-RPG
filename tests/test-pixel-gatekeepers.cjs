'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),out=path.resolve(__dirname,'../tmp/gatekeepers-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];const check=(v,t)=>{assert.ok(v,t);checks.push(t);};
async function fresh(p){if(!(globalThis.__openingSkip||=new WeakSet()).has(p)){await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());globalThis.__openingSkip.add(p);}/* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','守門人驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));}
// Only this isolated test character is positioned; activating, crossing and saving use production UI.
async function place(p,mapId,portalId,keeper=false){return p.evaluate(({mapId,portalId,keeper})=>{
 PixelLife.close();PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),portal=m.portals.find(p=>p.id===portalId),npc=PixelLife.npcs(mapId).find(n=>n.id===portal.guardId);
 const offsets=[[0,1,'ArrowUp'],[0,-1,'ArrowDown'],[1,0,'ArrowLeft'],[-1,0,'ArrowRight']];
 const base=keeper?npc:portal,offset=offsets.find(([x,y])=>[...(keeper?[1]:[1,2])].every(k=>D.canStand(m,(base.x+.5+x*k)*32,(base.y+.5+y*k)*32)));
 if(!offset)throw Error('No approach '+mapId+'/'+portalId);
 const[x,y,direction]=offset,k=keeper?1:2,position={x:(base.x+.5+x*k)*32,y:(base.y+.5+y*k)*32};
 gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};if(!PixelWorld.enter())throw Error('Entry blocked '+PixelWorldBridge.ready());
 return {direction,guard:portal.guardId,name:npc?.name,target:portal.target};
},{mapId,portalId,keeper});}
async function cross(p,mapId,portalId,touch=false){const q=await place(p,mapId,portalId);await p.locator('#pw-canvas').focus();
 if(touch){const names={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'},b=await p.locator(`[data-direction=${names[q.direction]}]`).boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.clock.runFor(900);await p.mouse.up();}
 else{await p.keyboard.down(q.direction);await p.clock.runFor(900);await p.keyboard.up(q.direction);}return q;
}
async function talk(p,mapId,portalId,complete=true){const q=await place(p,mapId,portalId,true);await p.keyboard.press('e');check(await p.locator('#pl-title').innerText().then(t=>t.includes(q.name)),mapId+'/'+portalId+' correct local guardian');
 if(complete){await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'完成交談，啟用入口',exact:true}).click();}return q;
}
const snapshot=p=>p.evaluate(()=>({map:PixelWorld.getSnapshot().mapId,gold:gameState.player.gold,ap:gameState.player.ap}));
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},timezoneId:'Asia/Taipei',isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);await p.clock.setSystemTime(new Date('2026-09-30T00:00:00+08:00'));
  const before=await snapshot(p);check(!(await place(p,'village','gate')).guard,mode+' village road has no gatekeeper');await cross(p,'village','gate',mode!=='desktop');check((await snapshot(p)).map==='azure_foothills',mode+' open road enters field');
  await cross(p,'azure_foothills','dungeon',mode!=='desktop');check((await snapshot(p)).map==='azure_foothills'&&await p.locator('#pw-message').innerText().then(t=>t.includes('完成交談')),mode+' unopened entrance blocks crossing');
  await talk(p,'azure_foothills','dungeon',false);await p.keyboard.press('Escape');check(await p.evaluate(()=>!PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('azure_foothills','dungeon'))),mode+' incomplete dialogue stays locked');
  await talk(p,'azure_foothills','dungeon');check(await p.evaluate(()=>PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('azure_foothills','dungeon'))),mode+' local dialogue persisted');await p.keyboard.press('Escape');
  await cross(p,'azure_foothills','village',mode!=='desktop');check((await snapshot(p)).map==='village',mode+' open road returns');
  check((await snapshot(p)).gold===before.gold&&(await snapshot(p)).ap===before.ap,mode+' local activation and road travel free');
  await cross(p,'azure_foothills','next');check((await snapshot(p)).map==='azure_foothills'&&await p.locator('#pw-message').innerText().then(t=>t.includes('需要等級')),mode+' open road still checks region level');
  await talk(p,'town','dungeon:exp');await p.keyboard.press('Escape');await cross(p,'town','dungeon:exp',mode!=='desktop');check(await p.locator('#pw-dialog.pw-hub-dialog[open]').isVisible(),mode+' guarded town dungeon entrance opens original chooser');await p.keyboard.press('Escape');
  await p.evaluate(()=>{gameState.player.level=999;gameState.player.ap=1000;gameState.endlessMode.unlocked=true;gameState.endlessMode.checkpoint=30;});
  for(const mapId of ['dungeon/exp/easy','time/jiazi','element/metal/1','endless/30']){
   const id=await p.evaluate(id=>{const c=PixelWorldData.createCatalog(PixelWorldBridge.sources());if(c.get(id))return id;const kind=id.split('/')[0];return c.entries.find(e=>e.kind===kind).id;},mapId);
   await cross(p,id,'exit',mode!=='desktop');check((await snapshot(p)).map===id,mode+' '+id+' exit waits for guardian');await talk(p,id,'exit');await p.keyboard.press('Escape');await cross(p,id,'exit');check((await snapshot(p)).map==='town',mode+' '+id+' enabled exit returns');
  }
  if(mode==='desktop'){
   const resources=await snapshot(p);
   for(const [gate,screen] of [['time','timeDungeons'],['element:metal','elements'],['endless','tower']]){
    await talk(p,'town',gate);await p.keyboard.press('Escape');await cross(p,'town',gate);check(await p.locator(`#pj-panel[data-screen=${screen}]`).isVisible()||await p.locator('#pw-dialog[open] :is(.pw-entry,.pw-hub-option)').count()>0,gate+' guardian opens original challenge chooser');await p.keyboard.press('Escape');
   }
   check((await snapshot(p)).gold===resources.gold&&(await snapshot(p)).ap===resources.ap,'opening challenge choosers never consumes resources');
   await talk(p,'endless/30','next');await p.keyboard.press('Escape');await cross(p,'endless/30','next');check((await snapshot(p)).map==='endless/30'&&await p.locator('#pw-message').innerText().then(t=>t.includes('目前可用起始層')),'activated tower gate still enforces checkpoint');
   // Every region has a real local dialogue interaction, with no chapter/level farming in this test.
   const regions=await p.evaluate(()=>RegionWorldSystem.regions.map(r=>r.id));
   for(const id of regions)check(!(await place(p,id,'previous')).guard,id+' regional road stays open');
   const variants=await p.evaluate(()=>{const c=PixelWorldData.createCatalog(PixelWorldBridge.sources());return [c.entries.filter(e=>e.kind==='dungeon').at(-1).id,'element/wood/15'];});
   for(const id of variants){await talk(p,id,'exit');await p.keyboard.press('Escape');await cross(p,id,'exit');check((await snapshot(p)).map==='town',id+' separate difficulty/floor exit works');}
   // Leaving a scouted dungeon returns to the original actor position, after opening that exit.
   await place(p,'village','gate');const anchor=await p.evaluate(()=>PixelWorld.getSnapshot().position);
   await p.evaluate(()=>{if(!PixelWorld.visitDungeon('exp','easy'))throw Error('Scout entry failed');});const scoutId=await p.evaluate(()=>PixelWorld.getSnapshot().mapId);
   // Keep the live return anchor while approaching the keeper by walking from a restored save containing it.
   await p.evaluate(()=>{PixelWorld.capturePosition();window.anchorSave=JSON.parse(JSON.stringify(gameState.pixelWorld));});await place(p,scoutId,'exit',true);
   await p.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld.returnAnchor=anchorSave.returnAnchor;PixelWorld.enter();});
   await p.keyboard.press('e');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();
   const activate=p.getByRole('button',{name:'完成交談，啟用入口',exact:true});if(await activate.count())await activate.click();await p.keyboard.press('Escape');
   await p.evaluate(()=>{PixelWorld.capturePosition();window.anchorSave=JSON.parse(JSON.stringify(gameState.pixelWorld));});const approach=await place(p,scoutId,'exit');await p.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld.returnAnchor=anchorSave.returnAnchor;PixelWorld.enter();});await p.keyboard.down(approach.direction);await p.clock.runFor(900);await p.keyboard.up(approach.direction);check(await p.evaluate(a=>PixelWorld.getSnapshot().mapId==='village'&&Math.hypot(PixelWorld.getSnapshot().position.x-a.x,PixelWorld.getSnapshot().position.y-a.y)<1,anchor),'enabled exit preserves original return anchor');
   await p.evaluate(()=>{delete gameState.pixelStory.dialogue[PixelGatekeepers.key('town','time')];});await talk(p,'town','time',false);await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();
   await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('QA gatekeeper storage failure');};});await p.getByRole('button',{name:'完成交談，啟用入口',exact:true}).click();check(await p.evaluate(()=>!PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('town','time'))),'failed gate save rolls back activation');check(await p.locator('#pl-feedback').innerText().then(t=>t.includes('存檔失敗')),'failed activation visible');await p.evaluate(()=>{window.writes=0;storage.setItem=function(...args){writes++;return put.apply(this,args);};});await p.getByRole('button',{name:'完成交談，啟用入口',exact:true}).evaluate(b=>{b.click();b.click();});check(await p.evaluate(()=>writes===1),'duplicate activation clicks make one save');await p.evaluate(()=>storage.setItem=put);await p.keyboard.press('Escape');
   check(await p.evaluate(()=>PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('town','time'))),'retry activation succeeds');
   await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check(await p.evaluate(()=>PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('town','time'))),'reload preserves local gate activation');
   await p.evaluate(()=>PixelSlotsUI.beginCreation('shadow'));await p.fill('#character-name','獨立守門紀錄');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
   check(await p.evaluate(()=>!Object.keys(gameState.pixelStory?.dialogue||{}).some(k=>k.startsWith(PixelGatekeepers.PREFIX))&&PixelGatekeepers.unlocked(PixelSlotsUI.slots().slots.guardian,PixelGatekeepers.key('town','time'))),'second class never inherits gate flags');
   const navigation=p.waitForEvent('load');await p.evaluate(()=>PixelSlotsUI.switchTo('guardian'));await navigation;await p.waitForFunction(()=>window.PixelWorld?.active);check(await p.evaluate(()=>PixelGatekeepers.unlocked(gameState,PixelGatekeepers.key('town','time'))),'switching back restores original class flags');
   await p.evaluate(()=>{gameState.player.level=150;gameState.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);gameState.pixelStory.dialogue.elder=true;PixelServiceAccess.withContinuation('iteration',()=>PixelJourney.open('iteration'));});await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();check(await p.evaluate(()=>!Object.keys(gameState.pixelStory.dialogue).some(k=>k.startsWith(PixelGatekeepers.PREFIX))&&gameState.pixelStory.dialogue.elder),'real iteration clears all entrance flags only');await p.keyboard.press('Escape');
  }
  await p.evaluate(()=>{gameState.player.level=999;});await talk(p,'town','longform',false);await p.screenshot({path:path.join(out,mode+'-guardian.png')});check(await p.locator('#pl-service').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' guardian dialog fits');await p.keyboard.press('Escape');await cross(p,'scarlet_forest','next');await p.clock.runFor(60);await p.screenshot({path:path.join(out,mode+'-gate.png')});check(await p.evaluate(()=>innerWidth===visualViewport.width&&document.documentElement.scrollWidth<=innerWidth),mode+' map viewport fits');await c.close();console.log(mode+' gatekeepers passed');
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS gatekeeper browser '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
