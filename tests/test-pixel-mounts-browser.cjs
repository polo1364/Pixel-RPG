'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,step,walk}=require('./pixel-encounter-helpers.cjs');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/full-simulation/mounts/riding');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];
function check(value,label){assert.ok(value,label);results.push(label);}
async function setup(p){
 /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');
 if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');
 await p.click('#new-game-btn');await p.fill('#character-name','坐騎驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
 await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
}
async function close(p){await p.locator('#pj-panel .pj-close').click();await p.clock.runFor(32);}
async function showAtSpawn(p){await p.evaluate(()=>{PixelWorld.leave();delete gameState.pixelWorld;PixelWorld.enter();});await p.clock.runFor(32);}
async function defeat(p){await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.getByRole('button',{name:'返回青禾村',exact:true}).click();await p.clock.runFor(32);await p.evaluate(()=>{gameState.player.hp=gameState.player.maxHp;});}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)http.push(r.url()+' '+r.status());});
  await setup(p);check(await p.evaluate(()=>PixelWorld.getSnapshot().moveSpeed===125&&!gameState.pixelMounts),mode+' legacy starts walking');
  await visitService(p,'mounts');
  check(await p.locator('#pj-panel[data-screen=mounts]').isVisible(),mode+' sanctuary NPC opens stable');
  check(await p.locator('[data-mount=beast] [data-mount-action=accept]').isDisabled(),mode+' level 50 gate');
  check(await p.locator('[data-mount=sword] [data-mount-action=accept]').isDisabled(),mode+' level 100 gate');
  await p.evaluate(()=>{gameState.player.level=10;gameState.pixelMounts={...gameState.pixelMounts,quests:{...gameState.pixelMounts?.quests,horse:{accepted:true,progress:3}}};PixelJourney.refresh();});
  await p.locator('[data-mount=horse] [data-mount-action=claim]').click();
  check(await p.evaluate(()=>gameState.pixelMounts.owned.length===1&&!gameState.pixelMounts.riding&&gameState.pixelMounts.selectedId===null),mode+' claim does not mount or select');
  await p.evaluate(()=>{gameState.player.level=100;for(const id of ['beast','sword']){const m=PixelMounts.getMount(id);gameState.pixelMounts.quests[id]={accepted:true,progress:m.target};}PixelJourney.refresh();});
  await p.locator('[data-mount=beast] [data-mount-action=claim]').click();await p.locator('[data-mount=sword] [data-mount-action=claim]').click();
  await p.locator('[data-mount=horse] [data-mount-action=select]').click();check(await p.locator('[data-mount-action=toggle]').count()===0,mode+' indoor stable selects without riding');
  await p.evaluate(()=>Promise.all(PixelMounts.catalog.map(m=>PixelMountArt.ready(m.id,gameState.player.class))));
  await p.locator('.pmount-stable').evaluate(n=>{n.scrollTop=0;});
  await p.screenshot({path:path.join(out,mode+'-stable.png')});
  check(await p.locator('.pmount-stable').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' stable fits viewport');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&innerWidth===visualViewport.width),mode+' no legacy viewport scaling');
  await close(p);await field(p,'village');await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);check(await p.evaluate(()=>PixelWorld.getSnapshot().mountId==='horse'&&PixelWorld.getSnapshot().moveSpeed===175),mode+' horse active');
  // Desktop rides with R and moves with the keyboard; touch layouts keep the buttons.
  if(mode==='desktop')check(await p.locator('#pw-mount').isHidden()&&await p.locator('.pw-dpad').isHidden(),mode+' mount button and dpad hidden');
  else{const controlBoxes=await p.evaluate(()=>['pw-mount'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};}));
  for(const r of controlBoxes)check(r.x>=0&&r.y>=0&&r.x+r.w<=width+1&&r.y+r.h<=height+1&&r.h>=44,mode+' usable control inside viewport '+JSON.stringify(r));
  check(await p.evaluate(()=>{const a=document.getElementById('pw-mount').getBoundingClientRect(),b=document.querySelector('.pw-stick').getBoundingClientRect();return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;}),mode+' mount button does not overlap stick');}
  await field(p,'village');const before=await p.evaluate(()=>PixelWorld.getSnapshot().position);await step(p,'right',mode!=='desktop',128);
  const moved=await p.evaluate(pos=>Math.hypot(PixelWorld.getSnapshot().position.x-pos.x,PixelWorld.getSnapshot().position.y-pos.y),before);check(moved>15&&moved<=175*.145,mode+' real mounted movement');
  await showAtSpawn(p);await p.screenshot({path:path.join(out,mode+'-horse.png')});
  await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);check(await p.evaluate(()=>!gameState.pixelMounts.riding&&gameState.pixelMounts.selectedId==='horse'&&PixelWorld.getSnapshot().moveSpeed===125),mode+' HUD dismount');
  await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);check(await p.evaluate(()=>PixelWorld.getSnapshot().moveSpeed===175),mode+' HUD mounts again');
  for(const[id,speed]of[['beast',212.5],['sword',250]]){
   await p.evaluate(id=>{PixelMounts.perform('select',id);},id);await p.clock.runFor(32);check(await p.evaluate(speed=>PixelWorld.getSnapshot().moveSpeed===speed,speed),mode+' '+id+' correct speed');
   await showAtSpawn(p);
   await p.evaluate(()=>PixelMountArt.ready(PixelWorld.getSnapshot().mountId,gameState.player.class));await p.screenshot({path:path.join(out,mode+'-'+id+'.png')});
  }
  // Exercise the actual world movement solver at the fastest mount speed.
  const wall=await p.evaluate(()=>{PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('village'),c),ns=PixelLife.npcs('village');for(let y=2;y<m.height-2;y++)for(let x=2;x<m.width-2;x++){const p={x:(x+.5)*32,y:(y+.5)*32};if(D.canStand(m,p.x,p.y)&&!D.canStand(m,p.x+32,p.y)&&m.portals.every(n=>Math.hypot(p.x-(n.x+.5)*32,p.y-(n.y+.5)*32)>100)&&ns.every(n=>Math.hypot(p.x-(n.x+.5)*32,p.y-(n.y+.5)*32)>80)){gameState.pixelWorld={version:1,mapId:'village',position:p,facing:'right',spawnId:'village'};PixelWorld.enter();return {boundary:(x+1)*32,start:p.x};}}throw Error('No real wall collision fixture');});
  await step(p,'right',mode!=='desktop',700);check(await p.evaluate(wall=>PixelWorld.getSnapshot().mapId==='village'&&PixelWorld.getSnapshot().mountId==='sword'&&PixelWorld.getSnapshot().position.x<wall.boundary&&PixelWorld.getSnapshot().position.x>=wall.start,wall),mode+' actual 250px sword movement cannot cross solid wall');
  const interior=await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.find(e=>e.kind==='interior'&&e.parentId==='village').id);
  await field(p,interior);const indoor=await p.evaluate(()=>({mounts:gameState.pixelMounts,world:PixelWorld.getSnapshot()}));check(!indoor.mounts.riding&&indoor.mounts.selectedId==='sword'&&indoor.world.mountId===null&&indoor.world.moveSpeed===125,mode+' interior dismounts '+JSON.stringify(indoor));
  check(await p.locator('#pw-mount').isHidden(),mode+' interior hides mount button');
  check(await p.evaluate(()=>!PixelMounts.perform('ride').ok),mode+' interior rejects mounting');
  await field(p,'village');check(await p.evaluate(()=>PixelWorld.getSnapshot().mountId===null),mode+' outdoors remains walking');
  await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);
  await p.evaluate(()=>{gameState.player.level=999;});const dungeon=await p.evaluate(()=>PixelWorldData.createCatalog(PixelWorldBridge.sources()).entries.find(e=>e.kind==='dungeon').id);
  await field(p,dungeon);check(await p.evaluate(()=>gameState.pixelMounts.riding&&PixelWorld.getSnapshot().moveSpeed===125),mode+' dungeon suspends');
  await p.evaluate(target=>{PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('village'),c),door=m.portals.find(v=>v.target===target);gameState.pixelWorld={version:1,mapId:'village',position:{x:(door.x+.5)*32,y:(door.y+.5)*32+32},facing:'up',spawnId:'village'};PixelWorld.enter();},interior);
  await step(p,'up',mode!=='desktop',300);check(await p.evaluate(target=>PixelWorld.getSnapshot().mapId===target&&PixelWorld.getSnapshot().mountId===null&&!gameState.pixelMounts.riding,interior),mode+' actual mounted door contact enters and dismounts');
  await step(p,'down',mode!=='desktop',1000);check(await p.evaluate(()=>PixelWorld.getSnapshot().mapId==='village'&&PixelWorld.getSnapshot().mountId===null),mode+' actual doorway return walks without bouncing');
  await (mode==='desktop'?p.keyboard.press('r'):p.click('#pw-mount'));await p.clock.runFor(32);
  const road=await p.evaluate(()=>{PixelWorld.leave();const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('village'),c),road=m.portals.find(v=>v.road),[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[road.edge];gameState.pixelWorld={version:1,mapId:'village',position:{x:(road.x+.5)*32-dx*64,y:(road.y+.5)*32-dy*64},facing:road.edge,spawnId:'village'};PixelWorld.enter();return {direction:road.edge,target:road.target};});
  await step(p,road.direction,mode!=='desktop',600);check(await p.evaluate(target=>PixelWorld.getSnapshot().mapId===target&&PixelWorld.getSnapshot().moveSpeed===250,road.target),mode+' actual full-speed road contact crosses once');
  await field(p);await p.evaluate(()=>{const random=Math.random;try{Math.random=()=>0;PixelWorld.resetEncounters();}finally{Math.random=random;}});
  const remaining=await p.evaluate(()=>PixelWorld.getSnapshot().encounterRemaining);await p.evaluate(()=>PixelMounts.perform('select','horse'));
  check(await p.evaluate(n=>PixelWorld.getSnapshot().encounterRemaining===n,remaining),mode+' changing mount preserves encounter distance');
  const distance=await walk(p,{touch:mode!=='desktop'});check(distance>=256&&distance<284,mode+' mounted encounter still eight tiles');
  check(await p.evaluate(()=>!PixelMounts.perform('select','sword').ok&&PixelWorld.getSnapshot().mountId===null&&gameState.pixelMounts.riding),mode+' combat suspends and blocks switching');
  await defeat(p);check(await p.evaluate(()=>!gameState.pixelMounts.riding&&gameState.pixelMounts.selectedId==='horse'&&PixelWorld.getSnapshot().mapId==='village'),mode+' surrender returns walking with selection');
  if(mode==='desktop'){
   await p.evaluate(()=>{window.mountBefore=JSON.stringify(gameState.pixelMounts);window.mountDisk=localStorage.getItem('pixel_rpg_game_save');window.mountSet=storage.setItem;storage.setItem=()=>{throw Error('QA full storage');};});
   const failed=await p.evaluate(()=>PixelMounts.perform('select','sword'));check(!failed.ok&&failed.message.includes('存檔失敗'),'save failure feedback');
   check(await p.evaluate(()=>JSON.stringify(gameState.pixelMounts)===mountBefore&&localStorage.getItem('pixel_rpg_game_save')===mountDisk),'save failure restores mount selection and disk');
   await p.evaluate(()=>{storage.setItem=mountSet;PixelMounts.perform('select','sword');PixelMounts.perform('ride');});
   await p.reload();if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);await p.clock.runFor(32);
   check(await p.evaluate(()=>gameState.pixelMounts.selectedId==='sword'&&gameState.pixelMounts.riding&&PixelWorld.getSnapshot().mountId==='sword'),'reload retains selected mount and riding intent');
   // Real iteration, preserving the independently collected mounts.
   await p.evaluate(()=>{gameState.player.level=getIterationRequirementStatus().targetLevel;gameState.iteration.completedBosses=RegionWorldSystem.regions.map(r=>r.id);gameState.apRegenTime=gameState.hpRegenTime=Date.now();});await visitService(p,'iteration');
   const collection=await p.evaluate(()=>JSON.stringify(gameState.pixelMounts));await p.getByRole('button',{name:'查看最終確認',exact:true}).click();await p.getByRole('button',{name:'確認迭代並保存',exact:true}).click();
   check(await p.evaluate(value=>gameState.iteration.count===1&&JSON.stringify(gameState.pixelMounts)===value,collection),'actual iteration retains collection selection and riding');await close(p);
   // The actual battle engine keeps riding after victory.
   await field(p);await p.evaluate(()=>{PixelMounts.perform('ride');gameState.player.equipment.weapon={id:'mount-qa',name:'驗收武器',type:'weapon',rarity:'common',level:1,atk:1000000,hp:1000000,speed:200};recalculateStats();gameState.player.hp=gameState.player.maxHp;});await walk(p);
   await p.evaluate(()=>document.querySelector('.atb-auto[aria-pressed=false]')?.click());
   for(let i=0;i<60&&await p.evaluate(()=>PixelBattle.phase==='combat');i++)await p.clock.runFor(400);
   check(await p.evaluate(()=>PixelBattle.phase==='result'&&gameState.pixelBattle.outcome==='victory'),'mounted battle reaches victory');
   await p.clock.runFor(1800);await p.getByRole('button',{name:'返回原地',exact:true}).click();await p.clock.runFor(32);
   check(await p.evaluate(()=>gameState.pixelMounts.riding&&PixelWorld.getSnapshot().mountId==='sword'),'victory resumes mounted appearance');
  }
  await context.close();console.log(mode+' mounts passed');
 }
 const artContext=await browser.newContext({viewport:{width:1440,height:900}}),p=await artContext.newPage();p.on('pageerror',e=>errors.push(e.message));await setup(p);
 const art=await p.evaluate(async()=>{
  const records=[];
  for(const character of Object.values(PixelCharacterArt.catalog))for(const mount of PixelMounts.catalog){await PixelMountArt.ready(mount.id,character.name);
   for(const direction of PixelCharacterArt.directions)for(const phase of [0,.01,.14]){
    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=120;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx),calls=[];
    ctx.drawImage=(...args)=>{calls.push({path:args[0].src,args:args.slice(1)});draw(...args);};const ok=PixelMountArt.draw(ctx,mount.id,character.name,80,100,direction,phase,phase>0);
    records.push({classId:character.id,mountId:mount.id,direction,phase,ok,calls,pixels:ctx.getImageData(0,0,160,120).data.filter((v,i)=>i%4===3&&v>0).length});
   }
  }
  // A contact sheet uses the exact production renderer, at game scale and x2.
  const sheet=document.createElement('canvas');sheet.width=1200;sheet.height=9*170;const ctx=sheet.getContext('2d');ctx.fillStyle='#d3ddcc';ctx.fillRect(0,0,sheet.width,sheet.height);
  for(const[row,character]of Object.values(PixelCharacterArt.catalog).entries())for(const[col,mount]of PixelMounts.catalog.entries())for(const[index,direction]of PixelCharacterArt.directions.entries()){
   ctx.save();ctx.translate(col*400+index*100+50,row*170+165);ctx.scale(2,2);PixelMountArt.draw(ctx,mount.id,character.name,0,0,direction,.14,true);ctx.restore();
  }
  return {records,contact:sheet.toDataURL('image/png')};
 });
 for(const r of art.records){check(r.ok&&r.calls.length===(r.mountId!=='sword'&&r.direction==='down'?3:2)&&r.pixels>200,`${r.classId}/${r.mountId}/${r.direction}/${r.phase} complete rendering`);const rider=r.calls[1];check(rider.path.endsWith('/'+r.classId+'-rider.png')&&rider.args[7]===48,`${r.classId}/${r.mountId}/${r.direction}/${r.phase} dedicated 48px pose`);}
 fs.writeFileSync(path.join(out,'art-measurements.json'),JSON.stringify(art.records,null,2));fs.writeFileSync(path.join(out,'nine-classes-mounted.png'),Buffer.from(art.contact.split(',')[1],'base64'));await artContext.close();
 // Asset failures must render the existing walking actor while retaining speed.
 const failureContext=await browser.newContext({viewport:{width:1440,height:900}}),q=await failureContext.newPage();await q.route('**/assets/pixel-mounts/**',r=>r.abort());q.on('pageerror',e=>errors.push(e.message));await setup(q);
 await q.evaluate(async()=>{gameState.player.level=10;gameState.pixelMounts={...gameState.pixelMounts,quests:{...gameState.pixelMounts?.quests,horse:{accepted:true,progress:3}}};PixelMounts.perform('claim','horse');PixelMounts.perform('select','horse');PixelMounts.perform('ride');await PixelCharacterArt.sprite(gameState.player.class).decode();});await q.clock.runFor(200);
 check(await q.evaluate(()=>{const c=document.createElement('canvas'),ctx=c.getContext('2d');return PixelMountArt.draw(ctx,'horse',gameState.player.class,80,80)===false&&PixelWorld.getSnapshot().moveSpeed===175;}),'asset failure preserves speed and permits walking fallback');await failureContext.close();
 check(!errors.length,'no browser runtime errors');check(!http.length,'all requested game assets returned successfully');
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS mounts browser '+results.length);
 }finally{await browser.close();}
})().catch(error=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,http,error:String(error)},null,2));console.error(error);process.exitCode=1;});
