'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
async function check(browser,role){
    const p=await browser.newPage();
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
        await fresh(p,role+'真君');
        await field(p);
        const {id,normal,skill,ultimate}=await p.evaluate(async()=>{
            await PixelAudio.preload();
            const original=generateEnemy;
            generateEnemy=r=>{
                for(let i=0;i<100;i++){
                    const e=original(r,true);
                    if(e.catalogId==='azure-greenhorn-king')return Object.assign(e,{
                        hp:25001,maxHp:50000,speed:40,def:0,affixes:[],affixEffects:{}
                    });
                }
                throw Error('Missing boss');
            };
            const player=gameState.player;
            player.speed=300;
            player.skills=['kai-shan-zhan'];
            if(!PixelBattle.encounter())throw Error('No battle');
            Object.defineProperty(player,'crit',{configurable:true,enumerable:true,get:()=>200,set(){}});
            const id=PixelBattleCharacterArt.get(player.class).id;
            return {id,normal:PixelNormalArt.route('normal/class/'+id).sound,
                skill:PixelBattleVfx.sharedArt('shared/kai-shan-zhan/'+id).sound,
                ultimate:PixelProfessionArt.route(ClassUltimateSystem.catalog[player.class].ultimate.id).sound};
        });
        async function choose(){
            for(let i=0;i<140;i++){
                if(await p.evaluate(()=>document.querySelector('#pb-screen').dataset.atb==='choose'))return;
                await p.clock.fastForward(180);
            }
            throw Error('No player turn');
        }
        const snapshot=()=>p.evaluate(()=>PixelAudio.getSnapshot());
        await choose();
        const before=await snapshot();
        assert.equal(before.loaded.filter(s=>s.includes('/cultivation/')).length,30);
        assert.equal(before.loaded.filter(s=>s.includes('/audio/spirit/')).length,4);
        await p.click('[data-command=attack]');
        await p.clock.runFor(600);
        const hit=await snapshot();
        for(const type of [normal,'crit_accent','boss_phase']){
            assert.equal(hit.playedTypes[type],1,role+' '+type+' '+JSON.stringify(hit.playedTypes));
        }
        assert.equal(hit.counters.synth,before.counters.synth);
        if(role==='護法'||role==='影殺'){
            await p.evaluate(()=>Object.assign(gameState.player.classCombat,{ultimateGauge:12,ultimateReady:true}));
            await choose();
            const heard=async type=>(await snapshot()).playedTypes[type]||0;
            if(role==='護法'){
                await p.click('[data-command=ultimate]');
                assert.equal(await heard(ultimate),1,role+' '+ultimate);
            }else{
                await p.click('[data-command=skill]');
                await p.locator('.atb-menu button').first().click();
                assert.equal(await heard(skill),1,role+' '+skill);
            }
            assert.equal((await snapshot()).playedTypes.boss_phase,1);
        }
        assert.deepEqual(errors,[]);
        console.log('PASS',id);
    }finally{await p.close()}
}
(async()=>{
    const browser=await chromium.launch();
    const roles=['護法','影殺','道法','鐵壁','劍仙','鏈甲','靈智','雲霄','狂戰'];
    try{
        for(let i=0;i<roles.length;i+=2)await Promise.all(roles.slice(i,i+2).map(role=>check(browser,role)));
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
