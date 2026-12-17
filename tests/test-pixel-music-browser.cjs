'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require('playwright');
const out = path.resolve(__dirname, '../tmp/music-qa');
fs.mkdirSync(out, {recursive:true});
const report = {checks:[], media:[], errors:[], httpErrors:[], limitation:'Isolated Chromium desktop and touch emulation; prepared high-level scene access for the 45-track matrix. Playback and loops are measured, not human listening or physical-phone certification.'};
let stage = 'startup';
function check(value, label) { assert.ok(value, label); report.checks.push(label); }
async function ready(p, key) {
    await p.waitForFunction(key => {
        const s = PixelMusic.getSnapshot(), a = document.querySelector('#pixel-bgm');
        return s.track === key && a && !a.paused && a.readyState >= 3 && a.duration > 10 && !s.pending;
    }, key, {timeout:20000});
}
async function jump(p, mapId) {
    await p.evaluate(id => {
        PixelJourney.close(); PixelWorld.leave();
        gameState.player.level=999; gameState.player.ap=gameState.player.maxAp=999;
        const original = window.musicQAContext || PixelWorldBridge.context;
        window.musicQAContext = original;
        PixelWorldBridge.context = () => ({...original(), cycleName:id.startsWith('time/')?id.split('/')[1]:original().cycleName});
        gameState.pixelWorld={version:1,mapId:id,position:{x:400,y:700},facing:'down'};
        PixelWorld.enter();
    }, mapId);
    assert.equal(await p.evaluate(()=>PixelWorld.getSnapshot().mapId),mapId);
}
async function loop(p, key) {
    await ready(p,key);
    const evidence = await p.evaluate(() => {
        const a=document.querySelector('#pixel-bgm');
        return {track:PixelMusic.getSnapshot().track, source:a.getAttribute('src'),duration:a.duration,loop:a.loop};
    });
    check(evidence.loop && evidence.duration > 10,key+' native MP3 loaded with looping enabled');
    await p.evaluate(() => {const a=document.querySelector('#pixel-bgm');a.currentTime=a.duration-.35;});
    await p.waitForFunction(()=>{const a=document.querySelector('#pixel-bgm');return a.currentTime<2&&!a.paused&&a.played.length>0;},null,{timeout:15000});
    check(true,key+' actually wraps from end to beginning while playing');
    check(await p.locator('#pixel-bgm').count()===1,key+' has only one music element');
    report.media.push(evidence);
}
async function bossLoop(p,id) {
    stage='boss '+id;
    await jump(p,id);await ready(p,id);
    await p.evaluate(()=>{document.querySelector('#pixel-bgm').currentTime=13;});
    await p.waitForFunction(()=>document.querySelector('#pixel-bgm').currentTime>=13);
    await p.evaluate(id=>{
        const original=generateEnemy;
        gameState.player.hp=gameState.player.maxHp;
        generateEnemy=r=>{
            for(let n=0;n<100;n++){
                const foe=original(r,true);
                if(foe.catalogId===RegionMonsterCatalog.getBoss(id).id)
                    return Object.assign(foe,{hp:1,maxHp:1,def:0,speed:40,affixes:[],affixEffects:{}});
            }
            throw Error('Boss fixture '+id);
        };
        try{if(!PixelBattle.encounter())throw Error('Encounter '+id);}
        finally{generateEnemy=original;}
    },id);
    await loop(p,'boss/'+id);
    await p.locator('[data-command=attack]').click({timeout:10000});
    await ready(p,id);
    const time=await p.evaluate(()=>PixelMusic.getSnapshot().currentTime);
    check(time>=12&&time<20,id+' resumes exploration after victory at '+time);
    await p.getByRole('button',{name:'返回原地',exact:true}).click({timeout:5000});
    await ready(p,id);
}
async function create(p) {
    await p.click('#new-game-btn'); await p.fill('#character-name','音樂隔離測試');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
    await p.click('#confirm-character-btn'); await p.getByText('方案一',{exact:true}).click();
    await p.click('#confirm-skill-btn'); await p.waitForFunction(()=>window.PixelWorld?.active);
}
(async()=>{
    const browser=await chromium.launch();
    try {
        for(const [mode,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]) {
            stage=mode+' startup';
            const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'});
            const p=await context.newPage();
            p.on('pageerror',e=>report.errors.push(e.message));
            p.on('response',r=>{if(r.url().includes('/music/')&&r.status()>=400)report.httpErrors.push(r.url()+':'+r.status());});
            await p.goto('http://127.0.0.1:8322',{waitUntil:'load'});
            await p.waitForFunction(()=>PixelOpening.active);
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&!PixelMusic.getSnapshot().unlocked),mode+' initial film does not autoplay music');
            await p.locator('#po-film-skip')[mode==='desktop'?'click':'tap']();
            await ready(p,'opening');
            check(true,mode+' trusted skip starts opening theme');
            if(mode==='desktop')await loop(p,'opening');
            // Opening replay uses the same supplied MP3 with the film's independent gain.
            const pos=await p.evaluate(()=>document.querySelector('#pixel-bgm').currentTime);
            await p.click('#replay-opening-btn');
            await ready(p,'opening');
            check(await p.evaluate(()=>PixelOpening.musicPlaying&&document.querySelector('#po-film-video').muted&&PixelMusic.getSnapshot().volume===.35),mode+' opening film uses the MP3 soundtrack at opening gain');
            await p.click('#po-film-skip');await ready(p,'opening');
            check(await p.evaluate(()=>PixelMusic.getSnapshot().currentTime)>=pos,mode+' skip resumes opening theme without restarting');
            await p.click('#home-settings-btn');await p.locator('[data-tab=sound]').click();
            const slider=p.locator('#pxs-musicVolume');await slider.scrollIntoViewIfNeeded();
            const box=await slider.boundingBox();
            check(box&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=height,mode+' BGM volume control fits viewport');
            check(await p.locator('#px-settings').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' sound dialog has no horizontal overflow');
            await slider.fill('27');
            check(await p.evaluate(()=>PixelMusic.getSnapshot().volume===.27&&PixelSettings.getSnapshot().sfxVolume===.72&&JSON.parse(localStorage.getItem('pixel_rpg_settings')).musicVolume===.27),mode+' independent music volume persists');
            await p.click('#pxs-musicVolume-mute');
            check(await p.evaluate(()=>PixelMusic.getSnapshot().paused&&PixelMusic.getSnapshot().volume===0),mode+' music mute pauses audio');
            await slider.fill('40');await ready(p,'opening');
            await p.screenshot({path:path.join(out,mode+'-music-settings.png')});
            await p.click('#pxs-close');await create(p);await ready(p,'village');
            check(true,mode+' real character creation switches menu music to village');
            if(mode!=='desktop') {
                await p.evaluate(()=>PixelSettings.update({sfxVolume:0}));
                await loop(p,'village');
                await jump(p,'azure_foothills');await ready(p,'azure_foothills');
                await p.screenshot({path:path.join(out,mode+'-world.png')});
            } else {
                const cases=await p.evaluate(()=>Object.keys(PixelMusic.tracks).filter(k=>k!=='opening'&&!k.startsWith('boss/')).map(key=>[key,key.startsWith('dungeon/')?key+'/easy':key.startsWith('element/')?key+'/1':key==='endless'?'endless/1':key]));
                if(!process.argv.includes('--flow-only'))for(const [key,id] of cases) {stage='media '+key;await jump(p,id);await loop(p,key);}
                if(!process.argv.includes('--flow-only')){
                    const regions=await p.evaluate(()=>RegionWorldSystem.regions.map(r=>r.id));
                    for(const id of regions)await bossLoop(p,id);
                }
                // Actual door crossing: music should remain continuous into the same village.
                stage='door traversal';
                await jump(p,'village');
                const door=await p.evaluate(()=>{
                    const c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),m=PixelWorldData.makeMap(c.get('village'),c);
                    const d=m.portals.find(x=>x.door&&c.get(x.target)?.parentId==='village');
                    PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'village',position:{x:(d.x+.5)*32,y:(d.y+2.5)*32},facing:'up'};PixelWorld.enter();return d.target;
                });
                await ready(p,'village');
                await p.evaluate(()=>{document.querySelector('#pixel-bgm').currentTime=20;});
                await p.waitForFunction(()=>{const a=document.querySelector('#pixel-bgm');return !a.seeking&&a.currentTime>10;});
                await p.keyboard.down('ArrowUp');await p.waitForFunction(id=>PixelWorld.getSnapshot().mapId===id,door,{timeout:4000});await p.keyboard.up('ArrowUp');
                const doorAudio=await p.evaluate(()=>PixelMusic.getSnapshot());
                check(doorAudio.track==='village'&&doorAudio.currentTime>10,'walking through actual door inherits village track without restarting: '+JSON.stringify(doorAudio));
                stage='real dungeon battle';
                await jump(p,'village');
                await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;challengeDungeon('exp','easy',{native:true});});
                await p.waitForFunction(()=>PixelBattle.active);await ready(p,'dungeon/exp');
                check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='village'),'direct dungeon challenge overrides underlying village music');
                await p.getByRole('button',{name:'退出挑戰',exact:true}).click();
                await p.getByRole('button',{name:'確認認輸',exact:true}).click();
                await p.waitForFunction(()=>PixelBattle.phase==='result');
                check(await p.evaluate(()=>PixelMusic.getSnapshot().track==='dungeon/exp'),'battle result keeps dungeon theme');
                await p.getByRole('button',{name:'返回副本頁',exact:true}).click();await ready(p,'village');
                check(true,'return from actual dungeon result restores village music');
                await p.evaluate(()=>PixelJourney.close());
                // Exercise native handlers; hidden-page state transitions are simulated in the core suite.
                await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
                check(await p.evaluate(()=>PixelMusic.getSnapshot().paused),'blur pauses music');
                await p.evaluate(()=>window.dispatchEvent(new Event('focus')));await ready(p,'village');
                const result=await p.evaluate(()=>PixelWorld.returnToMainMenu());check(result.ok,'return to menu saved isolated character');
                await ready(p,'opening');check(true,'return to menu restores opening theme');
            }
            await context.close();console.log(mode+' passed');
        }
        check(report.errors.length===0,'no browser script errors');
        check(report.httpErrors.length===0,'no missing or failing music HTTP requests');
        report.status='passed';
    } finally {
        fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({...report,stage},null,2));
        await browser.close();
    }
    console.log('PASS music browser '+report.checks.length+' checks; '+report.media.length+' real playback/loop observations');
})().catch(e=>{console.error(stage,e);process.exitCode=1;});

