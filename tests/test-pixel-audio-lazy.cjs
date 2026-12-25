'use strict';
// 戰鬥音效改為進場才載入：檢查清單完整、記憶體用量、漏載補播與離線退回。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{field}=require('./pixel-encounter-helpers.cjs');
const files=fs.readdirSync(path.join(__dirname,'../assets/audio/dungeon')).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4));
async function coverage(browser){
    const p=await browser.newPage();await fresh(p);
    const out=await p.evaluate(async()=>{
        await PixelBattleVfx.ready;
        const {effects}=await fetch('assets/battles/skill-preview/catalog.json').then(r=>r.json());
        const list=(prefix,part)=>[...new Set(effects.filter(e=>e.key.startsWith(prefix)).map(e=>e.key.split('/')[part]))];
        const names=[...new Set(PixelSaveSlots.names)],all=new Set(),sizes=[];
        const take=(label,...args)=>{const cues=PixelBattleVfx.battleSounds(...args);cues.forEach(c=>all.add(c.slice(8)));sizes.push([label,cues.length]);};
        const skills=list('shared/',1);
        for(const name of names)take(name,{class:name,skills},[],[]);
        for(const id of new Set([...list('pet/',1),...list('normal/pet/',2)]))take('pet '+id,{class:names[0]},[],[{kind:'pet',actor:{id}}]);
        for(const id of list('companion/',1))take('companion '+id,{class:names[0]},[],[{kind:'companion',actor:{id}}]);
        for(const id of new Set([...list('monster/',1),...list('normal/monster/',2)]))take('monster '+id,{class:names[0]},[{catalogId:id}],[]);
        return {all:[...all],classes:names.length,skills:skills.length,most:sizes.filter(s=>s[0].startsWith('monster')).sort((a,b)=>b[1]-a[1])[0]};
    });
    await p.close();
    const missing=files.filter(f=>!out.all.some(c=>f===c||f.startsWith(c+'-')));
    console.log('coverage',out.classes,'classes',out.skills,'skills; files',files.length,'missing',missing.length,JSON.stringify(missing.slice(0,60)),'most',out.most);
    assert.deepEqual(missing,[],'every authored cue belongs to some encounter list');
}
async function battle(browser){
    const p=await browser.newPage();
    await p.addInitScript(()=>{const real=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(...a){return real.apply(this,a).then(b=>{window.lastBytes=(window.lastBytes||0)+b.length*b.numberOfChannels*4;return b;});};});
    let block=false,slow=false;await p.route('**/assets/audio/dungeon/**',async r=>{if(block)return r.abort();if(slow)await new Promise(done=>setTimeout(done,2500));return r.continue();});
    await fresh(p);await field(p);
    const map=await p.evaluate(async()=>{await PixelAudio.preload();const s=PixelAudio.getSnapshot();return {n:s.loaded.length,mb:lastBytes/1048576,dungeon:s.loaded.filter(f=>f.includes('/dungeon/')).length};});
    assert.equal(map.dungeon,0,'no battle cue is decoded while walking');assert.ok(map.mb<120,'map memory '+map.mb);
    await p.evaluate(()=>{gameState.player.skills=['kai-shan-zhan','jing-lei-jue'];if(!PixelBattle.encounter())throw Error('No battle');});
    await p.waitForFunction(()=>{const s=PixelAudio.getSnapshot();return s.loaded.some(f=>f.includes('/dungeon/'))&&!s.pending.length;});
    const fight=await p.evaluate(()=>{const s=PixelAudio.getSnapshot();return {n:s.loaded.length,mb:lastBytes/1048576,dungeon:s.loaded.filter(f=>f.includes('/dungeon/')).map(f=>f.split('/').pop())};});
    console.log('map',map,'fight',fight.n,fight.mb.toFixed(1)+'MB',fight.dungeon.length,'cues');
    assert.ok(fight.dungeon.length<=80&&fight.mb<150,'encounter set stays small');
    // 頁面時鐘由測試控制；下載與解碼走真實時間。
    const snap=()=>p.evaluate(()=>PixelAudio.getSnapshot()),pause=()=>new Promise(done=>setTimeout(done,500));
    const play=(id,options)=>p.evaluate(([id,options])=>PixelAudio.play('dungeon_'+id,options),[id,options]);
    // 清單以外的音效：當下載入後仍播出原音，不用代用音。
    const before=await snap();
    for(const [id,options] of [['lastmeridian',{trim:1}],['fallenpinion',{trim:1,segment:[.2,.9]}],['knellsweep',{trim:1,counterAt:.5}],['shadefeint',{trim:1,counterAt:.5,release:true}]]){
        const src='assets/audio/dungeon/'+id+'.mp3';assert.ok(!before.loaded.includes(src));
        assert.equal(await play(id,options),true);await pause();
        const s=await snap();assert.equal(s.lastSource.source,src);assert.equal(s.counters.synth,before.counters.synth);assert.equal(s.counters.errors,before.counters.errors);
    }
    // 停止後，尚在載入的音效不得再響。
    await p.evaluate(()=>{PixelAudio.play('dungeon_ruinmorning',{trim:1});PixelAudio.stop();});await pause();
    assert.ok(!(await snap()).lastSource.source.includes('ruinmorning'),'stopped request stays silent');
    // 載入太久就不補播，避免聲音跟動畫對不上。
    slow=true;await play('torrentkoi',{trim:1});await p.clock.runFor(700);slow=false;await new Promise(done=>setTimeout(done,2500));
    assert.ok(!(await snap()).lastSource.source.includes('torrentkoi'),'late cue is skipped');
    // 下載失敗時改用代用音，不報錯。
    block=true;const synth=(await snap()).counters.synth;await play('cycloneeye',{trim:1});await pause();
    assert.ok((await snap()).failed.some(f=>f.includes('cycloneeye')));assert.equal((await snap()).counters.synth,synth+1,'failed cue uses the synthesized sound');
    await p.close();
}
(async()=>{const browser=await chromium.launch();try{const done=await Promise.allSettled([coverage(browser),battle(browser)]);for(const d of done)if(d.status==='rejected')throw d.reason;console.log('PASS lazy battle audio');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
