'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/boss-defeat';
fs.mkdirSync(out,{recursive:true});

async function check(browser,index,showcase=false){
    const width=[1200,390,844][index%3],height=[800,844,390][index%3];
    const p=await browser.newPage({viewport:{width:1200,height:800}});
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    try{
        await fresh(p);
        const region=await p.evaluate(i=>{
            gameState.player.level=RegionWorldSystem.getRegionUnlockLevel(i,gameState.iteration.count);
            recalculateStats();gameState.player.hp=gameState.player.maxHp;
            return RegionWorldSystem.regions[i].id;
        },index);
        await field(p,region);
        const id=await p.evaluate(({region,index,showcase})=>{
            const boss=RegionMonsterCatalog.getBoss(region),generate=generateEnemy;
            const fx=PixelBossVfx,observe=fx.defeat;
            window.seen={};
            if(showcase){
                // Substitute only the presentation input, leaving the saved receipt untouched.
                const play=PixelBattleVfx.playVictory;
                PixelBattleVfx.playVictory=done=>play(done,[
                    {type:'equipment',rarity:'rare',item:{name:'次要掉落',type:'shield'}},
                    {type:'equipment',rarity:EquipmentRaritySystem.grades.at(-1).id,
                        item:{name:'破曉御天巨劍',type:'weapon',setName:'破曉劍客',handedness:'two_hand',atk:320,def:45,speed:12,crit:0.12}}
                ]);
            }
            fx.defeat=(c,style,items,...args)=>{
                seen.style=style===fx.styles[boss.id];
                seen.drops=items.map(v=>v.name);
                seen.beams=items.filter(v=>v.beam).length;
                return observe(c,style,items,...args);
            };
            const dissolve=fx.dissolve;
            fx.dissolve=(c,scene,...rest)=>{
                const drawn=dissolve(c,scene,...rest);
                if(scene.recoil)seen.awakened=scene.awakened;
                return drawn;
            };
            generateEnemy=r=>{
                for(let i=0;i<300;i++){
                    const e=generate(r,true);
                    if(e.catalogId===boss.id)return Object.assign(e,{hp:1,maxHp:index%2?100:1,def:0,dodge:0,speed:1,affixes:[],affixEffects:{}});
                }
                throw Error('No boss');
            };
            gameState.player.speed=300;
            try{if(!PixelBattle.encounter())throw Error('No encounter');}finally{generateEnemy=generate;}
            return boss.id;
        },{region,index,showcase});
        await p.setViewportSize({width,height});
        await p.locator('.pb-intro-skip').click();
        for(let i=0;i<150&&await p.isDisabled('[data-command=attack]');i++)await p.clock.fastForward(130);
        await p.click('[data-command=attack]');
        await p.clock.runFor(520);
        const receipt=()=>p.evaluate(()=>({rewards:gameState.pixelBattle.rewards,kills:gameState.stats.kills,gold:gameState.player.gold}));
        const saved=await receipt();
        assert(await p.evaluate(()=>PixelBattleVfx.ending),id);
        await p.clock.runFor(510);
        if(!showcase)await p.screenshot({path:out+'/'+id+'-break.png'});
        await p.clock.runFor(1150);
        const seen=await p.evaluate(()=>window.seen);
        assert(seen.style,id);
        assert.equal(seen.awakened,Boolean(index%2),id);
        if(showcase){
            assert.equal(seen.beams,2);
            assert.equal(seen.drops[0],'破曉御天巨劍');
            await p.clock.runFor(1650);
            assert(await p.evaluate(()=>PixelBattleVfx.ending));
            await p.screenshot({path:out+'/reveal-'+width+'.png'});
        }else{
            assert.deepEqual(seen.drops.sort(),saved.rewards.map(v=>v.name||v.item?.name||'戰利品').sort());
            assert.equal(seen.beams,await p.evaluate(()=>gameState.pixelBattle.rewards.filter(r=>r.type==='equipment'&&EquipmentRaritySystem.getGrade(r.rarity).rank>=EquipmentRaritySystem.getGrade('rare').rank).length));
            await p.screenshot({path:out+'/'+id+'-loot.png'});
        }
        if(index===0){
            await p.reload();await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='result');
        }else if(index%2)await p.locator('.pb-intro-skip').click();
        const naturalFinish=index>0&&index%2===0;
        await p.clock.runFor(naturalFinish&&seen.beams&&!showcase?3200:1050);
        assert.equal(await p.locator('.pb-intro-skip').count(),0);
        assert.equal(await p.locator('#pb-screen').getAttribute('data-phase'),'result');
        assert.deepEqual(await receipt(),saved);
        assert.deepEqual(errors,[]);
        console.log('PASS',id,seen.beams,'rare drops');
    }finally{await p.close();}
}
(async()=>{const browser=await chromium.launch();try{
    const p=await browser.newPage();
    await p.goto('http://127.0.0.1:8322/');
    const checkDrops=await p.evaluate(()=>{
        const list=EquipmentRaritySystem.grades.map(g=>({type:'equipment',name:g.label,rarity:g.id}));
        const before=JSON.stringify(list);
        const result=PixelBossVfx.drops(list);
        return [PixelBossVfx.drops([]).length,result.filter(r=>r.beam).map(r=>r.rank),JSON.stringify(list)===before];
    });
    assert.deepEqual(checkDrops,[0,[9,8,7,6,5,4,3],true]);
    await p.close();
    for(let i=0;i<3;i++)await check(browser,i,true);
    for(let i=0;i<10;i+=2)await Promise.all([check(browser,i),check(browser,i+1)]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
