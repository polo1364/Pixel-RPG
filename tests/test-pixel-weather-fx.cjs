'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ids = Object.keys(require('../js/pixel-battle-backgrounds.js').regions);
(async()=>{
    const browser=await chromium.launch();
    try {
        for(const width of [1440,390]){
            const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390});
            await page.addScriptTag({path:require.resolve('../js/pixel-weather-fx.js')});
            const checks=await page.evaluate(ids=>{
                const canvas=document.createElement('canvas');
                canvas.width=screen.width;canvas.height=420;
                const ctx=canvas.getContext('2d',{willReadFrequently:true});
                const render=(id,period,weather,time,seconds)=>{
                    ctx.clearRect(0,0,canvas.width,canvas.height);
                    PixelWeatherFx.draw(ctx,id,canvas.width,420,time,120,200,{x:5,y:6},{scene:{period,weather},seconds});
                    if(ctx.globalAlpha!==1||ctx.getTransform().d!==1)throw Error('Leaked canvas state');
                    return canvas.toDataURL();
                };
                let count=0;
                for(const id of ids){
                    const frames=new Set();
                    for(const period of ['dawn','day','dusk','night']){
                        for(const weather of ['clear','rain','storm','snow','blizzard','fog','gale','embers','meteors','petals','ghostfire','aurora']){
                            frames.add(render(id,period,weather,1000,9.5));
                        }
                    }
                    if(frames.size!==48)throw Error('Indistinguishable scenes '+id);
                    count+=frames.size;
                }
                const still=render(ids[0],'night','storm',1000,8);
                if(still===render(ids[0],'night','storm',1000,9.5))throw Error('Missing lightning');
                if(still===render(ids[0],'night','storm',2000,8))throw Error('Missing motion');
                for(const kind of ['snow','blizzard','gale','embers','meteors','petals','ghostfire','aurora','fog'])if(render(ids[0],'day',kind,1000)===render(ids[0],'day',kind,2400))throw Error('Still flakes '+kind);
                window.PixelSettings={reducedMotion:()=>true,getSnapshot:()=>({quality:'eco'})};
                if(render(ids[0],'night','storm',1000,8)!==render(ids[0],'night','storm',2000,9.5))
                    throw Error('Motion or lightning in reduced mode');
                return count;
            },ids);
            assert.equal(checks,480);
            console.log('PASS',width,checks,'weather scenes, lightning timing and reduced motion');
            await page.close();
        }
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
