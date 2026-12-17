'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/retinue/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
    const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
    try{
        const errors=[];
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
            p.on('pageerror',e=>errors.push(e.message));
            await fresh(p);
            if(width===1440){
                const report=await p.evaluate(async()=>{
                    const pets=Object.keys(PETS),allies=Object.keys(ZODIAC_COMPANIONS);
                    const sheet=document.createElement('canvas');
                    sheet.width=6*190;sheet.height=4*190;
                    const ctx=sheet.getContext('2d',{willReadFrequently:true});
                    const seen=[];
                    if(PixelFollowers.party({pets:{equipped:73,collection:[]},companions:{active:'horse',owned:[]}}).length)throw Error('Unowned follower');
                    const arena=document.createElement('canvas');arena.width=1280;arena.height=720;
                    const battle=arena.getContext('2d',{willReadFrequently:true});battle.scale(2,2);
                    for(let i=0;i<12;i++){
                        const state={pets:{equipped:1,collection:[{baseId:pets[i],instanceId:1}]},companions:{active:allies[i],owned:[allies[i]]}};
                        const team=PixelFollowers.party(state);
                        for(const [n,m] of team.entries()){
                            await m.actor.ready;
                            if(!m.actor.body)throw Error('No body '+m.actor.id);
                            const j=i+n*12,x=j%6*190,y=Math.floor(j/6)*190;
                            const paint=time=>{
                                ctx.clearRect(x,y,190,190);ctx.save();ctx.translate(x+95,y+161);ctx.scale(3,3);
                                m.time=time;m.right=true;PixelFollowers.mapActor(ctx,m,0,0);ctx.restore();
                                return ctx.getImageData(x,y,190,190).data;
                            };
                            const first=paint(0);
                            const second=paint(407);
                            if(first.every((pixel,index)=>pixel===second[index]))throw Error('Static '+m.actor.id);
                            PixelFollowers.action(team,{kind:m.kind,ownerId:m.actor.id,skillIndex:0});
                            if(!Number.isFinite(m.start))throw Error('No action');
                            battle.clearRect(0,0,640,360);
                            PixelFollowers.battle(battle,[m],640,360,m.start+320,null);
                            if(!battle.getImageData(0,0,1280,720).data.some(v=>v))throw Error('Missing battle art '+m.actor.id);
                            seen.push(m.actor.id);
                        }
                    }
                    return {seen,url:sheet.toDataURL()};
                });
                assert.equal(new Set(report.seen).size,24);
                fs.writeFileSync(out+'all.png',Buffer.from(report.url.split(',')[1],'base64'));
            }
            await p.evaluate(()=>{
                initPetSystem();initCompanionSystem();
                gameState.pets.eggs.push({family:'dragon',hatchTime:null,obtainedAt:Date.now()});
                hatchPetEgg(gameState.pets.eggs.length-1);
                equipPet(gameState.pets.collection.at(-1).instanceId);
                if(!gameState.companions.owned.some(c=>(c.id||c)==='horse'))gameState.companions.owned.push({id:'horse',level:1,exp:0});
                equipCompanion('horse');
                window.seenParty={map:{},battle:[],actions:[]};
                const fx=PixelFollowers,paint=fx.mapActor,battle=fx.battle;
                fx.mapActor=(c,m,x,y)=>{
                    if(m.actor.body)seenParty.map[m.kind]=[m.actor.id,m.x,m.y,!!m.walking];
                    paint(c,m,x,y);
                };
                fx.battle=(c,team,...args)=>{
                    seenParty.battle=team.filter(m=>m.actor.body).map(m=>m.actor.id);
                    for(const m of team)if(Number.isFinite(m.start)&&!seenParty.actions.includes(m.kind))seenParty.actions.push(m.kind);
                    battle(c,team,...args);
                };
            });
            await field(p);
            await p.evaluate(()=>{
                const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('azure_foothills'),c);
                // Pick a clear path away from foreground gate roofs.
                for(let y=12;y<m.height-10;y++)for(let x=9;x<m.width-9;x++){
                    const py=(y+.5)*32,px=(x+.5)*32;
                    if(!Array.from({length:9},(_,i)=>px+(i-4)*28).every(v=>D.canStand(m,v,py)&&D.canStand(m,v,py-32)))continue;
                    PixelWorld.leave();gameState.pixelWorld.position={x:px,y:py};gameState.pixelWorld.facing='right';PixelWorld.enter();return;
                }
            });
            await p.evaluate(()=>Promise.all(PixelFollowers.party(gameState).map(m=>m.actor.ready)));
            await p.clock.runFor(150);
            const before=await p.evaluate(()=>seenParty.map);
            assert.equal(before.pet[0],'drake_hatchling');assert.equal(before.companion[0],'horse');
            await p.keyboard.down('ArrowRight');await p.clock.runFor(600);await p.keyboard.up('ArrowRight');
            const after=await p.evaluate(()=>seenParty.map);
            assert(after.pet[3]&&after.companion[3],JSON.stringify({before,after}));
            await p.screenshot({path:out+'map-'+width+'.png'});
            await p.evaluate(()=>{
                const p=gameState.pets,team=gameState.companions;
                const previous=p.equipped,ally=team.active;
                p.equipped=null;team.active=null;
                if(PixelFollowers.party(gameState).length)throw Error('Inactive party');
                p.equipped=previous;team.active=ally;
            });
            await p.evaluate(()=>{
                const generate=generateEnemy;
                generateEnemy=r=>Object.assign(generate(r,false),{hp:1e7,maxHp:1e7,atk:1,speed:1,dodge:0});
                try{if(!PixelBattle.encounter())throw Error('no encounter');}finally{generateEnemy=generate;}
            });
            await p.clock.runFor(900);
            assert.deepEqual(await p.evaluate(()=>seenParty.battle),['drake_hatchling','horse']);
            await p.screenshot({path:out+'arena-'+width+'.png'});
            await p.clock.runFor(5000);
            await p.click('[data-command=attack]');
            await p.clock.runFor(2000);
            const seen=await p.evaluate(()=>seenParty.actions);
            console.log(width,'live triggers',seen);
            assert(seen.includes('pet'));
            assert(seen.includes('companion'));
            await p.close();
        }
        assert.deepEqual(errors,[]);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
