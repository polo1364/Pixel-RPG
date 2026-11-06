'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
    const browser=await chromium.launch({headless:true});
    try {
        const page=await browser.newPage({viewport:{width:1200,height:1400},deviceScaleFactor:1});
        await page.goto('http://127.0.0.1:8322',{waitUntil:'load'});
        await page.evaluate(async()=>{
            document.querySelectorAll('style,link[rel="stylesheet"]').forEach(node=>node.remove());
            document.body.className='';document.body.style.cssText='margin:0;padding:24px;display:block;width:1200px;height:auto;background:#12271f;color:#e8dba9;overflow:auto;font:18px sans-serif';
            const section=document.createElement('section');section.id='character-gallery';section.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:16px';
            for(const art of Object.values(PixelCharacterArt.catalog)) {
                const card=document.createElement('article');card.style.cssText='padding:16px;background:#203b2c;border:1px solid #758865;text-align:center';
                const heading=document.createElement('h2');heading.textContent=art.name;heading.style.cssText='font:20px sans-serif;color:#e8dba9;margin:0 0 8px';
                const portrait=new Image();portrait.src=art.portrait;await portrait.decode();portrait.style.cssText='display:block;width:160px;height:192px;image-rendering:pixelated;margin:auto';
                const sheet=new Image();sheet.src=art.sheet;await sheet.decode();sheet.style.cssText='display:block;width:256px;height:256px;image-rendering:pixelated;margin:auto;background:#173023';
                card.append(heading,portrait,sheet);section.append(card);
            }
            document.body.replaceChildren(section);
        });
        const output=path.resolve(__dirname,'../tmp/phase1-qa');fs.mkdirSync(output,{recursive:true});
        await page.locator('#character-gallery').screenshot({path:path.join(output,'nine-character-roster.png')});
        console.log('Saved nine-character-roster.png from actual delivered portrait and sprite assets');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
