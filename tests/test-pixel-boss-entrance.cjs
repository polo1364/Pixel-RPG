'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/boss-entrance';
fs.mkdirSync(out,{recursive:true});
async function check(browser,index,mode='boss'){
    const p=await browser.newPage({viewport:{width:1366,height:860}});
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    try{
        await fresh(p);
        const region=await p.evaluate(i=>{
            gameState.player.level=RegionWorldSystem.getRegionUnlockLevel(i,gameState.iteration.count);
            recalculateStats();gameState.player.hp=gameState.player.maxHp;
            return RegionWorldSystem.regions[i].id;
        },index);
        await field(p,region);
        const id=await p.evaluate(({region,mode})=>{
            const boss=RegionMonsterCatalog.getBoss(region),generate=generateEnemy;
            if(mode==='reduce')PixelSettings.update({motion:'reduce'});
            generateEnemy=r=>{
                for(let i=0;i<300;i++){
                    const enemy=generate(r,mode!=='normal');
                    if(mode==='normal'&&!enemy.isBoss)return enemy;
                    if(enemy.catalogId===boss.id)return enemy;
                }
                throw Error('No boss');
            };
            try{if(!PixelBattle.encounter())throw Error('No encounter');}finally{generateEnemy=generate;}
            return boss.id;
        },{region,mode});
        const bars=()=>p.evaluate(()=>[PixelBattle.controls.playerGauge.value,PixelBattle.controls.enemyGauge.value]);
        const skip=p.locator('.pb-intro-skip');
        const before=await bars();
        if(mode!=='boss'){
            assert(!await p.evaluate(()=>PixelATB.current.intro));
            assert.equal(await skip.count(),0);
            await p.clock.runFor(300);
            assert.notDeepEqual(await bars(),before);
            assert.deepEqual(errors,[]);
            console.log('PASS',mode);return;
        }
        await p.clock.runFor(910);
        assert.equal(await p.evaluate(()=>PixelATB.current?.intro?.id),id);
        assert.deepEqual(await bars(),before);
        assert(await p.isDisabled('[data-command=attack]'));
        assert(await p.isVisible('.pb-intro-skip'));
        assert(await p.isVisible('.pb-vfx-canvas'));
        const background=await p.locator('.pb-intro-backdrop').evaluate(el=>getComputedStyle(el).backgroundImage);
        assert.match(background,/backgrounds\/.*\.webp/);
        assert.equal(await p.locator('.pb-arena').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
        await p.screenshot({path:out+'/'+id+'.png'});
        if(index===0){
            for(const [width,height] of [[390,844],[844,390],[320,568]]){
                await p.setViewportSize({width,height});await p.clock.runFor(110);
                const r=await skip.boundingBox();
                assert(r&&r.height>=44&&r.y+r.height<=height&&r.x+r.width<=width);
                await p.screenshot({path:out+'/'+width+'.png'});
            }
            await skip.click();
        }else if(index===1){
            await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');
            assert(!await p.evaluate(()=>PixelATB.current?.intro));
        }else if(index===2){
            await p.evaluate(()=>PixelSettings.update({motion:'reduce'}));await p.clock.runFor(100);
        }else{
            if(index===3)await p.click('.atb-auto');
            await p.clock.runFor(1370);
            assert.deepEqual(await bars(),before);
            assert(!await p.evaluate(()=>PixelATB.current.move));
            await p.clock.runFor(230);
        }
        assert.equal(await skip.count(),0);
        assert.equal(await p.locator('.pb-arena').evaluate(el=>getComputedStyle(el).backgroundImage),background);
        await p.clock.runFor(300);
        assert.notDeepEqual(await bars(),before);
        assert.deepEqual(errors,[]);
        console.log('PASS',id);
    }finally{await p.close();}
}
(async()=>{const browser=await chromium.launch();try{
    for(let i=0;i<10;i+=2)await Promise.all([check(browser,i),check(browser,i+1)]);
    await Promise.all([check(browser,0,'normal'),check(browser,0,'reduce')]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
