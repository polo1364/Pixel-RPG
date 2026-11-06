'use strict';

// Isolated browser fixtures: approach the day's real NPC without changing its schedule.
async function approachCurios(page) {
    await page.evaluate(() => {
        PixelLife.close();PixelWorld.leave();
        const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),visit=PixelLife.curiosVisit();
        const entry=c.get(visit.mapId),map=D.makeMap(entry,c),all=PixelLife.npcs(visit.mapId),npc=all.find(n=>n.id==='town-curios');
        if(entry.kind==='region'||entry.regionId)gameState.player.level=Math.max(gameState.player.level,RegionWorldSystem.getRegionUnlockLevel(entry.index,gameState.iteration?.count||0));
        updateUI();
        const position=[[0,1],[0,-1],[1,0],[-1,0]].map(([x,y])=>({x:(npc.x+x+.5)*32,y:(npc.y+y+.5)*32}))
            .find(p=>D.canStand(map,p.x,p.y)&&all.every(n=>Math.hypot(p.x-(n.x+.5)*32,p.y-(n.y+.5)*32)>20));
        if(!position)throw Error('Daily merchant has no reachable approach');
        gameState.pixelWorld={version:1,mapId:visit.mapId,position,facing:'up',spawnId:'village'};
        PixelWorld.enter();
        if(PixelLife.curiosAccess())throw Error(PixelLife.curiosAccess());
    });
}
module.exports={approachCurios};
