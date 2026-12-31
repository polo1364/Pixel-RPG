'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/boss-vfx/';
fs.mkdirSync(out,{recursive:true});

async function battle(browser,index,mode='damage'){
    const p=await browser.newPage({viewport:{width:1200,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
        await fresh(p);
        const region=await p.evaluate(index=>{
            const player=gameState.player;
            player.level=RegionWorldSystem.getRegionUnlockLevel(index,gameState.iteration.count);
            player.equipment.weapon={id:'qa-hp',name:'驗收',type:'weapon',level:1,rarity:'common',hp:10000};
            recalculateStats();player.hp=player.maxHp;
            return RegionWorldSystem.regions[index].id;
        },index);
        await field(p,region);
        const id=await p.evaluate(({region,mode})=>{
            const boss=RegionMonsterCatalog.getBoss(region);
            const original=generateEnemy;
            const fx=window.PixelBossVfx;
            window.observed={charge:0,impact:0};
            const sprite=PixelBattleMotion.sprite;
            PixelBattleMotion.sprite=function(ctx,id,...args){
                const drawn=sprite(ctx,id,...args);
                if(id===boss.id+'-awakened'&&drawn)observed.transformed=true;
                return drawn;
            };
            for(const stage of ['charge','impact']){
                const draw=fx[stage];
                fx[stage]=function(ctx,style,...rest){
                    if(style!==fx.styles[boss.id])throw Error('Wrong boss effect');
                    observed[stage]++;
                    draw(ctx,style,...rest);
                };
            }
            generateEnemy=r=>{
                for(let i=0;i<100;i++){
                    const e=original(r,true);
                    if(e.catalogId!==boss.id)continue;
                    if(mode.startsWith('phase')){
                        window.phaseEnemy=e;
                        if(mode==='phase-cross'){
                            gameState.player.atk=2500;
                            return Object.assign(e,{hp:25001,maxHp:50000,speed:1,def:0,affixes:[],dodge:0});
                        }
                        return Object.assign(e,{hp:25000,maxHp:50000,speed:300,affixes:[],dodge:0});
                    }
                    const runtime=e.skillRuntime;
                    const skill=runtime.skillIds.find(key=>MonsterSkillSystem.getSkill(key).template===(mode==='interrupt'?'charge':mode));
                    if(!skill)continue;
                    runtime.skillIds=[skill];
                    return Object.assign(e,{hp:50000,maxHp:50000,speed:500,affixes:[],dodge:0});
                }
                throw Error('No '+mode+' for '+boss.id);
            };
            window.waitingLogs=0;if(!window.waitingWrapped){window.waitingWrapped=true;const log=addLog;addLog=function(type,message){if(String(message).includes('持續蓄力'))window.waitingLogs++;return log.apply(this,arguments);};}
            if(!PixelBattle.encounter())throw Error('No battle');
            return boss.id;
        },{region,mode});
        const label=id+'-'+mode;
        if(mode==='phase-cross')assert.equal(await p.evaluate(()=>PixelATB.current.awakened),false);
        async function nextEnemy(){
            for(let i=0;i<160;i++){
                const phase=await p.evaluate(()=>PixelATB.current?.move?.actor==='enemy'&&!PixelATB.current.move.resolved?'enemy':document.querySelector('#pb-screen').dataset.atb);
                if(phase==='enemy')return;
                if(phase==='choose'&&mode.startsWith('phase')&&await p.evaluate(()=>PixelATB.current.charging)){
                    assert.ok(await p.evaluate(()=>PixelBattle.controls.note.textContent.includes('打斷')));
                    await p.screenshot({path:out+label+'-prompt.png'});
                }
                if(phase==='choose')await p.click(mode==='charge'||mode==='phase'||mode==='phase-cross'&&await p.evaluate(()=>PixelATB.current.charging)?'[data-command=guard]':'[data-command=attack]');
                await p.clock.fastForward(120);
            }
            throw Error('No turn '+label);
        }
        await nextEnemy();
        await p.clock.runFor(230);
        assert.equal(await p.locator('.pb-figure').first().getAttribute('data-monster-id'),id);
        assert.ok(await p.evaluate(()=>observed.charge>0&&observed.impact===0),label+' windup');
        await p.screenshot({path:out+label+'-charge.png'});
        await p.clock.runFor(480);
        if(mode==='charge'||mode==='interrupt'||mode.startsWith('phase')){
            if(mode.startsWith('phase')){
                assert.equal(await p.evaluate(()=>phaseEnemy.skillRuntime.charging?.skillId),id+'-awakened');
                assert.ok(await p.evaluate(()=>PixelATB.current.awakened&&observed.transformed));
            }
            assert.ok(await p.evaluate(()=>PixelATB.current.charging&&observed.impact===0));
            await p.clock.runFor(600);
            await nextEnemy();
            const hp=await p.evaluate(()=>gameState.player.hp);
            await p.clock.runFor(710);
            // 蓄力要等玩家出過手才釋放；首領速度快時會連續出手維持蓄力，逐次等到釋放為止。
            for(let i=0;i<8&&await p.evaluate(()=>PixelATB.current.charging);i++){await nextEnemy();await p.clock.runFor(710);}
            assert.ok(await p.evaluate(()=>window.waitingLogs)<=1,label+' charge waiting is logged once');
            if(mode==='phase-interrupt'){
                assert.ok(await p.evaluate(()=>gameState.player.hp)>=hp);
                assert.equal(await p.evaluate(()=>phaseEnemy.skillRuntime.cooldowns[phaseEnemy.catalogId+'-awakened']),3);
            }
            assert.equal(await p.evaluate(()=>PixelATB.current.charging),false);
        }
        const hit=await p.evaluate(()=>({counts:observed,effect:PixelBattleVfx.lastEffect}));
        assert.equal(hit.counts.impact>0,mode!=='enemyShield'&&mode!=='interrupt'&&mode!=='phase-interrupt',label+' '+JSON.stringify(hit));
        await p.screenshot({path:out+label+'.png'});
        await p.setViewportSize({width:390,height:844});await p.clock.runFor(65);
        await p.screenshot({path:out+label+'-mobile.png'});
        await p.setViewportSize({width:844,height:390});await p.clock.runFor(65);
        await p.screenshot({path:out+label+'-wide.png'});
        assert.deepEqual(errors,[]);
        console.log('PASS',label);
    }finally{await p.close();}
}
(async()=>{
    const browser=await chromium.launch();
    try{
        const cases=Array.from({length:10},(_,i)=>[i]).concat([[0,'enemyShield'],[1,'charge'],[1,'interrupt']]);
        if(process.env.BOSS_CHARGE_ONLY)cases.splice(0,10);
        else{
            if(process.env.BOSS_PHASE_ONLY)cases.length=0;
            for(let i=0;i<10;i++)cases.push([i,'phase']);
            cases.push([9,'phase-interrupt'],[0,'phase-cross']);
        }
        for(let i=0;i<cases.length;i+=2)await Promise.all(cases.slice(i,i+2).map(args=>battle(browser,...args)));
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
