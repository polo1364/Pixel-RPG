'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const baseline=process.argv.includes('--before'),out=path.resolve(__dirname,'../tmp/birth-skills-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(value,label){assert.ok(value,label);results.push(label);}
const options=[['hu-ti-gang-qi','xian-fa-zhi-ren','hou-tu-zhen-ji'],['hui-xin-zhi-li','ling-li-hui-xiang','kai-shan-zhan'],['yin-xue','zhen-hun-yin','ning-shen-jue']];
async function shot(p,name){await p.locator('#skill-selection').evaluate(n=>n.scrollTop=0);await p.screenshot({path:path.join(out,name+'.png'),fullPage:true});}
async function contrast(p,selector){return p.locator(selector).first().evaluate(n=>{
 const lum=c=>{const a=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return a[0]*.2126+a[1]*.7152+a[2]*.0722;};
 let b=n;while(b&&getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)')b=b.parentElement;
 const a=lum(getComputedStyle(n).color),c=lum(getComputedStyle(b).backgroundColor);return(Math.max(a,c)+.05)/(Math.min(a,c)+.05);
});}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844],['small',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop',reducedMotion:'reduce'}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');
  await p.click('#new-game-btn');await p.fill('#character-name','機緣旅人');await require('./pixel-pager-helpers.cjs').pickClass(p,'雲霄真君');await p.click('#confirm-character-btn');
  check(await p.locator('#confirm-skill-btn').isDisabled(),mode+' requires selection');
  const first=await p.evaluate(()=>creationSkillOptions[0].slice());await p.click('#randomize-skills-btn');await p.click('#randomize-skills-btn');
  check(await p.evaluate(v=>JSON.stringify(v)===JSON.stringify(creationSkillOptions[0]),first),mode+' generated original preserved');
  check(await p.locator('#randomize-skills-btn').isDisabled()&&await p.locator('.creation-skill-option').count()===3,mode+' generation limit stays three');
  // Stable visual fixture, using the real catalog and renderer, in a disposable profile.
  await p.evaluate(o=>{creationSkillOptions=o;selectedCreationOptionIndex=-1;renderCreationSkillSelection();},options);
  if(!baseline)await p.locator('.creation-skill-art img').evaluateAll(ns=>Promise.all(ns.map(n=>n.decode())));
  await shot(p,mode+(baseline?'-before-unselected':'-after-unselected'));
  if(!baseline){
   check(await p.locator('.creation-skill-art img').count()===9,mode+' all nine visible skill icons');
   check(await p.locator('.creation-skill-art').evaluateAll(ns=>{const s=ns.map(n=>n.getBoundingClientRect()).map(r=>[Math.round(r.width),Math.round(r.height)]);return s.every(([w,h])=>w===h&&w===s[0][0]&&w>=18&&w<=52);}),mode+' specified icon sizes');
   check(await p.locator('#creation-skill-slots').evaluate((n,w)=>getComputedStyle(n).gridTemplateColumns.split(' ').length===(w<700?1:3),width),mode+' responsive columns');
   check(await p.locator('.creation-skill-option small').evaluateAll(ns=>ns.every(n=>n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1)),mode+' complete skill descriptions fit');
   for(const s of ['.creation-skill-option small','.creation-skill-option b','.creation-skill-option em','#creation-skill-count'])check(await contrast(p,s)>=4.5,mode+' contrast '+s);
  }
  await p.getByText('方案三',{exact:true}).click();await p.waitForFunction(()=>document.activeElement?.matches('.creation-skill-option[aria-pressed=true]'));
  check((await p.locator('#po-skill-status').textContent()).includes('方案三'),mode+' footer feedback preserved');
  await p.locator('.creation-skill-option').nth(1).focus();await p.keyboard.press('Enter');
  check(await p.locator('.creation-skill-option[aria-pressed=true]').count()===1&&(await p.locator('#po-skill-status').textContent()).includes('方案二'),mode+' keyboard selection works');
  if(!baseline)await p.locator('.creation-skill-art img').evaluateAll(ns=>Promise.all(ns.map(n=>n.decode())));
  await shot(p,mode+(baseline?'-before-selected':'-after-selected'));
  if(!baseline&&mode!=='desktop'){
   await p.locator('.creation-skill-option').first().scrollIntoViewIfNeeded();
   await p.screenshot({path:path.join(out,mode+'-after-card.png')});
   await p.locator('#confirm-skill-btn').scrollIntoViewIfNeeded();
   await p.screenshot({path:path.join(out,mode+'-after-footer.png')});
  }
  check(await p.locator('#skill-selection').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
  if(!baseline){
   for(const selector of ['#randomize-skills-btn','#confirm-skill-btn','#ps-cancel-creation','.creation-skill-option'])check(await p.locator(selector).evaluateAll(ns=>ns.every(n=>{const r=n.getBoundingClientRect();return r.width>=44&&r.height>=44;})),mode+' touch targets '+selector);
   check(await contrast(p,'.creation-skill-option.is-selected small')>=4.5,mode+' selected description contrast');
   if(mode==='desktop'){
    check(await p.evaluate(async()=>{const ids=SharedSkillSystem.catalog.map(s=>s.id);const paths=ids.map(id=>PixelBirthSkillArt.get(id));if(new Set(paths).size!==48)return false;await Promise.all(paths.map(src=>{const n=new Image();n.src=src;return n.decode();}));return true;}),'all 48 catalog icons uniquely mapped and decode');
    const dims=await p.locator('.creation-skill-art').first().boundingBox();
    await p.locator('.creation-skill-art img').first().evaluate(n=>{n.src='assets/birth-skills/intentional-missing.png';});
    await p.waitForFunction(()=>document.querySelector('.creation-skill-art img').hidden);
    const failed=await p.locator('.creation-skill-art').first().boundingBox();check(dims.width===failed.width&&dims.height===failed.height,'failed icon reserves layout');
    check(await p.locator('.creation-skill-option b').first().textContent()==='護體罡氣','failed icon keeps readable name');
   }
  }
  await p.evaluate(o=>{creationSkillOptions=[o[0]];selectedCreationOptionIndex=-1;renderCreationSkillSelection();},options);
  await shot(p,mode+(baseline?'-before-placeholder':'-after-placeholder'));
  check(await p.locator('.creation-skill-option-placeholder').count()===2,mode+' ungenerated states retained');
  if(!baseline){
   await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
   check(await p.evaluate(expected=>JSON.stringify(gameState.player.skills)===JSON.stringify(expected),options[0]),mode+' selected skills saved unchanged');
   check(await p.evaluate(()=>JSON.parse(localStorage.getItem(PixelSaveSlots.KEY)).slots.cloud.player.name==='機緣旅人'),mode+' actual slot created');
  }
  await c.close();
 }
 check(!errors.length,'no browser runtime errors');fs.writeFileSync(path.join(out,baseline?'before-results.json':'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS birth skill art '+(baseline?'before ':'')+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
