'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {visitCurios,visitService}=require('./pixel-service-test-helpers.cjs');
const out='tmp/moon-market';
fs.mkdirSync(out,{recursive:true});

async function check(browser,width,height){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
        await fresh(p);
        await visitCurios(p);
        await p.evaluate(()=>{
            gameState.inventory=[];gameState.player.shards=1000;
            gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;
            delete gameState.gambler;
            gameState.player.equipment.weapon={id:'test',name:'青雲劍',type:'weapon',handedness:'one_hand',atk:10,enhance:2,rarity:'rare'};
            PixelJourney.refresh();
        });
        let n=0;
        for(const [group,pool] of [['weapon','one_hand'],['weapon','two_hand'],['armor','shield'],['accessory','earring']]){
            await p.click('[data-curio-type="'+group+'"]');
            await p.click('[data-pool="'+pool+'"]');
            if(!n){
                assert.match(await p.locator('.pcu-counter .pcu-compare').textContent(),/青雲劍/);
                await p.evaluate(async()=>{const img=new Image();img.src='assets/gambler/moon-market.webp';await img.decode();});
                assert(await p.evaluate(()=>new Set([...document.querySelectorAll('.pcu-types button')].map(b=>b.getBoundingClientRect().top)).size===1));
                await p.screenshot({path:out+'/market-'+width+'.png'});
            }
            await p.click('.pcu-order button');
            await p.click('.pcu-selections button[aria-label="火籤"]');
            assert.equal(await p.evaluate(()=>gameState.gambler?.totalRolls||0),n);
            if(!n){
                await p.locator('.pcu-selections').evaluate(async row=>{
                    await Promise.all(row.getAnimations({subtree:true}).map(a=>a.finished));
                    const rects=[...row.children].map(b=>b.getBoundingClientRect());
                    if(rects.some((r,i)=>i&&r.left<rects[i-1].right))throw Error('Overlapping seals');
                });
                await p.screenshot({path:out+'/choose-'+width+'.png'});
                await p.waitForFunction(()=>PixelAudio.getSnapshot().loaded.filter(f=>f.includes('/curios-draw/')).length===5);
            }
            await p.dblclick('.pcu-confirm .pj-primary');
            assert.equal(await p.innerText('.pcu-draw-slip.is-chosen b'),'火');
            if(await p.locator('.pcu-skip-reveal:visible').count())await p.click('.pcu-skip-reveal');
            const result=await p.evaluate(pool=>[isMatchingType(gameState.gambler.lastRoll,pool),gameState.player.shards,gameState.gambler.totalRolls],pool);
            assert.deepEqual(result,[true,1000-200*n,n+1]);
            if(!n)assert.match(await p.innerText('.pcu-compare summary'),/青雲劍/);
            await p.click('.pcu-result-actions .pj-primary');
            n++;
        }
        await visitService(p,'workshop');
        for(const success of [true,false]){
            await p.evaluate(success=>{
                gameState.inventory[0].enhance=11;gameState.player.gold=1e8;gameState.materials.enhanceStone=100;
                PixelJourney.refresh();window.originalRoll=Math.random;Math.random=()=>success?0:.999;
            },success);
            await p.click('.pf-item[data-key="bag:0"]');
            await p.click('.pf-station>.pj-primary');
            await p.click('.pf-confirm .pj-primary');
            await p.evaluate(()=>{Math.random=originalRoll;});
            const stage=p.locator('.pf-forge');
            assert.equal(await stage.getAttribute('data-outcome'),success?'success':'fail');
            assert.equal(await stage.locator('.pf-spark').count(),18);
            assert(await stage.evaluate(el=>{
                const a=el.getBoundingClientRect(),b=el.querySelector('.pf-main-art').getBoundingClientRect();
                return a.height>=160&&Math.abs(a.left+a.width/2-b.left-b.width/2)<3;
            }));
            await stage.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=490;}));
            await p.screenshot({path:out+'/forge-'+width+'-'+success+'.png'});
            await p.click('.pf-receipt button');
        }
        assert.deepEqual(errors,[]);
        console.log('PASS market and forge',width);
    }finally{await p.close();}
}
(async()=>{
    const browser=await chromium.launch();
    try{for(const size of [[1440,900],[390,844],[844,390]])await check(browser,...size);}
    finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
