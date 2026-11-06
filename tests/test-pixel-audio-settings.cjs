'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/audio-settings-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],httpErrors=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
function equal(actual,expected,label){assert.deepEqual(actual,expected,label);checks.push(label);}
const volumes=p=>p.evaluate(()=>{const s=PixelSettings.getSnapshot();return [s.masterVolume,s.sfxVolume,s.openingVolume];});
async function goto(context){
 const p=await context.newPage();
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322/')&&r.status()>=400)httpErrors.push(r.url());});
 await p.goto('http://127.0.0.1:8322',{waitUntil:'load'});await p.locator('#pixel-opening[open]').waitFor();
 return p;
}
async function soundTab(p){await p.click('#po-film-skip');await p.click('#home-settings-btn');await p.locator('[data-tab="sound"]').click();}
async function slide(p,key,value){await p.locator('#pxs-'+key).fill(String(value));}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [name,viewport] of Object.entries({desktop:{width:1440,height:900},mobile:{width:390,height:844},small:{width:320,height:568}})){
   const context=await browser.newContext({viewport,isMobile:name!=='desktop',hasTouch:name!=='desktop'}),p=await goto(context);
   equal(await volumes(p),[1,.72,.35],name+' default sound preferences');
   check(await p.locator('#po-film-video').evaluate(v=>v.muted&&v.volume===.35),name+' default opening remains muted at stored volume');
   await soundTab(p);
   check(await p.locator('#px-settings input[type=range]:enabled').count()===4,name+' all four sliders (master, music, effects, opening) are enabled');
   const targets=await p.locator('.pxs-sound-controls input,.pxs-sound-controls button,#pxs-preview-sound').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {width:r.width,height:r.height};}));
   check(targets.every(r=>r.width>=44&&r.height>=44),name+' volume touch targets are at least 44px');
   check(await p.locator('.pxs-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),name+' sound panel has no horizontal overflow');
   await slide(p,'masterVolume',60);await slide(p,'sfxVolume',40);await slide(p,'openingVolume',80);
   equal(await volumes(p),[.6,.4,.8],name+' slider values update normalized preferences');
   await p.waitForFunction(()=>Math.abs(PixelAudio.getSnapshot().gain-.24)<1e-6);check(true,name+' live audio gain uses master times effects');
   check(await p.locator('#po-film-video').evaluate(v=>v.muted&&v.volume===.48),name+' inactive opening updates volume without unmuting');
   await p.evaluate(()=>{window.audioSettingsPlay=window.playSound;window.audioSettingsRequests=[];window.playSound=type=>{audioSettingsRequests.push(type);return audioSettingsPlay(type);};});
   await slide(p,'sfxVolume',41);
   equal(await p.evaluate(()=>audioSettingsRequests),[],name+' slider movement adds no repetitive UI sound');
   await p.click('#pxs-preview-sound');
   equal(await p.evaluate(()=>audioSettingsRequests),['ui_confirm'],name+' preview requests exactly one confirmation sound');
   await p.click('#pxs-masterVolume-mute');
   await p.waitForFunction(()=>PixelAudio.getSnapshot().gain===0);check(true,name+' mute applies zero audio gain');
   check(await p.locator('#pxs-masterVolume-mute').isDisabled(),name+' muted control reflects state');
   await p.click('#pxs-preview-sound');
   check((await p.locator('#px-settings [role=status]').textContent()).includes('目前已靜音'),name+' muted preview gives clear feedback');
   await slide(p,'masterVolume',60);await slide(p,'sfxVolume',40);
   await p.screenshot({path:path.join(out,name+'-sound.png'),scale:'css'});
   await p.keyboard.press('Escape');await p.reload({waitUntil:'load'});await p.locator('#pixel-opening[open]').waitFor();
   equal(await volumes(p),[.6,.4,.8],name+' preferences survive a real reload');
   check(await p.locator('#po-film-video').evaluate(v=>v.muted&&v.volume===.48),name+' opening initializes persisted gain and stays muted');
   await p.click('#po-film-sound');
   await p.evaluate(()=>PixelSettings.update({masterVolume:.5,openingVolume:.5}));
   check(await p.locator('#po-film-video').evaluate(v=>v.volume===.25&&document.querySelector('#po-film-sound').getAttribute('aria-pressed')==='true'),name+' opted-in opening keeps sound state when volume changes');
   await p.evaluate(()=>PixelSettings.update({masterVolume:0}));
   check(await p.locator('#po-film-video').evaluate(v=>v.volume===0),name+' total mute also silences opted-in opening');
   const played=await p.evaluate(()=>({...PixelAudio.getSnapshot().counters}));
   await p.click('#po-film-skip');
   equal(await p.evaluate(()=>PixelAudio.getSnapshot().counters),played,name+' closing opening creates no extra audio');
   check(await p.locator('#po-film-video').getAttribute('src')===null,name+' closing opening releases its media');
   await context.close();console.log('PASS audio settings '+name);
  }
  const context=await browser.newContext();
  await context.addInitScript(()=>localStorage.setItem('pixel_rpg_settings',JSON.stringify({version:1,quality:'eco',textSize:'large',motion:'reduce',landmarks:true})));
  const p=await goto(context);
  equal(await volumes(p),[1,.72,.35],'version 1 display-only settings receive sound defaults');
  check(await p.evaluate(()=>PixelSettings.getSnapshot().quality==='eco'&&PixelSettings.getSnapshot().landmarks),'legacy display preferences remain unchanged');
  await p.evaluate(()=>PixelSettings.update({masterVolume:-5,sfxVolume:9,openingVolume:.123}));
  equal(await volumes(p),[0,1,.123],'finite out-of-range values clamp and valid fractions survive');
  await p.evaluate(()=>PixelSettings.update({masterVolume:NaN,sfxVolume:Infinity,openingVolume:'0.2'}));
  equal(await volumes(p),[1,.72,.35],'non-finite and non-number preferences revert to defaults');
  await soundTab(p);
  await p.evaluate(()=>{window.audioSettingsSet=Storage.prototype.setItem;window.audioSettingsBefore=localStorage.getItem('pixel_rpg_settings');Storage.prototype.setItem=function(key,value){if(key!=='pixel_rpg_settings')return audioSettingsSet.call(this,key,value);};});
  await slide(p,'sfxVolume',25);
  equal(await volumes(p),[1,.25,.35],'readback failure still applies volume for current session');
  await p.waitForFunction(()=>PixelAudio.getSnapshot().gain===.25);check(true,'temporary preference reaches live audio gain');
  check((await p.locator('#px-settings [role=status]').textContent()).includes('僅本次生效'),'readback failure shows temporary preference warning');
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_settings')===audioSettingsBefore),'readback failure preserves previous persisted settings');
  await p.evaluate(()=>{Storage.prototype.setItem=audioSettingsSet;});await slide(p,'sfxVolume',30);
  check(!(await p.locator('#px-settings [role=status]').textContent()).includes('僅本次生效'),'successful retry clears temporary warning');
  await p.locator('[data-tab="system"]').click();await p.click('#pxs-reset');await p.click('#pxs-confirm-accept');
  equal(await volumes(p),[1,.72,.35],'reset restores all three sound defaults');
  await context.close();
  equal(errors,[],'no browser script errors');equal(httpErrors,[],'no failed project asset requests');
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,errors,httpErrors,note:'Disposable browser contexts; actual slider, media volume and audio gain checks. Does not certify audible speaker quality or a physical phone.'},null,2));
  console.log('PASS audio settings '+checks.length+' checks');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
