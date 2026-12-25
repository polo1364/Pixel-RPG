'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const audioCode=fs.readFileSync(path.join(__dirname,'../js/audio-enhance.js'),'utf8');
const manifestCode=fs.readFileSync(path.join(__dirname,'../js/pixel-audio-manifest.js'),'utf8');
const greetingCode=fs.readFileSync(path.join(__dirname,'../js/pixel-npc-greetings.js'),'utf8');
let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
function equal(value,expected,label){assert.deepEqual(JSON.parse(JSON.stringify(value)),expected,label);checks++;}
function environment(options={}){
    let now=0,timerId=0,legacyCalls=0;
    const listeners={document:new Map(),window:new Map()},timers=new Map(),contexts=[],requests=[];
    const param=(value=0)=>({value,cancelScheduledValues(){},setValueAtTime(v){this.value=v;},
        linearRampToValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;}});
    function eventTarget(kind){return {addEventListener(type,fn){
        if(!listeners[kind].has(type))listeners[kind].set(type,[]);
        listeners[kind].get(type).push(fn);
    }};}
    class Context{
        constructor(){this.state=options.suspended?'suspended':'running';this.sampleRate=8000;this.destination={};this.nodes=[];this.gains=[];this.resumeCalls=0;contexts.push(this);}
        get currentTime(){return now/1000;}
        resume(){this.resumeCalls++;if(options.resumeReject)return Promise.reject(new Error('autoplay refused'));
            if(options.resumeDeferred)return new Promise(resolve=>{this.completeResume=()=>{this.state='running';resolve();};});
            this.state='running';return Promise.resolve();}
        node(kind){const node={kind,ended:false,frequency:param(),detune:param(),Q:param(),gain:param(),playbackRate:param(1),
            connect(){},disconnect(){this.disconnected=true;},
            start(at){if(options.startReject)throw Error('output unavailable');this.started=at;},
            stop(at){if(at===undefined)this.finish();else this.stopAt=at;},
            finish(){if(this.ended)return;this.ended=true;if(this.onended)this.onended();}};
            this.nodes.push(node);return node;}
        createDynamicsCompressor(){return {connect(){},threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()};}
        createGain(){const n=this.node('gain');this.gains.push(n);return n;}
        createOscillator(){return this.node('oscillator');}
        createBiquadFilter(){return this.node('filter');}
        createBufferSource(){return this.node('buffer');}
        createBuffer(channels,length){return {getChannelData:()=>new Float32Array(length)};}
        decodeAudioData(bytes){if(options.decodeReject?.includes(bytes.src))return Promise.reject(Error('invalid audio'));
            if(options.decodeDeferred)return new Promise(resolve=>{this.completeDecode=()=>resolve({src:bytes.src,duration:1});});
            return Promise.resolve({src:bytes.src,duration:1});}
    }
    const document={...eventTarget('document'),hidden:false};
    const window={...eventTarget('window'),playSound(){legacyCalls++;},AudioContext:options.noAudio?undefined:Context,
        fetch(src){requests.push(src);if(options.fetchReject?.includes(src))return Promise.reject(Error('offline'));
            return Promise.resolve({ok:!options.httpReject?.includes(src),arrayBuffer:()=>Promise.resolve({src})});}};
    const sandbox={window,document,console,Date:{now:()=>now},setTimeout(fn,delay){const id=++timerId;timers.set(id,{at:now+delay,fn});return id;},clearTimeout(id){timers.delete(id);}};
    vm.runInNewContext(manifestCode,sandbox,{filename:'pixel-audio-manifest.js'});
    const manifestKeys=Object.keys(window.PixelAudioManifest.sounds);
    for(const entry of Object.values(window.PixelAudioManifest.sounds))entry.sources=[];
    for(const[type,sources]of Object.entries(options.sources||{}))window.PixelAudioManifest.sounds[type]={sources};
    if(options.identities){window.PixelNPCIdentityRoster=JSON.parse(fs.readFileSync(path.join(__dirname,'../art-source/npc-overhaul/people.json'),'utf8'));vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/pixel-npc-identities.js'),'utf8'),sandbox,{filename:'pixel-npc-identities.js'});}
    if(options.greetings){
        vm.runInNewContext(greetingCode,sandbox,{filename:'pixel-npc-greetings.js'});
        // Put the legacy profile fixture in one explicit scene; production only preloads local residents.
        const arts={'child-male':'azhao','child-female':'axing','young-male':'yeqi','young-female':'herbalist','adult-male':'smith','adult-female':'innkeeper','elder-male':'elder','curios-merchant':'curios-merchant'};
        const residents=Object.keys(window.PixelNPCGreetings.profiles).map(profile=>arts[profile]?
            {id:'fixture-'+profile,art:'assets/pixel-npcs/'+arts[profile]+'.png'}:{id:'fixture-'+profile,species:profile});
        window.PixelWorld={getSnapshot:()=>({active:true,mapId:'fixture'})};
        window.PixelLife={npcs:()=>residents};
    }
    vm.runInNewContext(audioCode,sandbox,{filename:'audio-enhance.js'});
    return {window,document,contexts,requests,timers,manifestKeys,get legacyCalls(){return legacyCalls;},
        audio:window.PixelAudio,snapshot:()=>window.PixelAudio.getSnapshot(),play:(type,npc)=>window.playSound(type,npc),
        emit(kind,type,event={}){for(const fn of listeners[kind].get(type)||[])fn({type,...event});},
        gesture(){this.emit('document','pointerdown',{isTrusted:true});},
        advance(ms){now+=ms;for(const[id,t]of [...timers])if(t.at<=now){timers.delete(id);t.fn();}
            for(const ctx of contexts)for(const node of ctx.nodes)if(node.stopAt!==undefined&&node.stopAt<=now/1000)node.finish();},
        async ready(){for(let i=0;i<12;i++)await Promise.resolve();await window.PixelAudio.preload();},
        hide(){document.hidden=true;this.emit('document','visibilitychange');},
        show(){document.hidden=false;this.emit('document','visibilitychange');}};
}

async function main(){
    const empty=environment();
    check(empty.manifestKeys.length===24,'manifest defines the approved 24 effects');
    check(empty.window.__premiumBattleAudio.play===empty.window.playSound&&empty.audio.play===empty.window.playSound,'both public APIs keep the same routing function');
    equal(empty.snapshot().volumes,{masterVolume:1,sfxVolume:.72},'default SFX gain preserves original .72');
    empty.play('attack');empty.emit('document','pointerdown',{isTrusted:false});empty.play('attack');
    check(empty.contexts.length===0&&empty.requests.length===0,'no AudioContext or fetching before a trusted gesture');
    empty.gesture();await empty.ready();
    check(empty.requests.length===0,'empty manifest never requests nonexistent sound files');
    check(empty.play('attack')&&empty.snapshot().lastSource.mode==='synth','missing sample uses original synthesis after gesture');
    check(!empty.play('attack'),'rapid repeated attacks are throttled');
    empty.advance(45);check(empty.play('attack'),'attack may play again at the existing 45ms boundary');
    empty.advance(100);check(empty.play('not-a-known-effect')&&empty.snapshot().lastSource.type==='hit','unknown type preserves hit fallback');
    empty.advance(100);check(empty.play('constructor')&&empty.snapshot().lastSource.type==='hit','prototype names do not bypass valid sound types');
    for(const type of empty.manifestKeys){empty.advance(100);check(empty.play(type),'synthesis fallback supports '+type);}
    empty.advance(2000);check(empty.snapshot().activeNodes===0,'completed synthesis releases sources, filters and gains');
    const immutable=empty.snapshot();
    check(Object.isFrozen(immutable)&&Object.isFrozen(immutable.counters)&&Object.isFrozen(immutable.volumes),'diagnostics contain frozen copies');
    equal(empty.snapshot().playedTypes.attack,3,'successful playback diagnostics count actual events');
    empty.audio.setVolumes({masterVolume:.5,sfxVolume:.4});
    check(Math.abs(empty.snapshot().gain-.2)<1e-9,'both sliders multiply the shared sample and synthesis gain');
    empty.audio.setVolumes({masterVolume:-1,sfxVolume:2});
    equal(empty.snapshot().volumes,{masterVolume:0,sfxVolume:1},'finite out-of-range volumes clamp');
    check(empty.snapshot().activeNodes===0&&!empty.play('victory'),'mute stops existing nodes and drops new playback');
    empty.audio.setVolumes({masterVolume:NaN,sfxVolume:'0.5'});
    equal(empty.snapshot().volumes,{masterVolume:0,sfxVolume:1},'non-finite and nonnumeric values leave settings intact');
    empty.audio.setVolumes({masterVolume:1,sfxVolume:.72});

    const sources={attack:['attack-a.wav','attack-b.wav'],hit:['hit.wav'],crit:['crit.wav'],guard:['guard.wav'],reward:['reward.wav']};
    const samples=environment({sources});samples.gesture();await samples.ready();
    equal([...samples.snapshot().loaded].sort(),['attack-a.wav','attack-b.wav','crit.wav','guard.wav','hit.wav','reward.wav'],'configured files decode once');
    check(samples.snapshot().pending.length===0&&samples.snapshot().failed.length===0,'successful loading leaves no pending or failed records');
    samples.play('attack');check(samples.snapshot().lastSource.source==='attack-a.wav','first attack variation');
    samples.advance(45);samples.play('attack');check(samples.snapshot().lastSource.source==='attack-b.wav','second attack variation');
    samples.advance(45);samples.play('attack');check(samples.snapshot().lastSource.source==='attack-a.wav','variations rotate without consecutive repeats');
    samples.play('combo');check(samples.snapshot().lastSource.source==='crit.wav','legacy combo maps to critical sample');
    samples.play('shield');check(samples.snapshot().lastSource.source==='guard.wav','legacy shield maps to guard sample');
    const counterStart=samples.snapshot().counters.sample;samples.play('counter');
    check(samples.snapshot().lastSource.source==='guard.wav','counter begins with guard');
    samples.advance(69);check(samples.snapshot().counters.sample===counterStart+1,'counter attack waits 70ms');
    samples.advance(1);check(samples.snapshot().counters.sample===counterStart+2&&samples.snapshot().lastSource.type==='attack','counter follows with attack');
    for(let i=0;i<12;i++){samples.advance(50);samples.play('attack');check(samples.snapshot().active<=6,'six simultaneous sample cap '+i);}
    check(samples.contexts[0].nodes.some(n=>n.buffer?.src&&n.ended),'cap retires oldest sample voices');
    const fetchCount=samples.requests.length;samples.gesture();await samples.ready();
    check(samples.requests.length===fetchCount,'later gestures reuse the decoded cache');
    samples.hide();check(samples.snapshot().active===0&&samples.snapshot().activeNodes===0&&samples.snapshot().gain===0,'background stops and disconnects every voice');
    const hiddenCount=samples.snapshot().counters.sample;samples.advance(100);samples.play('attack');samples.show();samples.advance(100);
    check(samples.snapshot().counters.sample===hiddenCount,'hidden sounds never queue or replay on return');
    check(samples.play('attack'),'new foreground events can play again');
    samples.play('counter');samples.hide();samples.advance(100);samples.show();
    check(samples.timers.size===0,'background cancels counter continuation timers');
    samples.play('hit');samples.emit('window','blur');
    check(samples.snapshot().activeNodes===0&&!samples.play('attack'),'blur stops voices and suppresses further events');
    samples.emit('window','focus');samples.advance(100);check(samples.play('hit'),'focus permits future playback only');
    samples.emit('window','pagehide');check(samples.snapshot().activeNodes===0,'pagehide cleans up audio');

    const failures=environment({sources:{attack:['decode-bad.wav'],hit:['offline.wav'],guard:['missing.wav']},
        decodeReject:['decode-bad.wav'],fetchReject:['offline.wav'],httpReject:['missing.wav']});
    failures.gesture();await failures.ready();
    equal([...failures.snapshot().failed].sort(),['decode-bad.wav','missing.wav','offline.wav'],'decode, network and HTTP failures are captured');
    check(failures.snapshot().pending.length===0,'failed decode does not remain pending');
    check(failures.play('attack')&&failures.snapshot().lastSource.mode==='synth','decode failure falls back to synthesis');
    failures.play('hit');failures.gesture();await failures.ready();check(failures.requests.length===3,'failed sources do not retry on every event');
    const noAudio=environment({noAudio:true});noAudio.gesture();check(!noAudio.play('attack')&&noAudio.legacyCalls===0,'unsupported audio fails silently without bypassing the controlled gain');
    const brokenOutput=environment({sources:{attack:['attack.wav']},startReject:true});brokenOutput.gesture();await brokenOutput.ready();
    assert.doesNotThrow(()=>brokenOutput.play('attack'),'output failure cannot roll back a game transaction');checks++;
    for(let i=0;i<20;i++){brokenOutput.advance(50);brokenOutput.play(i%2?'hit':'attack');}
    check(brokenOutput.snapshot().activeNodes===0&&brokenOutput.snapshot().active===0,'repeated sample and synthesis start failures release every tracked node');
    samples.advance(100);samples.play('counter');samples.audio.stop();samples.advance(100);
    check(samples.snapshot().activeNodes===0&&samples.timers.size===0,'public preview stop clears all voices and delayed counter parts');
    check(samples.play('attack'),'preview stop does not disable future playback');
    const rejected=environment({suspended:true,resumeReject:true});rejected.gesture();await rejected.ready();
    check(rejected.snapshot().contextState==='suspended'&&!rejected.play('reward'),'resume rejection is caught and does not enqueue a sound');
    rejected.gesture();await rejected.ready();check(rejected.contexts[0].resumeCalls===2,'a later user gesture can retry blocked audio');
    const delayedResume=environment({suspended:true,resumeDeferred:true});delayedResume.gesture();delayedResume.play('victory');
    delayedResume.contexts[0].completeResume();await delayedResume.ready();
    check(delayedResume.snapshot().counters.synth===0,'successful late unlock does not replay the blocked event');
    check(delayedResume.play('victory'),'future sound plays after resume');
    const delayedDecode=environment({sources:{attack:['slow.wav']},decodeDeferred:true});delayedDecode.gesture();
    for(let i=0;i<12;i++)await Promise.resolve();
    check(delayedDecode.snapshot().pending.length===1,'in-progress decode is reported');
    delayedDecode.play('attack');const prior=delayedDecode.snapshot().counters.synth;
    delayedDecode.contexts[0].completeDecode();await delayedDecode.ready();
    check(prior===1&&delayedDecode.snapshot().counters.sample===0,'late sample decode does not duplicate the fallback event');
    delayedDecode.advance(50);delayedDecode.play('attack');check(delayedDecode.snapshot().lastSource.mode==='sample','next event upgrades from fallback to decoded sample');

    const greetings=environment({greetings:true,sources:{attack:['attack.wav']}});greetings.gesture();await greetings.ready();
    const greetingAPI=greetings.window.PixelNPCGreetings;
    equal(Object.keys(greetingAPI.profiles).length,20,'seven human, twelve animal and one exclusive merchant profile');
    equal(greetings.snapshot().loaded.length,49,'the explicit scene fixture loads its 48 greetings plus combat sample once');
    for(const[npc,profile]of [[{id:'elder',art:'assets/pixel-npcs/elder.png'},'elder-male'],
        [{id:'azhao',art:'assets/pixel-npcs/azhao.png'},'child-male'],[{id:'axing',art:'assets/pixel-npcs/axing.png'},'child-female'],
        [{id:'herbalist',art:'assets/pixel-npcs/herbalist.png'},'young-female'],[{id:'smith',art:'assets/pixel-npcs/smith.png'},'adult-male'],
        [{id:'retired-guide',art:'assets/pixel-npcs/guide.png'},'adult-female'],
        [{id:'town-curios',art:'assets/pixel-npcs/merchant.png'},'curios-merchant'],
        [{id:'ordinary-merchant',art:'assets/pixel-npcs/merchant.png'},'adult-male'],
        [{id:'ambient:village:girl',species:'girl'},'child-female']])equal(greetingAPI.profileFor(npc),profile,'existing appearance resolves '+npc.id);
    for(const[profile,entry]of Object.entries(greetingAPI.profiles)){
        const npc=entry.sources.length===2?{id:'fixture-'+profile,species:profile}:
            {id:'fixture-'+profile,art:'assets/pixel-npcs/'+({'child-male':'azhao','child-female':'axing','young-male':'yeqi','young-female':'herbalist','adult-male':'smith','adult-female':'innkeeper','elder-male':'elder','curios-merchant':'curios-merchant'}[profile])+'.png'};
        equal(greetingAPI.profileFor(npc),profile,'correct voice mapping '+profile);
        let previous;
        for(let i=0;i<8;i++){
            greetings.advance(100);check(greetings.play('npc_open',npc),'greeting event plays '+profile+' '+i);
            const source=greetings.snapshot().lastSource.source;
            check(entry.sources.includes(source)&&source!==previous,'same NPC never repeats consecutive greeting '+profile+' '+i);previous=source;
            equal(greetings.snapshot().active,1,'new greeting retires previous voice '+profile+' '+i);
        }
    }
    greetings.advance(100);greetings.play('attack');greetings.audio.stopGreeting();
    check(greetings.snapshot().active===1&&greetings.contexts[0].nodes.filter(n=>n.buffer?.src==='attack.wav'&&!n.ended).length===1,'closing dialogue stops greeting without cutting combat');
    greetings.advance(100);greetings.play('npc_open',{id:'muted-elder',art:'assets/pixel-npcs/elder.png'});greetings.hide();
    check(greetings.snapshot().active===0,'background immediately ends NPC voice');greetings.show();
    greetings.audio.setVolumes({sfxVolume:0});check(!greetings.play('npc_open',{id:'muted-elder'}),'muted NPC dialogue creates no speech');
    const brokenGreetings=environment({greetings:true,fetchReject:greetingAPI.profiles['elder-male'].sources});brokenGreetings.gesture();await brokenGreetings.ready();
    check(brokenGreetings.play('npc_open',{id:'elder',art:'assets/pixel-npcs/elder.png'})&&brokenGreetings.snapshot().lastSource.mode==='synth','unavailable age profile uses quiet synthesized cue instead of a wrong character voice');

    const cache=environment({sources:{attack:['fixed-attack.wav']}});
    let current='resident-0';
    const profiles=Object.fromEntries(Array.from({length:200},(_,i)=>['resident-'+i,{sources:['voice-'+i+'.wav']} ]));
    profiles.pending={mediaStatus:'pending',sources:['not-generated.wav'],fallbackSources:['safe-fallback.wav']};
    cache.window.PixelNPCGreetings={profiles,profileFor:npc=>npc?npc.id:'pending'};
    cache.window.PixelWorld={getSnapshot:()=>({active:true,mapId:current})};
    cache.window.PixelLife={npcs:()=>[{id:current}]};
    cache.gesture();await cache.ready();
    for(let i=1;i<200;i++){
        current='resident-'+i;await cache.audio.preload();
        const snapshot=cache.snapshot();
        check(snapshot.loaded.length+snapshot.pending.length+snapshot.failed.length<=160,'scene cache remains bounded '+i);
        check(snapshot.loaded.includes('fixed-attack.wav')&&snapshot.loaded.includes('voice-'+i+'.wav'),'fixed effects and current resident survive eviction '+i);
    }
    check(!cache.requests.includes('not-generated.wav')&&!cache.requests.includes('safe-fallback.wav'),'pending new identity never borrows a different human voice');
    check(!cache.snapshot().loaded.includes('voice-0.wav'),'old scene buffers are evicted');
    check(cache.snapshot().counters.sample===0&&cache.snapshot().counters.synth===0,'preload and eviction never play sounds');
    cache.advance(100);check(cache.play('npc_open',{id:'pending'})&&cache.snapshot().lastSource.mode==='synth','pending voice uses only the nonverbal original NPC cue');
    const previousRequests=cache.requests.length;current='resident-0';await cache.audio.preload();
    check(cache.requests.length===previousRequests+1&&cache.snapshot().loaded.includes('voice-0.wav'),'returning to an evicted resident reloads exactly once');
    cache.advance(100);check(cache.play('npc_open',{id:current})&&cache.snapshot().lastSource.source==='voice-0.wav','returning resident plays its correct reloaded voice');

    // 常駐音效本身就超過上限時，場景語音仍須留得住，舊場景仍須清掉。
    const crowded=environment({sources:{attack:Array.from({length:300},(_,i)=>'fixed-'+i+'.wav')}});let guest='guest-0';
    crowded.window.PixelNPCGreetings={profiles:{pending:{mediaStatus:'pending',sources:[]},...Object.fromEntries(Array.from({length:60},(_,i)=>['guest-'+i,{sources:['guest-'+i+'.wav']}]))},profileFor:npc=>npc?npc.id:'pending'};
    crowded.window.PixelWorld={getSnapshot:()=>({active:true,mapId:guest})};crowded.window.PixelLife={npcs:()=>[{id:guest}]};
    crowded.gesture();await crowded.ready();
    for(let i=1;i<60;i++){guest='guest-'+i;await crowded.audio.preload();}
    const full=crowded.snapshot().loaded;
    check(full.filter(s=>s.startsWith('fixed-')).length===300&&full.includes('guest-59.wav'),'scene voice survives a fixed set larger than the cap');
    check(full.length===340&&!full.includes('guest-0.wav'),'voices beyond the reserved room are still evicted');
    crowded.advance(100);check(crowded.play('npc_open',{id:guest})&&crowded.snapshot().lastSource.source==='guest-59.wav','current resident speaks with its own recording');

    const canonical=environment({greetings:true,identities:true});
    const merchant={id:'town-curios'},elder={id:'elder'};
    canonical.window.PixelLife.npcs=()=>[merchant,elder];canonical.gesture();await canonical.ready();
    const canonicalMerchant=canonical.window.PixelNPCIdentities.profile(merchant);
    check(canonicalMerchant.aliases.includes('town-curios')&&canonical.window.PixelNPCGreetings.profileFor(merchant)===canonicalMerchant.characterId,'actual production merchant selects its canonical identity');
    const legacyVoices=canonical.window.PixelNPCGreetings.profiles['curios-merchant'].sources;
    check(legacyVoices.length===3&&legacyVoices.every(v=>fs.existsSync(path.join(__dirname,'..',v))&&canonical.snapshot().loaded.includes(v)),'canonical merchant retains its three existing exclusive recorded voices');
    let lastMerchant;for(let i=0;i<8;i++){canonical.advance(100);canonical.play('npc_open',merchant);const src=canonical.snapshot().lastSource.source;check(legacyVoices.includes(src)&&src!==lastMerchant,'canonical merchant plays its own existing voice '+i);lastMerchant=src;}
    canonical.advance(100);check(canonical.play('npc_open',elder)&&canonical.snapshot().lastSource.mode==='synth','other canonical pending human uses nonverbal cue');
    check(!canonical.requests.some(src=>src.startsWith('assets/audio/npc/individual/')),'pending canonical identities never request nonexistent unique voice files');

    const transactions=environment();transactions.gesture();await transactions.ready();
    let gold=0;
    const failed=transactions.audio.capture(()=>{gold+=10;transactions.play('reward');transactions.play('levelup');return false;});
    check(gold===10&&failed.value===false&&transactions.snapshot().counters.synth===0,'capture executes gameplay synchronously and withholds success sounds');
    equal(failed.sounds,['reward','levelup'],'capture exposes its requested sound types');
    transactions.audio.discard(failed);check(!transactions.audio.release(failed,'reward')&&transactions.snapshot().counters.synth===0,'failed save discard cannot later play success');
    const success=transactions.audio.capture(()=>{transactions.play('reward');transactions.play('reward');transactions.play('levelup');return 'saved';});
    check(transactions.audio.release(success)&&transactions.snapshot().lastSource.type==='levelup','successful release deduplicates and selects the strongest growth event');
    check(!transactions.audio.release(success,'reward')&&transactions.snapshot().counters.synth===1,'release is idempotent');
    const chest=transactions.audio.capture(()=>{transactions.play('reward');transactions.play('equip');return true;});
    check(transactions.audio.release(chest,'chest_open')&&transactions.snapshot().lastSource.type==='chest_open','explicit primary replaces all incidental transaction sounds');
    const beforeFailure=transactions.snapshot().counters.synth;
    assert.throws(()=>transactions.audio.capture(()=>{transactions.play('victory');throw Error('save failed');}),/save failed/);checks++;
    check(transactions.snapshot().counters.synth===beforeFailure,'throwing gameplay operation emits no captured victory');
    check(transactions.play('victory'),'throw restores capture stack before next independent sound');
    let inner;
    const outer=transactions.audio.capture(()=>{inner=transactions.audio.capture(()=>transactions.play('equip'));transactions.audio.release(inner,'equip');transactions.play('reward');});
    const beforeOuter=transactions.snapshot().counters.synth;
    check(!transactions.audio.release(inner)&&transactions.snapshot().counters.synth===beforeOuter,'inner release stays silent while outer save is pending');
    equal(outer.sounds,['equip','reward'],'inner released sound joins its outer receipt');
    transactions.audio.discard(outer);check(transactions.snapshot().counters.synth===beforeOuter,'outer rollback suppresses the whole nested transaction');
    const nextOuter=transactions.audio.capture(()=>{const nextInner=transactions.audio.capture(()=>transactions.play('item'));transactions.audio.release(nextInner,'item');});
    transactions.advance(100);transactions.audio.release(nextOuter,'quest_complete');
    check(transactions.snapshot().lastSource.type==='quest_complete','successful outer primary plays once for nested transactions');
    let orphan;const discardedParent=transactions.audio.capture(()=>{orphan=transactions.audio.capture(()=>transactions.play('reward'));});
    transactions.audio.discard(discardedParent);check(!transactions.audio.release(orphan,'reward'),'discarded parent invalidates unreleased child');
    const beforeCombat=transactions.snapshot().counters.synth;
    const attack=transactions.audio.capture(()=>transactions.play('attack'));
    check(transactions.snapshot().counters.synth===beforeCombat+1&&attack.sounds.length===0,'immediate combat sounds are not captured as settlement');
    const silent=transactions.audio.capture(()=>transactions.play('reward'));transactions.audio.setVolumes({sfxVolume:0});
    transactions.audio.release(silent,'reward');transactions.audio.setVolumes({sfxVolume:.72});transactions.advance(100);
    check(transactions.snapshot().counters.synth===beforeCombat+1,'release while muted remains consumed and never replays later');
    console.log('PASS pixel audio core '+checks+' checks');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
