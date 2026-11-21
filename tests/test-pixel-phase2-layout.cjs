'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {held,snapshot,navigate}=require('./test-pixel-world-browser.cjs');
const out=path.resolve(__dirname,'../tmp/phase2-qa');fs.mkdirSync(out,{recursive:true});let checks=0;const results=[];
function check(v,m){assert.ok(v,m);checks++;results.push(m);}
async function npcRoute(p,id){
    const route=await p.evaluate(id=>{
        const s=PixelWorld.getSnapshot(),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(s.mapId),c),n=PixelLife.npcs(s.mapId).find(n=>n.id===id);
        const start={x:Math.floor(s.position.x/32),y:Math.floor(s.position.y/32)},key=p=>p.x+','+p.y,seen=new Map([[key(start),null]]),q=[start];let end;
        const others=PixelLife.npcs(s.mapId).filter(o=>o.id!==id);for(let i=0;i<q.length;i++){const p=q[i];if(Math.hypot(p.x-n.x,p.y-n.y)<1.5&&others.every(o=>Math.hypot(p.x-o.x,p.y-o.y)>Math.hypot(p.x-n.x,p.y-n.y)+.5)){end=p;break;}
            for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const v={x:p.x+dx,y:p.y+dy};if(seen.has(key(v))||!D.canStand(map,(v.x+.5)*32,(v.y+.5)*32)||others.some(o=>Math.abs(o.x-v.x)<=1&&Math.abs(o.y-v.y)<=1))continue;seen.set(key(v),p);q.push(v);}}
        if(!end)throw Error('Unreachable NPC '+id);const r=[];for(let p=end;seen.get(key(p));p=seen.get(key(p)))r.unshift({x:(p.x+.5)*32,y:(p.y+.5)*32});return r;
    },id);
    await p.bringToFront();await p.locator('#pw-canvas').focus();await p.clock.runFor(64);
    for(const point of route)for(const axis of ['x','y']){const delta=point[axis]-(await snapshot(p)).position[axis];if(Math.abs(delta)<2)continue;await held(p,axis==='x'?(delta>0?'ArrowRight':'ArrowLeft'):(delta>0?'ArrowDown':'ArrowUp'),Math.max(16,Math.round(Math.abs(delta)/125*1000)));}
    await p.clock.runFor(32);check((await snapshot(p)).nearNpc===id,'keyboard path reaches '+id+' '+JSON.stringify(await snapshot(p)));
}
(async()=>{const browser=await chromium.launch();const errors=[];try{
    for(const [label,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
        const c=await browser.newContext({viewport:{width,height},isMobile:label!=='desktop',hasTouch:label!=='desktop'});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
        // Install before startup so the map's first RAF belongs to the same clock as the route driver.
        await p.clock.install();
        if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','版面'+label);await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
        // The innkeeper now works inside the inn; start the walk at that room's entrance.
        await p.evaluate(()=>{const home=PixelNPCData.location('innkeeper','village'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(home),c);PixelWorld.leave();gameState.pixelWorld={version:1,mapId:home,position:{x:(m.spawn.x+.5)*32,y:(m.spawn.y+.5)*32},facing:'up',spawnId:'village'};PixelWorld.enter();});
        await npcRoute(p,'innkeeper');await p.click('#pw-interact');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'保存進度',exact:true}).click();
        check(await p.evaluate(()=>gameState.pixelStory.dialogue.innkeeper),'dialogue recorded per role '+label);await p.screenshot({path:path.join(out,'npc-'+label+'.png')});await p.getByRole('button',{name:'告辭',exact:true}).click();
        if(label==='desktop'){
            for(const id of ['elder','herbalist','smith','trainer','treekeeper']){await p.evaluate(id=>{const home=PixelNPCData.location(id,'village'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(home),c),n=PixelLife.npcs(home).find(x=>x.id===id),start=home==='village'?{x:(n.x+.5)*32,y:(n.y+3.5)*32}:{x:(m.spawn.x+.5)*32,y:(m.spawn.y+.5)*32};PixelWorld.leave();gameState.pixelWorld={version:1,mapId:home,position:D.canStand(m,start.x,start.y)?start:{x:(m.spawn.x+.5)*32,y:(m.spawn.y+.5)*32},facing:'up',spawnId:'village'};PixelWorld.enter();},id);await npcRoute(p,id);await p.keyboard.press('e');await p.getByRole('button',{name:'繼續交談',exact:true}).click();check(await p.evaluate(id=>gameState.pixelStory.dialogue[id],id),'dialogue completes '+id);if(id==='herbalist'){await p.getByRole('button',{name:'看看補給',exact:true}).click();check(await p.locator('#pj-panel').isVisible(),'NPC opens native shop');await p.getByRole('button',{name:'返回地圖',exact:true}).click();}else await p.getByRole('button',{name:'告辭',exact:true}).click();}
            const exit=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.makeMap(c.get('village'),c).portals.find(x=>x.target==='azure_foothills').id;});await navigate(p,exit);await p.keyboard.press('e');check((await snapshot(p)).mapId==='azure_foothills','walk from village to foothill');
            const portal=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources());return D.makeMap(c.get(PixelWorld.getSnapshot().mapId),c).portals.find(x=>x.target==='village').id;});await navigate(p,portal);await p.keyboard.press('e');check((await snapshot(p)).mapId==='village','walk back to village');
        }
        for(const [feature,title]of[['character','角色與裝備'],['stats','詳細屬性'],['bag','背包與道具'],['shop','一般商店'],['slots','九職業角色名冊']]){
            if(feature==='shop'){
                // Current pharmacists live inside their shop; use an isolated position fixture for this layout check.
                await p.evaluate(()=>{PixelWorld.leave();const id=PixelNPCData.location('herbalist'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(id),c),npc=PixelLife.npcs(id).find(n=>n.id==='herbalist');const position=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:(npc.x+dx+.5)*32,y:(npc.y+dy+.5)*32})).find(p=>D.canStand(map,p.x,p.y));gameState.pixelWorld={version:1,mapId:id,position,facing:'up',spawnId:'village'};PixelWorld.enter();});await p.clock.runFor(100);
                await p.click('#pw-interact');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:'看看補給',exact:true}).click();
            }else{await p.click('#pw-menu');await p.locator('#pw-dialog').getByRole('button',{name:new RegExp(title)}).click();}
            await p.clock.runFor(800);
            const box=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return {page:document.documentElement.scrollWidth,width:innerWidth,scroll:d.scrollWidth,client:d.clientWidth};});
            check(box.page<=box.width+2 && box.scroll<=box.client+3,`${label} ${feature} has no horizontal overflow ${JSON.stringify(box)}`);
            await p.screenshot({path:path.join(out,feature+'-'+label+'.png')});
            if(feature==='bag'){
                await p.locator('.pj-item').filter({hasText:'出生禮包'})[label==='desktop'?'click':'tap']();
                await p.getByRole('button',{name:'使用物品',exact:true})[label==='desktop'?'click':'tap']();
                check(await p.locator('#pj-panel').innerText().then(t=>t.includes('出生禮包已開啟')),'native starter receipt reachable '+label);
                await p.getByRole('button',{name:'整理行囊',exact:true}).click();
            }
            if(feature==='shop'){
                const before=await p.evaluate(()=>gameState.player.gold);await p.locator('[data-shop-index="0"]').click();await p.getByRole('button',{name:'確認購買',exact:true}).click();await p.locator('.pj-confirm').getByRole('button',{name:'確認',exact:true}).click();
                check(await p.evaluate(g=>gameState.player.gold===g-75,before),'native purchase by actual control '+label);
            }
            if(feature==='slots')await p.locator('#ps-slots').getByRole('button',{name:'關閉',exact:true}).click();else await p.getByRole('button',{name:'返回地圖',exact:true}).click();
        }
        if(label!=='desktop'){
            const before=await snapshot(p);const box=await p.locator('[data-direction="right"]').boundingBox();const cdp=await c.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await p.clock.runFor(250);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});check((await snapshot(p)).position.x>before.position.x,'touch direction moves '+label);
        }
        await c.close();console.log('Layout and NPC controls passed: '+label);
    }
    check(errors.length===0,'no browser errors '+errors.join(';'));fs.writeFileSync(path.join(out,'layout-results.json'),JSON.stringify({checks,results,errors},null,2));console.log(`Phase 2 layout: ${checks} checks passed.`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
