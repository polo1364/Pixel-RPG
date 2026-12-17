'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,_electron}=require('playwright');
const path=require('node:path');
const presentation=require('./pixel-presentation.cjs');
// --present: judge by the time frames reach the screen; the packaged window moves on-screen, unfocused.
const present=process.argv.includes('--present');
const dev=process.argv.includes('--electron');
const desktop=dev||process.argv.includes('--desktop');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/boss60';
fs.mkdirSync(out,{recursive:true});
const names=['護法','狂戰','影殺','道法','鐵壁','劍仙','鏈甲','靈智','雲霄'];
async function run(browser,i,width,height){
    const page=desktop?await browser.firstWindow():await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    try{
        if(!desktop)await page.goto('http://127.0.0.1:8322/');
        await page.click('#po-film-skip');
        await page.click('#new-game-btn');
        await page.fill('#character-name','幀率驗收');
        await require('./pixel-pager-helpers.cjs').pickClass(page,names[i%9]+'真君');
        await page.click('#confirm-character-btn');
        await page.getByText('方案一',{exact:true}).click();
        await page.click('#confirm-skill-btn');
        await page.waitForFunction(()=>window.PixelWorld?.active);
        const region=await page.evaluate(i=>{
            const p=gameState.player;
            p.level=RegionWorldSystem.getRegionUnlockLevel(i,gameState.iteration.count);
            p.equipment.weapon={...generateReincarnationEquipment('weapon_one_hand'),enhance:15};
            p.equipment.offhand={...generateReincarnationEquipment('shield'),enhance:15};
            recalculateStats();
            return RegionWorldSystem.regions[i].id;
        },i);
        const followers=process.argv.includes('--followers');
        if(followers)await page.evaluate(()=>{
            initPetSystem();initCompanionSystem();
            gameState.pets.eggs.push({family:'dragon',obtainedAt:Date.now(),hatchTime:null});
            hatchPetEgg(gameState.pets.eggs.length-1);
            equipPet(gameState.pets.collection.at(-1).instanceId);
            if(!gameState.companions.owned.some(c=>(c.id||c)==='horse'))gameState.companions.owned.push({id:'horse',level:1,exp:0});
            equipCompanion('horse');
            const draw=PixelFollowers.battle;
            window.followerFrames=0;
            PixelFollowers.battle=function(ctx,team,w,h,time,intro){
                if(!intro&&team.length===2&&team[0].actor.body&&team[1].actor.body)followerFrames++;
                return draw(ctx,team,w,h,time,intro);
            };
        });
        // Weather follows the real clock, so two runs are only comparable when it is fixed:
        // --weather=night-storm (the heaviest), --weather=day-clear, ...
        const fixed=process.argv.find(arg=>arg.startsWith('--weather='))?.slice(10).split('-');
        if(fixed)await page.evaluate(([period,weather])=>{window.PixelWeather={...PixelWeather,scene:()=>({period,weather})};},fixed);
        // A player walks to the boss; this test teleports. Let the idle shader warm-up finish first.
        const loaded=Date.now();
        await page.waitForFunction(()=>!PixelBattleVfx.snapshot.warming,null,{timeout:20000});
        console.log('warm-up wait',Date.now()-loaded,'ms');
        await field(page,region);
        // Optional field dwell to distinguish first map paint from battle setup.
        if(process.argv.includes('--field'))await page.waitForTimeout(2000);
        let session;
        const events=[];
        const trace=process.argv.includes('--trace');
        if(trace||present){
            session=await page.context().newCDPSession(page);
            session.on('Tracing.dataCollected',e=>events.push(...e.value));
            await session.send('Tracing.start',present?{transferMode:'ReportEvents',traceConfig:{recordMode:'recordUntilFull',traceBufferSizeInKb:1200000,includedCategories:presentation.categories.split(','),excludedCategories:['*']}}:{categories:'devtools.timeline,blink.user_timing,gpu,disabled-by-default-devtools.timeline,toplevel,v8,cc',transferMode:'ReportEvents'});
        }
        const fallback=process.argv.includes('--fallback');
        const stats=await page.evaluate(async ({region,fallback,trace,conditions})=>{
            const p=gameState.player,boss=RegionMonsterCatalog.getBoss(region),generate=generateEnemy;
            let foe,framesUsed=0,transformed=false,impacts=0;
            const sizes=[];
            let styleWrites=0,titleFrame,titleUsed=false;
            new MutationObserver(changes=>{
                for(const change of changes)if(change.target.tagName==='STYLE')styleWrites++;
            }).observe(document.head,{childList:true,subtree:true});
            const sprite=PixelBattleMotion.sprite,impact=PixelBossVfx.impact;
            PixelBattleMotion.sprite=function(ctx,id,...args){
                const drawn=sprite(ctx,id,...args);
                if(drawn&&id===boss.id+'-awakened')transformed=true;
                return drawn;
            };
            PixelBossVfx.impact=function(...args){
                if(PixelATB.current?.awakened)impacts++;
                return impact(...args);
            };
            const bitmaps=new WeakSet();
            let passiveDraws=0;
            const passiveFrames=new WeakSet();
            window.Worker=fallback?undefined:class extends Worker{
                constructor(...args){
                    super(...args);
                    if(String(args[0]).includes("&normal"))return;
                    let count=0;
                    this.addEventListener('message',e=>{
                        if(e.data instanceof ImageBitmap){
                            (count++<16?passiveFrames:bitmaps).add(e.data);
                        }else if(e.data?.image instanceof ImageBitmap)titleFrame=e.data.image;
                    });
                }
            };
            const draw=CanvasRenderingContext2D.prototype.drawImage;
            CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
                if(titleFrame&&titleFrame===img)titleUsed=true;
                if(bitmaps.has(img))framesUsed++;
                if(passiveFrames.has(img))passiveDraws++;
                return draw.call(this,img,...args);
            };
            generateEnemy=r=>{
                for(let n=0;n<100;n++){
                    const e=generate(r,true);
                    if(e.catalogId===boss.id)return foe=Object.assign(e,{...(conditions?{element:'earth'}:{}),hp:1e8,maxHp:1e8,atk:1,speed:265,dodge:0,def:0,affixes:[],affixEffects:{}});
                }
                throw Error(boss.id);
            };
            if(conditions)p.spiritRoot='wood';
            p.hp=p.maxHp=1e8;p.speed=300;p.ap=100;
            if(trace){
                new MutationObserver(changes=>{
                    const note=PixelBattle.controls?.note;
                    if(note&&changes.some(c=>c.target===note))performance.mark('note/'+note.textContent);
                }).observe(document.querySelector('#pb-screen')||document.body,{subtree:true,childList:true});
                for(const [obj,key] of [[window,'addLog'],[window,'displayLog'],[window,'persistActiveEncounter'],[window,'persistGameSnapshot'],[window,'updateUI'],[window,'recalculateStats'],[window,'updatePlayerHP'],[window,'updateEnemyHP'],[PixelBattle,'updateMapHUD'],[PixelBattle,'refreshStatus'],[PixelBattleVfx,'start'],[PixelBattleVfx,'paintEntrance'],[PixelBattleMotion,'preload'],[PixelBattle,'encounter']]){
                    const original=obj[key];
                    obj[key]=function(...args){
                        const start=performance.now();
                        try{return original.apply(this,args);}
                        finally{performance.measure('combat/'+key,{start});}
                    };
                }
                const paint=SkillVfxDistinctRenderer.draw;
                SkillVfxDistinctRenderer.draw=(ctx,effect,...args)=>{
                    const start=performance.now();
                    paint(ctx,effect,...args);
                    performance.measure('ink/'+effect.key,{start});
                };
            }
            const transform=CanvasRenderingContext2D.prototype.setTransform;
            CanvasRenderingContext2D.prototype.setTransform=function(...args){
                if(this.canvas.classList?.contains('pb-vfx-canvas')){
                    const size=this.canvas.width+'x'+this.canvas.height;
                    if(size!==sizes.at(-1))sizes.push(size);
                }
                return transform.apply(this,args);
            };
            const tick=()=>new Promise(requestAnimationFrame);
            const before=await tick();
            if(!PixelBattle.encounter())throw Error('no encounter');
            performance.mark('present/begin');
            generateEnemy=generate;
            if(conditions){
                p.elementalEffects={fire:{duration:20,damagePercent:.001},poison:{duration:20,damagePercent:.001}};
                foe.equipmentAffixPoison={duration:20,damage:1};
                foe.equipmentAffixDefenseBreak={duration:20,amount:.1};
                PixelBattle.refreshStatus(foe);
            }
            p.skills=SharedSkillSystem.catalog.filter(s=>s.type==='passive').slice(0,3).map(s=>s.id);
            Object.assign(p.classCombat,{ultimateGauge:12,ultimateReady:true});
            const times={intro:[],battle:[],ultimate:[],phase:[],boss:[]},gaps=[];
            const start=await tick();
            let last=start,stage='intro',cast=false,awakened=false,reveal=false,sawBoss=false;
            performance.mark('intro');performance.mark('present/intro');
            for(;;){
                const now=await tick(),atb=PixelATB.current;
                if(!atb||now-start>44000)throw Error('timeout '+stage+' '+p.class);
                const dt=now-last;last=now;
                if(dt>25){gaps.push([stage,Math.round(now-start),Math.round(dt)]);performance.mark('gap'+Math.round(dt));}
                times[stage].push(dt);
                if(stage==='intro'&&!atb.intro){stage='battle';performance.mark(stage);performance.mark('present/'+stage);}
                const button=document.querySelector('[data-command=ultimate]');
                if(!cast&&!button.disabled){
                    // Trigger the half-health transition at the same hit for support and attack classes.
                    foe.hp=foe.maxHp/2;
                    stage='ultimate';performance.mark(stage);performance.mark('present/'+stage);button.click();cast=true;
                }
                if(document.querySelector('.atb-reveal'))reveal=true;
                if(!awakened&&atb.awakened){stage='phase';performance.mark(stage);performance.mark('present/'+stage);awakened=true;}
                if(awakened&&atb.move?.actor==='enemy'){
                    if(!sawBoss){stage='boss';performance.mark(stage);performance.mark('present/'+stage);sawBoss=true;}
                }
                if(awakened&&!atb.move){
                    if(sawBoss&&impacts&&!atb.charging){performance.mark('present/end');break;}
                    document.querySelector('[data-command=guard]:enabled')?.click();
                }
            }
            const arena=document.querySelector('.pb-arena'),canvas=arena.querySelector('canvas.pb-vfx-canvas');
            const results={},slowFrames={};
            for(const [key,frames] of Object.entries(times)){
                slowFrames[key]=frames.filter(dt=>dt>25).length;
                frames.sort((a,b)=>a-b);
                results[key]=[+(1000*frames.length/frames.reduce((a,b)=>a+b,0)).toFixed(2),+frames[Math.ceil(frames.length*.95)-1].toFixed(2),+frames.at(-1).toFixed(2)];
            }
            return {frames:Object.values(times).flat().length,role:p.class,id:boss.id,width:innerWidth,followerFrames:window.followerFrames,results,slowFrames,gaps,styleWrites,titleUsed,sizes,setup:Math.round(start-before),transformed,impacts,framesUsed,passiveDraws,reveal,ratio:canvas.width/arena.clientWidth,failures:PixelBattleVfx.snapshot.failures};
        },{region,fallback,trace,conditions:process.argv.includes('--conditions')});
        if(trace||present){
            if(present)await page.waitForTimeout(300);
            const done=new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
            await session.send('Tracing.end');
            const {dataLossOccurred}=await done;
            if(present){
                assert(!dataLossOccurred,'Trace lost data');
                stats.present=presentation.analyse(events,stats.frames);
                // A metric that misses frames would hide gaps.
                assert(stats.present.coverage>.98,'Presentation coverage '+stats.present.coverage);
            }
            if(trace||stats.present.gaps.length)fs.writeFileSync(out+(present?'/present-'+(process.env.TAG||i):'/trace')+'.json',JSON.stringify(events));
        }
        console.log(JSON.stringify(stats));
        assert.deepEqual(errors,[]);
        if(followers)assert(stats.followerFrames>100);
        assert.equal(stats.sizes.length,1);
        assert(stats.transformed&&stats.impacts>0);
        if(!desktop&&process.argv.includes('--strict'))assert.deepEqual(present?stats.present.gaps:stats.gaps,[],'Frame over 25 ms');
        assert((fallback?stats.framesUsed===0:stats.framesUsed>0)&&stats.reveal&&stats.ratio>=2&&!stats.failures);
        return stats;
    }finally{if(!desktop)await page.close();}
}
(async()=>{
    if(desktop){
        // Single packaged run with an isolated profile and the app's built-in server.
        const exe=dev?{args:[path.resolve(__dirname,'..')]}:{executablePath:path.join(require('../tmp/windows-latest.json').appDir,'Pixel-RPG.exe')};
        const env={...process.env,PIXEL_RPG_TEST_PROFILE:path.resolve(out,'profile-'+Date.now()),PIXEL_RPG_BACKGROUND:'1'};
        delete env.ELECTRON_RUN_AS_NODE;
        const app=await _electron.launch({...exe,env});
        try{
            if(present){
                await app.firstWindow();
                await app.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.setPosition(40,20);w.moveTop();});
            }
            const i=Number(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||0);
            const result=await run(app,i);
            result.graphics=await app.evaluate(({app})=>{
                const status=app.getGPUFeatureStatus();
                return {canvas:status['2d_canvas'],composite:status.gpu_compositing,tiles:status.rasterization};
            });
            console.log(result.graphics);
            fs.writeFileSync(out+(dev?'/electron-':'/desktop-')+(process.argv.includes('--conditions')?'conditions-':process.argv.includes('--followers')?'followers-':'')+i+'.json',JSON.stringify(result,null,2));
            if(process.argv.includes('--strict'))assert.deepEqual(present?result.present.gaps:result.gaps,[],'Frame over 25 ms');
        }finally{await app.close();}
        return;
    }
    const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
    try{
        const runs=[];
        const report=process.argv.includes('--conditions')?'conditions':process.argv.includes('--followers')?'followers':process.argv.includes('--fallback')?'fallback':process.argv.includes('--field')?'field':'results';
        const ids=process.argv.slice(2).filter(v=>!v.startsWith('--'));
        for(const id of ids.length?ids:['0','1','2','3','4','5','6','7','8','9','5,390,844','7,844,390']){
            const [i,w=1440,h=900]=id.split(',').map(Number);
            runs.push(await run(browser,i,w,h));
            fs.writeFileSync(out+'/'+report+'.json',JSON.stringify(runs,null,2));
        }
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
