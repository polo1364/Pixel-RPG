'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const fs=require('node:fs');
(async()=>{
    const browser=await chromium.launch();
    try{
        const p=await browser.newPage({viewport:{width:1280,height:800}});
        p.setDefaultTimeout(10000);
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await fresh(p,'劍仙真君');
        await field(p);
        assert.ok(await p.evaluate(()=>{
            const generate=generateEnemy;
            generateEnemy=(...args)=>Object.assign(generate(...args),{hp:5000,maxHp:5000,affixes:[],dodge:0});
            const v=gameState.player;
            v.skills=['kai-shan-zhan','ji-feng-bu'];
            v.equipment.weapon={id:'qa',name:'驗收',type:'weapon',level:1,rarity:'common',speed:250,hp:500};
            recalculateStats();v.hp=300;
            gameState.inventory.push({id:'qa-hp',name:'補血丹',type:'consumable',subtype:'hp_fixed',recovery:50,quantity:2});
            gameState.autoPotionConfig={enabled:true,threshold:95};
            return PixelBattle.encounter();
        }));
        const data=()=>p.evaluate(()=>({
            phase:document.querySelector('#pb-screen').dataset.atb,
            bars:[...document.querySelectorAll('.pb-floating-card .pb-atb')].map(el=>el.value),
            hp:gameState.player.hp,ap:gameState.player.ap,
            stock:gameState.inventory.find(i=>i.id==='qa-hp')?.quantity,
            cd:gameState.player.sharedActiveCombat?.cooldowns['kai-shan-zhan'],
            round:PixelATB.current?.clock.round
        }));
        async function choose(){
            for(let i=0;i<120;i++){
                if((await data()).phase==='choose')return;
                await p.clock.fastForward(150);
            }
            throw Error('No player turn '+JSON.stringify(await data()));
        }
        await choose();
        const first=await data();
        assert.equal(first.hp,300);assert.equal(first.stock,2);
        await p.clock.fastForward(60000);
        assert.deepEqual(await data(),first);
        fs.mkdirSync('tmp/atb-live',{recursive:true});
        for(const [width,height] of [[1280,800],[390,844],[320,568],[844,390]]){
            await p.setViewportSize({width,height});await p.clock.runFor(70);
            assert.ok(await p.locator('.atb-actions button').evaluateAll(buttons=>buttons.length===5&&buttons.every(b=>{
                const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.height>=40;
            })),String(width));
            await p.screenshot({path:'tmp/atb-live/'+width+'.png'});
        }
        await p.setViewportSize({width:390,height:844});
        const click=id=>p.locator('[data-command='+id+']').click();
        await click('potion');await p.locator('.atb-menu button').first().click();
        await p.clock.runFor(500);assert.deepEqual((await data()).bars,first.bars);assert.equal((await data()).stock,2);
        await p.clock.runFor(300);assert.equal((await data()).stock,1);assert.deepEqual((await data()).bars,first.bars);
        await p.screenshot({path:'tmp/atb-live/potion.png'});
        await choose();assert.equal((await data()).round,2);
        await click('skill');await p.locator('.atb-menu button').last().click();
        assert.equal((await data()).cd,0);
        await click('skill');await p.locator('.atb-menu button').filter({hasText:'開山斬'}).first().click();
        // 等到這一招真正出手，不綁死動畫長度。
        for(let i=0;i<60&&(await data()).cd!==5;i++)await p.clock.runFor(50);
        assert.equal((await data()).cd,5);
        await choose();
        const saved=await data();
        assert.equal(saved.cd,4);assert.ok(await p.evaluate(()=>{
            gameState.hpRegenTime=Date.now()-60000;
            return persistGameSnapshot();
        }));
        await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');
        await choose();assert.deepEqual(await data(),saved);
        await p.evaluate(()=>{
            const persist=persistGameSnapshot;
            persistGameSnapshot=()=>{persistGameSnapshot=persist;return false};
        });
        await click('guard');await p.clock.runFor(250);
        assert.equal(await p.evaluate(()=>PixelATB.current.clock.guard),true);
        const guarded=await data();
        await p.clock.fastForward(5000);
        assert.deepEqual(await data(),guarded);
        await p.getByRole('button',{name:'重試保存'}).click();
        assert.deepEqual(await data(),guarded);
        await choose();
        await p.locator('.atb-auto').click();
        assert.equal((await data()).phase,'play');
        await p.locator('.atb-auto').click();
        await choose();assert.equal((await data()).phase,'choose');
        await p.evaluate(()=>Object.assign(gameState.player.classCombat,{ultimateReady:true,ultimateGauge:12}));
        await click('attack');
        await choose();
        assert.equal(await p.evaluate(()=>gameState.player.classCombat.ultimateReady),true);
        await click('ultimate');
        for(let i=0;i<80&&await p.evaluate(()=>gameState.player.classCombat.ultimateReady);i++)await p.clock.runFor(50);
        assert.equal(await p.evaluate(()=>gameState.player.classCombat.ultimateReady),false);
        await p.screenshot({path:'tmp/atb-live/ultimate.png'});
        assert.deepEqual(errors,[]);console.log('PASS manual ATB, four layouts, pause, potion, skill, reload, guard, retry, auto, basic attack and ultimate');
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
