'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
(async()=>{
    const browser=await chromium.launch();
    try{
        const p=await browser.newPage({viewport:{width:1200,height:800}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        await fresh(p,'護法真君');
        const foe=process.env.MOTION_FOE||'blackstone-vein-dragon';
        const region=await p.evaluate(id=>PixelMonsterArt.get(id).groupId,foe);
        const out='tmp/actor-motion/'+({chaos_sea:'chaos/',nine_heavens_domain:'heavens/',grand_void_court:'court/',stellar_road:'stellar/',tribulation_ruins:'ruins/',celestial_expanse:'sky/',nether_abyss:'abyss/',scarlet_forest:'forest/',blackstone_cavern:'cavern/',azure_foothills:''})[region];
        fs.mkdirSync(out,{recursive:true});
        const grid=await p.evaluate(async region=>{
            const monstersOnly=region!=='azure_foothills';
            const heroes=monstersOnly?[]:['guardian','iron','chain','berserker','shadow','spirit','dao','cloud'];
            const monsters=PixelMonsterArt.records.filter(m=>m.groupId===region&&m.id!=='azure-iron-wolf').map(m=>m.id);
            if(monsters.length!==(monstersOnly?13:12))throw Error('Monster roster changed');
            const c=document.createElement('canvas'),ctx=c.getContext('2d');
            c.width=monstersOnly?800:1280;c.height=monstersOnly?13*144:1680;
            const m=PixelBattleMotion;
            monsters.forEach((id,i)=>m.preload(heroes[i],id));
            await Promise.all(Array.from({length:monstersOnly?4:7},(_,index)=>{
                const i=index+({chaos_sea:39,nine_heavens_domain:35,grand_void_court:31,stellar_road:27,tribulation_ruins:23,celestial_expanse:19,nether_abyss:15,scarlet_forest:11,blackstone_cavern:7,azure_foothills:0})[region];
                const img=m.texture('motion-'+i);return img.decode().then(()=>{if(img.naturalWidth!==2048)throw Error('Missing 2x motion '+i);});
            }));
            ctx.imageSmoothingEnabled=false;
            ctx.fillStyle='#334856';ctx.fillRect(0,0,c.width,c.height);
            [...heroes,...monsters].forEach((id,i)=>{
                if(monstersOnly){
                    const centers=[];
                    for(let f=0;f<4;f++){
                        const x=f*200,y=i*144;
                        ctx.clearRect(x,y,200,144);
                        if(!m.sprite(ctx,id,f,x+100,y+132,90))throw Error(id);
                        const data=ctx.getImageData(x,y,200,144).data;
                        let visible=0,weight=0,moment=0;
                        for(let k=3;k<data.length;k+=4){
                            if(data[k]<100)continue;
                            const pixel=k>>2;
                            if(pixel<200||pixel>=143*200||pixel%200===0||pixel%200===199)throw Error('Clipped '+id+' '+f);
                            visible++;
                            weight+=data[k];moment+=Math.floor(pixel/200)*data[k];
                        }
                        centers.push(moment/weight);
                        if(visible<400)throw Error('Empty '+id+' '+f);
                    }
                    if(id==='void-court-runaway-sword'&&Math.abs(centers[2]-centers[0])>2)throw Error('Sword release drift: '+centers);
                    return;
                }
                for(let frame=0;frame<(i<8?8:4);frame++){
                    const col=i<8?frame:(i%2)*4+frame,row=i<8?i:8+Math.floor((i-8)/2);
                    if(!m.sprite(ctx,id,frame,col*160+(i<8?59:82),row*120+112,92))throw Error(id);
                }
            });
            ctx.globalCompositeOperation='destination-over';ctx.fillRect(0,0,c.width,c.height);
            return c.toDataURL().split(',')[1];
        },region);
        fs.writeFileSync(out+'poses.png',Buffer.from(grid,'base64'));
        if(region!=='azure_foothills')await p.evaluate(region=>{
            const index=RegionWorldSystem.regions.findIndex(r=>r.id===region);
            gameState.player.level=RegionWorldSystem.getRegionUnlockLevel(index,gameState.iteration.count);
            // Give the unlevelled test loadout enough HP to survive until the mobile cast.
            if(index>=2)gameState.player.equipment.weapon={id:'qa-hp',name:'驗收',type:'weapon',level:1,rarity:'common',hp:5000};
            recalculateStats();
            gameState.player.hp=gameState.player.maxHp;
        },region);
        await field(p,region);
        assert.ok(await p.evaluate(foe=>{
            const target=RegionMonsterCatalog.getById(foe);
            const generate=generateEnemy;
            generateEnemy=region=>{
                for(let n=0;n<500;n++){
                    const enemy=generate(region,target.type==='boss');
                    // Lieutenants have no random field spawn. Use a field opponent's stats for the animation fixture.
                    if(target.type==='lieutenant')Object.assign(enemy,{
                        catalogId:target.id,name:target.name,baseName:target.name,cleanDisplayName:target.name,
                        catalogMonsterName:target.name,icon:target.icon
                    });
                    if(enemy.catalogId===foe)return Object.assign(enemy,{hp:5000,maxHp:5000,affixes:[],dodge:0});
                }
                throw Error('Could not generate '+foe);
            };
            gameState.player.skills=['lie-yan-jian-qi','kai-shan-zhan'];
            gameState.player.speed=300;
            return PixelBattle.encounter();
        },foe));
        async function choose(){
            for(let i=0;i<160;i++){
                if(await p.evaluate(()=>document.querySelector('#pb-screen').dataset.atb==='choose'))return;
                await p.clock.fastForward(200);
            }
            throw Error('No player turn '+await p.evaluate(()=>JSON.stringify({phase:PixelBattle.phase,hp:gameState.player.hp})));
        }
        await choose();await p.clock.runFor(120);
        assert.equal(await p.locator('.pb-figure').first().getAttribute('data-monster-id'),foe);
        await p.screenshot({path:out+'ready.png'});
        if(['nether_abyss','celestial_expanse','tribulation_ruins','stellar_road','grand_void_court','nine_heavens_domain','chaos_sea'].includes(region)){
            for(const [width,height] of [[320,568],[844,390]]){
                await p.setViewportSize({width,height});
                await p.clock.runFor(100);
                await p.screenshot({path:out+foe+'-'+width+'.png'});
            }
            await p.setViewportSize({width:1200,height:800});
            await p.clock.runFor(100);
        }
        await p.click('[data-command=attack]');await p.clock.runFor(435);
        await p.screenshot({path:out+'strike.png'});
        for(let i=0;i<120;i++){
            if(await p.evaluate(()=>PixelATB.current.move?.actor==='enemy'))break;
            await p.clock.fastForward(150);
        }
        await p.clock.runFor(500);
        assert.equal(await p.evaluate(()=>PixelATB.current.move?.actor),'enemy');
        await p.screenshot({path:out+foe+'-attack.png'});
        if(['azure-bandit-archer','scarlet-venomfire-priest','nether-underworld-judge','nether-bone-mage','nether-emperor-wraith','celestial-wind-elder','celestial-cloud-wind-spirit','tribulation-ancient-venerable','tribulation-stela-wisp','tribulation-ember','tribulation-fallen-immortal-wisp','stellar-rift-walker','stellar-ferryman','stellar-star-devourer','void-court-relic-emperor','void-court-relic-attendant','void-court-law-enforcer','void-court-treasure-fragment','void-court-chaotic-furnace','nine-heavens-responsive-dragon','nine-heavens-law-light','nine-heavens-cloud-dragon-envoy','nine-heavens-law-executor','nine-heavens-punishment-avatar','chaos-outer-spirit','chaos-ancient-shadow','chaos-faceless-traveler','chaos-tide-lord','chaos-sea-tombkeeper','chaos-progenitor-dragon'].includes(foe)){
            const shift=await p.locator('.atb-animated').evaluate(el=>parseFloat(el.style.translate));
            assert.equal(shift,0);
        }
        await choose();
        await p.setViewportSize({width:390,height:844});
        await p.click('[data-command=skill]');
        await p.locator('.atb-menu button').filter({hasText:'烈焰劍氣'}).click();
        await p.clock.runFor(450);
        await p.screenshot({path:out+'cast.png'});
        await p.clock.runFor(300);
        await p.screenshot({path:out+'impact.png'});
        assert.equal(await p.locator('.atb-animated').count(),1);
        assert.deepEqual(errors,[]);
        console.log('PASS',region==='azure_foothills'?112:52,'motion poses and desktop/mobile combat',foe);
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
