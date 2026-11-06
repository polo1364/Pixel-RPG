'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/npc-collision-qa');fs.mkdirSync(out,{recursive:true});const checks=[],errors=[];
function check(v,m){assert.ok(v,m);checks.push(m);}
async function place(p,mapId,npcId,dx,dy){return p.evaluate(({mapId,npcId,dx,dy})=>{PixelWorld.leave();const n=PixelLife.npcs(mapId).find(n=>n.id===npcId),center={x:(n.x+.5)*32,y:(n.y+.5)*32};gameState.pixelWorld={version:1,mapId,position:{x:center.x+dx,y:center.y+dy},facing:'down',spawnId:'village'};PixelWorld.enter();return center;},{mapId,npcId,dx,dy});}
async function move(p,cdp,dir,ms){if(cdp){const r=await p.locator(`[data-direction=${dir}]`).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await p.clock.runFor(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await p.locator('#pw-canvas').focus();const key='Arrow'+dir[0].toUpperCase()+dir.slice(1);await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);}}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const c=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage();const cdp=mode==='desktop'?null:await c.newCDPSession(p);p.on('pageerror',e=>errors.push(e.message));await p.clock.install();
 await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','NPC碰撞驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 for(const [dir,dx,dy]of[['up',0,48],['down',0,-48],['left',48,0],['right',-48,0]]){
  const center=await place(p,'interior/village/elder','elder',dx,dy);await move(p,cdp,dir,900);const s=await p.evaluate(()=>PixelWorld.getSnapshot());
  const d=Math.hypot(s.position.x-center.x,s.position.y-center.y);check(d>=19&&d<23,mode+' '+dir+' stops before NPC');
  check((s.position.x-center.x)*dx+(s.position.y-center.y)*dy>0,mode+' '+dir+' never passes through NPC');
  check(s.nearNpc==='elder',mode+' '+dir+' remains in dialogue range');
 }
 const center=await place(p,'interior/village/elder','elder',0,48);await move(p,cdp,'up',900);
 if(cdp)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
 check(await p.locator('#pl-service').isVisible(),mode+' collision does not block dialogue');
 if(cdp)await p.getByRole('button',{name:'繼續交談',exact:true}).tap();else{await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');}
 if(cdp)await p.getByRole('button',{name:'告辭',exact:true}).tap();else await p.getByRole('button',{name:'告辭',exact:true}).click();
 await move(p,cdp,'left',600);await move(p,cdp,'up',650);const around=await p.evaluate(()=>PixelWorld.getSnapshot());check(around.position.y<center.y&&around.position.x<center.x-32,mode+' can walk around NPC');
 await place(p,'interior/village/elder','elder',0,0);await move(p,cdp,'right',400);check(await p.evaluate(center=>PixelWorld.getSnapshot().position.x>center.x+19,center),mode+' old overlapping save can escape');
 // A generated town NPC uses the same runtime collision path.
 const n=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('town'),c),ns=PixelLife.npcs('town');return ns.find(n=>{const x=(n.x+.5)*32,y=(n.y+.5)*32;return [22,32,48].every(d=>D.canStand(m,x,y+d)&&ns.every(other=>other.id===n.id||Math.hypot(x-(other.x+.5)*32,y+d-(other.y+.5)*32)>24))&&m.portals.every(q=>Math.hypot(x-(q.x+.5)*32,y+48-(q.y+.5)*32)>64);});});const town=await place(p,'town',n.id,0,48);await move(p,cdp,'up',900);const s=await p.evaluate(()=>PixelWorld.getSnapshot());check(s.mapId==='town'&&Math.hypot(s.position.x-town.x,s.position.y-town.y)>=19&&Math.hypot(s.position.x-town.x,s.position.y-town.y)<23&&s.position.y>town.y,mode+' generated town NPC blocks walking');
 await p.evaluate(async()=>{await Promise.all([PixelWorldRenderer.terrain,PixelWorldRenderer.atlas].map(i=>i.decode()));});await p.clock.runFor(64);await p.screenshot({path:path.join(out,mode+'.png'),animations:'disabled'});
 await c.close();console.log(mode+' NPC collision passed');
 }
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS NPC browser '+checks.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));process.exitCode=1;});
