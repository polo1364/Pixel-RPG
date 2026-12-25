'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/preparation-a-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(ok,label){assert.ok(ok,label);checks.push(label);}
async function capture(p,label){await p.locator('#pj-panel img').evaluateAll(async ns=>{await Promise.all(ns.map(n=>n.decode()));});await p.screenshot({path:path.join(out,label+'.png')});}
(async()=>{const browser=await chromium.launch();try{for(const[mode,width,height]of[['desktop',1440,1000],['phone',390,844],['small',320,568],['landscape',844,390]]){
 const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await p.goto('http://127.0.0.1:8322');await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','分欄整備驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'靈智真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();
 await p.evaluate(()=>{
  gameState.player.equipment.weapon={id:'prep-hammer',name:'鎮山戰錘',baseName:'鎮山戰錘',type:'weapon',subtype:'hammer',handedness:'two_hand',rarity:'fine',level:1,atk:7,speed:-8,comboRate:1.1};
  gameState.inventory=[{id:'prep-sword',name:'青鋒短劍',baseName:'青鋒短劍',type:'weapon',subtype:'sword',handedness:'one_hand',rarity:'fine',level:1,atk:12},{id:'prep-hp',name:'小回血丹',type:'consumable',subtype:'hp_percent',recovery:.25,quantity:19},{id:'prep-ap',name:'小回氣丹',type:'consumable',subtype:'ap_fixed',recovery:5,quantity:3},...['head','gloves','ring','necklace','feet'].map((type,i)=>({id:'prep-'+i,type,name:['木冠','護腕','銅指環','護符','布鞋'][i],rarity:'fine',level:1,def:3})),{id:'prep-scroll',type:'consumable',subtype:'skill_reset_blessed',name:'造化悟道籙',quantity:2}];
  gameState.player.skills=['po-jun-jian-jue','hui-chun-shu','jian-xin-tong-ming'];gameState.player.skill=gameState.player.skills[0];
 });
 for(const screen of ['character','bag','stats','skills']){
  await p.evaluate(s=>PixelServiceAccess.withContinuation(s,()=>PixelJourney.open(s)),screen);
  if(screen==='character')await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
  if(screen==='bag')await p.locator('[data-item-id="prep-2"]').click();
  await capture(p,mode+'-'+screen);
  check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' '+screen+' panel fits');
  check(await p.locator('.pj-nav button:visible').count()===(mode==='landscape'&&screen==='bag'?0:screen==='skills'?4:3),mode+' '+screen+' four tabs available');
  if(screen!=='stats')check(await p.locator('.pj-detail').evaluate(n=>!n.checkVisibility()||n.clientHeight>=120&&n.scrollWidth<=n.clientWidth+1),mode+' '+screen+' detail readable');
 }
 await p.locator('[data-skill-index="1"]').click();check(await p.locator('.pj-detail h3').innerText()==='回春術',mode+' selected skill effect updates');
 const before=await p.evaluate(()=>gameState.player.skills.slice());
 await p.getByRole('button',{name:/以造化悟道籙重置/}).click();await p.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();
 check(await p.evaluate(()=>gameState.inventory.find(i=>i.id==='prep-scroll').quantity===2),mode+' cancelling reset consumes nothing');
 await p.getByRole('button',{name:/以造化悟道籙重置/}).click();await p.evaluate(()=>{window.prepRandom=Math.random;Math.random=()=>0;});await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();await p.evaluate(()=>{Math.random=window.prepRandom;delete window.prepRandom;});
 check(await p.evaluate(old=>gameState.player.skills[0]===old[0]&&gameState.player.skills[2]===old[2]&&gameState.player.skills[1]!==old[1]&&gameState.inventory.find(i=>i.id==='prep-scroll').quantity===1,before),mode+' real reset targets only selected skill and consumes one scroll');
 await p.locator('.pj-confirm').getByRole('button',{name:'完成',exact:true}).click();
 check(await p.locator('.pj-detail h3').innerText()===await p.evaluate(()=>getManagedSkillSystem().getScaledSkill(gameState.player.skills[1],getManagedSkillLevel()).name),mode+' reset refreshes skill details');
 await p.evaluate(()=>PixelJourney.open('bag'));check(await p.locator('.pj-bag-grid').evaluate(n=>getComputedStyle(n.querySelector(':scope>.pvp-grid')||n).display==='grid'),mode+' bag retains grid');
 await p.getByRole('button',{name:'已穿戴裝備',exact:true}).click();check(await p.locator('#pj-panel[data-screen=character] [data-equipment-slot]').count()===10,mode+' ten worn slots retained');
 check(await p.locator('.pj-detail').evaluate(n=>{if(!n.checkVisibility())return true;const r=n.getBoundingClientRect(),panel=n.closest('#pj-panel').getBoundingClientRect();return r.bottom<=panel.bottom&&n.clientHeight>=120;}),mode+' expanded worn slots do not push details offscreen');
 await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot="weapon"]')).click();
 check(await p.locator('.pj-detail h3').innerText()==='鎮山戰錘',mode+' worn-slot inspection retained');check(await p.locator('#pj-panel[data-screen=character]').isVisible(),mode+' worn-slot view survives selection');await p.evaluate(()=>PixelJourney.open('bag'));
 await p.locator('[data-item-id="prep-sword"]').click();await p.getByRole('button',{name:'裝備到主手',exact:true}).click();
 check(await p.evaluate(()=>gameState.player.equipment.weapon.id==='prep-sword'),mode+' original equip handler works');
 await p.evaluate(()=>PixelServiceAccess.withContinuation('shop',()=>PixelJourney.open('shop')));check(!await p.locator('#pj-panel').evaluate(n=>n.classList.contains('pj-preparation')),mode+' other screens remain outside new layout');
 await c.close();console.log(mode+' passed');
}check(errors.length===0,'no JavaScript or HTTP errors: '+errors.join(';'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS preparation A '+checks.length);}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
