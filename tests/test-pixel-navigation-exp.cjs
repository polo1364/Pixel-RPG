'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/navigation-exp-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
function check(value,message){assert.ok(value,message);checks.push(message);}
async function menu(p,label){await p.click('#pw-menu');await p.locator('#pw-dialog').getByRole('button',{name:new RegExp(label)}).click();}
async function fits(p,selector,label){
 check(await p.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' fits viewport without overflow');
}
async function nav(p,expected,label){
 assert.deepEqual(await p.locator('.pj-nav button').evaluateAll(nodes=>nodes.filter(n=>!n.hidden).map(n=>n.dataset.page)),expected,label);checks.push(label);
}
(async()=>{const b=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','整備驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();
  await p.evaluate(()=>{gameState.player.exp=45;gameState.player.expToNext=100;updateUI();});await p.clock.runFor(100);
  check(await p.locator('#pw-exp-bar').evaluate(n=>n.value===45&&n.max===100),mode+' map experience uses original player values');
  check(await p.locator('#pw-exp').innerText()==='45 / 100',mode+' map experience numbers visible');await fits(p,'.pw-traveller',mode+' HUD');
  await p.screenshot({path:path.join(out,mode+'-map.png')});
  await menu(p,'角色與裝備');await nav(p,['character','bag','stats'],mode+' character tabs scoped');await fits(p,'#pj-panel',mode+' equipment');await fits(p,'.pj-experience',mode+' equipment experience');
  check(await p.locator('.pj-experience progress').evaluate(n=>n.value===45&&n.max===100),mode+' equipment experience correct');
  await p.screenshot({path:path.join(out,mode+'-equipment.png')});
  for(const page of ['bag','stats']){await p.locator(`[data-page="${page}"]`).click();check(await p.locator('#pj-panel').getAttribute('data-screen')===page,mode+' reachable '+page);}
  check(await p.locator('.pj-experience progress').evaluate(n=>n.value===45&&n.max===100),mode+' attributes experience correct');await fits(p,'.pj-experience',mode+' attributes experience');await p.keyboard.press('Escape');
  // Collection pages now come from their own hall keeper; only that hall's pages are offered.
  await visitService(p,'cards');await nav(p,['cards'],mode+' collection tabs scoped');await p.keyboard.press('Escape');
  await visitService(p,'achievements');await nav(p,['achievements','titles'],mode+' honors tabs scoped');await p.locator('#pj-panel button:visible').filter({hasText:/^稱號整備/}).first().click();check(await p.locator('#pj-panel').getAttribute('data-screen')==='titles',mode+' titles reachable');await p.keyboard.press('Escape');
  await visitService(p,'daily');await nav(p,[],mode+' daily page has no unrelated tabs');await p.keyboard.press('Escape');
  await p.click('#pw-menu');check(await p.locator('#pw-dialog').getByRole('button',{name:/一般商店/}).count()===0,mode+' shop removed from travel menu');await p.keyboard.press('Escape');
  // Place this disposable character beside the actual map pharmacist; interaction and purchase use UI controls.
  await p.evaluate(()=>{PixelWorld.leave();const D=PixelWorldData,catalog=D.createCatalog(PixelWorldBridge.sources()),mapId=PixelNPCData.location('herbalist'),map=D.makeMap(catalog.get(mapId),catalog),npc=PixelLife.npcs(mapId).find(n=>n.id==='herbalist');const position=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:(npc.x+dx+.5)*32,y:(npc.y+dy+.5)*32})).find(p=>D.canStand(map,p.x,p.y));if(!position)throw Error('No pharmacist fixture position');gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();});await p.clock.runFor(100);
  await p.click('#pw-interact');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'看看補給',exact:true}).click();await nav(p,[],mode+' merchant page isolated');
  check(await p.locator('#pj-panel').getAttribute('data-screen')==='shop',mode+' pharmacist opens shop');await fits(p,'#pj-panel',mode+' merchant');
  const gold=await p.evaluate(()=>gameState.player.gold);await p.locator('[data-shop-index="0"]').click();await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();check(await p.evaluate(before=>gameState.player.gold===before-75,gold),mode+' merchant purchase preserves original cost');await p.keyboard.press('Escape');
  await p.evaluate(()=>{gameState.player.exp=0;gameState.player.expToNext=200;gameState.player.level++;updateUI();});await p.clock.runFor(100);
  check(await p.locator('#pw-exp-bar').evaluate(n=>n.value===0&&n.max===200),mode+' HUD updates experience after level change');
  await menu(p,'角色與裝備');check(await p.locator('.pj-experience progress').evaluate(n=>n.value===0&&n.max===200),mode+' reopened equipment uses new experience target');await p.keyboard.press('Escape');
  await c.close();console.log(mode+' passed');
 }
 check(errors.length===0,'no browser runtime errors: '+errors.join(';'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors},null,2));console.log(checks.length+' checks passed');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
