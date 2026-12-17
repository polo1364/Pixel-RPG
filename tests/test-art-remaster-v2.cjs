'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
async function approach(p,id,mapId='village'){await p.evaluate(({id,mapId})=>{PixelJourney.close();PixelLife.close();PixelWorld.leave();mapId=PixelNPCData.location(id,mapId);const n=PixelLife.npcs(mapId).find(n=>n.id===id),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId);const pos=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>D.canStand(m,v.x,v.y)&&all.every(n=>Math.hypot(v.x-(n.x+.5)*32,v.y-(n.y+.5)*32)>20));gameState.pixelWorld={version:1,mapId,position:pos,facing:'up',spawnId:'village'};PixelWorld.enter();},{id,mapId});await p.clock.runFor(80);await p.keyboard.press('e');}
const out='previews/art-remaster-v2/after';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [width,height] of [[1440,900],[390,844],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:width!==1440,hasTouch:width!==1440});
  const errors=[],loaded=new Set();
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.url().includes('/assets/')&&r.ok())loaded.add(new URL(r.url()).pathname)});
  const shot=async name=>{
    await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src&&i.offsetWidth).map(i=>i.decode().catch(()=>{}))));
    await p.screenshot({path:out+'/'+width+'-'+name+'.png',timeout:6000});
  };
  await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
  await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','青禾');
  await require('./pixel-pager-helpers.cjs').pickClass(p,'劍仙真君');await shot('creation');
  await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');
  await p.waitForFunction(()=>window.PixelWorld?.active&&PixelWorldRenderer.buildingAtlases.get('assets/pixel-world/village-buildings/village.png')?.frames?.length===9);
  await p.clock.install();await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
  await p.clock.setFixedTime(new Date(2026,11,16,12,10));
  const room=await p.evaluate(()=>{
    const b=PixelVillageDesigns.buildingFor('village','inn');
    PixelJourney.close();PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'village',position:{x:(b.door.x+.5)*32,y:(b.door.y+2.25)*32},facing:'up',spawnId:'village'};
    PixelWorld.enter();return b.roomId;
  });
  await p.clock.runFor(140);await shot('village');
  await p.keyboard.down('ArrowUp');await p.clock.runFor(650);await p.keyboard.up('ArrowUp');
  assert.equal(await p.evaluate(()=>PixelWorld.getSnapshot().mapId),room);
  await shot('inn');
  await approach(p,'elder');await p.clock.runFor(120);await shot('elder');
  await p.evaluate(()=>{PixelLife.close();PixelJourney.close();gameState.inventory=PixelJourneyData.shop('recovery').slice(0,4).map((i,n)=>({...i,id:'art-'+n,type:'consumable',subtype:i.type,quantity:1}));
    gameState.inventory.push({id:'art-enhance',name:'強化石',type:'enhance_stone',quantity:1},
      {id:'art-weapon',type:'weapon',name:'破曉靈劍',setName:'破曉劍客',atk:25,quantity:1});
    PixelJourney.open('bag')});
  await p.clock.runFor(100);await shot('bag');
  assert(await p.locator('.pj-bag-cell').evaluateAll(cells=>cells.length>=6&&cells.every(cell=>{
    const title=cell.querySelector('strong'),tag=cell.querySelector('.pj-bag-grade,.pj-stack');
    return title.clientHeight>=title.scrollHeight&&(!tag||tag.getBoundingClientRect().top>=title.getBoundingClientRect().bottom-.5);
  })),'bag names and badges must have separate visible lines');
  await p.evaluate(()=>{PixelJourney.close();PixelWorld.leave();gameState.player.level=999;gameState.player.ap=999;gameState.pixelWorld={version:1,mapId:'azure_foothills',position:{x:400,y:700},facing:'down'};PixelWorld.enter()});
  await p.clock.runFor(120);await shot('field');
  await p.evaluate(()=>{
    const original=generateEnemy;
    generateEnemy=r=>{for(let i=0;i<500;i++){const foe=original(r,false);if(foe.catalogId==='azure-iron-wolf')return {...foe,hp:25000,maxHp:25000,speed:200};}throw Error('wolf unavailable')};
    try{if(!PixelBattle.encounter())throw Error('encounter')}finally{generateEnemy=original}
  });
  await p.clock.runFor(350);await p.waitForFunction(()=>PixelBattleVfx.active);
  await p.clock.runFor(120);await shot('battle');assert.deepEqual(errors,[]);
  assert.ok(await p.locator('.pb-arena').evaluate(e=>getComputedStyle(e).backgroundImage.includes('/backgrounds/azure_foothills.webp')));
  for(const part of ['sword-creation.png','sword-walk.png','map-021.png','frames/interior.png','dialogue.webp','poses-0.png','map-021-5.png','hp-large.png','enhance-stone.webp','dawn-swordmaster-weapon.webp','poses-1.png','village-buildings/village.png']){
    assert.ok([...loaded].some(f=>f.endsWith(part)),part);
  }
  if(width===1440&&process.argv.includes('--record')){
    fs.mkdirSync('tmp/art-remaster-v2/frames',{recursive:true});
    if(await p.locator('.atb-auto[aria-pressed=false]').count())await p.locator('.atb-auto').click({timeout:3000});
    for(let n=0;n<175;n++){
      await p.clock.runFor(40);
      await p.screenshot({path:'tmp/art-remaster-v2/frames/'+String(n).padStart(3,'0')+'.jpg',quality:91});
    }
  }
  console.log(width,[...loaded].filter(f=>/sword-creation|map-021-5|hp-large|poses-1|azure_foothills.webp|village-buildings.village/.test(f)));
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
