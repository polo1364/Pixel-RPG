'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const out=path.resolve(__dirname,'../tmp/opening-music-qa');fs.mkdirSync(out,{recursive:true});
const report={checks:[],errors:[],httpErrors:[],modes:[],limitation:'Real Chromium media playback with isolated contexts, desktop and mobile touch emulation. No physical phone or speaker/headphone listening claim.'};
let stage='startup';
function check(value,label){assert.ok(value,label);report.checks.push(label);}
async function open(context){
    const p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
    p.on('response',r=>{if(r.url().includes('/music/')&&r.status()>=400)report.httpErrors.push(r.url()+':'+r.status());});
    await p.goto('http://127.0.0.1:8322',{waitUntil:'load'});
    await p.waitForFunction(()=>PixelOpening.active&&document.querySelector('#po-film-video').readyState>=3);
    return p;
}
async function playing(p){
    await p.waitForFunction(()=>{
        const s=PixelMusic.getSnapshot(),a=document.querySelector('#pixel-bgm'),v=document.querySelector('#po-film-video');
        return s.track==='opening'&&!s.paused&&!s.pending&&a?.readyState>=3&&a.duration>120&&!v.paused&&v.muted;
    },null,{timeout:15000});
}
async function press(p,selector,touch){await p.locator(selector)[touch?'tap':'click']();}
async function advancing(p,label){
    const before=await p.evaluate(()=>PixelMusic.getSnapshot().currentTime);
    await p.waitForFunction(before=>PixelMusic.getSnapshot().currentTime>before+.2,before);
    check(true,label+' MP3 playback clock advances');
}
async function state(p){
    return p.evaluate(()=>{
        const a=document.querySelector('#pixel-bgm'),v=document.querySelector('#po-film-video');
        return {music:PixelMusic.getSnapshot(),video:{src:v.currentSrc,muted:v.muted,paused:v.paused,currentTime:v.currentTime},players:document.querySelectorAll('#pixel-bgm').length,enabled:document.querySelector('#po-film-sound').getAttribute('aria-pressed')};
    });
}
(async()=>{
    const browser=await chromium.launch();
    try {
        for(const [name,width,height,touch,reduced] of [
            ['desktop',1440,900,false,false],['portrait',390,844,true,false],
            ['landscape',844,390,true,false],['reduced',390,844,true,true]
        ]){
            stage=name+' initial stage gesture';
            const options={viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:reduced?'reduce':'no-preference'};
            const c=await browser.newContext(options),p=await open(c);
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&!PixelMusic.getSnapshot().unlocked),name+' no audible playback before trusted gesture');
            if(reduced)check(await p.locator('#po-film-video').evaluate(v=>v.currentSrc.includes('/reduced.mp4')),name+' reduced-animation video used');
            await press(p,'#po-film-stage',touch);await playing(p);
            check(await p.evaluate(()=>PixelOpening.musicPlaying),name+' first stage gesture enables opening music');
            let s=await state(p);
            check(s.music.source==='music/開場曲《仙途初啟》.mp3'&&s.video.muted&&s.players===1,name+' supplied opening MP3 is sole audible soundtrack');
            check(s.enabled==='true'&&s.music.volume===.35,name+' sound button and default opening gain reflect playback');
            await advancing(p,name+' initial');
            stage=name+' pause and resume';
            await press(p,'#po-film-pause',touch);
            await p.waitForFunction(()=>document.querySelector('#po-film-video').paused&&PixelMusic.getSnapshot().paused);
            const paused=await state(p);
            check(paused.video.paused&&paused.music.paused,name+' pause stops both video and music');
            await press(p,'#po-film-pause',touch);await playing(p);
            check((await state(p)).music.currentTime>=paused.music.currentTime,name+' resume preserves music position');
            await advancing(p,name+' resumed');
            stage=name+' explicit mute';
            await press(p,'#po-film-sound',touch);
            await p.waitForFunction(()=>PixelMusic.getSnapshot().paused&&!PixelOpening.musicPlaying);
            check(await p.locator('#po-film-sound').getAttribute('aria-pressed')==='false',name+' mute button reflects muted music');
            await press(p,'#po-film-stage',touch);
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&!PixelOpening.musicPlaying),name+' later stage taps respect explicit mute');
            await press(p,'#po-film-sound',touch);await playing(p);
            check(await p.locator('#po-film-video').evaluate(v=>v.muted),name+' unmute never adds the obsolete embedded soundtrack');
            stage=name+' independent volume';
            await p.evaluate(()=>PixelSettings.update({masterVolume:.5,openingVolume:.24,musicVolume:.6,sfxVolume:0}));
            check(Math.abs((await state(p)).music.volume-.12)<1e-9,name+' opening gain equals master times openingVolume');
            await p.evaluate(()=>PixelSettings.update({openingVolume:0}));
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&PixelMusic.getSnapshot().volume===0),name+' opening volume zero stops opening music');
            await p.evaluate(()=>PixelSettings.update({openingVolume:.2,musicVolume:0}));await playing(p);
            check(Math.abs((await state(p)).music.volume-.1)<1e-9,name+' scene music mute does not mute opening soundtrack');
            await p.screenshot({path:path.join(out,name+'-playing.png')});
            stage=name+' skip and replay';
            await press(p,'#po-film-skip',touch);await p.waitForFunction(()=>!PixelOpening.active);
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&PixelMusic.getSnapshot().volume===0),name+' skip restores muted menu music setting');
            await p.evaluate(()=>PixelSettings.update({musicVolume:.6}));
            await p.waitForFunction(()=>!PixelMusic.getSnapshot().paused&&!PixelMusic.getSnapshot().pending);
            check(Math.abs((await state(p)).music.volume-.3)<1e-9,name+' menu restores musicVolume instead of openingVolume');
            await press(p,'#replay-opening-btn',touch);await playing(p);
            check(Math.abs((await state(p)).music.volume-.1)<1e-9,name+' trusted replay starts opening music automatically');
            check(await p.locator('#pixel-bgm').count()===1,name+' replay retains one music element');
            report.modes.push({name,stageGesture:await state(p)});
            await c.close();

            stage=name+' first sound button gesture';
            const first=await browser.newContext(options),q=await open(first);
            await press(q,'#po-film-sound',touch);await playing(q);
            check(await q.locator('#po-film-sound').getAttribute('aria-pressed')==='true',name+' first sound-button press enables rather than toggling back off');
            await advancing(q,name+' first sound button');
            report.modes[report.modes.length-1].firstSoundButton=await state(q);
            await first.close();
        }
        stage='keyboard';
        const c=await browser.newContext(),p=await open(c);
        // Tab from the last focused button can focus browser chrome and intentionally pause audio on blur.
        await p.keyboard.press('a');
        await playing(p);
        check(await p.evaluate(()=>PixelOpening.musicPlaying),'opening key capture permits trusted keyboard audio unlock');
        await c.close();
        check(report.errors.length===0,'no JavaScript errors');check(report.httpErrors.length===0,'no failing music requests');
        report.status='passed';
    }finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({...report,stage},null,2));await browser.close();}
    console.log('PASS opening music '+report.checks.length+' checks');
})().catch(e=>{console.error(stage,e);process.exitCode=1;});

