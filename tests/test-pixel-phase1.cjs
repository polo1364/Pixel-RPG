'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {navigate, snapshot, held} = require('./test-pixel-world-browser.cjs');
const {catalog, frame} = require('../js/pixel-character-art.js');
const output = path.resolve(__dirname, '../tmp/phase1-qa');
let checks=0;
function check(value, label) {assert.ok(value,label);checks++;}
(async()=>{
    fs.mkdirSync(output,{recursive:true});
    const browser=await chromium.launch({headless:true});
    const errors=[],http=[];
    try {
        for(const [i,art] of Object.values(catalog).entries()) {
            const context=await browser.newContext({viewport:{width:1440,height:900}});
            const page=await context.newPage();
            page.on('pageerror',e=>errors.push(e.message));
            page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322')&&r.status()>=400)http.push(r.url());});
            if(!page.__openingSkip){page.__openingSkip=true;await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());}await page.goto('http://127.0.0.1:8322',{waitUntil:'load'});
            await page.click('#new-game-btn');await page.fill('#character-name',`驗收${art.name}`);
            await require('./pixel-pager-helpers.cjs').pickClass(page,art.name);
            check(await page.locator('#po-walk-preview .po-walk-direction').count()===4,`${art.name}: four direction previews`);
            {
                await page.evaluate(name=>PixelCharacterArt.sprite(name).decode(),art.name);
                const columns=await page.evaluate(name=>new Promise(resolve=>{
                    const draw=PixelCharacterArt.draw,seen=new Set();
                    PixelCharacterArt.draw=function(ctx,...args){
                        const result=draw(ctx,...args);
                        if(ctx.canvas.classList.contains('po-walk-direction')&&args[0]===name&&args[3]==='down'){
                            seen.add(PixelCharacterArt.frame(args[3],args[4],args[5],name).column);
                        }
                        return result;
                    };
                    setTimeout(()=>{PixelCharacterArt.draw=draw;resolve([...seen]);},650);
                }),art.name);
                check(art.walkCycle.every(column=>columns.includes(column)),`${art.name}: creation preview uses shared game gait`);
            }
            if(i===0)await page.screenshot({path:path.join(output,'creation-desktop.png')});
            await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');
            await page.waitForFunction(()=>window.PixelWorld?.active);
            await page.evaluate(()=>PixelCharacterArt.sprite(gameState.player.class).decode());
            await page.clock.install();
            await page.bringToFront(); await page.locator('#pw-canvas').focus(); await page.clock.runFor(64);
            check((await snapshot(page)).mapId==='village',`${art.name}: village birth`);
            check((await snapshot(page)).className===art.name,`${art.name}: own appearance selected`);
            const assets=await page.evaluate(async name=>{
                const art=PixelCharacterArt.get(name),img=PixelCharacterArt.sprite(name);
                const canvas=document.createElement('canvas');canvas.width=art.columns*64;canvas.height=256;
                const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
                const frames=[];
                for(let row=0;row<4;row++)for(let col=0;col<art.columns;col++) {
                    const data=ctx.getImageData(col*64,row*64,64,64).data;
                    let pixels=0,bottom=-1,edge=0,hash=2166136261;
                    for(let y=0;y<64;y++)for(let x=0;x<64;x++) {
                        const p=(y*64+x)*4;hash=Math.imul(hash^data[p]^data[p+1]^data[p+2]^data[p+3],16777619);
                        if(data[p+3]>=128){pixels++;bottom=Math.max(bottom,y);if(x===0||x===63||y===0||y===63)edge++;}
                    }
                    frames.push({pixels,bottom,edge,hash});
                }
                const portrait=new Image();portrait.src=art.portrait;await portrait.decode();
                return {sheet:[img.width,img.height],portrait:[portrait.width,portrait.height],frames};
            },art.name);
            check(assets.sheet.join(',')===`${art.columns*64},256`,`${art.name}: ${art.columns*4} x 64px cells`);
            check(assets.portrait.join(',')==='160,192',`${art.name}: portrait loaded`);
            assets.frames.forEach((f,n)=>check(f.pixels>150&&f.bottom<=55&&f.bottom>=53&&f.edge===0,`${art.name}: frame ${n} not empty, aligned feet, no clipping`));
            for(let row=0;row<4;row++)check(new Set(assets.frames.slice(row*art.columns,(row+1)*art.columns).map(f=>f.hash)).size===art.columns,`${art.name}: distinct poses row ${row}`);
            for(const [key,dir] of [['ArrowRight','right'],['ArrowDown','down'],['ArrowLeft','left'],['ArrowUp','up']]) {
                await page.keyboard.down(key);await page.clock.runFor(160);
                check((await snapshot(page)).facing===dir,`${art.name}: ${dir} facing ${JSON.stringify(await snapshot(page))}, focus=${await page.evaluate(()=>document.hasFocus())}`);
                check((await snapshot(page)).moving && (await snapshot(page)).animationFrame.column>0,`${art.name}: walking ${dir}`);
                await page.keyboard.up(key);await page.clock.runFor(32);
                check((await snapshot(page)).facing===dir && !(await snapshot(page)).moving && (await snapshot(page)).animationFrame.column===0,`${art.name}: idle keeps ${dir}`);
            }
            if(i===5) {
                await page.screenshot({path:path.join(output,'village-desktop.png')});
                const resources=await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,ap:gameState.player.ap,inventory:gameState.inventory,region:gameState.region}));
                await navigate(page,'gate');await page.keyboard.press('e');
                check((await snapshot(page)).mapId==='azure_foothills','village to foothills');
                await page.screenshot({path:path.join(output,'foothills-return-gate.png')});
                await navigate(page,'village');await page.keyboard.press('e');
                check((await snapshot(page)).mapId==='village','foothills to village');
                await page.clock.runFor(1000);
                check((await snapshot(page)).mapId==='village','no automatic portal bounce');
                check(resources===await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,ap:gameState.player.ap,inventory:gameState.inventory,region:gameState.region})),'walking never mutates progression or resources');
                await require('./pixel-service-test-helpers.cjs').visitService(page,'atlas');check(await page.getByRole('button',{name:'青禾村',exact:true}).count()===1,'overview village pin');
                await page.screenshot({path:path.join(output,'overview-village.png')});await page.click('#pw-close-dialog');
            }
            await context.close();
        }
        const phoneContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
        const phone=await phoneContext.newPage();
        phone.on('pageerror',e=>errors.push(e.message));
        if(!phone.__openingSkip){phone.__openingSkip=true;await phone.addLocatorHandler(phone.locator('#pixel-opening[open]'),()=>phone.locator('#po-film-skip').click());}await phone.goto('http://127.0.0.1:8322',{waitUntil:'load'});
        await phone.tap('#new-game-btn');await phone.fill('#character-name','手機驗收');
        await phone.getByRole('button',{name:'劍仙真君',exact:true}).tap();
        await phone.locator('#character-creation').evaluate(el=>el.scrollTop=0);
        await phone.screenshot({path:path.join(output,'creation-mobile.png')});
        check(await phone.evaluate(()=>document.querySelector('#class-selection').getBoundingClientRect().right<=390),'mobile creation fits');
        await phone.tap('#confirm-character-btn');await phone.getByText('方案一',{exact:true}).tap();await phone.tap('#confirm-skill-btn');
        await phone.waitForFunction(()=>window.PixelWorld?.active);await phone.evaluate(()=>PixelCharacterArt.sprite(gameState.player.class).decode());await phone.clock.install();
        for(const view of [{width:390,height:844},{width:844,height:390}]) {
            await phone.setViewportSize(view);await phone.clock.runFor(64);
            const p=await snapshot(phone),box=await phone.locator('[data-direction=right]').boundingBox();
            const cdp=await phoneContext.newCDPSession(phone);
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await phone.clock.runFor(160);
            check((await snapshot(phone)).facing==='right'&&(await snapshot(phone)).position.x>p.position.x,'touch moves and faces right');
            await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await phone.clock.runFor(32);
            check(!(await snapshot(phone)).moving&&(await snapshot(phone)).inputCount===0,'touch cancel stops animation');
            await phone.screenshot({path:path.join(output,`village-mobile-${view.width===390?'portrait':'landscape'}.png`)});
            await cdp.detach();
        }
        await phoneContext.close();
        check(frame('left',.2,false).column===0,'idle pure animation rule');
        check(errors.length===0,`runtime errors ${errors}`);check(http.length===0,`HTTP errors ${http}`);
        fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({checks,errors,http,note:'Isolated browser contexts. No player save accessed. Phase 1 only.'},null,2));
        console.log(`PASS phase 1: ${checks} checks; nine classes, assets, animation, village portals, desktop/mobile`);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
