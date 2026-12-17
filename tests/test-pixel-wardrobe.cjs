'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/wardrobe';
fs.mkdirSync(out,{recursive:true});
(async()=>{
    const browser=await chromium.launch(),errors=[];
    try{
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900});
            p.on('pageerror',e=>errors.push(e.message));
            p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
            await fresh(p);await p.clock.resume();
            await p.evaluate(()=>{
                const main={name:'青鋒短劍',type:'weapon',enhance:15,id:'qa-main',rarity:'rare'};
                const shield={name:'木紋圓盾',type:'shield',enhance:9,id:'qa-shield',rarity:'rare'};
                gameState.inventory.push(main,shield);
                equipIntoSlot(main,'weapon');equipIntoSlot(shield,'offhand');
                PixelJourney.open('character');
            });
            await p.waitForSelector('.pj-loadout img[data-wardrobe]',{state:'attached',timeout:6000});
            assert(await p.evaluate(async()=>{
                const img=document.querySelector('.pj-loadout img[data-wardrobe]');
                await img.decode();
                const style=document.querySelector('.pj-slots').style.getPropertyValue('--pvp-portrait');
                return img.naturalHeight>500&&style.includes(img.src);
            }));
            await p.screenshot({path:out+'/equipment-'+width+'.png'});
            await p.evaluate(()=>PixelJourney.close());
            if(width===1440){
                await p.evaluate(()=>saveGame());
                await p.reload();await p.click('#load-game-btn');
                await require('./pixel-service-test-helpers.cjs').worldReady(p);
                assert.deepEqual(await p.evaluate(()=>{
                    const e=gameState.player.equipment;
                    return [e.weapon?.enhance,e.offhand?.enhance];
                }),[15,9]);
            }
            await field(p);
            if(width===1440){
                const counts=await p.evaluate(async()=>{
                    const player=gameState.player,e=player.equipment;
                    const cv=document.createElement('canvas');cv.width=400;cv.height=260;
                    const c=cv.getContext('2d');
                    const wait=async fn=>{
                        for(let n=0;n<120;n++){
                            if(fn())return;
                            await new Promise(r=>setTimeout(r,20));
                        }
                        throw Error('No sprite for '+player.class+' '+fn);
                    };
                    let map=0,battle=0;
                    const classes=Object.keys(PixelCharacterArt.catalog);
                    for(const name of classes){
                        player.class=name;
                        const portrait=new Image();
                        await PixelWardrobe.portrait(portrait,name);
                        if(!portrait.dataset.wardrobe)throw Error(name+' portrait');
                        for(const dir of ['down','left','right','up'])for(let i=0;i<5;i++){
                            c.clearRect(0,0,400,260);
                            await wait(()=>PixelWardrobe.walk(c,name,200,150,dir,(i-1)/10,i>0));
                            const a=c.getImageData(120,100,160,52).data;
                            let top=52,bottom=0;
                            for(let j=3;j<a.length;j+=4)if(a[j]){
                                const y=Math.floor(j/640);top=Math.min(y,top);bottom=Math.max(y,bottom);
                            }
                            if(top!==2||bottom!==49)throw Error([name,dir,i,top,bottom].join(' '));
                            map++;
                        }
                        for(let i=0;i<(name==='劍仙真君'?18:8);i++){
                            await wait(()=>PixelWardrobe.battle(c,name,i,145,224,140));battle++;
                        }
                    }
                    player.class='護法真君';
                    for(const mount of ['horse','beast','sword']){
                        if(!await PixelMountArt.ready(mount,player.class))throw Error('mount '+mount);
                        for(const dir of ['left','right','down','up']){
                            if(!PixelMountArt.draw(c,mount,player.class,120,150,dir,.2,true))throw Error('rider '+dir);
                        }
                    }
                    // Portraits are object URLs, so compare the pictures rather than the addresses.
                    const picture=async img=>{
                        const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch(img.src)).arrayBuffer()));
                        return bytes.join();
                    };
                    const looks=new Set(),stages=[0,3,6,9,12,15];
                    const sheet=document.createElement('canvas');sheet.width=1260;sheet.height=282;
                    const ink=sheet.getContext('2d');
                    ink.fillStyle='#10212b';ink.fillRect(0,0,sheet.width,sheet.height);
                    ink.font='bold 22px sans-serif';ink.textAlign='center';ink.fillStyle='#ffdb96';
                    for(let n=0;n<=15;n++){
                        e.weapon.enhance=n;
                        const img=new Image();
                        await PixelWardrobe.portrait(img,player.class);
                        looks.add(await picture(img));
                        if(stages.includes(n)){
                            await img.decode();
                            const center=stages.indexOf(n)*210+105,w=228*img.naturalWidth/img.naturalHeight;
                            ink.drawImage(img,center-w/2,3,w,228);
                            ink.fillText('+'+n,center,260);
                        }
                    }
                    const two={type:'weapon',name:'開山重劍',rarity:'rare',enhance:12,id:'qa-two'};
                    gameState.inventory.push(two);
                    equipIntoSlot(two,'weapon');
                    const heavy=new Image();
                    await PixelWardrobe.portrait(heavy,player.class);
                    if(!heavy.dataset.wardrobe||looks.has(await picture(heavy))||e.offhand||!gameState.inventory.some(i=>i.id==='qa-shield'))throw Error('two hand projection');
                    unequipItem('weapon');
                    if(e.weapon||PixelWardrobe.battle(c,player.class,0,145,220,120))throw Error('stale weapon');
                    equipIntoSlot(two,'weapon');
                    return {values:[map,battle,looks.size],preview:sheet.toDataURL()};
                });
                assert.deepEqual(counts.values,[180,82,16]);console.log('walk, combat, enhancement',counts.values);
                fs.writeFileSync(out+'/levels.png',Buffer.from(counts.preview.split(',')[1],'base64'));
            }
            await p.waitForTimeout(300);
            await p.waitForSelector('#pw-portrait[data-wardrobe]',{state:'attached',timeout:5000});
            await p.screenshot({path:out+'/map-'+width+'.png'});
            await p.evaluate(()=>{
                const draw=PixelWardrobe.battle;
                window.painted=0;
                PixelWardrobe.battle=(...args)=>{const ok=draw(...args);if(ok)window.painted++;return ok;};
                gameState.player.maxHp=gameState.player.hp=1e6;
                gameState.player.ap=50;
                if(!PixelBattle.encounter())throw Error('encounter');
            });
            await p.waitForFunction(()=>painted>4&&!document.querySelector('[data-command=attack]').disabled);
            await p.screenshot({path:out+'/battle-'+width+'.png'});
            await p.click('[data-command=attack]');
            await p.waitForTimeout(500);
            console.log(width,'battle frames',await p.evaluate(()=>painted));
            await p.close();
        }
        assert.deepEqual(errors,[]);
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
