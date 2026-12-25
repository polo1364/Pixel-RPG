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
 await Promise.all([[932,430],[844,390],[667,375]].map(async([width,height])=>{
  const page=await(await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true})).newPage(),at=width+'px ';page.setDefaultTimeout(8000);
  await fresh(page);
  // 左上狀態欄：數值再長也要待在框內，不被「收合」鈕蓋住。頭像必須有明確寬度，Safari 才會把它算進外框。
  for(const [hp,exp,next] of [[100,0,100],[159,112,282],[78717,123456,987654]]){
   const x=await page.evaluate(([h,e,n])=>{gameState.player.hp=gameState.player.maxHp=h;gameState.player.exp=e;gameState.player.expToNext=n;PixelBattle.updateMapHUD();const r=s=>document.querySelector(s).getBoundingClientRect(),f=document.querySelector('.pw-portrait-frame');return {frame:r('#pw-status').right,value:Math.max(r('#pw-exp').right,r('#pw-exp-bar').right),button:r('#pw-compact').left,nav:r('.pw-header nav').left,buttonRight:r('#pw-compact').right,place:r('#pw-task-tracker').top,top:r('#pw-status').top,cut:[...document.querySelectorAll('#pw-title,#pw-safety')].some(n=>n.scrollWidth>n.clientWidth+1),minWidth:getComputedStyle(f).minWidth};},[hp,exp,next]);
   check(x.value<=x.frame-6&&x.frame<=x.button&&x.buttonRight<=x.nav&&x.minWidth==='44px'&&!x.cut&&(width<800||hp>1000||x.place-x.top<10),at+'status bar holds its numbers '+JSON.stringify(x));
  }
  // 遊戲設定：分頁在左欄直排、四個都看得到。寬 900px 以上的手機也會符合電腦版的寬度條件，所以要測 932。
  await page.evaluate(()=>document.querySelector('#pw-settings').click());await page.clock.runFor(200);
  const tabs=await page.locator('#px-settings .pxs-tabs button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(n);return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,line:q.getBoundingClientRect().height};}));
  const body=await page.locator('#px-settings .pxs-content').evaluate(n=>n.getBoundingClientRect().left);
  check(tabs.length===4&&tabs.every((t,i)=>t.right<=body+1&&t.bottom<=height&&t.line<30&&(!i||t.top>=tabs[i-1].bottom)),at+'settings tabs stay in one readable column '+JSON.stringify(tabs));
  await page.evaluate(()=>document.querySelector('#px-settings').close());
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
  // 戰鬥中的「當前狀態」「交戰紀錄」是隨內容大小的小視窗，不佔滿畫面。
  await page.evaluate(()=>PixelJourney.close());await require('./pixel-encounter-helpers.cjs').field(page);
  assert.ok(await page.evaluate(()=>{gameState.player.ap=100;gameState.player.hp=gameState.player.maxHp;return PixelBattle.encounter();}),at+'battle starts');await page.clock.runFor(2500);
  for(const label of ['技能與狀態','交戰紀錄']){
   await page.evaluate(t=>[...document.querySelectorAll('#pb-screen .pvp-battle-tools button')].find(b=>b.textContent.trim()===t).click(),label);await page.clock.runFor(200);
   const x=await page.locator('#pvp-info').evaluate(n=>{const r=n.getBoundingClientRect(),b=n.querySelector(':scope>button').getBoundingClientRect(),c=n.querySelector('#pvp-info-body');return {w:r.width,h:r.height,left:r.left,right:innerWidth-r.right,top:r.top,gap:b.top-c.getBoundingClientRect().bottom,inside:b.bottom<=r.bottom&&r.bottom<=innerHeight,scroll:getComputedStyle(c).overflowY};});
   check(x.w<=480&&x.h<=height-30&&Math.abs(x.left-x.right)<2&&x.gap<20&&x.inside&&x.scroll==='auto',at+label+' is a compact centred window '+JSON.stringify(x));
   await page.evaluate(()=>document.querySelector('#pvp-info').close());
  }
 }));
 console.log('PASS phone compact '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
