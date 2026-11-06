'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{visitService}=require('./pixel-service-test-helpers.cjs');
const out=path.resolve(__dirname,'../tmp/consumable-art-qa');fs.mkdirSync(out,{recursive:true});
const report={checks:[],errors:[],items:[]};const check=(ok,label)=>{assert.ok(ok,label);report.checks.push(label);};
async function decoded(p,selector){await p.locator(selector).first().waitFor();await p.locator(selector).evaluateAll(images=>Promise.all(images.map(i=>i.decode())));}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['phone',390,844]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode==='phone',hasTouch:mode==='phone'}),p=await context.newPage();
  p.on('pageerror',e=>report.errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);await visitService(p,'shop');await p.clock.runFor(100);
  for(const [tab,label,count]of [['recovery','回復',11],['battle','戰鬥',6],['other','其他',11]]){
   await p.locator('.pj-filters').getByRole('button',{name:label,exact:true}).click();await decoded(p,'.pj-shop-shelves img');
   const items=await p.locator('.pj-shop-shelves .pj-item').evaluateAll(rows=>rows.map(n=>{const i=n.querySelector('img'),r=n.getBoundingClientRect();return {name:n.querySelector('strong').textContent,src:i.getAttribute('src'),width:Math.max(i.naturalWidth,i.naturalHeight),render:getComputedStyle(i).imageRendering,fits:r.left>=0&&r.right<=innerWidth+1};}));
   report.items.push({mode,tab,items});check(items.length===count,mode+' '+tab+' item count');check(new Set(items.map(i=>i.src)).size===count,mode+' '+tab+' distinct art');
   check(items.every(i=>i.width>=512&&i.render==='auto'&&i.fits),mode+' '+tab+' decoded resolution, smoothing and layout');
   await p.locator('.pj-shop-shelves').screenshot({path:path.join(out,mode+'-'+tab+'.png')});
   for(let i=0;i<count;i++){
    await (await require('./pixel-pager-helpers.cjs').reveal(p,'.pj-shop-shelves .pj-item >> nth='+i)).click();await decoded(p,'.pj-detail-art img');
    check(await p.locator('.pj-detail-art img').getAttribute('src')===items[i].src,mode+' '+items[i].name+' detail matches shelf');
    {const back=p.locator('.pvp-return:visible,.pj-back:visible').first();if(await back.count())await back.click();}
   }
  }
  await p.evaluate(()=>{PixelJourney.close();gameState.inventory=['recovery','battle','other'].flatMap(t=>PixelJourneyData.shop(t)).map((i,n)=>({...i,id:'art-qa-'+n,type:'consumable',subtype:i.type,quantity:1}));PixelJourney.open('bag');});
  await decoded(p,'.pj-list .pj-art img');const bag=await p.locator('.pj-list .pj-art img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));
  check(bag.length===28&&new Set(bag).size===28,mode+' inventory keeps all 28 matching icons');
  await (await require('./pixel-pager-helpers.cjs').reveal(p,'[data-item-id="art-qa-12"]')).click();await decoded(p,'.pj-detail-art img');
  check((await p.locator('.pj-detail-art img').getAttribute('src')).includes('/power-potion.png'),mode+' saved power potion detail is not enhancement stone');
  await p.screenshot({path:path.join(out,mode+'-bag-detail.png')});await context.close();
 }
 check(report.errors.length===0,'no browser script errors');report.status='PASS';console.log('PASS consumable art browser '+report.checks.length+' checks');
}finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
