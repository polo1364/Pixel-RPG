'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/character-effects');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(value,label){assert.ok(value,label);checks.push(label);}
async function shot(p,name){await p.screenshot({path:path.join(out,name+'.png')});}
(async()=>{const browser=await chromium.launch();try{
for(const[mode,width,height]of [['desktop',1440,1000],['phone',390,844],['narrow',320,568],['landscape',844,390]]){
 const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
 await p.evaluate(()=>{
  for(const slot in gameState.player.equipment)gameState.player.equipment[slot]=null;
  const setName=Object.keys(SET_EFFECTS)[0];
  gameState.player.equipment.weapon={id:'effects-weapon',name:'寒冰青鋒長劍',baseName:'青鋒長劍',type:'weapon',handedness:'two_hand',rarity:'fine',atk:20,speed:-8,enhance:3,setName,setSlotValue:2,element:'ice',elementValue:.1,equipmentAffix:{prefix:structuredClone(EQUIPMENT_AFFIXES.prefix[0])}};
  gameState.player.equipment.head={id:'effects-head',name:'護法道冠',type:'head',rarity:'rare',def:12,hp:60,enhance:2,setName,equipmentAffix:{suffix:structuredClone(EQUIPMENT_AFFIXES.suffix[0])}};
  gameState.player.equipment.chest={id:'effects-chest',name:'護法道袍',type:'chest',rarity:'rare',def:22,hp:80,enhance:0,setName};
  gameState.player.equipment.ring={id:'effects-ring',name:'護指環',type:'ring',rarity:'epic',crit:4,atk:5,enhance:0};
  gameState.inventory=[];gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;calculateSetEffects();recalculateStats();updateUI();PixelJourney.open('character');
 });
 const baseline=await p.evaluate(()=>JSON.stringify({player:gameState.player,inventory:gameState.inventory,materials:gameState.materials}));
 check(await p.evaluate(()=>{const before=JSON.stringify(gameState),view=PixelEquipmentDetails.renderLoadout();for(const button of view.querySelectorAll('[data-effect-view]'))button.click();PixelEquipmentDetails.render(gameState.player.equipment.weapon);return JSON.stringify(gameState)===before;}),mode+' renderers are read-only for full game state');
 check(await p.locator('.ped-overview-tabs button').count()===3,mode+' three effect categories available by default');
 const expected=await p.evaluate(()=>Object.values(gameState.player.equipment).filter(Boolean).reduce((sum,item)=>sum+(getEnhancedStats(item).atk||0),0));
 check(Number(await p.locator('.ped-total[data-stat=atk] .ped-value').innerText())===expected,mode+' totals match production enhancement values');
 check(await p.locator('.ped-total[data-stat=speed] .ped-value').innerText()==='-8',mode+' negative speed retained');
 // Phones show the slot list first; the effects shortcut opens the loadout overview.
 if(!await p.locator('.pj-detail').isVisible())await p.locator('.ped-jump-effects').click();
 await (await require('./pixel-pager-helpers.cjs').reveal(p,'.ped-total[data-stat=atk]>summary')).click();
 check(await p.locator('.ped-total[data-stat=atk] .ped-source').count()===2,mode+' attribute sources expandable');
 await p.locator('.pj-detail').evaluate(n=>n.scrollTop=0);await shot(p,mode+'-attributes');
 await p.locator('[data-effect-view=affixes]').click();
 check(await p.locator('.ped-worn-effects').count()===2,mode+' affixes grouped by equipment');
 check(await p.locator('.ped-quality').count()===2,mode+' no duplicate affixes for projected offhand');
 check(await p.locator('.ped-description').allTextContents().then(rows=>rows.length===3),mode+' affix and element descriptions retained');
 await p.locator('.pj-detail').evaluate(n=>n.scrollTop=0);await shot(p,mode+'-affixes');
 await p.locator('[data-effect-view=sets]').click();
 check(await p.locator('.ped-set-count').innerText()==='4 / 9 件',mode+' set count respects two-hand contribution');
 check(await p.locator('.ped-set-tier[data-active=true]').count()===1,mode+' only three-piece threshold active');
 check((await p.locator('.ped-tier-state').allTextContents()).join('|')==='已啟用|還差 2 件|還差 5 件',mode+' unearned effects remain separate');
 await p.locator('.pj-detail').evaluate(n=>n.scrollTop=0);await shot(p,mode+'-sets');
 const after=await p.evaluate(()=>JSON.stringify({player:gameState.player,inventory:gameState.inventory,materials:gameState.materials}));
 if(after!==baseline)fs.writeFileSync(path.join(out,mode+'-state-diff.json'),JSON.stringify({before:JSON.parse(baseline),after:JSON.parse(after)},null,2));
 check(after===baseline,mode+' browsing effects never mutates player or items');
 await p.locator('[data-effect-view=sets]').focus();await p.keyboard.press('ArrowRight');
 check(await p.locator('[data-effect-view=attributes]').evaluate(n=>n===document.activeElement&&n.getAttribute('aria-pressed')==='true'),mode+' category keyboard navigation');
 {const back=p.locator('.pvp-return:visible').first();if(await back.count())await back.click();}await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot=weapon]')).click();
 check(await p.locator('.ped-set-count').innerText()==='4 / 9 件'&&await p.locator('.ped-stat').count()>0&&await p.locator('.ped-quality').count()===1,mode+' selected equipment shows stats affixes and set');
 await p.getByRole('button',{name:'‹ 裝備效果總覽',exact:true}).click();
 check(await p.locator('[data-effect-view=attributes]').isVisible(),mode+' return to overview');
 check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' panel fits viewport');
 check(await p.locator('.pj-detail').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.clientHeight>=120),mode+' effect content remains readable without horizontal overflow');
 if(width<=700){
  await p.locator('.ped-jump-slots').tap();
  check(await p.locator('.pj-slot:visible').first().evaluate(n=>n===document.activeElement&&n.getBoundingClientRect().top>=0&&n.getBoundingClientRect().top<innerHeight),mode+' touch jumps to worn slots');
  await p.locator('.ped-jump-effects').tap();
  check(await p.locator('.ped-jump-slots').evaluate(n=>n===document.activeElement&&n.getBoundingClientRect().top>=0&&n.getBoundingClientRect().top<innerHeight),mode+' touch returns to overview');
 }
 // Full set, five-element definitions, empty equipment and untrusted text.
 const edge=await p.evaluate(()=>{
  const equipment=gameState.player.equipment,weapon=equipment.weapon;
  equipment.offhand=weapon;
  const d=PixelEquipmentDetails.renderLoadout();
  const once=Number(d.querySelector('[data-stat=atk] .ped-value').textContent)===Object.entries(equipment).filter(([slot,item])=>slot!=='offhand'&&item).reduce((sum,[,item])=>sum+(getEnhancedStats(item).atk||0),0);
  equipment.offhand=null;
  for(const slot of ['legs','feet','gloves','necklace','earring'])equipment[slot]={id:slot,type:slot,name:slot,setName:weapon.setName,rarity:'rare'};
  const full=PixelEquipmentDetails.render(weapon);
  const active=full.querySelectorAll('.ped-set-tier[data-active=true]').length,fullCount=full.querySelector('.ped-set-count').textContent,path=full.textContent.includes('雙手攻勢');
  const elemental=Object.values(ZODIAC_SETS)[0];
  const pending=PixelEquipmentDetails.render({type:'head',setName:elemental.name,def:1});
  const unwired=pending.textContent.includes('尚未接入戰鬥')&&pending.querySelectorAll('.ped-set-tier[data-active=true]').length===0;
  const unknown=PixelEquipmentDetails.render({type:'head',setName:'<img src=x onerror=alert(1)>',def:1});
  const safe=unknown.querySelectorAll('img').length===0&&unknown.textContent.includes('<img');
  return {once,active,fullCount,path,unwired,safe};
 });
 check(edge.once,mode+' duplicate equipment identity counted once');
 check(edge.active===3&&edge.fullCount==='9 / 9 件'&&edge.path,mode+' nine-piece tiers and weapon path visible');
 check(edge.unwired&&edge.safe,mode+' unsupported set effects honest and text safe');
 {const back=p.locator('.pvp-return:visible').first();if(await back.count())await back.click();}await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot=ring]')).click();await p.getByRole('button',{name:'卸下裝備',exact:true}).click();
 check(await p.evaluate(()=>!gameState.player.equipment.ring&&gameState.inventory.some(i=>i.id==='effects-ring')),mode+' real unequip remains functional');
 await p.evaluate(()=>{for(const key in gameState.player.equipment)gameState.player.equipment[key]=null;PixelJourney.open('character');});
 if(!await p.locator('[data-effect-view=attributes]').isVisible())await p.locator('.ped-jump-effects').click(); for(const view of ['attributes','affixes','sets']){await p.locator('[data-effect-view='+view+']').click();check(await p.locator('.ped-empty').isVisible(),mode+' empty '+view+' guidance');}
 if(mode==='desktop')for(const file of ['index.html','js/pixel-journey.js','js/pixel-equipment-details.js','css/pixel-equipment-details.css']){const response=await p.request.get('http://127.0.0.1:8322/'+file),hash=b=>crypto.createHash('sha256').update(b).digest('hex');check(response.status()===200&&hash(await response.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',file))),'HTTP current source '+file);}
 await c.close();console.log(mode+' passed');
}
check(errors.length===0,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS character effects '+checks.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
