'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),out=path.resolve(__dirname,'../tmp/travel-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];const check=(v,t)=>{assert.ok(v,t);checks.push(t);};
async function fresh(p){if(!(globalThis.__openingSkip||=new WeakSet()).has(p)){await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());globalThis.__openingSkip.add(p);}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','村莊行旅驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));}
// Position fixtures only inside this fresh browser context. Dialogue, movement and payment use the real UI.
async function place(p,id,kind='array'){
 await p.evaluate(({id,kind})=>{PixelLife.close();PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(id),c);
 let point;if(kind==='keeper'){const n=PixelLife.npcs(id).find(n=>n.travelNode===id);point=[[0,1],[0,-1],[1,0],[-1,0]].map(([x,y])=>({x:(n.x+x+.5)*32,y:(n.y+y+.5)*32})).find(q=>D.canStand(m,q.x,q.y));}
 else {const a=m.portals.find(v=>v.id===(kind==='array'?'travel':kind));point={x:(a.x+.5)*32,y:(a.y+2.5)*32};if(a.guardId){gameState.pixelStory.dialogue ||= {};gameState.pixelStory.dialogue[a.guardId]=true;}}
 gameState.pixelWorld={version:1,mapId:id,position:point,facing:'up',spawnId:'village'};PixelWorld.enter();},{id,kind});
}
async function guard(p,id,activate=true){await place(p,id,'keeper');await p.keyboard.press('e');check(await p.locator('#pl-service').isVisible(),id+' local keeper dialogue');if(!activate)return;
 await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'完成交談，開通法陣',exact:true}).click();}
async function array(p,id,touch=false){await place(p,id);await p.locator('#pw-canvas').focus();
 if(touch){const b=await p.locator('[data-direction=up]').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.clock.runFor(900);await p.mouse.up();}
 else{await p.keyboard.down('ArrowUp');await p.clock.runFor(900);await p.keyboard.up('ArrowUp');}
 check(await p.locator('#pw-dialog').isVisible(),id+' walking into array opens chooser');
}
const current=p=>p.evaluate(()=>({map:PixelWorld.getSnapshot().mapId,gold:gameState.player.gold}));
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  await array(p,'village',mode!=='desktop');check(await p.locator('[data-travel-to=town]').isDisabled(),mode+' locked source disables destinations');await p.keyboard.press('Escape');
  await guard(p,'village',false);await p.keyboard.press('Escape');check(await p.evaluate(()=>!PixelTravel.unlocked(gameState,'village')),mode+' cancelled incomplete dialogue stays locked');
  await guard(p,'village');check(await p.evaluate(()=>PixelTravel.unlocked(gameState,'village')),mode+' completed local dialogue opens array');await p.keyboard.press('Escape');
  await array(p,'village');check(await p.locator('[data-travel-to=town]').isDisabled(),mode+' unvisited destination locked');await p.keyboard.press('Escape');
  await guard(p,'town');await p.keyboard.press('Escape');await p.evaluate(()=>gameState.player.gold=19);await array(p,'village');check(await p.locator('[data-travel-to=town]').isDisabled()&&await p.locator('[data-travel-to=town]').innerText().then(t=>t.includes('20')),mode+' insufficient fare visible');await p.keyboard.press('Escape');
  await p.evaluate(()=>gameState.player.gold=200);await array(p,'village');await p.locator('[data-travel-to=town]').click();await p.getByRole('button',{name:'取消',exact:true}).click();check((await current(p)).gold===200,mode+' cancel payment unchanged');
  await p.locator('[data-travel-to=town]').click();await p.getByRole('button',{name:'確認傳送 · 20 靈石',exact:true}).evaluate(b=>{b.click();b.click();});check(JSON.stringify(await current(p))===JSON.stringify({map:'town',gold:180}),mode+' duplicate clicks one fare and destination');
  await p.clock.runFor(500);check(!await p.locator('#pw-dialog').isVisible(),mode+' arrival latch never reopens chooser');
  check(await p.evaluate(()=>{const saved=JSON.parse(storage.getItem('pixel_rpg_game_save'));return saved.pixelWorld.mapId==='town'&&saved.player.gold===180&&PixelTravel.unlocked(saved,'village')&&PixelTravel.unlocked(saved,'town');}),mode+' fare position and flags persisted together');
  await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check((await current(p)).map==='town'&&(await current(p)).gold===180,mode+' real reload restores teleport');
  check(await p.evaluate(()=>innerWidth===visualViewport.width&&document.documentElement.scrollWidth<=innerWidth),mode+' viewport fits');
  if(mode==='desktop'){
   await p.evaluate(()=>{gameState.player.level=999;gameState.player.gold=500;});
   const villages=await p.evaluate(()=>PixelSettlements.villages);
   for(const v of villages){const id='village/'+v.id;
    await guard(p,id);check(await p.evaluate(id=>PixelTravel.unlocked(gameState,id),id),id+' unique keeper activation');await p.keyboard.press('Escape');
    await array(p,id);await p.locator('[data-travel-to=village]').click();const q=await p.evaluate(id=>PixelTravel.quote(gameState,PixelWorldData.createCatalog(PixelWorldBridge.sources()),PixelWorldBridge.context(),id,'village',PixelWorldData.checkAccess),id);
    const old=(await current(p)).gold;await p.getByRole('button',{name:`確認傳送 · ${q.cost} 靈石`,exact:true}).click();check((await current(p)).map==='village'&&(await current(p)).gold===old-q.cost,id+' paid array returns to origin');await p.evaluate(()=>gameState.player.gold=500);
    // Real road contact in both directions, with high-level fixture preventing combat progression setup.
    await place(p,v.region,'settlement');await p.keyboard.down('ArrowUp');await p.clock.runFor(900);await p.keyboard.up('ArrowUp');check((await current(p)).map===id,id+' outdoor road reaches village');
    await p.screenshot({path:path.join(out,v.id+'.png')});
    for(const key of ['inn','shop','home']){await place(p,id,'door:'+key);await p.keyboard.down('ArrowUp');await p.clock.runFor(900);await p.keyboard.up('ArrowUp');check((await current(p)).map===`interior/${id}/${key}`,id+' enters '+key);
     if(key!=='home')check(await p.evaluate(()=>PixelLife.npcs(PixelWorld.getSnapshot().mapId).length===1),id+' dedicated indoor '+key+' NPC');
     if(key==='shop'){
      await p.evaluate(()=>{const id=PixelWorld.getSnapshot().mapId,n=PixelLife.npcs(id)[0];PixelWorld.leave();gameState.pixelWorld={version:1,mapId:id,position:{x:(n.x+.5)*32,y:(n.y+1.5)*32},facing:'up',spawnId:'village'};PixelWorld.enter();});
      await p.keyboard.press('e');check(await p.locator('#pl-title').innerText().then(t=>t.includes(v.specialist[0])),id+' specialist has own dialogue');await p.getByRole('button',{name:'繼續交談',exact:true}).click();
      await p.getByRole('button',{name:v.specialist[3]==='workshop'?'使用裝備工坊':'看看補給',exact:true}).click();check(await p.locator(`#pj-panel[data-screen=${v.specialist[3]}]`).isVisible(),id+' specialist opens original service');await p.keyboard.press('Escape');
      await p.evaluate(()=>{const id=PixelWorld.getSnapshot().mapId;PixelWorld.leave();gameState.pixelWorld={version:1,mapId:id,position:{x:16.5*32,y:17.5*32},facing:'down',spawnId:'village'};PixelWorld.enter();});
     }
     await p.keyboard.down('ArrowDown');await p.clock.runFor(900);await p.keyboard.up('ArrowDown');check((await current(p)).map===id,id+' exits '+key);
    }
   }
   for(const [label,change,restore] of [
    ['changed wallet',()=>{gameState.player.gold=0;},()=>{gameState.player.gold=500;}],
    ['combat',()=>{isBattleInProgress=true;},()=>{isBattleInProgress=false;}],
    ['destination relocked',()=>{delete gameState.pixelStory.dialogue[PixelSettlements.guardId('town')];},()=>{gameState.pixelStory.dialogue[PixelSettlements.guardId('town')]=true;}],
   ]){
    await array(p,'village');await p.locator('[data-travel-to=town]').click();await p.evaluate(change);const old=await current(p);
    await p.getByRole('button',{name:'確認傳送 · 20 靈石',exact:true}).click();check(JSON.stringify(await current(p))===JSON.stringify(old),label+' blocks final payment');await p.evaluate(restore);await p.keyboard.press('Escape');
   }
   await place(p,'village','keeper');const balance=(await current(p)).gold;await p.keyboard.press('e');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();check(await p.getByRole('button',{name:'完成交談，開通法陣',exact:true}).count()===0&&(await current(p)).gold===balance,'repeat keeper dialogue never charges or unlocks twice');await p.keyboard.press('Escape');
   // A failing storage write cannot activate a new life or charge a trip.
   await p.evaluate(()=>PixelTravel.reset(gameState));await guard(p,'village',false);await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'繼續交談',exact:true}).click();
   await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('QA storage failure');};});await p.getByRole('button',{name:'完成交談，開通法陣',exact:true}).click();check(await p.evaluate(()=>!PixelTravel.unlocked(gameState,'village')),'failed activation rolls back flag');check(await p.locator('#pl-feedback').innerText().then(t=>t.includes('存檔失敗')),'activation error visible');await p.evaluate(()=>storage.setItem=put);await p.getByRole('button',{name:'完成交談，開通法陣',exact:true}).click();await p.keyboard.press('Escape');await guard(p,'town');await p.keyboard.press('Escape');
   await array(p,'village');await p.locator('[data-travel-to=town]').click();const old=await current(p);await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('QA travel storage failure');};});await p.getByRole('button',{name:'確認傳送 · 20 靈石',exact:true}).click();check(JSON.stringify(await current(p))===JSON.stringify(old),'failed payment restores gold and actor');check(await p.locator('.pw-dialog-note').innerText().then(t=>t.includes('還原')),'payment failure visible');await p.evaluate(()=>storage.setItem=put);await p.keyboard.press('Escape');
   // Remote interaction fails, and class-specific save slots never share array flags.
   await place(p,'village');await p.evaluate(()=>PixelLife.talk(PixelSettlements.guardId('village')));check(!await p.locator('#pl-service').isVisible(),'remote keeper interaction blocked');
   check(await p.evaluate(()=>PixelSlotsUI.slots().slots.guardian.pixelStory.dialogue[PixelSettlements.guardId('village')]===true),'current class owns flags');
   await p.evaluate(()=>{PixelLife.close();PixelWorld.leave();PixelSlotsUI.beginCreation('shadow');});
   check(await p.evaluate(()=>!PixelTravel.unlocked(gameState,'village')),'fresh class has no array flags');
   await p.fill('#character-name','另一位行旅者');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
   check(await p.evaluate(()=>!PixelTravel.unlocked(gameState,'village')&&PixelTravel.unlocked(PixelSlotsUI.slots().slots.guardian,'village')),'saved second class remains independent');
   const nav=p.waitForEvent('load');await p.evaluate(()=>PixelSlotsUI.switchTo('guardian'));await nav;await require('./pixel-service-test-helpers.cjs').worldReady(p);
   // Real iteration UI: failed reset preserves flags; successful reset clears only arrays.
   await p.evaluate(()=>{gameState.player.level=150;gameState.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);gameState.pixelStory.dialogue.elder=true;for(const n of PixelSettlements.nodes)gameState.pixelStory.dialogue[PixelSettlements.guardId(n.id)]=true;PixelWorld.enter();PixelServiceAccess.withContinuation('iteration',()=>PixelJourney.open('iteration'));});
   await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('QA reset failure');};});await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();check(await p.evaluate(()=>PixelSettlements.nodes.every(n=>PixelTravel.unlocked(gameState,n.id))),'failed iteration preserves flags');await p.evaluate(()=>storage.setItem=put);
   await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();check(await p.evaluate(()=>PixelSettlements.nodes.every(n=>!PixelTravel.unlocked(gameState,n.id))&&gameState.pixelStory.dialogue.elder),'successful iteration clears arrays preserves other dialogue');await p.keyboard.press('Escape');
  }
  await p.evaluate(()=>{gameState.player.level=999;});await place(p,'village/red_maple');await p.clock.runFor(80);await p.screenshot({path:path.join(out,mode+'-village.png')});await array(p,'village');await p.screenshot({path:path.join(out,mode+'-array.png')});
  check(await p.locator('#pw-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' array chooser fits width');
  check(await p.evaluate(()=>{
   const luminance=rgb=>rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
   return [...document.querySelectorAll('[data-travel-to]')].every(b=>{const style=getComputedStyle(b),bg=luminance(style.backgroundColor);return Number(style.opacity)===1&&[...b.children].every(n=>{const fg=luminance(getComputedStyle(n).color);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)>=4.5;});});
  }),mode+' locked and usable array text contrast at least 4.5');
  await c.close();console.log(mode+' travel checks passed');
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS travel browser '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
