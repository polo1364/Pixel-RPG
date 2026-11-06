'use strict';
const {pageCount,currentPage,goToPage}=require('./pixel-pager-helpers.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {fresh}=require('./test-pixel-story.cjs'),{inspect,report}=require('./test-pixel-pages-browser.cjs');
fs.mkdirSync('tmp/pixel-stats-density',{recursive:true});
(async()=>{const b=await chromium.launch();try{for(const [mode,w,h]of [['desktop',1244,940],['phone',390,844],['small',320,568],['landscape',844,390]]){
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>report.errors.push(e.message));
 if(process.env.PAGES_BASELINE)for(const name of ['js/pixel-pages.js','css/pixel-pages.css'])await p.route('**/'+name+'?*',r=>r.fulfill({path:name+process.env.PAGES_BASELINE,contentType:name.endsWith('js')?'text/javascript':'text/css'}));
 await fresh(p);await p.evaluate(()=>PixelJourney.open('stats'));await p.clock.runFor(100);
 const initial=await p.evaluate(()=>{const core=document.querySelector('.pj-core-stats'),identity=document.querySelector('.pj-identity');return {columns:getComputedStyle(core).gridTemplateColumns.split(' ').length,identity:identity.getBoundingClientRect().height,pages:Number(document.querySelector('.pj-content').dataset.pvpPages),values:[...core.querySelectorAll('dd')].map(n=>Number(n.textContent)),expected:['atk','def','maxHp','maxAp','speed','shield'].map(k=>Number((Number(gameState.player[k])||0).toFixed(1)))};});
 assert.ok(initial.columns>=3,mode+' core stats remain a compact grid');assert.ok(initial.identity<260,mode+' compact identity');assert.deepEqual(initial.values,initial.expected,mode+' live values preserved');
 await p.screenshot({path:'tmp/pixel-stats-density/'+mode+'.png'});
 if(mode==='desktop')assert.equal(initial.pages,1,'desktop overview and attributes fit together '+JSON.stringify(initial));
 for(let tab=0;tab<4;tab++){
  const selector=p.locator('[data-stat-view="'+tab+'"]');
  const pages=Number(await p.locator('.pj-content').getAttribute('data-pvp-pages'));
  for(let i=0;pages>1&&i<pages;i++){await goToPage(p,'.pj-content',i);if(await selector.evaluate(n=>{const r=n.getBoundingClientRect(),f=n.closest('.pvp-frame').getBoundingClientRect();return r.left>=f.left-1&&r.right<=f.right+1;}))break;}
  await selector.click();await p.clock.runFor(80);
  assert.equal(await p.locator('#pj-stat-panel-'+tab).evaluate(n=>n.hidden),false,mode+' category '+tab+' visible');
  const count=Number(await p.locator('.pj-content').getAttribute('data-pvp-pages'));
  for(let i=0;i<count;i++){if(count>1)await goToPage(p,'.pj-content',i);await inspect(p,mode+'-stats-'+tab+'-'+i,mode);}
 }
 console.log(mode,initial);await p.close();
 }assert.deepEqual(report.errors,[]);assert.deepEqual(report.views.filter(v=>v.bad.length),[]);}finally{await b.close();fs.writeFileSync('tmp/pixel-stats-density/results.json',JSON.stringify(report,null,2));}console.log('PASS stats density '+report.views.length+' views');})().catch(e=>{console.error(e);process.exitCode=1});
