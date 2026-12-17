'use strict';
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const {field}=require('./pixel-encounter-helpers.cjs');
const root='http://127.0.0.1:8322/';
const runs=[];
(async()=>{
 const browser=await chromium.launch();
 try{
    for(const [width,height] of [[1440,900],[390,844],[844,390]]){
        const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,serviceWorkers:'block'});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
        const client=await page.context().newCDPSession(page);
        await client.send('Performance.enable');
        await page.goto(root);
        await page.click('#po-film-skip');await page.click('#new-game-btn');
        await page.fill('#character-name','畫面驗收');await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君');
        await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');
        await page.waitForFunction(()=>window.PixelWorld?.active);
        const cold=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd);
        const measure=async scene=>{
            const stats=await page.evaluate(async()=>{
                const samples=[];
                let last=await new Promise(requestAnimationFrame);
                for(let i=0;i<121;i++){
                    const t=await new Promise(requestAnimationFrame);samples.push(t-last);last=t;
                }
                samples.sort((a,b)=>a-b);
                return {medianMs:+samples[60].toFixed(1),p95Ms:+samples[114].toFixed(1),over50:samples.filter(t=>t>50).length};
            });
            const {metrics}=await client.send('Performance.getMetrics');
            const heapMiB=+(metrics.find(m=>m.name==='JSHeapUsedSize').value/1048576).toFixed(1);
            runs.push({width,height,coldLoadMs:Math.round(cold),scene,heapMiB,...stats});
        };
        await measure('village');
        await field(page);
        await page.evaluate(()=>{gameState.player.maxHp=gameState.player.hp=1000000;gameState.player.ap=50;PixelBattle.encounter();});
        await page.waitForSelector('.pb-figure.atb-animated',{state:'attached'});
        await measure('battle');
        await page.close();
        assert.deepEqual(errors,[]);
    }
    fs.writeFileSync('tmp/art-remaster-v2/performance.json',JSON.stringify(runs,null,2));
    console.table(runs);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
