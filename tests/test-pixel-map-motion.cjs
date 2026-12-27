'use strict';
// Living map scenery: every outdoor map draws, motion settings are honoured, fish stay in real water, gameplay data is untouched.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:900,height:700}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8322');await page.waitForFunction(()=>window.PixelMapMotion&&PixelWorldRenderer.terrain.complete&&PixelWorldRenderer.atlas.complete&&PixelWorldRenderer.lifeProps.complete);
 const report=await page.evaluate(()=>{
  const D=PixelWorldData,M=PixelMapMotion,catalog=D.createCatalog(PixelWorldBridge.sources()),view={width:480,height:320},rows=[],rooms=[];
  const real=Math.random;let randoms=0;Math.random=()=>{randoms++;return real();};
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=320;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const themes=new Set();
  for(const entry of catalog.entries){
   if(entry.kind==='interior'){
    const m=D.makeMap(entry,catalog),room={width:m.width*32,height:m.height*32},c=document.createElement('canvas');c.width=room.width;c.height=room.height;const g=c.getContext('2d',{willReadFrequently:true});
    PixelWorldRenderer.createGround(m);
    if(M.frame(m,room,{x:0,y:0},1000,{eco:true})||M.frame(m,room,{x:0,y:0},1000,{reduced:true}))rows.push({id:entry.id,error:'ignored motion settings'});
    const shot=t=>{g.clearRect(0,0,c.width,c.height);const f=M.frame(m,room,{x:0,y:0},t);f.ground(g);f.air(g);return g.getImageData(0,0,c.width,c.height).data;};
    const a=shot(9000).slice(),b=shot(9400);let changed=0,outside=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(a[i+3]!==b[i+3]||a[i]!==b[i])changed++;
     // Nothing may float in the dark beyond the walls.
     if(a[i+3]>40){const tx=x>>5,ty=y>>5;let near=false;for(let dy=-2;dy<3;dy++)for(let dx=-2;dx<3;dx++){const t=m.tiles[ty+dy]?.[tx+dx];if(t&&t!=='void'&&t!=='wall')near=true;}if(!near)outside++;}}
    // A window needs an outside wall and clear floor below; nothing tall may stand in front of it.
    const inside=t=>['floor','rug','solid'].includes(t),wrong=PixelWorldArt.roomWindows(m).filter(([x,y])=>[x,x+1].some(k=>m.tiles[y][k]!=='wall'||!inside(m.tiles[y+1][k])||m.tiles.slice(0,y).some(row=>inside(row[k]))||m.props.some(p=>p.furniture&&p.y===y+1&&k>=p.x-Math.floor(p.w/2)&&k<p.x-Math.floor(p.w/2)+p.w))).length;
    rooms.push({id:entry.id,wrong,changed,outside,fish:M.frame(m,room,{x:0,y:0},9000).fish().length});continue;}
   const wanted=['village','town','region'].includes(entry.kind)||!themes.has(entry.theme);if(!wanted)continue;themes.add(entry.theme);
   const map=D.makeMap(entry,catalog),before=JSON.stringify(map.tiles),cells=[];map.tiles.forEach((r,y)=>r.forEach((t,x)=>{if(t==='water')cells.push([x,y]);}));
   const c=cells[cells.length>>1]||[map.spawn.x,map.spawn.y],offset={x:Math.max(0,c[0]*32-240),y:Math.max(0,c[1]*32-160)};
   if(M.frame(map,view,offset,1000,{eco:true})||M.frame(map,view,offset,1000,{reduced:true}))rows.push({id:entry.id,error:'ignored motion settings'});
   const shot=t=>{ctx.fillStyle='#345';ctx.fillRect(0,0,480,320);const f=M.frame(map,view,offset,t);f.ground(ctx);f.air(ctx);return ctx.getImageData(0,0,480,320).data;};
   const a=shot(9000).slice(),b=shot(9400);let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1])changed++;
   let fish=0,dry=0;for(let t=0;t<40000;t+=250)for(const item of M.frame(map,view,offset,t).fish()){fish++;const x=item.fish.x/32|0,y=item.fish.y/32|0;if(map.tiles[y]?.[x]!=='water')dry++;}
   const texture=PixelWorldArt.theme(map).water,flow=M.flowField(map);
   rows.push({id:entry.id,theme:entry.theme,changed,fish,dry,texture,water:cells.length,still:cells.filter(([x,y])=>!flow[(y*map.width+x)*2]&&!flow[(y*map.width+x)*2+1]).length,same:before===JSON.stringify(map.tiles),leaves:M.frame(map,view,offset,9000).bend({sprite:0,x:300,y:300}),stone:M.frame(map,view,offset,9000).bend({sprite:4,x:300,y:300})});
  }
  Math.random=real;return {rows,rooms,randoms};
 });
 assert.equal(report.randoms,0,'scenery never consumes the shared random numbers');
 assert.ok(report.rows.length>=20);
 assert.ok(report.rooms.length>=70,'every room is covered');
 for(const r of report.rooms){assert.ok(r.changed>150,r.id+' visibly moves '+r.changed);assert.equal(r.wrong,0,r.id+' windows stand clear in outside walls');assert.equal(r.outside,0,r.id+' keeps effects inside the room');assert.equal(r.fish,0);}
 for(const r of report.rows){
  assert.ok(!r.error,r.id+' '+r.error);
  assert.ok(r.changed>40,r.id+' visibly moves '+r.changed);assert.ok(r.same,r.id+' keeps its tiles');
  assert.equal(r.dry,0,r.id+' fish leap only from water');assert.equal(r.stone,0,'rocks stand still');assert.ok(Number.isFinite(r.leaves)&&Math.abs(r.leaves)<.2,'trees bend gently');
  if([10,13].includes(r.texture))assert.equal(r.fish,0,r.id+' has no fish in ice or lava');
  assert.ok(r.still<=r.water*.1,r.id+' water has a direction '+r.still+'/'+r.water);
 }
 for(const id of ['village','azure_foothills','scarlet_forest'])assert.ok(report.rows.find(r=>r.id===id).fish>0,id+' has leaping fish');
 assert.deepEqual(errors,[]);console.log('PASS map motion '+report.rows.length+' maps '+report.rooms.length+' rooms');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
