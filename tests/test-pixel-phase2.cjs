'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const S=require('../js/pixel-save-slots.js');
const {navigate,held,snapshot}=require('./test-pixel-world-browser.cjs');
const out=path.resolve(__dirname,'../tmp/phase2-qa');fs.mkdirSync(out,{recursive:true});
let checks=0;const evidence=[];function check(value,label){assert.ok(value,label);checks++;evidence.push(label);}
async function create(page,i,first=false){
    if(first){if(!(globalThis.__openingSkip||=new WeakSet()).has(page)){await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());globalThis.__openingSkip.add(page);}await page.goto('http://127.0.0.1:8322');await page.click('#new-game-btn');}
    else {await page.click('#pw-menu');await page.getByRole('button',{name:'九職業角色名冊',exact:true}).click();await page.locator(`[data-slot="${S.ids[i]}"]`).click();}
    await page.fill('#character-name','驗收'+S.ids[i]);await page.getByRole('button',{name:S.names[i],exact:true}).click();await page.click('#confirm-character-btn');
    await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');await page.waitForFunction(()=>window.PixelWorld?.active);
}
async function service(page,name){await page.evaluate(()=>PixelLife.close());await page.click('#pw-menu');await page.locator('#pw-dialog').getByRole('button',{name:new RegExp('^'+name)}).click();}
async function reload(page){await page.reload();await page.click('#load-game-btn');await page.waitForFunction(()=>window.PixelWorld?.active);}
async function item(page,name){await page.locator('[data-bag-detail-token]').and(page.locator('[aria-label*='+JSON.stringify(name)+']')).first().click();await page.waitForFunction(()=>document.querySelector('#bag-hover-compare-panel')?.hidden===false);}
async function shot(page,name){await page.waitForTimeout(300);await page.screenshot({path:path.join(out,name+'.png')});}
(async()=>{const browser=await chromium.launch();const errors=[],http=[];let seed;
function watch(page){page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322')&&r.status()>=400)http.push(r.url());});page.on('dialog',d=>d.accept());}
try{
    const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();watch(page);
    await create(page,0,true);check((await snapshot(page)).mapId==='village','new character starts in village');
    seed=await page.evaluate(()=>getSaveSnapshot());
    await service(page,'背包與道具');await item(page,'出生禮包');
    await page.locator('#bag-hover-compare-panel').getByRole('button',{name:'使用',exact:true}).click();
    await page.waitForSelector('.starter-pack-reward-modal');
    const rewards=await page.evaluate(()=>({gold:gameState.player.gold,equipment:gameState.inventory.filter(i=>i.type!=='consumable').length,cards:gameState.cards.collection.length,companions:gameState.companions.owned.length,pack:gameState.inventory.some(i=>i.subtype==='starter_pack'),switchBlocked:PixelSlotsUI.switchTo('guardian')}));
    check(rewards.gold>=200 && rewards.equipment===3 && rewards.cards===2 && rewards.companions===1 && !rewards.pack,'starter pack follows existing complete reward flow');
    check(rewards.switchBlocked===false,'cannot switch during reward display');await shot(page,'starter-pack-desktop');
    await page.locator('.starter-pack-reward-modal').getByRole('button',{name:'確定',exact:true}).click();
    await service(page,'背包與道具');
    const weapon=await page.evaluate(()=>gameState.inventory.find(i=>i.type==='weapon'));
    await item(page,weapon.name);await page.locator('#bag-hover-compare-panel').getByRole('button',{name:'裝備',exact:true}).click();
    check(await page.evaluate(id=>gameState.player.equipment.weapon.id===id,weapon.id),'equip from live bag');
    await service(page,'角色與裝備');check((await page.locator('[data-equipment-slot="weapon"]').innerText()).includes(weapon.name),'native equipment summary reflects actual equipment');
    await page.locator('[data-equipment-slot="weapon"]').locator('..').getByRole('button',{name:'卸下',exact:true}).click();
    check(await page.evaluate(()=>!gameState.player.equipment.weapon),'unequip returns item to bag');
    await page.locator('[data-equipment-slot="weapon"]').click();const equipIndex=await page.evaluate(id=>currentEquipmentModalItems.findIndex(i=>i.id===id),weapon.id);await page.locator(`[data-equipment-modal-index="${equipIndex}"]`).click();
    check(await page.evaluate(id=>gameState.player.equipment.weapon.id===id,weapon.id),'equip via equipment selection');await shot(page,'character-desktop');
    await service(page,'詳細屬性');check((await page.locator('#pl-service').innerText()).includes('攻擊'),'detailed original statistics available');await shot(page,'stats-desktop');
    await service(page,'背包與道具');await page.evaluate(()=>{gameState.autoPotionConfig.enabled=false;gameState.player.hp=1;gameState.hpRegenTime=Date.now();});
    const potion=await page.evaluate(()=>gameState.inventory.find(i=>i.subtype==='hp_percent'));
    await item(page,potion.name);await page.evaluate(()=>persistGameSnapshot({recordOfflineTime:true}));await page.locator('#bag-hover-compare-panel').getByRole('button',{name:'使用',exact:true}).click();
    check(await page.evaluate(p=>gameState.player.hp>1 && gameState.inventory.find(i=>i.id===p.id).quantity===p.quantity-1,potion),'potion consumes one and heals');
    await service(page,'背包與道具');const selling=await page.evaluate(()=>gameState.inventory.find(i=>i.type!=='consumable'));
    const beforeSale=await page.evaluate(()=>gameState.player.gold);await item(page,selling.name);await page.locator('#bag-hover-compare-panel').getByRole('button',{name:/賣出/}).click();
    check(await page.evaluate(({id,gold})=>!gameState.inventory.some(i=>i.id===id)&&gameState.player.gold>gold,{id:selling.id,gold:beforeSale}),'sell equipment pays original price and removes item');
    await service(page,'一般商店');await page.waitForSelector('#pl-legacy button[onclick*="buyGeneralItemBatch"]');
    const buy=page.locator('#pl-legacy button[onclick*="buyGeneralItemBatch"]').first();const beforeBuy=await page.evaluate(()=>({gold:gameState.player.gold,count:gameState.inventory.find(i=>i.subtype==='hp_percent')?.quantity||0}));
    await buy.click();check(await page.evaluate(s=>gameState.player.gold===s.gold-75 && gameState.inventory.find(i=>i.subtype==='hp_percent').quantity===s.count+1,beforeBuy),'shop deducts 75 and adds one small potion');
    await shot(page,'shop-desktop');
    await page.evaluate(()=>{gameState.player.gold=74;});const poor=await page.evaluate(()=>JSON.stringify(gameState.inventory));await buy.click();
    check(await page.evaluate(s=>gameState.player.gold===74&&JSON.stringify(gameState.inventory)===s,poor),'insufficient funds changes neither items nor money');
    await page.evaluate(()=>{gameState.player.gold=150;});await buy.dblclick();check(await page.evaluate(()=>gameState.player.gold===0),'double purchase charges each accepted purchase once');
    // Preserve a normal state for all further checks; edge cases below use another isolated context.
    await page.evaluate(()=>{gameState.player.gold=1000;gameState.pixelStory.dialogue.guardianOnly=true;persistGameSnapshot({recordOfflineTime:true});PixelLife.close();});
    await reload(page);check(await page.evaluate(()=>gameState.inventory.filter(i=>i.type!=='consumable').length===1 && !!gameState.player.equipment.weapon && !gameState.inventory.some(i=>i.subtype==='starter_pack')),'reload does not duplicate starter rewards');
    for(let i=1;i<9;i++){
        await create(page,i);check(await page.evaluate(()=>gameState.inventory.length===1 && gameState.inventory[0].subtype==='starter_pack' && gameState.player.gold===200 && !gameState.pixelStory.dialogue.guardianOnly),'new '+S.ids[i]+' has fresh isolated state');
        await page.evaluate(i=>{gameState.player.gold=1000+i;gameState.pixelStory.dialogue['only'+i]=true;persistGameSnapshot({recordOfflineTime:true});},i);
    }
    check(await page.evaluate(()=>Object.keys(PixelSlotsUI.slots().slots).length===9),'all nine saved in one namespace');
    await service(page,'九職業角色名冊');await shot(page,'roster-desktop');
    for(let i=0;i<9;i++){
        if(i)await service(page,'九職業角色名冊');
        await page.locator(`[data-slot="${S.ids[i]}"]`).click();await page.waitForFunction(name=>window.PixelWorld?.active&&gameState.player.class===name,S.names[i]);
        check(await page.evaluate(i=>gameState.player.gold===1000+i && !!gameState.pixelStory.dialogue[i?'only'+i:'guardianOnly'],i),'switch/reload restores independent '+S.ids[i]);
    }
    await page.evaluate(()=>{isBattleInProgress=true;});check(await page.evaluate(()=>PixelSlotsUI.switchTo('guardian')===false && PixelSlotsUI.slots().activeId==='cloud'),'battle blocks switch');await page.evaluate(()=>{isBattleInProgress=false;});
    await page.evaluate(()=>{window.originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='pixel_rpg_game_save')throw Error('test quota');return originalStorageSet.call(this,k,v);};});
    check(await page.evaluate(()=>PixelSlotsUI.switchTo('guardian')===false && gameState.player.class==='雲霄真君' && PixelSlotsUI.slots().activeId==='cloud'),'failed save blocks switch without losing active character');
    const download=page.waitForEvent('download');await page.evaluate(()=>PixelSlotsUI.exportData(true));const exported=await download;await exported.saveAs(path.join(out,'isolated-nine-slots.json'));
    check(JSON.parse(fs.readFileSync(path.join(out,'isolated-nine-slots.json'),'utf8')).slots.cloud.player.class==='雲霄真君','export still works when storage writes fail');
    await page.evaluate(()=>{Storage.prototype.setItem=originalStorageSet;});
    await page.clock.install();await page.locator('#pw-canvas').focus();await held(page,'ArrowLeft',250);const position=await snapshot(page);
    await page.evaluate(()=>persistGameSnapshot({recordOfflineTime:true}));await reload(page);const restored=await snapshot(page);
    check(Math.hypot(position.position.x-restored.position.x,position.position.y-restored.position.y)<1 && restored.facing==='left','saved position and stopped facing survive reload');
    await page.clock.resume();
    console.log('Nine-slot and desktop life flow passed.');
    // Legacy migration and edge transactions never read or alter a real player profile.
    const legacyContext=await browser.newContext({viewport:{width:1440,height:900}});const legacy=await legacyContext.newPage();watch(legacy);
    const legacySeed=JSON.parse(JSON.stringify(seed));legacySeed.unknownFuture={preserve:[1,2,3]};legacySeed.pixelWorld={mapId:'bad-map',position:{x:-1,y:-1},facing:'wrong'};legacySeed.offline.lastOnlineTime=Date.now();
    const raw=JSON.stringify(legacySeed);await legacy.addInitScript(raw=>{if(!localStorage.getItem('phase2_seeded')){localStorage.setItem('pixel_rpg_game_save',raw);localStorage.setItem('phase2_seeded','1');}},raw);
    await legacy.goto('http://127.0.0.1:8322');await legacy.click('#load-game-btn');await legacy.waitForFunction(()=>window.PixelWorld?.active);
    check(await legacy.evaluate(raw=>localStorage.getItem('pixel_rpg_game_save_legacy_backup_v1')===raw&&gameState.unknownFuture.preserve.length===3,raw),'legacy migrated with byte-exact backup and unknown fields');
    check((await snapshot(legacy)).mapId==='village','invalid saved location falls back to village');
    await legacy.evaluate(()=>{gameState.maxInventory=50;for(let i=0;i<49;i++)gameState.inventory.push({id:'capacity-'+i,type:'head',name:'容量測試',rarity:'common'});});await service(legacy,'背包與道具');await item(legacy,'出生禮包');await legacy.locator('#bag-hover-compare-panel').getByRole('button',{name:'使用',exact:true}).click();
    check(await legacy.evaluate(()=>gameState.inventory.length===50&&gameState.inventory[0].subtype==='starter_pack'&&gameState.player.gold===200),'full bag does not consume starter pack or grant partial reward');
    await service(legacy,'一般商店');await legacy.locator('#pl-legacy button[onclick*="buyGeneralItemBatch"]').first().click();
    check(await legacy.evaluate(()=>gameState.player.gold===200&&gameState.inventory.length===50),'full bag blocks purchase without charge');
    await legacy.evaluate(()=>{gameState.maxInventory=50;PixelLife.close();});
    const invalid=await legacy.evaluate(async()=>{const before=localStorage.getItem('pixel_rpg_game_save');const ok=await PixelSlotsUI.importFile(new File(['{"player":{}}'],'bad.json'));return !ok && localStorage.getItem('pixel_rpg_game_save')===before;});check(invalid,'bad import leaves root unchanged');
    await legacy.evaluate(()=>PixelSlotsUI.open());const single={...legacySeed,player:{...legacySeed.player,name:'匯入單角',class:'狂戰真君'}};
    await legacy.locator('#ps-import').setInputFiles({name:'single.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(single))});
    await legacy.waitForFunction(()=>window.PixelWorld?.active&&gameState.player.name==='匯入單角');check(await legacy.evaluate(()=>!!PixelSlotsUI.slots().slots.guardian&&!!PixelSlotsUI.slots().slots.berserker),'single import preserves other classes');
    await legacy.evaluate(()=>PixelSlotsUI.open());await legacy.locator('#ps-import').setInputFiles(path.join(out,'isolated-nine-slots.json'));await legacy.waitForFunction(()=>window.PixelWorld?.active&&gameState.player.class==='雲霄真君');
    check(await legacy.evaluate(()=>Object.keys(PixelSlotsUI.slots().slots).length===9&&!!localStorage.getItem('pixel_rpg_game_save_before_import')),'full bundle import with dedicated backup');
    await legacyContext.close();await context.close();
    check(errors.length===0,'no browser JavaScript errors: '+errors.join(';'));check(http.length===0,'no local HTTP failures: '+http.join(';'));
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,evidence,errors,http},null,2));console.log(`Pixel phase 2 browser: ${checks} checks passed.`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
