'use strict';
// 離線收益已移除：離開再久也不會產生收益；舊存檔留下的待領收據載入時只入帳一次。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{worldReady}=require('./pixel-service-test-helpers.cjs'),{field,walk,settle}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/offline-removed-qa');fs.mkdirSync(out,{recursive:true});
const errors=[];let checks=0;
function check(ok,label){assert.ok(ok,label);checks++;console.log('PASS '+label);}
const oldField=pending=>({lastOnlineTime:0,totalOfflineTime:5,rewardsClaimed:!pending,combatSnapshot:{level:1},stats:{totalGoldEarned:9,totalExpEarned:9,claimCount:1},...(pending?{pendingRewards:pending}:{})});
const receipt={modelVersion:2,offlineTime:28800000,offlineHours:8,goldReward:12345,expReward:40,shardReward:7,companionExpReward:17,petExpReward:19,
    itemDrops:[{id:'old-gear-1',name:'舊收據長劍',type:'weapon',rarity:'common',atk:1},{id:'old-gear-2',name:'舊收據護手',type:'gloves',rarity:'common',def:1}],
    consumableDrops:[{id:'old-potion',type:'consumable',subtype:'hp',name:'小回血丹',recovery:.25,quantity:2}],cardDrops:[],shardDrops:{Common:3}};
// 先離開遊戲再改存檔，避免關頁存檔把改動蓋掉。
async function reload(p,edit,arg){
    await p.evaluate(()=>saveGame());await p.goto('about:blank');
    await p.goto('http://127.0.0.1:8322');
    // 頁面開著時改存檔會被當成另一個分頁寫入，所以改完要重新整理。
    if(edit){await p.evaluate(edit,arg);await p.reload();}
    await p.click('#load-game-btn');
}
const setOffline=offline=>{const bundle=JSON.parse(localStorage.getItem('pixel_rpg_game_save')),s=bundle.slots[bundle.activeId];offline.lastOnlineTime=Date.now()-3*86400000;s.offline=offline;s.apRegenTime=s.hpRegenTime=Date.now();localStorage.setItem('pixel_rpg_game_save',JSON.stringify(bundle));};
const snap=()=>({gold:gameState.player.gold,exp:gameState.player.exp,level:gameState.player.level,shards:gameState.player.shards||0,cardShards:gameState.cards.shards?.Common||0,
    companion:gameState.companions.owned[0]?.exp,pet:gameState.pets.collection[0]?.exp,held:(gameState.player.pendingEquipmentReturns||[]).map(i=>i.id),items:gameState.inventory.map(i=>i.id),
    potions:gameState.inventory.filter(i=>i.name==='小回血丹').reduce((n,i)=>n+(i.quantity||1),0),offline:'offline'in gameState,
    saved:(b=>'offline'in b.slots[b.activeId])(JSON.parse(localStorage.getItem('pixel_rpg_game_save')))});
async function run(browser,mode){
    const mobile=mode==='mobile',context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),p=await context.newPage();
    p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('dialog',d=>{errors.push(mode+' dialog: '+d.message());d.accept();});
    await fresh(p);await p.evaluate(()=>saveGame());
    let s=await p.evaluate(snap);check(!s.offline&&!s.saved,mode+' 新角色存檔不再有離線欄位');
    await reload(p,setOffline,oldField(null));await worldReady(p);
    let after=await p.evaluate(snap);
    check(after.gold===s.gold&&after.exp===s.exp&&after.items.length===s.items.length,mode+' 離開三天沒有任何收益');
    check(!after.offline&&!after.saved,mode+' 舊欄位載入後移除');
    check(!await p.evaluate(()=>PixelJourney.active||!!document.querySelector('[id*=offline-rewards]')),mode+' 沒有離線視窗');
    // 舊收據：行囊只剩一格，裝不下的要進待取清單，不能遺失。
    await p.evaluate(()=>{const g=gameState;g.autoEquipment.enabled=false;g.autoEquipment.autoSalvage=false;
        g.companions.owned=[{id:'rat',level:1,exp:0,expToNext:100}];g.companions.active='rat';
        g.pets.collection=[{...PixelPetsFixture()}];g.pets.equipped=g.pets.collection[0].instanceId;
        g.inventory=g.inventory.filter(i=>i.type!=='consumable'||i.name!=='小回血丹');g.maxInventory=50;
        while(g.inventory.length<49)g.inventory.push({id:'fill-'+g.inventory.length,type:'ring',name:'佔位'+g.inventory.length,rarity:'common',atk:1});
        function PixelPetsFixture(){return {instanceId:'pet-old',family:'mecha',stage:0,level:1,exp:0,expToNext:100,awakening:0};}
    });
    s=await p.evaluate(snap);
    await reload(p,setOffline,oldField(receipt));await worldReady(p);after=await p.evaluate(snap);
    check(after.gold===s.gold+12345&&after.exp===s.exp+40&&after.shards===s.shards+7&&after.cardShards===s.cardShards+3,mode+' 舊收據的靈石、歷練、碎片入帳');
    check(after.companion===17&&after.pet===19,mode+' 舊收據的旅伴與靈獸經驗入帳');
    check(['old-gear-1','old-gear-2'].every(id=>[...after.items,...after.held].filter(x=>x===id).length===1),mode+' 行囊滿時裝備各保留一件');
    check(after.potions===2||after.held.includes('old-potion'),mode+' 行囊滿時補給不遺失');
    check(!after.offline&&!after.saved,mode+' 入帳後刪除收據');
    await p.screenshot({path:path.join(out,mode+'-after-receipt.png')});
    await reload(p);await worldReady(p);
    const again=await p.evaluate(snap);check(again.gold===after.gold&&again.exp===after.exp&&again.companion===17&&again.pet===19&&again.items.length===after.items.length&&again.held.length===after.held.length,mode+' 重新載入不重複入帳');
    // 客舍與畫面文字
    check(await p.evaluate(()=>!Object.values(PixelServiceAccess.groups).flat().includes('offline')&&!PixelSettlements.serviceFamilies?.inn?.some(x=>x[0]==='offline')),mode+' 客舍不再提供領取');
    check(!await p.evaluate(()=>document.documentElement.textContent.includes('離線收益')),mode+' 頁面沒有離線收益文字');
    // 有未完交戰時，收據等交戰結束後的下一次載入才入帳。
    await p.evaluate(()=>{gameState.player.pendingEquipmentReturns=[];gameState.inventory.length=0;gameState.player.hp=gameState.player.maxHp;});
    await p.clock.install();await field(p);await walk(p);const gold=await p.evaluate(()=>gameState.player.gold);
    await reload(p,setOffline,oldField({goldReward:500,expReward:0}));await p.waitForFunction(()=>window.PixelBattle?.phase==='combat');
    check(await p.evaluate(g=>gameState.player.gold===g&&gameState.offline?.pendingRewards.goldReward===500,gold),mode+' 未完交戰先保留舊收據');
    await p.evaluate(()=>{gameState.pixelBattle=null;clearActiveEncounter();persistGameSnapshot({silent:true});});
    await p.goto('about:blank');await p.goto('http://127.0.0.1:8322');await p.click('#load-game-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
    check(await p.evaluate(g=>gameState.player.gold===g+500&&!gameState.offline,gold),mode+' 交戰後入帳一次');
    await context.close();
}
(async()=>{const browser=await chromium.launch();try{await Promise.all(['desktop','mobile'].map(mode=>run(browser,mode)));assert.deepEqual(errors,[]);console.log('PASS offline removed '+checks);}finally{await browser.close();}})().catch(e=>{console.error(e,errors);process.exitCode=1;});
