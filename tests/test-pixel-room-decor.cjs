'use strict';
// Every room: dressing exists, never traps the player or blocks people, and agrees between runs.
const assert=require('assert'),R=require('../js/pixel-room-decor.js'),D=require('../js/pixel-world-data.js'),V=require('../js/pixel-village-designs.js'),W=require('../js/pixel-world-life.js');

const catalog=D.createCatalog(require('./pixel-world-fixtures.js').sources);
const rooms=catalog.entries.filter(e=>e.kind==='interior'&&!e.chronicle);let pieces=0;
for(const entry of rooms){
    const map=D.makeMap(entry,catalog),again=D.makeMap(entry,catalog),id=entry.id,open=(x,y)=>['floor','rug'].includes(map.tiles[y]?.[x]);
    assert.deepStrictEqual(map.props,again.props,id+' deterministic');
    const dressing=map.props.filter(p=>p.dressing);pieces+=dressing.length;
    assert(dressing.length>=2,id+' still bare: '+dressing.length);assert(map.dressing.areas.length>=1,id+' has a finished floor area');
    for(const p of dressing)assert(R.PIECES[p.furniture],id+' known piece '+p.furniture);
    const seen=new Set([map.spawn.x+','+map.spawn.y]),list=[[map.spawn.x,map.spawn.y]];
    for(const[x,y]of list)for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(open(a,b)&&!seen.has(a+','+b)){seen.add(a+','+b);list.push([a,b]);}
    map.tiles.forEach((row,y)=>row.forEach((_,x)=>assert(!open(x,y)||seen.has(x+','+y),`${id} unreachable floor ${x},${y}`)));
    const actor=V.roomFor(id)?.actor;
    for(const p of [map.spawn,...map.stations,...map.portals,...(actor?[actor]:[])])assert(D.canStand(map,(p.x+.5)*32,(p.y+.5)*32),`${id} blocked ${p.x},${p.y}`);
    for(const a of map.dressing.areas)for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++)assert(open(x,y),id+' painted area stays walkable');
}
console.log('PASS room decor '+rooms.length+' rooms '+pieces+' pieces');
