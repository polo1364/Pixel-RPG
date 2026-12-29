'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/conditions/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
    const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
    try{
        const errors=[];
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
            p.on('pageerror',e=>errors.push(e.message));
            await fresh(p);
            await p.evaluate(()=>{
                initPetSystem();initCompanionSystem();
                gameState.pets.eggs.push({family:'dragon',hatchTime:null,obtainedAt:Date.now()});
                hatchPetEgg(gameState.pets.eggs.length-1);
                equipPet(gameState.pets.collection.at(-1).instanceId);
                if(!gameState.companions.owned.some(c=>(c.id||c)==='horse'))gameState.companions.owned.push({id:'horse',level:1,exp:0});
                equipCompanion('horse');
            });
            await field(p);
            await p.evaluate(async()=>{
                await Promise.all(PixelFollowers.party(gameState).map(m=>m.actor.ready));
                const generate=generateEnemy;
                gameState.player.spiritRoot='wood';
                generateEnemy=r=>window.testFoe=Object.assign(generate(r,false),{hp:1e7,maxHp:1e7,atk:1,speed:1,element:'earth',affixes:['berserk','tough']});
                try{if(!PixelBattle.encounter())throw Error('no encounter');}finally{generateEnemy=generate;}
            });
            await p.clock.runFor(900);
            await p.evaluate(()=>{
                const player=gameState.player;
                player.elementalEffects={fire:{duration:2},poison:{duration:2}};
                player.monsterSkillDebuffs=[{name:'鎖魂',hardControl:true,remainingActions:2}];
                testFoe.equipmentAffixPoison={duration:2};
                testFoe.equipmentAffixDefenseBreak={duration:2};
                testFoe.debuffs=[{type:'stun',duration:1},{type:'freeze',duration:2}];
                PixelBattle.refreshStatus(testFoe);
                emitElementVfx('enemy','metal','金');
                PixelBattleVfx.emit({kind:'pet',ownerId:'drake_hatchling',skillIndex:0});
                PixelBattleVfx.emit({kind:'companion',ownerId:'horse',skillIndex:0});
            });
            await p.clock.runFor(160);
            await p.screenshot({path:out+width+'.png'});
            const card=p.locator('.pb-enemy-card');
            assert.match(await card.locator('.pb-live-status').innerText(),/暈眩/);
            assert.match(await p.locator('.pb-player-card .pb-live-status').innerText(),/灼燒/);
            await card.locator('.pb-live-status').click({timeout:3000});
            assert.match(await p.locator('#pb-status-info').innerText(),/破甲/);
            assert.match(await p.locator('#pb-status-info').innerText(),/裝備詞綴 · 劇毒/);
            await p.evaluate(()=>document.querySelector('#pb-status-info').close());
            await card.locator('.pb-affix-tag:not(.pb-affix-summary)').first().click({timeout:3000});
            assert.equal(await p.locator('#pb-affix-info li').count(),2);
            await p.evaluate(()=>{
                document.querySelector('#pb-affix-info').close();
                const pr=gameState.player;
                updateEnemyHP(8500000,10000000,'fire');
                updateEnemyHP(7400000,10000000,'poison');
                updatePlayerHP(pr.hp-45,pr.maxHp,'bleed');
            });
            await p.clock.runFor(80);
            const colors=await p.evaluate(()=>[...document.querySelectorAll('.pb-arena>.pb-damage')].map(n=>getComputedStyle(n).color));
            assert.deepEqual(colors,['rgb(255, 113, 64)','rgb(179, 250, 87)','rgb(255, 64, 94)']);
            assert.deepEqual(await card.locator('.pb-hp-loss').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundColor)),colors.slice(0,2));
            await p.screenshot({path:out+'cards-'+width+'.png'});
            const result=await p.evaluate(effects=>{
                const fx=PixelConditionVfx,cv=document.createElement('canvas');
                cv.width=cv.height=400;
                const c=cv.getContext('2d',{willReadFrequently:true});c.scale(2,2);
                function paint(id,ms){
                    c.clearRect(0,0,200,200);
                    fx.draw(c,id,100,155,110,performance.now()+ms);
                    return cv.toDataURL();
                }
                const clean=paint('none',0);
                const ids=[0,1,'pet','companion'];
                for(const id of ids)if(paint(id,0)===clean||paint(id,0)===paint(id,90))throw Error('static '+id);
                const pr=gameState.player;
                const model=()=>PixelBattleStatus.snapshot(pr,testFoe);
                if(!model().player.statuses.some(r=>r.visual==='bind'))throw Error('missing bind');
                const snapshot=JSON.stringify(model());
                const prev=paint(1,800);
                if(JSON.stringify(model())!==snapshot)throw Error('state mutation');
                testFoe.debuffs=[];testFoe.equipmentAffixPoison.duration=testFoe.equipmentAffixDefenseBreak.duration=0;
                PixelBattle.refreshStatus(testFoe);
                if(/中毒|破甲/.test(document.querySelector('.pb-enemy-card .pb-live-status').textContent))throw Error('expired status label');
                if(paint(1,800)===prev||model().enemy.statuses.some(r=>/equipmentAffix/.test(r.id)))throw Error('expired');
                fx.start({},[{}],[]);
                const ally={zodiacBuffs:[{name:'龍威',remainingTurns:3}],companionBuffs:[{name:'隨機增益',remainingTurns:2}]};
                const refresh=()=>fx.sync([PixelBattleStatus.snapshot(ally,{}).player]);
                refresh();
                const both=paint(0,60000);
                ally.companionBuffs[0].remainingTurns=0;
                refresh();
                const dragon=paint(0,60000);
                if(both===dragon||dragon===clean)throw Error('companion effects must expire independently');
                ally.zodiacBuffs[0].remainingTurns=1;
                refresh();
                if(paint(0,60000)!==dragon)throw Error('last active turn must remain visible');
                ally.zodiacBuffs=[];
                refresh();
                if(paint(0,60000)!==clean)throw Error('dispel must clear aura immediately');
                const layers=[{duration:1},{duration:3},{duration:5}];
                const stackFrames=new Set();
                for(let i=0;i<3;i++){
                    const state=PixelBattleStatus.snapshot({},{poisons:layers});
                    fx.sync([state.player,state.enemy]);
                    stackFrames.add(paint(1,60000));
                    layers[i].duration=0;
                }
                if(stackFrames.size!==3||stackFrames.has(clean))throw Error('missing poison stack badge');
                fx.sync([model().player,PixelBattleStatus.snapshot({},{poisons:layers}).enemy]);
                if(paint(1,60000)!==clean)throw Error('last poison layer did not clear');
                if(innerWidth===1440){
                    const owners=new Set();
                    for(const effect of effects){
                        const [kind,ownerId]=effect.key.split('/');
                        owners.add(ownerId);
                        fx.start({},[{}],[{kind,actor:{id:ownerId}}]);
                        const idle=paint(kind,0);
                        if(idle===clean)throw Error('missing affinity '+ownerId);
                        fx.support({kind,ownerId},effect);
                        const target=effect.target==='player'?0:1;
                        if((paint(kind,0)===idle)!==!!effect.economic||(paint(target,0)===clean)!==!!effect.economic||
                                paint(1-target,0)!==clean)throw Error('wrong recipient '+effect.key);
                    }
                    if(owners.size!==24)throw Error('incomplete follower catalog');
                }
                const distinct=new Set();
                for(const key of ['metal','wood','water','fire','earth']){
                    fx.start({},[{}, {}, {}],[]);
                    fx.pulse(1,key);
                    distinct.add(paint(1,200));
                    if(paint(1,700)!==clean)throw Error('lingering '+key);
                }
                const statuses=new Set();
                for(const type of ['stun','freeze','frost','slow','poison','bleed','fire','atk_down','def_down','speed_down','spd_down','crit_down','all_down','control','curse_damageTaken','curse_criticalDamageTaken']){
                    const row=PixelBattleStatus.snapshot({},{debuffs:[{type,duration:2}]}).enemy;
                    fx.sync([model().player,row,row,row]);
                    if(paint(2,0)===clean||paint(3,0)!==paint(2,0))throw Error('extra foe '+type);
                    statuses.add(paint(2,0));
                }
                fx.stop();
                if(paint(2,0)!==clean)throw Error('leak');
                return [distinct.size,statuses.size];
            },require('../assets/battles/skill-preview/catalog.json').effects.filter(e=>/^(pet|companion)\//.test(e.key)));
            assert.deepEqual(result,[5,14]); // spd_down, speed_down and slow share the hourglass
            await p.close();
            console.log('PASS',width,result);
        }
        assert.deepEqual(errors,[]);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
