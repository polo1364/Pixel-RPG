'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{place}=require('./test-pixel-world-life-browser.cjs');
const output=path.resolve(__dirname,'../tmp/world-life-qa'),results=[],errors=[];
async function main(){
    const browser=await chromium.launch();
    try{
        const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();
        page.on('pageerror',e=>errors.push(e.message));await fresh(page,'劍仙真君');
        const targets=await page.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.flatMap(e=>PixelLife.npcs(e.id).filter(n=>!n.ambient).map(n=>({mapId:e.id,id:n.id}))));
        for(const t of targets){
            const n=await place(page,t.mapId,t.id);await page.clock.runFor(32);
            assert.equal(await page.evaluate(()=>PixelWorld.getSnapshot().nearNpc),t.id,'reachable '+t.id);
            await page.keyboard.press('e');
            assert.ok(await page.locator('#pl-service[open]').isVisible(),'opens '+t.id);
            assert.ok((await page.locator('#pl-title').innerText()).includes(n.name),'correct '+t.id);
            assert.ok((await page.locator('.pl-dialogue').innerText()).length>0,'response '+t.id);
            await page.getByRole('button',{name:'繼續交談',exact:true}).click();
            assert.ok((await page.locator('.pl-dialogue').innerText()).length>0,'continued response '+t.id);
            await page.getByRole('button',{name:'返回行旅',exact:true}).click();
            assert.ok(await page.evaluate(()=>!PixelLife.active&&PixelWorld.active),'returns '+t.id);
            results.push(t);
        }
        assert.deepEqual(errors,[]);
        fs.writeFileSync(path.join(output,'existing-results.json'),JSON.stringify({interactions:results.length,checks:results.length*6+1,results,errors},null,2));
        console.log('PASS existing NPC interactions '+results.length);
    }finally{await browser.close();}
}
main().catch(e=>{fs.writeFileSync(path.join(output,'existing-failure.json'),JSON.stringify({error:String(e),results,errors},null,2));console.error(e);process.exitCode=1;});
