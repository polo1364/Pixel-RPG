'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {field}=require('./pixel-encounter-helpers.cjs'),out=path.resolve(__dirname,'../tmp/skill-vfx-integration-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],bad=[];function check(v,name){assert.ok(v,name);checks.push(name);}
async function setup(p){
 await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','特效接入驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.evaluate(()=>PixelBattleVfx.ready);
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+60000));await field(p);await p.evaluate(()=>{gameState.player.ap=50;/* 野外敵人會隨戰力增強，把攻擊力壓到最低，新角色才撐得完整支測試。 */const generate=generateEnemy;generateEnemy=(...args)=>Object.assign(generate(...args),{atk:1,baseAtk:1});try{PixelBattle.encounter();}finally{generateEnemy=generate;}});await p.clock.runFor(50);await p.waitForFunction(()=>PixelBattleVfx.active&&document.querySelector('.pb-vfx-canvas')?.width>0);
}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  await setup(p);await p.clock.runFor(50);
  check(await p.locator('#pb-screen').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' panel fits');
  check(await p.locator('.pb-footer button').evaluate(n=>n.getBoundingClientRect().height>=44),mode+' touch target');
  const boxes=await p.evaluate(()=>{
   const a=document.querySelector('.pb-arena').getBoundingClientRect();
   const figure=document.querySelector('.pb-figure'),e=figure.getBoundingClientRect();
   const m=PixelMonsterArt.get(figure.dataset.monsterId);
   const card=document.querySelector('.pb-floating-card:not(.pb-player-card)').getBoundingClientRect();
   const foot=parseFloat(figure.style.top)+(m.foot.y-m.bounds.top)*parseFloat(figure.style.height)/m.bounds.height;
   return {w:a.width,h:figure.offsetParent.clientHeight,x:e.left-a.left,y:e.top-a.top,ew:e.width,eh:e.height,foot,gap:e.top-card.bottom};
  });
  // The ATB HUD reserves more space in short arenas. Check the actual foot and card clearance.
  check(boxes.x>boxes.w*.5&&boxes.x+boxes.ew<=boxes.w&&boxes.y>=0&&boxes.y+boxes.eh<=boxes.h,mode+' enemy inside right half '+JSON.stringify(boxes));
  check(Math.abs(boxes.foot-boxes.h*(boxes.h<345 ? .81 : .68))<2&&boxes.gap>=-1,mode+' enemy anchor and nameplate '+JSON.stringify(boxes));
  await p.evaluate(()=>{
   const render=PixelSpellArt.draw;
   window.skillFrames=[];
   PixelSpellArt.draw=(ctx,clip,...args)=>{
    const result=render(ctx,clip,...args);
    skillFrames.push([clip.effect.key,ctx.getTransform().a,ctx.getTransform().d]);
    return result;
   };
   // 重製後的技能改由專屬美術繪製，兩條繪製路徑都要記錄。
   const dungeonDraw=PixelDungeonArt.draw;PixelDungeonArt.draw=(ctx,clip,...args)=>{const result=dungeonDraw(ctx,clip,...args);skillFrames.push([clip.effect.key,ctx.getTransform().a,ctx.getTransform().d]);return result;};
   emitPremiumCombatActiveVfx('sharedActive','jing-lei-jue');
  });await p.waitForFunction(()=>PixelBattleVfx.lastEffect?.key==='shared/jing-lei-jue/guardian');await p.clock.runFor(620);
  check(await p.evaluate(()=>skillFrames.some(([key,w,h])=>key==='shared/jing-lei-jue/guardian'&&w>=2&&h>=2)),mode+' live 2x skill frame');
  check(await p.evaluate(()=>PixelBattleVfx.lastEffect.target==='enemy'),mode+' active hits enemy');await p.screenshot({path:path.join(out,mode+'-combat.png')});
  await p.evaluate(()=>emitPremiumCombatActiveVfx('sharedActive','hui-chun-shu'));await p.waitForFunction(()=>PixelBattleVfx.lastEffect?.key==='shared/hui-chun-shu/guardian');check(await p.evaluate(()=>PixelBattleVfx.lastEffect.target==='player'),mode+' heal on player');
  if(mode==='desktop'){
   const names=await p.evaluate(()=>Object.keys(ClassUltimateSystem.catalog));
   for(const name of names){
    await p.evaluate(name=>{gameState.player.class=name;emitPremiumCombatNormalVfx(false);},name);await p.waitForFunction(key=>PixelBattleVfx.lastEffect?.key===key,await p.evaluate(name=>PixelBattleVfx.resolve({kind:'normal',className:name}).key,name));check(await p.evaluate(name=>PixelBattleVfx.resolve({kind:'normal',className:name}).owner===name,name),name+' normal variant');
    await p.evaluate(name=>emitPremiumCombatActiveVfx('classUltimate',ClassUltimateSystem.catalog[name].ultimate.id),name);/* 雲霄的雲幕由職業美術依護盾狀態繪製，不經一般特效登記。 */if(await p.evaluate(name=>ClassUltimateSystem.catalog[name].ultimate.id==='cloud_canopy'&&!!PixelProfessionArt?.route('cloud_canopy'),name))check(await p.evaluate(name=>PixelBattleVfx.emit({kind:'class',className:name,skillId:'cloud_canopy'}),name),name+' ultimate handled by profession art');else await p.waitForFunction(id=>PixelBattleVfx.lastEffect?.key===id,await p.evaluate(name=>PixelBattleVfx.resolve({kind:'class',className:name,skillId:ClassUltimateSystem.catalog[name].ultimate.id}).key,name));checks.push(name+' ultimate event');
   }
   await p.evaluate(()=>{gameState.player.class='護法真君';window.playMonsterCombatVfx({monsterId:'qa-unknown',skillId:PixelBattleVfx.resolve({kind:'monster',ownerId:'qa-unknown',skillId:'normal'})?.id||'invalid'});});
   const monster=await p.evaluate(()=>fetch('assets/battles/skill-preview/catalog.json').then(r=>r.json()).then(c=>c.effects.find(e=>e.category==='monster'&&e.target==='player')));
   await p.evaluate(e=>playMonsterCombatVfx({monsterId:e.ownerId,skillId:e.id}),monster);await p.waitForFunction(key=>PixelBattleVfx.lastEffect?.key===key,monster.key);check(await p.evaluate(()=>PixelBattleVfx.lastEffect.target==='player'),'monster damage on player');
   const legacy=await p.evaluate(()=>{const d=MonsterSkillSystem.catalogs.dungeon.find(d=>!d.regionId);MonsterBattleSkillBridge.performEnemyAction({name:d.name,catalogMonsterName:d.name},{normalAttack:()=>({completed:true})});return d.monsterId;});await p.waitForFunction(id=>PixelBattleVfx.lastEffect?.key==='normal/monster/'+id,legacy);checks.push('legacy dungeon normal route works without old region VFX metadata');
   await p.evaluate(()=>PixelBattleVfx.emit({kind:'pet',ownerId:'baby_dragon',skillIndex:0}));
   const pet=await p.evaluate(()=>fetch('assets/battles/skill-preview/catalog.json').then(r=>r.json()).then(c=>c.effects.find(e=>e.category==='pet')));await p.evaluate(e=>PixelBattleVfx.emit({kind:'pet',ownerId:e.ownerId,skillIndex:Number(e.key.split('/').at(-1))}),pet);await p.waitForFunction(key=>PixelBattleVfx.lastEffect?.key===key,pet.key);checks.push('pet skill event');
   const companion=await p.evaluate(()=>fetch('assets/battles/skill-preview/catalog.json').then(r=>r.json()).then(c=>c.effects.find(e=>e.category==='companion')));await p.evaluate(e=>PixelBattleVfx.emit({kind:'companion',ownerId:e.ownerId,skillIndex:Number(e.key.split('/').at(-1))}),companion);await p.waitForFunction(key=>PixelBattleVfx.lastEffect?.key===key,companion.key);checks.push('companion skill event');
   check(await p.evaluate(()=>PixelBattleVfx.snapshot.cache<=8&&PixelBattleVfx.snapshot.playing<=6),'bounded cache and overlapping animations');
   await p.evaluate(()=>emitPremiumCombatActiveVfx('classUltimate','sage_revelation',{class:'靈智真君'},'hit'));await p.waitForFunction(()=>PixelBattleVfx.lastEffect?.key==='class/spirit/sage_revelation'&&PixelBattleVfx.lastEffect.target==='enemy');checks.push('sage damage branch targets enemy');
   await p.evaluate(()=>{window.vfxObserved=[];const emit=PixelBattleVfx.emit;PixelBattleVfx.emit=e=>{window.vfxObserved.push(e);return emit(e);};gameState.player.sharedActiveCombat=SharedSkillSystem.createActiveCombatState([]);});
   // Default manual combat stops both gauges at the command prompt.
   const attack=p.locator('[data-command="attack"]');
   for(let n=0;n<60&&await attack.isDisabled();n++)await p.clock.runFor(150);
   check(await attack.isEnabled(),'player reaches manual command phase');
   await attack.click();await p.clock.runFor(600);check(await p.evaluate(()=>vfxObserved.some(e=>e.kind==='normal')),'real ATB action emits normal effect');
   await p.evaluate(()=>{window.savedSpellArt=window.PixelSpellArt;window.PixelSpellArt=null;});
   const failureEffect=await p.evaluate(()=>PixelBattleVfx.resolve({kind:'shared',className:'劍仙真君',skillId:'qing-xin-jue'}));await p.route('**/'+failureEffect.atlas,r=>r.abort());
   await p.evaluate(()=>PixelBattleVfx.emit({kind:'shared',className:'劍仙真君',skillId:'qing-xin-jue'}));await p.waitForFunction(()=>PixelBattleVfx.snapshot.failures>0);check(await p.evaluate(()=>PixelBattle.phase==='combat'),'failed asset leaves combat running');
   await p.evaluate(()=>{window.PixelSpellArt=window.savedSpellArt;const source=RegionMonsterCatalog.monsters.find(m=>m.image);window.qaFoes=Object.freeze([Object.freeze({...source}),Object.freeze({...source}),Object.freeze({...source})]);PixelBattleVfx.start(document.querySelector('.pb-arena'),gameState.player,qaFoes,[]);PixelBattleVfx.emit({kind:'shared',skillId:'po-jun-jian-jue',targetIndex:2});});await p.waitForFunction(()=>PixelBattleVfx.lastEffect?.targetIndex===2);check(await p.evaluate(()=>PixelBattleVfx.snapshot.enemyCount===3&&qaFoes.every(foe=>!('loaded' in foe))),'three enemy layout targets third without mutating inputs');
   const group=await p.evaluate(()=>{
    const calls=[],original=window.playSound;
    window.playSound=(type,...args)=>{calls.push(type);return original(type,...args)};
    try{
     PixelBattleVfx.emit({kind:'shared',skillId:'jing-lei-jue',targetIndexes:[0,1,2,2]});
     return [PixelBattleVfx.snapshot.playing,calls];
    }finally{window.playSound=original}
   });
   check(group[0]===4&&group[1].length===1,'three targets share one lightning sound '+JSON.stringify(group));
   await p.clock.runFor(100);await p.screenshot({path:path.join(out,'desktop-three-position-fixture.png')});
   const targets=await p.evaluate(()=>{
    const cast=(className,skillId,target)=>{
     // 雲幕反射由職業美術依護盾狀態繪製、不登記為最後特效，改看目標判定本身。
     PixelBattleVfx.emit({kind:'class',className,skillId,target});
     return PixelSpellArt.targetFor(PixelBattleVfx.resolve({kind:'class',className,skillId}),target);
    };
    return [cast('鏈甲真君','chain_array'),cast('雲霄真君','cloud_canopy'),cast('雲霄真君','cloud_canopy','enemy')];
   });
   check(targets.join()==='player,player,enemy','counter stance, shield and reflected attack targets');
   const sentries=await p.evaluate(()=>{
    const arena=document.querySelector('.pb-arena');
    const foes=Object.values(TIME_CYCLE_DUNGEONS).map(d=>d.enemy);
    for(const name of ['劍士','騎士','刺客','法師','狂戰士','第10層守護者']){
     const foe={name,isBoss:name.startsWith('第')};
     foe.catalogMonsterName=MonsterSkillSystem.resolveCatalogMonsterName(foe,{source:'endless'});
     foes.push(foe);
    }
    return foes.map(foe=>{
     PixelBattleVfx.start(arena,gameState.player,foe,[]);
     MonsterBattleSkillBridge.performEnemyAction(foe,{normalAttack:()=>({completed:true})});
     return PixelBattleVfx.lastEffect?.key==='normal/monster/'+(foe.catalogMonsterName||foe.name);
    });
   });
   check(sentries.length===11&&sentries.every(Boolean),'five time guardians, tower archetypes and tower boss attack');
  }
  await p.getByRole('button',{name:'認輸回村',exact:true}).click();await p.getByRole('button',{name:'確認認輸',exact:true}).click();await p.waitForFunction(()=>PixelBattle.phase==='result');check(await p.evaluate(()=>!PixelBattleVfx.active&&document.querySelectorAll('.pb-vfx-canvas').length===0),mode+' settlement clears stage');
  await context.close();
 }
 check(errors.length===0,'no runtime errors');check(bad.length===0,'no asset HTTP failures');fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks:checks.length,results:checks,errors,bad},null,2));console.log('PASS battle VFX browser '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,bad,error:String(e)},null,2));console.error(e);process.exitCode=1;});
