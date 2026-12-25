'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/preparation-theme-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
async function fits(p,selector,label){check(await p.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' fits viewport');}
async function styles(p){await p.mouse.move(0,0);return p.evaluate(()=>{
 for(const a of document.getAnimations())if(a instanceof CSSTransition)a.finish(); // compare settled colours, not mid-transition ones
 const read=selector=>{const n=document.querySelector(selector),s=getComputedStyle(n);return [s.backgroundColor,s.color,s.borderColor];};
 return {panel:read('#pj-panel'),header:read('.pj-header'),nav:read('.pj-nav'),active:read('.pj-nav [aria-current=page]'),inactive:read('.pj-nav button:not([aria-current])'),button:read('.pj-close')};
});}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['small',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','四頁整備驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'靈智真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();await p.click('#pw-bag');
  const before=await p.evaluate(()=>({inventory:JSON.stringify(gameState.inventory),gold:gameState.player.gold,position:PixelWorld.getSnapshot().position}));
  const baseline=await styles(p);check(baseline.panel[0]==='rgb(36, 30, 48)',mode+' preparation uses the dusk dark panel (got '+baseline.panel[0]+')');
  check(baseline.active[0]!==baseline.inactive[0]&&baseline.active[0]==='rgb(255, 226, 172)',mode+' current page button stands out');
  // Birth skills moved to the skill-service NPC (PixelServiceAccess); test-pixel-journey covers that page.
  for(const screen of ['character','bag','stats']){
   await p.locator(`.pj-nav [data-page="${screen}"]`).click();
   check(await p.locator('#pj-panel').getAttribute('data-screen')===screen,mode+' tab reaches '+screen);
   assert.deepEqual(await styles(p),baseline,mode+' shared panel, header, navigation and buttons '+screen);checks.push(mode+' identical shared theme '+screen);
   await fits(p,'#pj-panel',mode+' '+screen);await fits(p,'.pj-nav',mode+' '+screen+' nav');
   check(await p.locator('.pj-nav button:visible').count()===3,mode+' all three carry tabs visible '+screen);
   if(['character','bag','stats'].includes(screen)){
    const selector=screen==='stats'?'.pj-identity-art img':'.pj-hero img';
    check(await p.locator(selector).evaluate(async img=>{await img.decode();return img.getAttribute('src').endsWith('spirit-creation.png')&&img.naturalWidth===619&&img.naturalHeight===867&&getComputedStyle(img).imageRendering==='auto';}),mode+' full-resolution spirit portrait '+screen);
   }
   if(screen==='character'){
    check(await p.locator('[data-equipment-slot]').count()===10,mode+' equipment keeps ten slots');
    await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
    check(await p.locator('.pj-detail').isVisible(),mode+' equipment detail reachable');
    // Phones page the list and detail together; the back button only exists in the split desktop/tablet layout.
    if(await p.locator('.pj-back').isVisible())await p.locator('.pj-back').click();
    check(await p.locator('.pj-loadout').isVisible(),mode+' equipment list reachable');
   }
   if(screen==='stats'){
    // Attribute groups are now switched by view buttons instead of collapsible <details>.
    await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-stat-view="1"]')).click();
    check(await p.locator('#pj-stat-panel-1').isVisible()&&!await p.locator('#pj-stat-panel-0').isVisible(),mode+' attribute view switches');
    await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-stat-view="0"]')).click();
    {const card=await p.locator('.pj-core-stats>div').first().evaluate(n=>{const s=getComputedStyle(n);return s.backgroundColor!=='rgba(0, 0, 0, 0)'?s.backgroundColor:s.borderImageSource!=='none'?'material':s.backgroundImage!=='none'?'image':'none';});check(card!=='none',mode+' attribute cards draw a themed surface (got '+card+')');}
   }
   if(screen==='skills'){
    check(await p.locator('.pj-skill').count()===3,mode+' three birth skills preserved');
    check(await p.locator('.pj-skill').first().evaluate(n=>getComputedStyle(n).backgroundColor==='rgb(36, 27, 24)'),mode+' skill cards use shared dark surface');
   }
   await p.screenshot({path:path.join(out,mode+'-'+screen+'.png')});
  }
  assert.deepEqual(await p.evaluate(()=>({inventory:JSON.stringify(gameState.inventory),gold:gameState.player.gold,position:PixelWorld.getSnapshot().position})),before,mode+' browsing does not alter inventory, currency or position');checks.push(mode+' browsing preserves game data');
  await p.evaluate(()=>PixelServiceAccess.withContinuation('shop',()=>PixelJourney.open('shop')));
  check(!await p.locator('#pj-panel').evaluate(n=>n.classList.contains('pj-preparation')),mode+' merchant excluded from preparation theme');
  // Since the ink-jade material pass every panel shares one background; the merchant is distinguished by layout (no pj-preparation class), checked above.
  await p.keyboard.press('Escape');check(!await p.locator('#pj-panel').isVisible(),mode+' Escape returns to world');
  await c.close();console.log(mode+' passed');
 }
 check(!errors.length,'no browser runtime errors: '+errors.join(';'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS preparation theme '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
