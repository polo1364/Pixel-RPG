'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const results=[];fs.mkdirSync('tmp/pixel-pages-groups',{recursive:true});
(async()=>{const browser=await chromium.launch();try{for(const [mode,w,h] of [['desktop',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
 const p=await browser.newPage({viewport:{width:w,height:h}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 for(const [feature,selector] of [['artifacts','.pv-altar'],['enlightenment','.pe-node-row'],['daily','.pq-stamps'],['autoGear','.pa-grades'],['talents','.pn-points'],['techniques','.pg-primary']]){
  await visitService(p,feature);await p.clock.runFor(100);
  const rects=await p.locator(selector).first().evaluate(n=>[...n.children].filter(c=>c.checkVisibility()).map(c=>c.getBoundingClientRect().toJSON()));
  assert.ok(rects.length>=2,mode+' '+feature+' controls present');assert.ok(Math.abs(rects[0].top-rects[1].top)<5,mode+' '+feature+' starts with a horizontal group');assert.ok(rects[0].right<=rects[1].left+1,mode+' '+feature+' no overlapping controls');
  results.push({mode,feature,columns:rects.filter(r=>Math.abs(r.top-rects[0].top)<5).length});
 }
 if(mode==='small')for(const feature of ['forging','character','shop','skills']){
  await visitService(p,feature);await p.clock.runFor(100);
  const columns=await p.locator('#pj-panel .pvp-grid:visible').first().evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length);
  assert.ok(columns>=2,feature+' small phone retains two columns');results.push({mode,feature,columns});
  if(feature==='character'){
   assert.equal(await p.locator('.pj-slots .pvp-grid>.pj-slot').count(),10,'all ten equipment slots remain');
   assert.equal(await p.locator('.pj-slots .pvp-grid>.pj-hero').count(),0,'hero does not consume an equipment slot');
  }
  await p.screenshot({path:'tmp/pixel-pages-groups/'+mode+'-'+feature+'.png'});
 }
 if(mode==='desktop')for(const [feature,selector] of [['daily','.pq-notice'],['mounts','.pmount-card'],['achievements','.ph-achievement']]){
  await visitService(p,feature);await p.clock.runFor(100);
  const visible=await p.locator(selector).first().evaluate(n=>{const r=n.getBoundingClientRect(),f=n.closest('.pvp-frame').getBoundingClientRect();return r.left>=f.left&&r.right<=f.right&&r.top>=f.top&&r.bottom<=f.bottom;});
  assert.ok(visible,feature+' first page includes the first complete card');results.push({mode,feature,firstCardVisible:true});
 }
 await visitService(p,'story');await p.clock.runFor(100);

 const navs=await p.locator('#pj-panel .pvp-tools>nav').evaluateAll(ns=>ns.map(n=>[...n.children].filter(b=>b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')==='page').length));
 for(const n of navs)assert.ok(n<=1,mode+' one selected category at most');
 await visitService(p,'dungeons');await p.evaluate(()=>Promise.allSettled([...document.images].filter(n=>n.checkVisibility()).map(n=>n.decode())));await p.clock.runFor(100);
 const art=await p.locator('.pz-foe .px-monster-crop').evaluate(n=>{const i=n.querySelector('img'),a=n.getBoundingClientRect(),b=i.getBoundingClientRect();return {loaded:i.complete&&i.naturalWidth>0,crop:a.width,image:b.width,height:b.height};});
 assert.ok(art.loaded&&art.image>art.crop*1.5&&art.height>110,mode+' monster sprite keeps its crop scale');results.push({mode,feature:'monster-crop',...art});
 await p.screenshot({path:'tmp/pixel-pages-groups/'+mode+'-dungeons.png'});
 await visitService(p,'stats');await p.clock.runFor(100);if(mode==='desktop')assert.equal(await p.locator('.pj-content').getAttribute('data-pvp-pages'),'1','1440x900 stats fit together');await p.screenshot({path:'tmp/pixel-pages-groups/'+mode+'-stats.png'});
 assert.deepEqual(errors,[]);await p.close();console.log(mode+' compact groups passed');
 }}finally{await browser.close();fs.writeFileSync('tmp/pixel-pages-groups/results.json',JSON.stringify(results,null,2));}console.log('PASS compact groups '+results.length+' states');})().catch(e=>{console.error(e);process.exitCode=1});

