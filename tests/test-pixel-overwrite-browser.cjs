'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/overwrite-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(value,label){assert.ok(value,label);results.push(label);}
async function home(p){await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');}
async function draft(p){
    if(await p.locator('#ps-slots[open]').count())await p.keyboard.press('Escape'); // the roster sheet now covers the title menu
    if(await p.locator('#new-game-btn').isVisible())await p.click('#new-game-btn');await require('./pixel-pager-helpers.cjs').showIdentity(p);await p.fill('#character-name','覆蓋新角色');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
    await require('./pixel-pager-helpers.cjs').showDifficulty(p);await p.locator('#px-creation-difficulty [data-game-difficulty="easy"]').click();
}
async function confirmOverwrite(p,accept){
    const event=p.waitForEvent('dialog');const click=p.click('#confirm-character-btn');const d=await event;
    check(d.type()==='confirm'&&d.message().includes('舊角色0')&&d.message().includes('其他職業保留'),'confirmation identifies replaced character and scope');
    if(accept)await d.accept();else await d.dismiss();await click;
}
(async()=>{const browser=await chromium.launch();try{
    for(const [mode,viewport] of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
        const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();
        p.on('pageerror',e=>errors.push(e.message));await home(p);
        // Build valid fixtures only in this disposable browser context.
        await p.click('#new-game-btn');await p.fill('#character-name','隔離樣本');
        await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');
        await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
        const original=await p.evaluate(()=>{
            const base=getSaveSnapshot(),bundle=PixelSlotsUI.slots();bundle.slots={};bundle.activeId='cloud';
            PixelSaveSlots.ids.forEach((id,i)=>{const s=JSON.parse(JSON.stringify(base));
                s.player.class=PixelSaveSlots.names[i];s.player.name='舊角色'+i;s.player.level=20+i;s.player.gold=5000+i;
                s.gameDifficulty='hard';s.overwriteMarker='old-'+i;s.pixelStory.completed=['old-quest'];
                bundle.slots[id]=s;
            });
            PixelWorld.leave();localStorage.setItem(PixelSaveSlots.KEY,JSON.stringify(bundle));return bundle;
        });
        await home(p);const before=await p.evaluate(()=>localStorage.getItem(PixelSaveSlots.KEY));
        await draft(p);await confirmOverwrite(p,false);
        check(await p.locator('#character-creation').isVisible()&&await p.evaluate(()=>localStorage.getItem(PixelSaveSlots.KEY))===before,mode+' declining retains old roster and creation screen');
        await confirmOverwrite(p,true);
        check(await p.evaluate(raw=>localStorage.getItem(PixelSaveSlots.KEY)===raw,before),mode+' confirming before skill selection does not write');
        await p.click('#ps-cancel-creation');await p.getByRole('button',{name:'備份與恢復',exact:true}).click();await p.click('#ps-slots .ps-actions button:last-child');
        check(await p.evaluate(raw=>localStorage.getItem(PixelSaveSlots.KEY)===raw,before),mode+' canceling skill selection retains old roster');
        await draft(p);await confirmOverwrite(p,true);await p.getByText('方案一',{exact:true}).click();
        if(mode==='desktop'){
            await p.evaluate(()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===PixelSaveSlots.KEY)throw Error('overwrite test quota');return qaSet.call(this,k,v);};});
            await p.click('#confirm-skill-btn');
            check(await p.evaluate(raw=>PixelSlotsUI.creating&&!PixelWorld.active&&localStorage.getItem(PixelSaveSlots.KEY)===raw,before),'failed overwrite retains old roster and retryable draft');
            check((await p.locator('#ps-creation-error').textContent()).includes('quota'),'overwrite save failure is visible');
            await p.evaluate(()=>{Storage.prototype.setItem=qaSet;});
        }
        await p.screenshot({path:path.join(out,mode+'-skills.png')});
        await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
        const saved=await p.evaluate(()=>PixelSlotsUI.slots());
        check(saved.activeId==='guardian'&&saved.slots.guardian.player.name==='覆蓋新角色'&&saved.slots.guardian.player.level===1&&saved.slots.guardian.gameDifficulty==='easy',mode+' same class is replaced with fresh character and selected difficulty');
        check(saved.slots.guardian.overwriteMarker===undefined&&!saved.slots.guardian.pixelStory.completed.includes('old-quest'),mode+' old progress does not leak into new character');
        for(const id of Object.keys(original.slots).filter(id=>id!=='guardian')){assert.deepEqual(saved.slots[id],original.slots[id]);check(true,mode+' retains '+id);}
        check(await p.evaluate(raw=>localStorage.getItem(PixelSaveSlots.KEY+'_before_overwrite')===raw,before),mode+' exact backup survives startGame autosave');
        await home(p);await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
        check(await p.evaluate(()=>gameState.player.name==='覆蓋新角色'&&gameState.gameDifficulty==='easy'),mode+' actual reload loads replacement');
        await p.evaluate(()=>PixelSlotsUI.open());
        check(await p.locator('#ps-slots').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().width<=innerWidth),mode+' roster fits viewport');
        await p.getByRole('button',{name:'備份與恢復',exact:true}).click();await p.getByRole('button',{name:'恢復覆蓋前備份',exact:true}).scrollIntoViewIfNeeded();
        await p.screenshot({path:path.join(out,mode+'-roster.png')});
        const event=p.waitForEvent('dialog');const click=p.getByRole('button',{name:'恢復覆蓋前備份',exact:true}).click();const d=await event;
        check(d.message().includes('覆蓋前九角色備份'),'recovery explains full roster scope');await d.accept();await click;
        await p.waitForFunction(()=>window.PixelWorld?.active&&gameState.player.name==='舊角色8');
        check(await p.evaluate(()=>PixelSlotsUI.slots().slots.guardian.player.name==='舊角色0'&&PixelSlotsUI.slots().slots.guardian.gameDifficulty==='hard'),mode+' recovery restores original character and original difficulty');
        await context.close();
    }
    check(!errors.length,'no browser runtime errors');
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
    console.log('PASS overwrite browser '+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
