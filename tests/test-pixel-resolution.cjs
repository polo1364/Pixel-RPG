'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = path.resolve(__dirname, '../tmp/resolution-qa');
fs.mkdirSync(out, {recursive:true});
const results = [], errors = [], failedRequests = [], captures = [];
function check(value, message) {assert.ok(value, message); results.push(message);}
async function dimensions(page) {
    return page.evaluate(() => {
        const canvas = document.querySelector('#pw-canvas'), box = canvas.getBoundingClientRect();
        const scale = box.width > 900 ? 1.2 : 1;
        return {buffer:[canvas.width,canvas.height], css:[box.width,box.height],
            logical:[Math.round(box.width/scale),Math.round(box.height/scale)],
            ratio:Math.max(2, Math.min(devicePixelRatio,2)*scale), drawing:window.resolutionDrawing};
    });
}
async function rendered(page) {
    await page.waitForFunction(() => PixelWorld.active && window.resolutionDrawing);
    await page.evaluate(async () => Promise.all([PixelWorldRenderer.terrain,PixelWorldRenderer.atlas,
        PixelWorldRenderer.interiorTiles,PixelWorldRenderer.interiorProps,PixelCharacterArt.sprite('劍仙真君')].map(i=>i.decode())));
    await page.waitForTimeout(200);
}
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [mode,width,height,dpr] of [
            ['desktop',1440,900,1], ['retina',1440,900,2],
            ['portrait',390,844,3], ['landscape',844,390,2],
        ]) {
            const mobile = mode === 'portrait' || mode === 'landscape';
            const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile});
            const page = await context.newPage();
            page.on('pageerror', e=>errors.push(mode+': '+e.message));
            page.on('response', r=>{if(r.status()>=400)failedRequests.push(r.url());});
            await page.goto('http://127.0.0.1:8322');
            await page.click('#po-film-skip');
            await page.click('#new-game-btn');
            await page.fill('#character-name','解析度隔離驗收');
            await require('./pixel-pager-helpers.cjs').pickClass(page,'劍仙真君');
            await page.waitForFunction(() => [...document.querySelectorAll('.is-selected .po-walk-direction')]
                .every(c=>c.width===Math.round(64*Math.min(devicePixelRatio,2))));
            check(await page.locator('#po-walk-preview .po-walk-direction').count()===4,mode+' four high DPI previews');
            await page.click('#confirm-character-btn');
            await page.getByText('方案一',{exact:true}).click();
            await page.click('#confirm-skill-btn');
            await page.evaluate(() => {
                const original = PixelWorldRenderer.draw;
                PixelWorldRenderer.draw = function(ctx,map,ground,position,view,options) {
                    window.resolutionDrawing = {view:{...view},ground:[ground.width,ground.height],
                        map:[map.width,map.height],transform:[ctx.getTransform().a,ctx.getTransform().d]};
                    return original(ctx,map,ground,position,view,options);
                };
            });
            await rendered(page);
            const size = await dimensions(page);
            for (let axis=0;axis<2;axis++) {
                check(size.buffer[axis]===Math.round(size.logical[axis]*size.ratio),mode+' buffer axis '+axis);
                check(size.drawing.ground[axis]===size.drawing.map[axis]*32*2,mode+' ground axis '+axis);
            }
            check(size.drawing.view.width===size.logical[0] && size.drawing.view.height===size.logical[1],mode+' unchanged camera dimensions');
            check(await page.evaluate(()=>PixelCharacterArt.figureHeight===48),mode+' shared actor height');
            check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && innerWidth===visualViewport.width),mode+' no viewport overflow or legacy scaling');
            captures.push({mode,...size});
            await page.screenshot({path:path.join(out,mode+'-map.png'),scale:'css'});
            const npc = await page.evaluate(() => {
                const s=PixelWorld.getSnapshot(), D=PixelWorldData, c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(s.mapId),c);
                const view=s.view,offset=D.camera(map,s.position,view.width,view.height,view.insetTop,view.avoid);
                const rect=document.querySelector('#pw-canvas').getBoundingClientRect();
                const point=n=>({name:n.name,x:rect.left+((n.x+.5)*32-offset.x)*rect.width/view.width,y:rect.top+((n.y+.5)*32-offset.y-24)*rect.height/view.height});
                // Pick a nearby villager that is not tucked under the HUD panels.
                return PixelLife.npcs(map.id).filter(n=>Math.abs((n.x+.5)*32-s.position.x)<320).map(point).find(q=>document.elementFromPoint(q.x,q.y)?.id==='pw-canvas');
            });
            await page.mouse.click(npc.x,npc.y);
            check(await page.locator('#pw-inspection').isVisible(),mode+' canvas pointer hits object with high DPI buffer');
            check((await page.locator('#pw-inspection strong').innerText()).includes(npc.name),mode+' pointer finds correct NPC');
            await page.getByRole('button',{name:'關閉物件資訊',exact:true}).click();
            const before=await page.evaluate(()=>PixelWorld.getSnapshot().position);
            if (mobile) {
                const button=await page.locator('[data-direction=up]').boundingBox();
                const cdp=await context.newCDPSession(page);
                await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]});
                await page.waitForTimeout(240);
                await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            } else {
                await page.locator('#pw-canvas').focus();
                await page.keyboard.down('ArrowUp');await page.waitForTimeout(240);await page.keyboard.up('ArrowUp');
            }
            const after=await page.evaluate(()=>PixelWorld.getSnapshot());
            check(after.position.y<before.y,mode+' real '+(mobile?'touch':'keyboard')+' moves player');
            await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
            check(await page.evaluate(()=>PixelWorld.getSnapshot().inputCount===0),mode+' focus loss clears movement');
            await page.click('#pw-bag');
            check(await page.locator('#pj-panel').isVisible(),mode+' inventory usable');
            await page.screenshot({path:path.join(out,mode+'-bag.png'),scale:'css'});
            await page.keyboard.press('Escape');
            if (mode==='retina') {
                await page.setViewportSize({width:800,height:650});await page.waitForTimeout(250);
                const resized=await dimensions(page);
                check(resized.drawing.view.width===resized.logical[0] && resized.buffer[0]===Math.round(resized.logical[0]*resized.ratio),'resize updates logical camera and buffer together');
            }
            // Representative rooms and outdoor themes use the same high-detail ground builder.
            const maps=await page.evaluate(()=>{
                const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());
                return ['village','town','interior/village/inn',...c.entries.filter(e=>e.kind==='region').slice(0,3).map(e=>e.id)].map(id=>{
                    const map=D.makeMap(c.get(id),c),ground=PixelWorldRenderer.createGround(map);
                    return {id,expected:[map.width*64,map.height*64],actual:[ground.width,ground.height]};
                });
            });
            for (const m of maps) check(JSON.stringify(m.actual)===JSON.stringify(m.expected),mode+' detailed ground '+m.id);
            await context.close();
        }
        const files=['js/pixel-world-renderer.js','js/pixel-world-view.js','js/pixel-world-inspect.js','js/pixel-onboarding.js',
            'css/pixel-world.css','css/pixel-onboarding.css','css/pixel-battle.css','css/pixel-theme.css','css/pixel-life.css','css/pixel-journey.css','index.html'];
        for (const file of files) {
            const response=await fetch('http://127.0.0.1:8322/'+file);
            const body=Buffer.from(await response.arrayBuffer()),local=fs.readFileSync(path.resolve(__dirname,'..',file));
            check(response.ok && crypto.createHash('sha256').update(body).digest('hex')===crypto.createHash('sha256').update(local).digest('hex'),'HTTP matches disk '+file);
        }
        check(errors.length===0,'zero browser errors');check(failedRequests.length===0,'zero failed asset requests');
        fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,captures,errors,failedRequests},null,2));
        console.log('PASS pixel resolution '+results.length);
    } finally {await browser.close();}
})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),results,errors,failedRequests},null,2));console.error(e);process.exitCode=1;});
