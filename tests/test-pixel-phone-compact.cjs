'use strict';
// 手機橫式的緊湊排版：重點內容一頁看得到、操作按鈕點得到、文字不被切掉。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
// 被裁切、又沒有捲軸可以捲到的文字。
const clipped=()=>{
 const panel=document.querySelector('#pj-panel'),out=[];
 for(const n of panel.querySelectorAll('*')){
  if(!n.checkVisibility()||n.matches('select,option,input'))continue;
  const text=[...n.childNodes].filter(x=>x.nodeType===3&&x.data.trim());if(!text.length||n.getBoundingClientRect().width<3)continue;
  const range=document.createRange();range.setStartBefore(text[0]);range.setEndAfter(text.at(-1));const q=range.getBoundingClientRect();
  for(let a=n;a&&a!==panel;a=a.parentElement){
   const s=getComputedStyle(a),b=a.getBoundingClientRect(),hide=v=>/hidden|clip/.test(v);
   if((hide(s.overflowX)&&(q.right>b.right+1.5||q.left<b.left-1.5))||(hide(s.overflowY)&&(q.bottom>b.bottom+3||q.top<b.top-3))){out.push(text[0].data.trim().slice(0,16));break;}
   if(/auto|scroll/.test(s.overflowX+s.overflowY))break;
  }
 }
 return out;
};
(async()=>{const browser=await chromium.launch();try{
 await Promise.all([[844,390],[667,375]].map(async([width,height])=>{
  const page=await(await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true})).newPage(),at=width+'px ';page.setDefaultTimeout(8000);
  await fresh(page);
  // 左上狀態欄：數值再長也要待在框內，不被「收合」鈕蓋住。頭像必須有明確寬度，Safari 才會把它算進外框。
  for(const [hp,exp,next] of [[100,0,100],[159,112,282],[78717,123456,987654]]){
   const x=await page.evaluate(([h,e,n])=>{gameState.player.hp=gameState.player.maxHp=h;gameState.player.exp=e;gameState.player.expToNext=n;PixelBattle.updateMapHUD();const r=s=>document.querySelector(s).getBoundingClientRect(),f=document.querySelector('.pw-portrait-frame');return {frame:r('#pw-status').right,value:Math.max(r('#pw-exp').right,r('#pw-exp-bar').right),button:r('#pw-compact').left,nav:r('.pw-header nav').left,buttonRight:r('#pw-compact').right,place:r('#pw-task-tracker').top,top:r('#pw-status').top,cut:[...document.querySelectorAll('#pw-title,#pw-safety')].some(n=>n.scrollWidth>n.clientWidth+1),minWidth:getComputedStyle(f).minWidth};},[hp,exp,next]);
   check(x.value<=x.frame-6&&x.frame<=x.button&&x.buttonRight<=x.nav&&x.minWidth==='44px'&&!x.cut&&(width<800||hp>1000||x.place-x.top<10),at+'status bar holds its numbers '+JSON.stringify(x));
  }
  for(const size of ['standard','largest']){
   await page.evaluate(v=>PixelSettings.update({textSize:v}),size);
   for(const feature of ['character','autoGear','forging','alchemy','achievements','titles','cultivation','roots','destiny','techniques','sidequests','timeDungeons','heart','iteration']){
    await visitService(page,feature);await page.clock.runFor(200);
    assert.deepEqual(await page.evaluate(clipped),[],at+size+' '+feature+' text is not cut off');checks++;
    if(['forging','alchemy'].includes(feature))check(await page.locator('.pk-start').evaluate(n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.bottom<=innerHeight&&(hit===n||n.contains(hit));}),at+feature+' start button is reachable');
    if(feature==='character'&&width===844)check(await page.locator('.pj-loadout .pj-slot').evaluateAll(ns=>ns.length===10&&ns.every(n=>n.getBoundingClientRect().bottom<=innerHeight)),at+'all ten equipment slots fit one screen');
    if(feature==='sidequests')check(await page.locator('.psq-sheet .pl-portrait img').first().evaluate(n=>n.getBoundingClientRect().width>40),at+'client portrait stays visible');
   }
  }
 }));
 console.log('PASS phone compact '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
