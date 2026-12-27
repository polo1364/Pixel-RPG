'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/prop-collision-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],records=[],errors=[];
function check(value,message){assert.ok(value,message);checks.push(message);}
async function enter(page,id,position){
 await page.evaluate(({id,position})=>{
  PixelLife.close();PixelWorld.leave();gameState.player.level=999;gameState.player.ap=100;
  const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(id),c);
  window.propTestOriginalContext ||= PixelWorldBridge.context;
  PixelWorldBridge.context=()=>({...propTestOriginalContext(),...(m.entry.kind==='time'?{cycleName:m.entry.rule.cycleName}:{})});
  gameState.pixelWorld={version:1,mapId:id,position,facing:'down',spawnId:'village'};PixelWorld.enter();
 },{id,position});await page.clock.runFor(32);await page.locator('#pw-canvas').focus();
}
async function walk(page,direction,mobile,ms=1000){
 if(mobile){const box=await page.locator(`[data-direction="${direction}"]`).boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.clock.runFor(ms);await page.mouse.up();}
 else{const key='Arrow'+direction[0].toUpperCase()+direction.slice(1);await page.keyboard.down(key);await page.clock.runFor(ms);await page.keyboard.up(key);}
 await page.clock.runFor(32);
}
async function ready(page){await page.evaluate(async()=>Promise.all([PixelWorldRenderer.atlas,PixelWorldRenderer.interiorProps,PixelWorldRenderer.lifeProps,PixelCharacterArt.sprite(gameState.player.class)].map(i=>i.decode())));await page.clock.runFor(32);}
async function main(){const browser=await chromium.launch();try{
 for(const[mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const mobile=mode!=='desktop',context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await fresh(page);
  const cases=await page.evaluate(()=>{
   const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),found=new Set(),result=[];
   for(const e of c.entries){const map=D.makeMap(e,c),npcs=PixelLife.npcs(e.id);
    for(const prop of map.props){
     const key=prop.decoration!==undefined?'decoration:'+prop.decoration:
      prop.sprite===0&&prop.solid===false?'decorative-tree':e.id==='town'&&prop.sprite===0&&prop.solid?'road-tree':
      prop.solid===false&&[6,15].includes(prop.sprite)?'decorative-stone:'+prop.sprite:
      prop.solid&&[1,4,5,6,8,11,15].includes(prop.sprite)?'scenery:'+prop.sprite:null;
     if(!key||found.has(key))continue;
     const bounds=PixelWorldLife.collisionBounds(prop),cx=(bounds.left+bounds.right)/2,cy=(bounds.top+bounds.bottom)/2;
     const options=[{direction:'right',start:{x:bounds.left-18,y:cy},limit:cx},{direction:'left',start:{x:bounds.right+18,y:cy},limit:cx},
      {direction:'down',start:{x:cx,y:bounds.top-18},limit:cy},{direction:'up',start:{x:cx,y:bounds.bottom+18},limit:cy}];
     const test=options.find(t=>D.canStand(map,t.start.x,t.start.y)&&npcs.every(n=>Math.hypot(t.start.x-(n.x+.5)*32,t.start.y-(n.y+.5)*32)>32)
      &&map.portals.every(p=>Math.hypot(t.start.x-(p.x+.5)*32,t.start.y-(p.y+.5)*32)>50));
     if(test){result.push({key,mapId:e.id,prop,bounds,...test});found.add(key);}
    }
   }
   return result;
  });
  check(cases.filter(c=>c.key.startsWith('decoration:')).length===14,mode+' all fourteen placed dressing types covered');
  check(cases.some(c=>c.key==='decorative-tree')&&cases.some(c=>c.key==='road-tree'),mode+' current decorative and town trees covered');
  check(cases.filter(c=>c.key.startsWith('scenery:')).length===7,mode+' seven old physical scenery types covered');
  check(cases.filter(c=>c.key.startsWith('decorative-stone:')).length===2,mode+' shrine and dragon statue cannot be bypassed by decorative flags');
  const legacy=cases.find(c=>c.mapId.startsWith('interior/')&&c.key.startsWith('decoration:'));
  const overlapping={x:(legacy.bounds.left+legacy.bounds.right)/2,y:(legacy.bounds.top+legacy.bounds.bottom)/2};
  await enter(page,legacy.mapId,overlapping);
  check((await page.evaluate(()=>PixelWorld.getSnapshot())).mapId===legacy.mapId,mode+' old saved position inside a new blocker keeps its map');
  const escape=await page.evaluate(({id,position})=>{
   const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(id),c),npcs=PixelLife.npcs(id);
   return ['right','left','down','up'].find(direction=>{let p=position;for(let i=0;i<60;i++)p=D.move(map,p,direction,.064,npcs);return D.canStand(map,p.x,p.y);});
  },{id:legacy.mapId,position:overlapping});
  check(!!escape,mode+' overlapping position has a safe escape direction');await walk(page,escape,mobile);
  const escaped=await page.evaluate(()=>PixelWorld.getSnapshot());
  check(await page.evaluate(({id,pos})=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.canStand(D.makeMap(c.get(id),c),pos.x,pos.y);},{id:legacy.mapId,pos:escaped.position}),mode+' old saved overlap escapes with actual movement');
  records.push({mode,key:'saved-overlap',mapId:legacy.mapId,actual:escaped.position});
  for(const test of cases){
   await enter(page,test.mapId,test.start);await ready(page);
   const before=await page.evaluate(()=>PixelWorld.getSnapshot());check(Math.hypot(before.position.x-test.start.x,before.position.y-test.start.y)<.1,mode+' valid approach '+test.key);
   await walk(page,test.direction,mobile);const after=await page.evaluate(()=>PixelWorld.getSnapshot());
   const sign=['right','down'].includes(test.direction)?1:-1,axis=['left','right'].includes(test.direction)?'x':'y';
   check(after.mapId===test.mapId&&(after.position[axis]-test.limit)*sign<0,mode+' movement cannot cross '+test.key);
   check(Math.hypot(after.position.x-before.position.x,after.position.y-before.position.y)>1,mode+' input really moved before blocking '+test.key);
   check(await page.evaluate(({id,pos})=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.canStand(D.makeMap(c.get(id),c),pos.x,pos.y);},{id:test.mapId,pos:after.position}),mode+' feet remain outside obstacle '+test.key);
   records.push({mode,...test,actual:after.position});
   if(test.key==='decoration:3'||test.key==='road-tree')await page.screenshot({path:path.join(out,mode+'-'+test.key.replace(':','-')+'.png'),scale:'css'});
  }
  // Chests only appear outdoors: use a clear stretch of village ground.
  const spot=await page.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('village'),c),npcs=PixelLife.npcs('village');
   for(let y=3;y<m.height-3;y++)for(let x=3;x<m.width-4;x++)if([-1,0,1,2].every(d=>D.canStand(m,(x+d+.5)*32,(y+.5)*32))&&[...npcs,...m.portals,...(m.stations||[])].every(n=>Math.hypot(n.x-x,n.y-y)>4)&&m.props.every(n=>Math.hypot(n.x-x,n.y-y)>3))return window.propTestChest={x,y};});
  for(const opened of [false,true]){
   await page.evaluate(opened=>{const s=gameState.pixelTreasure,id=s.epoch+':prop-test-chest';s.maps.village=[{x:propTestChest.x+1,y:propTestChest.y,id}];if(opened)s.opened[id]='village';else delete s.opened[id];},opened);
   const from=(spot.x)*32;await enter(page,'village',{x:from,y:(spot.y+.72)*32});await walk(page,'right',mobile,800);
   const after=await page.evaluate(()=>PixelWorld.getSnapshot());check(after.position.x>from&&after.position.x<from+30,mode+' '+(opened?'open':'closed')+' chest stops real movement');
   check(after.nearTreasure===(opened?null:await page.evaluate(()=>gameState.pixelTreasure.epoch+':prop-test-chest')),mode+' closed chest remains interactable');records.push({mode,key:'chest',opened,actual:after.position});
  }
  await enter(page,'interior/town/residence',{x:336,y:15.72*32});await ready(page);await walk(page,'left',mobile,700);
  const wardrobe=await page.evaluate(()=>{
   const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get('interior/town/residence'),c),p=map.props.find(p=>p.furniture==='cabinet'),pos=PixelWorld.getSnapshot().position;
   const image=PixelWorldRenderer.interiorProps,cell=image.naturalWidth/4,w=p.w*32,x=(p.x+.5)*32-w/2-(p.w%2===0?16:0),y=(p.y+.85)*32-w;
   const sample=document.createElement('canvas');sample.width=image.naturalWidth;sample.height=image.naturalHeight;const ctx=sample.getContext('2d');ctx.drawImage(image,0,0);
   const alpha=pos.x<x+w?ctx.getImageData(Math.floor(cell+(pos.x-x)/w*cell),Math.floor((pos.y-y)/w*cell),1,1).data[3]:0;
   return {position:pos,alpha,drawRight:x+w,collisionRight:(p.x-Math.floor(p.w/2)+p.w)*32};
  });check(wardrobe.drawRight===wardrobe.collisionRight&&wardrobe.alpha===0,mode+' cabinet edge aligns and does not swallow feet');records.push({mode,key:'wardrobe',...wardrobe});await page.screenshot({path:path.join(out,mode+'-wardrobe.png'),scale:'css'});
  await enter(page,'village',{x:435,y:718.7108133971292});await ready(page);
  check((await page.evaluate(()=>PixelWorld.getSnapshot())).position.x===435,mode+' house approach starts outside expanded foundation');
  await walk(page,'left',mobile,700);
  const house=await page.evaluate(()=>PixelWorld.getSnapshot());check(house.mapId==='village'&&house.position.x<435&&house.position.x>359.08133971291863,mode+' guesthouse side base blocks movement');records.push({mode,key:'house',actual:house.position});await page.screenshot({path:path.join(out,mode+'-house.png'),scale:'css'});
  // New collision must not break real doorway entry/exit.
  await enter(page,'village',{x:10.5*32,y:25.5*32});await walk(page,'up',mobile,1000);check((await page.evaluate(()=>PixelWorld.getSnapshot())).mapId==='interior/village/inn',mode+' actual door entry still works');
  await walk(page,'down',mobile,1000);check((await page.evaluate(()=>PixelWorld.getSnapshot())).mapId==='village',mode+' actual door exit still works');
  for(const file of ['index.html','js/pixel-world-data.js','js/pixel-world-life.js','js/pixel-world-renderer.js','js/pixel-world-view.js']){
   const response=await page.request.get('http://127.0.0.1:8322/'+file);const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');check(response.status()===200&&hash(await response.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',file))),mode+' HTTP serves current '+file);
  }
  await context.close();console.log(mode+' prop movement passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,records,errors},null,2));console.log('PASS prop collision browser '+checks.length+' checks / '+records.length+' movement cases');
}finally{await browser.close();}}
main().catch(error=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(error),checks,records,errors},null,2));console.error(error);process.exitCode=1;});
