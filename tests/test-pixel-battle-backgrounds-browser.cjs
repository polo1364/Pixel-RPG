'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {field}=require('./pixel-encounter-helpers.cjs'),root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/battle-background-qa'),catalog=JSON.parse(fs.readFileSync(path.join(root,'assets/battles/backgrounds/catalog.json'),'utf8'));
fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],bad=[];function check(v,label){assert.ok(v,label);checks.push(label);}
async function setup(p){
 await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','背景驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);await p.evaluate(()=>{gameState.player.maxHp=gameState.player.hp=1000000;gameState.player.ap=50;PixelBattle.encounter();});await p.clock.runFor(50);await p.waitForFunction(()=>PixelBattleVfx.active&&document.querySelector('.pb-vfx-canvas')?.width>0);
}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of [['desktop',1440,900],['mobile',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  await setup(p);
  check(await p.locator('.pb-arena').evaluate(n=>n.dataset.background==='azure_foothills'&&getComputedStyle(n).backgroundImage.includes('/backgrounds/azure_foothills.webp')) ,mode+' live encounter integration');
  check(await p.locator('.pb-arena').evaluate(n=>{const s=getComputedStyle(n);return s.backgroundBlendMode==='normal'&&s.backgroundSize==='cover'&&!s.backgroundColor.includes('rgba');}),mode+' opaque normal color');
  check(await p.locator('#pb-screen').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' panel fits');
  const contexts=await p.evaluate(()=>[...Object.keys(PixelBattleBackgrounds.regions).map(id=>({region:id})),...Object.keys(PixelBattleBackgrounds.dungeons).map(dungeonId=>({region:'chaos_sea',challenge:{kind:'dungeon',dungeonId}})),...Object.keys(PixelBattleBackgrounds.timeDungeons).map(dungeonId=>({region:'chaos_sea',challenge:{kind:'timeDungeon',dungeonId}})),...Object.keys(PixelBattleBackgrounds.elements).map(realmId=>({region:'chaos_sea',challenge:{kind:'fiveElement',realmId}})),{region:'chaos_sea',challenge:{kind:'tower'}}]);
  if(mode==='desktop')await p.evaluate(()=>{window.backgroundFixture={record:structuredClone(gameState.pixelBattle),enemy:structuredClone(gameState.activeEncounter.enemySnapshot)};});
  for(const c of contexts){
   const actual=await p.evaluate(async c=>{const arena=document.querySelector('.pb-arena');arena.style.backgroundImage='url("assets/maps/endless-map.webp")';const id=PixelBattleBackgrounds.apply(arena,c.region,c.challenge),img=new Image();img.src=PixelBattleBackgrounds.path(id);await img.decode();return {id,width:img.naturalWidth,url:getComputedStyle(arena).backgroundImage};},c);
   check(actual.width===1774&&actual.url.includes('/'+actual.id+'.webp'),mode+' route and decode '+actual.id);
   if(mode==='desktop'){
    const staged=await p.evaluate(c=>{gameState.pixelBattle.regionId=c.region;gameState.pixelBattle.challenge=c.challenge;
     if(c.challenge?.kind==='dungeon'){c.challenge.difficulty=Object.keys(DUNGEONS_DATA[c.challenge.dungeonId].difficulties)[0];c.challenge.dailyConfig={affixes:[],element:null};c.challenge.apCost=DUNGEONS_DATA[c.challenge.dungeonId].difficulties[c.challenge.difficulty].ap;}
     if(c.challenge?.kind==='timeDungeon')c.challenge.apCost=TIME_CYCLE_DUNGEONS[c.challenge.dungeonId].apCost;
     if(c.challenge?.kind==='fiveElement'){const f=PixelElements.floors(c.challenge.realmId)[0];Object.assign(c.challenge,{constellationId:f.constellationId,floorIndex:f.floorIndex,apCost:f.floor.ap});}
     if(c.challenge?.kind==='tower')c.challenge.floor=1;
     if(c.challenge)c.challenge.battleStartTime=Date.now();
     PixelBattle.begin(backgroundFixture.enemy);return document.querySelector('.pb-arena').dataset.background;
    },c);check(staged===actual.id,'prepared begin after challenge decoration '+actual.id);
   }
   if(mode==='desktop'&&!c.challenge)await p.locator('.pb-arena').screenshot({path:path.join(out,actual.id+'-arena.png')});
  }
  if(mode==='desktop'){
   await p.getByRole('button',{name:'退出挑戰',exact:true}).click();await p.getByRole('button',{name:'繼續戰鬥',exact:true}).click();check(await p.locator('.pb-arena').evaluate(n=>n.dataset.background==='tower'&&getComputedStyle(n).backgroundImage.includes('/backgrounds/tower.webp')),'tower continue retains new background');
   await p.evaluate(()=>{gameState.pixelBattle=backgroundFixture.record;PixelBattle.begin(backgroundFixture.enemy);delete window.backgroundFixture;});
  }
  await p.evaluate(async()=>{PixelBattleBackgrounds.apply(document.querySelector('.pb-arena'),'azure_foothills');const image=new Image();image.src=PixelBattleBackgrounds.path('azure_foothills');await image.decode();});await p.clock.runFor(100);
  await p.screenshot({path:path.join(out,mode+'-after.png')});
  await p.goto('http://127.0.0.1:8322/tools/battle-background-preview.html');await p.waitForFunction(()=>document.querySelectorAll('.card').length===26);
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode+' gallery fits');
  const before=await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'));await p.getByRole('button',{name:'五行秘境',exact:true}).click();check(await p.locator('.card').count()===5,mode+' gallery filters');
  await p.getByRole('button',{name:/水行秘境/}).click();await p.locator('#large').evaluate(n=>n.decode());check(await p.locator('#large').evaluate(n=>n.src.endsWith('element_water.webp')&&n.naturalWidth===1774),mode+' gallery full image');
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'))===before,mode+' gallery preserves save');await p.getByRole('button',{name:'全部',exact:true}).click();await p.screenshot({path:path.join(out,mode+'-gallery.png'),fullPage:true});await context.close();
 }
 check(errors.length===0,'no runtime errors');check(bad.length===0,'no asset HTTP failures');fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks:checks.length,results:checks,errors,bad},null,2));console.log('PASS battle backgrounds browser '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,bad,error:String(e)},null,2));console.error(e);process.exitCode=1;});
