'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,walk,settle}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/difficulty-qa');fs.mkdirSync(out,{recursive:true});
let checks=0;const errors=[];function check(v,label){assert.ok(v,label);checks++;}
async function home(p){await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');}
async function reload(p){await p.reload();if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');}
async function create(p,id='normal',cls='護法真君'){
 await p.click('#new-game-btn');await p.fill('#character-name','難度隔離驗收');
 await p.getByRole('button',{name:cls,exact:true}).click();
 await require('./pixel-pager-helpers.cjs').showDifficulty(p);await p.locator(`#px-creation-difficulty [data-game-difficulty="${id}"]`).click();await p.click('#confirm-character-btn');
 await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 check(await p.evaluate(v=>gameState.gameDifficulty===v,id),'creation commits difficulty '+id);
}
async function settings(p){await p.evaluate(()=>PixelSettings.open());await p.locator('#px-settings [data-tab="system"]').click();}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const c=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await home(p);await p.click('#home-settings-btn');await p.locator('#px-settings [data-tab="system"]').click();
  await p.locator('#px-settings [data-game-difficulty="hard"]').click();await p.click('#pxs-close');
  await p.click('#new-game-btn');check(await p.locator('#px-creation-difficulty [data-game-difficulty="hard"]').getAttribute('aria-pressed')==='true','menu default is next character only');
  await require('./pixel-pager-helpers.cjs').showDifficulty(p);await p.locator('#px-creation-difficulty [data-game-difficulty="hard"]').click();
  check(await p.locator('#px-creation-difficulty button').evaluateAll(ns=>ns.filter(n=>n.checkVisibility()).every(n=>{const r=n.getBoundingClientRect();return r.width>=44&&r.height>=44;})),'creation difficulty touch targets at least 44 pixels');
  check(await p.locator('#px-creation-difficulty').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'creation difficulty has no horizontal overflow');
  await p.locator('#px-creation-difficulty').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-creation.png')});
  await require('./pixel-pager-helpers.cjs').showIdentity(p);await p.fill('#character-name','難度鎖定');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');
  await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await settings(p);check(await p.locator('#px-settings [data-game-difficulty]').count()===4,'four difficulty options');
  check(await p.locator('#px-settings [data-game-difficulty]').evaluateAll(ns=>ns.every(n=>n.disabled)),'difficulty controls are locked');
  check(await p.locator('#px-settings').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'settings have no horizontal overflow');
  await p.locator('#pxs-reset').click();await p.locator('#pxs-confirm-accept').click();check(await p.evaluate(()=>gameState.gameDifficulty==='hard'),'reset preserves locked difficulty');
  await p.locator('.pxs-content').evaluate(n=>n.scrollTop=0);await p.screenshot({path:path.join(out,mode+'-locked.png')});await p.click('#pxs-close');
  await reload(p);await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check(await p.evaluate(()=>gameState.gameDifficulty==='hard'),'reload preserves difficulty');
  check(await p.evaluate(()=>{const s=PixelSlotsUI.slots();return s.slots.guardian.gameDifficulty==='hard';}),'slot payload retains difficulty');
  // Legacy payload is created only inside this disposable browser context.
  await p.evaluate(()=>{const key=PixelSaveSlots.KEY,s=JSON.parse(localStorage.getItem(key));delete s.slots.guardian.gameDifficulty;localStorage.setItem(key,JSON.stringify(s));});
  await reload(p);await p.click('#load-game-btn');await p.waitForSelector('#px-legacy-difficulty[open]');
  check(await p.evaluate(()=>!PixelWorld.active&&!isBattleInProgress),'legacy selection gates exploration and battle');
  await p.keyboard.press('Escape');check(await p.locator('#px-legacy-difficulty').isVisible(),'legacy selection cannot be dismissed');
  check(await p.locator('#px-legacy-difficulty').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.width<=innerWidth;}),'legacy selection fits viewport');
  check(await p.evaluate(()=>{const lum=c=>{const [r,g,b]=c.match(/[\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
   return [...document.querySelectorAll('#px-legacy-difficulty button')].every(n=>{const s=getComputedStyle(n),a=lum(s.color),b=lum(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;});}),mode+' legacy buttons are readable');
  await p.screenshot({path:path.join(out,mode+'-legacy.png')});
  await p.locator('#px-legacy-difficulty [data-game-difficulty="easy"]').click();
  await p.evaluate(()=>{window.qaStorageSet=storage.setItem;storage.setItem=()=>{throw Error('QA quota');};});
  await p.click('#px-legacy-difficulty-confirm');check((await p.locator('#px-legacy-difficulty [role=status]').textContent()).includes('保存失敗'),'save failure is retryable');
  check(await p.evaluate(()=>gameState.gameDifficulty===undefined&&!PixelWorld.active),'failed save does not start or lock');
  await p.evaluate(()=>storage.setItem=window.qaStorageSet);await p.click('#px-legacy-difficulty-confirm');await p.waitForFunction(()=>window.PixelWorld?.active);
  check(await p.evaluate(()=>gameState.gameDifficulty==='easy'),'legacy selection commits once');await reload(p);await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  check(await p.locator('#px-legacy-difficulty').count()===0,'legacy choice is not offered twice');
  check(await p.evaluate(()=>PixelSlotsUI.beginCreation('berserker')),'second slot can be created');await p.fill('#character-name','第二難度');
  await require('./pixel-pager-helpers.cjs').showDifficulty(p);await p.locator('#px-creation-difficulty [data-game-difficulty="hell"]').click();await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  check(await p.evaluate(()=>{const s=PixelSlotsUI.slots();return s.slots.guardian.gameDifficulty==='easy'&&s.slots.berserker.gameDifficulty==='hell';}),'two roles keep independent difficulty');
  await c.close();
 }
 // Exercise all four initial selections through the real creation UI.
 for(const id of ['easy','normal','hard','hell']){
  const c=await browser.newContext(),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await home(p);await create(p,id);
  await p.clock.install();await p.evaluate(()=>Math.random=()=>.5);await field(p);await walk(p);
  check(await p.evaluate(v=>gameState.activeEncounter.enemySnapshot.gameDifficulty===v&&gameState.pixelBattle.gameDifficulty===v,id),'field encounter saves difficulty '+id);
  const before=await p.evaluate(()=>({hp:gameState.activeEncounter.enemySnapshot.maxHp,atk:gameState.activeEncounter.enemySnapshot.atk}));
  check(before.hp>0&&before.atk>0,'generated encounter has finite combat stats');
  if(id==='normal'){
   await settle(p);check(await p.evaluate(()=>gameState.pixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='victory'),'new role wins actual first-field browser battle');
   const receipt=await p.evaluate(()=>JSON.stringify({gold:gameState.player.gold,exp:gameState.player.exp}));
   await p.clock.runFor(15000);check(await p.evaluate(()=>JSON.stringify({gold:gameState.player.gold,exp:gameState.player.exp}))===receipt,'completed encounter cannot award twice');
   await p.screenshot({path:path.join(out,'normal-first-victory.png')});
  }
  await c.close();
 }
 check(errors.length===0,'no browser page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors},null,2));console.log('PASS difficulty browser '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));process.exitCode=1;});
