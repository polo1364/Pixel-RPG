'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
async function createCharacter(p){
    if(!p.__openingSkip){p.__openingSkip=true;await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());}await p.goto('http://127.0.0.1:8322');await p.click('#new-game-btn');await p.fill('#character-name','NPC全圖驗收');
    await require('./pixel-pager-helpers.cjs').pickClass(p,'劍仙真君');await p.click('#confirm-character-btn');
    await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
}
const out=path.resolve(__dirname,'../tmp/npc-world-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],http=[];function check(v,m){assert.ok(v,m);results.push(m);}
(async()=>{const b=await chromium.launch();try{
    const open=async()=>{
        const context=await b.newContext({viewport:{width:1440,height:900}}),p=await context.newPage();
        p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322/')&&r.status()>=400)http.push(r.url());});
        await p.clock.install();await createCharacter(p);return {context,p};
    };
    let {context,p}=await open(),visited=0;
    const cases=await p.evaluate(()=>{
        const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),entries=c.entries.filter(e=>['village','town','region','time'].includes(e.kind)||e.kind==='dungeon'&&e.difficulty===Object.keys(c.sources.dungeons[e.sourceId].difficulties)[0]||e.kind==='element'&&e.floor===1||e.kind==='endless');
        return entries.flatMap(e=>PixelLife.npcs(e.id).map(n=>({map:e.id,npc:n.id,name:n.name,art:n.art,kind:e.kind})));
    });
    for(const target of cases){
        // 無頭瀏覽器在同一分頁反覆換圖一百多次後分頁會崩潰（真實瀏覽器 1500 次不會）；每 60 次換新分頁。
        if(visited&&visited%60===0){await context.close();({context,p}=await open());}visited++;
        const before=await p.evaluate(t=>{
            PixelLife.close();PixelWorld.leave();
            const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),entry=c.get(t.map),map=D.makeMap(entry,c),n=PixelLife.npcs(t.map).find(n=>n.id===t.npc);
            gameState.player.level=9999;gameState.player.ap=gameState.player.maxAp;gameState.endlessMode.unlocked=true;
            window.baseNPCContext ||= PixelWorldBridge.context;
            PixelWorldBridge.context=()=>({...baseNPCContext(),cycleName:entry.rule?.cycleName||baseNPCContext().cycleName});
            const point=[[1,1],[1,0],[-1,0],[0,1],[0,0]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(p=>D.canStand(map,p.x,p.y));
            gameState.pixelWorld={version:1,mapId:t.map,position:point,facing:'left',spawnId:'village',returnAnchor:null};
            PixelWorld.enter();
            return {gold:gameState.player.gold,ap:gameState.player.ap,inventory:JSON.stringify(gameState.inventory),completed:JSON.stringify(gameState.pixelStory?.completed||[]),claimed:JSON.stringify(gameState.pixelStory?.claimed||[])};
        },target);
        await p.clock.runFor(64);
        check(await p.evaluate(t=>PixelWorld.getSnapshot().mapId===t.map&&PixelWorld.getSnapshot().nearNpc===t.npc,target),'nearby target '+target.map+' / '+target.npc);
        await p.keyboard.press('e');check((await p.locator('#pl-title').innerText()).startsWith(target.name),'correct speaker '+target.npc);
        await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');for(let i=0;i<12&&await p.locator('#pl-service').getByRole('button',{name:'繼續交談',exact:true}).count();i++)await p.locator('#pl-service').getByRole('button',{name:'繼續交談',exact:true}).click();{const finish=p.locator('#pl-service').getByRole('button',{name:/^完成交談/});if(await finish.count())await finish.first().click();}
        check(target.npc.startsWith('ambient:')?await p.evaluate(t=>gameState.pixelStory.dialogue[t.npc]===undefined&&[...document.querySelectorAll('#pl-service button')].some(n=>n.textContent.trim()==='告辭'),target):await p.evaluate(t=>gameState.pixelStory.dialogue[t.npc]===true,target),'dialogue completes '+target.npc);
        if(target.npc==='town-supplies'){
            await p.keyboard.press('Enter');check(await p.locator('#pj-panel[data-screen=shop]').isVisible(),'town merchant opens native shop');
            await p.getByRole('button',{name:'返回地圖',exact:true}).click();
        }else{await p.getByRole('button',{name:'告辭',exact:true}).focus();await p.keyboard.press('Enter');}
        const after=await p.evaluate(()=>({gold:gameState.player.gold,ap:gameState.player.ap,inventory:JSON.stringify(gameState.inventory),completed:JSON.stringify(gameState.pixelStory?.completed||[]),claimed:JSON.stringify(gameState.pixelStory?.claimed||[])}));
        assert.deepEqual(after,before,'no fee/reward/quest advancement '+target.map+' / '+target.npc);
        results.push('no fee/reward/quest advancement '+target.map+' / '+target.npc);
        if(['fanglan','azhao','lusheng','xuanheng','town-supplies'].includes(target.npc)||target.kind==='element'){
            // Give real image decoding time while the controlled RAF clock is paused.
            await p.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();},target.art);await p.clock.runFor(64);
            await p.screenshot({path:path.join(out,target.npc.replaceAll(':','-')+'.png')});
        }
    }
    check(errors.length===0,'no browser runtime errors');check(http.length===0,'no failed HTTP resources');
    fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify({checks:results.length,encounters:cases.length,results,errors,http,note:'Disposable context with isolated high-level/time fixtures; valid nearby positions restored for interaction checks. Reachability is tested separately via BFS. No actual player save accessed.'},null,2));
    console.log(`PASS NPC browser: ${results.length} checks, ${cases.length} encounters`);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
