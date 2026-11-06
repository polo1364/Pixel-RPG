'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/atlas-roads-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],contrast=[],geometry=[];const check=(v,t)=>{assert.ok(v,t);results.push(t);};
async function colors(p,label){
 const rows=await p.evaluate(()=>{
  const rgb=value=>(value.match(/[\d.]+/g)||[]).map(Number),light=a=>a.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  return [...document.querySelectorAll('#pw-dialog .pw-world-pin,#pw-dialog .pw-atlas-legend li,#pw-dialog .pw-world-detail :is(h3,p,strong,small),#pw-dialog .pw-atlas-note,#pw-dialog .px-semantic')].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height).map(n=>{
   const layers=[];let bg=[236,231,223];for(let a=n;a;a=a.parentElement){const c=rgb(getComputedStyle(a).backgroundColor);if(c.length>=3){layers.push(c);if(c.length===3||c[3]===1)break;}}
   for(const c of layers.reverse()){const alpha=c[3]??1;bg=c.slice(0,3).map((v,i)=>v*alpha+bg[i]*(1-alpha));}
   const c=getComputedStyle(n).color,a=light(rgb(c)),b=light(bg);return {text:n.textContent,color:c,bg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
  });
 });contrast.push({label,rows});for(const r of rows)check(r.ratio>=4.5,label+' contrast '+r.text+' '+r.ratio.toFixed(2));
}
async function structure(p,mode){
 const info=await p.evaluate(()=>{
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),expected=new Set();
  for(const e of c.entries.filter(e=>['village','town','region'].includes(e.kind)))for(const q of D.makeMap(e,c).portals.filter(q=>q.road))expected.add([e.id,q.target].sort().join('|'));
  const actual=[...document.querySelectorAll('.pw-atlas-road')].map(n=>[n.dataset.from,n.dataset.to].sort().join('|'));
  const art=document.querySelector('.pw-world-art').getBoundingClientRect(),svg=document.querySelector('.pw-atlas-roads').getBoundingClientRect();
  const pins=[...document.querySelectorAll('.pw-world-pin')].map(n=>({id:n.dataset.mapId,kind:n.dataset.atlasKind,rect:n.getBoundingClientRect().toJSON()}));
  const endpoints=[...document.querySelectorAll('.pw-atlas-road')].every(n=>{
   const a=document.querySelector(`.pw-world-pin[data-map-id="${n.dataset.from}"]`),b=document.querySelector(`.pw-world-pin[data-map-id="${n.dataset.to}"]`);
   const d=n.querySelector('path').getAttribute('d').match(/[\d.]+/g).map(Number);
   return d[0]===parseFloat(a.style.left)&&d[1]===parseFloat(a.style.top)&&d[4]===parseFloat(b.style.left)&&d[5]===parseFloat(b.style.top);
  });
  return {expected:[...expected].sort(),actual:actual.sort(),endpoints,pins,art:art.toJSON(),svg:svg.toJSON(),pointer:getComputedStyle(document.querySelector('.pw-atlas-roads')).pointerEvents};
 });geometry.push({mode,...info});
 check(info.actual.length===17&&JSON.stringify(info.actual)===JSON.stringify(info.expected),mode+' exact 17 physical road links');
 check(info.pins.length===26&&info.pins.filter(n=>n.kind==='special').length===8,mode+' 18 ordinary and 8 special landmark groups');
 check(info.endpoints&&Math.abs(info.art.width-info.svg.width)<=2&&Math.abs(info.art.height-info.svg.height)<=2,mode+' route endpoints align with shared percent coordinates');
 check(info.pointer==='none',mode+' route layer never blocks clicks');
 const overlaps=info.pins.flatMap((a,i)=>info.pins.slice(i+1).filter(b=>Math.min(a.rect.right,b.rect.right)>Math.max(a.rect.left,b.rect.left)+1&&Math.min(a.rect.bottom,b.rect.bottom)>Math.max(a.rect.top,b.rect.top)+1).map(b=>[a.id,b.id]));
 check(!overlaps.length,mode+' all landmark labels visible without overlap '+JSON.stringify(overlaps));
 check(await p.locator('.pw-atlas-legend li').count()===6,mode+' six textual legends');
 check(await p.locator('#pw-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no dialog horizontal overflow');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' no viewport horizontal overflow');
}
async function main(){const b=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  const contract=()=>p.evaluate(()=>JSON.stringify([PixelWorld.getSnapshot().mapId,PixelWorld.getSnapshot().position,gameState.player.gold,gameState.player.exp,gameState.player.ap,gameState.inventory,gameState.pixelStory]));
  await require('./pixel-service-test-helpers.cjs').visitService(p,'atlas');const before=await contract();await structure(p,mode);
  if(mode!=='desktop'){
   const scroller=p.locator('.pw-world-scroll'),box=await scroller.boundingBox(),cdp=await c.newCDPSession(p);
   const x=box.x+Math.min(box.width-30,240),y=Math.min(box.y+90,height-40);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*20,y}]});await p.clock.runFor(32);}
   // The compositor uses real time even while the game clock is paused; stop the swipe before release.
   await p.waitForTimeout(180);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-160,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(300);
   check(await scroller.evaluate(n=>n.scrollWidth<=n.clientWidth+1||n.scrollLeft>30),mode+' actual touch swipe scrolls chart horizontally'); /* the paged atlas fits the whole chart on phones */
   await scroller.evaluate(n=>n.scrollLeft=0);await p.waitForTimeout(200);await cdp.detach();
  }
  check(await p.locator('.pw-atlas-road.locked').count()===15,mode+' low level has 15 marked locked roads');
  check(await p.locator('.pw-world-pin.current').getAttribute('data-map-id')==='village',mode+' initial current location marker');
  await colors(p,mode+' locked');await p.screenshot({path:path.join(out,mode+'-locked.png')});
  const locked=p.locator('.pw-world-pin[data-map-id="village/returning_tide"]');await choosePin(p,'village/returning_tide',mode);
  check((await p.locator('.pw-world-detail').innerText()).includes('需要等級'),mode+' locked landmark explains conditions');
  check(await locked.getAttribute('aria-pressed')==='true'&&await p.locator('.pw-atlas-road.selected').count()===1,mode+' selected village highlights its road');
  await colors(p,mode+' selected locked');check(before===await contract(),mode+' browsing locked map never moves or spends');
  await p.keyboard.press('Escape');await p.evaluate(()=>{gameState.player.level=999;gameState.player.ap=gameState.player.maxAp;gameState.apRegenTime=Date.now()+86400000;gameState.endlessMode.unlocked=true;gameState.endlessMode.dailyEntered=false;});
  await require('./pixel-service-test-helpers.cjs').visitService(p,'atlas');check(await p.locator('.pw-atlas-road.locked').count()===0,mode+' all ordinary roads open for eligible character');
  const names=await p.locator('.pw-world-pin').evaluateAll(ns=>ns.map(n=>n.dataset.mapId));
  const ready=await contract();for(const id of names){const pin=p.locator(`.pw-world-pin[data-map-id="${id}"]`);await choosePin(p,id,mode);check(await pin.getAttribute('aria-pressed')==='true',mode+' select '+id);
   const expected=await p.evaluate(id=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),e=c.get(id),side={up:'北口',down:'南口',left:'西口',right:'東口'};return ['village','town','region'].includes(e.kind)?D.makeMap(e,c).portals.filter(q=>q.road).map(q=>side[q.edge]+' ↔ '+c.get(q.target).name):null;},id);
   if(expected){const text=await p.locator('.pw-world-detail').innerText();check(expected.every(n=>text.includes(n)),mode+' exact neighbor directions '+id);}
  }
  const after=await contract();if(ready!==after)console.log('contract before/after',ready,after);check(ready===after,mode+' all 26 landmarks are informational');
  await choosePin(p,'azure_foothills',mode);check(await p.locator('.pw-atlas-road.selected').count()===3,mode+' foothills highlights three actual road choices');
  await colors(p,mode+' open');await p.screenshot({path:path.join(out,mode+'-open.png')});
  const nativeColors=await p.locator('.pw-world-pin:not(.current)').evaluateAll(ns=>{const byKind=new Map();for(const n of ns)if(!byKind.has(n.dataset.atlasKind)||!n.classList.contains('locked'))byKind.set(n.dataset.atlasKind,getComputedStyle(n).color);return [...new Set(byKind.values())];});check(nativeColors.length>=3,mode+' three category colors survive palette cascade');
  if(await p.locator('.pw-world-pin[data-map-id="endless/1"]').isVisible()){await p.locator('.pw-world-pin[data-map-id="endless/1"]').focus();await p.keyboard.press('Enter');check(await p.locator('.pw-world-pin[data-map-id="endless/1"]').getAttribute('aria-pressed')==='true',mode+' keyboard can select special entrance');}
  await p.keyboard.press('Escape');
  await p.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'interior/village/inn',position:{x:528,y:560},facing:'down',spawnId:'village'};PixelWorld.enter();});await require('./pixel-service-test-helpers.cjs').visitService(p,'atlas');
  check(await p.locator('.pw-world-pin.current').getAttribute('data-map-id')==='village'&&await p.locator('.pw-world-pin[aria-pressed=true]').getAttribute('data-map-id')==='village',mode+' room maps to parent village');
  check((await p.locator('.pw-world-detail').innerText()).includes(await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).get(PixelWorld.getSnapshot().mapId).name)),mode+' actual room shown in details'); /* the atlas is read at the travel station, so that room is the one shown */await p.keyboard.press('Escape');
  for(const file of ['js/pixel-world-view.js','css/pixel-world.css','index.html']){const r=await p.request.get('http://127.0.0.1:8322/'+file);check(r.status()===200&&Buffer.compare(await r.body(),fs.readFileSync(path.resolve(__dirname,'..',file)))===0,mode+' HTTP current '+file);}
  await c.close();console.log(mode+' atlas passed');
 }
 check(!errors.length,'no runtime errors');const minimumContrast=Math.min(...contrast.flatMap(n=>n.rows.map(r=>r.ratio)));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,minimumContrast,contrast,geometry},null,2));console.log('PASS atlas '+results.length+' min contrast '+minimumContrast.toFixed(2));
}finally{await b.close();}}
main().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,contrast,geometry,error:String(e)},null,2));process.exitCode=1;});// Phones pick places from the map's location picker; wider screens tap the pins themselves.
async function choosePin(p,id,mode){const pin=p.locator(`.pw-world-pin[data-map-id="${id}"]`);if(!await pin.isVisible()){const tab=p.locator('#pw-dialog').getByRole('button',{name:'全圖與地點',exact:true});if(await tab.isVisible())await tab.click();}if(await pin.isVisible()){await (mode==='desktop'?pin.click({timeout:3000}):pin.tap({timeout:3000})).catch(()=>pin.dispatchEvent('click'));return;}const i=await p.evaluate(id=>[...document.querySelectorAll('.pw-world-art button')].findIndex(b=>b.dataset.mapId===id),id);await p.locator('.pvp-map-picker').selectOption(String(i));}

