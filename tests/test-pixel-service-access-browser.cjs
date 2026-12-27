'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/service-access-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(value,label){assert.ok(value,label);results.push(label);}
async function start(p){await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','服務驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);}
// These position fixtures exist only in this disposable browser profile. Production has no access bypass.
async function atProvider(p,group){return p.evaluate(group=>{
    PixelLife.close();PixelWorld.leave();
    const b=PixelVillageDesigns.buildingFor('village',group),catalog=PixelWorldData.createCatalog(PixelWorldBridge.sources()),map=PixelWorldData.makeMap(catalog.get(b.roomId),catalog),npc=PixelLife.npcs(b.roomId).find(n=>n.serviceGroup===group);
    if(!npc)throw Error('missing provider '+group+' '+b.roomId);
    let position;for(const [dx,dy]of [[0,1],[1,0],[-1,0],[0,-1]]){const p={x:(npc.x+.5+dx)*32,y:(npc.y+.5+dy)*32};if(PixelWorldData.canStand(map,p.x,p.y,7,p)){position=p;break;}}
    if(!position)throw Error('provider cannot be reached '+group);
    gameState.pixelWorld={version:1,mapId:b.roomId,position,facing:'up'};PixelWorld.enter();PixelLife.talk(npc.id);return npc.id;
},group);}
(async()=>{const browser=await chromium.launch();try{
for(const [mode,width,height]of [['desktop',1440,900],['mobile',390,844]]){
const context=await browser.newContext({viewport:{width,height},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.stack||e.message));p.on('dialog',d=>d.accept());await start(p);
check(await p.locator('#pw-task-tracker').evaluate(n=>!n.open),mode+' integrated location tracker defaults to collapsed');
{
 const before=await p.locator('.pw-location').boundingBox();check(before.height<90,mode+' collapsed tracker leaves map visible');
 await p.locator('#pw-task-tracker summary').focus();await p.keyboard.press('Enter');
 check(await p.locator('#pw-task-tracker').evaluate(n=>n.open)&&await p.locator('#pw-story').isVisible(),mode+' keyboard opens preserved quest tracker');
 await p.keyboard.press('Enter');check(await p.locator('#pw-task-tracker').evaluate(n=>!n.open),mode+' keyboard closes tracker');
}
await p.screenshot({path:path.join(out,mode+'-map-hud.png')});
check(await p.evaluate(()=>!document.getElementById('pw-atlas')&&!document.getElementById('pw-quests')&&!!document.getElementById('pw-bag')&&!!document.getElementById('pw-character')),mode+' personal HUD restored, service shortcuts stay removed');
await p.keyboard.press('q');await p.keyboard.press('m');check(await p.evaluate(()=>!PixelJourney.active&&!document.getElementById('pw-dialog').open),mode+' Q/M no remote features');
check(await p.evaluate(()=>PixelJourney.open('bag')===true&&PixelJourney.active),mode+' personal bag allowed without NPC');await p.keyboard.press('Escape');
await p.click('#pw-menu');const menu=await p.locator('#pw-dialog-body').innerText();check(/角色與裝備/.test(menu)&&/背包與道具/.test(menu)&&!/每日委託|無盡塔|法寶閣|功法研習|世界總覽/.test(menu),mode+' menu includes personal pages and settings, excludes services');await p.screenshot({path:path.join(out,mode+'-settings-menu.png')});
await p.getByRole('button',{name:/自動整備設定/}).click();
await p.evaluate(()=>{gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;gameState.autoEquipment.salvageQuality=['common'];gameState.inventory=[{id:'fixture-gear',type:'weapon',name:'規則驗收裝備',rarity:'common',atk:99999}];window.fixtureBefore=JSON.stringify({inventory:gameState.inventory,equipment:gameState.player.equipment,materials:gameState.materials,stats:gameState.autoEquipment.stats});PixelAutoGear.reset(true);PixelJourney.refresh();});
check(await p.locator('.pa-batch').count()===0&&await p.locator('.pa-preview').count()===0,mode+' settings contain no batch or inventory preview');
for(const key of ['enabled','autoSalvage']){await p.locator('[data-setting='+key+']').click();await p.getByRole('button',{name:'確認套用',exact:true}).click();await p.getByRole('button',{name:'返回整備設定',exact:true}).click();}
check(await p.evaluate(()=>fixtureBefore===JSON.stringify({inventory:gameState.inventory,equipment:gameState.player.equipment,materials:gameState.materials,stats:gameState.autoEquipment.stats})&&gameState.autoEquipment.enabled&&gameState.autoEquipment.autoSalvage),mode+' toggles save future rules without immediate mutation');await p.keyboard.press('Escape');
await atProvider(p,'inn');check(await p.evaluate(()=>PixelServiceAccess.can('bag')&&!PixelServiceAccess.can('workshop')),mode+' real inn scoped services');await p.evaluate(()=>PixelLife.open('bag'));check(await p.locator('#pj-panel[data-screen=bag]').isVisible(),mode+' nearby inn opens bag');
check(await p.evaluate(()=>PixelJourney.open('skills')===false&&document.getElementById('pj-panel').dataset.screen==='bag'),mode+' inn cannot cross into cultivation');await p.keyboard.press('Escape');check(await p.evaluate(()=>PixelServiceAccess.can('bag')),mode+' close clears service session and preserves personal access');
await atProvider(p,'commissions');await p.evaluate(()=>{gameState.pixelStory ||= {};gameState.pixelStory.completed=['guardian.ch00'];gameState.pixelStory.claimed=['guardian.ch00'];PixelLife.open('story');});check(await p.locator('[data-tutorial=roads]').count()===1,mode+' real roads tutorial available in commissions');await p.locator('.pst-tip-actions').getByRole('button',{name:'查看相關功能',exact:true}).click();check(await p.evaluate(()=>document.getElementById('pj-panel').open&&document.getElementById('pj-panel').dataset.screen==='story'&&/行旅|驛站|江途/.test(document.getElementById('pj-notice').textContent)&&gameState.pixelStory.tutorialRead['guardian.ch01:roads']&&!PixelServiceAccess.can('atlas')),mode+' atlas tutorial shows provider contact and preserves story page');await p.keyboard.press('Escape');
check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode+' page fits viewport');await context.close();
}
check(!errors.length,'no browser runtime errors '+errors.join('; '));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS service access browser '+results.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
