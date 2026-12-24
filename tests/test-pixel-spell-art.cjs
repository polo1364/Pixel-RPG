'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [1280,390]){
   const p=await browser.newPage({viewport:{width,height:830}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.goto('http://127.0.0.1:8322/previews/sword-vfx/spells.html');
   await p.waitForFunction(()=>typeof play==='function',null,{timeout:6500}).catch(async e=>{throw Error([e.message,errors,await p.locator('p').textContent()].join(' '))});
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   const result=await p.evaluate(async()=>{
    const a=PixelSpellArt,c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    c.canvas.width=180;c.canvas.height=166;
    const {effects}=await (await fetch('../../assets/battles/skill-preview/catalog.json')).json();
    const tested=new Set(),sounds=new Set(),counts={};
    const floors=new Set();
    for(const {record,skills} of groups.get('五行副本').values()){
      if(skills.filter(s=>s.category==='monster').length!==3)throw Error(record.name);
      for(const b of record.bindings)floors.add([b.elementId,b.constellationId,b.floor].join('/'));
    }
    if(floors.size!==75)throw Error('floor count '+floors.size);
    for(const [group,entries] of groups){
      counts[group]=[entries.size,0];
      for(const {skills} of entries.values())for(const effect of skills){
        if(effect.category==='monster')counts[group][1]++;
        if(tested.has(effect.key))continue;
        tested.add(effect.key);
        for(const persistent of effect.lifecycle?[true,false]:[false]){
          const spell=a.profile(effect,null,persistent&&effect.template==='charge');
          sounds.add(spell.sound);
          if(effect.regionId==='fiveElement'&&effect.owner.startsWith('土行')&&spell.family!=='earth')throw Error(effect.key);
          const p={spell,effect,persistent,target:effect.target};
          c.clearRect(0,0,180,166);
          a.draw(c,p,.34,{x:90,y:132},{x:5,y:120},78,false,false);
          if(!c.getTransform().isIdentity||c.globalAlpha!==1||!c.getImageData(0,0,180,166).data.some(x=>x))throw Error(effect.key);
          a.draw(c,p,.7,{x:85,y:111},null,54,true,true);
        }
      }
    }
    const missing=effects.filter(e=>!['pet','companion'].includes(e.category)&&!e.key.startsWith('normal/pet/')&&!tested.has(e.key));
    await Promise.all([...sounds].map(async key=>{
      const r=await fetch('../../assets/audio/cultivation/'+key+'.mp3');
      if(!r.ok)throw Error(key);
    }));
    return {counts,missing:missing.map(e=>e.key),tested:tested.size,sounds:sounds.size};
   });
   console.log(width,result);
   assert.deepEqual(result.missing,[]);
   assert.deepEqual(result.counts['五行副本'],[20,60]);assert.deepEqual(result.counts['一般副本'],[25,75]);
   assert.equal(result.counts['時辰秘境'][0],5);assert.equal(result.counts['無盡塔'][0],15);
   for(const i of [0,1,2,3,4,5,6]){
    await p.selectOption('#zone',String(i));await p.waitForFunction(()=>!!play);
    await p.click('#cast');await p.waitForFunction(()=>audio.currentTime>0,null,{timeout:3000});
    await p.click('#next');await p.waitForFunction(()=>!!play);
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
