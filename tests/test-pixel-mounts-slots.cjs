'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/mounts-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(value,label){assert.ok(value,label);results.push(label);}
(async()=>{const browser=await chromium.launch();try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:8322');if(await p.locator('#pixel-opening[open]').count())await p.click('#po-film-skip');
 await p.click('#new-game-btn');await p.fill('#character-name','坐騎九欄');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 const bundle=await p.evaluate(()=>{const b=PixelSlotsUI.slots(),base=getSaveSnapshot();b.slots={};PixelSaveSlots.ids.forEach((id,i)=>{const s=JSON.parse(JSON.stringify(base));s.player.class=PixelSaveSlots.names[i];s.player.name='坐騎角色'+i;s.player.skills=[];const grantedAt=Date.now()-(i%2===0?1000:PixelMounts.trialDuration+1000);s.pixelMounts={version:4,quests:{sword:{version:2,accepted:true,step:i%8,progress:0,choices:{method:i%2},credit:0}},owned:['horse','beast','sword'],selectedId:['horse','beast','sword'][i%3],riding:i%2===0,starterTrial:{claimed:true,mountId:PixelMounts.trialCatalog[i%3].id,grantedAt,expiresAt:grantedAt+PixelMounts.trialDuration}};s.mountIsolationMarker='slot-'+i;b.slots[id]=s;});return b;});
 await p.evaluate(()=>PixelSlotsUI.open());let loaded=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles({name:'nine-mounts.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});await loaded;await p.waitForFunction(()=>window.PixelWorld?.active);
 const ids=Object.keys(bundle.slots);
 for(let i=0;i<ids.length;i++){
  if(i){await p.evaluate(()=>PixelSlotsUI.open());loaded=p.waitForEvent('load');await (await require('./pixel-pager-helpers.cjs').reveal(p,'#ps-slots [data-slot="'+ids[i]+'"]')).click();await loaded;await p.waitForFunction(()=>window.PixelWorld?.active);}
  check(await p.evaluate(({index,expected})=>JSON.stringify(gameState.pixelMounts)===JSON.stringify(expected)&&gameState.mountIsolationMarker==='slot-'+index,{index:i,expected:bundle.slots[ids[i]].pixelMounts}),'real switch restores '+ids[i]);
  check(await p.evaluate(()=>PixelMounts.perform('toggle').ok),'save active mount toggle '+ids[i]);
  check(await p.evaluate(()=>!PixelMounts.grantStarterTrial(gameState,'starter_horse').ok),'slot trial cannot regrant '+ids[i]);
  const expected=!bundle.slots[ids[i]].pixelMounts.riding;
  check(await p.evaluate(value=>gameState.pixelMounts.riding===value,expected),'riding intent toggled '+ids[i]);
  check(await p.evaluate(({index,ids})=>{const slots=PixelSlotsUI.slots().slots;return ids.every((id,j)=>slots[id].mountIsolationMarker==='slot-'+j&&slots[id].pixelMounts.riding===(j<=index?j%2!==0:j%2===0));},{index:i,ids}),'other slots unaffected '+ids[i]);
 }
 check(await p.evaluate(expected=>PixelSaveSlots.ids.every(id=>JSON.stringify(PixelSlotsUI.slots().slots[id].pixelMounts.starterTrial)===JSON.stringify(expected[id].pixelMounts.starterTrial)),bundle.slots),'all nine original deadlines retained');
 await p.evaluate(()=>PixelSlotsUI.open());const download=p.waitForEvent('download');await p.getByRole('button',{name:'備份與恢復',exact:true}).click();await p.getByRole('button',{name:'匯出九角色',exact:true}).click();await(await download).saveAs(path.join(out,'nine-slots-export.json'));
 const exported=JSON.parse(fs.readFileSync(path.join(out,'nine-slots-export.json'),'utf8'));check(ids.every((id,i)=>exported.slots[id].pixelMounts.selectedId===['horse','beast','sword'][i%3]&&exported.slots[id].pixelMounts.riding===(i%2!==0)),'actual export preserves all nine mount states');
 check(ids.every(id=>JSON.stringify(exported.slots[id].pixelMounts.starterTrial)===JSON.stringify(bundle.slots[id].pixelMounts.starterTrial)),'actual export preserves all nine trial deadlines');
 loaded=p.waitForEvent('load');await p.locator('#ps-import').setInputFiles(path.join(out,'nine-slots-export.json'));await loaded;await p.waitForFunction(()=>window.PixelWorld?.active);
 check(await p.evaluate(()=>gameState.player.class===PixelSaveSlots.names[8]&&gameState.pixelMounts.selectedId==='sword'&&!gameState.pixelMounts.riding&&gameState.pixelMounts.owned.length===3),'actual reimport restores active class without auto-mounting or duplicate rewards');
 check(await p.evaluate(()=>!PixelMounts.perform('claim','sword').ok),'reimported mount cannot be reclaimed');
 check(await p.evaluate(expected=>PixelSaveSlots.ids.every(id=>JSON.stringify(PixelSlotsUI.slots().slots[id].pixelMounts.starterTrial)===JSON.stringify(expected[id].pixelMounts.starterTrial)),bundle.slots),'actual reimport preserves trial records without renewal');
 check(await p.evaluate(expected=>PixelSaveSlots.ids.every(id=>JSON.stringify(PixelSlotsUI.slots().slots[id].pixelMounts.quests)===JSON.stringify(expected[id].pixelMounts.quests)),bundle.slots),'all nine quest counters survive switch save export and reimport');
 check(!errors.length,'no slot browser errors');fs.writeFileSync(path.join(out,'slots-results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS mounts slots '+results.length);await context.close();
 }finally{await browser.close();}
})().catch(error=>{fs.writeFileSync(path.join(out,'slots-failure.json'),JSON.stringify({results,errors,error:String(error)},null,2));console.error(error);process.exitCode=1;});
