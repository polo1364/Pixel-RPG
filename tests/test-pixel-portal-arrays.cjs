'use strict';
// 各地傳送陣造型各異、陣心對準觸發點；傳送特效只蓋畫面，換圖與扣款立即生效，可跳過，減少動態時不播。
const assert=require('node:assert/strict');const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{fixture}=require('./test-pixel-roads-browser.cjs'),{step}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
(async()=>{const b=await chromium.launch();try{await Promise.all([['desktop',1440,900],['phone',390,844],['landscape',844,390]].map(async([mode,width,height])=>{
 const errors=[],touch=mode!=='desktop',p=await(await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})).newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);
 await p.evaluate(async()=>{await PixelPortalArt.image.decode();gameState.player.gold=5000;gameState.player.ap=0;gameState.apRegenTime=Date.now()+86400000;});
 if(mode==='desktop'){
  const a=await p.evaluate(()=>{const A=PixelPortalArt,D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),maps=c.entries.filter(e=>['town','village','region'].includes(e.kind)),n=document.createElement('canvas');n.width=n.height=240;const x=n.getContext('2d',{willReadFrequently:true}),looks=[],bits=[];
   for(const e of maps){const m=D.makeMap(e,c),q=m.portals.find(v=>v.group==='longform');x.clearRect(0,0,240,240);A.draw(x,m,q,{x:(q.x+.5)*32-120,y:(q.y+.5)*32-140});let h=0,ink=0;const d=new Uint32Array(x.getImageData(0,0,240,240).data.buffer);for(let i=0;i<d.length;i++)if(d[i]){ink++;h=(Math.imul(h,31)+d[i]+i)|0;}looks.push([e.id,A.keyFor(e),h,ink,x.getImageData(120,140,1,1).data[3]]);}
   for(const key of A.keys){x.clearRect(0,0,240,240);A.bit(x,{...A.styleFor({id:key}),c:['#000000','#ff0000','#ffffff']},120,120,40,.3);let h=0;for(const v of new Uint32Array(x.getImageData(0,0,240,240).data.buffer))h=(Math.imul(h,31)+v)|0;bits.push(h);}
   return {looks,bits,other:c.entries.every(e=>A.keys.includes(A.keyFor(e)))};});
  check(a.looks.length===18,'eighteen places have an array');check(a.looks.every(v=>v[0]===v[1]),'each place uses its own design');
  check(new Set(a.looks.map(v=>v[2])).size===18&&a.looks.every(v=>v[3]>4000),'all designs differ');check(a.looks.every(v=>v[4]===255),'platform centre lies on the trigger');
  check(new Set(a.bits).size===18,'every place drifts something different');check(a.other,'dungeons borrow a matching style');
 }
 const go=async()=>{await p.evaluate(()=>{PixelJourney.close();PixelLife.close();PixelWorld.closeDialog();});await fixture(p,'village','longform');await p.evaluate(()=>{gameState.pixelStory.dialogue[PixelGatekeepers.key('village','longform')]=true;});await step(p,'up',touch,900);await p.locator('#pw-dialog.pw-teleport-dialog[open]').waitFor();
  await p.locator('[data-teleport-pin=town]').evaluate(n=>n.click());await p.locator('[data-teleport-to=town]').evaluate(n=>n.click());return p.locator('.pw-teleport-actions button').last().evaluate(n=>{const gold=gameState.player.gold;n.click();return {active:PixelTeleportFX.active,map:PixelWorld.getSnapshot().mapId,paid:gold-gameState.player.gold,saved:JSON.parse(storage.getItem('pixel_rpg_game_save')).pixelWorld.mapId};});};
 let r=await go();check(r.active&&r.map==='town'&&r.paid===200&&r.saved==='town',mode+' effect starts after arrival and fare are saved');
 const cover=await p.evaluate(()=>{const n=document.querySelector('.pw-teleport-fx').getBoundingClientRect(),t=PixelTeleportFX.times,c=document.querySelector('.pw-teleport-fx'),x=c.getContext('2d'),look=v=>{PixelTeleportFX.debug.at(v);const d=x.getImageData(0,0,c.width,c.height).data;let solid=0;for(let i=3;i<d.length;i+=400)if(d[i]>250)solid++;return solid/(d.length/400);};
  return {full:n.width>=innerWidth-1&&n.height>=innerHeight-1,hide:PixelTeleportFX.hiding,mid:look(t.DEPART+t.PASSAGE*.5),end:look(t.DEPART+t.PASSAGE+t.ARRIVE*.97)};});
 check(cover.full&&cover.mid>.99,mode+' passage covers the whole screen');check(cover.end<.05,mode+' new map is revealed at the end');check(cover.hide,mode+' traveller hidden until the light lands');
 await p.evaluate(()=>PixelTeleportFX.debug.at(0));await p.clock.runFor(6000);check(await p.evaluate(()=>!PixelTeleportFX.active&&!PixelTeleportFX.hiding&&!document.querySelector('.pw-teleport-fx,.pw-teleporting')),mode+' effect ends and controls return');
 r=await go();check(r.active,mode+' plays again');if(touch)await p.touchscreen.tap(width/2,height/2);else await p.mouse.click(width/2,height/2);check(await p.evaluate(()=>!PixelTeleportFX.active&&PixelWorld.getSnapshot().mapId==='town'),mode+' tap skips');
 if(!touch){r=await go();await p.keyboard.press('ArrowDown');check(r.active&&await p.evaluate(()=>!PixelTeleportFX.active),'key skips');}
 await p.evaluate(()=>{PixelSettings.reducedMotion=()=>true;});r=await go();check(!r.active&&r.map==='town',mode+' reduced motion changes map directly');assert.deepEqual(errors,[]);
}));console.log('PASS portal arrays',checks,'checks');}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
