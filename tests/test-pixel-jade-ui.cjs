'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {field,walk}=require('./pixel-encounter-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/jade-ui-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(v,t){assert.ok(v,t);checks.push(t);}
async function loaded(p,selector){await p.waitForFunction(s=>{const images=[...document.querySelectorAll(s)];return images.length&&images.every(i=>i.complete&&i.naturalWidth>0);},selector);await p.locator(selector).evaluateAll(ns=>Promise.all(ns.map(i=>i.decode())));}
async function shot(p,name){await p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});}
async function fits(p,label){check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1&&document.querySelector('.pj-content').scrollWidth<=document.querySelector('.pj-content').clientWidth+1;}),label+' fits viewport without horizontal scroll');}
(async()=>{const b=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','青禾行者');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await loaded(p,'#pw-portrait');await shot(p,mode+'-map');
  check(await p.evaluate(()=>{const a=document.querySelector('.pw-traveller').getBoundingClientRect(),b=document.querySelector('.pw-minimap').getBoundingClientRect();return a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top;}),mode+' HUD and minimap do not overlap');
  check(await p.locator('#pw-ap-bar').evaluate(n=>n.value===100),mode+' new HUD AP meter reflects player');
  check(await p.locator('#pw-bag').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>=44;}),mode+' HUD bag remains reachable');
  await p.click('#pw-bag');await loaded(p,'.pj-bag-cell img');await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();await p.getByRole('button',{name:'整理行囊',exact:true}).click();await loaded(p,'.pj-bag-cell img');
  await fits(p,mode+' bag');await shot(p,mode+'-bag');
  check(await p.locator('.pj-bag-grid').evaluate(n=>{const d=n.parentElement.querySelector(':scope>.pj-detail'),side=d&&d.checkVisibility()?d.getBoundingClientRect().width:0;return n.getBoundingClientRect().width+side>=n.parentElement.clientWidth*.9;}),mode+' bag grid and item ledger fill the workspace');
  check(await p.locator('.pj-bag-grid').evaluate(n=>getComputedStyle(n.querySelector(':scope>.pvp-grid')||n).display==='grid'),mode+' bag renders actual slot grid');
  check(await p.locator('.pj-bag-cell img').first().evaluate(n=>{const r=n.getBoundingClientRect();return r.width>30&&r.height>30&&getComputedStyle(n).visibility==='visible';}),mode+' item artwork visible at usable size');
  const cols=await p.locator('.pj-bag-grid').evaluate(n=>getComputedStyle(n.querySelector(':scope>.pvp-grid')||n).gridTemplateColumns.split(' ').length);const count=await p.locator('.pj-bag-cell').count();check(count>0,mode+' original starter rewards populate inventory');
  await p.locator('.pj-bag-cell').first().focus();await p.keyboard.press('ArrowDown');check(await p.evaluate(([cols,count])=>{const i=[...document.querySelectorAll('.pj-bag-cell')].indexOf(document.activeElement);return cols<count?i===cols:i===0||i===count-1;},[cols,count]),mode+' down arrow moves one grid row '+cols+'/'+count+'@'+await p.evaluate(()=>[...document.querySelectorAll('.pj-bag-cell')].indexOf(document.activeElement)));
  await p.keyboard.press('Enter');check(await p.locator('.pj-detail h3').innerText().then(Boolean),mode+' Enter opens focused item');await loaded(p,'.pj-detail-art img');await shot(p,mode+'-bag-detail');
  {const back=p.locator('.pj-back:visible,.pvp-return:visible').first();if(await back.count())await back.click();}check(await p.locator('.pj-bag-grid').isVisible(),mode+' bag returns from on-demand details');
  await p.locator('#pj-panel [data-page=stats]').click();await loaded(p,'.pj-identity-art img');await fits(p,mode+' attributes');await shot(p,mode+'-stats');
  check(await p.locator('.pj-attributes').count()===1&&await p.locator('.pj-workspace').count()===0&&await p.locator('.pj-bag-grid').count()===0,mode+' attributes use their own dossier instead of bag template');
  check(await p.locator('.pj-core-stats dd').evaluateAll(ns=>ns.map(n=>Number(n.textContent))).then(async values=>JSON.stringify(values)===JSON.stringify(await p.evaluate(()=>['atk','def','maxHp','maxAp','speed','shield'].map(k=>Number((Number(gameState.player[k])||0).toFixed(1)))))),mode+' displayed core values match live stats');
  await p.getByRole('button',{name:'生存與抗性',exact:true}).click();check(await p.locator('[data-stat-view="1"]').getAttribute('aria-pressed')==='true'&&await p.locator('#pj-stat-panel-1').isVisible(),mode+' survival details expand');
  check(await p.locator('.pj-effect-sources').innerText().then(t=>t.includes('職業機制')&&t.includes('職業絕招')),mode+' effects retain original class sources');
  await p.locator('#pj-panel [data-page=character]').click();await loaded(p,'.pj-slot-art img');await loaded(p,'.pj-hero img');await shot(p,mode+'-equipment');await fits(p,mode+' equipment');
  check(await p.locator('.pj-loadout .pj-slot').count()===10&&await p.locator('.pj-loadout .pj-hero').count()===1,mode+' ten equipment slots surround character');
  await require('./pixel-service-test-helpers.cjs').visitService(p,'shop');await loaded(p,'.pj-shop-sign img');await loaded(p,'.pj-product img');await shot(p,mode+'-shop');await fits(p,mode+' shop');
  check(await p.locator('.pj-product').evaluateAll(ns=>ns.filter(n=>n.checkVisibility()).every(n=>{const b=n.getBoundingClientRect(),price=n.querySelector('small').getBoundingClientRect();return price.bottom<=b.bottom-4&&price.left>=b.left&&price.right<=b.right;})),mode+' product prices fit inside their cards');
  check(await p.locator('.pj-shop-shelves').evaluate(n=>{const d=n.parentElement.querySelector(':scope>.pj-order,:scope>.pj-detail'),side=d&&d.checkVisibility()?d.getBoundingClientRect().width:0;return n.getBoundingClientRect().width+side>=n.parentElement.clientWidth*.9;}),mode+' shop shelves and order fill the workspace');
  await p.locator('[data-shop-index="0"]').click();check(await p.locator('.pj-order').isVisible()&&await p.getByRole('button',{name:'確認購買',exact:true}).isVisible(),mode+' selecting a product opens purchase operations');
  {const back=p.locator('.pj-back:visible,.pvp-return:visible').first();if(await back.count())await back.click();}check(await p.locator('.pj-shop-shelves').isVisible(),mode+' shop returns to full-width shelves');
  await require('./pixel-service-test-helpers.cjs').visitService(p,'skills');await shot(p,mode+'-skills');await fits(p,mode+' skills');
  check(await p.locator('.pj-skill-choice').count()===3&&await p.locator('.pj-skill-mark').count()===1,mode+' three techniques have individual skill sections');
  await p.keyboard.press('Escape');await p.click('#pw-menu');await shot(p,mode+'-menu');await p.getByRole('button',{name:/九職業角色名冊/}).click();await loaded(p,'.ps-grid img');await shot(p,mode+'-roster');
  check(await p.locator('.ps-grid button[aria-current=true]').count()===1&&await p.locator('.ps-slot-empty').count()===8,mode+' roster distinguishes active and uncreated characters');
  await p.keyboard.press('Escape');await require('./pixel-service-test-helpers.cjs').visitService(p,'atlas');await loaded(p,'.pw-world-art>img');await shot(p,mode+'-atlas');await p.keyboard.press('Escape');
  await p.clock.install();await field(p);await walk(p);await loaded(p,'.pb-figure img');
  // Each region now supplies its own battle scene on the arena.
  const scene=await p.evaluate(async()=>{const arena=document.querySelector('#pb-screen [data-background]');if(!arena)return null;const url=getComputedStyle(arena).backgroundImage.match(/url\("([^"]+)"\)/)?.[1],img=new Image();img.src=url||'';await img.decode();return {id:arena.dataset.background,url,width:img.naturalWidth};});await shot(p,mode+'-battle');
  check(scene&&scene.url.endsWith('/battles/backgrounds/'+scene.id+'.webp')&&scene.width>=1024,mode+' generated scene integrated into playable combat');
  await c.close();console.log(mode+' jade UI passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS jade UI '+checks.length);
}finally{await b.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
