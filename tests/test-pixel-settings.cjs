'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/settings-qa');fs.mkdirSync(out,{recursive:true});
const edgeOnly=process.argv.includes('--edge-only');
const results=[],errors=[],httpErrors=[],captures=[];
let currentPage,currentStage='startup';
function check(value,label){assert.ok(value,label);results.push(label);}
function equal(actual,expected,label){assert.deepEqual(actual,expected,label);results.push(label);}
const preference=(p,key,value)=>p.locator(`#px-settings [data-preference="${key}"][data-value="${value}"]`);
const category=(p,name)=>p.locator(`#px-settings [data-tab="${name}"]`);
const status=p=>p.locator('#px-settings [role=status]');
async function start(context){
 const p=await context.newPage();currentPage=p;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322/')&&r.status()>=400)httpErrors.push(r.url());});
 await p.goto('http://127.0.0.1:8322',{waitUntil:'load'});
 if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');
 await p.locator('#new-game-btn').waitFor({state:'visible'});
 return p;
}
async function create(p){
 await p.click('#new-game-btn');await p.fill('#character-name','設定隔離驗收');
 await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');
 await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');
 await p.waitForFunction(()=>window.PixelWorld?.active);
}
async function bounds(p,selector,w,h,label){
 const box=await p.locator(selector).boundingBox();
 check(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=w+1&&box.y+box.height<=h+1,label);
}
async function layout(p,w,h,label){
 await bounds(p,'#px-settings',w,h,label+' dialog fits viewport');
 await bounds(p,'#pxs-close',w,h,label+' close remains visible');
 // Phone landscape drops the footer to save height; the header close button (checked above) returns instead.
 if(await p.evaluate(()=>document.documentElement.hasAttribute('data-px-phone')&&innerWidth>innerHeight&&innerHeight<=540))check(!await p.locator('#pxs-resume').isVisible(),label+' footer folds into the header close button');
 else await bounds(p,'#pxs-resume',w,h,label+' resume remains visible');
 check(await p.locator('#px-settings').evaluate(n=>n.scrollWidth<=n.clientWidth+1),label+' dialog has no horizontal overflow');
 check(await p.locator('.pxs-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),label+' content has no horizontal overflow');
 const tiny=await p.locator('#px-settings button').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length)
  .map(n=>({label:n.textContent,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})).filter(n=>n.width<43.9||n.height<43.9));
 equal(tiny,[],label+' all button targets at least 44px');
}
async function scene(p){
 return p.evaluate(()=>{
  const canvas=document.querySelector('#pw-canvas'),r=canvas.getBoundingClientRect(),s=PixelWorld.getSnapshot();
  return {buffer:[canvas.width,canvas.height],css:[r.width,r.height],position:s.position,mapId:s.mapId,
   figureHeight:PixelCharacterArt.figureHeight,view:window.settingsDrawing?.view};
 });
}
async function openReturn(p){await category(p,'system').click();await p.click('#pxs-return-menu');}
async function preserved(p){return p.evaluate(()=>({name:gameState.player.name,className:gameState.player.class,
 inventory:gameState.inventory,quests:gameState.pixelStory,position:PixelWorld.getSnapshot().position,mapId:PixelWorld.getSnapshot().mapId}));}
async function screenshot(p,name){await p.screenshot({path:path.join(out,name+'.png'),scale:'css'});captures.push(name+'.png');}
async function edges(browser){
 currentStage='fullscreen and settings read boundaries';
 const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await start(context);
 await p.click('#home-settings-btn');
 if(await p.evaluate(()=>document.fullscreenEnabled)){
  await p.click('#pxs-fullscreen');
  await p.waitForFunction(()=>document.fullscreenElement||document.querySelector('#px-settings [role=status]').textContent.includes('無法切換'));
  check(await p.evaluate(()=>!!document.fullscreenElement),'Chromium actual fullscreen request succeeds');
  equal(await p.locator('#pxs-fullscreen').textContent(),'退出全螢幕','fullscreen control reflects entered state');
  await p.click('#pxs-fullscreen');await p.waitForFunction(()=>!document.fullscreenElement);
  equal(await p.locator('#pxs-fullscreen').textContent(),'切換全螢幕','Chromium actual fullscreen exit restores control');
 }else{
  check(await p.locator('#pxs-fullscreen').isDisabled(),'current Chromium cannot request fullscreen and exposes disabled control');
 }
 await p.evaluate(()=>{
  window.settingsOriginalRequestFullscreen=document.documentElement.requestFullscreen;
  document.documentElement.requestFullscreen=()=>Promise.reject(new Error('QA denied fullscreen'));
 });
 await p.click('#pxs-fullscreen');
 await p.waitForFunction(()=>document.querySelector('#px-settings [role=status]').textContent.includes('無法切換全螢幕'));
 check(await p.evaluate(()=>PixelSettings.active&&!document.fullscreenElement),'rejected fullscreen request keeps settings usable');
 check((await status(p).textContent()).includes('請使用瀏覽器的全螢幕功能'),'rejected fullscreen request gives fallback action');
 await p.evaluate(()=>{
  document.documentElement.requestFullscreen=settingsOriginalRequestFullscreen;
  Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:false});
 });
 await p.keyboard.press('Escape');await p.click('#home-settings-btn');
 check(await p.locator('#pxs-fullscreen').isDisabled(),'unsupported fullscreen disables toggle');
 check(await p.getByText('此瀏覽器未提供全螢幕切換',{exact:true}).isVisible(),'unsupported fullscreen explains browser limitation');
 await context.close();
 for(const [label,raw] of [['corrupt JSON','{broken settings'],['unknown version',JSON.stringify({version:999,quality:'clear',textSize:'largest',motion:'reduce',landmarks:true})]]){
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await c.addInitScript(value=>localStorage.setItem('pixel_rpg_settings',value),raw);
  const page=await start(c);await page.click('#home-settings-btn');
  equal(await page.evaluate(()=>PixelSettings.getSnapshot()),{version:1,quality:'standard',textSize:'standard',motion:'system',landmarks:false,autoBattle:false,autoPotion:40,masterVolume:1,musicVolume:.4,sfxVolume:.72,openingVolume:.35,nextGameDifficulty:'normal'},label+' falls back to complete defaults');
  check(await preference(page,'quality','standard').getAttribute('aria-pressed')==='true'&&await preference(page,'textSize','standard').getAttribute('aria-pressed')==='true',label+' default state is reflected in controls');
  await preference(page,'quality','eco').click();
  check(await page.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('pixel_rpg_settings'));return saved.version===1&&saved.quality==='eco';}),label+' can be replaced by a fresh valid preference');
  await c.close();
 }
 check(!errors.length,'edge cases produce zero browser errors');check(!httpErrors.length,'edge cases produce zero failed project requests');
 fs.writeFileSync(path.join(out,'edge-report.json'),JSON.stringify({checks:results.length,results,errors,httpErrors,note:'Disposable contexts; actual Chromium fullscreen and prepared unsupported/rejected/corrupt-storage boundaries.'},null,2));
 console.log('PASS pixel settings edges '+results.length+' checks');
}
(async()=>{
 const browser=await chromium.launch();
 try{
  if(edgeOnly){await edges(browser);return;}
  for(const [mode,width,height,dpr] of [['desktop',1440,900,1],['mobile',390,844,3],['small',320,568,2],['landscape',844,390,2]]){
   currentStage=mode+' UI';
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'});
   const p=await start(context);
   await p.click('#home-settings-btn');check(await p.evaluate(()=>PixelSettings.active),mode+' home settings entry');
   await layout(p,width,height,mode+' home display');
   await category(p,'system').click();
   check(await p.locator('[data-game-action=save]').isDisabled()&&await p.locator('[data-game-action=return]').isDisabled(),mode+' no character save or return from home');
   await p.keyboard.press('Escape');check(!await p.evaluate(()=>PixelSettings.active),mode+' Escape closes home settings');
   check(await p.locator('#home-settings-btn').evaluate(n=>n===document.activeElement),mode+' restores home trigger focus');
   await create(p);
   await p.evaluate(()=>{
    const draw=PixelWorldRenderer.draw;
    PixelWorldRenderer.draw=function(ctx,map,ground,position,view,options){window.settingsDrawing={view:{...view}};return draw.call(this,ctx,map,ground,position,view,options);};
   });
   await p.waitForFunction(()=>window.settingsDrawing);
   await p.locator('#pw-canvas').focus();await p.keyboard.down('ArrowUp');await p.waitForTimeout(150);await p.keyboard.up('ArrowUp');
   await p.click('#pw-settings');check(await p.evaluate(()=>PixelSettings.active),mode+' map gear entry');
   await layout(p,width,height,mode+' map display');
   await screenshot(p,mode+'-display');
   const standard=await scene(p);
   for(const value of ['eco','clear','standard']){
    await preference(p,'quality',value).click();await p.waitForTimeout(70);
    const actual=await scene(p);
    equal(actual.css,standard.css,mode+' '+value+' preserves CSS map dimensions');
    equal(actual.position,standard.position,mode+' '+value+' preserves world position');
    equal(actual.view,standard.view,mode+' '+value+' preserves camera dimensions');
    check(actual.figureHeight===48,mode+' '+value+' retains 48px actors');
    for(let axis=0;axis<2;axis++)check(value==='eco'?actual.buffer[axis]<standard.buffer[axis]:value==='clear'?actual.buffer[axis]>standard.buffer[axis]:actual.buffer[axis]===standard.buffer[axis],mode+' '+value+' actual canvas buffer axis '+axis);
   }
   const baseFont=await p.locator('.pxs-preview').evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
   for(const [value,multiplier] of [['large',1.15],['largest',1.3]]){
    await preference(p,'textSize',value).click();
    const font=await p.locator('.pxs-preview').evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
    check(Math.abs(font-baseFont*multiplier)<.02,mode+' '+value+' actual preview text multiplier');
   }
   await layout(p,width,height,mode+' largest text');
   await preference(p,'motion','system').click();await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForFunction(()=>document.documentElement.dataset.pxMotion==='reduce');
   check(await p.evaluate(()=>PixelSettings.reducedMotion()&&document.documentElement.dataset.pxMotion==='reduce'),mode+' system follows reduced motion');
   equal(await p.locator('#pxs-close').evaluate(n=>getComputedStyle(n).transitionDuration),'0s',mode+' system reduced motion disables actual CSS transition');
   await preference(p,'motion','full').click();
   check(!await p.evaluate(()=>PixelSettings.reducedMotion()),mode+' full overrides system reduced motion');
   check(await p.locator('#pxs-close').evaluate(n=>parseFloat(getComputedStyle(n).transitionDuration)>=.05),mode+' full restores actual CSS transition despite system preference');
   await p.emulateMedia({reducedMotion:'no-preference'});await preference(p,'motion','reduce').click();
   check(await p.evaluate(()=>PixelSettings.reducedMotion()),mode+' reduce overrides system full motion');
   await p.click('#pxs-landmarks');check(await p.evaluate(()=>PixelWorld.getSnapshot().showLandmarks),mode+' landmark setting changes renderer');
   const stopped=await p.evaluate(()=>PixelWorld.getSnapshot().position);
   for(const key of ['a','s','e','ArrowUp','ArrowRight']){await p.keyboard.down(key);await p.waitForTimeout(70);await p.keyboard.up(key);}
   equal(await p.evaluate(()=>PixelWorld.getSnapshot().position),stopped,mode+' settings block A/S/E and arrow movement');
   check(await p.evaluate(()=>PixelWorld.getSnapshot().inputCount===0&&!PixelBattle.active&&!PixelLife.active),mode+' settings shortcuts cause no movement, battle, or interaction');
   await category(p,'sound').click();
   check(await p.locator('#px-settings input[type=range]').count()===4&&await p.locator('#px-settings input[type=range]:disabled').count()===0,mode+' sound shows four enabled volume sliders');
   equal(await p.locator('#pxs-musicVolume').inputValue(),'40',mode+' music defaults to 40 percent');
   await p.locator('#pxs-musicVolume').evaluate(n=>{n.value='25';n.dispatchEvent(new Event('input',{bubbles:true}));});
   check(await p.evaluate(()=>PixelSettings.getSnapshot().musicVolume===.25&&JSON.parse(localStorage.getItem('pixel_rpg_settings')).musicVolume===.25),mode+' music slider applies and persists');
   await p.click('#pxs-musicVolume-mute');
   check(await p.evaluate(()=>PixelSettings.getSnapshot().musicVolume===0&&PixelSettings.getSnapshot().sfxVolume===.72),mode+' music mute preserves sound effects volume');
   equal(await p.locator('#pxs-musicVolume-value').textContent(),'靜音',mode+' music mute updates accessible value');
   await p.locator('#pxs-musicVolume').evaluate(n=>{n.value='40';n.dispatchEvent(new Event('input',{bubbles:true}));});
   await layout(p,width,height,mode+' sound');
   await p.keyboard.press('Escape');
   check(await p.locator('#pw-settings').evaluate(n=>n===document.activeElement),mode+' restores gear focus');
   await p.click('#pw-menu');await p.locator('[data-menu-category="系統設定"]').click();
   check(await p.locator('.pw-menu-actions strong').filter({hasText:'隱藏地標名稱'}).count()===1,mode+' menu reflects landmark setting');
   const menuText=await p.locator('.pw-menu-actions strong').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
   check(menuText>=19.4,mode+' reading size applies to travel menu');
   await p.locator('.pw-menu-actions button').filter({has:p.getByText('隱藏地標名稱',{exact:true})}).click();
   check(!await p.evaluate(()=>PixelSettings.getSnapshot().landmarks),mode+' menu updates shared landmark preference');
   await p.click('#pw-menu');await p.locator('[data-menu-category="系統設定"]').click();
   await p.locator('.pw-menu-actions button').filter({has:p.getByText('遊戲設定',{exact:true})}).click();
   check(await p.evaluate(()=>PixelSettings.active)&&!await p.locator('#pw-dialog').isVisible(),mode+' travel menu opens same settings and closes menu');
   await openReturn(p);await layout(p,width,height,mode+' return confirmation');await screenshot(p,mode+'-system-confirm');
   const beforeCancel=await preserved(p);
   await p.locator('.pxs-confirm').getByRole('button',{name:'取消',exact:true}).click();
   check(await p.evaluate(()=>PixelWorld.active&&PixelSettings.active),mode+' cancel return keeps map and settings');
   equal(await preserved(p),beforeCancel,mode+' cancel preserves character and position');
   await p.click('#pxs-return-menu');
   const beforeReturn=await preserved(p);await p.click('#pxs-confirm-accept');
   await p.waitForFunction(()=>!PixelWorld.active&&!PixelSettings.active);
   check(await p.locator('#start-screen').isVisible(),mode+' successful return shows main menu');
   check(!await p.evaluate(()=>PixelOpening.active),mode+' return does not replay opening');
   await p.waitForTimeout(450);check(!await p.evaluate(()=>PixelWorld.active),mode+' return does not auto-enter map');
   await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
   equal(await preserved(p),beforeReturn,mode+' load restores character, items, quest state and position');
   const beforeReload=await p.evaluate(()=>PixelSettings.getSnapshot());await p.reload({waitUntil:'load'});
   if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');await p.waitForLoadState('networkidle');
   equal(await p.evaluate(()=>PixelSettings.getSnapshot()),beforeReload,mode+' preferences survive page reload');
   await p.click('#home-settings-btn');await category(p,'system').click();
   const beforeReset=await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));
   await p.getByRole('button',{name:'恢復預設設定',exact:true}).click();await p.click('#pxs-confirm-accept');
   equal(await p.evaluate(()=>PixelSettings.getSnapshot()),{version:1,quality:'standard',textSize:'standard',motion:'system',landmarks:false,autoBattle:false,autoPotion:40,masterVolume:1,musicVolume:.4,sfxVolume:.72,openingVolume:.35,nextGameDifficulty:'normal'},mode+' reset restores defaults');
   equal(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')),beforeReset,mode+' reset leaves role save bytes unchanged');
   check(await p.locator('#pxs-reset').evaluate(n=>n===document.activeElement),mode+' reset confirmation restores reset focus');
   await p.click('#pxs-reset');await p.locator('.pxs-confirm').getByRole('button',{name:'取消',exact:true}).click();
   check(await p.locator('#pxs-reset').evaluate(n=>n===document.activeElement),mode+' reset cancellation restores reset focus');
   await context.close();console.log('PASS settings '+mode);
  }
  currentStage='prepared save/return guards';
  const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await start(context);await create(p);
  await p.click('#pw-settings');await openReturn(p);
  await p.evaluate(()=>{
   window.settingsOriginalSet=Storage.prototype.setItem;window.settingsWriteAttempts=0;
   Storage.prototype.setItem=function(key,value){if(key==='pixel_rpg_game_save'){settingsWriteAttempts++;throw Error('QA quota exhausted');}return settingsOriginalSet.call(this,key,value);};
   document.getElementById('pxs-confirm-accept').addEventListener('click',()=>{
    window.settingsBeforeFailure={memory:JSON.stringify(gameState),disk:localStorage.getItem('pixel_rpg_game_save'),slots:JSON.stringify(PixelSlotsUI.slots())};
   },{capture:true,once:true});
   document.getElementById('pxs-confirm-accept').addEventListener('click',()=>{
    window.settingsFailureResult={memory:JSON.stringify(gameState)===settingsBeforeFailure.memory,disk:localStorage.getItem('pixel_rpg_game_save')===settingsBeforeFailure.disk,slots:JSON.stringify(PixelSlotsUI.slots())===settingsBeforeFailure.slots};
   },{once:true});
  });
  await p.click('#pxs-confirm-accept');
  check(await p.evaluate(()=>settingsWriteAttempts>0&&PixelWorld.active&&PixelSettings.active),'real Storage.setItem failure keeps map and dialog active');
  check((await status(p).textContent()).includes('失敗'),'failed return exposes actionable save failure');
  check(await p.evaluate(()=>settingsFailureResult.memory),'failed return rolls back all in-memory state');
  check(await p.evaluate(()=>settingsFailureResult.disk),'failed return preserves persisted save bytes');
  check(await p.evaluate(()=>settingsFailureResult.slots),'failed return preserves slot manager state');
  await screenshot(p,'desktop-save-failure');
  await p.evaluate(()=>{Storage.prototype.setItem=settingsOriginalSet;});await p.click('#pxs-confirm-accept');
  await p.waitForFunction(()=>!PixelWorld.active);check(await p.locator('#start-screen').isVisible(),'same confirmation retries save successfully');
  await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await p.click('#pw-settings');
  for(const guard of ['battle','pending','treasure']){
   await openReturn(p);
   await p.evaluate(kind=>{
    if(kind==='battle')isBattleInProgress=true;
    if(kind==='pending')isExploreEncounterPending=true;
    if(kind==='treasure')gameState.pixelTreasure.pending={id:'qa-pending-guard',type:'empty'};
    document.getElementById('pxs-confirm-accept').addEventListener('click',()=>{
     window.settingsGuardBefore={memory:JSON.stringify(gameState),disk:localStorage.getItem('pixel_rpg_game_save')};
    },{capture:true,once:true});
    document.getElementById('pxs-confirm-accept').addEventListener('click',()=>{
     window.settingsGuardPreserved=JSON.stringify(gameState)===settingsGuardBefore.memory&&localStorage.getItem('pixel_rpg_game_save')===settingsGuardBefore.disk;
    },{once:true});
   },guard);
   await p.click('#pxs-confirm-accept');
   check(await p.evaluate(()=>PixelWorld.active&&PixelSettings.active),guard+' arising after confirmation blocks return');
   check((await status(p).textContent()).includes(guard==='treasure'?'寶箱':'戰鬥'),guard+' guard explains block');
   check(await p.evaluate(()=>settingsGuardPreserved),guard+' guard preserves memory and storage');
   await p.evaluate(kind=>{if(kind==='battle')isBattleInProgress=false;if(kind==='pending')isExploreEncounterPending=false;if(kind==='treasure')gameState.pixelTreasure.pending=null;},guard);
   await p.locator('.pxs-confirm').getByRole('button',{name:'取消',exact:true}).click();
  }
  await category(p,'display').click();
  await p.evaluate(()=>{
   window.settingsBeforeTemp=localStorage.getItem('pixel_rpg_settings');
   Storage.prototype.setItem=function(key,value){if(key==='pixel_rpg_settings')throw Error('QA preference storage denied');return settingsOriginalSet.call(this,key,value);};
  });
  await preference(p,'textSize','large').click();
  check(await p.evaluate(()=>PixelSettings.getSnapshot().textSize==='large'&&document.documentElement.dataset.pxText==='large'),'preference storage failure still applies current-session choice');
  check((await status(p).textContent()).includes('僅本次生效'),'preference storage failure clearly identifies temporary settings');
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_settings')===settingsBeforeTemp),'failed preference save preserves old persistent value');
  await screenshot(p,'desktop-temporary-settings');
  await p.evaluate(()=>{Storage.prototype.setItem=settingsOriginalSet;});await preference(p,'textSize','largest').click();
  check(!(await status(p).textContent()).includes('僅本次生效'),'successful preference retry clears temporary warning');
  await p.keyboard.press('Escape');await p.click('#pw-settings');await openReturn(p);
  await p.evaluate(()=>{
   window.settingsSuccessfulWrites=0;
   Storage.prototype.setItem=function(key,value){if(key==='pixel_rpg_game_save')settingsSuccessfulWrites++;return settingsOriginalSet.call(this,key,value);};
  });
  await p.locator('#pxs-confirm-accept').dblclick();await p.waitForFunction(()=>!PixelWorld.active);
  check(await p.evaluate(()=>settingsSuccessfulWrites===1),'double click saves once and returns once');
  await p.evaluate(()=>{Storage.prototype.setItem=settingsOriginalSet;});
  await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  await p.click('#pw-settings');await openReturn(p);
  // Prepare a low-health actor immediately before the real confirmation handler,
  // so no unrelated background interval can consume the fixture beforehand.
  await p.evaluate(()=>{
   gameState.player.hp=1;gameState.player.hpRegen=0;gameState.autoPotionConfig={enabled:true,threshold:50};gameState.potionCooldown=0;
   gameState.inventory.push({id:'settings-qa-potion',type:'consumable',subtype:'hp_fixed',name:'設定驗收生命藥',recovery:500,quantity:2});
   document.getElementById('pxs-confirm-accept').click();
   window.settingsMenuSnapshot={hp:gameState.player.hp,inventory:JSON.stringify(gameState.inventory),disk:localStorage.getItem('pixel_rpg_game_save'),lastOnlineTime:gameState.offline.lastOnlineTime};
  });
  await p.waitForTimeout(1500);
  check(await p.evaluate(()=>!PixelWorld.active&&gameState.player.hp===settingsMenuSnapshot.hp&&JSON.stringify(gameState.inventory)===settingsMenuSnapshot.inventory),'main menu stops background healing and potion consumption');
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')===settingsMenuSnapshot.disk&&gameState.offline.lastOnlineTime===settingsMenuSnapshot.lastOnlineTime),'main menu waiting preserves save bytes and offline timestamp');
  await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('beforeunload'));});
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')===settingsMenuSnapshot.disk),'main menu pagehide and beforeunload do not overwrite returned save');
  const menuDisk=await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));
  await p.reload({waitUntil:'load'});if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');
  equal(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')),menuDisk,'real reload from main menu retains saved offline timestamp and items');
  await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  await p.evaluate(()=>checkAndRecoverResources());
  check(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='settings-qa-potion')?.quantity===2),'loading an old auto-potion save preserves stock');
  await p.evaluate(()=>{gameState.player.gold+=1;window.dispatchEvent(new Event('pagehide'));});
  check(await p.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('pixel_rpg_game_save'));return saved.slots[saved.activeId].player.gold===gameState.player.gold;}),'active game pagehide still saves current progress');
  await p.click('#pw-settings');await openReturn(p);await p.click('#pxs-confirm-accept');await p.waitForFunction(()=>!PixelWorld.active);
  const opening=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../assets/opening/timeline.json'),'utf8'));
  for(const motion of ['reduce','full']){
   await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(value=>PixelSettings.update({motion:value}),motion);
   await p.click('#replay-opening-btn');await p.waitForFunction(()=>document.getElementById('po-film-video').hasAttribute('src'));
   equal(await p.locator('#po-film-video').getAttribute('src'),motion==='reduce'?opening.reducedSrc:opening.src,motion+' chooses corresponding opening film despite system reduction');
   await p.click('#po-film-skip');
  }
  await p.evaluate(()=>{
   PixelSettings.update({motion:'reduce'});
   const draw=PixelCharacterArt.draw;
   PixelCharacterArt.draw=function(ctx,name,x,y,facing,time,moving,...rest){
    if(ctx.canvas.classList.contains('po-walk-direction'))window.settingsPreviewMoving=moving;
    return draw.call(this,ctx,name,x,y,facing,time,moving,...rest);
   };
  });
  await p.click('#new-game-btn');await p.fill('#character-name','設定第二角色');
  await p.getByRole('button',{name:'劍仙真君',exact:true}).click();await p.waitForFunction(()=>window.settingsPreviewMoving===false);
  check(true,'reduced motion freezes actual character creation previews');
  await p.evaluate(()=>PixelSettings.update({motion:'full'}));await p.waitForFunction(()=>window.settingsPreviewMoving===true);
  check(true,'full motion restores actual character creation previews under reduced system preference');
  const shared=await p.evaluate(()=>PixelSettings.getSnapshot());
  await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  equal(await p.evaluate(()=>PixelSettings.getSnapshot()),shared,'second character uses the same account-wide display preferences');
  check(await p.evaluate(()=>gameState.player.name==='設定第二角色'&&PixelSlotsUI.slots().slots.guardian.player.name==='設定隔離驗收'),'creating another role retains original character slot');
  await context.close();
  check(!errors.length,'zero browser script errors');check(!httpErrors.length,'zero failed project asset requests');
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks:results.length,results,captures,errors,httpErrors,note:'Disposable browser contexts only. UI flows plus explicitly prepared storage/battle/pending guards; no real player saves accessed.'},null,2));
  console.log('PASS pixel settings '+results.length+' checks');
 }catch(error){
  if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),scale:'css'}).catch(()=>{});
  fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({stage:currentStage,error:String(error),results,errors,httpErrors},null,2));throw error;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
