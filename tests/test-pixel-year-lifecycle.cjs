'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {fresh} = require('./test-pixel-story.cjs');
const {visitService} = require('./pixel-service-test-helpers.cjs');
const Slots = require('../js/pixel-save-slots.js');
const runName = process.env.YEAR_RUN || '';
assert.match(runName,/^[a-z0-9-]*$/,'receipt subdirectory must be a simple run name');
const out = path.resolve(__dirname, '../tmp/year-simulation/lifecycle',runName);
fs.mkdirSync(out, {recursive:true});
const days = Number(process.env.YEAR_DAYS || 400);
const classCount = Number(process.env.YEAR_CLASSES || 9);
assert.ok(Number.isInteger(days) && days >= 1 && days <= 400);
assert.ok(Number.isInteger(classCount) && classCount >= 1 && classCount <= 9);
const start = Date.parse('2027-02-01T12:00:00+08:00');
const report = {status:'running', timezone:'Asia/Taipei', start:new Date(start).toISOString(), daysPerClass:days,
    seed:0x19a72c, classes:[], checks:0, errors:[], limitations:[
        'Accelerated calendar and production daily UI transactions; each class retains one character across all days.',
        'Quest objective events are injected through updateQuestProgress; this is persistence/economy testing, not natural combat or one-year balance validation.',
        'No 24-hour timer fast-forward: setSystemTime advances calendar only; every 30 days and at the end use a real browser reload.',
        'Disposable browser contexts; final snapshots are combined using the real slot manager in an isolated in-memory storage.'
    ]};
const receipt = () => fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
const check = (v,label) => {assert.ok(v,label);report.checks++;};
function durable(s) {
    return {class:s.player.class,name:s.player.name,level:s.player.level,exp:s.player.exp,gold:s.player.gold,
        shards:s.player.shards,quests:s.dailyQuests,materials:s.materials,titles:s.titles.unlocked,
        inventory:s.inventory,shopPurchases:s.player.shopPurchases};
}
async function daily(page, day, classIndex) {
    await page.clock.setSystemTime(start + day * 86400000);
    return page.evaluate(({day,classIndex}) => {
        let checks=0;
        function need(ok,label) {if(!ok)throw Error('day '+day+' '+gameState.player.class+': '+label);checks++;}
        let rng=(0x19a72c + classIndex*100003 + day*1009)>>>0;
        Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
        const before={gold:gameState.player.gold,shards:gameState.player.shards,total:gameState.dailyQuests.totalCompleted||0,
            stones:gameState.materials.enhanceStone||0,level:gameState.player.level};
        PixelDaily.reset();PixelJourney.refresh();
        const d=gameState.dailyQuests;
        need(new Date(d.lastReset).toDateString()===new Date().toDateString(),'current local day');
        need(d.quests.length===5 && new Set(d.quests.map(q=>q.id)).size===5,'five unique quests');
        need(d.completed.length===0 && d.totalCompleted===before.total && d.refreshCount===3,'new day clears only daily progress');
        need(d.quests.every(canCompleteQuest),'generated quests satisfy eligibility');
        const rewards=d.quests.reduce((a,q)=>({gold:a.gold+(q.rewards.gold||0),shards:a.shards+(q.rewards.shards||0)}),{gold:700,shards:13});
        function click(text,id) {
            const root=id ? document.querySelector('[data-quest="'+id+'"]') : document.querySelector('#pj-panel');
            const button=[...root.querySelectorAll('button')].find(b=>b.textContent===text&&!b.disabled);
            need(!!button,'available native '+text);button.click();
        }
        for(const q of d.quests)click('接取委託',q.id);
        for(const q of d.quests)updateQuestProgress(q.type,q.target,true);
        PixelJourney.refresh();
        for(const q of d.quests){click('領取報酬',q.id);click('確認領取');}
        need(d.completed.length===5 && new Set(d.completed).size===5,'five unique paid receipts');
        need(d.totalCompleted===before.total+5,'lifetime counter increases by five');
        need(d.rewardsClaimed.three&&d.rewardsClaimed.five,'both milestone receipts');
        need(gameState.player.gold===before.gold+rewards.gold,'exact daily gold ledger');
        need(gameState.player.shards===before.shards+rewards.shards,'exact daily shard ledger');
        const duplicate=JSON.stringify({gold:gameState.player.gold,shards:gameState.player.shards,exp:gameState.player.exp,level:gameState.player.level,daily:d});
        for(const q of d.quests)claimQuestReward(q.id);
        checkQuestMilestones();
        need(duplicate===JSON.stringify({gold:gameState.player.gold,shards:gameState.player.shards,exp:gameState.player.exp,level:gameState.player.level,daily:d}),'duplicate quest/milestone replay cannot pay');
        const item=GeneralShopItems.catalog.enhance_stone_bag;
        need(buyGeneralItem(item,true)===true,'production daily material purchase');
        need(gameState.player.gold===before.gold+rewards.gold-item.price,'exact spending ledger');
        need(gameState.materials.enhanceStone===before.stones+item.value,'permanent materials persist and accumulate');
        const purchase=gameState.player.shopPurchases[item.type+'_'+item.name];
        need(purchase.count===1&&new Date(purchase.lastReset).toDateString()===new Date().toDateString(),'daily shop allowance resets by local date');
        need(gameState.player.level>=before.level,'permanent level never decreases');
        for(const key of ['gold','shards','exp','level','hp','maxHp','ap','maxAp'])need(Number.isFinite(gameState.player[key])&&gameState.player[key]>=0,'finite nonnegative '+key);
        need(persistGameSnapshot({recordOfflineTime:false,silent:true}),'durable day-end save');
        const disk=JSON.parse(storage.getItem('pixel_rpg_game_save'));
        need(disk.dailyQuests.totalCompleted===d.totalCompleted&&disk.player.gold===gameState.player.gold&&disk.materials.enhanceStone===gameState.materials.enhanceStone,'JSON save roundtrip exact ledger');
        return {day,date:new Date().toLocaleDateString('en-CA'),quests:d.quests.map(q=>q.id),gold:gameState.player.gold,
            shards:gameState.player.shards,level:gameState.player.level,total:d.totalCompleted,stones:gameState.materials.enhanceStone,checks};
    },{day,classIndex});
}
(async()=>{
    const browser=await chromium.launch();const snapshots=[];
    try {
        for(let index=0;index<classCount;index++){
            const name=Slots.names[index];
            const context=await browser.newContext({timezoneId:'Asia/Taipei',viewport:{width:1440,height:900}});
            await context.addInitScript(seed=>{
                let state=seed>>>0;
                Math.random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
            },0x19a72c+index*100003);
            const page=await context.newPage();page.on('pageerror',e=>report.errors.push({class:name,error:e.message}));page.on('dialog',d=>d.accept());
            await fresh(page,name);await page.clock.setSystemTime(start);
            await visitService(page,'daily');
            const entry={name,days:[],reloads:0};report.classes.push(entry);
            for(let day=0;day<days;day++){
                entry.days.push(await daily(page,day,index));report.checks+=entry.days.at(-1).checks;
                if((day+1)%30===0 || day===days-1){
                    const before=await page.evaluate(()=>JSON.parse(storage.getItem('pixel_rpg_game_save')));
                    await page.evaluate(()=>PixelJourney.close());await page.reload();await page.click('#load-game-btn');await page.waitForFunction(()=>window.PixelWorld?.active);
                    const after=await page.evaluate(()=>JSON.parse(JSON.stringify(gameState)));
                    assert.deepEqual(durable(after),durable(before),name+' durable state after day '+(day+1)+' reload');report.checks++;entry.reloads++;
                    await visitService(page,'daily');receipt();console.log(name+' day '+(day+1)+' / '+days);
                }
            }
            const snapshot=await page.evaluate(()=>JSON.parse(storage.getItem('pixel_rpg_game_save')));
            check(snapshot.dailyQuests.totalCompleted===days*5,name+' exact lifetime total');snapshots.push(snapshot);
            fs.writeFileSync(path.join(out,Slots.ids[index]+'-final.json'),JSON.stringify(snapshot,null,2));
            entry.finalSha256=crypto.createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
            await context.close();receipt();
        }
        const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
        const manager=Slots.create(storage);for(const s of snapshots)manager.put(s,true);
        const baseline=manager.read().slots;
        for(const s of snapshots){const id=Slots.idFor(s.player.class);manager.activate(id);assert.deepEqual(manager.current(),s);report.checks++;
            manager.put(manager.current());assert.deepEqual(manager.read().slots,baseline);report.checks++;}
        check(Object.keys(baseline).length===classCount,'all simulated classes survive isolated roster aggregation');
        const probeContext=await browser.newContext({timezoneId:'Asia/Taipei',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
        const probe=await probeContext.newPage();probe.on('pageerror',e=>report.errors.push({class:'calendar-probe',error:e.message}));probe.on('dialog',d=>d.accept());
        await fresh(probe);await probe.clock.setSystemTime(start);await visitService(probe,'daily');
        report.calendarProbe=[];
        for(const date of ['2027-12-31','2028-01-01','2028-02-28','2028-02-29','2028-03-01']){
            const at=Date.parse(date+'T12:00:00+08:00');
            const row=await daily(probe,Math.round((at-start)/86400000),0);report.checks+=row.checks;
            const before=await probe.evaluate(()=>JSON.stringify({gold:gameState.player.gold,shards:gameState.player.shards,daily:gameState.dailyQuests,shop:gameState.player.shopPurchases}));
            await probe.clock.setSystemTime(at-86400000);
            await probe.evaluate(()=>{PixelDaily.reset();PixelJourney.refresh();for(const q of gameState.dailyQuests.quests)claimQuestReward(q.id);});
            check(await probe.evaluate(old=>old===JSON.stringify({gold:gameState.player.gold,shards:gameState.player.shards,daily:gameState.dailyQuests,shop:gameState.player.shopPurchases}),before),date+' backward calendar preserves paid daily ledger and shop allowance');
            check(await probe.locator('.pq-notice.is-done').count()===5,date+' mobile native UI retains five paid commissions after clock rollback');
            await probe.clock.setSystemTime(at);
            report.calendarProbe.push({date,backwardDay:new Date(at-86400000).toISOString(),checks:row.checks+2});
        }
        await probeContext.close();
        check(report.errors.length===0,'no browser runtime exceptions');
        if(days===400)check(report.classes.every(c=>c.days.some(d=>d.date==='2028-02-29')),'all classes cross actual leap day');
        report.status='passed';receipt();console.log('PASS year lifecycle '+report.checks+' checks');
    }finally{await browser.close();}
})().catch(e=>{report.status='failed';report.failure=String(e.stack||e);receipt();console.error(e);process.exitCode=1;});
