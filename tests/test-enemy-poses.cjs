'use strict';
const assert=require('node:assert/strict');
const sharp=require('sharp'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {fixtures,catalog}=require('./pixel-monster-art-fixtures.cjs');
const partial=process.argv.includes('--partial');
(async()=>{
 const browser=await chromium.launch();
 try{
    const page=await browser.newPage({viewport:{width:1366,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await fresh(page,'護法真君');
    await page.clock.resume();
    const poses=await page.evaluate(()=>PixelEnemyPoses);
    const ids=catalog.records.map(r=>r.id).filter(id=>id!=='azure-iron-wolf');
    if(!partial){
        assert.deepEqual(ids.filter(id=>!poses[id]),[]);
        assert.equal(Object.keys(poses).length,430);
    }
    const frames=new Set();
    for(const sheet of new Set(Object.values(poses).map(([n])=>n))){
        const src='assets/battles/atb/motion-'+sheet+'.png';
        const actors=Object.keys(poses).filter(id=>poses[id][0]===sheet);
        const {data,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        assert.equal(info.width,1024);assert.equal(info.height,256*actors.length);
        for(const id of actors){
            const [,row]=poses[id];
            for(let j=0;j<4;j++){
                const digest=crypto.createHash('sha256');
                let bottom=-1,count=0;
                for(let y=0;y<256;y++){
                    const p=((row*256+y)*1024+j*256)*4,line=data.subarray(p,p+1024);
                    digest.update(line);
                    for(let x=0;x<256;x++)if(line[x*4+3]){
                        assert(x>0&&x<255&&y>0,id+' touches cell edge');
                        count++;bottom=y;
                    }
                }
                assert.equal(bottom,227,id+' misplaced feet');assert(count>750,id+' empty');
                const hash=digest.digest('hex');assert(!frames.has(hash),id+' duplicate '+j);frames.add(hash);
            }
        }
        await page.evaluate(async ids=>{
            const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ctx.canvas.height=256;
            for(const id of ids){
                PixelBattleMotion.preload(null,id);
                for(let j=0;j<4;j++){
                    ctx.clearRect(0,0,300,256);
                    for(let k=0;!PixelBattleMotion.sprite(ctx,id,j,150,225,180);k++){
                        if(k>120)throw Error('Missing '+id);
                        await new Promise(requestAnimationFrame);
                    }
                    if(!ctx.getImageData(0,0,300,256).data.some(x=>x))throw Error('Empty '+id);
                    if(j>1)continue;
                    const frames=new Set();
                    for(const t of [0,500,1100,1570]){
                        ctx.clearRect(0,0,300,256);
                        if(!PixelBattleMotion.sprite(ctx,id,j,150,228,182,t))throw Error('Missing idle '+id);
                        const pixels=ctx.getImageData(0,0,300,256).data;
                        let bottom=-1,weight=0,count=0;
                        for(let k=3;k<pixels.length;k+=4){
                            if(pixels[k]<100)continue;
                            bottom=Math.floor(k/1200);weight+=bottom;count++;
                        }
                        if(count<700||bottom>229||!PixelMonsterIdle.floats(id)&&bottom!==227)
                            throw Error('Idle bounds '+[id,j,t,bottom,count]);
                        frames.add(weight);
                    }
                    if(frames.size<2)throw Error('Still pose '+id+' '+j);
                }
            }
        },actors);
    }
    const group=ids.filter(id=>poses[id]&&id.startsWith('azure-')).slice(0,2);
    group.push('azure-iron-wolf');
    const f=fixtures.find(x=>x.id===group[0]);
    for(const [width,height] of [[1366,800],[390,844],[844,390]]){
        await page.setViewportSize({width,height});
        await page.evaluate(({group,f})=>{
            const enemies=group.map(catalogId=>({catalogId,level:10,hp:10000,maxHp:10000,atk:10,def:5,crit:5,name:PixelMonsterArt.get(catalogId).name}));
            gameState.pixelBattle={version:1,phase:'combat',regionId:f.regionId,enemyName:enemies[0].name,rewards:[],logs:[]};
            PixelBattle.begin(enemies[0]);
            const arena=document.querySelector('.pb-arena');
            PixelBattleVfx.start(arena,gameState.player,enemies,[]);
            window.drawn=new Map();
            const ctx=arena.querySelector('.pb-vfx-canvas').getContext('2d'),draw=ctx.drawImage.bind(ctx);
            // Idle bodies now draw from cached layers. Associate actual draw calls
            // with their monster instead of relying on the atlas URL for identity.
            const idle=window.originalIdleDraw??=PixelMonsterIdle.draw;
            let activeId;
            PixelMonsterIdle.draw=(c,id,...args)=>{
                activeId=id;
                try{return idle(c,id,...args);}finally{activeId=null;}
            };
            ctx.drawImage=(img,...a)=>{
                if(a.length===8&&(activeId&&a[1]===0||/poses-1/.test(img.src))){
                    const key=activeId||'azure-iron-wolf';
                    if(!drawn.has(key))drawn.set(key,new Set());
                    drawn.get(key).add(a[0]+','+a[5]);
                }
                draw(img,...a);
            };
        },{group,f});
        await page.waitForFunction(()=>document.querySelector('.pb-figure.atb-animated')&&[...drawn.values()].filter(s=>s.size>=2).length>=3,null,{timeout:6000});
        const select=page.locator('.pvp-battle-tools select');
        await page.waitForFunction(()=>document.querySelector('.pvp-battle-tools select')?.options.length===4);
        for(const index of [2,3,0]){
            await select.selectOption(String(index));
            await page.waitForFunction(i=>{
                const cards=document.querySelectorAll('.pb-arena .pb-floating-card');
                const a=cards[i].getBoundingClientRect(),b=document.querySelector('.pb-player-card').getBoundingClientRect();
                return a.width&&b.width&&b.right<=a.left&&[...cards].filter(c=>c.offsetWidth).length===2;
            },index,{timeout:3000});
        }
        await page.screenshot({path:'tmp/art-remaster-v2/multi-'+width+'.png'});
        await page.evaluate(()=>PixelBattleVfx.stop());
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',frames.size,'distinct grounded frames and group motion in 3 viewports');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
