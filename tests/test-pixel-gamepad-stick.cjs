'use strict';
// Touch stick on phones, hidden stick and mount button on desktop, and gamepad movement and buttons.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/gamepad-stick');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
const check=(value,label)=>{assert.ok(value,label);results.push(label);};
const pos=p=>p.evaluate(()=>PixelWorld.getSnapshot().position);
// A fake standard-mapping pad the page polls through navigator.getGamepads().
const fakePad=()=>{window.fakePad={connected:true,index:0,id:'QA pad',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.fakePad];};
async function fresh(p){
 await p.goto('http://127.0.0.1:8322');if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');
 await p.click('#new-game-btn');await p.fill('#character-name','手把驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
 await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 await require('./pixel-encounter-helpers.cjs').field(p,'village');
}
// An open spot with room in every direction, so diagonal moves are not cut short by walls.
async function openSpot(p){await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('village'),c),T=D.TILE,ok=(x,y)=>D.canStand(m,x,y);
 for(let y=3;y<m.height-3;y++)for(let x=3;x<m.width-3;x++){const cx=(x+.5)*T,cy=(y+.5)*T;if([-2,-1,0,1,2].every(i=>[-2,-1,0,1,2].every(j=>ok(cx+i*T,cy+j*T)))&&m.portals.every(n=>Math.hypot(cx-(n.x+.5)*T,cy-(n.y+.5)*T)>160)&&PixelLife.npcs('village').every(n=>Math.hypot(cx-(n.x+.5)*T,cy-(n.y+.5)*T)>160)){PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'village',position:{x:cx,y:cy},facing:'down',spawnId:'village',returnAnchor:null};PixelWorld.enter();return;}}
 throw Error('no open spot');});await p.waitForTimeout(150);}
(async()=>{const browser=await chromium.launch();try{
 // Phone: the stick replaces the D-pad; a diagonal drag moves on both axes.
 for(const [mode,width,height] of [['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errors.push(mode+' '+e.message));
  await fresh(p);await openSpot(p);
  const stick=await p.locator('.pw-stick').boundingBox();
  check(stick&&stick.width>=96&&stick.x>=0&&stick.y>=0&&stick.x+stick.width<=width&&stick.y+stick.height<=height,mode+' stick visible inside viewport '+JSON.stringify(stick));
  check(await p.locator('.pw-dpad').count()===0&&await p.locator('#pw-mount').isVisible(),mode+' D-pad replaced, mount button kept');
  const s=await c.newCDPSession(p),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2,before=await pos(p);
  await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
  await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+40,y:cy-40}]});
  await p.waitForTimeout(400);
  const knob=await p.locator('.pw-stick-knob').evaluate(n=>getComputedStyle(n).transform);
  await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(80);
  const after=await pos(p);
  check(after.x-before.x>12&&before.y-after.y>12,mode+' diagonal drag moves up-right '+JSON.stringify({dx:after.x-before.x,dy:after.y-before.y}));
  check(knob!=='none',mode+' knob follows the thumb');
  check(await p.locator('.pw-stick-knob').evaluate(n=>!n.style.transform),mode+' knob recentres on release');
  const rest=await pos(p);await p.waitForTimeout(250);const still=await pos(p);check(rest.x===still.x&&rest.y===still.y,mode+' release stops movement');
  await p.screenshot({path:path.join(out,mode+'.png')});await c.close();
 }
 // Desktop: no touch stick or mount button; R and a gamepad work.
 const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();p.on('pageerror',e=>errors.push('desktop '+e.message));
 await p.addInitScript(fakePad);await fresh(p);await openSpot(p);
 check(await p.locator('.pw-stick').isHidden()&&await p.locator('#pw-mount').isHidden(),'desktop hides stick and mount button');
 await p.evaluate(()=>window.dispatchEvent(new Event('gamepadconnected')));
 const setPad=(f)=>p.evaluate(f);
 let before=await pos(p);await setPad(()=>{fakePad.axes=[.9,.9,0,0];});await p.waitForTimeout(400);await setPad(()=>{fakePad.axes=[0,0,0,0];});await p.waitForTimeout(80);
 let after=await pos(p);check(after.x-before.x>12&&after.y-before.y>12,'gamepad stick moves diagonally down-right '+JSON.stringify({dx:after.x-before.x,dy:after.y-before.y}));
 const rest=await pos(p);await p.waitForTimeout(250);const still=await pos(p);check(rest.x===still.x&&rest.y===still.y,'released stick stops');
 before=await pos(p);await setPad(()=>{fakePad.buttons[14].pressed=true;});await p.waitForTimeout(300);await setPad(()=>{fakePad.buttons[14].pressed=false;});await p.waitForTimeout(80);
 after=await pos(p);check(before.x-after.x>12&&Math.abs(after.y-before.y)<1,'gamepad D-pad left moves straight left');
 check(await p.evaluate(()=>PixelWorld.getSnapshot().facing==='left'),'traveller faces the pad direction');
 // Start opens the menu, D-pad moves focus, B closes it again.
 const press=async i=>{await setPad(new Function(`fakePad.buttons[${i}].pressed=true`));await p.waitForTimeout(60);await setPad(new Function(`fakePad.buttons[${i}].pressed=false`));await p.waitForTimeout(60);};
 await press(9);check(await p.evaluate(()=>document.getElementById('pw-dialog').open),'Start opens the travel menu');
 await p.evaluate(()=>{window.qaFocus=document.activeElement;});await press(13);
 check(await p.evaluate(()=>document.activeElement!==qaFocus&&document.getElementById('pw-dialog').contains(document.activeElement)),'D-pad moves focus inside the menu');
 await p.evaluate(()=>{window.qaFocus=document.activeElement;});await press(13);check(await p.evaluate(()=>document.activeElement!==qaFocus),'D-pad keeps stepping through the menu');
 check(await p.evaluate(()=>PixelWorld.getSnapshot().position.x)===after.x,'pad does not walk while the menu is open');
 await press(1);check(await p.evaluate(()=>!document.getElementById('pw-dialog').open),'B closes the menu');
 // Y rides once a mount is selected; Back opens the bag.
 await p.evaluate(()=>{gameState.pixelMounts={...(gameState.pixelMounts||{}),owned:['horse'],selectedId:'horse',riding:false,quests:{}};});
 await press(3);check(await p.evaluate(()=>PixelWorld.getSnapshot().mountId==='horse'),'Y mounts');
 await p.keyboard.press('r');await p.waitForTimeout(60);check(await p.evaluate(()=>PixelWorld.getSnapshot().mountId===null),'R dismounts on desktop');
 await press(8);check(await p.evaluate(()=>PixelLife.active),'Back opens the bag');await press(1);check(await p.evaluate(()=>!PixelLife.active),'B closes the bag');
 await p.screenshot({path:path.join(out,'desktop.png')});await c.close();
 check(errors.length===0,'no page errors '+errors.join(' | '));
 console.log('PASS gamepad and stick '+results.length+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
