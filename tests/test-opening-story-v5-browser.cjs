'use strict';
// Real-browser acceptance of the activated story opening v5 on http://127.0.0.1:8322.
// Plays the full 84 s at normal speed on desktop and phone portrait, plus control / layout / isolation cases.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/opening-story-v5-qa');fs.mkdirSync(out,{recursive:true});
const timeline=JSON.parse(fs.readFileSync(path.join(root,'assets/opening/timeline.json'),'utf8'));
const URL='http://127.0.0.1:8322/index.html',report={mode:'LIVE_ENTRY',checks:[],errors:[],limitation:'Chromium with emulated viewports/touch. No physical phone, no Safari, no listening test.'};
function check(value,label){assert.ok(value,label);report.checks.push(label);}
const VIEWS={desktop:{viewport:{width:1440,height:900}},portrait:{viewport:{width:390,height:844},isMobile:true,hasTouch:true},landscape:{viewport:{width:844,height:390},isMobile:true,hasTouch:true},small:{viewport:{width:320,height:568},isMobile:true,hasTouch:true}};
async function open(browser,name,extra={}){
 const context=await browser.newContext({...VIEWS[name],...extra}),page=await context.newPage();
 page.on('pageerror',e=>report.errors.push(name+': '+e.message));
 await page.goto(URL,{waitUntil:'load'});
 await page.waitForFunction(()=>window.PixelOpening?.active&&document.querySelector('#po-film-video').readyState>=3,null,{timeout:30000});
 return {context,page};
}
const snapshot=page=>page.evaluate(()=>{const v=document.querySelector('#po-film-video'),box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,r:r.right,b:r.bottom,w:r.width,h:r.height};};
 return {active:PixelOpening.active,src:v.currentSrc,time:v.currentTime,paused:v.paused,muted:v.muted,width:v.videoWidth,height:v.videoHeight,shot:document.querySelector('#pixel-opening').dataset.shot,
  speaker:document.querySelector('#po-film-speaker').textContent,caption:document.querySelector('#po-film-caption').textContent,title:document.querySelector('#po-film-title').textContent,clock:document.querySelector('#po-film-clock').textContent,
  vw:innerWidth,vh:innerHeight,scrollW:document.documentElement.scrollWidth,video:box('#po-film-video'),copy:box('#po-film-copy'),captionBox:box('#po-film-caption'),speakerBox:box('#po-film-speaker'),controls:['#po-film-pause','#po-film-sound','#po-film-skip'].map(box)};});
function layout(s,name,label){
 check(s.controls.every(b=>b.x>=0&&b.r<=s.vw+.5&&b.b<=s.vh+.5&&b.h>=40&&b.w>=44),`${name} ${label}: controls inside viewport and touch sized`);
 check(s.video.w>0&&s.video.x>=-.5&&s.video.r<=s.vw+.5&&s.video.b<=s.vh+.5,`${name} ${label}: video inside viewport`);
 if(s.caption){check(s.captionBox.x>=0&&s.captionBox.r<=s.vw+.5&&s.captionBox.b<=s.controls[0].y+.5,`${name} ${label}: caption inside viewport above controls`);if(s.speaker)check(s.speakerBox.x>=0&&s.speakerBox.r<=s.vw+.5&&s.speakerBox.y>=0,`${name} ${label}: speaker line inside viewport`);}
}
async function playthrough(browser,name){
 const {context,page}=await open(browser,name),started=Date.now(),first=await snapshot(page);
 check(first.src.includes('assets/opening/story-v5/cinematic.mp4')&&first.width===1920&&first.height===1080,name+' plays story-v5 1920x1080');
 check(first.clock.endsWith('/ 1:24')&&first.muted,name+' clock shows 1:24 total, video muted');
 const shots=[],seen=new Set(),shotAt={},titles=new Set();let last=first,maxTime=0;
 for(;;){
  const s=await snapshot(page);if(!s.active)break;last=s;maxTime=Math.max(maxTime,s.time);
  if(s.shot&&shots.at(-1)!==s.shot){shots.push(s.shot);shotAt[s.shot]=s;await page.screenshot({path:path.join(out,`${name}-${String(shots.length).padStart(2,'0')}-${s.shot}.png`)});}
  if(s.caption){const key=s.speaker+'|'+s.caption;if(!seen.has(key)){seen.add(key);layout(s,name,s.shot+' '+s.caption.slice(0,6));if(s.shot==='relics'&&seen.size%4===0)await page.screenshot({path:path.join(out,`${name}-relic-${s.caption}.png`)});}}
  if(s.title){titles.add(s.title);if(titles.size===1)await page.screenshot({path:path.join(out,`${name}-title.png`)});}
  await page.waitForTimeout(200);
  assert.ok(Date.now()-started<110000,name+' playthrough timed out at '+s.time);
 }
 const elapsed=(Date.now()-started)/1000;
 check(shots.join(',')===timeline.shots.map(s=>s.id).join(','),name+' shows 8 shots in order: '+shots.join(','));
 for(const shot of timeline.shots)for(const c of shot.captions){if(shot.id==='title')check(titles.has(c.text),name+' title shown');else check(seen.has(c.speaker+'|'+c.text),`${name} caption shown: ${c.text}`);}
 check(maxTime>83&&elapsed>80&&elapsed<100,`${name} played to the end at normal speed (${elapsed.toFixed(1)}s wall, ${maxTime.toFixed(1)}s media)`);
 const after=await page.evaluate(()=>({open:document.querySelector('#pixel-opening').open,src:document.querySelector('#po-film-video').getAttribute('src'),focus:document.activeElement?.id,body:document.body.classList.contains('pixel-opening-active'),menu:getComputedStyle(document.querySelector('#start-screen')).display}));
 check(!after.open&&after.src===null&&!after.body&&after.menu!=='none',name+' ended: dialog closed, media released, menu visible');
 check(after.focus==='new-game-btn',name+' focus returns to new game button');
 await context.close();
}
(async()=>{
 const browser=await chromium.launch();
 try{
  await Promise.all([playthrough(browser,'desktop'),playthrough(browser,'portrait')]);
  // layout on the remaining viewports (first captions only; later shots are covered by the playthroughs)
  for(const name of ['landscape','small']){
   const {context,page}=await open(browser,name);await page.waitForFunction(()=>document.querySelector('#po-film-caption').textContent.length>0,null,{timeout:8000});
   const s=await snapshot(page);layout(s,name,'first caption');check(s.scrollW<=s.vw+1,name+' no horizontal overflow');await page.screenshot({path:path.join(out,name+'-first-caption.png')});
   await page.waitForFunction(()=>document.querySelector('#po-film-video').currentTime>5.2,null,{timeout:12000});layout(await snapshot(page),name,'speaker caption');
   await context.close();
  }
  // controls, keyboard isolation, replay
  {const {context,page}=await open(browser,'desktop');
   const keysBefore=await page.evaluate(()=>{window.__leaked=0;window.addEventListener('keydown',()=>window.__leaked++);return JSON.stringify(Object.keys(localStorage).sort());});
   await page.click('#po-film-pause');await page.waitForFunction(()=>document.querySelector('#po-film-video').paused);
   check((await page.textContent('#po-film-pause'))==='繼續播放',' pause button pauses and relabels');
   const t0=(await snapshot(page)).time;await page.waitForTimeout(600);check(Math.abs((await snapshot(page)).time-t0)<.05,'paused video does not advance');
   await page.click('#po-film-pause');await page.waitForFunction(()=>!document.querySelector('#po-film-video').paused);check(true,'pause button resumes');
   await page.click('#po-film-stage');await page.keyboard.press('Space');await page.waitForFunction(()=>document.querySelector('#po-film-video').paused);check(true,'Space pauses');
   await page.keyboard.press('Space');await page.waitForFunction(()=>!document.querySelector('#po-film-video').paused);check(true,'Space resumes');
   for(const key of ['a','s','e','f','r','1'])await page.keyboard.press(key);
   const leak=await page.evaluate(()=>({leaked:window.__leaked,active:PixelOpening.active,menu:getComputedStyle(document.querySelector('#start-screen')).display}));
   check(leak.leaked===0&&leak.active&&leak.menu!=='none','game hotkeys A/S/E/F/R/1 are swallowed while the opening plays');
   const sound=await page.getAttribute('#po-film-sound','aria-pressed');check(sound==='true','clicking the stage enabled sound');
   await page.click('#po-film-sound');check((await page.getAttribute('#po-film-sound','aria-pressed'))==='false','sound button toggles off');
   await page.click('#po-film-sound');check((await page.getAttribute('#po-film-sound','aria-pressed'))==='true','sound button toggles back on');
   await page.keyboard.press('Escape');await page.waitForFunction(()=>!PixelOpening.active);check(true,'Escape skips');
   await page.click('#replay-opening-btn');await page.waitForFunction(()=>PixelOpening.active&&document.querySelector('#po-film-video').readyState>=3&&!document.querySelector('#po-film-video').paused);
   const replay=await snapshot(page);check(replay.time<3&&replay.src.includes('story-v5/cinematic.mp4'),'replay restarts the v5 film from the beginning');
   await page.click('#po-film-skip');await page.waitForFunction(()=>!PixelOpening.active);check(!(await page.evaluate(()=>document.querySelector('#pixel-opening').open)),'skip button closes');
   check(await page.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort()))===keysBefore,'opening creates no save or storage keys');
   await context.close();}
  // reduced motion uses the still-frame cut of the same story
  {const {context,page}=await open(browser,'portrait',{reducedMotion:'reduce'});const s=await snapshot(page);
   check(s.src.includes('assets/opening/story-v5/reduced.mp4')&&s.width===1920,'reduced motion plays story-v5 reduced cut');check(s.clock.endsWith('/ 1:24'),'reduced cut has the same length');
   await page.waitForFunction(()=>document.querySelector('#po-film-caption').textContent.length>0,null,{timeout:8000});check((await snapshot(page)).caption===timeline.shots[0].captions[0].text,'reduced cut shows the same first caption');
   await page.screenshot({path:path.join(out,'reduced-portrait.png')});await context.close();}
  // media failure can still be skipped
  {const context=await browser.newContext(VIEWS.desktop),page=await context.newPage();await page.route('**/assets/opening/story-v5/*.mp4*',r=>r.abort());await page.goto(URL,{waitUntil:'load'});
   await page.waitForFunction(()=>document.querySelector('#po-film-status')?.textContent.includes('跳過開場'),null,{timeout:15000});check(true,'media failure shows skip guidance');
   await page.click('#po-film-skip');await page.waitForFunction(()=>!PixelOpening.active);check(true,'media failure can be skipped');await context.close();}
  check(report.errors.length===0,'no page errors: '+report.errors.join('; '));
  report.result='PASS';console.log(`PASS opening story v5 browser: ${report.checks.length} checks, evidence in tmp/opening-story-v5-qa`);
 }catch(e){report.result='FAIL';report.failure=String(e.stack||e);console.error(e);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
})();
