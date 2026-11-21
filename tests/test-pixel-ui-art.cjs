'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/ui-art-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(v,t){assert.ok(v,t);results.push(t);}
async function loaded(p,selector){await p.waitForFunction(s=>[...document.querySelectorAll(s)].length>0&&[...document.querySelectorAll(s)].every(i=>i.complete&&i.naturalWidth>0),selector);}
async function fits(p,selector,label){check(await p.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label);}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','圖片素材驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.click('#pw-bag');await loaded(p,'.pj-art img');check(await p.locator('.pj-art img').first().getAttribute('src').then(s=>s.includes('chest')),mode+' starter pack uses chest image');
  await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();await p.getByRole('button',{name:'整理行囊',exact:true}).click();await loaded(p,'.pj-list .pj-art img');
  check(await p.evaluate(()=>[...document.querySelectorAll('.pj-list .pj-item')].every(n=>!!n.querySelector('img')&&!!n.querySelector('strong').textContent)),mode+' every inventory row retains image and text');
  await p.screenshot({path:path.join(out,mode+'-bag.png')});
  const gear=await p.evaluate(()=>gameState.inventory.find(i=>getPlayerEquipmentSlot(i)==='weapon'));
  await p.locator(`[data-item-id="${gear.id}"]`).click();await loaded(p,'.pj-detail-art img');
  check(await p.evaluate(()=>document.querySelector('.pj-detail-art img').src===document.querySelector('.pj-item[aria-pressed=true] img').src),mode+' detail and selected item artwork agree');
  await p.getByRole('button',{name:'裝備到主手',exact:true}).click();await p.locator('[data-page="character"]').click();await loaded(p,'.pj-slot-art img');
  check(await p.locator('.pj-slot-art img').count()===10,mode+' all ten equipment slots have images');
  check(await p.locator('[data-equipment-slot="weapon"] img').getAttribute('src').then(s=>s.startsWith('assets/equipment/')),mode+' equipped weapon uses equipment art');
  check(await p.locator('.pj-slot-art.is-empty').count()>0,mode+' vacant slots remain visibly marked');
  await fits(p,'#pj-panel',mode+' illustrated equipment page fits viewport');await p.screenshot({path:path.join(out,mode+'-equipment.png')});
  await require('./pixel-service-test-helpers.cjs').visitService(p,'shop');await loaded(p,'.pj-list .pj-art img');await p.locator('[data-shop-index="0"]').click();await loaded(p,'.pj-detail-art img');await fits(p,'#pj-panel',mode+' shop art fits viewport');
  await p.keyboard.press('Escape');
  // The innkeeper now works inside the inn: stand beside her there, then use the real interact control.
  await p.evaluate(()=>{PixelWorld.leave();const home=PixelNPCData.location('innkeeper','village'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(home),c),n=PixelLife.npcs(home).find(n=>n.id==='innkeeper'),position=[[0,1],[1,0],[-1,0],[0,-1]].map(([x,y])=>({x:(n.x+x+.5)*32,y:(n.y+y+.5)*32})).find(v=>D.canStand(m,v.x,v.y));gameState.pixelWorld={version:1,mapId:home,position,facing:'up',spawnId:'village'};PixelWorld.enter();});await p.waitForTimeout(200);await p.click('#pw-interact');await loaded(p,'#pl-service .pl-portrait img');
  check(await p.locator('#pl-service .pl-portrait img').getAttribute('alt')==='禾嫂',mode+' actual innkeeper dialogue uses matching portrait');
  await p.keyboard.press('Enter');const firstChoice=await p.evaluate(()=>document.activeElement.textContent);await p.keyboard.press('ArrowRight');check(await p.evaluate(f=>{const a=document.activeElement;return a.tagName==='BUTTON'&&!!a.closest('#pl-service')&&a.textContent!==f;},firstChoice),mode+' portrait does not break keyboard choices');
  await fits(p,'#pl-service',mode+' NPC dialogue fits viewport');await p.screenshot({path:path.join(out,mode+'-npc.png')});
  // Visual fixture only: render each existing NPC art through the same portrait helper.
  // It neither changes NPC identities in the map nor writes to the saved game.
  for(const file of fs.readdirSync(path.resolve(__dirname,'../assets/pixel-npcs')).filter(f=>f.endsWith('.png'))){
   await p.evaluate(f=>document.querySelector('#pl-service .pl-portrait').replaceWith(PixelUIArt.portrait({name:'素材驗收',art:'assets/pixel-npcs/'+f})),file);await loaded(p,'#pl-service .pl-portrait img');
   check(await p.locator('#pl-service .pl-portrait img').evaluate(i=>{const r=i.getBoundingClientRect();return Math.abs((r.width/i.naturalWidth)/(r.height/i.naturalHeight)-1)<.015;}),mode+' undistorted NPC '+file);
  }
  await p.keyboard.press('Escape');
  check(await p.evaluate(()=>{const n=PixelUIArt.icon('https://invalid.example/asset.png','物');return !n.querySelector('img')&&n.textContent==='物';}),mode+' unknown external artwork uses local text fallback');
  const fallback=await p.evaluate(()=>{const n=PixelUIArt.icon('assets/items/elixir-herb.webp','藥');n.querySelector('img').dispatchEvent(new Event('error'));return !n.querySelector('img')&&!n.firstChild.hidden&&n.textContent==='藥';});check(fallback,mode+' missing artwork retains readable fallback');
  await c.close();console.log(mode+' images passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS UI art '+results.length);
}finally{await b.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
