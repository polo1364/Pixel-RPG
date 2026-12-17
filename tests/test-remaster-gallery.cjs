const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const [width,height] of [[1440,900],[390,844],[844,390]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.goto('http://127.0.0.1:8322/previews/art-remaster-v2/');
   const buttons=p.locator('nav button');
   assert.equal(await buttons.count(),7);
   for(const button of await buttons.all()){
    await button.click();
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   assert.equal(await p.locator('#regions img').count(),26);
   assert.equal(await p.locator('#items img').count(),43);
   const pages=await p.locator('#groups option').count();
   let total=0;
   for(let index=0;index<pages;index++){
    await p.selectOption('#groups',{index});
    await p.locator('#bestiary img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
    await p.waitForFunction(()=>!document.querySelector('#bestiary canvas[hidden]'));
    total+=await p.locator('#bestiary canvas').count();
   }
   assert.equal(total,421);
   await p.selectOption('#groups',{index:0});
   await p.waitForFunction(()=>document.querySelector('#bestiary canvas:not([hidden])'));
   await p.click('#fightMotion');
   await p.check('#awaken');
   await p.waitForFunction(()=>!document.querySelector('#bestiary canvas[hidden]'));
   await p.click('#step');
   for(let index=0;index<4;index++){
    await p.selectOption('#face',{index});
    assert.equal(await p.locator('#walks canvas').evaluateAll(list=>list.filter(c=>c.getContext('2d').getImageData(0,0,64,64).data.some(v=>v>0)).length),9);
   }
   await p.evaluate(()=>document.querySelector('video').play());
   await p.waitForFunction(()=>document.querySelector('video').currentTime>.15);
   assert.deepEqual(errors,[]);
   console.log('gallery OK',width);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
