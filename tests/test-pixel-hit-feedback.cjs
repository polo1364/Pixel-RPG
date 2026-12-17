'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/hit-feedback/';
fs.mkdirSync(out,{recursive:true});

async function battle(browser,mode,width=1200,height=800){
    const p=await browser.newPage({viewport:{width:1200,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
        await fresh(p);
        await field(p);
        const kill=mode.startsWith('kill'),reduce=mode==='kill-reduced',crit=mode!=='normal'&&mode!=='kill-normal';
        await p.evaluate(({kill,reduce})=>{
            PixelSettings.update({motion:reduce?'reduce':'full'});
            const original=generateEnemy;
            generateEnemy=r=>{
                for(let i=0;i<100;i++){
                    const e=original(r,true);
                    if(e.catalogId==='azure-greenhorn-king')return Object.assign(e,{
                        hp:kill?1:50000,maxHp:kill?1:50000,def:0,speed:40,dodge:0,affixes:[],affixEffects:{}
                    });
                }
                throw Error('No boss fixture');
            };
            gameState.player.speed=300;
            if(!PixelBattle.encounter())throw Error('No battle');
        },{kill,reduce});
        await p.setViewportSize({width,height});
        for(let i=0;i<150;i++){
            if(await p.evaluate(()=>document.querySelector('#pb-screen').dataset.atb==='choose'))break;
            await p.clock.fastForward(130);
        }
        await p.evaluate(crit=>{Object.defineProperty(gameState.player,"crit",{configurable:true,enumerable:true,get:()=>crit?200:0,set(){}})},crit);
        await p.click('[data-command=attack]');
        await p.clock.runFor(495);
        const state=()=>p.evaluate(()=>{
            const a=PixelATB.current,m=a?.move;
            return {phase:PixelBattle.phase,ending:PixelBattleVfx.ending,age:m?a.age-m.contact:null,
                hp:PixelBattle.controls?.enemyHP.dataset.hp,
                ms:m?.impactMs,crit:m?.critical,shake:document.querySelector('.pb-arena').style.backgroundPosition,
                receipt:JSON.stringify(gameState.pixelBattle?.rewards),result:document.querySelector('#pb-screen').dataset.phase};
        });
        const first=await state();
        if(kill){
            assert.equal(first.phase,'result',JSON.stringify(first));
            assert.equal(first.ending,!reduce);
            assert.ok(first.receipt);
            if(!reduce){
                await p.clock.runFor(230);
                await p.screenshot({path:out+mode+'-impact.png'});
                await p.clock.runFor(crit?380:145);
                const opacity=await p.locator('.pb-figure').first().evaluate(el=>Number(el.style.opacity));
                assert.ok(opacity>0&&opacity<1,'fade '+opacity);
                await p.screenshot({path:out+mode+'-finish.png'});
                await p.clock.runFor(740);
                assert.equal((await state()).receipt,first.receipt);
                if(JSON.parse(first.receipt).length){
                    await p.clock.runFor(480);
                    assert((await state()).ending);
                    await p.screenshot({path:out+mode+'-drops.png'});
                }
                if(mode==='kill-mobile')await p.locator('.pb-intro-skip').click();
                const rare=await p.evaluate(()=>PixelBossVfx.drops(gameState.pixelBattle.rewards)[0]?.beam);
                await p.clock.runFor(rare?3500:1450);
            }
            const after=await state();
            assert.equal(after.receipt,first.receipt);
            assert.equal(after.result,'result');
            assert.ok(!after.ending&&!after.shake);
            assert.equal(await p.evaluate(()=>PixelBattle.finish('victory')),false);
            assert.equal(await p.locator('.pb-vfx-canvas').count(),0);
            await p.screenshot({path:out+mode+'-result.png'});
        }else{
            assert.equal(first.age,0,JSON.stringify(first));
            assert.equal(first.crit,crit?'enemy':undefined,JSON.stringify(first));
            await p.clock.runFor(165);
            const mid=await state();
            assert.ok(mid.shake,JSON.stringify(mid));
            assert.ok(Number(first.hp)<50000);
            assert.equal(mid.hp,first.hp);
            assert.ok(Math.abs(mid.age-(crit?(mid.ms-110)*.4:mid.ms-65))<.01,JSON.stringify(mid));
            await p.screenshot({path:out+mode+'.png'});
            await p.clock.runFor(390);
            assert.equal((await state()).shake,'');
        }
        assert.deepEqual(errors,[]);
        console.log('PASS',mode,width);
    }finally{await p.close()}
}
(async()=>{
    const b=await chromium.launch();
    try{
        for(const pair of [[['kill'],['critical']],[['normal'],['kill-reduced']],[['kill-normal']],[['kill-mobile',390,844],['kill-wide',844,390]]]){
            await Promise.all(pair.map(args=>battle(b,...args)));
        }
    }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

