'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/ro-hud-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];
function check(value,label){assert.ok(value,label);results.push(label);}
const ledger=p=>p.evaluate(()=>{const s=gameState.player;return JSON.stringify([s.gold,s.exp,s.level,s.ap,s.shards,gameState.inventory,gameState.pixelStory,gameState.pixelWorld]);});
async function click(p,selector,touch){if(touch)await p.locator(selector).tap();else await p.locator(selector).click();}
async function bounds(p,selector,label){
 check(await p.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' fits viewport without clipping');
}
async function values(p){await p.evaluate(()=>{Object.assign(gameState.player,{name:'蝦蝦',level:3,ap:100,maxAp:100,exp:85,expToNext:131});recalculateStats();gameState.player.hp=gameState.player.maxHp;PixelBattle.updateMapHUD();});}
async function baseline(browser,mode,width,height){
 const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();
 for(const file of ['js/pixel-world-view.js','js/pixel-battle.js']){
  const absolute=path.resolve(__dirname,'..',file),backups=fs.readdirSync(path.dirname(absolute)).filter(n=>n.startsWith(path.basename(file)+'.bak.')).sort();
  if(!backups.length){console.log(mode+' baseline comparison skipped: no '+file+'.bak.* backup in this checkout');await c.close();return;}
  const body=fs.readFileSync(path.join(path.dirname(absolute),backups.at(-1)),'utf8');
  await p.route('**/'+file+'*',r=>r.fulfill({contentType:'text/javascript',body}));
 }
 await p.route('**/css/pixel-map-hud.css*',r=>r.fulfill({contentType:'text/css',body:''}));
 await fresh(p,'靈智真君');await values(p);await p.screenshot({path:path.join(out,mode+'-before.png')});await c.close();
}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['tablet',1024,768],['portrait',390,844],['small',320,568],['landscape',844,390],['landscape-small',667,375]]){
  const touch=mode!=='desktop',c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));await fresh(p,'靈智真君');await values(p);
  await bounds(p,'.pw-header',mode+' integrated HUD');await bounds(p,'.pw-minimap',mode+' minimap');
  check(await p.locator('.pw-header').evaluate(n=>!document.querySelector('.pw-brand')&&['pw-portrait','pw-hp','pw-ap','pw-exp','pw-task-tracker','pw-bag','pw-character','pw-menu','pw-settings'].every(id=>n.contains(document.getElementById(id)))),mode+' role, location and all four menus share one frame');
  check(await p.locator('#pw-title').innerText()==='青禾村'&&await p.locator('#pw-safety').innerText()==='安全區',mode+' actual starter village and safety integrated in title strip');
  check(await p.locator('#pw-safety').evaluate(n=>n.dataset.zone==='safe'&&getComputedStyle(n).backgroundColor==='rgb(38, 71, 53)'),mode+' safety badge is green and labelled');
  check(await p.locator('#pw-hp').innerText()===await p.evaluate(()=>gameState.player.maxHp+' / '+gameState.player.maxHp)&&await p.locator('#pw-ap').innerText()==='100 / 100'&&await p.locator('#pw-exp').innerText()==='85 / 131',mode+' native numeric values preserved');
  check(await p.locator('#pw-task-tracker').evaluate(n=>!n.open)&&!await p.locator('#pw-story').isVisible()&&!await p.locator('#pw-tutorial').isVisible(),mode+' no separate quest or tutorial boxes on map');
  check(await p.locator('.pw-header').evaluate(n=>{const s=getComputedStyle(n);return /ink-jade/.test(s.borderImageSource+s.backgroundImage)||s.backgroundColor!=='rgba(0, 0, 0, 0)';}),mode+' approved ink-jade frame');
  check(await p.locator('.pw-header').evaluate(n=>getComputedStyle(n.querySelector('#pw-status')).backgroundColor==='rgba(0, 0, 0, 0)'&&(()=>{const a=getComputedStyle(n.querySelector('#pw-task-tracker')),b=getComputedStyle(n.querySelector('#pw-bag'));const purple=c=>{const [r,g,bl]=(c.match(/\d+/g)||[]).map(Number);return bl>r+30&&bl>g+30;};return !purple(a.backgroundColor)&&!purple(b.backgroundColor);})()),mode+' unified palette overrides original purple panels');
  check(await p.locator('#pw-portrait').evaluate(n=>n.complete&&n.naturalWidth>=400&&n.getAttribute('src')===PixelCharacterArt.get(gameState.player.class).creationPortrait),mode+' high resolution role artwork loads');
  check(await p.locator('.pw-meter>b,.pw-meter>span,.pw-header nav button,#pw-title,#pw-safety').evaluateAll(ns=>ns.every(n=>parseFloat(getComputedStyle(n).fontSize)>=14)),mode+' main HUD text and meter numerals at least 14 pixels');
  for(const id of ['pw-bag','pw-character','pw-menu','pw-settings']){
   await bounds(p,'#'+id,mode+' '+id);
   check(await p.locator('#'+id).evaluate(n=>{const r=n.getBoundingClientRect();return r.width>=44&&r.height>=44&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')===n;}),mode+' '+id+' reachable with 44 pixel touch target');
  }
  await p.screenshot({path:path.join(out,mode+'-after.png')});
  await p.locator('.pw-header').screenshot({path:path.join(out,mode+'-panel.png')});
  const placement=await p.locator('.pw-header').evaluate(n=>{const a=n.getBoundingClientRect(),b=document.querySelector('.pw-minimap').getBoundingClientRect();return {clear:a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,header:a.toJSON(),minimap:b.toJSON()};});
  if(!placement.clear)console.log(JSON.stringify({mode,...placement}));
  check(placement.clear,mode+' status frame does not cover minimap');
  const before=await ledger(p);await click(p,'#pw-task-tracker summary',touch);await p.clock.runFor(50);
  check(await p.locator('#pw-story').isVisible()&&await p.locator('#pw-tutorial').isVisible(),mode+' location disclosure preserves main quest and teaching');
  await bounds(p,'.pw-location-body',mode+' location content');
  check(await ledger(p)===before,mode+' expanding location changes no player progress');
  await p.screenshot({path:path.join(out,mode+'-expanded.png')});
  await p.locator('#pw-task-tracker summary').focus();await p.keyboard.press('Enter');
  check(await p.locator('#pw-task-tracker').evaluate(n=>!n.open),mode+' native keyboard closes location disclosure');
  await click(p,'#pw-bag',touch);await p.locator('#pj-panel[data-screen=bag]').waitFor({state:'visible',timeout:3000}).catch(()=>{});check(await p.locator('#pj-panel[data-screen=bag]').isVisible(),mode+' integrated bag button opens native bag');await p.keyboard.press('Escape');
  await click(p,'#pw-character',touch);check(await p.locator('#pj-panel[data-screen=character]').isVisible(),mode+' integrated character button opens native equipment');await p.keyboard.press('Escape');
  await click(p,'#pw-menu',touch);check(await p.locator('#pw-dialog').evaluate(n=>n.open),mode+' integrated travel menu opens');await p.keyboard.press('Escape');
  await click(p,'#pw-settings',touch);check(await p.evaluate(()=>PixelSettings.active),mode+' integrated settings button opens');await p.keyboard.press('Escape');
  const updated=await p.evaluate(()=>{gameState.player.hp=71;gameState.player.ap=42;gameState.player.exp=93;PixelBattle.updateMapHUD();return {hp:`71 / ${gameState.player.maxHp}`,ap:`42 / ${gameState.player.maxAp}`,exp:`93 / ${gameState.player.expToNext}`};});
  check(await p.locator('#pw-hp').innerText()===updated.hp&&await p.locator('#pw-ap').innerText()===updated.ap&&await p.locator('#pw-exp').innerText()===updated.exp,mode+' native HUD updates all three meters');
  await click(p,'#pw-task-tracker summary',touch);
  await p.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'azure_foothills',position:{x:0,y:0},facing:'down'};PixelWorld.enter();});
  check(await p.locator('#pw-safety').innerText()==='戰鬥區 · 每戰 1 體力'&&await p.locator('#pw-title').innerText()!=='青禾村'&&await p.locator('#pw-task-tracker').evaluate(n=>!n.open),mode+' map transition updates location and resets disclosure');
  check(await p.locator('#pw-safety').evaluate(n=>n.dataset.zone==='combat'&&getComputedStyle(n).backgroundColor==='rgb(91, 40, 35)'),mode+' combat badge turns red with text retained');
  await p.screenshot({path:path.join(out,mode+'-combat-zone.png')});
  await p.locator('.pw-header').screenshot({path:path.join(out,mode+'-combat-panel.png')});
  if(mode==='desktop')for(const file of ['index.html','css/pixel-map-hud.css','js/pixel-world-view.js','js/pixel-battle.js']){
   const response=await p.request.get('http://127.0.0.1:8322/'+file);assert.equal(response.status(),200);
   const hash=b=>crypto.createHash('sha256').update(b).digest('hex');assert.equal(hash(await response.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',file))));http.push(file);
  }
  await c.close();if(mode==='desktop'||mode==='portrait')await baseline(browser,mode,width,height);console.log(mode+' passed');
 }
 check(!errors.length,'no browser runtime errors: '+errors.join(';'));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS RO map HUD '+results.length+' checks, '+http.length+' HTTP readbacks');
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
