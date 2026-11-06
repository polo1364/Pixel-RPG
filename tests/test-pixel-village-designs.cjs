'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const V=require('../js/pixel-village-designs.js'),D=require('../js/pixel-world-data.js');
const {sources}=require('./pixel-world-fixtures.js');
const catalog=D.createCatalog(sources);let checks=0;
const check=(condition,message)=>{assert.ok(condition,message);checks++;};
function reachable(map){
    const queue=[map.spawn],seen=new Set([`${map.spawn.x},${map.spawn.y}`]);
    for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
        const p={x:queue[i].x+dx,y:queue[i].y+dy},key=`${p.x},${p.y}`;
        if(!seen.has(key)&&D.canStand(map,(p.x+.5)*32,(p.y+.5)*32)){seen.add(key);queue.push(p);}
    }
    return seen;
}
check(V.settlements.length===8,'seven villages and one city');
const signatures=new Set(),floorPlans=new Set();
for(const settlement of V.settlements){
    check(settlement.buildings.length===9,`${settlement.key}: nine service buildings`);
    check(new Set(settlement.buildings.map(b=>b.serviceGroup)).size===9,`${settlement.key}: nine stable groups`);
    check(settlement.districts.length===3,`${settlement.key}: three districts`);
    const metadata=V.buildingFrames[settlement.key],png=fs.readFileSync(path.resolve(__dirname,'../assets/pixel-world/village-buildings',settlement.key+'.png'));
    check(crypto.createHash('sha256').update(png).digest('hex')===metadata.sha256,'measured source rectangle metadata matches actual PNG');
    check(png.readUInt32BE(16)===metadata.width&&png.readUInt32BE(20)===metadata.height,'source dimensions match');
    check(metadata.frames.length===9,'all nine building source frames');
    for(const f of metadata.frames)check(f.x>=0&&f.y>=0&&f.width>0&&f.height>0&&f.x+f.width<=metadata.width&&f.y+f.height<=metadata.height,'authored rectangle is inside source atlas');
    const exterior=D.makeMap(catalog.get(settlement.mapId),catalog),outside=reachable(exterior);
    for(const building of settlement.buildings){
        check(V.buildingFor(settlement.mapId,building.serviceGroup)===building,'service lookup');
        check(V.roomFor(building.roomId)===building,'room lookup');
        const entry=catalog.get(building.roomId),map=D.makeMap(entry,catalog),inside=reachable(map);
        const types=building.layout.furniture.map(f=>f[2]);
        check(types.length>=5&&types.length<=8,'intentional work-area furniture count');
        if(building.serviceGroup==='forge')check(types.includes('forge')&&types.includes('anvil')&&!building.layout.rugs.length,'forge has bare stone working floor');
        if(building.serviceGroup==='herbs')check(types.includes('drying')&&types.includes('alchemy'),'herb room has distinct drying and preparation work areas');
        if(building.serviceGroup==='sanctuary')check(types.includes('stall')&&types.includes('hay')&&types.includes('basin')&&!types.includes('bed'),'sanctuary has animal care equipment');
        if(building.serviceGroup==='travel')check(types.includes('mapTable')&&types.includes('packs'),'travel room has map and packing areas');
        if(building.serviceGroup==='commissions')check(types.includes('counter')&&types.includes('bench'),'commission office has reception and waiting areas');
        check(entry.parentId===settlement.mapId,'correct reciprocal exterior');
        check(exterior.portals.some(p=>p.target===entry.id&&p.serviceGroup===building.serviceGroup),'dedicated entrance');
        check(outside.has(`${building.door.x},${building.door.y}`),`${entry.id}: exterior door reachable`);
        check(outside.has(`${building.landing.x},${building.landing.y}`),`${entry.id}: exterior landing reachable`);
        const f=building.footprint;
        for(let y=f.y;y<f.y+f.height;y++)for(let x=f.x;x<f.x+f.width;x++){
            check(exterior.tiles[y][x]==='solid',`${entry.id}: explicit building collision survives road carving ${x},${y}`);
        }
        for(const point of [map.spawn,...map.portals,...map.stations,building.actor]){
            check(D.canStand(map,(point.x+.5)*32,(point.y+.5)*32),`${entry.id}: actor/station/exit can stand at ${point.x},${point.y}`);
            check(inside.has(`${point.x},${point.y}`),`${entry.id}: actor/station/exit connected at ${point.x},${point.y}`);
        }
        check(inside.has(`${building.actor.x},${building.actor.y+1}`),`${entry.id}: provider approachable`);
        signatures.add(JSON.stringify({tiles:map.tiles,furniture:map.props}));
        floorPlans.add(JSON.stringify([building.layout.floors,building.layout.partitions]));
        const preserved={x:(map.spawn.x+.5)*32+3,y:(map.spawn.y+.5)*32};
        check(JSON.stringify(D.safeLanding(map,preserved))===JSON.stringify(preserved),'valid position preserved exactly');
        const obstacle=map.props[0],saved={x:(obstacle.x+.5)*32,y:(obstacle.y+.5)*32};
        const rescued=D.safeLanding(map,saved,[building.actor]);
        check(D.canStand(map,rescued.x,rescued.y),'legacy furniture overlap rescued onto connected floor');
        check(map.portals.every(p=>Math.hypot(rescued.x-(p.x+.5)*32,rescued.y-(p.y+.5)*32)>58),'rescue avoids automatic portal');
    }
    const roof=settlement.buildings[0],legacy={x:(roof.x+.5)*32,y:(roof.y+.5)*32};
    const rescued=D.safeLanding(exterior,legacy);
    check(D.canStand(exterior,rescued.x,rescued.y),'old outdoor overlap rescued');
}
check(signatures.size===72,'all72 geometry and furniture signatures are distinct');
check(floorPlans.size===72,'all72 authored floor/partition combinations are distinct');
check(new Set(V.settlements.flatMap(s=>s.buildings).map(b=>JSON.stringify(b.actor))).size>=16,'providers are placed in distinct authored working positions');
check(new Set(V.settlements.flatMap(s=>s.buildings).map(b=>b.layout.exit.x)).size>=8,'room entrances vary across the architecture');
for(const id of ['interior/village/elder','interior/town/residence','interior/town/curios',
    ...V.settlements.filter(s=>!['village','town'].includes(s.key)).map(s=>`interior/${s.mapId}/home`)]){
    check(Boolean(catalog.get(id)),`${id}: legacy story residence preserved`);
    const map=D.makeMap(catalog.get(id),catalog);
    check(map.portals.some(p=>p.target===map.entry.parentId),'legacy exit preserved');
}
check(V.settlements.flatMap(s=>s.buildings).filter(b=>b.serviceGroup==='inn').every(b=>b.key==='inn'),'legacy inns retain IDs');
console.log(`PASS village designs: ${checks} checks, 72 authored rooms, ${floorPlans.size} floor/partition plans`);
