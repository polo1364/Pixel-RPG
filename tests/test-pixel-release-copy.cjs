'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {place}=require('./test-pixel-longform-browser.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp/release-copy-qa');
const checks=[],errors=[],http=[];
fs.mkdirSync(out,{recursive:true});
const check=(value,label)=>{assert.ok(value,label);checks.push(label);};
const development=/試走|尚未接入|原規則|原生戰利品|本批|按 E|WASD|依原規則|原系統|原擴充|方向鍵選擇/;
const screens=['bag','character','stats','shop','skills','cards','companions','pets','codex','daily','achievements','titles','workshop','autoGear','shards','curios','sets','alchemy','forging','cultivation','roots','destiny','techniques','enlightenment','artifacts','heart','talents','builds','dungeons','timeDungeons','elements','tower','iteration','story','supplies','journal','sidequests','treasure','longform'];
async function skipOpening(p){if(await p.locator('#pixel-opening').isVisible())await p.locator('#po-film-skip').click();}
async function create(p){
 /* 時鐘須先於頁面載入安裝，否則遊戲的 1 秒與 10 秒計時器仍照真實時間跑，會在存底與比對之間改動狀態。 */await p.clock.install();await p.goto('http://127.0.0.1:8322');await skipOpening(p);await p.click('#new-game-btn');await p.fill('#character-name','雲舟');
 await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');
 await p.waitForFunction(()=>window.PixelWorld?.active);await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)));
}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('dialog',d=>d.dismiss());await create(p);
  check(await p.locator('.pw-keyhint').count()===0,mode+' no persistent tutorial strip');
  {const banner=await p.locator('#pw-message').innerText();check(banner===''?await p.locator('#pw-message').isHidden():/^奇物商人今日駐留：.+可向藏珍閣詢問行蹤。$/.test(banner),mode+' no entry tutorial or empty banner');}
  check(await p.locator('#pw-canvas').getAttribute('aria-label').then(v=>v.includes('WASD')),mode+' screen reader controls retained');
  const start=await p.evaluate(()=>PixelWorld.getSnapshot().position);
  if(mode==='desktop'){await p.keyboard.down('ArrowRight');await p.clock.runFor(200);await p.keyboard.up('ArrowRight');}
  else {const pad=p.locator('[data-direction=right]'),r=await pad.boundingBox();const session=await context.newCDPSession(p);await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await p.clock.runFor(200);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();}
  check(await p.evaluate(before=>PixelWorld.getSnapshot().position.x>before.x,start),mode+' movement still works with keyboard or real touch');
  await p.screenshot({path:path.join(out,mode+'-map.png')});await p.click('#pw-menu');
  const menu=await p.locator('#pw-dialog-body').innerText();check(!menu.includes('開啟選單時角色停止移動'),mode+' menu has no instructional preface');
  check(await p.getByRole('button',{name:/^保存進度/}).count()>0,mode+' save remains available');
  await p.screenshot({path:path.join(out,mode+'-menu.png')});await p.keyboard.press('Escape');await require('./pixel-service-test-helpers.cjs').visitService(p,'atlas');
  check(!development.test(await p.locator('#pw-dialog-body').innerText()),mode+' atlas uses destination copy');await p.screenshot({path:path.join(out,mode+'-atlas.png')});await p.keyboard.press('Escape');
  for(const screen of screens){
   await p.evaluate(screen=>PixelServiceAccess.withContinuation(screen,()=>PixelJourney.open(screen)),screen);
   check(await p.locator('#pj-panel').isVisible(),mode+' '+screen+' opens');
   await p.locator('.pj-content details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
   const text=await p.locator('.pj-content').evaluate(n=>{const c=n.cloneNode(true);c.querySelectorAll('.pst-tutorial').forEach(x=>x.remove());document.body.append(c);const s=c.innerText;c.remove();return s;});check(!development.test(text),mode+' '+screen+' no tutorial/development copy');
   check(await p.locator('#pj-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' '+screen+' panel fits');
   if(['bag','story','heart','forging'].includes(screen))await p.screenshot({path:path.join(out,mode+'-'+screen+'.png')});
   if(screen==='heart'){
    await p.getByRole('button',{name:'幻境預覽',exact:true}).click();const preview=await p.locator('.pm-event').innerText();check(preview.includes('不發放獎勵')&&!development.test(preview),mode+' inactive events remain honestly preview only');
   }
   if(screen==='enlightenment'){
    await p.getByRole('button',{name:'五條道途',exact:true}).click();await p.locator('[data-path=alchemy]').click();check((await p.locator('.pe-path-body').innerText()).includes('不適用百草丹房'),mode+' inactive craft modifiers remain disclosed');
   }
   await p.locator('#pj-panel .pj-close').click();
  }
  // The request removes instructions, while quests and usable interaction remain.
  await place(p,'village','elder');await p.keyboard.press('e');check(await p.locator('#pl-service').isVisible(),mode+' NPC interaction remains usable');check(await p.locator('.pl-dialogue-hint').count()===0,mode+' NPC dialogue has no keyboard tutorial');await p.keyboard.press('Escape');
  await p.evaluate(()=>{PixelJourney.close();PixelLife.close();PixelWorld.capturePosition();saveGame();});const before=await p.evaluate(()=>PixelWorld.getSnapshot());await p.reload();await skipOpening(p);await p.click('#load-game-btn');await require('./pixel-service-test-helpers.cjs').worldReady(p);
  check(await p.evaluate(before=>{const after=PixelWorld.getSnapshot();return after.mapId===before.mapId&&JSON.stringify(after.position)===JSON.stringify(before.position);},before),mode+' save reload preserves position');
  check(/^(|奇物商人今日駐留：.+可向藏珍閣詢問行蹤。)$/.test(await p.locator('#pw-message').innerText()),mode+' reload does not restore tutorial banner');
  if(mode==='desktop'){
   const manifest=JSON.parse(fs.readFileSync(path.join(root,'.project/release-copy/files.json'),'utf8'));
   for(const entry of manifest){const r=await p.request.get('http://127.0.0.1:8322/'+entry.file+'?v=release-copy-20261001a');assert.equal(r.status(),200);const hash=crypto.createHash('sha256').update(await r.body()).digest('hex');assert.equal(hash,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,entry.file))).digest('hex'));http.push(entry.file);}
  }
  await context.close();console.log(mode+' release copy passed');
 }
 check(errors.length===0,'no page errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:checks.length,results:checks,errors,httpChecks:http.length,http,scope:'Isolated characters, native menu renderers, real keyboard/touch movement and NPC interaction; no commercial release certification.'},null,2));console.log('PASS release copy '+checks.length+' HTTP '+http.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e)},null,2));process.exitCode=1;});
