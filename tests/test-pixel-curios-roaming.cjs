'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('../js/pixel-world-data.js'),N=require('../js/pixel-npc-data.js'),{sources}=require('./pixel-world-fixtures');
const catalog=D.createCatalog(sources),pool=catalog.entries.filter(e=>['town','village','region'].includes(e.kind));
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
// 商人每累積遊玩二十四小時（八個遊戲日）換一處，時間是遊玩累積的時間。
const DAY=24*60*60*1000,start=40*DAY,seen=new Set();
for(let i=0;i<366;i++){
    const now=start+i*DAY,visit=N.curiosVisit(catalog,now);seen.add(visit.mapId);
    check(pool.some(e=>e.id===visit.mapId),'only ordinary outdoor maps');
    check(JSON.stringify(visit)===JSON.stringify(N.curiosVisit(catalog,now+DAY-1)),'same game day stays fixed');
    check(visit.nextReset===now+DAY,'game day boundary');
    check(N.curiosVisit(catalog,visit.nextReset).day===visit.day+1,'new day starts exactly at midnight');
    check(JSON.stringify(visit)===JSON.stringify(N.curiosVisit({...catalog,entries:[...catalog.entries].reverse()},now)),'catalog order does not reroll');
}
check(seen.size===pool.length,'every ordinary map can be drawn, including locked regions');
check(!N.homes['town-curios'],'no permanent shop residence');
for(const entry of pool){
    const map=D.makeMap(entry,catalog),npcs=N.forMap(map,D.canStand,[],entry.id),merchant=npcs.find(n=>n.id==='town-curios');
    check(!!merchant&&npcs.filter(n=>n.id==='town-curios').length===1,entry.id+' one merchant');
    const queue=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]);
    const free=(x,y)=>D.canStand(map,(x+.5)*32,(y+.5)*32)&&npcs.every(n=>Math.hypot(x-n.x,y-n.y)*32>=20);
    for(let i=0;i<queue.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const p={x:queue[i].x+dx,y:queue[i].y+dy},key=p.x+','+p.y;
        if(!seen.has(key)&&free(p.x,p.y)){seen.add(key);queue.push(p);}
    }
    for(const n of npcs)check(queue.some(p=>Math.hypot(p.x-n.x,p.y-n.y)*32<58),entry.id+' reachable NPC '+n.id);
    for(const p of [...map.portals,...(map.stations||[])])check(queue.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<(map.portals.includes(p)?1:1.7)),entry.id+' reachable facility '+p.id);
    check(map.portals.every(p=>Math.hypot(p.x-merchant.x,p.y-merchant.y)>=3),entry.id+' merchant clear of portals');
}
let now=start;class Clock extends Date{static now(){return now;}}
const window={PixelWorldData:D,PixelNPCData:N,PixelWorldBridge:{sources:()=>sources}};
vm.runInNewContext(fs.readFileSync(require.resolve('../js/pixel-life.js'),'utf8'),{window,Date:Clock,getGameClock:()=>({played:now})});
const first=window.PixelLife.curiosVisit();
check(catalog.entries.flatMap(e=>window.PixelLife.npcs(e.id)).filter(n=>n.id==='town-curios').length===1,'exactly one merchant across the full world');
const before=window.PixelLife.npcs(first.mapId);
check(window.PixelLife.npcs(first.mapId)===before,'same-day NPC lists use cache');
do{now+=DAY;}while(N.curiosVisit(catalog,now).mapId===first.mapId);
const next=window.PixelLife.curiosVisit();
check(!window.PixelLife.npcs(first.mapId).some(n=>n.id==='town-curios'),'old cached map loses merchant at rollover');
check(window.PixelLife.npcs(next.mapId).some(n=>n.id==='town-curios'),'new cached map gains merchant at rollover');
check(!window.PixelLife.npcs('interior/town/curios').some(n=>n.id==='town-curios'),'old store remains empty');
const npc=window.PixelLife.npcs(next.mapId).find(n=>n.id==='town-curios');
let snapshot={active:true,mapId:next.mapId,position:{x:(npc.x+.5)*32,y:(npc.y+1.5)*32}};
window.PixelWorld={getSnapshot:()=>snapshot};
check(!window.PixelLife.curiosAccess(),'nearby purchase allowed');
snapshot.position.y+=64;check(!!window.PixelLife.curiosAccess(),'remote purchase blocked');
snapshot.active=false;check(!!window.PixelLife.curiosAccess(),'inactive world purchase blocked');
console.log(`PASS roaming curios ${checks} checks, ${pool.length} eligible maps`);
