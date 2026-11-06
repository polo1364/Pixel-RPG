'use strict';

// Position fixtures are confined to disposable test profiles. Access is granted
// by the production NPC conversation, never by replacing the access checks.
async function visitService(page, feature) {
    if (['bag', 'character', 'stats', 'supplies', 'autoGearSettings'].includes(feature)) {
        await page.evaluate(feature => { PixelJourney.close(); PixelJourney.open(feature); }, feature);
        return;
    }
    await page.evaluate(feature => {
        PixelJourney.close(); PixelLife.close(); PixelWorld.leave();
        const group = Object.keys(PixelServiceAccess.groups).find(group => PixelServiceAccess.groups[group].includes(feature));
        if (!group) throw Error('No NPC group for ' + feature);
        const building = PixelVillageDesigns.buildingFor('village', group);
        const data = PixelWorldData, catalog = data.createCatalog(PixelWorldBridge.sources());
        const map = data.makeMap(catalog.get(building.roomId), catalog);
        const npcs = PixelLife.npcs(building.roomId), npc = npcs.find(npc => npc.serviceGroup === group);
        const position = [[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy]) => ({x:(npc.x + .5 + dx)*32,y:(npc.y + .5 + dy)*32}))
            .find(point => data.canStand(map,point.x,point.y) && npcs.every(other => Math.hypot(point.x-(other.x+.5)*32,point.y-(other.y+.5)*32)>20));
        if (!position) throw Error('No standing position for ' + feature);
        gameState.pixelWorld = {version:1,mapId:building.roomId,position,facing:'up',spawnId:'village'};
        PixelWorld.enter(); PixelLife.talk(npc.id);
    }, feature);
    while (await page.getByRole('button', {name:'繼續交談',exact:true}).count()) {
        await page.getByRole('button', {name:'繼續交談',exact:true}).click();
    }
    await page.locator(`[data-service="${feature}"]`).click();
    await page.locator(feature === 'atlas' ? '#pw-dialog.pw-atlas-dialog' : `#pj-panel[data-screen="${feature === 'offline' ? 'reward' : feature}"]`).waitFor({state:'visible'});
}

async function visitCurios(page) {
    const {approachCurios}=require('./pixel-curios-helpers.cjs');
    await page.evaluate(()=>PixelJourney.close());
    await approachCurios(page);
    await page.evaluate(()=>PixelLife.talk('town-curios'));
    while(await page.getByRole('button',{name:'繼續交談',exact:true}).count()) {
        await page.getByRole('button',{name:'繼續交談',exact:true}).click();
    }
    await page.getByRole('button',{name:'鑑看奇物',exact:true}).click();
    await page.locator('#pj-panel[data-screen=curios]').waitFor({state:'visible'});
}

// After a load, records without a stored difficulty ask once (legacy prompt); answer 普通 and continue.
async function worldReady(page) {
    await page.waitForFunction(() => window.PixelWorld?.active || !!document.querySelector('#px-legacy-difficulty[open]'));
    if (await page.locator('#px-legacy-difficulty[open]').count()) {
        await page.locator('#px-legacy-difficulty').getByRole('button', {name:'普通', exact:true}).click();
        await page.locator('#px-legacy-difficulty').getByRole('button', {name:/確認難度並保存/}).click();
        await page.waitForFunction(() => window.PixelWorld?.active);
    }
}
module.exports = {visitService,visitCurios,worldReady};
