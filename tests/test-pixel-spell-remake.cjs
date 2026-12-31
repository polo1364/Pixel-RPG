'use strict';
const {chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const {field}=require('./pixel-encounter-helpers.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const out='tmp/skill-remake/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(8000);
 await fresh(p);await field(p);
 const distinct=await p.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const c=canvas.getContext('2d');
    const ids=['po-jun-jian-jue','qing-mu-chan-shen','han-shuang-feng-mai','lie-yan-jian-qi','hou-tu-zhen-ji'];
    const empty=canvas.toDataURL();
    return new Set(ids.map(id=>{
        c.clearRect(0,0,256,256);
        PixelBattleMotion.burst(c,id,160,128,176,100);
        return canvas.toDataURL();
    }).filter(frame=>frame!==empty)).size;
 });
 assert.equal(distinct,5,'five distinct elemental impacts');
 const result=await p.evaluate(async()=>{
    const paths=SharedSkillSystem.catalog.map(x=>PixelBirthSkillArt.get(x.id));
    await Promise.all(paths.map(async src=>{
        const img=new Image();img.src=src;await img.decode();
        if(img.naturalWidth!==160||img.naturalHeight!==160)throw Error(src);
    }));
    const generate=generateEnemy;
    generateEnemy=r=>Object.assign(generate(r),{hp:50000,maxHp:50000,atk:1,speed:35,def:0,dodge:0});
    gameState.player.skills=['lie-yan-jian-qi','han-shuang-feng-mai','hui-chun-shu'];
    PixelBattle.encounter();
    const state=gameState.player.sharedActiveCombat;
    state.selected=gameState.player.skills.slice();
    state.cooldowns['han-shuang-feng-mai']=3;
    return new Set(paths).size;
 });
 assert.equal(result,48);
 for(let i=0;i<150&&!await p.isEnabled('[data-command=skill]');i++)await p.clock.runFor(120);
 await p.click('[data-command=skill]');
 assert.equal(await p.locator('.atb-choice').count(),3);
 assert.match(await p.innerText('[data-skill=lie-yan-jian-qi]'),/攻擊傷害/);
 assert(await p.isDisabled('[data-skill=han-shuang-feng-mai]'));
 assert(await p.isDisabled('[data-skill=hui-chun-shu]'));
 for(const [width,height,label] of [[390,844,'mobile'],[844,390,'wide'],[1280,800,'desktop']]){
    await p.setViewportSize({width,height});await p.clock.runFor(60);
    assert(await p.locator('.atb-menu').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().bottom<=innerHeight+1));
    assert(await p.locator('.atb-choice img').evaluateAll(images=>images.every(img=>img.clientWidth>=42&&img.clientWidth<=60)));
    await p.screenshot({path:out+label+'.png'});
 }
 await p.click('[data-skill=lie-yan-jian-qi]');
 // 命中時間跟著技能動畫走（約 1.2 秒），等到結算為止。
 for(let ms=0;ms<3000&&!await p.evaluate(()=>PixelATB.current?.move?.resolved);ms+=20)await p.clock.runFor(20);
 assert(await p.evaluate(()=>PixelATB.current.move.command.skill.id==='lie-yan-jian-qi'&&PixelATB.current.move.resolved));
 await p.screenshot({path:out+'fire.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS 48 icons, skill cards, cooldowns, cast and impact');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
