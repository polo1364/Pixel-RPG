'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {sceneAudioSources}=require('./pixel-audio-test-helpers.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/npc-greetings-qa');
const report={checks:[],errors:[],httpErrors:[],modes:[],listening:'Not certified by browser playback or decoding; physical phone untested'};
function check(value,label){assert.ok(value,label);report.checks.push(label);}
function save(){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
async function position(p,npc){
    await p.evaluate(({id,mapId})=>{
        PixelLife.close();PixelWorld.leave();const n=PixelLife.npcs(mapId).find(n=>n.id===id),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId);
        const pos=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(n=>Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>20));
        if(!pos)throw Error('No adjacent accessible cell '+id);gameState.pixelWorld={version:1,mapId,position:pos,facing:'up',spawnId:'village'};PixelWorld.enter();
    },npc);await p.clock.runFor(100);
    assert.equal(await p.evaluate(()=>PixelWorld.getSnapshot().mapId),npc.mapId,'fixture enters intended accessible map');
}
async function main(){
    const processing=JSON.parse(fs.readFileSync(path.join(root,'art-source/audio/npc-voices/processing-report.json'),'utf8'));
    const greetingAPI=require('../js/pixel-npc-greetings.js');
    const audit=JSON.parse(fs.readFileSync(path.join(root,'art-source/audio/npc-voices/gender-audit.json'),'utf8'));
    const voices=new Map(audit.voices.map(v=>[v.voice,v.gender==='女性'?'female':v.gender==='男性'?'male':'neutral']));
    const expectedArtGender=new Map();
    for(const file of ['village-generation.json','world-generation.json'])for(const n of JSON.parse(fs.readFileSync(path.join(root,'art-source/npcs',file),'utf8')).records){
        const sex=n.prompt.match(/\b(female|male)\b/i)?.[1].toLowerCase();if(sex)expectedArtGender.set(n.file,sex);
    }
    const expectedSpeciesGender={boy:'male',girl:'female','little-child':'male','young-herbalist':'female'};
    check(processing.files.length===45,'45 produced greetings');
    for(const f of processing.files.filter(f=>f.kind==='speech')){
        const profile=greetingAPI.profiles[f.id];
        check(profile.gender===f.gender&&voices.get(f.voice)===profile.gender,'provider gender matches active '+f.id+' take '+f.take);
        check(profile.sources.includes(f.gameFile)&&profile.phrases[f.take-1]===f.phrase,'voice provenance binds to active file and phrase '+f.gameFile);
        if(f.id==='child-female')check(f.assetVersion===2&&f.voice!=='Dibsy - Sweet and Childish','all three girl phrases replace the retired neutral voice');
    }
    const hashes=new Set();for(const file of processing.files){const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file.gameFile))).digest('hex');check(hash===file.sha256&&!hashes.has(hash),'unique verified audio '+file.gameFile);hashes.add(hash);}
    const baseline=JSON.parse(fs.readFileSync(path.join(root,'art-source/audio/sfx/processing-report.json'),'utf8')).files;
    check(baseline.length===26&&baseline.every(file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file.file))).digest('hex')===file.sha256),'all 26 original SFX files preserved');
    fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch();
    try{for(const[name,width,height,mobile]of [['desktop',1440,900,false],['mobile',390,844,true]]){
        const c=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile}),p=await c.newPage(),mode={name,played:[],inventory:[]};report.modes.push(mode);
        p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.accept());p.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:8322/'))report.httpErrors.push(r.url()+' '+r.status());});
        await fresh(p);await p.evaluate(async()=>{gameState.player.level=500;await PixelAudio.preload();PixelAudio.stop();});
        const ready=await p.evaluate(()=>PixelAudio.getSnapshot()),expectedSources=await sceneAudioSources(p);
        check(expectedSources.every(src=>ready.loaded.includes(src))&&ready.loaded.filter(s=>s.includes('/npc/')).length<=43&&!ready.failed.length&&!ready.pending.length,name+' current-scene SFX and greetings decode within bounded cache');
        mode.inventory=await p.evaluate(()=>{const c=PixelWorldData.createCatalog(PixelWorldBridge.sources());return c.entries.map(e=>e.id).flatMap(mapId=>PixelLife.npcs(mapId).map(n=>({id:n.id,mapId,name:n.name,profile:PixelNPCGreetings.profileFor(n),takes:PixelNPCGreetings.profiles[PixelNPCGreetings.profileFor(n)].sources.length,art:n.art,species:n.species})));});
        mode.genderAudit=[];
        for(const n of mode.inventory.filter(n=>n.takes===3)){
            // Canonical "他" overrides the shared guide sprite only for 包路.
            const expected=n.id==='false-guide'?'male':expectedSpeciesGender[n.species]||expectedArtGender.get(n.art);
            if(expected){check(greetingAPI.profiles[n.profile].gender===expected,name+' canonical NPC gender '+n.id+' in '+n.mapId);mode.genderAudit.push({id:n.id,mapId:n.mapId,gender:expected,profile:n.profile});}
        }
        for(const id of ['ambient:village:girl','axing'])check(mode.inventory.some(n=>n.id===id&&greetingAPI.profiles[n.profile].gender==='female'),name+' explicit female regression covers '+id);
        const retired=greetingAPI.profiles[mode.inventory.find(n=>n.id==='retired-guide').profile];
        check(retired.gender==='neutral'&&retired.mediaStatus==='pending',name+' unspecified guide identity does not inherit shared sprite gender');
        check(mode.inventory.length>30&&mode.inventory.every(n=>n.takes===(n.species&&['cat','dog','hen','rabbit','deer','goat','crane','fox','stone-beast','wood-spirit','qilin','spirit-fox'].includes(n.species)?2:3)),name+' every actual NPC has three phrases or two animal variations');
        // Shared human profiles are historical assets, not current NPC identities.
        // Exercise every animal, the roaming merchant, and each canonical age/gender/status group.
        // The complete service batch is covered by test-pixel-designed-voices.cjs.
        const identities=require('../js/pixel-npc-identities.js'),groups=new Map();
        for(const npc of mode.inventory){
            const person=identities.profile(npc),key=person?(person.aliases.includes('town-curios')?'curios-merchant':[person.age,person.voiceGender,person.voiceStatus].join(':')):npc.profile;
            if(!groups.has(key))groups.set(key,npc);
        }
        check([...groups.values()].some(n=>greetingAPI.profiles[n.profile].mediaStatus==='ready')&&[...groups.values()].some(n=>greetingAPI.profiles[n.profile].mediaStatus==='pending'),name+' ready and pending canonical identities covered');
        for(const animal of processing.files.filter(f=>f.kind==='animal'))check(groups.has(animal.id),name+' actual animal covered '+animal.id);
        for(const npc of groups.values()){
            const profile=npc.profile,definition=greetingAPI.profiles[profile],merchant=identities.profile(npc)?.aliases.includes('town-curios');
            const sources=definition.mediaStatus==='pending'?(merchant?greetingAPI.profiles['curios-merchant'].sources:[]):definition.sources;
            await position(p,npc);await p.locator('#pw-canvas').focus();await p.keyboard.press('Shift');await p.evaluate(()=>PixelAudio.preload());
            let previous;const seen=new Set();
            for(let i=0;i<10;i++){
                const before=await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open||0);
                if(mobile)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
                await p.waitForFunction(n=>(PixelAudio.getSnapshot().playedTypes.npc_open||0)===n+1,before);
                const event=await p.evaluate(()=>PixelAudio.getSnapshot().lastSource);
                check(sources.length?event.mode==='sample'&&sources.includes(event.source)&&event.source!==previous:event.mode==='synth'&&event.source===null,name+' actual '+npc.name+' uses its own voice or pending nonverbal cue '+i);previous=event.source;seen.add(event.source);mode.played.push(event.source);
                if(i===0){
                    const next=p.locator('#pl-body .ps-actions button').filter({hasText:/^(繼續交談|輕聲招呼)$/});
                    if(await next.count()){if(mobile)await next.tap();else await next.click();check(await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open)===before+1,name+' next dialogue page never repeats greeting '+profile);}
                    check(await p.locator('#pl-service').evaluate(n=>n.scrollWidth<=n.clientWidth+1),name+' dialogue fits '+profile);
                }
                if(i===0&&identities.profile(npc)?.age==='elder')await p.screenshot({path:path.join(out,name+'-'+profile+'-dialogue.png')});
                if(mobile)await p.getByRole('button',{name:'返回行旅',exact:true}).tap();else await p.getByRole('button',{name:'返回行旅',exact:true}).click();
                check(await p.evaluate(()=>PixelAudio.getSnapshot().active===0),name+' close stops voice '+profile+' '+i);await p.clock.runFor(100);
            }
            check(sources.length?seen.size>=2:seen.size===1&&seen.has(null),name+' multiple own greetings or exclusively nonverbal cue for '+npc.name);
        }
        await p.evaluate(()=>PixelAudio.setVolumes({sfxVolume:0}));await position(p,mode.inventory.find(n=>greetingAPI.profiles[n.profile].mediaStatus==='ready'));
        const muted=await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open);if(mobile)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
        check(await p.evaluate(()=>PixelAudio.getSnapshot().playedTypes.npc_open)===muted,name+' muted dialogue stays silent');await p.evaluate(()=>PixelLife.close());
        // Direct user preview: all individual files and random buttons are reachable.
        await p.goto('http://127.0.0.1:8322/tools/npc-voice-preview.html');
        const previewProfiles=[...identities.people.filter(person=>person.voiceStatus==='ready').map(person=>person.characterId),...new Set(processing.files.filter(f=>f.kind==='animal').map(f=>f.id)),'curios-merchant'];
        check(await p.locator('audio').count()===previewProfiles.reduce((sum,id)=>sum+greetingAPI.profiles[id].sources.length,0)&&await p.locator('.profile').count()===previewProfiles.length,name+' preview lists ready individual voices, animal calls and merchant');
        check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1),name+' greeting preview has no horizontal overflow');
        for(const profile of previewProfiles){
            const button=p.locator('[data-profile="'+profile+'"] > button');if(mobile)await button.tap();else await button.click();
            await p.waitForFunction(profile=>[...document.querySelectorAll('[data-profile="'+profile+'"] audio')].some(a=>!a.paused&&a.readyState>=2),profile);
            check(true,name+' trusted preview plays '+profile);if(mobile)await p.locator('#stop').tap();else await p.locator('#stop').click();
        }
        const decoded=await p.evaluate(async files=>{const ctx=new AudioContext();try{const results=[];for(const file of files){for(const key of ['gameFile','master']){const response=await fetch(file[key]);if(!response.ok)throw Error('HTTP '+response.status+' '+file[key]);const b=await ctx.decodeAudioData(await response.arrayBuffer());results.push({file:file[key],duration:b.duration});}}return results;}finally{await ctx.close();}},processing.files);
        check(decoded.length===90&&decoded.every(a=>a.duration>0&&a.duration<10),name+' all 45 MP3s and 45 WAV masters fetch and decode');mode.decoded=decoded;
        await p.locator('#stop').click();await p.screenshot({path:path.join(out,name+'-preview.png'),fullPage:true});await c.close();console.log('PASS NPC greetings '+name+' '+mode.inventory.length+' NPC entries');
    }
    check(!report.errors.length&&!report.httpErrors.length,'no browser script or HTTP errors');report.status='passed';save();console.log('PASS NPC greetings '+report.checks.length+' checks');
    }finally{await browser.close();}
}
main().catch(e=>{report.status='failed';report.failure=e.stack;save();console.error(e);process.exitCode=1;});
