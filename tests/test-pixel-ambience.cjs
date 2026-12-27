'use strict';
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {fresh} = require('./test-pixel-story.cjs');
const ids = ["azure_foothills","blackstone_cavern","scarlet_forest","nether_abyss","celestial_expanse","tribulation_ruins","stellar_road","grand_void_court","nine_heavens_domain","chaos_sea"];

async function jump(p, id) {
    await p.evaluate(mapId => {
        PixelJourney.close(); PixelWorld.leave();
        gameState.player.level=999;
        gameState.player.ap=gameState.player.maxAp=999;
        gameState.pixelWorld={version:1,mapId,position:{x:400,y:700},facing:'down'};
        PixelWorld.enter();
    }, id);
}

async function ready(p, id, gain=.45) {
    await p.waitForFunction(([id,gain])=>{
        const s=PixelAudio.getSnapshot().ambience;
        return s.region===id && s.playing && Math.abs(s.gain-gain)<.015;
    },[id,gain],{timeout:20000});
}

(async()=>{
    const browser=await chromium.launch();
    try {
        for (const mobile of [false,true]) {
            const p=await browser.newPage({timezoneId:"Asia/Taipei",isMobile:mobile,hasTouch:mobile,
                viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
            const errors=[];
            p.on('pageerror',e=>errors.push(e.message));
            await p.addInitScript(()=>{
                const start=AudioBufferSourceNode.prototype.start;
                window.loops=[];
                AudioBufferSourceNode.prototype.start=function(...args){
                    if(this.loop) loops.push(this.buffer.duration);
                    return start.apply(this,args);
                };
            });
            await fresh(p); await p.clock.resume();
            await p.evaluate(()=>{
                const clock=PixelAudio.weatherClock;
                window.painted=new Set();
                PixelAudio.weatherClock=id=>{
                    const state=clock(id);
                    if(state) painted.add([PixelBattle.active?'battle':'map',id,state.scene.period,state.scene.weather].join('/'));
                    return state;
                };
            });
            // Exercise real timer transitions without waiting for local sunrise.
            for (const [hour, period] of [[5,'dawn'],[9,'day'],[17,'dusk'],[20,'night']]) {
                await jump(p,'village');
                await p.clock.setFixedTime(new Date(2026,11,16,hour-1,59,58));
                await jump(p,ids[0]);
                await ready(p,ids[0]);
                await p.clock.setFixedTime(new Date(2026,11,16,hour));
                await p.waitForFunction(t=>PixelAudio.getSnapshot().ambience.period===t,period,{timeout:20000});
            }
            await p.clock.setFixedTime(new Date(2026,11,16,6,40));
            await jump(p,'village');
            await p.evaluate(()=>{loops.length=0;});
            let expected=0;
            for(const id of ids){
                await jump(p,id);
                await ready(p,id);
                const paths=await p.evaluate(id=>{
                    const scene=PixelWeather.scene(id,new Date());
                    return PixelWeather.layers(id,scene.period,scene.weather).map(s=>s.path);
                },id);
                await p.waitForFunction(paths=>{
                    const s=PixelAudio.getSnapshot().ambience;
                    return paths.length===s.layers.length && paths.every(path=>s.layers.includes(path));
                },paths,{timeout:20000});
                await p.waitForFunction(id=>{
                    const {period,weather}=PixelAudio.getSnapshot().ambience;
                    return painted.has(['map',id,period,weather].join('/'));
                },id,{timeout:20000});
                expected+=paths.length;
            }
            const lengths=await p.evaluate(()=>loops);
            assert.equal(lengths.length,expected);
            assert.ok(lengths.every(t=>Math.abs(t-29.75)<.1));
            // Spells are irregular now: look up a morning thunderstorm that is not about to end.
            const storm=await p.evaluate(id=>{const from=+new Date(2026,11,16),spell=PixelWeather.spells(id,from,from+60*864e5).find(s=>s.weather==='storm'&&new Date(s.start).getHours()>=5&&new Date(s.end).getHours()<9&&new Date(s.end).getHours()>=5);return spell.start+60000;},ids[0]);
            await p.clock.setFixedTime(new Date(storm));
            await jump(p,ids[1]); await jump(p,ids[0]); await ready(p,ids[0]);
            // 每一層都開始播放後才計數，否則較慢的一層會被誤算成戰鬥後重播。
            await p.waitForFunction(id=>{
                const s=PixelAudio.getSnapshot().ambience,all=PixelWeather.layers(id,s.period,s.weather).map(v=>v.path);
                return all.includes('weather-v3/storm')&&all.every(path=>s.layers.includes(path));
            },ids[0],{timeout:20000});
            const starts=await p.evaluate(()=>{
                PixelMusic.setVolumes({musicVolume:0});
                PixelMusic.refresh();
                return loops.length;
            });
            await p.evaluate(id=>{
                const original=generateEnemy;
                gameState.player.hp=gameState.player.maxHp;
                generateEnemy=r=>{
                    for(let n=0;n<100;n++){
                        const foe=original(r,true);
                        if(foe.catalogId===RegionMonsterCatalog.getBoss(id).id)
                            return Object.assign(foe,{hp:1,maxHp:1,def:0,speed:40,affixes:[],affixEffects:{}});
                    }
                    throw Error('Boss fixture');
                };
                try { if(!PixelBattle.encounter()) throw Error('Encounter'); }
                finally { generateEnemy=original; }
            },ids[0]);
            await ready(p,ids[0],.15);
            await p.waitForFunction(()=>painted.has('battle/azure_foothills/dawn/storm'),null,{timeout:20000});
            assert.ok(await p.evaluate(()=>PixelAudio.weatherClock('azure_foothills').seconds>0));
            await p.locator('[data-command=attack]').click({timeout:20000});
            await p.getByRole('button',{name:'返回原地',exact:true}).click({timeout:20000});
            await ready(p,ids[0]);
            assert.equal(await p.evaluate(()=>loops.length),starts);
            for(const key of ['masterVolume','sfxVolume','blur']){
                assert.equal(await p.evaluate(k=>{
                    if(k==='blur') dispatchEvent(new Event(k));
                    else PixelAudio.setVolumes({[k]:0});
                    return PixelAudio.getSnapshot().ambience.playing;
                },key),false);
                await p.evaluate(k=>k==='blur'?dispatchEvent(new Event('focus')):PixelAudio.setVolumes({[k]:1}),key);
                await ready(p,ids[0]);
            }
            await jump(p,'village');
            assert.ok(await p.evaluate(()=>{const s=PixelAudio.getSnapshot().ambience;return s.region==='village'&&s.layers.every(path=>path.startsWith('weather-v3/'));}),'a village only carries the sound of its weather');
            assert.deepEqual(errors,[]);
            console.log('PASS ambience',mobile?'mobile':'desktop',lengths);
            await p.close();
        }
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
