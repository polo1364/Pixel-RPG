'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/approved-walk-qa');fs.mkdirSync(out,{recursive:true});
const art=require('../js/pixel-character-art.js');
const manifest=require('../assets/pixel-characters/source/whole-walk-v4/manifest.json');
let checks=0;function check(value,message){assert.ok(value,message);checks++;}
(async()=>{
 const browser=await chromium.launch({headless:true});const errors=[],http=[];
 try{
  for(const character of Object.values(art.catalog).filter(a=>manifest[a.id]))for(const[layout,width,height,mobile]of [['desktop',1440,900,false],['phone-portrait',390,844,true],['phone-landscape',844,390,true]]){
   const name=character.id+'-'+layout;
   const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});const page=await context.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322')&&r.status()>=400)http.push({url:r.url(),status:r.status()});});
   // Install before navigation: all game animation callbacks use one clock.
   await page.clock.install();if(!page.__openingSkip){page.__openingSkip=true;await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());}await page.goto('http://127.0.0.1:8322',{waitUntil:'load'});
   await page.click('#new-game-btn');await page.fill('#character-name','步態隔離驗收');await page.clock.runFor(200);await require('./pixel-pager-helpers.cjs').pickClass(page,character.name);
   await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');await page.waitForFunction(()=>window.PixelWorld?.active);await page.evaluate(name=>PixelCharacterArt.sprite(name).decode(),character.name);
   // 時鐘只裝不停的話，真實時間也會推進遊戲，每次取樣走的距離忽大忽小，步態會被跳過；停住後只由 runFor 推進。
   await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
   const pixelCheck=await page.evaluate(async({character,entry})=>{
    const load=async src=>{const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return c.getContext('2d');};
    const live=await load(PixelCharacterArt.get(character.name).sheet),approved=await load('assets/pixel-characters/source/whole-walk-v4/'+entry.approvedAtlas),idle=await load('assets/pixel-characters/source/whole-walk-v4/'+entry.idle);
    const matches=[];for(let row=0;row<4;row++)for(let col=0;col<5;col++){
     const a=live.getImageData(col*64,row*64,64,64).data,b=(col?approved:idle).getImageData(col?(col-1)*64:0,row*64,64,64).data;matches.push(a.every((v,i)=>v===b[i]));
    }return matches;
   },{character,entry:manifest[character.id]});pixelCheck.forEach((ok,i)=>check(ok,`${name}: reviewed whole pose / preserved idle ${i}`));
   const resourceBefore=await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,ap:gameState.player.ap,inventory:gameState.inventory}));
   for(const[key,dir]of [['ArrowRight','right'],['ArrowDown','down'],['ArrowLeft','left'],['ArrowUp','up']]){
    let cdp;
    // Each direction starts from the same open spot, so later directions are not walked into a wall.
    await page.evaluate(()=>{if(!window.walkStart){const s=PixelWorld.getSnapshot(),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(s.mapId),c),npcs=PixelLife.npcs(s.mapId),open=(x,y)=>[...Array(9).keys()].every(k=>[[k-4,0],[0,k-4]].every(([dx,dy])=>D.canStand(m,(x+dx+.5)*32,(y+dy+.5)*32)))&&npcs.every(n=>Math.hypot(n.x-x,n.y-y)>6)&&m.portals.every(n=>Math.hypot(n.x-x,n.y-y)>6);let best=null;for(let y=5;y<m.height-5&&!best;y++)for(let x=5;x<m.width-5&&!best;x++)if(open(x,y))best={x:(x+.5)*32,y:(y+.5)*32};window.walkStart=best||s.position;}PixelWorld.leave();gameState.pixelWorld={...gameState.pixelWorld,position:{...walkStart}};PixelWorld.enter();});
    if(mobile){const box=await page.locator(`[data-direction=${dir}]`).boundingBox();cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});}
    else{await page.locator('#pw-canvas').focus();await page.keyboard.down(key);}
    const seen=new Set();for(let i=0;i<10;i++){await page.clock.runFor(48);const s=await page.evaluate(()=>PixelWorld.getSnapshot());seen.add(s.animationFrame.column);check(s.moving&&s.facing===dir,`${name}: moves ${dir}`);}
    check([1,2,3,4].every(n=>seen.has(n)),`${name}: complete four-pose cycle ${dir}`);
    if(dir==='down')await page.screenshot({path:path.join(out,name+'-walking.png')});
    if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}else await page.keyboard.up(key);
    await page.clock.runFor(32);const stopped=await page.evaluate(()=>PixelWorld.getSnapshot());check(!stopped.moving&&stopped.facing===dir&&stopped.animationFrame.column===0,`${name}: stable idle ${dir}`);
   }
   check(resourceBefore===await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,ap:gameState.player.ap,inventory:gameState.inventory})),name+': no resource settlement from walking');
   await page.click('#pw-menu');check((await page.evaluate(()=>PixelWorld.getSnapshot())).inputCount===0,name+': menu clears input');await page.click('#pw-close-dialog');
   await page.screenshot({path:path.join(out,name+'-idle.png')});await context.close();
  }
  check(errors.length===0,'No browser runtime errors');check(http.length===0,'No local HTTP errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,http,characters:Object.keys(manifest),scope:'Integrated whole-pose walks. Isolated Chromium contexts; mobile emulation with actual touch events. No existing player save read. Art appearance requires separate visual review.'},null,2));console.log(`PASS integrated whole-pose walks: ${checks} checks`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
