'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/rules-redesign');
fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];
function check(value,label){assert.ok(value,label);results.push(label);}
async function open(page,name){await page.click('#pw-menu');await page.getByRole('button',{name:new RegExp(name)}).click();}
async function fits(page){return page.locator('#pj-panel').evaluate(panel=>{const rect=panel.getBoundingClientRect(),content=panel.querySelector('.pj-content');return rect.left>=0&&rect.top>=0&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1&&content.scrollWidth<=content.clientWidth+1;});}
(async()=>{const browser=await chromium.launch();try{
    for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390],['narrow',320,640]]){
        const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),page=await context.newPage();
        page.on('pageerror',e=>errors.push(e.message));await fresh(page);await open(page,'自動整備設定');
        check(await page.locator('[data-setting=enabled]').evaluate(n=>n===document.activeElement),mode+' personal rules have initial keyboard focus');
        check(await fits(page),mode+' equipment settings fit viewport');
        const before=await page.evaluate(()=>JSON.stringify({inventory:gameState.inventory,equipment:gameState.player.equipment,materials:gameState.materials}));
        const toggle=page.locator('[data-setting=enabled]');
        if(mode==='desktop')await page.keyboard.press('Enter');else await toggle.tap();
        check(await page.getByRole('button',{name:'確認套用',exact:true}).evaluate(n=>n===document.activeElement),mode+' confirmation receives focus');
        check(await fits(page),mode+' confirmation fits viewport');
        await page.screenshot({path:path.join(out,mode+'-confirmation.png')});
        await page.getByRole('button',{name:'確認套用',exact:true}).click();
        check(await page.locator('.pa-receipt').innerText().then(s=>s.includes('自動規則已保存')&&s.includes('沒有更換或分解')),mode+' settings receipt explains unchanged inventory');
        check(await page.evaluate(()=>gameState.autoEquipment.enabled),mode+' toggle saved');
        check(await page.evaluate(()=>JSON.stringify({inventory:gameState.inventory,equipment:gameState.player.equipment,materials:gameState.materials}))===before,mode+' presentation preserves settings-only behavior');
        await page.getByRole('button',{name:'返回整備設定',exact:true}).click();
        await page.locator('.pa-grade input[value=rare]').check();
        await page.getByRole('button',{name:'套用品階',exact:true}).click();
        await page.getByRole('button',{name:'取消',exact:true}).click();
        check(await page.locator('.pa-grade input[value=rare]').isChecked()&&await page.evaluate(()=>!gameState.autoEquipment.salvageQuality.includes('rare')),mode+' cancel retains editable draft without saving');
        await page.locator('.pa-filters').scrollIntoViewIfNeeded();
        check(await fits(page),mode+' grade choices fit viewport');
        await page.screenshot({path:path.join(out,mode+'-grade-controls.png')});
        await page.keyboard.press('Escape');await open(page,'自動整備設定');
        check(!(await page.locator('.pa-grade input[value=rare]').isChecked()),mode+' leaving discards grade draft');
        await page.keyboard.press('Escape');await open(page,'補給設定');
        if(mode==='desktop')await page.locator('[data-threshold="70"]').click();else await page.locator('[data-threshold="70"]').tap();
        check(await page.locator('.psu-threshold-value strong').innerText()==='70%',mode+' threshold readout follows selection');
        await page.getByRole('button',{name:'保存補給設定',exact:true}).click();
        check(await page.evaluate(()=>gameState.autoPotionConfig.threshold===70),mode+' visible threshold saves');
        check(await fits(page),mode+' supplies fit viewport');
        await page.locator('.psu-links').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(out,mode+'-supplies-stock.png')});
        await context.close();
    }
    check(errors.length===0,'no page errors');
    fs.writeFileSync(path.join(out,'ui-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));
    console.log('PASS rule settings UI '+results.length);
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
