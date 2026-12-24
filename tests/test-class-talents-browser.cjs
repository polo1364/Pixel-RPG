'use strict';
const {chromium}=require('playwright');
const {visitService,worldReady}=require('./pixel-service-test-helpers.cjs');
const {pickClass}=require('./pixel-pager-helpers.cjs');

async function exercise(page){
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    const {width,height}=page.viewportSize();
    const check=(ok,label)=>{if(!ok)throw Error(width+' '+label);};
    page.setDefaultTimeout(9000);
    await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());
    await page.goto('http://127.0.0.1:8322');
    await page.click('#new-game-btn');
    await page.fill('#character-name','劍術檢驗');
    await pickClass(page,'劍仙真君');
    await page.click('#confirm-character-btn');
    await page.getByText('方案一',{exact:true}).click();
    await page.click('#confirm-skill-btn');
    await page.waitForFunction(()=>window.PixelWorld?.active);
    await page.evaluate(()=>{gameState.player.level=100;recalculateStats();});
    await visitService(page,'talents');
    const btn=name=>page.getByRole('button',{name,exact:true});
    const node=id=>page.locator('[data-node="'+id+'"]');
    await page.click('.ct-entry');
    await page.waitForSelector('.ct-scroll');
    check(await page.locator('.ct-node').count()===73,'missing nodes');
    check(await page.locator('.ct-branch:visible').count()===(width<1061?1:3),'wrong visible tree count');
    await node('attack-01').click();
    await page.click('.ct-plus');
    check(await page.evaluate(()=>!gameState.classTalents.ranks['attack-01']),'draft persisted too early');
    await page.click('.ct-tabs [data-tree=support]');
    await node('support-e').click();
    check(await page.locator('.ct-plus').isDisabled(),'ultimate unlocked');
    check(await page.locator('.ct-area').evaluate(n=>n.innerText.length>10),'missing lock details');
    await page.click('.ct-tabs [data-tree=attack]');
    check((await node('attack-01').innerText()).includes('1/5'),'draft lost');
    await btn('取消草稿').click();
    check((await node('attack-01').innerText()).includes('0/5'),'cancel');
    await page.click('.ct-plus');
    await btn('確認配點').click();
    check(await page.evaluate(()=>gameState.classTalents.ranks['attack-01']===1),'apply');
    await btn('洗點').click();
    await btn('確認洗點').click();
    check(await page.evaluate(()=>!gameState.classTalents.ranks['attack-01']&&gameState.classTalents.respecCount===1),'reset');
    await node('attack-5l').click();
    check(await page.locator('.ct-card').count()===2,'missing comparison');
    await btn('天賦命盤').click();
    // Seed an immediately playable level-100 build in this disposable browser context.
    await page.evaluate(()=>{
        const ct=gameState.classTalents;
        for(const n of ClassTalents.getNodes(gameState)){
            if((n.tree==='attack'&&n.row<=4)||(n.tree==='support'&&n.row<=6&&!n.choiceGroup))ct.ranks[n.id]=n.maxRank;
        }
        gameState.player.skills=SharedSkillSystem.catalog.slice(0,3).map(s=>s.id);
        gameState.inventory.push({id:'test-ct',subtype:'skill_reset_easy',quantity:1});
        const reason=ClassTalents.validate(gameState,ct.ranks,100);
        if(reason)throw Error(reason);
        recalculateStats();
    });
    await page.click('.ct-entry');
    await node('attack-07').click();
    await page.click('.ct-plus');
    await btn('返回').click();
    check((await node('attack-07').innerText()).includes('0/2'),'cancel focus');
    await page.click('.ct-plus');
    await page.getByRole('button',{name:/^第 1 欄/}).click();
    await page.click('.ct-tabs [data-tree=support]');
    await node('support-11').click();
    await page.click('.ct-plus');
    await btn('確認配點').click();
    check(await page.locator('.ct-offer').count()===3,'scholar offers');
    await page.locator('.ct-offer').first().click();
    await btn('確認').click();
    const passive=await page.evaluate(()=>gameState.classTalents.passiveId);
    check(await page.evaluate(()=>ClassTalents.skills(gameState).length===4&&gameState.classTalents.focusSlot===0),'focus and passive');
    await btn('第四欄').click();
    await btn('重抽被動').click();
    await btn('確認重抽').click();
    check(await page.evaluate(id=>gameState.classTalents.passiveId!==id&&!gameState.inventory.some(item=>item.id==='test-ct'),passive),'reroll');
    const capacity=await page.evaluate(()=>gameState.maxInventory);
    await node('support-8l').click();
    await page.locator('.ct-plus').first().click();
    await node('support-13').click();
    await page.click('.ct-plus');
    await btn('確認配點').click();
    check(await page.evaluate(size=>gameState.maxInventory===size+2,capacity),'bag expansion');
    const dimensions=await page.evaluate(()=>{
        const area=document.querySelector('.ct-scroll'),panel=document.querySelector('.pn-builds');
        return [document.documentElement,panel,area,...document.querySelectorAll('.ct-area,.ct-actions')].map(n=>n.scrollWidth-n.clientWidth);
    });
    check(dimensions.every(n=>n<=1),'overflow '+dimensions);
    await page.waitForFunction(()=>[...document.querySelectorAll('.ct-branch img')].every(i=>i.complete&&i.naturalWidth===160));
    const snapshot=()=>page.evaluate(()=>JSON.stringify([gameState.classTalents,gameState.maxInventory,ClassTalents.skills(gameState)]));
    const expected=await snapshot();
    const load=async()=>{
        await page.reload();
        await page.click('#load-game-btn');
        await worldReady(page);
    };
    await load();
    check(await snapshot()===expected,'reload did not preserve talents, bag or passive');
    await page.evaluate(()=>{
        gameState.player.level=150;
        gameState.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);
        recalculateStats();updateUI();
        PixelServiceAccess.withContinuation('iteration',()=>PixelJourney.open('iteration'));
    });
    await btn('查看最終確認').click();
    await btn('確認迭代並保存').click();
    await page.waitForFunction(()=>gameState.iteration.count===1&&gameState.player.level===1);
    check(await snapshot()===expected,'iteration did not preserve talents, bag or passive');
    await load();
    check(await page.evaluate(()=>gameState.iteration.count===1&&gameState.player.level===1),'reload iteration');
    check(await snapshot()===expected,'iteration reload did not preserve talents, bag or passive');
    check(errors.length===0,errors.join('; '));
    return {width,height,dimensions,errors};
}

(async()=>{
    const browser=await chromium.launch();
    try{
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            const context=await browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900});
            try{console.log(await exercise(await context.newPage()));}finally{await context.close();}
        }
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
