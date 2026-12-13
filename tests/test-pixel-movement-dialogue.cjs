'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), {installActorCapture} = require('./pixel-actor-capture.cjs');
const out = path.resolve(__dirname, '../tmp/movement-dialogue-qa');
fs.mkdirSync(out, {recursive:true});
const results = [], errors = [];
function check(value, message) {assert.ok(value, message); results.push(message);}
async function state(p) {return p.evaluate(() => PixelWorld.getSnapshot());}
async function setup(p) {
    if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');
    await p.click('#new-game-btn'); await p.fill('#character-name', '移動對話隔離');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
    await p.click('#confirm-character-btn'); await p.getByText('方案一', {exact:true}).click();
    await p.click('#confirm-skill-btn'); await p.waitForFunction(() => window.PixelWorld?.active);
    // The innkeeper now works inside the inn: start two tiles to her right so a short walk left reaches her.
    await p.evaluate(() => { const home=PixelNPCData.location('innkeeper','village'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(home),c),n=PixelLife.npcs(home).find(n=>n.id==='innkeeper'); const position=[2,-2].map(dx=>({x:(n.x+.5)*32+dx*32,y:(n.y+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&D.canStand(m,v.x-32,v.y)); PixelWorld.leave(); gameState.pixelWorld={version:1,mapId:home,position,facing:'left',spawnId:'village'}; PixelWorld.enter(); });
    await p.bringToFront(); await p.locator('#pw-canvas').focus();
}
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [label,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]) {
            const context = await browser.newContext({viewport:{width,height},isMobile:label!=='desktop',hasTouch:label!=='desktop'});
            const p = await context.newPage(); p.on('pageerror', e => errors.push(e.message));
            await setup(p);
            if (label === 'desktop') {
                // Real timers: hidden log insertions must not start the transform/reinsert feedback loop.
                await p.evaluate(() => {
                    const log = document.querySelector('#battle-log .log-content');
                    window.testLog = document.createElement('div'); testLog.className = 'log-entry'; testLog.textContent = '隔離日誌測試';
                    log.append(testLog);
                });
                await p.waitForTimeout(8000);
                check(await p.evaluate(() => gsap.globalTimeline.getChildren().filter(t => t.targets?.().some(n => n.classList?.contains('log-entry'))).length === 0), 'hidden logs have no accumulated GSAP animations after 8 seconds');
                check(await p.evaluate(() => testLog.isConnected && testLog.textContent === '隔離日誌測試'), 'hidden log data preserved');
                // Record actual renderer source/destination rectangles, including the trimmed alpha bounds.
                await p.evaluate(installActorCapture);
                const npc = await p.evaluate(async () => {
                    const D = PixelWorldData, R = PixelWorldRenderer, s = PixelWorld.getSnapshot();
                    const c = D.createCatalog(PixelWorldBridge.sources()), map = D.makeMap(c.get(s.mapId), c);
                    const canvas = document.createElement('canvas'); canvas.width=600; canvas.height=500;
                    const ctx = canvas.getContext('2d'), captured = actorCapture(ctx);
                    const n=PixelLife.npcs(PixelNPCData.location('innkeeper','village')).find(n=>n.id==='innkeeper'), position={x:(n.x+.5)*32,y:(n.y+.5)*32};
                    // The first draw starts loading the NPC sheet; draw again once it has decoded.
                    const scratch=document.createElement('canvas').getContext('2d');R.draw(scratch,map,document.createElement('canvas'),position,{width:600,height:500},{npcs:[n],className:'護法真君',facing:'down'});
                    for(let i=0;i<50;i++){const img=[...document.images].find(im=>im.src.includes(n.art));await new Promise(r=>setTimeout(r,40));if(i>3&&(!img||img.complete))break;}R.draw(scratch,map,document.createElement('canvas'),position,{width:600,height:500},{npcs:[n],className:'護法真君',facing:'down'});
                    const offset=R.draw(ctx,map,document.createElement('canvas'),position,{width:600,height:500},{npcs:[n],className:'護法真君',facing:'down'});
                    // Redrawn residents come from their four-direction sheet; anyone not redrawn still uses their own art.
                    const redrawn=n.spriteFrame&&PixelNpcSheets.people[`${n.art}#${n.spriteFrame.row},${n.spriteFrame.column}`],source=(redrawn?redrawn.sheet:n.art).split('?')[0];
                    return {calls:captured.filter(c=>c.image.src?.split('?')[0].endsWith('/'+source)).map(c=>({bounds:c.bounds,footRow:c.footRow})),foot:Math.round(position.y-offset.y)};
                });
                check(npc.calls.length===1, 'NPC draws once from its own source (redrawn sheet or original art)');
                const rect=npc.calls[0];
                check(rect.bounds.height===48 && rect.footRow===npc.foot-1, 'NPC visible height is 48px with feet on world anchor');
                check(rect.bounds.width>=20 && rect.bounds.width<=32, 'NPC preserves body proportions');
            }
            const before=await state(p);
            if (label==='desktop') {
                await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(240); await p.keyboard.up('ArrowLeft');
            } else {
                const b=await p.locator('[data-direction="left"]').boundingBox(), cdp=await context.newCDPSession(p);
                await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
                await p.waitForTimeout(240); await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            }
            await p.waitForTimeout(80);
            const walked=await state(p), distance=before.position.x-walked.position.x;
            check(distance>15 && distance<55, label+' continuous keyboard/touch movement: '+distance.toFixed(2)+'px');
            check(walked.facing==='left' && !walked.moving && walked.inputCount===0, label+' release stops and retains facing');
            check(walked.nearNpc==='innkeeper', label+' reaches innkeeper');
            await p.screenshot({path:path.join(out,'npc-scale-'+label+'.png')});
            await p.click('#pw-interact');
            check(await p.locator('#pl-service.pl-conversation').isVisible(), label+' opens conversation mode');
            const layout=await p.evaluate(() => {
                const d=document.getElementById('pl-service'),r=d.getBoundingClientRect();
                return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height,scroll:d.scrollWidth,client:d.clientWidth,body:document.documentElement.scrollWidth,width:innerWidth,heightLimit:innerHeight};
            });
            // Short landscape screens use the full-height dialog sheet; taller screens keep the scene above it.
            check((height<=500||layout.y>height*.34) && layout.bottom<=height && layout.x>=0 && layout.right<=width, label+' bottom dialogue keeps upper scene visible');
            check(layout.scroll<=layout.client+1 && layout.body<=width+1, label+' dialogue has no horizontal overflow');
            await p.screenshot({path:path.join(out,'dialogue-'+label+'.png')});
            await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(180); await p.keyboard.up('ArrowLeft');
            check(JSON.stringify((await state(p)).position)===JSON.stringify(walked.position), label+' dialogue blocks movement');
            check(await p.getByRole('button',{name:'繼續交談',exact:true}).evaluate(n=>n===document.activeElement), label+' dialogue action receives focus');
            await p.keyboard.press('Enter');
            for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){
                // The innkeeper now offers several services, so each arrow key must move focus to another choice in the sheet.
                const previous=await p.evaluate(()=>document.activeElement.textContent);await p.keyboard.press(key);
                check(await p.evaluate(prev=>{const a=document.activeElement;return a.tagName==='BUTTON'&&!!a.closest('#pl-service')&&a.textContent!==prev;},previous),label+' '+key+' selects next/previous option');
                const count=await p.evaluate(()=>document.activeElement.parentElement.querySelectorAll('button:not([hidden]):not(:disabled)').length);
                for(let i=1;i<count;i++)await p.keyboard.press(key);
                check(await p.evaluate(prev=>document.activeElement.textContent===prev,previous),label+' '+key+' wraps to first option');
            }
            await p.getByRole('button',{name:'保存進度',exact:true}).click();
            check(await p.waitForFunction(()=>document.querySelector('#pl-feedback')?.innerText==='進度與位置已保存。',null,{timeout:3000}).then(()=>true,()=>false), label+' final dialogue save action works');
            await p.keyboard.press('Escape'); await p.waitForTimeout(150);
            check(!(await state(p)).menuOpen && JSON.stringify((await state(p)).position)===JSON.stringify(walked.position), label+' Escape closes without stale movement');
            await p.click('#pw-menu'); await p.locator('#pw-dialog').getByRole('button',{name:/背包與道具/}).click();
            check(await p.locator('#pj-panel[data-screen=bag]').isVisible() && !await p.locator('#pl-service').isVisible(), label+' inventory opens its native page outside NPC dialogue');
            await p.getByRole('button',{name:'返回地圖',exact:true}).click();
            if (label==='desktop') {
                await p.evaluate(()=>PixelWorld.leave());
                await p.evaluate(() => {window.visibleLog=document.createElement('div');visibleLog.className='log-entry';visibleLog.textContent='可見日誌';document.querySelector('#battle-log .log-content').append(visibleLog);});
                await p.waitForTimeout(40);
                check(await p.evaluate(() => gsap.getTweensOf(visibleLog).length===1), 'visible original interface log still animates once');
                await p.waitForTimeout(500);
                check(await p.evaluate(() => gsap.getTweensOf(visibleLog).length===0 && visibleLog.style.opacity===''), 'visible log animation completes and clears styles');
                await p.evaluate(() => visibleLog.parentElement.append(visibleLog)); await p.waitForTimeout(30);
                check(await p.evaluate(() => gsap.getTweensOf(visibleLog).length===0), 'reinserting same log does not restart animation');
            }
            console.log(label+' passed'); await context.close();
        }
        check(errors.length===0, 'no browser runtime errors');
        fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,note:'Disposable contexts, real keyboard/touch events and timers; no player save accessed.'},null,2));
        console.log('PASS movement/dialogue: '+results.length+' checks');
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
