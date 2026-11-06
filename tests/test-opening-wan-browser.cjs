'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const revision=['v4/','v3/','v2/'].find(v=>fs.existsSync(path.resolve(__dirname,'../art-source/opening-wan-story/'+v+'production-plan.json'))),wanPlan=require('../art-source/opening-wan-story/'+revision+'production-plan.json'),expectedSrc=wanPlan.outputDirectory+'/cinematic.mp4?v=wan-story-v'+wanPlan.version;
const candidate=process.argv.includes('--candidate'),timeline=require(candidate?'../'+wanPlan.outputDirectory+'/timeline.json':'../assets/opening/timeline.json'),out=path.resolve(__dirname,'../tmp/opening-wan-qa'+(candidate?'-candidate':''));
assert.equal(timeline.src,expectedSrc,'Live timeline must select the accepted current Wan film');
const checks=[],errors=[];fs.mkdirSync(out,{recursive:true});
const check=(value,label)=>{assert.ok(value,label);checks.push(label);};
const saved=p=>p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));
const progress=p=>p.evaluate(()=>JSON.stringify({story:gameState.pixelStory,world:gameState.pixelWorld,name:gameState.player.name,skills:gameState.player.skills,gold:gameState.player.gold,exp:gameState.player.exp}));
async function loaded(p){await p.locator('#pixel-opening[open]').waitFor();await p.waitForFunction(()=>document.querySelector('#po-film-video').readyState>=2);}
async function musicReady(p){
 await p.waitForFunction(()=>{const s=PixelMusic.getSnapshot(),a=document.querySelector('#pixel-bgm');return s.track==='opening'&&!s.paused&&!s.pending&&a?.readyState>=3&&a.duration>10;},null,{timeout:15000});
 check(await p.evaluate(()=>document.querySelector('#pixel-bgm').getAttribute('src')==='music/開場曲《仙途初啟》.mp3'),'opening uses the supplied MP3');
}
async function musicAdvances(p,label){
 await musicReady(p);const t=await p.evaluate(()=>PixelMusic.getSnapshot().currentTime);
 await p.waitForFunction(t=>PixelMusic.getSnapshot().currentTime>t+.12,t,{timeout:10000});check(true,label);
}
// The project's basic HTTP server does not advertise seekable byte ranges.
// Reach each scene using real decoded playback, then pause; never synthesize time.
async function seek(p,time){await p.locator('#po-film-video').evaluate(v=>{v.playbackRate=16;return v.play();});await p.waitForFunction(time=>document.querySelector('#po-film-video').currentTime>=time,time);await p.locator('#po-film-video').evaluate(v=>{v.pause();v.playbackRate=1;});}
async function fits(p,width,height){for(const id of ['po-film-video','po-film-copy','po-film-pause','po-film-sound','po-film-skip']){const r=await p.locator('#'+id).boundingBox();check(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id+' fits '+width+'x'+height);}}
(async()=>{const browser=await chromium.launch();async function newContext(options){const c=await browser.newContext(options);if(candidate)await c.route('**/assets/opening/timeline.json?*',r=>r.fulfill({json:timeline}));return c;}try{
 const real=await newContext({viewport:{width:1440,height:900}}),p=await real.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.dismiss());
 await p.goto('http://127.0.0.1:8322');await loaded(p);const before=await saved(p),began=Date.now();
 check(await p.evaluate(()=>document.querySelector('#po-film-video').muted&&PixelMusic.getSnapshot().paused&&!PixelMusic.getSnapshot().unlocked),'initial autoplay awaits a gesture before music');
 check((await p.locator('#po-film-video').getAttribute('src'))===expectedSrc,'Accepted Wan film selected by runtime');
 check(await p.locator('#po-film-video').evaluate(v=>v.videoWidth===1280&&v.videoHeight===720),'real decoder reports Wan 720p');
 // Real media time, normal playback speed, no fake clock or seek in this pass.
 if(!process.argv.includes('--controls-only'))for(const s of timeline.shots){const c=s.captions.at(-1),time=c.start+.8;await p.waitForFunction(time=>document.querySelector('#po-film-video').currentTime>=time,time,{timeout:20000});
  check(await p.locator('#pixel-opening').getAttribute('data-shot')===s.id,'real playback '+s.id);
  await p.screenshot({path:path.join(out,'real-'+s.id+'.png')});console.log('Observed real playback '+s.id+' '+Math.round((Date.now()-began)/1000)+'s');
 }
 if(!process.argv.includes('--controls-only')){await p.waitForFunction(()=>!PixelOpening.active,null,{timeout:15000});check(Date.now()-began>115000,'full normal-speed 120-second playback');check(await saved(p)===before,'full playback never writes character save');}
 else await p.click('#po-film-skip');
 check(await p.evaluate(()=>document.activeElement.id==='new-game-btn'),'end restores menu focus');check(await p.locator('#po-film-video').getAttribute('src')===null,'end releases media');
 await p.click('#replay-opening-btn');await loaded(p);await musicAdvances(p,'replay with an existing gesture advances MP3 playback');
 check(await p.evaluate(()=>PixelOpening.musicPlaying&&document.querySelector('#po-film-video').muted),'film uses MP3 while embedded audio stays muted');
 await p.click('#po-film-pause');const t=await p.locator('#po-film-video').evaluate(v=>v.currentTime),mt=await p.evaluate(()=>PixelMusic.getSnapshot().currentTime);
 await p.waitForTimeout(700);check(Math.abs(await p.locator('#po-film-video').evaluate(v=>v.currentTime)-t)<.1,'pause freezes media time');
 check(await p.evaluate(mt=>!PixelOpening.musicPlaying&&PixelMusic.getSnapshot().paused&&Math.abs(PixelMusic.getSnapshot().currentTime-mt)<.1,mt),'film pause also freezes MP3 time');
 await p.click('#po-film-pause');await p.waitForFunction(()=>!document.querySelector('#po-film-video').paused);check(true,'resume plays');await musicAdvances(p,'resume advances opening MP3');
 await p.click('#po-film-sound');check(await p.evaluate(()=>!PixelOpening.musicPlaying&&PixelMusic.getSnapshot().paused&&!document.querySelector('#po-film-video').paused),'sound off pauses MP3 without pausing the film');
 await p.click('#po-film-sound');await musicAdvances(p,'sound on advances MP3 playback');
 check(await p.evaluate(()=>PixelOpening.musicPlaying&&document.querySelector('#po-film-video').muted),'sound opt-in uses MP3 instead of the quiet embedded track');
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});check(await p.locator('#po-film-video').evaluate(v=>v.paused),'background visibility pauses');
 check(await p.evaluate(()=>PixelMusic.getSnapshot().paused),'background visibility pauses opening MP3');
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await p.waitForFunction(()=>!document.querySelector('#po-film-video').paused);check(true,'foreground visibility resumes');await musicAdvances(p,'foreground visibility resumes MP3');
 await p.keyboard.press('a');await p.keyboard.press('s');await p.keyboard.press('e');check(!await p.evaluate(()=>PixelWorld.active),'underlying game shortcuts blocked');
 const beforeSkip=await p.evaluate(()=>PixelMusic.getSnapshot().currentTime);await p.keyboard.press('Escape');check(!await p.evaluate(()=>PixelOpening.active),'Escape skips');
 await musicAdvances(p,'skip continues opening MP3 on main menu');check(await p.evaluate(t=>PixelMusic.getSnapshot().currentTime>=t,beforeSkip),'skip preserves MP3 playback position');
 for(const s of timeline.shots){await p.click('#replay-opening-btn');await loaded(p);await seek(p,s.start+.8);await p.click('#po-film-skip');check(!await p.evaluate(()=>PixelOpening.active),'skip at '+s.id);check(await p.locator('#po-film-video').getAttribute('src')===null,'skip releases '+s.id);console.log('PASS skip '+s.id);}
 await p.reload();await loaded(p);check(await p.evaluate(()=>PixelOpening.active),'reload autoplays again');await p.click('#po-film-skip');
 await p.click('#new-game-btn');await p.fill('#character-name','片頭驗證');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();const selected=await p.evaluate(()=>creationSkillOptions[0].slice());await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);check(JSON.stringify(await p.evaluate(()=>gameState.player.skills))===JSON.stringify(selected),'birth skills retained');
 const existing=await saved(p);check(!!existing,'created character saved');await p.reload();await loaded(p);const playbackSave=await saved(p),initial=await progress(p);await seek(p,65);await p.click('#po-film-skip');check(await saved(p)===playbackSave,'opening preserves existing nine-slot save');check(await progress(p)===initial,'opening preserves character and quest progress');await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);check(await p.evaluate(()=>gameState.player.name==='片頭驗證'),'load restores character after opening');await real.close();
 for(const [name,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390},small:{width:320,height:568}})){
  const c=await newContext({viewport,isMobile:name!=='desktop',hasTouch:name!=='desktop'}),q=await c.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto('http://127.0.0.1:8322');await loaded(q);await q.click('#po-film-pause');
  const line=timeline.shots.find(s=>s.id==='spirit').captions.at(-1);await seek(q,line.start+.8);await q.waitForFunction(text=>document.querySelector('#po-film-caption').textContent===text,line.text);check(await q.locator('#po-film-caption').isVisible(),'caption visible '+name);await fits(q,viewport.width,viewport.height);await q.screenshot({path:path.join(out,name+'.png')});
  await q.keyboard.press('Tab');check(['po-film-pause','po-film-sound','po-film-skip'].includes(await q.evaluate(()=>document.activeElement.id)),'Tab stays in modal '+name);await q.click('#po-film-skip');await c.close();
 }
 const rc=await newContext({reducedMotion:'reduce'}),rp=await rc.newPage();await rp.goto('http://127.0.0.1:8322');await loaded(rp);check((await rp.locator('#po-film-video').getAttribute('src')).includes('reduced.mp4'),'reduced motion chooses static-camera film');await rp.click('#po-film-skip');await rc.close();
 const fc=await newContext(),fp=await fc.newPage();await fp.route('**/'+wanPlan.outputDirectory+'/*.mp4*',r=>r.abort());await fp.goto('http://127.0.0.1:8322');await fp.locator('#pixel-opening[open]').waitFor();await fp.click('#po-film-skip');check(!await fp.evaluate(()=>PixelOpening.active),'failed media remains skippable');await fc.close();
 check(errors.length===0,'no browser script errors');fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({mode:candidate?'ISOLATED_CANDIDATE':'LIVE_ACTIVATED',src:expectedSrc,checks,errors},null,2));console.log('PASS opening browser '+checks.length+' checks ('+(candidate?'isolated candidate':'live activated')+')');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
