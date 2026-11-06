'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out=path.resolve(__dirname,'../tmp/skill-vfx-qa'),checks=[],errors=[],badResponses=[];
const check=(value,label)=>{assert.ok(value,label);checks.push(label);};
(async()=>{const browser=await chromium.launch();try{
 for(const [name,viewport,touch]of [['desktop',{width:1440,height:1000},false],['mobile',{width:390,height:844},true],['mobile-landscape',{width:844,height:390},true]]){
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('response',r=>{if(r.status()>=400)badResponses.push({mode:name,url:r.url(),status:r.status()});});
  await p.goto('http://127.0.0.1:8322/tools/skill-vfx-compare.html');await p.waitForFunction(()=>window.SkillVfxCompare?.loaded);
  check(await p.locator('.comparison').count()===4,'four comparisons '+name);
  check(await p.locator('.comparison select option').count()===4436,'all 1109 effects independently selectable '+name);
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+name);
  check(await p.evaluate(()=>Object.keys(localStorage).length===0),'no save writes '+name);
  for(const preset of ['metal','fire','classes','monsters','passives','pets']){
   await p.locator('#preset').selectOption(preset);await p.waitForFunction(()=>SkillVfxCompare.loaded);
   check(await p.evaluate(()=>new Set(SkillVfxCompare.selected).size===4),'four different entries '+preset+' '+name);
   check(await p.locator('#status').getAttribute('class').then(v=>!v?.includes('error')),'preset loads '+preset+' '+name);
  }
  await p.locator('#preset').selectOption('classes');await p.waitForFunction(()=>SkillVfxCompare.loaded);
  check(await p.evaluate(()=>SkillVfxCompare.selected.every(k=>k.includes('lie-yan-jian-qi'))),'same skill across four classes '+name);
  await p.locator('#monochrome').check();check(await p.locator('.comparisons').evaluate(n=>getComputedStyle(n.querySelector('canvas')).filter.includes('grayscale(1)')),'colour-independent comparison '+name);
  await p.locator('#frame').fill('9');const before=await p.evaluate(()=>SkillVfxCompare.frame);await p.waitForTimeout(130);
  check(await p.evaluate(()=>SkillVfxCompare.frame)===before&&await p.locator('#play').textContent()==='播放','scrub pauses all four '+name);
  await p.locator('#speed').selectOption('0.25');await p.locator('#restart').click();check(await p.locator('#play').textContent()==='暫停','slow replay '+name);await p.locator('#play').click();
  await p.locator('#monochrome').uncheck();await p.locator('#preset').selectOption('metal');await p.waitForFunction(()=>SkillVfxCompare.loaded);await p.locator('#frame').fill('9');
  await p.screenshot({path:path.join(out,'compare-'+name+'.png'),fullPage:true});
  check(await p.locator('button,select,input[type=range]').evaluateAll(ns=>ns.every(n=>n.getBoundingClientRect().height>=44)),'44px controls '+name);
  const other=await p.locator('.comparison select').first().locator('option').nth(0).getAttribute('value');await p.locator('.comparison select').first().selectOption(other);await p.waitForFunction(k=>SkillVfxCompare.loaded&&SkillVfxCompare.selected[0]===k,other);
  check(await p.evaluate(k=>SkillVfxCompare.selected[0]===k,other),'individual selection '+name);await context.close();
 }
 const context=await browser.newContext({reducedMotion:'reduce'}),p=await context.newPage();await p.goto('http://127.0.0.1:8322/tools/skill-vfx-compare.html');await p.waitForFunction(()=>window.SkillVfxCompare?.loaded);check(await p.locator('#play').textContent()==='播放','reduced motion paused');
 const catalog=await p.evaluate(async()=>await(await fetch('assets/battles/skill-preview/catalog.json')).json()),effect=catalog.effects.find(e=>e.category==='monster'&&e.family!=='fire');await p.route('**/'+effect.atlas,r=>r.abort());await p.locator('.comparison select').first().selectOption(effect.key);await p.waitForFunction(()=>document.getElementById('status').classList.contains('error'));
 check(await p.locator('#status').textContent()==='無法載入特效','missing atlas reports error');check(await p.evaluate(()=>{const c=document.querySelector('.comparison canvas'),pixels=c.getContext('2d').getImageData(0,0,512,512).data;return !pixels.some((v,i)=>i%4===3&&v);}), 'failed selection clears previous art');await context.close();
 check(errors.length===0,'no script errors');check(badResponses.length===0,'no missing assets');
 fs.writeFileSync(path.join(out,'compare-browser.json'),JSON.stringify({checks:checks.length,results:checks,errors,badResponses},null,2)+'\n');console.log('PASS skill comparison '+checks.length+' checks');
}finally{await browser.close();}})().catch(error=>{fs.writeFileSync(path.join(out,'compare-browser-failure.json'),JSON.stringify({checks,errors,badResponses,error:String(error)},null,2));console.error(error);process.exitCode=1;});
