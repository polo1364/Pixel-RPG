'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/ui-art-coverage');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(ok,label)=>{assert.ok(ok,label);results.push(label);};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function loaded(p,selector){await p.waitForFunction(s=>{const imgs=[...document.querySelectorAll(s)];return imgs.length&&imgs.every(i=>i.complete&&i.naturalWidth>0);},selector);await p.locator(selector).evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','素材驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.install();
  await p.click('#pw-menu');await loaded(p,'.pu-menu-art img');check(await p.locator('.pu-menu-art').count()>=7,mode+' menu uses mapped artwork');await p.screenshot({path:path.join(out,mode+'-menu.png')});await p.keyboard.press('Escape');
  for(const [screen,selector]of [['achievements','.ph-achievement .pu-atlas img'],['titles','.ph-medallion .pu-atlas img'],['daily','.pq-notice .pu-atlas img']]){
   await p.evaluate(s=>PixelServiceAccess.withContinuation(s,()=>PixelJourney.open(s)),screen);await loaded(p,selector);await loaded(p,'.pu-hero img');
   check(await p.locator('#pj-panel').evaluate(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+1;}),mode+' '+screen+' fits viewport');
   check(await p.locator(selector).first().evaluate(i=>Math.abs(i.getBoundingClientRect().width/i.parentElement.clientWidth-4)<0.05),mode+' '+screen+' atlas crops one cell');
   if(mode==='landscape')await p.locator(selector).first().evaluate(i=>i.parentElement.scrollIntoView({block:'start'}));
   await p.screenshot({path:path.join(out,mode+'-'+screen+'.png')});await p.keyboard.press('Escape');
  }
  await p.evaluate(()=>PixelServiceAccess.withContinuation('cards',()=>PixelJourney.open('cards')));await p.getByRole('button',{name:'碎片匣',exact:true}).click();await loaded(p,'.pu-shard img');check(await p.locator('.pu-shard img').count()===10,mode+' ten shard grades retain images and labels');await p.keyboard.press('Escape');
  await p.evaluate(()=>PixelServiceAccess.withContinuation('pets',()=>PixelJourney.open('pets')));await p.getByRole('button',{name:'孵化巢',exact:true}).click();await loaded(p,'.pu-egg img');check(await p.locator('.pu-egg img').evaluateAll(ns=>ns.length===3&&new Set(ns.map(n=>n.getAttribute('src'))).size===1),mode+' three families use shared egg art');await p.screenshot({path:path.join(out,mode+'-eggs.png')});await p.keyboard.press('Escape');
  await p.click('#pw-bag');await p.locator('.pj-item').filter({hasText:'出生禮包'}).click();await p.getByRole('button',{name:'使用物品',exact:true}).click();await loaded(p,'.pj-rewards img');check(await p.locator('.pj-rewards img').count()>=4,mode+' actual starter receipt shows gear companions cards and scroll');await p.screenshot({path:path.join(out,mode+'-receipt.png')});await p.getByRole('button',{name:'整理行囊',exact:true}).click();await require('./pixel-service-test-helpers.cjs').visitService(p,'skills');await loaded(p,'.pu-scroll img');check(await p.locator('.pu-scroll img').count()>0,mode+' skill reset uses scroll art');await p.keyboard.press('Escape');
  if(mode==='desktop'){
   const paths=await p.evaluate(()=>{
    const box=document.createElement('div');box.id='art-path-probe';document.body.append(box);
    for(const key of ['gold','shards','cardShard','companionShard','enhanceStone','reforgeStone','eternalSource','dragonShard','mechaShard','voidShard','petShard','rareMetal','monsterCore'])box.append(PixelUIArt.icon(PixelUIArt.resourcePath(key),key));
    for(const card of [...Object.values(CARDS),...CultivationCardSystem.getAllCardTemplates()])box.append(PixelUIArt.icon(PixelUIArt.cardPath(card),card.name));
    for(const item of REINCARNATION_SET.items)box.append(PixelUIArt.icon(PixelUIArt.itemPath(item),item.name));
    return [...new Set([...box.querySelectorAll('img')].map(i=>i.getAttribute('src')))];
   });
   for(const file of [...paths,'index.html','assets/progression/title-atlas.webp','assets/progression/daily-quest-atlas.webp','assets/progression/titles-hero.webp','assets/progression/daily-quests-hero.webp',...fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').matchAll(/(?:src|href)="((?:js|css)\/pixel-[^"]+)"/g)].map(v=>typeof v==='string'?v:v[1])){
    const response=await p.request.get('http://127.0.0.1:8322/'+file);assert.equal(response.status(),200,file);const disk=file.split('?')[0];assert.equal(hash(await response.body()),hash(fs.readFileSync(path.resolve(__dirname,'..',disk))),disk);http.push(disk);
   }
   check(await p.evaluate(()=>Object.values(CARDS).every(c=>PixelUIArt.cardPath(c).startsWith('assets/cards/'))),'all legacy card catalog entries resolve existing local artwork');
   check(await p.evaluate(()=>PixelUIArt.cardPath({id:'../../bad',image:'https://bad.invalid/a.png'})===''&&PixelUIArt.resourcePath('__proto__')===''&&PixelUIArt.atlas('../../bad',0).querySelector('img')===null),'untrusted paths and unsupported atlas rejected');
   await p.evaluate(()=>document.getElementById('art-path-probe').remove());
   await p.route('**/assets/progression/title-atlas.webp',route=>route.abort());
   await p.evaluate(()=>{const b=PixelUIArt.atlas('title',0,'銜');b.id='broken-art';document.getElementById('pixel-world').append(b);});
   await p.waitForFunction(()=>document.querySelector('#broken-art img')===null);check(await p.locator('#broken-art>span').isVisible(),'failed atlas preserves text fallback');
   await p.route('**/assets/progression/titles-hero.webp',route=>route.abort());
   await p.evaluate(()=>{const b=PixelUIArt.hero('titles');b.id='broken-hero';document.getElementById('pixel-world').append(b);});
   await p.waitForFunction(()=>document.getElementById('broken-hero').hidden);check(await p.locator('#broken-hero').isHidden(),'failed decorative hero leaves no empty block');
  }
  await c.close();console.log(mode+' image coverage passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,httpChecks:http.length,http},null,2));console.log('PASS artwork coverage '+results.length+' HTTP '+http.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
