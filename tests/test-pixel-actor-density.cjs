'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');

(async()=>{
    const browser=await chromium.launch();
    try{
        const page=await browser.newPage({viewport:{width:1424,height:915}});
        await fresh(page,'靈智真君');
        await page.evaluate(()=>{
            PixelWorld.leave();
            const n=PixelLife.npcs('village').find(a=>a.id==='parcel-carrier');
            gameState.pixelWorld={version:1,mapId:'village',position:{x:(n.x-1)*32,y:(n.y+.5)*32},facing:'down',spawnId:'village'};
            window.drawnSheets=new Set();
            const draw=PixelActorStyle.drawDetailed;
            PixelActorStyle.drawDetailed=(...args)=>{
                const drawn=draw(...args);
                if(drawn)drawnSheets.add(args[1]);
                return drawn;
            };
            PixelWorld.enter();
        });
        for(const [width,height] of [[1424,915],[390,844]]){
            await page.setViewportSize({width,height});
            await page.evaluate(()=>drawnSheets.clear());
            for(let i=0;i<6;i++){
                await page.clock.runFor(100);
                await page.waitForTimeout(150);
            }
            const sheets=await page.evaluate(()=>[...drawnSheets]);
            console.log(width,sheets);
            await page.screenshot({path:'tmp/actor-density-'+width+'.png'});
            assert(sheets.some(s=>s.endsWith('spirit-walk.png')));
            assert(sheets.some(s=>s.endsWith('map-030.png')));
            assert(sheets.some(s=>s.endsWith('animal-01.png')));
        }
        await page.clock.resume();
        const counts=await page.evaluate(async()=>{
            const canvas=document.createElement('canvas');
            canvas.width=320;canvas.height=240;
            const ctx=canvas.getContext('2d',{willReadFrequently:true});
            ctx.scale(2,2);
            let animals=0,rides=0;
            for(const {sheet,row,unit} of Object.values(PixelNpcSheets.people).filter(p=>p.unit)){
                for(let col=0;col<8;col++){
                    ctx.clearRect(0,0,160,120);
                    let loaded=false;
                    for(let i=0;i<100&&!loaded;i++){
                        loaded=PixelActorStyle.drawDetailed(ctx,sheet,col,row,80,100,32,unit);
                        if(!loaded)await new Promise(resolve=>requestAnimationFrame(resolve));
                    }
                    const pixels=ctx.getImageData(0,0,320,240).data;
                    if(!loaded||!pixels.some((v,i)=>i%4===3&&v>128))throw Error(sheet+' '+row+' '+col);
                    animals++;
                }
            }
            const draw=ctx.drawImage.bind(ctx),calls=[];
            ctx.drawImage=(img,...args)=>{calls.push([img.src,...args]);draw(img,...args);};
            for(const {name} of Object.values(PixelCharacterArt.catalog))for(const id of ['horse','beast','sword']){
                if(!await PixelMountArt.ready(id,name))throw Error(id);
                for(const dir of PixelCharacterArt.directions)for(const time of [0,.01,.14]){
                    for(const scale of [1,2]){
                        ctx.setTransform(scale,0,0,scale,0,0);
                        PixelMountArt.draw(ctx,id,name,80,100,dir,time,time>0);
                    }
                    const n=dir==='down'&&id!=='sword'?3:2;
                    if(calls.length!==2*n)throw Error(name+' '+id);
                    // 這三個職業的低清晰度御劍圖，腳下已畫著一把劍，要裁到 38 高；高清晰度圖沒有，用完整的 48。
                    const baked=id==='sword'&&['guardian','dao','sword'].includes(PixelCharacterArt.get(name).id);
                    for(let i=0;i<n;i++){
                        const [url,...args]=calls[i+n];
                        if(!url.includes('/actors-2x/')||args.some((v,k)=>k===3&&baked&&i===1?calls[i][4]!==38||v!==96:v!==calls[i][k+1]*(k<4?2:1)))
                            throw Error(name+' '+id+' '+dir+' '+time);
                    }
                    calls.length=0;
                    rides++;
                }
            }
            return {animals,rides};
        });
        console.log(counts);
        assert.deepEqual(counts,{animals:96,rides:324});
        const result=await page.evaluate(async()=>{
            const sheets=[...Object.values(PixelCharacterArt.catalog).map(a=>a.sheet),
                ...new Set(Object.values(PixelNpcSheets.people).filter(p=>!p.unit).map(p=>p.sheet))];
            const canvas=document.createElement('canvas');
            canvas.width=canvas.height=144;
            const ctx=canvas.getContext('2d',{willReadFrequently:true});
            ctx.scale(2,2);
            const bounds={};
            for(const sheet of sheets){
                const npc=sheet.includes('map-');
                for(let i=0;i<100&&!PixelActorStyle.drawDetailed(ctx,sheet,0,0,36,60,48);i++)
                    await new Promise(resolve=>requestAnimationFrame(resolve));
                for(let row=0;row<(npc?6:4);row++)for(let col=0;col<(npc?8:5);col++){
                    ctx.clearRect(0,0,72,72);
                    if(!PixelActorStyle.drawDetailed(ctx,sheet,col,row,36,60,48))throw Error(sheet);
                    const pixels=ctx.getImageData(0,0,144,144).data;
                    let top=144,bottom=-1;
                    for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
                        const y=Math.floor(i/(144*4));
                        top=Math.min(top,y);bottom=Math.max(bottom,y);
                    }
                    const key=top+'-'+bottom;
                    bounds[key]=(bounds[key]||0)+1;
                }
            }
            return bounds;
        });
        console.log(result);
        assert.deepEqual(result,{'24-119':2004});
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
