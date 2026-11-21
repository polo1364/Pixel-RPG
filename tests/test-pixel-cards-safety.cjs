'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/cards-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(v,t){assert.ok(v,t);results.push(t);}
(async()=>{const browser=await chromium.launch();try{
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','卡牌隔離');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 const bundle=await p.evaluate(()=>{
  const b=PixelSlotsUI.slots(),base=getSaveSnapshot();b.slots={};
  PixelSaveSlots.ids.forEach((id,i)=>{const s=JSON.parse(JSON.stringify(base));s.player.class=PixelSaveSlots.names[i];s.player.name='隔離角色'+i;s.player.gold=1000+i;s.cards={schemaVersion:2,equipped:Array(8).fill(null),slot1:null,slot2:null,collection:[{...CultivationCardSystem.createCardInstance('sword_clear_heart','Common'),uuid:'isolated-'+i}],shards:{Common:100+i},combat:null,stats:{totalCardsObtained:1}};b.slots[id]=s;});return b;
 });
 await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();
 const navigation=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles({name:'isolated-nine.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});await navigation;await p.waitForFunction(()=>window.PixelWorld?.active);
 const ids=Object.keys(bundle.slots);
 for(let i=0;i<ids.length;i++){
  if(i){await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();const nav=p.waitForEvent('load');await (await require('./pixel-pager-helpers.cjs').reveal(p,'#ps-slots [data-slot="'+ids[i]+'"]')).click();await nav;await require('./pixel-service-test-helpers.cjs').worldReady(p);}
  check(await p.evaluate(i=>gameState.cards.collection[0].uuid==='isolated-'+i&&gameState.cards.shards.Common===100+i,i),'native switch loads only card data for '+ids[i]);
  await p.evaluate(()=>{PixelJourney.close();PixelServiceAccess.withContinuation('cards',()=>PixelJourney.open('cards'));});await (await require('./pixel-pager-helpers.cjs').reveal(p,'.pc-deck [data-slot="7"]')).click();await p.locator('.pc-card').click();await p.getByRole('button',{name:'裝備到第 8 格',exact:true}).click();
  check(await p.evaluate(i=>gameState.cards.equipped[7]==='isolated-'+i&&gameState.cards.equipped.filter(Boolean).length===1,i),'native slot eight equip saved for '+ids[i]);await p.keyboard.press('Escape');
 }
 check(await p.evaluate(()=>PixelSaveSlots.ids.every((id,i)=>{const s=PixelSlotsUI.slots().slots[id];return s.cards.equipped[7]==='isolated-'+i&&s.cards.collection.length===1&&s.cards.shards.Common===100+i;})),'all nine saved card states remain isolated after real switching');
 await p.click('#pw-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();const downloadPromise=p.waitForEvent('download');await p.getByRole('button',{name:'備份與恢復',exact:true}).click();await p.getByRole('button',{name:'匯出九角色',exact:true}).click();const download=await downloadPromise;await download.saveAs(path.join(out,'isolated-nine-export.json'));
 const exported=JSON.parse(fs.readFileSync(path.join(out,'isolated-nine-export.json'),'utf8'));check(ids.every((id,i)=>exported.slots[id].cards.equipped[7]==='isolated-'+i),'export includes all nine independent decks');
 const reimport=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles(path.join(out,'isolated-nine-export.json'));await reimport;await p.waitForFunction(()=>window.PixelWorld?.active);check(await p.evaluate(()=>gameState.cards.equipped[7]==='isolated-8'&&PixelSlotsUI.slots().activeId==='cloud'),'nine-role export reimport restores active card deck');
 // A real map encounter must consume the equipped card effects through the original engine.
 await p.clock.install();await p.evaluate(()=>{gameState.cards.collection.push({...CultivationCardSystem.createCardInstance('sword_cleaving_mountain','Common'),uuid:'battle-active'});gameState.cards.equipped[0]='battle-active';gameState.cards.slot1='battle-active';saveGame();});await field(p);await walk(p);
 check(await p.evaluate(()=>PixelBattle.active&&isBattleInProgress&&!!gameState.cards.combat),'map encounter initializes original equipped-card battle runtime');
 check(await p.evaluate(()=>PixelServiceAccess.withContinuation('cards',()=>PixelJourney.open('cards'))===false&&!PixelJourney.active),'card book cannot open during battle');
 await p.clock.runFor(4000);const combat=await p.evaluate(()=>gameState.cards.combat);fs.writeFileSync(path.join(out,'card-combat.json'),JSON.stringify(combat,null,2));
 check(combat&&Object.keys(combat.cooldowns||{}).includes('battle-active'),'original active card executes and starts its cooldown');
 await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.getByRole('button',{name:'返回青禾村',exact:true}).click();
 check(await p.evaluate(()=>PixelWorld.active&&gameState.cards.equipped[0]==='battle-active'),'battle return retains the saved card deck');
 check(!errors.length,'no safety runtime errors');fs.writeFileSync(path.join(out,'safety-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS card safety '+results.length);await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'safety-failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
