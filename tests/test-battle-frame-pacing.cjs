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
            // 有些敵人自帶護盾，會把新手的一擊完全吸收；開戰前換上夠強的武器。
            gameState.player.equipment.weapon={id:'pacing-qa',name:'試劍',type:'weapon',level:1,rarity:'common',atk:1000};
            recalculateStats();
            gameState.player.hp=gameState.player.maxHp=1e6;
            gameState.player.ap=50;
            gameState.player.speed=300;
            // 閃避時本來就不畫命中特效；固定讓這一擊打中且不會打倒敵人。
            const make=generateEnemy;
            generateEnemy=(...args)=>{generateEnemy=make;return Object.assign(make(...args),{hp:5000,maxHp:5000,dodge:0,affixes:[],affixEffects:{}});};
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
            // 記下主角每一次實際畫出的位置。
            window.points=[];window.strikes=[];window.blow=null;
            // 只量按下的這一擊；電腦忙時同一段時間可能已經進到下一個動作。
            const mine=()=>{const move=PixelATB.current?.move;if(!blow&&move?.actor==='player')blow=move;return !!move&&move===blow;};
            const strike=PixelNormalArt.drawPlayer;
            const watch=(owner,key,who)=>{
                const draw=owner[key];
                const wrapped=(ctx,id,frame,x,...rest)=>{
                    const drawn=draw(ctx,id,frame,x,...rest),atb=PixelATB.current;
                    if(drawn&&id===who&&mine())points.push({x,age:atb.age,hit:atb.move.resolved});
                    return drawn;
                };
                return {...owner,[key]:wrapped};
            };
            // 穿著裝備時由換裝圖繪製，沒有裝備時由動作圖繪製。
            window.PixelBattleMotion=watch(PixelBattleMotion,'sprite','guardian');
            window.PixelWardrobe=watch(PixelWardrobe,'battle',gameState.player.class);
            // 普攻特效：同樣的參數另外畫到空白畫布，數實際畫出的像素。
            PixelNormalArt.drawPlayer=(ctx,art,age,...rest)=>{
                strike(ctx,art,age,...rest);
                if(!mine())return;
                const c=document.createElement('canvas');c.width=ctx.canvas.width;c.height=ctx.canvas.height;
                const ink=c.getContext('2d',{willReadFrequently:true});
                strike(ink,art,age,...rest);
                const d=ink.getImageData(0,0,c.width,c.height).data;let n=0;
                for(let i=3;i<d.length;i+=4)if(d[i]>16)n++;
                strikes.push({age,hit:!!PixelATB.current?.move?.resolved,hurt:!!PixelATB.current?.move?.hurtEnemy,ink:n});
            };
        });
        await attack.click();
        await p.clock.runFor(600);
        const points=await p.evaluate(()=>window.points);
        const approach=points.filter(row=>!row.hit&&row.age>=200);
        const positions=new Set(approach.map(row=>row.x));
        assert(positions.size>new Set(approach.map(row=>row.age)).size,'intermediate poses between simulation steps');
        assert(points.some(row=>row.hit),'actual contact reached');
        assert(approach.every((row,i)=>!i||row.x>=approach[i-1].x),'no backwards jitter '+JSON.stringify(approach));
        const blow=await p.evaluate(()=>JSON.stringify({kind:window.blow?.command.kind,resolved:window.blow?.resolved,hurt:window.blow?.hurtEnemy,log:[...document.querySelectorAll('#pb-screen li')].slice(-4).map(n=>n.textContent)}));
        assert(JSON.parse(blow).hurt,'the attack lands '+blow);
        const strikes=await p.evaluate(()=>window.strikes),landed=strikes.filter(row=>row.hit&&row.ink>200);
        assert(new Set(landed.map(row=>row.age)).size>=3,'normal attack art is drawn across several frames after contact '+JSON.stringify(strikes.slice(-6)));
        await p.getByRole('button',{name:'認輸回村',exact:true}).click();
        await p.getByRole('button',{name:'確認認輸',exact:true}).click();
        await p.clock.runFor(100);
        assert(await p.evaluate(()=>PixelBattle.phase==='result'&&mapFrames>0&&!PixelBattleVfx.active));
        assert.deepEqual(errors,[]);
        console.log('PASS',positions.size,'approach positions, viewport occlusion and map resume');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
