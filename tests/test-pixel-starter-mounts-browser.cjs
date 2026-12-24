'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,step}=require('./pixel-encounter-helpers.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/mounts/starter');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];
const check=(value,label)=>{assert.ok(value,label);results.push(label);};
async function diffState(p,key,file){fs.writeFileSync(path.join(out,file),JSON.stringify(await p.evaluate(key=>{const changes=[];function diff(a,b,k){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const child of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[child],b[child],k+'.'+child);}else changes.push({key:k,before:a,after:b});}diff(JSON.parse(window[key]),gameState,'baseline');diff(JSON.parse(packActionBefore),gameState,'action');return changes;},key),null,2));}
async function load(p){
    /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');
    if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');
    await p.click('#new-game-btn');await p.fill('#character-name','新手限時坐騎');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');
    await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
    await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
}
async function openPack(p){
    const id=await p.evaluate(()=>gameState.inventory.find(i=>i.subtype==='starter_pack').id);
    await p.evaluate(()=>PixelJourney.open('bag'));
    for(let i=0;i<20&&!await p.locator('[data-item-id="'+id+'"]').isVisible();i++)await p.locator('.pj-bag-grid>.pvp-pager>button').last().click();
    await p.locator('[data-item-id="'+id+'"]').click();
    // Opening the inventory may refresh derived stats/resource clocks. Capture
    // the rollback baseline immediately before the action with those normalized.
    await p.evaluate(()=>{recalculateStats();checkAndRecoverResources();window.packActionBefore=JSON.stringify(gameState);});
    await p.getByRole('button',{name:'使用物品',exact:true}).click();
}
async function close(p){await p.locator('#pj-panel .pj-close').click();await p.clock.runFor(32);}
async function shorten(p,remaining){
    await p.evaluate(ms=>{const t=gameState.pixelMounts.starterTrial;t.expiresAt=Date.now()+ms;t.grantedAt=t.expiresAt-PixelMounts.trialDuration;},remaining);
}
(async()=>{
    const browser=await chromium.launch();
    try{
        for(const [mode,width,height] of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
            const c=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await c.newPage();
            p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('response',r=>{if(r.status()>=400)http.push(r.status()+' '+r.url());});
            await load(p);
            check(await p.evaluate(()=>!gameState.pixelMounts?.starterTrial),'no grant on creation '+mode);
            // Actual inventory action must roll back every reward and remain silent when storage fails.
            if(mode==='desktop'){
                await p.evaluate(()=>{window.packBefore=JSON.stringify(gameState);window.diskBefore=localStorage.getItem('pixel_rpg_game_save');window.audioBefore=PixelAudio.getSnapshot().counters.released;window.originalWrite=storage.setItem;storage.setItem=()=>{throw Error('QA full storage');};});
                await openPack(p);
                await diffState(p,'packBefore','failed-save-diff.json');
                check(await p.evaluate(()=>JSON.stringify(gameState)===packActionBefore),'failed save restores full state at action boundary');
                check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save')===diskBefore),'failed save preserves disk');
                check(await p.evaluate(()=>PixelAudio.getSnapshot().counters.released===audioBefore),'failed save emits no success sound');
                check(await p.locator('#pj-panel').getAttribute('data-screen')==='bag','failed save shows no receipt');
                check((await p.locator('#pj-notice').textContent()).includes('存檔失敗'),'failed save feedback');
                await p.evaluate(()=>storage.setItem=originalWrite);
                await p.evaluate(()=>{storage.setItem=()=>{};window.readbackBefore=JSON.stringify(gameState);window.readbackAudio=PixelAudio.getSnapshot().counters.released;});
                await openPack(p);
                await diffState(p,'readbackBefore','failed-readback-diff.json');
                check(await p.evaluate(()=>JSON.stringify(gameState)===packActionBefore),'readback failure restores full state at action boundary');
                check(await p.evaluate(()=>PixelAudio.getSnapshot().counters.released===readbackAudio),'readback failure emits no success sound');
                await p.evaluate(()=>storage.setItem=originalWrite);
            }
            const released=await p.evaluate(()=>PixelAudio.getSnapshot().counters.released);
            if(mode==='desktop')await p.evaluate(()=>{gameState.dailyQuests.lastReset=Date.now()-2*86400000;window.packWrites=0;storage.setItem=(...args)=>{packWrites++;return originalWrite.apply(storage,args);};});
            await openPack(p);
            if(mode==='desktop'){
                check(await p.evaluate(()=>packWrites===1),'nested daily reset cannot save partial rewards');
                await p.evaluate(()=>storage.setItem=originalWrite);
            }
            check(await p.locator('#pj-panel').getAttribute('data-screen')==='reward','actual pack success receipt '+mode);
            check((await p.locator('#pj-panel').textContent()).includes('首次追加隨機坐騎，限時 3 天'),'receipt includes duration '+mode);
            check(await p.locator('#pj-panel').textContent().then(text=>text.includes('靈獸苑')&&!text.includes('收藏養成')),'receipt directs player to current sanctuary NPC '+mode);
            const trial=await p.evaluate(()=>gameState.pixelMounts.starterTrial),id=trial.mountId;
            check(trial.expiresAt-trial.grantedAt===72*3600000,'saved 72 hour deadline '+mode);
            check(await p.evaluate(t=>JSON.stringify(PixelSlotsUI.slots().slots[PixelSaveSlots.ids[PixelSaveSlots.names.indexOf(gameState.player.class)]].pixelMounts.starterTrial)===JSON.stringify(t),trial),'trial in saved slot '+mode);
            check(await p.evaluate(()=>!gameState.pixelMounts.riding&&!gameState.pixelMounts.selectedId),'grant does not automatically ride '+mode);
            check(await p.evaluate(n=>PixelAudio.getSnapshot().counters.released===n+1,released),'one success sound '+mode);
            await p.screenshot({path:path.join(out,mode+'-receipt.png')});
            await close(p);await visitService(p,'mounts');
            check(await p.locator('[data-trial-status]').count()===1,'only drawn trial card '+mode);
            check((await p.locator('[data-trial-status]').textContent()).includes('剩餘 72 小時'),'remaining duration visible '+mode);
            check(await p.locator('.pmount-stable').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'stable fits viewport '+mode);
            check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no page overflow '+mode);
            await p.locator('[data-mount="'+id+'"] [data-mount-action=select]').click();
            check(await p.locator('[data-mount-action=toggle]').count()===0,'indoor trial selection does not mount '+mode);
            await p.evaluate(id=>PixelMountArt.ready(id,gameState.player.class),id);
            await p.screenshot({path:path.join(out,mode+'-stable.png')});await close(p);await field(p,'village');await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);
            const speed=await p.evaluate(id=>125*PixelMounts.getMount(id).multiplier,id);
            check(await p.evaluate(({id,speed})=>PixelWorld.getSnapshot().mountId===id&&PixelWorld.getSnapshot().moveSpeed===speed,{id,speed}),'trial riding speed '+mode);
            // Cross the deadline while holding real keyboard/touch movement.
            await field(p,'village');await shorten(p,200);
            await step(p,'right',mode!=='desktop',128);
            check(await p.evaluate(n=>PixelWorld.getSnapshot().moveSpeed===n,speed),'movement before expiry '+mode);
            const before=await p.evaluate(()=>PixelWorld.getSnapshot().position);
            await step(p,'right',mode!=='desktop',384);
            check(await p.evaluate(()=>PixelWorld.getSnapshot().moveSpeed===125&&!gameState.pixelMounts.selectedId&&!gameState.pixelMounts.riding),'walking during expiry '+mode);
            check(await p.evaluate(pos=>PixelWorld.getSnapshot().position.x>pos.x,before),'movement continues after expiry '+mode);
            await visitService(p,'mounts');
            check((await p.locator('[data-trial-status]').textContent()).startsWith('已到期'),'expired status '+mode);
            check(await p.locator('[data-mount="'+id+'"] [data-mount-action=select]').isDisabled(),'expired selection disabled '+mode);
            // Move the same saved trial's test deadline ahead to exercise the live page countdown.
            await shorten(p,1200);await p.evaluate(()=>PixelJourney.refresh());
            await p.locator('[data-mount="'+id+'"] [data-mount-action=select]').click();
            await p.clock.runFor(2200);
            check((await p.locator('[data-trial-status]').textContent()).startsWith('已到期'),'open stable updates at expiry '+mode);
            check(await p.locator('[data-mount="'+id+'"] [data-mount-action=select]').isDisabled(),'open stable disables expired controls '+mode);
            await p.screenshot({path:path.join(out,mode+'-expired.png')});
            await p.evaluate(()=>{gameState.player.level=10;gameState.pixelMounts.quests={...gameState.pixelMounts.quests,horse:{accepted:true,progress:3}};PixelJourney.refresh();});
            await p.locator('[data-mount=horse] [data-mount-action=claim]').click();await p.locator('[data-mount=horse] [data-mount-action=select]').click();await close(p);await field(p,'village');await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);
            check(await p.evaluate(()=>PixelWorld.getSnapshot().moveSpeed===175&&gameState.pixelMounts.starterTrial.claimed),'permanent horse usable beside expired trial '+mode);
            // A subsequent pack never rolls or renews the mount reward.
            const expired=await p.evaluate(()=>JSON.stringify(gameState.pixelMounts.starterTrial));
            await p.evaluate(()=>{gameState.inventory.push({id:'second-pack',type:'consumable',subtype:'starter_pack',name:'出生禮包',quantity:1});window.oldRoll=PixelMounts.rollStarterMount;PixelMounts.rollStarterMount=()=>{throw Error('must not redraw');};});
            await openPack(p);
            check(await p.evaluate(t=>JSON.stringify(gameState.pixelMounts.starterTrial)===t,expired),'second pack no redraw or renewal '+mode);
            check(!(await p.locator('#pj-panel').textContent()).includes('首次追加隨機坐騎，限時 3 天'),'second receipt contains no mount '+mode);
            await p.evaluate(()=>PixelMounts.rollStarterMount=oldRoll);await close(p);
            if(mode==='desktop'){
                // Real iteration retains the expiration and claim marker, including an expired trial.
                await p.evaluate(()=>{gameState.player.level=RegionWorldSystem.getIterationLevelTarget(gameState.iteration.count);gameState.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);gameState.apRegenTime=gameState.hpRegenTime=Date.now();});await visitService(p,'iteration');
                await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();
                check(await p.evaluate(t=>gameState.iteration.count===1&&JSON.stringify(gameState.pixelMounts.starterTrial)===t,expired),'iteration preserves trial deadline');
                await close(p);
                await p.evaluate(()=>{gameState.inventory.push({id:'iteration-pack',type:'consumable',subtype:'starter_pack',name:'出生禮包',quantity:1});});await openPack(p);
                check(await p.evaluate(t=>JSON.stringify(gameState.pixelMounts.starterTrial)===t,expired),'iteration pack cannot renew');await close(p);
                // Reload after an offline deadline must immediately walk without re-awarding.
                await shorten(p,1000);await p.evaluate(id=>{PixelMounts.perform('select',id);PixelMounts.perform('ride');persistGameSnapshot({recordOfflineTime:false,silent:true});},id);
                const offline=await p.evaluate(()=>gameState.pixelMounts.starterTrial);
                await p.clock.setSystemTime(offline.expiresAt+3600000);await p.reload();
                if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await p.clock.runFor(32);
                check(await p.evaluate(()=>PixelWorld.getSnapshot().moveSpeed===125&&!gameState.pixelMounts.riding),'offline expiry immediately walks after reload');
                check(await p.evaluate(t=>JSON.stringify(gameState.pixelMounts.starterTrial)===JSON.stringify(t),offline),'reload preserves original claim');
            }
            await c.close();console.log(mode+' starter mounts passed');
        }
        // Verify all trial art aliases use the exact original four-direction 48px rider poses.
        const artContext=await browser.newContext(),p=await artContext.newPage();p.on('pageerror',e=>errors.push(e.message));await load(p);
        const art=await p.evaluate(async()=>{
            const rows=[];
            for(const actor of Object.values(PixelCharacterArt.catalog))for(const mount of PixelMounts.trialCatalog){
                await PixelMountArt.ready(mount.id,actor.name);
                for(const direction of PixelCharacterArt.directions)for(const phase of [0,.01,.14]){
                    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=120;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx),calls=[];
                    ctx.drawImage=(...args)=>{calls.push({path:args[0].src,args:args.slice(1)});draw(...args);};
                    rows.push({ok:PixelMountArt.draw(ctx,mount.id,actor.name,80,100,direction,phase,phase>0),actor:actor.id,mount:mount.id,calls});
                }
            }
            return rows;
        });
        for(const row of art)check(row.ok&&row.calls[0].path.endsWith('/'+row.mount.replace('starter_','')+'.png')&&row.calls[1].path.endsWith('/'+row.actor+'-rider.png')&&row.calls[1].args[7]===48,'trial art '+row.actor+'/'+row.mount);
        const legacySave=await p.evaluate(()=>{const s=getSaveSnapshot();delete s.pixelMounts;s.iteration.count=3;return s;});
        await artContext.close();
        const legacyContext=await browser.newContext(),legacy=await legacyContext.newPage();legacy.on('pageerror',e=>errors.push(e.message));
        await legacy.addInitScript(save=>{if(!localStorage.getItem('pixel_rpg_game_save'))localStorage.setItem('pixel_rpg_game_save',JSON.stringify(save));},legacySave);
        await legacy.goto('http://127.0.0.1:8322');if(await legacy.locator('#pixel-opening[open]').count())await legacy.click('#po-film-skip');
        await legacy.click('#load-game-btn');await legacy.waitForFunction(()=>window.PixelWorld?.active);
        check(await legacy.evaluate(()=>gameState.iteration.count===3&&!gameState.pixelMounts?.starterTrial),'old single role save does not grant on login');
        await openPack(legacy);
        check(await legacy.evaluate(()=>gameState.pixelMounts.starterTrial.claimed&&gameState.pixelMounts.starterTrial.expiresAt-gameState.pixelMounts.starterTrial.grantedAt===PixelMounts.trialDuration),'old single role save grants at next pack');
        await legacyContext.close();check(!errors.length,'no browser runtime errors');check(!http.length,'no HTTP asset failures');
        fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS starter mounts browser '+results.length);
    }finally{await browser.close();}
})().catch(error=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,http,error:String(error)},null,2));console.error(error);process.exitCode=1;});
