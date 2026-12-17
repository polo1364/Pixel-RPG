'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp'),{chromium}=require('playwright');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/battle-pose-qa');fs.mkdirSync(out,{recursive:true});
const measurements=JSON.parse(fs.readFileSync(path.join(root,'art-source/battle-characters/measurements.json'))),checks=[],errors=[],bad=[];
function check(v,name){assert.ok(v,name);checks.push(name);}
async function setup(p){
 await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','斜向角色隔離驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);
 // Creation presets can randomly include a legitimate battle-start passive such as First Strike.
 await p.evaluate(()=>{gameState.player.skills=['bu-qu-yi-zhi'];});await walk(p);await p.clock.runFor(50);
 await p.waitForFunction(()=>PixelBattleVfx.active&&document.querySelector('.pb-vfx-canvas')?.width>0);
}
(async()=>{
 const hashes=[];
 for(const r of measurements){
  const file=path.join(root,r.file),bytes=fs.readFileSync(file),hash=crypto.createHash('sha256').update(bytes).digest('hex');
  check(hash===r.sha256,r.id+' imported original bytes intact');hashes.push(hash);
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  check(info.width===r.width&&info.height===r.height,r.id+' high resolution original');
  let transparent=0,left=info.width,top=info.height,right=-1,bottom=-1;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const a=data[(y*info.width+x)*4+3];if(!a)transparent++;if(a<128)continue;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  check(transparent>data.length/4*.5,r.id+' genuinely transparent background');
  assert.deepEqual(r.bounds,{x:left,y:top,width:right-left+1,height:bottom-top+1});checks.push(r.id+' visible bounds ignore faint export noise');
  check(r.bounds.height>=135*3,r.id+' enough source detail for 3x maximum battle height');
  check(r.foot.x>=left&&r.foot.x<=right&&r.foot.y===bottom+1,r.id+' valid foot anchor');
 }
 check(new Set(hashes).size===9,'nine distinct pose assets');
 const browser=await chromium.launch();
 try{
  for(const [mode,width,height,dpr] of [['desktop',1440,900,1],['retina',1440,900,2],['portrait',390,844,3],['landscape',844,390,2]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mode==='portrait'||mode==='landscape',hasTouch:mode==='portrait'||mode==='landscape'}),p=await context.newPage();
   p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
   await setup(p);await p.evaluate(()=>PixelBattleCharacterArt.sprite(gameState.player.class).decode());await p.clock.runFor(50);
   check(await p.evaluate(()=>PixelBattleVfx.snapshot.playing===0),mode+' no premature skill effects in normal opening');
   check(await p.locator('#pb-screen').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' responsive panel fits');
   check(await p.locator('.pb-footer button').evaluate(n=>n.getBoundingClientRect().height>=44),mode+' usable touch controls');
   for(const quality of ['eco','standard','clear']){
    await p.evaluate(q=>PixelSettings.update({quality:q}),quality);await p.clock.runFor(32);
    check(await p.evaluate(q=>PixelSettings.getSnapshot().quality===q,quality),mode+' '+quality+' preference applied');
    const dims=await p.evaluate(()=>{const c=document.querySelector('.pb-vfx-canvas'),h=document.querySelector('.pb-arena');return {buffer:[c.width,c.height],css:[h.clientWidth,h.clientHeight],ratio:PixelSettings.renderRatio(devicePixelRatio,1)};});
    check(dims.buffer[0]===Math.round(dims.css[0]*dims.ratio)&&dims.buffer[1]===Math.round(dims.css[1]*dims.ratio),mode+' '+quality+' canvas respects quality without CSS upscaling');
   }
   await p.evaluate(()=>{
    // ATB draws animated sheets first. Verify those before separately exercising
    // the diagonal fallback that is normally skipped after the sheets decode.
    // Bypass cached idle layers to observe each sheet directly on the arena.
    PixelSettings.update({motion:'reduce'});
    window.qaAtb=PixelATB;
    const paint=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
     if(this.canvas.classList.contains('pb-vfx-canvas')&&image.src?.includes('/assets/battles/atb/'))
      window.qaAnimated.add(new URL(image.src).pathname.split('/').pop());
     return paint.call(this,image,...args);
    };
    window.qaAnimated=new Set();
    const art=PixelBattleCharacterArt,draw=art.draw;window.qaDraws=[];window.PixelBattleCharacterArt={...art,draw(...args){const [ctx,name,x,y,height]=args;const result=draw(...args);qaDraws.push({name,x,y,height,loaded:art.sprite(name).naturalWidth>0});return result;}};
   });
   for(const r of measurements){
    await p.evaluate(async name=>{window.PixelATB=qaAtb;qaAnimated.clear();await PixelBattleCharacterArt.sprite(name).decode();PixelBattleVfx.start(document.querySelector('.pb-arena'),{class:name},gameState.activeEncounter.enemySnapshot,[]);qaDraws=[];},r.name);
    await p.clock.runFor(32);
    const sheet={guardian:0,iron:0,berserker:1,chain:1,shadow:2,spirit:2,dao:3,cloud:3};
    const file=r.id==='sword'?'poses-0.webp':'motion-'+sheet[r.id]+'.webp';
    for(let attempt=0;attempt<30&&!await p.evaluate(f=>qaAnimated.has(f),file);attempt++)await p.clock.runFor(32);
    check(await p.evaluate(f=>qaAnimated.has(f),file),mode+' '+r.id+' animated battle sheet rendered');
    await p.evaluate(()=>{window.PixelATB=null;qaDraws=[];});
    await p.clock.runFor(32);
    const result=await p.evaluate(()=>{const a=document.querySelector('.pb-arena'),draw=qaDraws.at(-1),art=PixelBattleCharacterArt.get(draw.name);return {draw,art,w:a.clientWidth,h:a.clientHeight,playing:PixelBattleVfx.snapshot.playing};});
    check(result.draw.loaded&&result.draw.name===r.name&&result.art.direction==='northeast',mode+' '+r.id+' fallback uses loaded diagonal pose');
    check(result.draw.x===result.w*.23&&result.draw.y===result.h*.88,mode+' '+r.id+' player stays lower left at fixed foot anchor');
    check(result.draw.height<=135&&result.draw.height>0&&result.playing===0,mode+' '+r.id+' original scale and no attached effects');
   }
   await p.evaluate(()=>{window.PixelATB=qaAtb;});
   await p.evaluate(()=>PixelBattleVfx.start(document.querySelector('.pb-arena'),gameState.player,gameState.activeEncounter.enemySnapshot,[]));await p.clock.runFor(32);
   await p.screenshot({path:path.join(out,mode+'-combat-after.png')});
   if(mode==='desktop'){
    if(process.env.BATTLE_POSE_BASELINE){
     const oldSource=fs.readFileSync(process.env.BATTLE_POSE_BASELINE,'utf8'),newSource=fs.readFileSync(path.join(root,'js/pixel-battle-vfx.js'),'utf8');
     await p.evaluate(source=>{PixelBattleVfx.stop();(0,eval)(source);},oldSource);await p.evaluate(()=>PixelBattleVfx.ready);await p.evaluate(()=>PixelBattleVfx.start(document.querySelector('.pb-arena'),gameState.player,gameState.activeEncounter.enemySnapshot,[]));await p.clock.runFor(32);await p.screenshot({path:path.join(out,'desktop-combat-before.png')});
     await p.evaluate(source=>{PixelBattleVfx.stop();(0,eval)(source);},newSource);await p.evaluate(()=>PixelBattleVfx.ready);await p.evaluate(()=>PixelBattleVfx.start(document.querySelector('.pb-arena'),gameState.player,gameState.activeEncounter.enemySnapshot,[]));await p.clock.runFor(32);
    }
    const contact=await p.evaluate(async names=>{
     const c=document.createElement('canvas');c.width=900*2;c.height=300*2;const ctx=c.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#14211e';ctx.fillRect(0,0,900,300);ctx.font='12px system-ui';ctx.textAlign='center';
     for(let i=0;i<names.length;i++){const x=50+i*100;await PixelBattleCharacterArt.sprite(names[i]).decode();await PixelCharacterArt.sprite(names[i]).decode();PixelCharacterArt.draw(ctx,names[i],x,130,'up',0,false,98/48);PixelBattleCharacterArt.draw(ctx,names[i],x,269,98);ctx.fillStyle='#e9dfbe';ctx.fillText(names[i],x,293);}
     return c.toDataURL('image/png').split(',')[1];
    },measurements.map(r=>r.name));fs.writeFileSync(path.join(out,'nine-poses-before-after.png'),Buffer.from(contact,'base64'));
   }
   await context.close();
  }
  // An unavailable or slow new pose must not break combat or flash the old rear pose.
  for(const kind of ['delayed','failed']){
   const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();p.on('pageerror',e=>errors.push(kind+': '+e.message));
   let release;const gate=new Promise(resolve=>{release=resolve;});
   await p.route('**/assets/battles/characters/guardian-northeast.png',async route=>{if(kind==='failed')await route.abort();else{await gate;await route.continue();}});
   // A missing animation must fall through to the diagonal, then to the map sprite.
   await p.route('**/assets/battles/atb/2x/motion-0.webp',route=>route.abort());
   await p.route('**/assets/battles/atb/motion-0.png',route=>route.abort());
   await setup(p);await p.evaluate(()=>{const draw=PixelCharacterArt.draw;window.qaFallback=[];PixelCharacterArt.draw=(...args)=>{if(args[0].canvas.classList.contains('pb-vfx-canvas'))qaFallback.push(args[4]);return draw(...args);};});await p.clock.runFor(32);
   check(await p.evaluate(()=>PixelBattle.phase==='combat'),kind+' asset keeps formal combat alive');
   if(kind==='delayed'){
    check(await p.evaluate(()=>qaFallback.length===0),'loading does not flash old rear sprite');release();await p.evaluate(()=>PixelBattleCharacterArt.sprite(gameState.player.class).decode());await p.clock.runFor(32);check(await p.evaluate(()=>PixelBattleCharacterArt.sprite(gameState.player.class).naturalWidth>0),'delayed image eventually renders');
   }else{
    await p.waitForFunction(()=>PixelBattleCharacterArt.sprite(gameState.player.class).complete);await p.clock.runFor(32);check(await p.evaluate(()=>qaFallback.includes('right')&&!qaFallback.includes('up')),'failure uses available side-facing fallback');
   }
   await context.close();
  }
  check(errors.length===0,'no browser runtime errors');check(bad.length===0,'all normal asset requests succeed');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors,bad,modes:['desktop','retina','portrait','landscape'],classes:9},null,2));console.log('PASS battle diagonal character '+checks.length);
 }finally{await browser.close();}
})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,bad,error:e.stack},null,2));console.error(e);process.exitCode=1;});
