'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/skill-vfx-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],badResponses=[];const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
(async()=>{const b=await chromium.launch();try{
    for(const [name,viewport,touch]of [['desktop',{width:1440,height:1000},false],['mobile',{width:390,height:844},true],['mobile-landscape',{width:844,height:390},true]]){
        const context=await b.newContext({viewport,hasTouch:touch,isMobile:touch}),p=await context.newPage();p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('response',r=>{if(r.status()>=400)badResponses.push({mode:name,url:r.url(),status:r.status()});});
        await p.goto('http://127.0.0.1:8322/tools/skill-vfx-preview.html');await p.waitForFunction(()=>window.SkillVfxPreview?.loaded);
        check(await p.evaluate(()=>Object.keys(localStorage).length===0),'preview does not write storage '+name);
        check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+name);
        check(await p.locator('#filmstrip canvas').count()===4,'four representative frames '+name);
        await p.locator('#play').click();await p.locator('#frame').fill('9');const before=await p.evaluate(()=>SkillVfxPreview.frame);await p.waitForTimeout(120);check(await p.evaluate(()=>SkillVfxPreview.frame)===before,'frame scrubbing pauses '+name);
        await p.locator('#speed').selectOption('.25'.replace(/^\./,'0.'));await p.locator('#restart').click();check(await p.locator('#play').textContent()==='暫停','slow playback can restart '+name);
        await p.locator('#play').click();await p.locator('#enemy-count').selectOption('3');await p.locator('#target-index').selectOption('2');check(await p.locator('#target-index option').count()===3,'three individually addressable monster positions '+name);
        for(const bg of ['dark','light','checker','battle']){await p.locator('#background').selectOption(bg);check(await p.locator('#background').inputValue()===bg,'background '+bg+' '+name);}
        await p.locator('#search').fill('焚天朱雀');await p.locator('#category').selectOption('monster');check(await p.locator('.effect-card').count()===5,'all five Phoenix spells searchable '+name);
        await p.locator('.effect-card').filter({hasText:'浴火回生'}).click();await p.waitForFunction(()=>SkillVfxPreview.loaded&&SkillVfxPreview.selected.name==='浴火回生');check(await p.evaluate(()=>SkillVfxPreview.selected.target)==='enemy','monster self-heal anchors to monster '+name);
        await p.locator('#search').fill('');await p.locator('#category').selectOption('');await p.locator('#owner-filter').selectOption('劍仙真君');check(await p.locator('#result-count').textContent()==='符合 51 款動畫','one class includes 48 shared, 2 identity skills and normal '+name);
        await p.locator('#search').fill('烈焰劍氣');await p.locator('.effect-card').click();await p.waitForFunction(()=>SkillVfxPreview.loaded&&SkillVfxPreview.selected.id==='lie-yan-jian-qi');await p.locator('#frame').fill('9');
        await p.screenshot({path:path.join(out,name+'.png'),fullPage:true});check(await p.locator('button').evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=44)),'44px button targets '+name);
        await p.locator('#owner-filter').selectOption('');await p.locator('#search').fill('NO_SUCH_SPELL');check(await p.locator('.effect-card').count()===0,'empty search '+name);
        check(await p.locator('#next').isDisabled(),'empty search cannot page forward '+name);await context.close();
    }
    const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();await p.goto('http://127.0.0.1:8322/tools/skill-vfx-preview.html');await p.waitForFunction(()=>window.SkillVfxPreview?.loaded);check(await p.locator('#play').textContent()==='播放','reduced motion starts paused');
    // A missing atlas must show an error and clear the preceding preview.
    const key=await p.evaluate(()=>SkillVfxPreview.catalog.effects.find(e=>e.category==='monster').key),url=await p.evaluate(k=>SkillVfxPreview.catalog.effects.find(e=>e.key===k).atlas,key);await p.route('**/'+url,r=>r.abort());await p.evaluate(k=>SkillVfxPreview.select(k),key);check(await p.locator('#status').getAttribute('class').then(v=>v.includes('error')),'missing atlas reports failure');check(await p.locator('#filmstrip canvas').count()===0,'failed atlas clears old representative frames');await c.close();
    check(errors.length===0,'no browser script errors');check(badResponses.length===0,'no missing preview assets');
    fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks:checks.length,results:checks,errors,badResponses},null,2)+'\n');console.log('PASS skill VFX browser '+checks.length+' checks');
}finally{await b.close();}})().catch(error=>{fs.writeFileSync(path.join(out,'browser-failure.json'),JSON.stringify({checks,errors,badResponses,error:String(error)},null,2));console.error(error);process.exitCode=1;});
