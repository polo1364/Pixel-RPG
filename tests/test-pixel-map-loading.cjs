'use strict';
// 讀取進度與換地圖：圖片沒到齊前蓋住地圖，不先露出舊圖；載入失敗也不會卡住。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const IMAGES=/\.(png|webp|jpe?g)(\?|$)/i;
(async()=>{const browser=await chromium.launch();try{
 const first=await(await browser.newContext()).newPage();first.on('dialog',d=>d.accept());await fresh(first);
 const save=await first.evaluate(()=>{saveGame();return localStorage.getItem('pixel_rpg_game_save');});await first.context().close();
 const open=async handler=>{
  const c=await browser.newContext({viewport:{width:932,height:430},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(20000);
  await c.addInitScript(v=>{if(!localStorage.getItem('pixel_rpg_game_save'))localStorage.setItem('pixel_rpg_game_save',v);},save);
  await p.route(IMAGES,handler);await p.goto('http://127.0.0.1:8322',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PixelWorld);
  await p.evaluate(()=>{document.querySelector('#po-film-skip')?.click();
   // 每格畫完才取樣，量到的才是玩家看到的畫面。
   window.qaFrames=[];const look=()=>{setTimeout(()=>{if(PixelWorld.active)qaFrames.push({cover:!document.querySelector('#pw-loading').hidden,waiting:PixelImageGate.waiting});});requestAnimationFrame(look);};requestAnimationFrame(look);
   document.querySelector('#load-game-btn').click();});
  return p;
 };
 const settled=p=>p.waitForFunction(()=>window.PixelWorld.active&&qaFrames.some(f=>f.cover)&&document.querySelector('#pw-loading').hidden);
 await Promise.all([(async()=>{
  const p=await open(async r=>{const u=r.request().url();await new Promise(z=>setTimeout(z,300+u.length*37%900));await r.continue().catch(()=>{});});
  await settled(p);await p.waitForTimeout(300);
  const frames=await p.evaluate(()=>qaFrames),lifted=frames.findIndex((f,i)=>i&&frames[i-1].cover&&!f.cover);
  check(frames[0].cover,'the very first map frame is covered');
  check(frames.slice(0,lifted).every(f=>f.cover),'cover never flickers before artwork is ready');
  check(!frames[lifted].waiting,'cover lifts only when nothing on screen is missing');
  check(await p.evaluate(()=>{const r=document.querySelector('#pw-loading');return getComputedStyle(r).pointerEvents==='none';}),'cover never blocks the map controls');
  // 圖已在手機裡時，重新進地圖不該多閃一次載入畫面。
  const again=await p.evaluate(async()=>{PixelWorld.leave();qaFrames.length=0;PixelWorld.enter();await new Promise(z=>setTimeout(z,500));return qaFrames;});
  check(again.length>3&&again.every(f=>!f.cover),'cached artwork shows no loading cover');
 })(),(async()=>{
  const p=await open(r=>/actors-2x|village-buildings/.test(r.request().url())?r.abort():r.continue());
  await p.waitForFunction(()=>window.PixelWorld.active&&qaFrames.length>5&&document.querySelector('#pw-loading').hidden);check(true,'failed artwork does not trap the player');
 })(),(async()=>{
  const p=await open(r=>/village-buildings\/village/.test(r.request().url())?undefined:r.continue()),start=Date.now();
  await settled(p);const waited=Date.now()-start;check(waited>5000&&waited<15000,'a stalled download is given up after eight seconds '+waited);
 })()]);
 console.log('PASS map loading '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
