'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {root,catalog,fixtures}=require('./pixel-monster-art-fixtures.cjs'),{field}=require('./pixel-encounter-helpers.cjs');
const out=path.join(root,'tmp/monster-integration-qa'),checks=[],errors=[],bad=[];fs.mkdirSync(out,{recursive:true});
function check(v,name){assert.ok(v,name);checks.push(name);}
async function setup(p){
    await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','怪物接入驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
    await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));
}
async function menu(p){
    for(const id of ['exp','gold','equipment','material','boss'])for(const diff of ['easy','normal','hard','hell','abyss']){
        await p.evaluate(x=>PixelServiceAccess.withContinuation('dungeons',()=>PixelDungeons.open(x.id,x.diff)),{id,diff});await p.locator('.pz-foe .px-monster-icon img').evaluate(n=>n.decode());
        check(await p.locator('.pz-foe .px-monster-icon img').evaluate((n,x)=>n.naturalWidth===512&&n.src.endsWith('/dungeon-'+x.id+'-'+x.diff+'.png'),{id,diff}),'dungeon preparation '+id+'/'+diff);
    }
    for(const id of ['甲子','戊辰','庚申','壬子','丙午']){await p.evaluate(id=>PixelServiceAccess.withContinuation('timeDungeons',()=>PixelTimeDungeons.open(id)),id);await p.locator('.py-guardian .px-monster-icon img').evaluate(n=>n.decode());check(await p.locator('.py-guardian .px-monster-icon img').evaluate(n=>n.src.includes('/monsters-v1/time-')&&n.naturalWidth===512),'time preparation '+id);}
    for(const id of ['metal','wood','water','fire','earth'])for(const floor of [1,5,6,10,11,15]){await p.evaluate(x=>PixelServiceAccess.withContinuation('elements',()=>PixelElements.open(x.id,x.floor)),{id,floor});await p.locator('.pe5-hero .px-monster-icon img').evaluate(n=>n.decode());check(await p.locator('.pe5-hero .px-monster-icon img').evaluate(n=>n.src.includes('/monsters-v1/element-')&&n.naturalWidth===512),'element preparation '+id+'/'+floor);}
    check(await p.locator('#pj-panel').evaluate(n=>{const s=n.querySelector('.pj-content');return n.scrollWidth<=n.clientWidth+1&&(!s||s.scrollWidth<=s.clientWidth+1);}), 'preparation fits width');await p.evaluate(()=>PixelJourney.close());
}
(async()=>{const browser=await chromium.launch();try{
    const identity=await(await fetch('http://127.0.0.1:8322/__pixel_rpg_server__')).json();check(identity.app==='Pixel-RPG','verified Pixel-RPG server');
    for(const [mode,width,height,dpr]of [['desktop',1440,900,1],['mobile',390,844,1],['landscape',844,390,1],['retina',1440,900,2]]){
        const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:mode==='mobile'||mode==='landscape',isMobile:mode==='mobile'||mode==='landscape'}),p=await context.newPage();p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
        await setup(p);await menu(p);await field(p);await p.evaluate(()=>{gameState.player.maxHp=gameState.player.hp=1000000;gameState.player.ap=50;PixelBattle.encounter();});await p.clock.runFor(20);
        await p.locator('.pb-pixel-monster img').evaluate(n=>n.decode());
        await p.evaluate(()=>{window.monsterQASave=storage.getItem('pixel_rpg_game_save');});
        const original=await p.evaluate(()=>({id:document.querySelector('.pb-figure').dataset.monsterId,ap:gameState.player.ap,name:gameState.activeEncounter.enemySnapshot.name}));check(!!original.id,mode+' actual field encounter uses approved sprite');
        await p.screenshot({path:path.join(out,mode+'-live-field.png')});
        // Only this disposable context: stop ATB while exhaustively staging presentation routes.
        await p.evaluate(()=>cancelActiveBattle());
        const unique=new Map(fixtures.map(f=>[f.id,f])),cases=mode==='desktop'?fixtures:[...unique.values()],shotGroups=new Set();
        for(const f of cases){
            await p.evaluate(f=>{const enemy={level:10,hp:10000,maxHp:10000,atk:10,def:5,crit:5,...f.enemy};gameState.pixelBattle={version:1,phase:'combat',regionId:f.regionId,enemyName:enemy.name,rewards:[],logs:[],challenge:f.challenge};PixelBattle.begin(enemy);},f);
            await p.locator('.pb-pixel-monster img').evaluate(n=>n.decode());await p.clock.runFor(17);
            const result=await p.evaluate(()=>{const fig=document.querySelector('.pb-figure'),img=fig.querySelector('img'),arena=document.querySelector('.pb-arena'),r=PixelMonsterArt.get(fig.dataset.monsterId),a=arena.getBoundingClientRect(),b=fig.getBoundingClientRect(),s=getComputedStyle(img),canvas=arena.querySelector('canvas');return {id:r?.id,src:img.src,width:img.naturalWidth,inside:b.left>=a.left-1&&b.top>=a.top-1&&b.right<=a.right+1&&b.bottom<=a.bottom+1,clear:s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.borderTopWidth==='0px'&&s.filter==='none'&&s.imageRendering==='pixelated',crop:Math.abs(img.getBoundingClientRect().width-b.width*512/r.bounds.width)<2&&Math.abs(img.getBoundingClientRect().height-b.height*512/r.bounds.height)<2,canvas:canvas.width===Math.round(arena.clientWidth*Math.min(3,PixelSettings.renderRatio(devicePixelRatio||1,1))),panel:(()=>{const n=document.querySelector('#pb-screen'),b=n.getBoundingClientRect();return b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;})(),ap:gameState.player.ap};});
            check(result.id===f.id&&result.src.endsWith('/'+f.id+'.png')&&result.width===512,mode+' route/decode '+f.id);
            check(result.inside&&result.clear&&result.crop&&result.canvas&&result.panel,mode+' complete transparent body and responsive layout '+f.id);
            check(result.ap===original.ap,mode+' presentation preserves AP '+f.id);
            const group=catalog.records.find(r=>r.id===f.id).groupId;
            if(mode==='desktop'&&!shotGroups.has(group)){shotGroups.add(group);await p.screenshot({path:path.join(out,'group-'+group+'.png')});}
        }
        // Reload the real saved encounter, without persisting staged art fixtures.
        await p.evaluate(()=>{gameState=JSON.parse(monsterQASave);storage.setItem('pixel_rpg_game_save',monsterQASave);});await p.reload();await p.click('#po-film-skip');await p.click('#load-game-btn');await p.waitForFunction(()=>PixelBattle.phase==='combat');await p.locator('.pb-pixel-monster img').evaluate(n=>n.decode());await p.clock.runFor(20);
        check(await p.evaluate(x=>document.querySelector('.pb-figure').dataset.monsterId===x.id&&gameState.player.ap===x.ap&&gameState.activeEncounter.enemySnapshot.name===x.name,original),mode+' reload resumes same enemy/art without entry charge');
        await p.screenshot({path:path.join(out,mode+'-resumed-field.png')});await context.close();console.log(mode+' passed');
    }
    check(!errors.length,'no browser runtime errors');check(!bad.length,'no HTTP asset failures');fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks:checks.length,results:checks,errors,bad,modes:4,sprites:421,bindings:492},null,2));console.log('PASS monster art browser '+checks.length+' checks');
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'browser-failure.json'),JSON.stringify({checks,errors,bad,error:String(e)},null,2));console.error(e);process.exitCode=1;});
