'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
(async()=>{
    const browser=await chromium.launch();
    try{
        const p=await browser.newPage({viewport:{width:1440,height:900}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await fresh(p);
        await field(p);
        await p.evaluate(()=>{
            window.mapFrames=0;
            const canvas=document.querySelector('#pw-labels').getContext('2d');
            const clear=canvas.clearRect.bind(canvas);
            canvas.clearRect=(...args)=>{mapFrames++;clear(...args);};
            gameState.player.hp=gameState.player.maxHp=1e6;
            gameState.player.ap=50;
            gameState.player.speed=300;
            window.normalFrames=new Map();
            const render=SkillVfxDistinctRenderer.draw;
            SkillVfxDistinctRenderer.draw=(ctx,effect,phase,sources)=>{
                render(ctx,effect,phase,sources);
                if(effect.key==='normal/class/guardian'){
                    normalFrames.set(ctx.canvas,{effect,phase,sources});
                }
            };
            const decode=window.createImageBitmap.bind(window);
            window.createImageBitmap=async(blob,...args)=>{
                const image=await decode(blob,...args);
                if(blob instanceof Blob&&blob.type==='image/webp'&&image.width===2048){
                    (window.decoded??=[]).push(image);
                }
                return image;
            };
            if(!PixelBattle.encounter())throw Error('field encounter');
        });
        const attack=p.locator('[data-command=attack]');
        for(let i=0;i<80&&await attack.isDisabled();i++)await p.clock.runFor(100);
        assert(await attack.isEnabled());
        for(const [width,height] of [[1440,900],[1920,1080],[1920,500],[390,844],[844,390],[1440,900]]){
            await p.setViewportSize({width,height});
            await p.clock.runFor(80);
            await p.evaluate(()=>{window.mapFrames=0;});
            await p.clock.runFor(100);
            const stats=await p.evaluate(()=>{
                const panel=document.querySelector('#pb-screen');
                return {frames:mapFrames,width:panel.getBoundingClientRect().width,
                    blur:getComputedStyle(panel,'::backdrop').backdropFilter};
            });
            assert.equal(stats.frames>0,stats.width<width,JSON.stringify({width,...stats}));
            assert.equal(stats.blur==='none',stats.width>=width);
        }
        await p.evaluate(()=>{
            window.points=[];
            const ctx=document.querySelector('.pb-vfx-canvas').getContext('2d');
            const draw=ctx.drawImage.bind(ctx);
            ctx.drawImage=(img,...args)=>{
                if(normalFrames.has(img)&&PixelATB.current?.move?.resolved)window.usedNormal=true;
                if(img.src?.endsWith('/atb/2x/motion-0.webp')&&PixelATB.current?.move){
                    const atb=PixelATB.current,move=atb.move;
                    points.push({x:args[4],age:atb.age,hit:move.resolved});
                }
                draw(img,...args);
            };
        });
        await attack.click();
        await p.clock.runFor(600);
        const points=await p.evaluate(()=>window.points);
        const approach=points.filter(row=>!row.hit&&row.age>=200);
        const positions=new Set(approach.map(row=>row.x));
        assert(positions.size>new Set(approach.map(row=>row.age)).size,'intermediate poses between simulation steps');
        assert(points.some(row=>row.hit),'actual contact reached');
        assert(approach.every((row,i)=>!i||row.x>=approach[i-1].x),'no backwards jitter');
        await p.waitForFunction(()=>window.usedNormal&&PixelBattleVfx.lastEffect?.key===PixelBattleVfx.resolve({kind:'normal'}).key);
        const diff=await p.evaluate(async()=>{
            if(normalFrames.size!==16)throw Error('Expected 16 prepared frames, got '+normalFrames.size);
            const sample=document.createElement('canvas');
            sample.width=sample.height=1024;
            const ink=sample.getContext('2d',{willReadFrequently:true});
            let i=0;
            for(const [layer,{effect,phase,sources}] of [...normalFrames]){
                if(layer.width!==1024||layer.height!==1024||phase!==(i++ + .5)/16)throw Error('Wrong normal attack frame');
                SkillVfxDistinctRenderer.draw(ink,effect,phase,sources);
                const actual=layer.getContext('2d').getImageData(0,0,1024,1024).data;
                const expected=ink.getImageData(0,0,1024,1024).data;
                if(!actual.every((v,j)=>v===expected[j]))throw Error('Attack frame mismatch '+i);
            }
            const ref=new Image();
            ref.src=PixelBattleVfx.resolve({kind:'normal'}).atlas;
            await ref.decode();

            const canvas=document.createElement('canvas');
            canvas.width=ref.naturalWidth;canvas.height=ref.naturalHeight;
            const ctx=canvas.getContext('2d',{willReadFrequently:true});
            function render(image){
                ctx.fillStyle='#081e23';
                ctx.fillRect(0,0,canvas.width,canvas.height);
                ctx.drawImage(image,0,0);
                return ctx.getImageData(0,0,canvas.width,canvas.height).data;
            }
            const a=render(ref);
            return decoded.some(image=>render(image).every((v,j)=>v===a[j]))?0:1;
        });
        assert.equal(diff,0,'all frames of the decoded attack atlas match the image source');
        await p.getByRole('button',{name:'認輸回村',exact:true}).click();
        await p.getByRole('button',{name:'確認認輸',exact:true}).click();
        await p.clock.runFor(100);
        assert(await p.evaluate(()=>PixelBattle.phase==='result'&&mapFrames>0&&!PixelBattleVfx.active));
        assert.deepEqual(errors,[]);
        console.log('PASS',positions.size,'approach positions, viewport occlusion and map resume');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
