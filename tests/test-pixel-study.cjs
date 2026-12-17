'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const fs=require('node:fs');
fs.mkdirSync('tmp/study',{recursive:true});

(async()=>{
    const browser=await chromium.launch();
    try{
        const p=await browser.newPage({viewport:{width:1440,height:900}});
        p.setDefaultTimeout(8000);
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        const snap=async name=>{
            await p.waitForTimeout(300);
            await p.screenshot({path:'tmp/study/'+name+'.png'});
        };
        const sound=name=>p.waitForFunction(id=>PixelAudio.getSnapshot().lastSource?.source==='assets/audio/study/'+id+'.mp3',name,{polling:'raf'});
        await fresh(p);
        await visitService(p,'techniques');
        await p.evaluate(()=>{
            CultivationSystem.reconcilePlayer(gameState.player,{...CultivationSystem.createInitialState(),cultivationPoints:10000,enlightenment:{points:1000,learned:[]}});
            gameState.player.enlightenment={points:1000,paths:{sword:0,body:0,magic:0,alchemy:0,forging:0}};
            recalculateStats();PixelJourney.refresh();
        });
        await p.selectOption('.pg-filters [aria-label=狀態]','ready');
        await p.click('[data-technique=ct_azure_edge]');
        assert.match(await p.innerText('.pg-plan'),/第 4 層/);
        await snap('scroll');
        await p.click('.pg-study');
        await p.click('.pg-confirm .pj-primary');
        await sound('scroll');
        await p.click('.pg-mark');
        await p.click('.pg-confirm .pj-primary');
        await sound('seal');
        await p.keyboard.press('Escape');
        await visitService(p,'enlightenment');
        await p.click('.pe-stars button:nth-child(2)');
        await p.click('[data-layer="2"] [data-node] >> nth=0');
        await p.click('.pe-jump');
        assert.equal(await p.evaluate(()=>document.activeElement.closest('[data-layer]')?.dataset.layer),'1');
        await p.click('[data-node=ce_combat_qi_rainbow]');
        await p.click('.pe-learn');
        await p.click('.pe-confirm .pj-primary');
        await sound('star');
        assert.equal(await p.getAttribute('.pe-stars button','data-lit'),'1');
        await p.locator('.pe-header').scrollIntoViewIfNeeded();
        await snap('stars');
        await p.getByRole('button',{name:'五條道途',exact:true}).click();
        assert.match(await p.innerText('.pe-goal'),/累計需/);
        await p.click('.pe-learn');
        await p.click('.pe-confirm .pj-primary');
        await sound('lotus');
        assert.deepEqual(errors,[]);
        console.log('PASS study forecasts, ready filter, star map, prerequisite jump and 4 recorded samples');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
