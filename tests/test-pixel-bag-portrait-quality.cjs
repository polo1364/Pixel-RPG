'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {catalog}=require('../js/pixel-character-art.js');
const out=path.resolve(__dirname,'../tmp/bag-portrait-quality');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],samples=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height,dpr]of[['desktop',1440,900,1],['desktop-scaled',1440,900,1.25],['desktop-retina',1440,900,2],['portrait',390,844,3],['small',320,568,2],['landscape',844,390,2]]){
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<900,hasTouch:width<900}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('/pixel-characters/')&&r.status()>=400)errors.push(r.url());});
  await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','人物畫質驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'靈智真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelJourney.open('character')); // the portrait now lives on the character page
  for(const[name,art]of Object.entries(catalog)){
   // Only this disposable character changes class to inspect each existing portrait.
   await p.evaluate(name=>{gameState.player.class=name;PixelJourney.refresh();},name);
   const info=await p.locator('.pj-loadout .pj-hero img').evaluate(async img=>{
    await img.decode();const r=img.getBoundingClientRect(),parent=img.parentElement.getBoundingClientRect(),scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
    return {src:img.getAttribute('src'),width:img.naturalWidth,height:img.naturalHeight,render:getComputedStyle(img).imageRendering,scale,physicalScale:scale*devicePixelRatio,fits:r.width<=parent.width+1&&r.height<=parent.height+1};
   });samples.push({mode,name,...info});
   check(info.src===art.creationPortrait,mode+' loads full-size artwork '+name);
   check(info.width>300&&info.height>400,mode+' source preserves original detail '+name);
   check(info.render==='auto'&&info.scale<1,mode+' illustration downscales without pixelated resampling '+name);
   check(info.fits,mode+' full character fits equipment frame '+name);
  }
  await p.evaluate(()=>{gameState.player.class='靈智真君';PixelJourney.refresh();});
  const portrait=p.locator('.pj-loadout .pj-hero img');await portrait.evaluate(img=>img.decode());
  // Compare the exact previous source and rendering against the fix in the same frame.
  await portrait.evaluate(async img=>{img.src=PixelCharacterArt.get('靈智真君').portrait;img.style.imageRendering='pixelated';await img.decode();});
  await p.screenshot({path:path.join(out,mode+'-before.png')});if(await p.locator('.pj-loadout .pj-hero').isVisible())await p.locator('.pj-loadout .pj-hero').screenshot({path:path.join(out,mode+'-figure-before.png')});
  await portrait.evaluate(async img=>{img.src=PixelCharacterArt.get('靈智真君').creationPortrait;img.style.removeProperty('image-rendering');await img.decode();});
  await p.screenshot({path:path.join(out,mode+'-after.png')});if(await p.locator('.pj-loadout .pj-hero').isVisible())await p.locator('.pj-loadout .pj-hero').screenshot({path:path.join(out,mode+'-figure-after.png')});
  check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' panel fits viewport');
  check(await p.locator('[data-equipment-slot]').count()===10,mode+' inventory and ten equipment slots remain available');
  await c.close();console.log(mode+' passed');
 }
 check(errors.length===0,'no asset or runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,samples,errors},null,2));console.log('PASS bag portrait quality '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
