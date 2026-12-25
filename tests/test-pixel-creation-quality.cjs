'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {catalog} = require('../js/pixel-character-art.js');
const manifest = require('../assets/pixel-characters/creation-portraits.json');
const output = path.resolve(__dirname,'../tmp/creation-quality'); fs.mkdirSync(output,{recursive:true});
const checks = [], errors = [];
const check = (value,label) => {assert.ok(value,label); checks.push(label);};
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [mode,width,height,dpr] of [['desktop',1440,900,1],['desktop-scaled',1440,900,1.25],['mobile',390,844,3],['small',320,568,2],['landscape',844,390,2]]) {
            const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<900,hasTouch:width<900});
            const page = await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
            page.on('response',r=>{if(r.url().includes('/pixel-characters/') && r.status()>=400) errors.push(r.url());});
            await page.goto('http://127.0.0.1:8322'); await page.click('#po-film-skip'); await page.click('#new-game-btn');
            for (const [name,art] of Object.entries(catalog)) {
                await require('./pixel-pager-helpers.cjs').pickClass(page,name);
                const portrait = await page.locator('#po-class-portrait').evaluate(async img => {
                    await img.decode(); return {src:img.getAttribute('src'),width:img.naturalWidth,height:img.naturalHeight,render:getComputedStyle(img).imageRendering};
                });
                check(portrait.src === art.creationPortrait && portrait.width>300 && portrait.height>400,mode+' full-resolution '+name);
                check(portrait.render === 'auto',mode+' illustration downscales without nearest-neighbor detail loss '+name);
            }
            await require('./pixel-pager-helpers.cjs').pickClass(page,'劍仙真君');
            // Short screens keep the walk preview on the class-details tab.
            if(!await page.locator('#po-walk-preview').isVisible()){const tab=page.locator('.po-creation-layout button').filter({hasText:/^職業詳情$/}).first();if(await tab.isVisible())await tab.click();}
            await page.waitForFunction(() => [...document.querySelectorAll('#po-walk-preview canvas')].every(c => {
                const r=c.getBoundingClientRect(); return c.width===Math.round(r.width*devicePixelRatio) && c.height===Math.round(r.height*devicePixelRatio);
            }));
            check(true,mode+' all four preview buffers match physical display pixels');
            const stable = await page.evaluate(async () => {
                const measure=()=>[...document.querySelectorAll('#po-walk-preview canvas')].map(c=>{const r=c.getBoundingClientRect();return [r.width,r.height,c.width,c.height];});
                const before=measure();for(let i=0;i<12;i++)await new Promise(requestAnimationFrame);
                const parent=document.querySelector('#po-walk-preview').getBoundingClientRect();
                return {same:JSON.stringify(before)===JSON.stringify(measure()),fits:measure().every(([w,h])=>w<=parent.width+.1 && h<100)};
            });
            check(stable.same && stable.fits,mode+' preview size remains stable across animation frames and fits grid');
            check(await page.locator('.class-choice-art img').evaluateAll(images=>images.every(img=>{
                const r=img.getBoundingClientRect(),p=img.parentElement.getBoundingClientRect(); return r.height<=p.height+.1 && r.width<=p.width+.1;
            })),mode+' roster images fit without clipping');
            {const tab=page.locator('.po-creation-layout button').filter({hasText:/^名號與職業$/}).first();if(await tab.isVisible())await tab.click();}
            const roster = await page.locator('#class-selection .class-choice-art img').evaluateAll(async (images,manifest)=>Promise.all(images.filter(img=>img.checkVisibility()).map(async img=>{
                await img.decode();const entry=manifest.find(e=>e.file===img.getAttribute('src'));
                const style=getComputedStyle(img),width=parseFloat(style.width),height=parseFloat(style.height);
                const scale=Math.min(width/img.naturalWidth,height/img.naturalHeight);
                return {id:entry.id,boxHeight:height,visibleHeight:entry.crop[3]*scale,contained:style.objectFit==='contain'};
            })),manifest);
            for(const item of roster){
                check(item.visibleHeight>=item.boxHeight*.85 && item.visibleHeight<=item.boxHeight+.5 && item.boxHeight>=36,mode+' roster portrait fills its box '+item.id);
                check(item.contained,mode+' roster preserves portrait proportions '+item.id);
            }
            check(await page.locator('#character-creation').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal overflow');
            await (await page.locator('#po-class-preview').isVisible()?page.locator('#po-class-preview'):page).screenshot({path:path.join(output,mode+'-preview.png')});
            await (await page.locator('#class-selection').isVisible()?page.locator('#class-selection'):page).screenshot({path:path.join(output,mode+'-roster.png')});
            if (mode === 'desktop') {
                const crops = await page.evaluate(async manifest => {
                    const reports=[];
                    for (const entry of manifest) {
                        const source=new Image(),portrait=new Image();source.src=entry.source;portrait.src=entry.file;await Promise.all([source.decode(),portrait.decode()]);
                        const original=document.createElement('canvas'),crop=document.createElement('canvas');
                        original.width=source.width;original.height=source.height;crop.width=portrait.width;crop.height=portrait.height;
                        const a=original.getContext('2d'),b=crop.getContext('2d');a.drawImage(source,0,0);b.drawImage(portrait,0,0);
                        const expected=a.getImageData(...entry.crop).data,actual=b.getImageData(entry.padding,entry.padding,entry.crop[2],entry.crop[3]).data;
                        const full=b.getImageData(0,0,crop.width,crop.height).data;let border=0;
                        for(let y=0;y<crop.height;y++)for(let x=0;x<crop.width;x++)if((x===0||y===0||x===crop.width-1||y===crop.height-1)&&full[(y*crop.width+x)*4+3])border++;
                        reports.push({id:entry.id,same:expected.every((v,i)=>v===actual[i]),border});
                    }return reports;
                },manifest);
                for(const result of crops){check(result.same,result.id+' imported source pixels preserved without resampling');check(result.border===0,result.id+' transparent output margin');}
            }
            await context.close(); console.log('PASS quality '+mode);
        }
        check(errors.length===0,'no browser or portrait HTTP errors: '+errors.join(', '));
        fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({checks,errors},null,2));
        console.log('PASS '+checks.length+' creation quality checks');
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
