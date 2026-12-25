'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/equipment-affix-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
function check(ok,label){assert.ok(ok,label);checks.push(label);}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['phone',390,844],['small',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','多詞綴驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.evaluate(()=>{
   const prefix=structuredClone(EQUIPMENT_AFFIXES.prefix.find(a=>a.id==='fiery'));
   gameState.inventory=[{id:'affix-preview-sword',name:'烈焰青鋒短劍',baseName:'青鋒短劍',type:'weapon',subtype:'sword',handedness:'one_hand',rarity:'legendary',level:1,atk:128,crit:8,critDmg:24,armorPen:12,enhance:3,image:'assets/equipment/weapons/one-hand/qingfeng-shortsword.webp',equipmentAffix:{prefix},element:'fire',elementValue:.12}];
   PixelJourney.open('bag');
  });
  await p.locator('[data-item-id="affix-preview-sword"]').click();
  // Capture the prior native formatter in this disposable context, then restore the production renderer.
  await p.evaluate(()=>{window.qaRenderer=PixelEquipmentDetails.render;PixelEquipmentDetails.render=()=>null;PixelJourney.refresh();});
  // Reference image only: with the renderer stubbed out the paged layout keeps re-fitting, so do not wait forever.
  await p.screenshot({path:path.join(out,mode+'-before.png'),timeout:5000}).catch(()=>{});
  await p.evaluate(()=>{PixelEquipmentDetails.render=window.qaRenderer;delete window.qaRenderer;PixelJourney.refresh();});
  if(!await p.locator('.pj-detail').isVisible())await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-item-id="affix-preview-sword"]')).click(); // phones reopen the item sheet after the forced refresh
  if(mode==='landscape'){await p.locator('[data-item-id="affix-preview-sword"]').click(); // the forced refresh returns phones to the list
   // Phone landscape compares two columns; every total must match the shared helper and nothing may clip.
   const versus=await p.evaluate(()=>{const item=gameState.inventory[0],box=document.querySelector('.ped-versus'),body=box.closest('.pvp-detail-body');return {
    rows:[...box.querySelectorAll('.ped-vs-stat[data-side=next]')].map(n=>[n.querySelector('.ped-value').textContent,getEquipmentModalStatTotal(item,n.dataset.stat).total]),
    paired:box.querySelectorAll('[data-side=worn]').length===box.querySelectorAll('[data-side=next]').length,
    fits:body.scrollHeight<=body.clientHeight+1&&[...box.querySelectorAll('*')].every(n=>!n.clientWidth||n.scrollWidth<=n.clientWidth+1)};});
   check(versus.rows.length===4&&versus.rows.every(([text,total])=>Math.abs(parseFloat(text)-total)<=.5),mode+' comparison totals match enhancement helper');
   check(versus.paired&&versus.fits,mode+' comparison pairs both columns without scrolling or clipping');
   await p.screenshot({path:path.join(out,mode+'-versus.png')});
   await p.setViewportSize({width:844,height:560}); // taller than the phone layout: the full sheet returns
   await p.locator('.ped-section').first().waitFor({state:'attached'});
  }
  check(await p.locator('.ped-section h4').allTextContents().then(t=>t.join('|')==='基礎屬性|附加屬性|效果詞綴|元素效果'),mode+' groups are separate');
  check(await p.locator('.ped-stat').count()===4,mode+' all numeric rows retained');
  const facts=await p.evaluate(()=>{
   const item=gameState.inventory[0],before=JSON.stringify(item),rendered=PixelEquipmentDetails.render(item);
   const totals=[...rendered.querySelectorAll('.ped-stat')].map(n=>({key:n.dataset.stat,text:n.querySelector('.ped-value').textContent,expected:getEquipmentModalStatTotal(item,n.dataset.stat).total}));
   return {unchanged:JSON.stringify(item)===before,totals,element:getEquipmentElementEffectDescription(item),description:item.equipmentAffix.prefix.description};
  });
  check(facts.unchanged,mode+' rendering does not mutate equipment');
  check(facts.totals.every(r=>Math.abs(Number(r.text.replace('%',''))-r.expected)<.051),mode+' displayed totals match enhancement helper');
  check(await p.locator('.ped-breakdown').count()>0,mode+' enhancement breakdown preserved');
  check(await p.locator('.ped-description').first().textContent()===facts.description,mode+' affix sentence preserved verbatim');
  check(await p.locator('.ped-description').last().textContent()===facts.element,mode+' current element effect preserved verbatim');
  check(await p.locator('.ped-quality').first().innerText()==='詞條 · 凡階',mode+' affix rarity distinct from item rarity');
  const expectedNumbers=[facts.description,facts.element].flatMap(text=>text.match(/[+-]?\d+(?:\.\d+)?(?:%|秒|回合|層|次)?/g)||[]);
  check(expectedNumbers.length>0&&JSON.stringify(await p.locator('.ped-number').allTextContents())===JSON.stringify(expectedNumbers),mode+' all current effect numbers highlighted');
  check(await p.locator('.ped-stat[data-kind=attack] .ped-value').first().evaluate(n=>getComputedStyle(n).color==='rgb(240, 170, 145)'),mode+' attack color survives readability observer');
  check(await p.locator('.pj-detail').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' no horizontal detail overflow');
  check(await p.locator('.ped-stat').evaluateAll(ns=>ns.filter(n=>n.checkVisibility()).every(n=>{const a=n.querySelector('.ped-stat-label').getBoundingClientRect(),b=n.querySelector('.ped-value').getBoundingClientRect();return (a.right<=b.left||a.bottom<=b.top)&&b.right<=n.getBoundingClientRect().right&&a.width>=56;})),mode+' readable labels and values do not overlap');
  await p.screenshot({path:path.join(out,mode+'-after.png')});
  await p.locator('.ped-section').nth(1).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-numeric-rows.png')});
  await p.locator('.ped-effect').first().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-affixes.png')});
  // Real equip and both inventory/character inspection paths must use the same complete view.
  if(mode==='landscape'){await p.setViewportSize({width,height});await p.locator('.ped-versus').waitFor();}
  await p.getByRole('button',{name:'裝備到主手',exact:true}).click();await p.getByRole('button',{name:'已穿戴裝備',exact:true}).click();await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
  check(await p.locator('.ped-stat').count()===4,mode+' equipped bag slot shows all rows');
  await p.evaluate(()=>PixelJourney.open('character'));await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
  check(await p.locator('.ped-affix-name').first().innerText()==='烈焰',mode+' character slot shares new renderer');
  await p.locator('.ped-section').nth(1).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-character.png')});
  await p.locator('.ped-effect').first().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-character-effects.png')});
  await p.getByRole('button',{name:'卸下裝備',exact:true}).scrollIntoViewIfNeeded();
  check(await p.getByRole('button',{name:'卸下裝備',exact:true}).isVisible(),mode+' bottom actions reachable');
  await p.getByRole('button',{name:'卸下裝備',exact:true}).click();
  check(await p.evaluate(()=>gameState.inventory.some(i=>i.id==='affix-preview-sword')&&!gameState.player.equipment.weapon),mode+' unequip remains functional');
  // Legacy array shapes, duplicate aliases, long explanations, negative stats and untrusted text.
  const edge=await p.evaluate(()=>{
   const a={id:'same',name:'<img src=x onerror=alert(1)>',description:'每5秒回復2%最大生命。'.repeat(12),effect:{regenPercent:.02},minRarity:'Fine'};
   const item={type:'chest',def:10,hp:100,crit:-3,equipmentAffix:{suffix:a},suffixAffix:[structuredClone(a),{id:'other',name:'冰甲',description:'受到攻擊時有20%機率減少50%傷害',minRarity:'Rare'}]};
   const before=JSON.stringify(item),panel=PixelEquipmentDetails.render(item);document.querySelector('.pj-detail').replaceChildren(panel);
   return {unchanged:before===JSON.stringify(item),count:panel.querySelectorAll('.ped-effect').length,images:panel.querySelectorAll('img').length,text:panel.querySelector('.ped-affix-name').textContent,negative:panel.querySelector('[data-stat=crit] .ped-value').textContent,recovery:panel.querySelector('.ped-effect').dataset.kind,description:panel.querySelector('.ped-description').textContent===a.description};
  });
  check(edge.unchanged&&edge.count===2,mode+' multiple legacy affixes preserved and alias deduplicated');
  check(edge.images===0&&edge.text.startsWith('<img'),mode+' affix data remains literal text');
  check(edge.negative==='-3%'&&edge.recovery==='recovery'&&edge.description,mode+' negative stat and long recovery effect retained');
  check(await p.locator('.pj-detail').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' long effects wrap');
  const contrast=await p.locator('.ped-effect').first().evaluate(n=>{
   const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),luma=a=>a.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),bg=luma(rgb(getComputedStyle(n).backgroundColor));
   return [...n.querySelectorAll('.ped-affix-name,.ped-description,.ped-number,.ped-kind,.ped-quality')].map(el=>{const fg=luma(rgb(getComputedStyle(el).color));return(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);});
  });check(contrast.every(v=>v>=4.5),mode+' effect text contrast >=4.5');
  await c.close();console.log(mode+' passed');
 }
 check(errors.length===0,'no JavaScript or HTTP errors: '+errors.join(';'));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS equipment affixes '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
