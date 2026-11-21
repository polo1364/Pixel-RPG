'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/map-load-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(value,label){assert.ok(value,label);checks.push(label);}
// Model the previously cached data API: it had no automatic portal-contact export.
const staleData=fs.readFileSync(path.resolve(__dirname,'../js/pixel-world-data.js'),'utf8').replace('camera, portalAt, hash','camera, hash');
async function drawn(p){await p.waitForFunction(()=>window.PixelWorld?.active && document.querySelector('#pw-coordinates').textContent.length>0 && document.querySelector('#pw-mini').getContext('2d').getImageData(0,0,150,150).data.some(v=>v!==0));}
(async()=>{const b=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();let staleRequests=0;p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/js/pixel-world-data.js?v=world-map-20260927a',route=>{staleRequests++;return route.fulfill({contentType:'application/javascript',body:staleData});});
  if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322/index.html');await p.click('#new-game-btn');await p.fill('#character-name','快取修復驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'影殺真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await drawn(p);
  check(staleRequests===0,mode+' obsolete cached data URL never requested');
  check(await p.evaluate(()=>typeof PixelWorldData.portalAt==='function'&&PixelWorld.getSnapshot().mapId==='village'),mode+' matching data API starts character in village');
  check(await p.evaluate(()=>{const refs=[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href).filter(u=>/\/(js|css)\/pixel-/.test(u)&&!u.includes('/js/pixel-opening.js'));return new Set(refs.map(u=>new URL(u).searchParams.get('v'))).size===1;}),mode+' all pixel modules and styles share a revision');
  await p.locator('#pw-canvas').focus();const before=await p.evaluate(()=>PixelWorld.getSnapshot().position);await p.keyboard.down('ArrowUp');await p.waitForTimeout(300);await p.keyboard.up('ArrowUp');check(await p.evaluate(a=>PixelWorld.getSnapshot().position.y<a.y,before),mode+' rendered map accepts movement');
  await p.evaluate(()=>{PixelJourney.close();PixelLife.close();PixelWorld.leave();const id='fanglan',mapId=PixelNPCData.location(id,'town'),n=PixelLife.npcs(mapId).find(n=>n.id===id),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId);const position=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(o=>Math.hypot(v.x-(o.x+.5)*32,v.y-(o.y+.5)*32)>20));gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();});await drawn(p);check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='town'),mode+' town renders after map switch');
  await p.click('#pw-menu');await p.getByRole('button',{name:/保存進度/}).click();await p.reload();await p.click('#load-game-btn');await drawn(p);check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='town'&&gameState.player.name==='快取修復驗收'),mode+' original load restores saved town and character');
  await p.evaluate(async()=>{await Promise.all([PixelWorldRenderer.terrain,PixelWorldRenderer.atlas].map(i=>i.decode()));});await p.screenshot({path:path.join(out,mode+'-loaded.png'),animations:'disabled'});
  await c.close();console.log(mode+' load/cache checks passed');
 }
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS map cache recovery '+checks.length);
}finally{await b.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
