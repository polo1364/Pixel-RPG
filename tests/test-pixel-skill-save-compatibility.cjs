'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const checks=[],errors=[];
function check(value,label){assert.ok(value,label);checks.push(label);}
(async()=>{const browser=await chromium.launch();try{
    // Isolated test profile: no reads or writes to the user's live browser saves.
    const context=await browser.newContext(),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
    await p.goto('http://127.0.0.1:8322');await p.waitForSelector('#po-film-skip',{state:'visible'});await p.click('#po-film-skip');await p.click('#new-game-btn');await p.fill('#character-name','技能相容驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
    check(await p.evaluate(()=>gameState.player.skills.length===3&&gameState.player.skill===gameState.player.skills[0]),'new character uses three current skills and scalar mirror');
    for(const fixture of ['current','scalar-current-id','scalar-removed-name']){
        const result=await p.evaluate(fixture=>{
            const snapshot=getSaveSnapshot();snapshot.player.gold=123456;snapshot.player.name='技能相容驗收';snapshot.lastSaveTime=Date.now();
            if(fixture!=='current'){delete snapshot.player.skills;snapshot.player.skill=fixture==='scalar-current-id'?'hui-chun-shu':'致命一擊';}
            const expected=fixture==='current'?snapshot.player.skills.slice():null;
            storage.setItem(SAVE_KEY,JSON.stringify(snapshot));loadGame();
            const after=gameState.player.skills.slice();const loaded=after.length===3&&new Set(after).size===3&&after.every(id=>SharedSkillSystem.catalog.some(s=>s.id===id));
            const progress=gameState.player.gold===123456&&gameState.player.name==='技能相容驗收';
            const kept=expected?JSON.stringify(after)===JSON.stringify(expected):fixture==='scalar-current-id'?after[0]==='hui-chun-shu':true;
            persistGameSnapshot();const saved=JSON.parse(storage.getItem(SAVE_KEY));
            return {loaded,progress,kept,saved:JSON.stringify(saved.player.skills)===JSON.stringify(after)&&saved.player.skill===after[0]};
        },fixture);
        for(const [key,value]of Object.entries(result))check(value,fixture+' '+key);
    }
    const reset=await p.evaluate(()=>{
        const before=gameState.player.skills.slice();gameState.inventory.push({id:'qa-scroll',name:'造化悟道籙',type:'consumable',subtype:'skill_reset_blessed',quantity:1});
        openSkillResetConfirm(0);selectSkillResetScroll('skill_reset_blessed');const rng=Math.random;let success;
        try{Math.random=()=>0;success=confirmSkillReset();}finally{Math.random=rng;}
        const saved=JSON.parse(storage.getItem(SAVE_KEY));return {success,unique:new Set(gameState.player.skills).size===3,others:gameState.player.skills[1]===before[1]&&gameState.player.skills[2]===before[2],mirror:saved.player.skill===gameState.player.skills[0],progress:gameState.player.gold===123456,consumed:!gameState.inventory.some(i=>i.id==='qa-scroll')};
    });
    for(const [key,value]of Object.entries(reset))check(value,'reset '+key);
    check(errors.length===0,'no runtime errors');const out=path.resolve(__dirname,'../tmp/skill-vfx-qa');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'save-compatibility.json'),JSON.stringify({checks:checks.length,results:checks,errors},null,2)+'\n');await context.close();console.log('PASS skill save compatibility '+checks.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
