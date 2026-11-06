'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService,visitCurios}=require('./pixel-service-test-helpers.cjs');
const {inspect,report}=require('./test-pixel-pages-browser.cjs');
const out=path.resolve('tmp/all-screens-audit');fs.mkdirSync(out,{recursive:true});const views=[];
async function capture(p,mode,label){
 await p.evaluate(()=>Promise.allSettled([...document.images].filter(n=>{const r=n.getBoundingClientRect();return n.checkVisibility()&&r.left<innerWidth&&r.right>0&&r.top<innerHeight&&r.bottom>0;}).map(n=>n.decode())));
 await p.clock.runFor(80);const checked=await inspect(p,label,mode);
 const density=await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open]')].filter(n=>n.checkVisibility()).at(-1);if(!d)return {};return {title:d.querySelector('h2')?.textContent,linear:[...d.querySelectorAll('.pvp-linear')].filter(n=>n.checkVisibility()).map(n=>({class:n.className,children:n.children.length,text:n.textContent.slice(0,90)})),pages:[...d.querySelectorAll('.pvp-host')].filter(n=>n.checkVisibility()).map(n=>({class:n.className,pages:n.dataset.pvpPages}))};});
 const name=mode+'-'+label.replace(/[^a-zA-Z0-9_-]/g,'_');await p.screenshot({path:path.join(out,name+'.png')});views.push({mode,label,...checked,...density,image:name+'.png'});
 if(process.env.AUDIT_PAGES&& !label.includes('-page-')){
  const pagers=p.locator('dialog[open] .pvp-pager:visible');
  for(let k=0;k<await pagers.count();k++){
   const pager=pagers.nth(k),next=pager.locator(':scope>button').nth(1);
   for(let i=1;await next.isEnabled();i++){await next.click();await capture(p,mode,label+'-page-'+k+'-'+i);}
   await pager.locator('.pvp-pip').first().click();
  }
 }
}
(async()=>{const browser=await chromium.launch();try{for(const [mode,w,h]of [['desktop',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
 if(process.env.AUDIT_MODE&&process.env.AUDIT_MODE!==mode)continue;
 const c=await browser.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.on('pageerror',e=>report.errors.push(mode+': '+e.message));await fresh(p);p.setDefaultTimeout(6000);
 const features=await p.evaluate(()=>[...new Set(Object.values(PixelServiceAccess.groups).flat())]);
 for(const feature of [...features,'supplies','autoGearSettings']){try{
  if(feature==='offline')await p.evaluate(()=>{gameState.offline.pendingRewards={offlineHours:2,goldReward:100,expReward:100,timeCoefficient:1,efficiencyCoefficient:1,bonusCoefficient:1,baseGoldPerHour:50,baseExpPerHour:50};});
  await visitService(p,feature);await capture(p,mode,feature);
  // Also visit short tab bars (forge/collection, pet nursery, etc.) which do
  // not turn into a select. These were missing from the original smoke test.
  const tabBars=await p.locator('#pj-panel .pvp-tools>nav').evaluateAll(ns=>ns.filter(n=>n.children.length<=12&&[...n.children].every(b=>b.tagName==='BUTTON'&&(b.hasAttribute('aria-current')||b.hasAttribute('aria-pressed')))).map(n=>({cls:n.classList[0],count:n.children.length})));
  for(const bar of tabBars)for(let i=0;i<bar.count;i++){const b=p.locator('#pj-panel nav.'+bar.cls+'>button').nth(i);if(await b.isDisabled())continue;await b.click();await capture(p,mode,feature+'-'+bar.cls+'-'+i);}
 }catch(e){report.errors.push(mode+' '+feature+' '+e.message);console.log('ERROR '+mode+' '+feature+' '+e.message.slice(0,180));}}
 await visitCurios(p);await capture(p,mode,'curios');
 await p.evaluate(()=>{PixelJourney.close();PixelSettings.open();});for(const tab of ['display','sound','system']){await p.locator('#px-settings [data-tab="'+tab+'"]').click();await capture(p,mode,'settings-'+tab);}
 fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({views:views.filter(v=>v.mode===mode),errors:report.errors},null,2));console.log(mode+' '+views.filter(v=>v.mode===mode).length+' screens captured');await c.close();
 }}finally{await browser.close();fs.writeFileSync(path.join(out,'results-'+(process.env.AUDIT_MODE||'all')+'.json'),JSON.stringify({views,errors:report.errors},null,2));}console.log('AUDIT '+views.length+' views, '+report.errors.length+' errors, '+views.filter(v=>v.bad.length).length+' layout failures');})().catch(e=>{console.error(e);process.exitCode=1});
