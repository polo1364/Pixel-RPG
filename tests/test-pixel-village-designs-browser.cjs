'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/village-designs-qa');fs.mkdirSync(out,{recursive:true});
(async()=>{
    const browser=await chromium.launch(),errors=[],results=[];
    try{
        for(const mode of ['desktop','mobile']){
            const context=await browser.newContext(mode==='desktop'?{viewport:{width:1440,height:900}}:
                {viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
            const page=await context.newPage();page.on('pageerror',e=>errors.push(e.stack||e.message));
            await page.goto('http://127.0.0.1:8322/index.html',{waitUntil:'load'});
            if(await page.locator('#po-film-skip').isVisible())await page.click('#po-film-skip');
            await page.click('#new-game-btn');await page.fill('#character-name','聚落入口驗收');
            await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君');await page.click('#confirm-character-btn');
            await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');
            await page.waitForFunction(()=>window.PixelWorld?.active);
            await page.waitForFunction(()=>PixelVillageDesigns.settlements.every(s=>{
                const record=PixelWorldRenderer.buildingAtlases.get(s.buildings[0].buildingArt);
                return record?.image.complete&&record.image.naturalWidth&&record.frames?.length===9
                    &&JSON.stringify(record.frames)===JSON.stringify(PixelVillageDesigns.buildingFrames[s.key].frames);
            }));
            await page.clock.install();await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
            const keys=await page.evaluate(()=>PixelVillageDesigns.settlements.map(s=>s.key));
            for(const key of keys){
                const info=await page.evaluate(key=>{
                    const s=PixelVillageDesigns.settlements.find(s=>s.key===key),b=PixelVillageDesigns.buildingFor(s.mapId,'inn');
                    PixelJourney.close();PixelLife.close();PixelWorld.leave();gameState.player.level=999;
                    gameState.pixelWorld={version:1,mapId:s.mapId,position:{x:(b.door.x+.5)*32,y:(b.door.y+2.25)*32},facing:'up',spawnId:'village'};
                    PixelWorld.enter();return {mapId:s.mapId,roomId:b.roomId};
                },key);
                await page.clock.runFor(100);assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),info.mapId);
                await page.screenshot({path:path.join(out,mode+'-'+key+'-exterior.png')});
                if(mode==='desktop'){
                    await page.keyboard.down('ArrowUp');await page.clock.runFor(650);await page.keyboard.up('ArrowUp');
                }else{
                    const box=await page.locator('.pw-dpad [data-direction=up]').boundingBox();
                    assert.ok(box&&box.width>=44&&box.height>=44,'mobile directional target remains usable');
                    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
                    await page.clock.runFor(650);await page.mouse.up();
                }
                assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().mapId),info.roomId,mode+' real movement enters '+key+' inn');
                if(key==='village')await page.screenshot({path:path.join(out,mode+'-village-interior.png')});
                results.push({mode,key,atlasLoaded:true,doorEnteredBy:mode==='desktop'?'keyboard':'directional pointer'});
            }
            await context.close();
        }
        assert.equal(errors.length,0,errors.join('\n'));
        fs.writeFileSync(path.join(out,'gameplay-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
        console.log('PASS village gameplay: all8 actual exteriors and doors desktop/mobile; '+results.length+' entrances; no page errors');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
