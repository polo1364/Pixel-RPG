'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// Compare the worker output pixel-for-pixel with live 2x rendering.
(async()=>{
    const browser=await chromium.launch();
    try{
        const page=await browser.newPage();
        await page.goto('http://127.0.0.1:8322/');
        const classes=await page.evaluate(async()=>{
            const {classIds}=await (await fetch('assets/battles/skill-preview/catalog.json')).json();
            return classIds;
        });
        assert.equal(classes.length,9);
        for(const id of classes){
            const checked=await page.evaluate(async id=>{
                const base='assets/battles/skill-preview/';
                const {effects}=await (await fetch(base+'catalog.json')).json();
                const skills=effects.filter(e=>e.key.startsWith('class/'+id+'/'));
                const effect=skills.find(e=>!e.lifecycle);
                const passive=skills.find(e=>e.lifecycle);
                if(!passive||!effect||passive.family!==effect.family)throw Error('Unexpected materials '+id);
                const source=await createImageBitmap(await (await fetch(base+'sources/'+effect.family+'.webp')).blob());
                const worker=new Worker('js/pixel-ultimate-worker.js');
                const surface=()=>new OffscreenCanvas(1024,1024).getContext('2d',{willReadFrequently:true});
                const expected=surface(),actual=surface();
                const pixels=c=>new Uint32Array(c.getImageData(0,0,1024,1024).data.buffer);
                try{
                    return await new Promise((resolve,reject)=>{
                        let n=0;
                        const timeout=setTimeout(()=>reject(Error('Missing frame '+n)),15000);
                        worker.onerror=e=>reject(Error(e.message));
                        worker.onmessage=({data})=>{
                            try{
                                if(data?.width!==1024||data.height!==1024)throw Error('Expected 2x bitmap');
                                const skill=n<16?passive:effect;
                                SkillVfxDistinctRenderer.draw(expected,skill,(n%16+.5)/16,{[effect.family]:source});
                                actual.clearRect(0,0,1024,1024);
                                actual.drawImage(data,0,0);
                                data.close();
                                const a=pixels(expected),b=pixels(actual);
                                for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error(skill.id+' frame '+n+' pixel '+i);
                                if(++n===32){clearTimeout(timeout);resolve(n);}
                            }catch(e){reject(e);}
                        };
                        worker.postMessage({effect,passive});
                    });
                }finally{worker.terminate();source.close();}
            },id);
            assert.equal(checked,32);
            console.log('PASS',id,'16 ultimate + 16 passive frames at 1024x1024');
        }
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
