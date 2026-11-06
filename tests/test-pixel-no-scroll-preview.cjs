'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/no-scroll-preview');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
function check(value,label){assert.ok(value,label);results.push(label);}
async function settled(page){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
async function fit(page,label){
 await settled(page);
 const bad=await page.evaluate(()=>{
  const selectors=['html','body','#app','.workspace','#list-pane','#grid','#detail-pane','.detail-reading','.reading-body','.detail-line','button'];
  return [...document.querySelectorAll(selectors.join(','))].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height).flatMap(n=>{
   const r=n.getBoundingClientRect(),issues=[];
   if(n.scrollHeight>n.clientHeight+2||n.scrollWidth>n.clientWidth+2)issues.push('content overflows');
   if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)issues.push('outside viewport');
   return issues.length?[{node:n.id||n.className||n.tagName,text:n.textContent.slice(0,60),issues,client:[n.clientWidth,n.clientHeight],scroll:[n.scrollWidth,n.scrollHeight]}]:[];
  });
 });
 check(!bad.length,label+' '+JSON.stringify(bad));
}
async function main(){
 const browser=await chromium.launch();
 try{
  for(const [mode,width,height] of [['desktop',1440,900],['laptop',1280,720],['phone',390,844],['small',320,568],['landscape',844,390]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8322/previews/no-scroll-ui/');
   for(const screen of ['bag','shop','equipment','history','quests']){
    await page.locator(`[data-screen="${screen}"]`).click();await fit(page,mode+' '+screen+' list');
    const count=await page.locator('#filters button').count();
    for(let filter=0;filter<count;filter++){
     await page.locator('#filters button').nth(filter).click();
     let turns=0;
     do{
      await fit(page,`${mode} ${screen} filter ${filter} page ${turns}`);
      if(await page.locator('#grid .item').count()){
       await page.locator('#grid .item').last().click();await fit(page,`${mode} ${screen} detail`);
       for(const name of screen==='equipment'||screen==='bag'&&filter===1 ? ['效果','比較','概要'] : []){
        await page.locator('.detail-tabs').getByRole('button',{name,exact:true}).click();
        for(let i=0;i<40;i++){
         await fit(page,`${mode} ${screen} ${name} segment ${i}`);
         const next=page.getByRole('button',{name:'後段 →',exact:true});if(await next.isDisabled())break;
         await next.click();assert.ok(i<39,'detail pagination terminates');
        }
       }
       if(width<=700)await page.getByRole('button',{name:'← 返回清單',exact:true}).click();
      }
      if(await page.locator('#next').isDisabled())break;
      await page.locator('#next').click();assert.ok(++turns<30,'list pagination terminates');
     }while(true);
    }
    await page.locator('#filters button').first().click();
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
    check(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0)),mode+' '+screen+' all art loaded');
    await fit(page,mode+' '+screen+' final');
    if(['desktop','phone','landscape'].includes(mode)){
     await page.screenshot({path:path.join(out,mode+'-'+screen+'.png')});
     if(['equipment','shop'].includes(screen)){
      await page.locator('#grid .item').first().click();
      if(screen==='equipment')await page.locator('.detail-tabs').getByRole('button',{name:'效果',exact:true}).click();
      await settled(page);await page.screenshot({path:path.join(out,mode+'-'+screen+'-detail.png')});
      await page.keyboard.press('Escape');
     }
    }
   }
   await page.locator('[data-screen=shop]').click();await page.locator('#filters button').first().click();
   await page.locator('#grid .item').first().click();
   await page.getByRole('button',{name:'增加數量',exact:true}).click();
   await page.getByRole('button',{name:/購買 ·/}).click();await fit(page,mode+' purchase confirm');
   await page.getByRole('button',{name:'取消',exact:true}).click();
   check((await page.locator('#summary').innerText()).includes('12,680'),mode+' cancel purchase');
   await page.getByRole('button',{name:/購買 ·/}).click();await page.getByRole('button',{name:'確認購買',exact:true}).click();
   check((await page.locator('#summary').innerText()).includes('12,530'),mode+' sample purchase total');
   await page.keyboard.press('Escape');
   await page.locator('[data-screen=bag]').click();await page.locator('#filters button').first().click();await page.locator('#next').click();
   const before=await page.locator('#page-count').innerText();await page.locator('#grid .item').first().click();await page.keyboard.press('Escape');
   check(await page.locator('#page-count').innerText()===before,mode+' return preserves page');
   await page.locator('#search').fill('不存在的物品');await fit(page,mode+' empty search');check(await page.locator('#grid .empty').isVisible(),mode+' empty state');
   await page.locator('#clear-search').click();await fit(page,mode+' clear search');
   await page.locator('[data-screen=history]').click();await page.locator('#filters').getByRole('button',{name:'待領物品',exact:true}).click();
   const held=await page.locator('#page-count').innerText();await page.locator('#grid .item').first().click();
   await page.getByRole('button',{name:'領取物品',exact:true}).click();check(await page.locator('#page-count').innerText()!==held,mode+' claim removes sample held item');await fit(page,mode+' after claim');
   await page.locator('[data-screen=quests]').click();await page.locator('#filters').getByRole('button',{name:'可回報',exact:true}).click();
   await page.locator('#grid .item').first().click();await page.getByRole('button',{name:'回報委託',exact:true}).click();
   await page.locator('#filters').getByRole('button',{name:'已完成',exact:true}).click();check((await page.locator('#page-count').innerText()).includes('共 3 項'),mode+' sample quest moves to completed');
   await page.locator('#reset').click();check((await page.locator('#notice').innerText()).includes('已重設'),mode+' reset reachable');
   check(await page.evaluate(()=>!localStorage.length&&!sessionStorage.length),mode+' no save writes');
   console.log('PASS '+mode);await context.close();
  }
  check(errors.length===0,'no browser errors '+errors.join(';'));
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
  console.log('PASS preview '+results.length+' checks');
 }finally{await browser.close();}
}
main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),checks:results.length,errors},null,2));console.error(e);process.exitCode=1;});
