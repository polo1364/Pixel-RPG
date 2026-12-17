'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {visitService}=require('./pixel-service-test-helpers.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/item-art-cache-qa');
const base='http://127.0.0.1:8322',revision='?v=item-pixel-remaster-v2';
const checks=[],errors=[],sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function check(ok,label){assert.ok(ok,label);checks.push(label);}
async function pixels(p,selector){return p.locator(selector).evaluate(async img=>{await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;let transparent=0;for(let i=3;i<data.length;i+=4)if(data[i]===0)transparent++;const digest=await crypto.subtle.digest('SHA-256',data);return {hash:[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join(''),transparent};});}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const fixture=fs.mkdtempSync(path.join(out,'cache-')),relative=path.relative(root,fixture).replaceAll('\\','/');
 const target=path.join(fixture,'assets/equipment/necklace.webp');fs.mkdirSync(path.dirname(target),{recursive:true});
 const runtime=fs.readFileSync(path.join(root,'assets/equipment/initiate-path-necklace.webp'));
 fs.copyFileSync(path.join(root,'art-source/item-pixel-remaster-v1/originals/assets/equipment/initiate-path-necklace.webp'),target);
 const oldTime=new Date(Date.now()-10*86400000);fs.utimesSync(target,oldTime,oldTime);
 fs.writeFileSync(path.join(fixture,'index.html'),'<meta charset="utf-8"><script src="/js/pixel-ui-art.js?v=cache-regression"></script>');
 const browser=await chromium.launch();try{
  const context=await browser.newContext(),p=await context.newPage();
  await p.goto(base+'/'+relative+'/index.html');
  await p.evaluate(()=>{const i=new Image();i.id='old';i.src='assets/equipment/necklace.webp';document.body.append(i);});
  const old=await pixels(p,'#old');
  // Replace only the disposable fixture; production assets are never modified.
  fs.writeFileSync(target,runtime);
  await p.evaluate(()=>{const i=new Image();i.id='cached';i.src='assets/equipment/necklace.webp';document.body.append(i);});
  const cached=await pixels(p,'#cached');
  check(cached.hash===old.hash,'reproduced old pixels retained by an unchanged image URL');
  const response=p.waitForResponse(r=>r.url().endsWith('/assets/equipment/necklace.webp'+revision));
  await p.evaluate(()=>{const icon=PixelUIArt.icon('assets/equipment/necklace.webp','物');icon.id='fresh';document.body.append(icon);});
  const fresh=await pixels(p,'#fresh img'),r=await response;
  check(sha(await r.body())===sha(runtime),'versioned request returns exact remastered bytes');
  check(fresh.hash!==old.hash&&fresh.transparent>0,'new pixels replace cached old art and retain transparency');
  const safety=await p.evaluate(()=>({bad:PixelUIArt.imageURL('https://example.com/image.png'),traversal:PixelUIArt.imageURL('assets/../private.png'),untouched:PixelUIArt.imageURL('assets/ui-icons/bag.png'),src:PixelUIArt.icon('assets/equipment/necklace.webp','物').querySelector('img').getAttribute('src')}));
  check(safety.bad===''&&safety.traversal==='','local asset path validation preserved');
  check(safety.untouched==='assets/ui-icons/bag.png'&&safety.src.endsWith(revision),'revision set before DOM insertion; unrelated images unchanged');
  const records=JSON.parse(fs.readFileSync(path.join(root,'art-source/item-pixel-remaster-v1/manifest.json'),'utf8')).records;
  const v2=new Map(['','D3/','E1/','E2/'].flatMap(dir=>require('../art-source/art-remaster-v2/'+dir+'outputs.json')).map(r=>[r.file,r.sha256]));
  for(const item of records){
   assert.ok(v2.has(item.runtime),'No V2 export '+item.runtime);
   item.runtimeSha256=v2.get(item.runtime);
  }
  const urls=await p.evaluate(paths=>paths.map(s=>PixelUIArt.imageURL(s)),records.map(r=>r.runtime));
  check(urls.every(s=>s.endsWith(revision)),'all 413 remastered paths receive a revision');
  for(let i=0;i<urls.length;i+=4)await Promise.all(urls.slice(i,i+4).map(async(url,j)=>{const response=await context.request.get(base+'/'+url);assert.equal(response.status(),200);assert.equal(sha(await response.body()),records[i+j].runtimeSha256,url);await response.dispose();}));
  check(true,'all 413 versioned HTTP assets match the remaster manifest');
  await context.close();
  for(const[mode,width,height]of[['desktop',1440,900],['phone',390,844]]){
   const c=await browser.newContext({viewport:{width,height},isMobile:mode==='phone',hasTouch:mode==='phone'}),page=await c.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
   await page.goto(base);await page.click('#po-film-skip');await page.click('#new-game-btn');await page.fill('#character-name','像素護符驗收');await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君');await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');await page.waitForFunction(()=>window.PixelWorld?.active);await page.clock.install();
   await page.evaluate(()=>{gameState.inventory=[{id:'cache-qa-necklace',type:'necklace',name:'護符',baseName:'護符',rarity:'fine',level:1,atk:5,dmgRed:.5}];PixelJourney.open('bag');});
   await page.locator('[data-item-id="cache-qa-necklace"]').click();await page.getByRole('button',{name:'裝備到項鍊',exact:true}).click();
   await page.evaluate(()=>PixelJourney.open('character'));await page.locator('[data-equipment-slot="necklace"]').click();
   const src=await page.locator('.pj-detail-art img').getAttribute('src');
   check(src==='assets/equipment/initiate-path-necklace.webp'+revision,mode+' equipped necklace uses versioned canonical art');
   check((await pixels(page,'.pj-detail-art img')).hash===fresh.hash,mode+' equipped necklace displays verified new pixels');
   check(await page.locator('#pj-panel').evaluate(d=>{const b=d.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&d.scrollWidth<=d.clientWidth+1;}),mode+' panel fits viewport');
   await page.screenshot({path:path.join(out,mode+'-necklace.png')});
   for(const screen of ['cards','companions','pets']){
    await visitService(page,screen);
    if(screen==='cards')await page.locator('.pc-tabs').getByRole('button',{name:'卡牌圖錄',exact:true}).click();
    if(screen==='companions'){await page.locator('.pt-tabs').getByRole('button',{name:'旅伴名冊',exact:true}).click();await page.locator('.pt-filters').getByRole('button',{name:'十二生肖',exact:true}).click();}
    if(screen==='pets')await page.locator('.pp-tabs').getByRole('button',{name:'蛻變圖譜',exact:true}).click();
    const sources=await page.locator('#pj-panel img').evaluateAll(ns=>ns.map(n=>n.getAttribute('src')).filter(s=>/^assets\/(cards|companions|companion-equipment|pets)\//.test(s)));
    check(sources.length>0&&sources.every(s=>s.endsWith(revision)),mode+' '+screen+' direct image constructors use revision');
   }
   await c.close();console.log(mode+' passed');
  }
  check(errors.length===0,'no JavaScript or HTTP errors');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors,old,cached,fresh},null,2));console.log('PASS image cache '+checks.length);
 }finally{await browser.close();}
})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));console.error(e);process.exitCode=1;});
