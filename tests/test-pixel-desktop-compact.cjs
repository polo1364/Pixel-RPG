'use strict';
// 電腦版的緊湊排版：字級選單只在設定、文字不超出按鈕也不被切掉、分頁列與操作按鈕都看得到。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const problems=()=>{
 const panel=document.querySelector('#pj-panel'),out=[];
 for(const n of panel.querySelectorAll('*')){
  if(!n.checkVisibility()||n.matches('select,option,input'))continue;
  const text=[...n.childNodes].filter(x=>x.nodeType===3&&x.data.trim());if(!text.length||n.getBoundingClientRect().width<3)continue;
  const range=document.createRange();range.setStartBefore(text[0]);range.setEndAfter(text.at(-1));const q=range.getBoundingClientRect(),name=text[0].data.trim().slice(0,16);
  const button=n.closest('button')?.getBoundingClientRect();
  if(button&&(q.right>button.right+1.5||q.left<button.left-1.5||q.bottom>button.bottom+2||q.top<button.top-2)){out.push('outside button: '+name);continue;}
  for(let a=n;a&&a!==panel;a=a.parentElement){
   const s=getComputedStyle(a),b=a.getBoundingClientRect(),hide=v=>/hidden|clip/.test(v);
   if((hide(s.overflowX)&&(q.right>b.right+1.5||q.left<b.left-1.5))||(hide(s.overflowY)&&(q.bottom>b.bottom+3||q.top<b.top-3))){out.push('cut off: '+name);break;}
   if(/auto|scroll/.test(s.overflowX+s.overflowY))break;
  }
 }
 // 章節與卷名是一長串標題，本來就設計成左右捲動。
 for(const n of panel.querySelectorAll('.pj-content > .pvp-tools nav'))if(n.checkVisibility()&&!n.matches('.pst-chapters,.plf-volumes')&&n.scrollWidth>n.clientWidth+2)out.push('tabs need sideways scrolling: '+n.className);
 return [...new Set(out)];
};
(async()=>{const browser=await chromium.launch();try{
 const failures=[];
 await Promise.all([[1440,900,'standard'],[1366,768,'largest'],[1024,768,'standard']].map(async([width,height,size])=>{
  const page=await(await browser.newContext({viewport:{width,height}})).newPage(),at=`${width} ${size} `;page.setDefaultTimeout(8000);
  await fresh(page);await page.evaluate(v=>PixelSettings.update({textSize:v}),size);
  const features=await page.evaluate(()=>[...new Set(Object.values(PixelServiceAccess.groups).flat())].filter(f=>!['offline','atlas'].includes(f)));
  for(const feature of [...features,'supplies','autoGearSettings']){
   await visitService(page,feature);await page.clock.runFor(100);
   const found=await page.evaluate(problems);checks++;if(found.length)failures.push(at+feature+': '+found.slice(0,5).join(' / '));
   check(!await page.locator('#pj-panel .pj-reading').isVisible(),at+feature+' text size lives in Settings');
   if(['forging','alchemy'].includes(feature))check(await page.locator('.pk-start').evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight),at+feature+' start button is reachable');
   if(feature==='bag'&&width>=1300)assert.equal(await page.locator('.pj-bag-grid .pvp-grid').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),10,at+'bag keeps ten columns'),checks++;
  }
 }));
 assert.deepEqual(failures,[]);console.log('PASS desktop compact '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
