'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/interface-colors-qa');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[],coverage=[];const check=(value,label)=>{assert.ok(value,label);checks.push(label);};
const screens=['autoGearSettings','mounts','quests','offline','character','bag','shop','stats','skills','cards','companions','pets','codex','daily','achievements','titles','workshop','autoGear','shards','curios','sets','alchemy','forging','cultivation','roots','destiny','techniques','enlightenment','artifacts','heart','talents','builds','dungeons','timeDungeons','elements','tower','iteration','story','supplies','journal','sidequests','treasure','longform'];
async function inspect(p,mode,screen){
 const rows=await p.evaluate(()=>{
  const luminance=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const parse=value=>(value.match(/[\d.]+/g)||[]).map(Number);
  return [...document.querySelectorAll('#pj-panel[open] .px-semantic,#pw-dialog[open] [data-menu-group] :is(h3,strong),#ps-slots[open] .px-semantic')].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height).map(n=>{
   let background=[236,231,223];const layers=[];
   for(let parent=n;parent;parent=parent.parentElement){const rgb=parse(getComputedStyle(parent).backgroundColor);if(rgb.length>=3){layers.push(rgb);if(rgb.length===3||rgb[3]===1)break;}}
   for(const rgb of layers.reverse()){const alpha=rgb[3]??1;background=rgb.slice(0,3).map((v,i)=>v*alpha+background[i]*(1-alpha));}
   const style=getComputedStyle(n),a=luminance(parse(style.color).slice(0,3)),b=luminance(background);
   return {text:n.textContent,class:n.className,color:style.color,background,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
  });
 });
 coverage.push({mode,screen,actualScreen:await p.evaluate(()=>document.getElementById('pj-panel')?.dataset.screen),semanticCount:await p.locator('#pj-panel .px-semantic').count(),rows});
 for(const row of rows)check(row.contrast>=4.5,`${mode} ${screen} ${row.text} ${row.color} contrast ${row.contrast.toFixed(2)}`);
 check(await p.locator('dialog[open]').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' '+screen+' no horizontal overflow');
 return rows;
}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
  await p.clock.install();await p.clock.pauseAt(await p.evaluate(()=>Date.now()));
  await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','文字辨識驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
  await p.evaluate(()=>{gameState.player.exp=45;gameState.player.expToNext=100;addLog('系統','獲得 靈石 30；攻擊 +5，防禦 +3；材料不足。');});
  await p.click('#pw-menu');await p.screenshot({path:path.join(out,mode+'-menu.png')});const menuRows=[];
  for(const category of await p.locator('[data-menu-category]').evaluateAll(ns=>ns.slice(1).map(n=>n.dataset.menuCategory))){await p.locator(`[data-menu-category="${category}"]`).click();menuRows.push(...await inspect(p,mode,'travel-menu '+category));}
  check(new Set(menuRows.map(row=>row.color)).size>=3,mode+' menu has distinct feature group colors');await p.keyboard.press('Escape');
  for(const screen of screens){
   await p.evaluate(screen=>PixelServiceAccess.withContinuation(screen,()=>{
    if(screen==='offline')PixelJourney.offlineRewards({offlineHours:1,goldReward:20,expReward:12,timeCoefficient:1,efficiencyCoefficient:1,bonusCoefficient:1});
    else PixelJourney.open(screen);
   }),screen);
   await p.clock.runFor(32);
   check(await p.locator('#pj-panel').getAttribute('data-screen')===(screen==='offline'?'reward':screen),mode+' opens '+screen);
   let rows=await inspect(p,mode,screen);
   // Short screens page long content; read later pages until the colored records appear.
   for(let i=0;i<6&&!rows.length;i++){const next=p.locator('#pj-panel .pvp-pager>button:last-child:visible:enabled').first();if(!await next.count())break;await next.click();rows=await inspect(p,mode,screen);}
   if(mode==='desktop'&&!rows.length)await p.screenshot({path:path.join(out,mode+'-'+screen+'-empty.png')});
   if(['character','stats','supplies','dungeons','cultivation','iteration','shards','enlightenment','journal'].includes(screen)){
    check(rows.length>0,mode+' '+screen+' semantic text connected');await p.screenshot({path:path.join(out,mode+'-'+screen+'.png')});
   }
   await p.keyboard.press('Escape');
  }
  // Test the node decorator separately from gameplay, including dynamic updates and controls.
  await p.evaluate(()=>PixelJourney.open('stats'));
  const before=await p.evaluate(()=>JSON.stringify(gameState));
  await p.evaluate(()=>{
   const box=document.createElement('section');box.id='color-fixture';
   const text=document.createElement('p');text.id='color-copy';text.textContent='攻擊 123 防禦 45 氣血 900 靈石 2,000 歷練 45 / 100；消耗 30 靈石；材料不足；已完成。<img src=x onerror=alert(1)>';
   const label=document.createElement('label');label.textContent='靈石';const input=document.createElement('input');input.id='color-input';input.value='007';input.addEventListener('input',()=>window.colorInputEvents=(window.colorInputEvents||0)+1);label.append(input);
   const button=document.createElement('button');button.id='color-control';button.textContent='消耗 10 靈石';button.onclick=()=>{window.colorClicks=(window.colorClicks||0)+1;};
   box.append(text,label,button);document.querySelector('.pj-content').append(box);window.originalColorText=text.textContent;window.originalColorControl=button;
  });
  await p.clock.runFor(32);
  check(await p.locator('#color-copy').innerText()===await p.evaluate(()=>originalColorText),mode+' exact text remains literal');
  for(const tone of ['attack','defense','health','resource','progression','loss','warning','gain'])check(await p.locator('#color-copy .px-'+tone).count()>0,mode+' fixture category '+tone);
  check(await p.locator('#color-copy img').count()===0,mode+' no HTML injection');
  check(await p.locator('#color-control').evaluate(n=>n===originalColorControl&&n.querySelectorAll('.px-semantic').length===0),mode+' control identity and label unchanged');
  await p.locator('#color-input').fill('009');await p.locator('#color-control').click();check(await p.evaluate(()=>colorClicks===1&&colorInputEvents===1),mode+' listeners survive decoration');
  await p.evaluate(()=>{document.getElementById('color-copy').textContent='防禦 99；消耗 15 靈石，已保存。';});
  await p.clock.runFor(32);
  check(await p.locator('#color-copy .px-defense').count()>0&&await p.locator('#color-copy .px-loss').count()>0&&await p.locator('#color-copy .px-gain').count()>0,mode+' dynamic text refresh colors');
  await p.evaluate(()=>PixelReadability.enhance(document.querySelector('.pj-content')));check(await p.locator('#color-copy .px-semantic .px-semantic').count()===0,mode+' repeated decoration is idempotent');
  await p.evaluate(()=>{document.getElementById('color-copy').textContent='消耗 15 靈石；獲得 30 靈石，攻擊 20。';});
  await p.clock.runFor(32);
  check(await p.locator('#color-copy').evaluate(n=>[...n.querySelectorAll('.px-loss')].some(s=>s.textContent==='15')&&[...n.querySelectorAll('.px-attack')].some(s=>s.textContent==='20')&&![...n.querySelectorAll('.px-loss')].some(s=>s.textContent==='30'||s.textContent==='20')),mode+' costs do not color following rewards or abilities as losses');
  check(await p.evaluate(value=>JSON.stringify(gameState)===value,before),mode+' decoration never changes game state');
  await context.close();console.log(mode+' interface colors passed');
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,errors,coverage},null,2));console.log('PASS interface colors '+checks.length);
}finally{await browser.close();}})().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e),coverage},null,2));console.error(e);process.exitCode=1;});
