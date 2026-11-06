'use strict';
// Read-only rendering in a disposable browser; no game entry, player storage or external uploads.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = path.resolve(__dirname,'../art-source/opening-film/references');
(async()=>{
    const browser=await chromium.launch({headless:true});
    try {
        const page=await browser.newPage(), errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        await page.goto('http://127.0.0.1:8322/index.html',{waitUntil:'load'});
        await page.waitForFunction(()=>[PixelWorldRenderer.atlas,PixelWorldRenderer.terrain,PixelWorldRenderer.interiorTiles,PixelWorldRenderer.interiorProps].every(image=>image.complete&&image.naturalWidth));
        const data=await page.evaluate(()=>{
            const D=PixelWorldData,R=PixelWorldRenderer,catalog=D.createCatalog(PixelWorldBridge.sources());
            const mapIds=[...new Set(['village',...PixelStoryData.routes.map(r=>PixelNPCData.location(r.start,r.mapId))])];
            return mapIds.map(mapId=>{
                const map=D.makeMap(catalog.get(mapId),catalog),ground=R.createGround(map);
                const canvas=document.createElement('canvas');canvas.width=map.width*D.TILE;canvas.height=map.height*D.TILE;
                R.draw(canvas.getContext('2d'),map,ground,{x:-5000,y:-5000},{width:canvas.width,height:canvas.height},{npcs:[]});
                return {mapId,name:map.entry.name,png:canvas.toDataURL('image/png').split(',')[1]};
            });
        });
        assert.deepEqual(errors,[],'Scene reference rendering errors');
        fs.mkdirSync(output,{recursive:true});
        for(const entry of data)fs.writeFileSync(path.join(output,entry.mapId.replaceAll('/','-')+'.png'),Buffer.from(entry.png,'base64'));
        console.log(`PASS ${data.length} canonical scene references rendered, no browser errors; no video generated.`);
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
