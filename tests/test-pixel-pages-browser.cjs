'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const{fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/pixel-pages-qa');fs.mkdirSync(out,{recursive:true});
const report={views:[],errors:[]};
async function inspect(page,label,mode){
 await page.clock.runFor(50);
 const result=await page.evaluate(()=>{
  const dialog=document.querySelector('dialog[open].pvp-dialog'),bad=[];
  if(!dialog)return {bad:['no paged dialog']};
  const d=dialog.getBoundingClientRect();if(d.left<-.5||d.top<-.5||d.right>innerWidth+.5||d.bottom>innerHeight+.5)bad.push('dialog outside viewport');
  for(const host of dialog.querySelectorAll('.pvp-host')){
   if(!host.getClientRects().length)continue;
   const box=host.getBoundingClientRect(),frame=host.querySelector(':scope>.pvp-frame,:scope>.pvp-detail-body'),r=frame?.getBoundingClientRect();
   if(box.bottom>d.bottom+1||box.right>d.right+1||box.top<d.top-1)bad.push('host outside dialog: '+host.className);
   if(host.scrollHeight>host.clientHeight+2)bad.push('host vertical overflow: '+host.className);
   if(!r||r.height<35)bad.push('no reading space: '+host.className);
   if(!r)continue;
   const source=frame.querySelector(':scope>.pvp-flow');
   // 上下捲動版：可捲動的外框允許內容高於框，框外才算溢出。
   const scrollable=/auto|scroll/.test(getComputedStyle(frame).overflowY);
   if(source&&!scrollable&&source.scrollHeight>frame.clientHeight+2)bad.push('flow vertical overflow: '+host.className);
   if(scrollable&&frame.scrollWidth>frame.clientWidth+2)bad.push('frame horizontal overflow: '+host.className);
   for(const n of frame.querySelectorAll('button,input,select,summary')){
    if(!n.checkVisibility()||n.closest('[hidden],.pvp-page-hidden'))continue;
    const rectangles=[...n.getClientRects()];
    if(n.tagName==='BUTTON'&&n.scrollHeight>n.clientHeight+2)bad.push('button content clipped: '+n.className+' '+n.textContent.slice(0,20));
    if(!scrollable&&rectangles.some(b=>b.height>0&&(b.top<r.top-1||b.bottom>r.bottom+1)))bad.push('control clipped vertically: '+(n.id||n.className||n.tagName)+' '+n.textContent.slice(0,24));
   }
  }
  const scrollers=[...dialog.querySelectorAll('*')].filter(n=>n.clientHeight>0&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&!n.matches('textarea,select')).map(n=>n.id||n.className);
  // Phone landscape puts long tab lists in a left column that scrolls on its own; every tab must stay reachable.
  for(const n of dialog.querySelectorAll('.pvp-tools'))if(scrollers.includes(n.className)){n.scrollTop=n.scrollHeight;const r=n.getBoundingClientRect(),last=[...n.querySelectorAll('button')].filter(b=>b.checkVisibility()).at(-1)?.getBoundingClientRect();if(last&&(last.bottom>r.bottom+1||last.right>r.right+1))bad.push('last tab unreachable');n.scrollTop=0;}
  const sidebar=innerWidth>innerHeight&&innerHeight<=540&&document.documentElement.hasAttribute('data-px-phone');
  const unexpected=scrollers.filter(n=>!n.includes('pvp-detail-body')&&!n.includes('pvp-frame')&&!n.includes('ptr-inspection')&&!(sidebar&&n==='pvp-tools'));if(unexpected.length)bad.push('manual scroll: '+unexpected.join(', '));
  return {bad:[...new Set(bad)],pages:[...dialog.querySelectorAll('.pvp-host')].map(n=>({class:n.className,pages:n.dataset.pvpPages}))};
 });
 report.views.push({mode,label,...result});
 if(result.bad.length){console.log('FAIL '+mode+' '+label+' '+result.bad.join('; '));await page.screenshot({path:path.join(out,mode+'-'+label.replace(/[^a-zA-Z0-9_-]/g,'_')+'.png')});}
 return result;
}
async function main(){const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['phone',390,844],['landscape',844,390],['small',320,568]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(mode+': '+e.message));page.on('dialog',d=>d.accept());await fresh(page);page.setDefaultTimeout(6000);
  const features=await page.evaluate(()=>[...new Set(Object.values(PixelServiceAccess.groups).flat())].filter(x=>!['offline'].includes(x)));
  for(const feature of [...features,'supplies','autoGearSettings']){try{await visitService(page,feature);await inspect(page,feature,mode);}catch(e){report.errors.push(mode+' '+feature+': '+String(e));console.log('ERROR '+mode+' '+feature);}}
  await page.evaluate(()=>{PixelJourney.close();PixelSettings.open();});await inspect(page,'settings',mode);
  console.log(mode+' completed');await context.close();
 }
 }finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));}
 assert.equal(report.errors.length,0,report.errors.join('\n'));const bad=report.views.filter(v=>v.bad.length);assert.equal(bad.length,0,`${bad.length}/${report.views.length} views have layout issues`);console.log('PASS pages '+report.views.length+' views');}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});

module.exports={inspect,report};
