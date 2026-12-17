'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');

async function poses(){
    const cv=document.createElement('canvas');
    cv.width=360;cv.height=220;
    const c=cv.getContext('2d',{willReadFrequently:true});
    c.imageSmoothingEnabled=false;
    const p=gameState.player,classes=Object.values(PixelCharacterArt.catalog);
    const sword=new Image();sword.src='assets/battles/atb/poses-0.png';await sword.decode();
    function original(ctx,id,x,y,h){
        if(id!=='sword')return PixelBattleMotion.sprite(ctx,id,0,x,y,h);
        const k=h/310;
        ctx.drawImage(sword,0,0,418,387,x-226*k,y-363*k,418*k,387*k);
        return true;
    }
    const initial={name:p.class,weapon:p.equipment.weapon,offhand:p.equipment.offhand};
    let count=0;
    for(const id of PixelRegalia.roles){
        p.class=classes.find(item=>item.id===id).name;
        for(const item of [null,'weapon_one_hand','weapon_two_hand']){
            p.equipment.weapon=item&&generateReincarnationEquipment(item,()=>.37);
            p.equipment.offhand=item==='weapon_one_hand'?generateReincarnationEquipment('shield',()=>.37):null;
            const draw=t=>{
                c.clearRect(0,0,360,220);
                return PixelWardrobe.battle(c,p.class,0,170,202,170,t,original);
            };
            for(let i=0;i<120&&!draw(0);i++)await new Promise(resolve=>window.waitForArt(resolve,16));
            const frames=new Set(),feet=new Set();
            for(const time of [0,425,860,1490,2120]){
                if(!draw(time))throw Error('Missing idle '+id+' '+item);
                frames.add(cv.toDataURL());
                // Track the bottom of both boots, excluding trailing cloth and gear.
                const pixels=c.getImageData(128,194,84,13).data;
                feet.add(pixels.join(','));
                if(!pixels.some((v,i)=>i%4===3&&v>128))throw Error('No boots '+id);
            }
            if(frames.size<4||feet.size!==1)throw Error([id,item,frames.size,feet.size].join(' '));
            count++;
        }
    }
    p.class=initial.name;
    Object.assign(p.equipment,{weapon:initial.weapon,offhand:initial.offhand});
    return count;
}

(async()=>{
    const browser=await chromium.launch(),errors=[];
    try{
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900});
            p.on('pageerror',error=>errors.push(error.message));
            // Let image decoding finish while the game clock and autosave stay paused.
            await p.addInitScript(()=>{window.waitForArt=window.setTimeout.bind(window);window.realIdle=window.requestIdleCallback.bind(window);});
            await fresh(p,'劍仙真君');
            // Equipment glow waits for an idle moment, which a paused clock never reports.
            await p.evaluate(()=>{window.requestIdleCallback=window.realIdle;});
            if(width===1440)assert.equal(await p.evaluate(poses),27);
            await p.clock.resume();
            await field(p);
            await p.evaluate(()=>{
                const player=gameState.player;
                player.equipment.weapon=generateReincarnationEquipment('weapon_one_hand');
                player.equipment.offhand=generateReincarnationEquipment('shield');
                player.hp=player.maxHp=1e6;
                const draw=PixelWardrobe.battle;
                window.seen={idle:0,still:0,attack:0,leak:false};
                PixelWardrobe.battle=(...args)=>{
                    const ok=draw(...args),move=PixelATB.current?.move;
                    if(ok){
                        if(Number.isFinite(args[6])){
                            seen.idle++;
                            if(move||PixelSettings.reducedMotion())seen.leak=true;
                        }else if(move?.command.kind==='attack')seen.attack++;
                        else if(PixelSettings.reducedMotion())seen.still++;
                    }
                    return ok;
                };
                if(!PixelBattle.encounter())throw Error('Encounter unavailable');
            });
            await p.waitForFunction(()=>seen.idle>3);
            await p.evaluate(()=>PixelSettings.update({motion:'reduce'}));
            await p.waitForFunction(()=>seen.still>2);
            await p.evaluate(()=>PixelSettings.update({motion:'full'}));
            await p.click('[data-command=attack]');
            await p.waitForFunction(()=>seen.attack>2);
            assert.equal(await p.evaluate(()=>seen.leak),false);
            await p.close();
            console.log('PASS',width,'idle, reduced motion and attack');
        }
        assert.deepEqual(errors,[]);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
