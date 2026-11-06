const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const ready=require('../art-source/npc-overhaul/other-sprite-ready.json');
(async()=>{
    const browser=await chromium.launch({headless:true});
    const page=await browser.newPage({viewport:{width:1100,height:1200}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    // Isolated same-origin preview loads the actual crop API, without intro film overlays.
    await page.goto('http://127.0.0.1:8322/art-source/npc-overhaul/other-sprite-ready.json',{waitUntil:'domcontentloaded'});
    await page.addScriptTag({url:'http://127.0.0.1:8322/js/pixel-npc-identities.js'});
    await page.waitForFunction(()=>!!window.PixelNPCIdentities);
    const result=await page.evaluate(async ready=>{
        document.body.replaceChildren();
        document.body.style.cssText='margin:0;background:#c9c2a7;overflow:auto';
        const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=1200;document.body.append(canvas);
        const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
        ctx.fillStyle='#c9c2a7';ctx.fillRect(0,0,1100,1200);
        ctx.fillStyle='#252832';ctx.font='18px sans-serif';ctx.fillText('107 independent NPC frames | visible height 48px | alpha + foot anchors',15,24);
        const images=new Map();
        for(const src of new Set(ready.entries.map(e=>e.spriteAtlas))){const img=new Image();img.src='/'+src;await img.decode();images.set(src,img);}
        const results=[];
        ready.entries.forEach((entry,i)=>{
            const image=images.get(entry.spriteAtlas),frame=PixelNPCIdentities.spriteCrop(entry,image.width,image.height);
            if(!frame||!frame.bounds)throw Error('Invalid crop '+entry.characterId);
            const left=(i%11)*100,top=35+Math.floor(i/11)*115,foot=top+66,x=left+50;
            ctx.fillStyle=i%2?'#c4bda4':'#d2cab1';ctx.fillRect(left+2,top+2,96,108);
            ctx.strokeStyle='#857d66';ctx.beginPath();ctx.moveTo(left+9,foot);ctx.lineTo(left+91,foot);ctx.stroke();
            const {source,bounds}=frame,ratio=48/bounds.height,width=Math.round(bounds.width*ratio);
            ctx.drawImage(image,source.x,source.y,source.width,source.height,x-Math.round(width/2)-(bounds.x-source.x)*ratio,foot-48-(bounds.y-source.y)*ratio,source.width*ratio,source.height*ratio);
            ctx.fillStyle='#303333';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(entry.name,x,top+87,96);
            ctx.font='9px monospace';ctx.fillText(entry.characterId.replace('person-',''),x,top+101,94);
            results.push({characterId:entry.characterId,name:entry.name,source:entry.spriteAtlas,rect:source,bounds,width,height:48,foot});
        });
        return results;
    },ready);
    assert.equal(result.length,107);assert.equal(new Set(result.map(e=>e.characterId)).size,107);assert.deepEqual(errors,[]);
    const output=path.resolve('tmp/npc-overhaul-qa');fs.mkdirSync(output,{recursive:true});
    await page.screenshot({path:path.join(output,'other-107-actors-48px.png'),fullPage:true});
    fs.writeFileSync(path.join(output,'other-107-browser-result.json'),JSON.stringify({total:result.length,pageErrors:errors,frames:result},null,2));
    await browser.close();console.log('PASS 107 decoded frames, valid runtime crops, visible48px heights, zero page errors.');
})().catch(error=>{console.error(error);process.exitCode=1;});
