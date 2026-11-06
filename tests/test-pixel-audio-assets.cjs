'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/audio-assets-qa');
const origin='http://127.0.0.1:8322',preview=origin+'/tools/sfx-preview.html';
const types=['chest_open','reward','attack','hit','crit','skill','guard','dodge','heal','encounter','boss','victory','defeat',
    'levelup','breakthrough','quest_complete','equip','item','craft_success','craft_fail','ui_confirm','ui_cancel','ui_error','npc_open'];
const report={status:'running',checks:[],errors:[],httpErrors:[],requestFailures:[],modes:[],
    limitation:'Real Chromium HTTP/decode, trusted preview interactions and touch emulation. These checks do not certify audible quality, listening on speakers, or a physical phone.'};
let stage='preflight';
function check(value,label){assert.ok(value,label);report.checks.push(label);}
function equal(value,expected,label){assert.deepEqual(value,expected,label);report.checks.push(label);}
function saveReport(){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({...report,stage,completedAt:new Date().toISOString()},null,2));}
async function press(locator,mobile){if(mobile)await locator.tap();else await locator.click();}
async function sound(p,type,mobile){
    const count=await p.evaluate(()=>PixelAudio.getSnapshot().counters.sample);
    await press(p.locator(`[data-sound="${type}"] > button`),mobile);
    await p.waitForFunction(({count,type})=>{
        const s=PixelAudio.getSnapshot();return s.counters.sample===count+1&&s.lastSource?.type===type&&s.lastSource.mode==='sample';
    },{count,type},{timeout:10000});
    return p.evaluate(()=>PixelAudio.getSnapshot().lastSource.source);
}
async function layout(p,name,width){
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.body.scrollWidth<=innerWidth+1),name+' preview has no horizontal overflow');
    const boxes=await p.locator('.sound,.toolbar').evaluateAll(nodes=>nodes.map(node=>{
        const r=node.getBoundingClientRect();return {left:r.left,right:r.right,overflow:node.scrollWidth>node.clientWidth+1};
    }));
    check(boxes.length===25&&boxes.every(r=>r.left>=-1&&r.right<=width+1&&!r.overflow),name+' all 24 cards and controls fit viewport width');
    const targets=await p.locator('button,input[type=range],.downloads a').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(node=>{
        const r=node.getBoundingClientRect();return {width:r.width,height:r.height};
    }));
    check(targets.every(r=>r.width>=43.9&&r.height>=43.9),name+' visible play, stop, volume and download targets are at least 44px');
}
async function decodeAll(p,assets){
    return p.evaluate(async assets=>{
        const ctx=new AudioContext(),results=[];
        try{
            for(const asset of assets){
                const url=new URL(asset.file,document.baseURI);
                if(url.origin!==location.origin)throw Error('Unexpected nonlocal asset');
                const response=await fetch(url.href,{cache:'no-store'});
                if(!response.ok)throw Error('HTTP '+response.status+' '+asset.file);
                const bytes=await response.arrayBuffer(),size=bytes.byteLength;
                const header=new Uint8Array(bytes,0,Math.min(12,size));
                const wav=asset.kind==='wav';
                if(wav&&(String.fromCharCode(...header.slice(0,4))!=='RIFF'||String.fromCharCode(...header.slice(8,12))!=='WAVE'))throw Error('Invalid WAV header '+asset.file);
                const buffer=await ctx.decodeAudioData(bytes);
                let peak=0,sum=0,frames=0;
                for(let c=0;c<buffer.numberOfChannels;c++){
                    const data=buffer.getChannelData(c);frames+=data.length;
                    for(let i=0;i<data.length;i++){peak=Math.max(peak,Math.abs(data[i]));sum+=data[i]*data[i];}
                }
                results.push({...asset,status:response.status,bytes:size,duration:buffer.duration,channels:buffer.numberOfChannels,
                    sampleRate:buffer.sampleRate,peak,rms:Math.sqrt(sum/Math.max(1,frames))});
            }
        }finally{await ctx.close();}
        return results;
    },assets);
}
async function main(){
    const processing=JSON.parse(fs.readFileSync(path.join(root,'art-source/audio/sfx/processing-report.json'),'utf8'));
    const greetings=JSON.parse(fs.readFileSync(path.join(root,'art-source/audio/npc-voices/processing-report.json'),'utf8'));
    equal(processing.completeTypes,24,'processing report confirms all 24 types complete before browser run');
    equal(processing.missingTakes,{},'processing report has no missing variations');
    equal(processing.files.length,26,'processing report contains 26 actual generated takes');
    const scope={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'js/pixel-audio-manifest.js'),'utf8'),scope);
    const manifest=JSON.parse(JSON.stringify(scope.window.PixelAudioManifest));
    equal(Object.keys(manifest.sounds).sort(),[...types].sort(),'manifest contains exactly the approved 24 types');
    const assets=[];
    for(const type of types){
        const entry=manifest.sounds[type],count=type==='npc_open'?3:['attack','hit'].includes(type)?2:1;
        equal(entry.sources.length,count,type+' has all expected MP3 takes');
        equal(entry.masters.length,count,type+' has all expected WAV masters');
        for(const[kind,files,prefix]of [['mp3',entry.sources,type==='npc_open'?'assets/audio/npc/':'assets/audio/sfx/'],['wav',entry.masters,type==='npc_open'?'art-source/audio/npc-voices/':'art-source/audio/sfx/']]){
            for(const file of files){
                check(file.startsWith(prefix)&&file.endsWith('.'+kind)&&fs.statSync(path.join(root,file)).size>128,'local '+kind+' asset exists: '+file);
                assets.push({type,kind,file});
            }
        }
    }
    equal(new Set(assets.map(a=>a.file)).size,56,'28 active MP3s and 28 WAV masters have distinct paths');
    fs.mkdirSync(out,{recursive:true});
    const browser=await chromium.launch();
    try{
        for(const [name,width,height,mobile]of [['desktop',1440,900,false],['mobile',390,844,true]]){
            stage=name+' load';
            const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
            await context.addInitScript(()=>{
                localStorage.setItem('pixel_rpg_game_save','audio-assets-isolated-save');
                localStorage.setItem('pixel_rpg_settings','audio-assets-isolated-settings');
                window.qaAudioRejections=[];
                window.addEventListener('unhandledrejection',event=>qaAudioRejections.push(String(event.reason)));
            });
            const p=await context.newPage(),mode={name,viewport:{width,height},touchEmulated:mobile,played:{},decoded:[]};
            report.modes.push(mode);
            p.on('pageerror',error=>report.errors.push({mode:name,message:error.message}));
            p.on('response',response=>{if(response.url().startsWith(origin+'/')&&response.status()>=400)report.httpErrors.push({mode:name,status:response.status(),url:response.url()});});
            p.on('requestfailed',request=>{if(request.url().startsWith(origin+'/'))report.requestFailures.push({mode:name,url:request.url(),error:request.failure()?.errorText});});
            await p.goto(preview,{waitUntil:'load'});
            equal(await p.locator('.sound').count(),24,name+' preview renders 24 sound cards');
            equal(await p.evaluate(()=>PixelAudio.getSnapshot().loaded.length),0,name+' no audio loads before a trusted gesture');
            check(!await p.evaluate(()=>PixelAudio.getSnapshot().unlocked),name+' playback is locked before interaction');
            await press(p.locator('#load-sounds'),mobile);
            await p.waitForFunction(()=>{
                const s=PixelAudio.getSnapshot();return s.loaded.length===new Set(Object.values(PixelAudioManifest.sounds).flatMap(entry=>entry.sources)).size&&s.pending.length===0&&s.failed.length===0&&document.querySelector('#ready-count').textContent==='24 / 24';
            },null,{timeout:30000});
            equal(await p.locator('.sound[data-state=ready]').count(),24,name+' all actual MP3 samples load and all cards become ready');
            equal(await p.locator('.downloads a').count(),56,name+' preview links all active MP3 files and WAV masters');
            equal(await p.evaluate(()=>PixelAudio.getSnapshot().counters.synth),0,name+' preload does not fall back or synthesize sound');
            await layout(p,name,width);
            await p.screenshot({path:path.join(out,name+'-preview.png'),fullPage:true,scale:'css'});
            stage=name+' actual play buttons';
            for(const type of types){
                const source=await sound(p,type,mobile);mode.played[type]=source;
                check(manifest.sounds[type].sources.includes(source),name+' real '+type+' button starts its decoded sample');
            }
            for(const type of ['attack','hit']){
                await p.waitForTimeout(100);
                const first=await sound(p,type,mobile);
                await p.waitForTimeout(100);
                const second=await sound(p,type,mobile);
                check(first!==second&&manifest.sounds[type].sources.includes(first)&&manifest.sounds[type].sources.includes(second),name+' '+type+' alternates two distinct generated files');
                mode[type+'Variations']=[first,second];
            }
            equal(await p.evaluate(()=>PixelAudio.getSnapshot().counters.synth),0,name+' all preview events used files without synthesis fallback');
            await press(p.locator('#stop-sounds'),mobile);
            check(await p.evaluate(()=>{const s=PixelAudio.getSnapshot();return s.active===0&&s.activeNodes===0;}),name+' stop button clears every audio source');
            stage=name+' mute';
            await p.locator('#master-volume').fill('0');
            await p.waitForFunction(()=>PixelAudio.getSnapshot().gain===0);
            const mutedCount=await p.evaluate(()=>PixelAudio.getSnapshot().counters.sample);
            await press(p.locator('[data-sound="reward"] > button'),mobile);
            check((await p.locator('#page-status').textContent()).includes('目前已靜音'),name+' muted preview tells the user it is silent');
            equal(await p.evaluate(()=>PixelAudio.getSnapshot().counters.sample),mutedCount,name+' muted play creates no new sample');
            await p.locator('#master-volume').fill('50');await p.locator('#sfx-volume').fill('40');
            await p.waitForFunction(()=>Math.abs(PixelAudio.getSnapshot().gain-.2)<1e-6);
            check(true,name+' preview volume applies master times SFX gain');
            await sound(p,'reward',mobile);await press(p.locator('#stop-sounds'),mobile);
            equal(await p.evaluate(()=>({save:localStorage.getItem('pixel_rpg_game_save'),settings:localStorage.getItem('pixel_rpg_settings')})),
                {save:'audio-assets-isolated-save',settings:'audio-assets-isolated-settings'},name+' preview leaves game saves and preferences untouched');
            stage=name+' HTTP decode all MP3 and WAV';
            mode.decoded=await decodeAll(p,assets);
            equal(mode.decoded.length,56,name+' all 56 active MP3/WAV URLs fetch and decode in Chromium');
            for(const item of mode.decoded){
                check(item.status===200&&item.bytes>128&&Number.isFinite(item.duration)&&item.duration>=.08&&item.duration<60&&item.channels>=1&&
                    Number.isFinite(item.peak)&&item.peak>.0001&&Number.isFinite(item.rms)&&item.rms>0,name+' valid nonempty decoded '+item.kind+': '+item.file);
                if(item.kind==='mp3'){
                    const expected=item.type==='npc_open'?greetings.files.find(file=>file.gameFile===item.file):processing.files.find(file=>file.file===item.file);
                    check(!!expected&&Math.abs(item.duration-(expected.durationSeconds??expected.duration))<.12,name+' decoded MP3 duration agrees with processing report: '+item.type);
                }
            }
            equal(await p.evaluate(()=>qaAudioRejections),[],name+' no unhandled audio promises');
            mode.player=await p.evaluate(()=>PixelAudio.getSnapshot());
            await context.close();console.log('PASS audio assets '+name+' 24 types / 56 decoded files');
        }
        equal(report.errors,[],'no browser script errors');
        equal(report.httpErrors,[],'no local HTTP errors or missing audio files');
        equal(report.requestFailures,[],'no failed local requests');
        report.status='passed';stage='complete';saveReport();
        console.log('PASS audio assets '+report.checks.length+' checks');
    }finally{await browser.close();}
}
main().catch(error=>{report.status='failed';report.failure=error.stack||String(error);saveReport();console.error(error);process.exitCode=1;});
