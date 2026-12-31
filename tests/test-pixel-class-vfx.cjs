'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/class-vfx/';
fs.mkdirSync(out,{recursive:true});
const roles=['靈智強化','劍仙','靈智','鏈甲','雲霄','護法','狂戰','影殺','道法','鐵壁'];
async function battle(browser,role){
    const p=await browser.newPage({viewport:{width:1200,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
        const buff=role==='靈智強化';
        await fresh(p,buff?'靈智真君':role+'真君');
        await field(p);
        const id=await p.evaluate(()=>{
            const original=generateEnemy;
            generateEnemy=r=>{
                for(let i=0;i<100;i++){
                    const e=original(r,true);
                    if(e.catalogId!=='azure-greenhorn-king')continue;
                    const key=e.skillRuntime.skillIds.find(id=>MonsterSkillSystem.getSkill(id).template==='damage');
                    if(!key)continue;
                    e.skillRuntime.skillIds=[key];
                    return Object.assign(e,{hp:50000,maxHp:50000,atk:1,speed:40,def:0,dodge:0,affixes:[],affixEffects:{}});
                }
                throw Error('Missing boss attack fixture');
            };
            if(!PixelBattle.encounter())throw Error('No battle');
            return PixelBattleCharacterArt.get(gameState.player.class).id;
        });
        const shot=suffix=>p.screenshot({path:out+id+(buff?'-buff':'')+'-'+suffix+'.png'});
        async function choose(){
            for(let i=0;i<180;i++){
                if(await p.evaluate(()=>document.querySelector('#pb-screen').dataset.atb==='choose'))return;
                await p.clock.fastForward(140);
            }
            throw Error('No turn '+role);
        }
        await choose();
        await p.click('[data-command=attack]');
        await p.clock.runFor(648);
        assert.ok(await p.evaluate(()=>PixelATB.current.move.hurtEnemy),role+' attack');
        await shot('combo');
        await p.evaluate(buff=>{
            const player=gameState.player;
            player.skills=SharedSkillSystem.catalog.filter(s=>s.type===(buff?'active':'passive')).slice(0,3).map(s=>s.id);
            if(buff){
                player.sharedActiveCombat.selected=player.skills.slice();
                for(const id of player.skills)player.sharedActiveCombat.cooldowns[id]=3;
            }
            Object.assign(player.classCombat,{ultimateGauge:12,ultimateReady:true});
        },buff);
        await choose();
        if(!await p.isEnabled('[data-command=ultimate]'))throw Error(role+JSON.stringify(await p.evaluate(()=>[gameState.player.skills,gameState.player.classCombat,getClassUltimateContext()])));
        await p.click('[data-command=ultimate]');
        await p.clock.runFor(330);
        assert.equal(await p.evaluate(()=>PixelATB.current.move.resolved),false);
        assert(await p.locator('.atb-reveal').evaluate(el=>Number(getComputedStyle(el).opacity)>.5));
        await shot('cutin');
        for(const [width,height,name] of [[390,844,'mobile'],[844,390,'wide'],[1200,800,'desktop']]){
            await p.setViewportSize({width,height});await p.clock.runFor(60);
            if(name!=='desktop')await shot(name);
        }
        // 絕招命中時間依職業動畫而定（約 1.1～1.6 秒），等到結算為止。
        for(let ms=0;ms<3000&&!await p.evaluate(()=>PixelATB.current?.move?.resolved);ms+=20)await p.clock.runFor(20);
        const move=await p.evaluate(()=>PixelATB.current.move);
        assert.ok(move.resolved);
        assert.equal(await p.locator('.atb-reveal').count(),0);
        await shot('impact');
        assert.equal(move.hurtEnemy,['狂戰','影殺','劍仙','靈智'].includes(role),role+' target');
        assert.equal(move.command.offensive,move.hurtEnemy);
        if(buff)assert.equal(await p.evaluate(()=>gameState.player.classCombat.nextActiveSkillMultiplier),1.25);
        assert.deepEqual(errors,[]);
        console.log('PASS',role,id,move.name);
    }finally{await p.close()}
}
(async()=>{
    const browser=await chromium.launch();
    try{
        for(let i=0;i<roles.length;i+=2)await Promise.all(roles.slice(i,i+2).map(role=>battle(browser,role)));
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

