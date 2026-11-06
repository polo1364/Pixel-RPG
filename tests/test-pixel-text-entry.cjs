'use strict';
const {visitService}=require('./pixel-service-test-helpers.cjs');
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = path.resolve(__dirname, '../tmp/text-entry-qa');
fs.mkdirSync(out, {recursive:true});
const results=[], errors=[];
function check(value, message) {assert.ok(value,message);results.push(message);}
async function setup(p) {
    await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
    await p.goto('http://127.0.0.1:8322');
    await p.click('#new-game-btn'); await p.fill('#character-name','文字讀檔隔離');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
    await p.click('#confirm-character-btn'); await p.getByText('方案一',{exact:true}).click();
    await p.click('#confirm-skill-btn'); await p.waitForFunction(()=>window.PixelWorld?.active);
    await p.evaluate(()=>{PixelWorld.leave();const n=PixelLife.npcs('interior/village/elder').find(n=>n.id==='elder');gameState.pixelWorld={version:1,mapId:'interior/village/elder',position:{x:(n.x+.5)*32,y:(n.y+.5)*32+48},facing:'up',spawnId:'village'};PixelWorld.enter();});
    await p.waitForTimeout(700);
}
(async()=>{
    const browser=await chromium.launch();
    try {
        for(const [name,width,height,dpr] of [['desktop',1440,900,1],['desktop-125',1440,900,1.25],['portrait',390,844,3],['landscape',844,390,2]]) {
            const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<900,hasTouch:width<900});
            const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
            await p.addInitScript(()=>{
                window.textDraws={};const draw=CanvasRenderingContext2D.prototype.fillText;
                window.legacyHudFrames=0;window.watchLegacyHud=false;
                function watch(){
                    const g=document.getElementById('game-main'),a=document.getElementById('app-root');
                    if(window.watchLegacyHud&&g?.style.display==='block'&&getComputedStyle(g).visibility==='visible'&&getComputedStyle(a).display!=='none') legacyHudFrames++;
                    requestAnimationFrame(watch);
                }
                requestAnimationFrame(watch);
                CanvasRenderingContext2D.prototype.fillText=function(text,...args){
                    if(this.canvas.id.startsWith('pw-')) (textDraws[this.canvas.id] ||= {})[text]=true;
                    return draw.call(this,text,...args);
                };
            });
            await setup(p);
            const metrics=await p.evaluate(()=>{
                const c=document.getElementById('pw-labels'),r=c.getBoundingClientRect(),g=document.getElementById('pw-canvas');
                return {w:c.width,h:c.height,cssW:r.width,cssH:r.height,dpr:devicePixelRatio,
                    titleFont:getComputedStyle(document.getElementById('pw-title')).fontFamily,
                    pointer:getComputedStyle(c).pointerEvents,rendering:getComputedStyle(c).imageRendering,
                    groundRendering:getComputedStyle(g).imageRendering,draws:textDraws,npcNames:PixelLife.npcs(PixelWorld.getSnapshot().mapId).map(n=>n.name),overflow:document.documentElement.scrollWidth>innerWidth};
            });
            check(metrics.w===Math.round(metrics.cssW*dpr)&&metrics.h===Math.round(metrics.cssH*dpr),name+' text backing store matches physical pixels');
            check(metrics.pointer==='none'&&metrics.rendering==='auto'&&metrics.groundRendering==='auto',name+' labels retain smooth text and pass input to pixel-art map');
            check(!metrics.draws['pw-canvas']&&metrics.npcNames.some(n=>metrics.draws['pw-labels']?.[n]),name+' NPC names rendered outside low-resolution terrain');
            check(metrics.titleFont.includes('Microsoft JhengHei')&&!metrics.titleFont.includes('ZCOOL'),name+' title uses readable system typeface');
            check(!metrics.overflow,name+' no horizontal overflow');
            await p.screenshot({path:path.join(out,name+'.png')});
            // Real saved payload and original loader, in this disposable context only.
            const loaded=await p.evaluate(()=>{
                PixelWorld.capturePosition();saveGame();const before=PixelWorld.getSnapshot();loadGame();
                return {before,after:PixelWorld.getSnapshot(),hidden:getComputedStyle(document.getElementById('app-root')).display==='none'};
            });
            check(loaded.after.active&&loaded.hidden,name+' ordinary load enters map synchronously without legacy HUD paint');
            check(JSON.stringify(loaded.before.position)===JSON.stringify(loaded.after.position)&&loaded.before.mapId===loaded.after.mapId,name+' saved location preserved');
            await p.reload();
            await p.evaluate(()=>{window.watchLegacyHud=true;});
            await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
            await p.waitForTimeout(100);
            check(await p.evaluate(()=>legacyHudFrames===0),name+' actual load button after reload paints zero legacy HUD frames');
            await p.setViewportSize({width:height,height:width});
            await p.waitForTimeout(100);
            check(await p.evaluate(()=>{const c=document.getElementById('pw-labels'),r=c.getBoundingClientRect();return c.width===Math.round(r.width*devicePixelRatio)&&c.height===Math.round(r.height*devicePixelRatio);}),name+' resize keeps text backing store aligned');
            await p.setViewportSize({width,height});await p.waitForTimeout(100);
            // Exercise a real offline settlement; its computation/claim remains the existing game flow.
            await p.evaluate(()=>{
                const value=JSON.parse(storage.getItem(SAVE_KEY));
                value.offline.lastOnlineTime=Date.now()-3600000;
                storage.setItem(SAVE_KEY,JSON.stringify(value));loadGame();
            });
            await p.waitForTimeout(100);
            check(await p.evaluate(()=>PixelWorld.active&&!PixelJourney.active&&!!gameState.offline.pendingRewards),name+' offline rewards stay pending while map is usable');
            await visitService(p,'offline');
            check(await p.locator('#pj-panel').isVisible(),name+' offline reward confirmation accessible at inn');
            check(await p.evaluate(()=>PixelWorld.active&&getComputedStyle(document.getElementById('app-root')).display==='none'),name+' offline settlement hides legacy HUD until confirmation');
            check(await p.evaluate(()=>document.querySelector('meta[name="viewport"]').content==='width=device-width, initial-scale=1.0'),name+' settlement uses device viewport');
            check(await p.evaluate(()=>{const r=document.querySelector('#pj-panel').getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.height<=innerHeight;}),name+' offline confirmation fits viewport and can scroll');
            await p.screenshot({path:path.join(out,'offline-'+name+'.png')});
            const gold=await p.evaluate(()=>gameState.player.gold);
            await p.keyboard.press('Escape');
            await p.waitForFunction(()=>window.PixelWorld?.active);
            check(await p.evaluate(g=>gameState.player.gold===g,gold),name+' closing settlement does not award twice');
            check(await p.locator('#pw-leave').count()===0,name+' map has no legacy interface navigation');
            await c.close();console.log(name+' passed');
        }
        check(!errors.length,'no browser runtime errors');
        fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
        console.log('PASS text/entry: '+results.length+' checks');
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
