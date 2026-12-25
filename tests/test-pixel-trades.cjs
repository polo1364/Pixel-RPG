'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out='tmp/trades';
fs.mkdirSync(out,{recursive:true});
// 試穿圖會等畫面空檔才換上；測試時鐘是暫停的，要一邊推進一邊等。
async function dressed(p,target){
    for(let i=0;i<40&&!await target.isVisible();i++){await p.clock.runFor(100);await new Promise(done=>setTimeout(done,100));}
    await target.waitFor();
}
async function check(browser,width,height){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
    p.setDefaultTimeout(7500);
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    try{
        await fresh(p);await visitService(p,'shards');
        await p.evaluate(()=>{
            gameState.player.shards=2000;gameState.inventory=[];
            gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;
            gameState.player.gold=1000000;gameState.materials.enhanceStone=100;gameState.materials.reforgeStone=100;
            saveGame();PixelJourney.refresh();
        });
        await p.waitForFunction(()=>PixelAudio.getSnapshot().loaded.filter(f=>f.includes('/trades/')).length===5);
        const snap=()=>p.evaluate(()=>JSON.stringify([gameState.inventory,gameState.player.equipment,gameState.player.shards,gameState.player.shopPurchases]));
        const before=await snap();
        const heard=async key=>assert.equal(await p.evaluate(key=>PixelAudio.getSnapshot().playedTypes['trade_'+key],key),1,key);
        await p.click('[data-market=vault]');await heard('open');
        const stock=()=>p.locator('.ps-relic').allTextContents(),rows=await stock();
        assert.equal(rows.length,3);
        if(width===1440){
            const counts=await p.evaluate(()=>{
                const initial=gameState.region;
                try{return REGIONS.map((r,i)=>{
                    gameState.region=i;PixelJourney.refresh();return document.querySelectorAll('.ps-relic').length;
                });}finally{gameState.region=initial;}
            });
            assert(counts.length>=10&&counts.every(n=>n===3),JSON.stringify(counts));
        }
        await p.evaluate(()=>PixelJourney.refresh());assert.deepEqual(await stock(),rows);
        const shot=label=>p.screenshot({path:out+'/'+label+'-'+width+'.png'});
        await p.locator('.ps-relic>.pj-art img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
        await shot('vault');
        const first=p.locator('[data-offer=vault_oneHand]');
        await first.locator('summary').click();
        await dressed(p,first.locator('img[data-wardrobe]'));
        assert((await first.locator('.ps-fitting p').first().innerText()).startsWith(await first.locator('.ps-bonuses').innerText()));
        await shot('fitting');assert.equal(await snap(),before);
        await first.locator('summary').click();
        const buy=()=>first.locator('button').click(),confirm=()=>p.dblclick('.ps-confirm .pj-primary');
        await buy();await p.evaluate(()=>{window.savedPut=storage.setItem;storage.setItem=()=>{throw Error('storage fixture');};});
        await confirm();await p.evaluate(()=>storage.setItem=savedPut);
        assert.equal(await snap(),before);
        assert.match(await p.innerText('#pj-notice'),/存檔失敗/);
        const price=parseInt(await first.locator('.ps-trade strong').innerText(),10);
        const name=await first.locator('h4').innerText();
        await buy();await confirm();await heard('sale');await p.click('.ps-receipt button');
        assert.equal(await first.locator('button').isDisabled(),true);
        assert.deepEqual(await p.evaluate(()=>[gameState.inventory.length,gameState.inventory[0].name,gameState.player.shards]),[1,name,2000-price]);
        assert(await p.evaluate(()=>JSON.parse(storage.getItem('pixel_rpg_game_save')).player.shopPurchases.vault_oneHand===gameState.player.shopPurchases.vault_oneHand));
        const after=await snap();
        await p.click('[data-offer=vault_shields] button');
        await p.clock.setSystemTime(new Date(await p.evaluate(()=>Date.now()+86400000)));
        await confirm();assert.equal(await snap(),after);assert.match(await p.innerText('#pj-notice'),/換日/);
        assert.equal(await first.locator('button').isDisabled(),false);
        assert.notDeepEqual(await stock(),rows);
        await visitService(p,'workshop');await shot('forge');
        await p.click('.pf-item[data-key="bag:0"]');
        const forgeBefore=await snap();
        await p.click('.pf-plan summary');await p.selectOption('.pf-plan select','15');
        await dressed(p,p.locator('.pf-preview[data-wardrobe]'));
        assert.match(await p.innerText('.pf-estimate'),/強化石 28/);
        await shot('plan');assert.equal(await snap(),forgeBefore);
        for(const [index,cue] of ['strike','quench','scrap'].entries()){
            await p.locator('.pf-tabs button').nth(index).click();
            await p.click('.pf-item[data-key="bag:0"]');
            await p.click('.pf-station>.pj-primary');
            await p.click('.pf-confirm .pj-primary');
            await heard(cue);
            await p.locator('.pf-forge').evaluate(n=>n.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=550;}));
            await shot(cue);
            await p.click('.pf-receipt button');
        }
        assert.deepEqual(errors,[]);console.log('PASS trades',width);
    }finally{await p.close();}
}
(async()=>{const browser=await chromium.launch();try{
    for(const size of [[1440,900],[390,844],[844,390]])await check(browser,...size);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
