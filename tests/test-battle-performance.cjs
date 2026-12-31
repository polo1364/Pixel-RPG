'use strict';
// Use --chrome for installed Chrome with GPU access. Default is the Playwright renderer.
// Real time only. Artificially raise HP to keep the same fight running throughout.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { field } = require('./pixel-encounter-helpers.cjs');
const chrome = process.argv.includes('--chrome');
const root = 'http://127.0.0.1:8322/';
const out = process.argv.includes('--equipped') ? 'tmp/wardrobe/battle60' : 'tmp/battle60';
fs.mkdirSync(out, {recursive:true});

async function enter(page) {
    await page.goto(root);
    await page.click('#po-film-skip');
    await page.click('#new-game-btn');
    await page.fill('#character-name','幀率驗收');
    await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君');
    await page.click('#confirm-character-btn');
    await page.getByText('方案一',{exact:true}).click();
    await page.click('#confirm-skill-btn');
    await page.waitForFunction(()=>window.PixelWorld?.active);
    await field(page);
    if(process.argv.includes('--equipped'))await page.evaluate(()=>{
        gameState.player.equipment.weapon={...generateReincarnationEquipment('weapon_one_hand'),enhance:15};
        gameState.player.equipment.offhand={...generateReincarnationEquipment('shield'),enhance:15};
    });
    await page.evaluate(()=>{
        const generate=generateEnemy;
        generateEnemy=region=>{
            for(let i=0;i<500;i++){
                const e=generate(region,false);
                if(e.catalogId==='azure-iron-wolf')return {...e,hp:1e8,maxHp:1e8,atk:1,baseAtk:1,speed:145,dodge:0,affixes:[]};
            }
            throw Error('Wolf unavailable');
        };
        gameState.player.hp=gameState.player.maxHp=1e8;
        gameState.player.skills=['lie-yan-jian-qi','kai-shan-zhan'];
        gameState.player.speed=300;
        gameState.player.ap=100;
        try{if(!PixelBattle.encounter())throw Error('Encounter unavailable');}
        finally{generateEnemy=generate;}
        const fx=PixelWeatherFx;
        window.PixelWeatherFx={draw(...args){
            if(!args[7])args[8]=window.testWeather;
            fx.draw(...args);
        }};
    });
    await page.waitForSelector('.pb-figure.atb-animated',{state:'attached'});
    await page.waitForFunction(()=>!document.querySelector('[data-command=attack]').disabled);
}

async function measure(page,mode,ms) {
    return page.evaluate(async({mode,ms,forceCrit})=>{
        const storm=mode!=='dawn';
        const start=performance.now();
        window.testWeather={scene:{period:storm?'night':'dawn',weather:storm?'storm':'clear'},
            get seconds(){return 8.4+(performance.now()-start)/1000;}};
        const arena=document.querySelector('.pb-arena');

        const ratio=PixelSettings.renderRatio(devicePixelRatio,1);
        // Count from the frame that starts the group, including cold monster decodes.
        let groupStart;
        if(mode==='group'){
            const group=['azure-iron-wolf','azure-greenhorn-king','azure-bandit-archer'].map(catalogId=>({
                catalogId,name:PixelMonsterArt.get(catalogId).name,hp:10000,maxHp:10000,level:10
            }));
            groupStart=await new Promise(requestAnimationFrame);
            PixelBattleVfx.start(arena,gameState.player,group,[]);
        }else await new Promise(resolve=>setTimeout(resolve,500));
        const canvas=arena.querySelector('.pb-vfx-canvas');
        // Exercise the critical fade during the first lightning flash on a cold renderer.
        const companions=gameState.companions;
        if(forceCrit)gameState.companions={...companions,active:'horse',
            equipment:{...companions?.equipment,horse:{accessory:'horse_saddle'}}};
        // Include the input frame itself, even if the click blocks before the next RAF.
        const before=mode==='attack'?await new Promise(requestAnimationFrame):null;
        if(mode==='attack')document.querySelector('[data-command=attack]').click();
        if(mode==='auto')document.querySelector('.atb-auto[aria-pressed=false]').click();
        const frames=[],actions=new Set();
        let critical=false;
        let last=groupStart??before??await new Promise(requestAnimationFrame),first=last,effects=0;
        while(last-first<ms){
            const t=await new Promise(requestAnimationFrame);
            frames.push(t-last);last=t;
            const move=PixelATB.current.move;
            if(move)actions.add(move.command.kind);
            if(move?.critical==='enemy')critical=true;
            if(PixelBattleVfx.snapshot.playing)effects++;
        }
        if(forceCrit)gameState.companions=companions;
        frames.sort((a,b)=>a-b);
        const percentile=p=>+frames[Math.ceil(frames.length*p)-1].toFixed(2);
        return {width:innerWidth,height:innerHeight,mode,fps:+(frames.length*1000/(last-first)).toFixed(2),
            p95:percentile(.95),p99:percentile(.99),worst:percentile(1),frames:frames.length,
            over25:frames.filter(t=>t>25).length,effects,critical,actions:[...actions].join(','),
            enemies:PixelBattleVfx.snapshot.enemyCount,failures:PixelBattleVfx.snapshot.failures,
            fullSize:canvas.width===Math.round(arena.clientWidth*ratio)&&canvas.height===Math.round(arena.clientHeight*ratio)};
    },{mode,ms,forceCrit:mode==='attack'&&process.argv.includes('--critical')});
}

(async()=>{
    const browser=await chromium.launch(chrome?{channel:'chrome',args:['--enable-gpu']}:{});
    try{
        const system=await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo');
        const renderer=system.gpu.auxAttributes.glRenderer;
        const runs=[],errors=[];
        console.log(renderer);
        for(const [width,height] of [[1440,900],[1920,1080],[390,844],[844,390]]){
            const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'block'});
            page.on('pageerror',e=>errors.push(e.message));
            page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
            await enter(page);
            runs.push(await measure(page,'dawn',2500));
            if(process.argv.includes('--equipped')||process.argv.includes('--critical'))runs.push(await measure(page,'attack',1800));
            runs.push(await measure(page,'auto',9000));
            runs.push(await measure(page,'group',6000));
            console.table(runs.filter(row=>row.width===width));
            await page.close();
        }
        fs.writeFileSync(out+(chrome?'/chrome.json':'/chromium.json'),JSON.stringify({renderer,runs,errors},null,2));
        assert.deepEqual(errors,[]);
        for(const row of runs){
            assert(row.fullSize&&!row.failures);
            assert.equal(row.enemies,row.mode==='group'?3:1);
            if(['attack','group'].includes(row.mode)&&process.argv.includes('--strict'))assert.equal(row.over25,0,JSON.stringify(row));
            if(row.mode==='attack')assert(row.effects&&row.actions.includes('attack'),JSON.stringify(row));
            if(row.mode==='attack'&&process.argv.includes('--critical'))assert(row.critical,JSON.stringify(row));
            if(row.mode==='auto'||row.mode==='group')assert(row.effects&&row.actions.includes('enemy')&&row.actions.includes('skill'),JSON.stringify(row));
        }
        if(process.argv.includes('--strict'))assert(runs.every(r=>r.p95<17.5&&r.fps>=59),'60 Hz budget missed');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
