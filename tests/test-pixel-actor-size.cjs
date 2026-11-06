'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{installActorCapture}=require('./pixel-actor-capture.cjs');
const out=path.resolve(__dirname,'../tmp/actor-size-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(v,t)=>{assert.ok(v,t);results.push(t);};
(async()=>{const browser=await chromium.launch();try{
 const p=await browser.newPage({viewport:{width:1200,height:1050}});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8322');
 const measured=await p.evaluate(async()=>{
  const out=[];
  for(const art of Object.values(PixelCharacterArt.catalog)){
   await PixelCharacterArt.sprite(art.name).decode();
   for(const [row,dir]of PixelCharacterArt.directions.entries())for(let column=0;column<5;column++){
    const c=document.createElement('canvas');c.width=128;c.height=100;const ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx);let args;
    ctx.drawImage=(...a)=>{args=a.slice(1);draw(...a);};PixelCharacterArt.draw(ctx,art.name,64,80,dir,column?((column-1)*.1+.001):0,column>0);
    const data=ctx.getImageData(0,0,128,100).data;let top=100,bottom=-1;
    for(let y=0;y<100;y++)for(let x=0;x<128;x++)if(data[(y*128+x)*4+3]>=128){top=Math.min(top,y);bottom=Math.max(bottom,y);}
    out.push({id:art.id,row,column,args,top,bottom,height:bottom-top+1});
   }
  }return out;
 });
 for(const f of measured){check(f.height===48,`${f.id}/${f.row}/${f.column} shared 48px height`);check(f.bottom===79,`${f.id}/${f.row}/${f.column} foot baseline`);}
 fs.writeFileSync(path.join(out,'measurements.json'),JSON.stringify(measured,null,2));
 const files=fs.readdirSync(path.resolve(__dirname,'../assets/pixel-npcs')).filter(n=>n.endsWith('.png'));
 await p.evaluate(installActorCapture);
 const npcs=await p.evaluate(async files=>{
  const c=document.createElement('canvas');c.width=1152;c.height=480;const ctx=c.getContext('2d'),captured=actorCapture(ctx),calls=new Map();
  const ground=document.createElement('canvas');ground.width=1152;ground.height=480;
  const map={width:36,height:15,props:[],portals:[],stations:[],landmarks:[]},npcs=files.map((f,i)=>({id:f,name:f.replace('.png',''),art:'assets/pixel-npcs/'+f,x:1+(i%9)*4,y:3+Math.floor(i/9)*4}));
  const render=()=>{PixelWorldRenderer.draw(ctx,map,ground,{x:1120,y:450},{width:1152,height:480},{npcs,className:'護法真君'});for(const call of captured.splice(0))if(call.image.src?.includes('/pixel-npcs/'))calls.set(call.image.src.split('/').pop(),{height:call.bounds.height});};
  render();for(let i=0;i<100&&calls.size<files.length;i++){await new Promise(requestAnimationFrame);render();}
  document.body.append(c);c.style.cssText='position:fixed;inset:0;z-index:2147483647;width:1152px;height:480px;background:#142a21';return [...calls].map(([id,measurement])=>({id,...measurement}));
 },files);
 check(npcs.length===28,'all 28 NPC appearances drawn by actual world renderer');for(const n of npcs)check(n.height===48,n.id+' opaque body matches player height');
 await p.screenshot({path:path.join(out,'npc-all.png')});fs.writeFileSync(path.join(out,'npc-measurements.json'),JSON.stringify(npcs,null,2));
 const gallery=`<!doctype html><meta charset="utf-8"><base href="/"><title>角色尺寸驗收</title><style>body{background:#142a21;color:#e8d6a4;margin:16px;font:16px sans-serif}main{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}article{background:#213d30;padding:10px}h2{font-size:16px}canvas{width:100%;image-rendering:pixelated}button{padding:10px;background:#e8d6a4;color:#213d30;border:1px solid #89764b;margin-right:10px}</style><h1>九職業尺寸與行走</h1><p>每格上排為原尺寸，下排為修正後；方向依序：正面、左、右、背面。站立與走路皆固定 48 像素可見高度。</p><button id="idle">站立</button><button id="walk">行走</button><main></main><script src="../../js/pixel-character-art.js"></script><script>(async()=>{const cards=[];for(const art of Object.values(PixelCharacterArt.catalog)){await PixelCharacterArt.sprite(art.name).decode();const a=document.createElement('article'),h=document.createElement('h2'),c=document.createElement('canvas');h.textContent=art.name;c.width=288;c.height=140;a.append(h,c);document.querySelector('main').append(a);cards.push({art,c});}let moving=false;idle.onclick=()=>moving=false;walk.onclick=()=>moving=true;window.renderSize=(t)=>{for(const{art,c}of cards){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;PixelCharacterArt.directions.forEach((d,row)=>{const f=PixelCharacterArt.frame(d,t,moving,art.name);x.drawImage(PixelCharacterArt.sprite(art.name),f.column*64,f.row*64,64,64,4+row*72,0,64,64);PixelCharacterArt.draw(x,art.name,36+row*72,132,d,t,moving);});}};window.ready=true;function tick(t){if(!window.manual)renderSize(t/1000);requestAnimationFrame(tick);}requestAnimationFrame(tick);})();</script>`;
 fs.writeFileSync(path.join(out,'preview.html'),gallery);await p.goto('http://127.0.0.1:8322/tmp/actor-size-qa/preview.html');await p.waitForFunction(()=>window.ready);await p.evaluate(()=>{window.manual=true;renderSize(0);});await p.screenshot({path:path.join(out,'nine-idle.png'),fullPage:true});await p.click('#walk');await p.evaluate(()=>renderSize(.001));await p.screenshot({path:path.join(out,'nine-walk.png'),fullPage:true});
 for(const file of ['index.html','js/pixel-character-art.js','js/pixel-world-renderer.js','js/pixel-onboarding.js','css/pixel-onboarding.css',...Object.values(require('../js/pixel-character-art.js').catalog).map(a=>a.sheet)]){const r=await p.request.get('http://127.0.0.1:8322/'+file),hash=x=>crypto.createHash('sha256').update(x).digest('hex');assert.equal(r.status(),200);assert.equal(hash(await r.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);}
 await p.close();
 // Creation must use the same whole-pose renderer, and stop drawing when it is hidden.
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:844,height:390}]){
  const c=await browser.newContext({viewport,isMobile:viewport.width<1000,hasTouch:viewport.width<1000}),page=await c.newPage();page.on('pageerror',e=>errors.push(e.message));await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());await page.clock.install();await page.goto('http://127.0.0.1:8322');await page.click('#new-game-btn');await page.fill('#character-name','比例隔離');await page.evaluate(()=>{window.previewDraws=[];const draw=PixelCharacterArt.draw;PixelCharacterArt.draw=function(ctx,...args){if(ctx.canvas.classList.contains('po-walk-direction'))previewDraws.push(args);return draw(ctx,...args);};});
  for(const a of Object.values(require('../js/pixel-character-art.js').catalog)){await require('./pixel-pager-helpers.cjs').pickClass(page,a.name);await page.evaluate(name=>PixelCharacterArt.sprite(name).decode(),a.name);await page.clock.runFor(500);const rows=await page.evaluate(()=>previewDraws.splice(0));check(['down','left','right','up'].every(d=>rows.some(r=>r[0]===a.name&&r[3]===d)),a.id+' creation uses shared renderer '+viewport.width);}
  await page.screenshot({path:path.join(out,'creation-'+viewport.width+'.png')});
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>previewDraws=[]);await page.clock.runFor(100);check(await page.evaluate(()=>previewDraws.length>0&&previewDraws.every(r=>r[5]===false)),'reduced motion keeps previews idle '+viewport.width);await page.emulateMedia({reducedMotion:'no-preference'});
  await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');await page.waitForFunction(()=>window.PixelWorld?.active);await page.clock.runFor(500);await page.evaluate(()=>previewDraws=[]);await page.clock.runFor(500);check(await page.evaluate(()=>previewDraws.length===0),'hidden creation stops rendering '+viewport.width);await page.screenshot({path:path.join(out,'map-'+viewport.width+'.png')});await c.close();
 }
 if(errors.length)fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(errors,null,2));check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,http,errors},null,2));console.log('PASS actor size '+results.length+' HTTP '+http.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
