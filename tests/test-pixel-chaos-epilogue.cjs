'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,approach,lines}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/chaos-qa'),results=[],errors=[];
const check=(v,label)=>{assert.ok(v,label);results.push(label);};
async function talk(p,id,mapId='village'){
 await p.evaluate(({id,mapId})=>{
  PixelJourney.close();PixelLife.close();PixelWorld.leave();mapId=PixelNPCData.location(id,mapId);
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId),n=all.find(n=>n.id===id);
  const pos=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(n=>Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>20));
  gameState.pixelWorld={version:1,mapId,position:pos,facing:'up',spawnId:'village'};PixelWorld.enter();
 },{id,mapId});
 await p.clock.runFor(80);await p.keyboard.press('e');
 return p.locator('.pl-dialogue').innerText();
}
(async()=>{const b=await chromium.launch();try{
 const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await fresh(p);check((await talk(p,'treekeeper')).includes('如今只剩'),'fresh character keeps original tree dialogue');check((await talk(p,'elder')).includes('沉寂三夜'),'fresh elder unchanged');
 await p.keyboard.press('Escape');await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();
 let nav=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles(path.join(out,'nine-export.json'));await nav;await p.waitForFunction(()=>PixelWorld.active||!!document.querySelector('#px-legacy-difficulty[open]'));if(await p.locator('#px-legacy-difficulty[open]').count()){await p.locator('#px-legacy-difficulty').getByRole('button',{name:'普通',exact:true}).click();await p.locator('#px-legacy-difficulty').getByRole('button',{name:'確認難度並保存',exact:true}).click();}await p.waitForFunction(()=>window.PixelWorld?.active);
 const ids=await p.evaluate(()=>PixelSaveSlots.ids);
 for(const id of ids){
  await p.evaluate(()=>{PixelJourney.close();PixelLife.close();});await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();
  nav=p.waitForEvent('load');await (await require('./pixel-pager-helpers.cjs').reveal(p,'#ps-slots [data-slot="'+id+'"]')).click();await nav;await p.waitForFunction(()=>PixelWorld.active||!!document.querySelector('#px-legacy-difficulty[open]'));if(await p.locator('#px-legacy-difficulty[open]').count()){await p.locator('#px-legacy-difficulty').getByRole('button',{name:'普通',exact:true}).click();await p.locator('#px-legacy-difficulty').getByRole('button',{name:'確認難度並保存',exact:true}).click();}await p.waitForFunction(()=>window.PixelWorld?.active);
  const r=await p.evaluate(()=>PixelStorySystem.view(gameState).route);
  await p.evaluate(()=>PixelServiceAccess.withContinuation('story',()=>PixelJourney.open('story')));
  check(await p.locator('.pst-ending').innerText().then(t=>r.ending.every(l=>t.includes(l))),'saved full ending '+r.id);
  check(await p.locator('.pst-journal').innerText().then(t=>t.includes(r.epilogue)&&!t.includes('尚未開放')),'saved epilogue '+r.id);
  await p.locator('.pst-ending').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,r.id+'-ending.png')});
  check((await talk(p,'treekeeper')).includes('重新有了靈光'),'restored tree dialogue '+r.id);
  check((await talk(p,'elder')).includes('古樹回光了'),'restored elder dialogue '+r.id);
  await p.evaluate(()=>{gameState.player.level=RegionWorldSystem.getRegionUnlockLevel(3,gameState.iteration.count);recalculateStats();});
  const ghost=await talk(p,'lusheng','nether_abyss');
  check(ghost.includes(r.id==='chain'?'自己決定何時渡河':'我卻總走不過'),'ghost freedom scoped to chain '+r.id);
  check(await p.evaluate(()=>PixelLife.npcs('village').find(n=>n.id==='treekeeper').lines[0].includes('如今只剩')&&PixelLife.npcs('nether_abyss').find(n=>n.id==='lusheng').lines[0].includes('我卻總走不過')),'NPC cache not mutated '+r.id);
 }
 // Exercise the exact saved transition that changes ambient dialogue, including rollback.
 await p.evaluate(()=>{const r=PixelStorySystem.view(gameState).route;gameState.player.level=RegionWorldSystem.getRegionUnlockLevel(9,gameState.iteration.count);recalculateStats();gameState.pixelStory.completed=gameState.pixelStory.completed.filter(id=>id!==r.chapterId);gameState.pixelStory.claimed=gameState.pixelStory.claimed.filter(id=>id!==r.chapterId);delete gameState.pixelStory.mementos[r.chapterId];gameState.pixelStory.chapters[r.chapterId].step=3;saveGame();});
 check((await talk(p,'treekeeper')).includes('如今只剩'),'before source action tree unchanged');
 await approach(p,'xuanheng','chaos_sea');await lines(p);
 const label=await p.evaluate(()=>PixelStorySystem.view(gameState).route.steps[3].confirmLabel);
 await p.evaluate(()=>{window.put=storage.setItem;storage.setItem=()=>{throw Error('QA source save failure');};});
 await p.getByRole('button',{name:label,exact:true}).click();
 check(await p.evaluate(()=>PixelStorySystem.view(gameState).step===3&&PixelStory.ambientLines(PixelLife.npcs('village').find(n=>n.id==='treekeeper'))[0].includes('如今只剩')),'failed source action keeps old ambient dialogue');
 await p.evaluate(()=>storage.setItem=put);await p.getByRole('button',{name:label,exact:true}).click();
 check(await p.evaluate(()=>PixelStorySystem.view(gameState).step===4&&!PixelStorySystem.view(gameState).complete),'source saved without prematurely completing finale');
 check((await talk(p,'treekeeper')).includes('重新有了靈光'),'tree changes at step four before tree confirmation');
 check((await talk(p,'elder')).includes('古樹回光了'),'elder changes at step four');
 await p.reload();await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
 check((await talk(p,'treekeeper')).includes('重新有了靈光'),'source ambient state survives reload');
 await p.evaluate(()=>PixelServiceAccess.withContinuation('story',()=>PixelJourney.open('story')));check(await p.locator('.pst-ending').count()===0,'source action alone does not unlock ending');
 check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'epilogue.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS epilogue browser '+results.length);
}finally{await b.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'epilogue-failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
