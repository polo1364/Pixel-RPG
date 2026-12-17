'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/menu-icons-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],httpErrors=[];const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function check(v,m){assert.ok(v,m);checks.push(m);}
const generated=['支線記事','尋寶紀錄','職業續作','補給清單','行旅日誌'];
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322/')&&r.status()>=400)httpErrors.push(r.url());});
  await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
  await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','圖示驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.click('#pw-menu');
  let total=0;
  for(const category of await p.locator('[data-menu-category]').evaluateAll(ns=>ns.slice(1).map(n=>n.dataset.menuCategory))){
   await p.locator('[data-menu-category]').filter({has:p.getByText(category,{exact:true})}).click();
   await p.waitForFunction(()=>[...document.querySelectorAll('.pw-menu-symbol')].every(n=>{const img=n.querySelector('img');return img?img.complete&&img.naturalWidth>0:n.closest('button').querySelector('strong').textContent==='遊戲設定'&&n.textContent==='⚙';}));
   total+=await p.locator('.pw-menu-symbol').count();
   for(const label of generated){const item=p.locator('.pw-menu-actions button').filter({has:p.getByText(label,{exact:true})});if(await item.count())check(await item.locator('img').evaluate(i=>i.naturalWidth===256&&i.naturalHeight===256),mode+' generated '+label+' icon');}
  }
  check(total===9,mode+' all nine entries have artwork or the settings gear');
  check(await p.locator('#pw-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}),mode+' menu has no horizontal overflow');
  await p.screenshot({path:path.join(out,mode+'-menu.png')});
  const toggle=p.locator('.pw-menu-actions button').filter({has:p.getByText(/^[顯隱][示藏]地標名稱$/)});
  const previous=await toggle.locator('strong').innerText();await toggle.scrollIntoViewIfNeeded();check(await toggle.locator('img').evaluate(i=>i.complete&&i.naturalWidth===256),mode+' landmark toggle has image');await toggle.click();await p.click('#pw-menu');
  await p.locator('[data-menu-category="系統設定"]').click();
  const changed=p.locator('.pw-menu-actions button').filter({has:p.getByText(/^[顯隱][示藏]地標名稱$/)});check(await changed.locator('strong').innerText()!==previous,mode+' landmark toggle retains behavior');await changed.locator('img').evaluate(i=>i.decode());check(await changed.locator('img').evaluate(i=>i.naturalWidth===256),mode+' alternate landmark state has image');
  if(mode==='desktop'){
   for(const item of JSON.parse(fs.readFileSync(path.join(root,'art-source/menu-icons/generation.json'),'utf8')).files){const response=await p.request.get('http://127.0.0.1:8322/'+item.runtime);check(response.status()===200&&hash(await response.body())===hash(fs.readFileSync(path.join(root,item.runtime))),item.name+' HTTP bytes match local PNG');}
   // A broken asset keeps its safe text fallback, never hides the menu action.
   await p.keyboard.press('Escape');await p.route('**/assets/ui-icons/supplies.png',route=>route.abort());await p.click('#pw-menu');
   await p.locator('[data-menu-category="隨身整備"]').click();
   await p.waitForFunction(()=>{const n=[...document.querySelectorAll('.pw-menu-actions button')].find(n=>n.querySelector('strong')?.textContent==='補給清單');return n&&!n.querySelector('img');});
   check(await p.locator('.pw-menu-actions button').filter({has:p.getByText('補給清單',{exact:true})}).isVisible(),'failed image keeps usable action');
  }
  await context.close();console.log(mode+' menu icons passed');
 }
 check(errors.length===0,'no runtime errors');check(httpErrors.length===0,'no failed HTTP image requests');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,httpErrors},null,2));console.log(checks.length+' checks passed');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
