'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/bag-stats-redesign');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];function check(ok,label){assert.ok(ok,label);checks.push(label);}
async function shot(p,name){await p.screenshot({path:path.join(out,name+'.png')});}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of [['desktop',1440,1000],['phone',390,844],['narrow',320,568],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await fresh(p);
  await p.evaluate(()=>{
   gameState.hpRegenTime=Date.now()+864e5;gameState.apRegenTime=Date.now()+864e5;gameState.autoEquipment.enabled=false;gameState.autoEquipment.autoSalvage=false;
   gameState.inventory=[{id:'ui-potion',name:'小回靈丹',type:'consumable',subtype:'hp_fixed',recovery:20,quantity:19},...['weapon','head','chest','legs','feet','gloves','ring','necklace','earring'].map((type,i)=>({id:'ui-'+type,name:['青鋒長劍','護法道冠','流雲道袍','護腿','布靴','護腕','翠玉指環','護符','青石耳墜'][i],type,rarity:i%2?'rare':'fine',atk:type==='weapon'?20:0,def:3,hp:10,enhance:0}))];
   PixelJourney.open('bag');
  });
  check(await p.locator('.pj-storage progress').evaluate(n=>n.max-n.value===40),mode+' real remaining capacity shown on meter');
  check(await p.locator('.pj-bag-cell').count()===10,mode+' all real items shown');
  check(await p.locator('.pj-bag-counts').innerText().then(s=>/9/.test(s)&&/40/.test(s)),mode+' overview counts real occupied and free slots');
  const original=await p.evaluate(()=>JSON.stringify(gameState.inventory));
  await shot(p,mode+'-bag');
  await p.getByRole('searchbox',{name:'搜尋行囊物品'}).fill('長劍');
  check(await p.locator('.pj-bag-cell:visible').count()===1,mode+' name search');
  await p.locator('[data-item-id=ui-weapon]').click();
  check(await p.locator('.pj-detail').innerText().then(s=>s.includes('青鋒長劍')&&(mode==='landscape'?s.includes('目前')&&s.includes('這件裝備'):s.includes('裝備比較'))),mode+' selected equipment details');
  if(width<=700){check(await p.locator('.pj-detail').evaluate(n=>n.contains(document.activeElement)&&n.getBoundingClientRect().top>=0&&n.getBoundingClientRect().top<innerHeight),mode+' selection jumps to mobile detail');await p.locator('.pvp-return:visible').first().click();check(await p.locator('[data-item-id=ui-weapon]').evaluate(n=>n===document.activeElement),mode+' mobile return restores selection');}
  {const back=p.locator('.pvp-return:visible').first();if(await back.count())await back.click();}  await p.getByRole('searchbox').fill('no results');
  check(await p.locator('.pj-empty').isVisible(),mode+' empty search guidance');
  await p.getByRole('searchbox').fill('戒指');
  check(await p.locator('.pj-bag-cell:visible').count()===1,mode+' slot search');
  await p.getByRole('searchbox').fill('');
  await p.locator('.pj-filters').getByRole('button',{name:'道具',exact:true}).click();
  check(await p.locator('.pj-bag-cell:visible').count()===1,mode+' consumable category');
  check(await p.evaluate(()=>JSON.stringify(gameState.inventory))===original,mode+' browsing never modifies inventory');
  await p.locator('[data-item-id=ui-potion]').click();
  await shot(p,mode+'-item');
  await p.getByRole('button',{name:/出售 1 個/}).click();
  await p.locator('.pj-confirm').getByRole('button',{name:'取消',exact:true}).click();
  check(await p.evaluate(()=>gameState.inventory[0].quantity)===19,mode+' sale cancellation preserves stack');
  await p.locator('.pj-nav [data-page=stats]').click();
  check(await p.locator('.pj-core-stats>div').count()===6,mode+' six core stats');
  check(await p.locator('.pj-stat-tabs button').count()===4,mode+' four effect categories');
  check(await p.locator('.pj-attribute-group:visible').count()===1,mode+' one focused category');
  const before=await p.evaluate(()=>JSON.stringify({player:gameState.player,inventory:gameState.inventory}));
  for(let i=0;i<4;i++){
   await p.locator('[data-stat-view="'+i+'"]').click();
   check(await p.locator('#pj-stat-panel-'+i).isVisible(),mode+' category '+i+' visible');
   if(i<3)check(await p.locator('#pj-stat-panel-'+i+' .pj-stat-row').evaluateAll(rows=>rows.every(row=>Number(row.querySelector('strong').textContent.replace('%',''))===Number((Number(gameState.player[row.dataset.stat])||0).toFixed(1)))),mode+' category '+i+' matches live player');
  }
  check(await p.locator('.pj-effect-sources summary').count()>0,mode+' source disclosures retained');
  await shot(p,mode+'-sources');
  await p.locator('[data-stat-view="3"]').focus();await p.keyboard.press('ArrowRight');
  check(await p.locator('[data-stat-view="0"]').evaluate(n=>n===document.activeElement&&n.getAttribute('aria-pressed')==='true'),mode+' category keyboard navigation');
  check(await p.locator('[data-stat=crit] small').innerText()==='上限 50%',mode+' cap separate from effective value');
  check(await p.evaluate(()=>JSON.stringify({player:gameState.player,inventory:gameState.inventory}))===before,mode+' stat browsing read-only');
  await p.locator('.pj-content').evaluate(n=>n.scrollTop=0);await shot(p,mode+'-stats');
  check(await p.locator('#pj-panel').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),mode+' panel fits viewport');
  check(await p.locator('.pj-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' stats no horizontal overflow');
  await p.locator('[data-page=bag]').click();
  check(await p.locator('.pj-content').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' bag no horizontal overflow');
  // Worn equipment now opens the character page instead of a collapsed bag drawer.
  await p.getByRole('button',{name:'已穿戴裝備',exact:true}).click();
  check(await p.locator('#pj-panel[data-screen=character] [data-equipment-slot]').count()===10,mode+' all worn equipment slots retained');
  await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-equipment-slot=weapon]')).click();
  check(await p.locator('#pj-panel[data-screen=character]').isVisible(),mode+' worn view survives selection');
  await p.evaluate(()=>PixelJourney.open('bag'));
  check(await p.locator('.pj-bag-overview').count()===1&&(width<=700||height<=500||await p.locator('.pj-bag-overview').isVisible()),mode+' overview returns');
  await p.locator('[data-item-id=ui-weapon]').click();await p.getByRole('button',{name:'裝備到主手',exact:true}).click();
  check(await p.evaluate(()=>gameState.player.equipment.weapon.id==='ui-weapon'),mode+' real bag equip succeeds');
  await p.evaluate(()=>{gameState.inventory=[];PixelJourney.open('bag');});
  check(await p.locator('.pj-storage progress').evaluate(n=>n.max===50&&n.value===0)&&await p.locator('.pj-search-count').innerText()==='顯示 0 / 0 格',mode+' empty bag shows capacity and search count');
  if(mode==='desktop')for(const file of ['index.html','js/pixel-journey.js','css/pixel-bag-stats.css']){const response=await p.request.get('http://127.0.0.1:8322/'+file),hash=b=>crypto.createHash('sha256').update(b).digest('hex');check(response.status()===200&&hash(await response.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',file))),'HTTP current source '+file);}
  await c.close();console.log(mode+' passed');
 }
 check(errors.length===0,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2));console.log('PASS bag / stats UI '+checks.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
