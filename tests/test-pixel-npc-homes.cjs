'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/npc-homes-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];const check=(v,t)=>{assert.ok(v,t);results.push(t);};
async function place(p,mapId,id,far=false){await p.evaluate(({mapId,id,far})=>{
 PixelLife.close();PixelJourney.close();PixelWorld.leave();const c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),m=PixelWorldData.makeMap(c.get(mapId),c),n=PixelLife.npcs(mapId).find(n=>n.id===id)||m.stations.find(n=>n.id===id)||m.portals.find(n=>n.id===id);
 const position=far?{x:(n.x+3.5)*32,y:(n.y+.5)*32}:[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(v=>PixelWorldData.canStand(m,v.x,v.y))||{x:(n.x+.5)*32,y:(n.y+1.5)*32};
 gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();
 // Later settlements sit behind region levels; lift only this disposable profile's level to visit them.
 if(PixelWorld.getSnapshot().mapId!==mapId){const level=gameState.player.level;PixelWorld.leave();gameState.player.level=999;gameState.pixelWorld={version:1,mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();gameState.player.level=level;}
 },{mapId,id,far});await p.clock.runFor(64);}
async function point(p,kind,id){return p.evaluate(({kind,id})=>{const s=PixelWorld.getSnapshot(),c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),m=PixelWorldData.makeMap(c.get(s.mapId),c),n=(kind==='npc'?PixelLife.npcs(s.mapId):kind==='station'?m.stations:m.portals).find(n=>n.id===id),cv=document.getElementById('pw-canvas'),b=cv.getBoundingClientRect(),v=s.view,off=PixelWorldData.camera(m,s.position,v.width,v.height,v.insetTop,v.avoid);return{x:b.left+((n.x+.5)*32-off.x)*b.width/v.width,y:b.top+((n.y+.5)*32-off.y-(kind==='npc'?25:4))*b.height/v.height};},{kind,id});}
// Small ambient animals can stand in front of a resident; aim a little higher if the first tap picks them instead.
async function pick(p,kind,id,touch){const q=await point(p,kind,id);for(const [dx,dy] of [[0,0],[0,-12],[-8,-6],[8,-6],[0,10],[0,-20]]){if(touch)await p.touchscreen.tap(q.x+dx,q.y+dy);else await p.mouse.click(q.x+dx,q.y+dy);await p.clock.runFor(32);if(kind!=='npc'||await p.locator('#pw-inspection').evaluate((n,id)=>n.dataset.target===id,id))return;}}
(async()=>{const browser=await chromium.launch();try{
 for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:mode!=='desktop',isMobile:mode!=='desktop'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.clock.install();
 await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','室內居民驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
 if(mode==='desktop'){
  const audit=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),records=[],fail=[];
   for(const e of c.entries){const m=D.makeMap(e,c),ns=PixelLife.npcs(e.id),q=[m.spawn],seen=new Set([m.spawn.x+','+m.spawn.y]);
    const free=(x,y)=>D.canStand(m,(x+.5)*32,(y+.5)*32)&&ns.every(n=>Math.hypot(x-n.x,y-n.y)*32>20);
    for(let i=0;i<q.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=q[i].x+dx,y=q[i].y+dy,k=x+','+y;if(!seen.has(k)&&free(x,y)){seen.add(k);q.push({x,y});}}
    for(const n of ns){if(!q.some(a=>Math.hypot(a.x-n.x,a.y-n.y)*32<58))fail.push(e.id+'/'+n.id+' unreachable');if(m.portals.some(a=>Math.hypot(a.x-n.x,a.y-n.y)<3))fail.push(n.id+' door overlap');}
    for(const n of [...m.portals,...m.stations])if(!q.some(a=>Math.hypot(a.x-n.x,a.y-n.y)*32<(m.portals.includes(n)?1:54)))fail.push(e.id+'/'+n.id+' unreachable facility');
    records.push({id:e.id,npcs:ns.map(n=>({id:n.id,art:n.art,x:n.x,y:n.y}))});
   }return{records,fail};});fs.writeFileSync(path.join(out,'placements.json'),JSON.stringify(audit,null,2));check(!audit.fail.length,'all maps NPCs, doors and facilities reachable with NPC collision: '+audit.fail.join(';'));
  check(audit.records.filter(r=>r.id.startsWith('interior/')).every(r=>r.npcs.length),'all 12 interiors populated');
  const ids=audit.records.flatMap(r=>r.npcs.map(n=>n.id));for(const id of ['elder','innkeeper','herbalist','smith','town-supplies','town-curios','town-sets'])check(ids.filter(n=>n===id).length===1,id+' exists in exactly one physical map');
  check(await p.evaluate(()=>PixelNPCData.residents.length>=15),'at least 15 additional named residents');
  check(await p.evaluate(()=>!PixelLife.npcs('village').some(n=>['elder','innkeeper','herbalist','smith'].includes(n.id))),'relocated villagers no longer outdoors');
  for(const n of await p.evaluate(()=>PixelNPCData.residents)){
   if(!n.topics?.length)continue; // Settlement staff added later speak through their service menus instead.
   const home=await p.evaluate(n=>PixelNPCData.location(n.id,n.mapId),n);if(!await p.evaluate(([id,home])=>PixelLife.npcs(home).some(x=>x.id===id),[n.id,home]))continue; /* travelling residents are not at home right now */await place(p,home,n.id);await p.keyboard.press('e');while(await p.getByRole('button',{name:'繼續交談',exact:true}).count()&&!await p.getByRole('button',{name:n.topics[0][0],exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();
   await p.getByRole('button',{name:n.topics[0][0],exact:true}).click();check(await p.locator('.pl-dialogue').innerText()===n.topics[0][1],n.id+' unique topic works');
   await p.getByRole('button',{name:'再聊別的',exact:true}).click();
   if(n.service&&n.service!=='save'){
    const label=await p.evaluate(key=>PixelNPCData.serviceLabels[key],n.service);await p.getByRole('button',{name:label,exact:true}).click();check(await p.locator('#pj-panel').getAttribute('data-screen')===n.service,n.id+' opens native '+n.service);await p.keyboard.press('Escape');
   }else await p.keyboard.press('Escape');
  }
 }
 await place(p,'interior/village/elder','elder',true);await pick(p,'npc','elder',mode!=='desktop');
 check(await p.locator('#pw-inspection').isVisible(),mode+' pointer or tap opens details');check(await p.locator('#pw-inspection button').first().isDisabled(),mode+' remote talk disabled');
 await p.locator('#pw-inspection button').last().click();await place(p,'interior/village/elder','elder');
 if(mode==='desktop'){
  const q=await point(p,'npc','elder');await p.mouse.move(q.x,q.y);check(await p.locator('#pw-inspection').isVisible(),'desktop hover shows NPC role');await p.mouse.move(1,1);check(await p.locator('#pw-inspection').isHidden(),'hover clears when leaving map');
 }
 await pick(p,'npc','elder',mode!=='desktop');check(await p.locator('#pw-inspection button').first().isEnabled(),mode+' nearby talk enabled');
 check(await p.locator('#pw-inspection').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight;}),mode+' inspection within viewport');
 check(await p.locator('#pw-inspection').evaluate(n=>{const r=n.getBoundingClientRect();return [...document.querySelectorAll('.pw-dpad button,.pw-action button')].filter(b=>b.getClientRects().length).every(b=>{const q=b.getBoundingClientRect();return r.right<=q.left||r.left>=q.right||r.bottom<=q.top||r.top>=q.bottom;});}),mode+' inspection does not cover movement or interaction controls');
 await p.evaluate(async()=>{await Promise.all([PixelWorldRenderer.interiorTiles,PixelWorldRenderer.interiorProps].map(n=>n.decode()));});await p.clock.runFor(64);await p.screenshot({path:path.join(out,mode+'-inspect.png')});
 await p.locator('#pw-inspection button').first().click();check(await p.locator('#pl-service').isVisible(),mode+' inspection opens real dialogue');check(await p.locator('#pw-inspection').isHidden(),mode+' hover cleared for dialogue');
 await p.getByRole('button',{name:'繼續交談',exact:true}).click();check(await p.getByRole('button',{name:/談談序章/}).isVisible(),mode+' relocated elder offers existing story');
 await p.screenshot({path:path.join(out,mode+'-dialogue.png')});await p.keyboard.press('Escape');
 await p.clock.runFor(64);await p.locator('#pw-inspect').focus();await p.keyboard.press('Enter');check(await p.locator('#pw-inspection').isVisible(),mode+' keyboard nearby inspection');await p.keyboard.press('Escape');check(await p.locator('#pw-inspection').isHidden(),mode+' Escape dismisses inspection without menu');
 await place(p,'village','door:elder');await pick(p,'portal','door:elder',mode!=='desktop');check((await p.locator('#pw-inspection').innerText()).includes('沈長青'),mode+' door lists indoor occupant');await p.keyboard.press('Escape');
 await place(p,'interior/village/inn','bed:9:15');await pick(p,'station','bed:9:15',mode!=='desktop');check((await p.locator('#pw-inspection').innerText()).includes('免費'),mode+' bed describes free healing');const gold=await p.evaluate(()=>{gameState.player.hp=1;return gameState.player.gold;});await p.locator('#pw-inspection button').first().click();check(await p.evaluate(g=>gameState.player.hp===gameState.player.maxHp&&gameState.player.gold===g,gold),mode+' inspection bed action heals for free through existing flow');
 await place(p,'interior/town/inn','bed:9:10');await pick(p,'station','bed:9:10',mode!=='desktop');check(/尚未(設定|開放)/.test(await p.locator('#pw-inspection').innerText()),mode+' paid inn describes unavailable rest');await p.keyboard.press('Escape');
 await place(p,'azure_foothills','next');await pick(p,'portal','next',mode!=='desktop');check((await p.locator('#pw-inspection').innerText()).includes('需要等級'),mode+' locked portal explains level requirement');check(!(await p.locator('#pw-inspection').innerText()).includes('屋內：'),mode+' outdoor destination not labelled as an interior');await p.keyboard.down('ArrowDown');await p.clock.runFor(80);await p.keyboard.up('ArrowDown');check(await p.locator('#pw-inspection').isHidden(),mode+' movement dismisses inspection');
 await place(p,'interior/village/elder','elder');await pick(p,'npc','elder',mode!=='desktop');if(mode==='landscape')await p.locator('#pw-menu').dispatchEvent('click');else await p.click('#pw-menu'); /* short landscape: the pinned card sits over the HUD buttons */check(await p.locator('#pw-inspection').isHidden(),mode+' menu clears inspection');await p.keyboard.press('Escape');
 if(mode==='desktop'){
  const files=['index.html','js/pixel-npc-data.js','js/pixel-life.js','js/pixel-story.js','js/pixel-world-view.js','js/pixel-world-inspect.js','css/pixel-world.css'];for(const f of files){const r=await p.request.get('http://127.0.0.1:8322/'+f),hash=v=>crypto.createHash('sha256').update(v).digest('hex');check(r.status()===200&&hash(await r.body())===hash(fs.readFileSync(path.resolve(__dirname,'..',f))),f+' HTTP matches disk');http.push(f);}
 }
 await ctx.close();console.log(mode+' passed');
 }
 check(!errors.length,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors,http},null,2));console.log('PASS NPC homes '+results.length);
 }finally{await browser.close();}})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({results,errors,error:String(e)},null,2));process.exitCode=1;});
