'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

// Compare the actual 2x title drawn by the entrance with the synchronous fallback.
(async()=>{
    const browser=await chromium.launch();
    try{
        const page=await browser.newPage();
        await page.goto('http://127.0.0.1:8322/');
        const checked=await page.evaluate(async()=>{
            const c=document.createElement('canvas').getContext('2d');
            c.scale(2,2);
            let title;
            c.drawImage=img=>{title=img;};
            const ids=Object.keys(PixelBossVfx.styles);
            for(const id of ids){
                const intro={id,name:PixelMonsterArt.get(id).name,duration:2400};
                PixelBossVfx.entrance(c,intro,600,1424,687);
                const {width,height}=title;
                const expected=title.getContext('2d').getImageData(0,0,width,height).data;
                const worker=new Worker('js/pixel-boss-vfx.js');
                const image=await new Promise((resolve,reject)=>{
                    const timer=setTimeout(()=>reject(Error('Missing title '+id)),5000);
                    worker.onmessage=e=>{clearTimeout(timer);resolve(e.data.image);};
                    worker.onerror=e=>reject(Error(e.message));
                    const region=PixelBattleBackgrounds.regions[PixelMonsterArt.get(id).groupId];
                    worker.postMessage({...intro,region,font:88,ratio:2});
                });
                if(image.width!==width||image.height!==height)throw Error('Title dimensions '+id);
                const copy=new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true});
                copy.drawImage(image,0,0);
                image.close();
                const actual=copy.getImageData(0,0,width,height).data;
                for(let i=0;i<expected.length;i++)if(expected[i]!==actual[i])throw Error('Title mismatch '+id+' at '+i);
            }
            return ids.length;
        });
        assert.equal(checked,10);
        console.log(checked+' boss titles match at 2x');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
