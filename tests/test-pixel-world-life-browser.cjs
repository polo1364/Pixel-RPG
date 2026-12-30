'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const output=path.resolve(__dirname,'../tmp/world-life-qa');fs.mkdirSync(output,{recursive:true});
const results=[],errors=[],failures=[],actors=[];const check=(v,m)=>{assert.ok(v,m);results.push(m);};
async function place(page,mapId,npcId){
    return page.evaluate(({mapId,npcId})=>{
        PixelLife.close();PixelWorld.leave();
        const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(mapId),c),all=PixelLife.npcs(mapId),n=all.find(n=>n.id===npcId);
        const cx=(n.x+.5)*32,cy=(n.y+.5)*32;
        const choices=[[0,32],[32,0],[-32,0],[0,-32],[32,32],[-32,32],[32,-32],[-32,-32]];
        const offset=choices.find(([dx,dy])=>D.canStand(map,cx+dx,cy+dy)&&all.every(q=>Math.hypot(cx+dx-(q.x+.5)*32,cy+dy-(q.y+.5)*32)>=19));
        if(!offset)throw Error('No interaction approach '+npcId);
        gameState.pixelWorld={version:1,mapId,position:{x:cx+offset[0],y:cy+offset[1]},facing:'up',spawnId:'village'};
        // Match each time realm's opening phase in this isolated QA character.
        window.lifeQaContext ||= PixelWorldBridge.context;
        PixelWorldBridge.context=()=>({...lifeQaContext(),...(map.entry.kind==='time'?{cycleName:map.entry.rule.cycleName}:{})});
        gameState.player.level=999;gameState.player.ap=100;PixelWorld.enter();
        return n;
    },{mapId,npcId});
}
async function fits(page,label){
    check(await page.locator('#pl-service').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;}),label+' dialogue fits');
    check(await page.locator('.pl-portrait img').evaluate(img=>img.complete&&img.naturalWidth>0),label+' complete portrait displayed');
}
async function main(){const browser=await chromium.launch();try{
    for(const [mode,width,height,dpr]of[['desktop',1440,900,2],['portrait',390,844,3],['landscape',844,390,2]]){
        const open=async()=>{
            const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),page=await context.newPage();
            page.on('pageerror',e=>errors.push(mode+': '+e.message));page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8322')&&r.status()>=400)failures.push(r.url());});
            await fresh(page,'劍仙真君');return {context,page};
        };
        let {context,page}=await open(),visited=0;
        const population=await page.evaluate(()=>{
            const c=PixelWorldData.createCatalog(PixelWorldBridge.sources());
            return c.entries.map(e=>({mapId:e.id,npcs:PixelLife.npcs(e.id).map(n=>({id:n.id,name:n.name,ambient:n.ambient,species:n.species}))}));
        });
        const representatives=[];for(const type of require('../js/pixel-world-life.js').species){const m=population.find(m=>m.npcs.some(n=>n.species===type.id));const n=m.npcs.find(n=>n.species===type.id);representatives.push({mapId:m.mapId,...n});}
        // All new placed residents are exercised on desktop. Mobile covers every silhouette/type.
        const targets=mode==='desktop'?population.flatMap(m=>m.npcs.filter(n=>n.ambient).map(n=>({mapId:m.mapId,...n}))):representatives;
        const photographed=new Set();
        for(const target of targets){
            // 無頭瀏覽器在同一分頁反覆換圖一百多次後分頁會崩潰（真實瀏覽器 1500 次不會）；每 60 次換新分頁。
            if(visited&&visited%60===0){await context.close();({context,page}=await open());}visited++;
            const n=await place(page,target.mapId,target.id);await page.clock.runFor(32);
            check(await page.evaluate(id=>PixelWorld.getSnapshot().nearNpc===id,target.id),mode+' nearby '+target.id);
            const before=await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,exp:gameState.player.exp,inventory:gameState.inventory,story:gameState.pixelStory}));
            if(mode==='desktop')await page.keyboard.press('e');else await page.locator('#pw-interact').tap();
            check(await page.locator('#pl-service[open]').isVisible(),mode+' interaction opens '+target.id);
            check((await page.locator('#pl-title').innerText()).includes(n.name),mode+' correct resident '+target.id);
            await page.locator('.pl-portrait img').evaluate(i=>i.decode());await fits(page,mode+' '+target.id);
            await page.getByRole('button',{name:n.interaction==='觀察'?'輕聲招呼':'繼續交談',exact:true}).click();
            check(await page.locator('.pl-dialogue').innerText()===n.lines[1],mode+' second response '+target.id);
            check(before===await page.evaluate(()=>JSON.stringify({gold:gameState.player.gold,exp:gameState.player.exp,inventory:gameState.inventory,story:gameState.pixelStory})),mode+' ambient interaction leaves rewards and quests unchanged '+target.id);
            if(!photographed.has(n.species)){
                photographed.add(n.species);await page.screenshot({path:path.join(output,mode+'-'+n.species+'-dialogue.png'),scale:'css'});
            }
            await page.getByRole('button',{name:'告辭',exact:true}).click();
            check(await page.evaluate(()=>!PixelLife.active&&PixelWorld.active),mode+' returns to map '+target.id);actors.push({mode,mapId:target.mapId,id:target.id});
        }
        // Align the view on the screenshot's two river crossings for visual acceptance.
        await page.evaluate(()=>{PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'village',position:{x:33.5*32,y:29.5*32},facing:'left',spawnId:'village'};PixelWorld.enter();});
        await page.clock.runFor(200);await page.evaluate(async()=>Promise.all([PixelWorldRenderer.terrain,PixelWorldRenderer.atlas,PixelWorldRenderer.lifeProps].map(i=>i.decode())));await page.clock.runFor(100);
        await page.screenshot({path:path.join(output,mode+'-bridges.png'),scale:'css'});
        check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&innerWidth===visualViewport.width),mode+' no overflow or legacy scaling');
        const quality=await page.evaluate(async()=>{
            const records=[];
            for(const s of PixelWorldLife.species){
                const image=new Image();image.src=s.art;await image.decode();
                records.push({id:s.id,sourceSize:[image.naturalWidth,image.naturalHeight],height:s.figureHeight});
            }
            return records;
        });
        check(quality.length===16,mode+' all source images decode');
        await context.close();console.log(mode+' new residents passed '+targets.length);
    }
    for(const file of ['index.html','js/pixel-world-life.js','js/pixel-world-data.js','js/pixel-npc-data.js','js/pixel-world-renderer.js','js/pixel-world-inspect.js','js/pixel-ui-art.js','js/pixel-life.js','js/pixel-world-view.js','assets/pixel-world/life/props.png',...require('../js/pixel-world-life.js').species.map(s=>s.art)]){
        const r=await fetch('http://127.0.0.1:8322/'+file),body=Buffer.from(await r.arrayBuffer());
        check(r.ok&&crypto.createHash('sha256').update(body).digest('hex')===crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'..',file))).digest('hex'),'HTTP current '+file);
    }
    check(errors.length===0,'no browser errors');check(failures.length===0,'no missing assets');
    fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify({checks:results.length,interactions:actors.length,actors,errors,failures,results},null,2));
    console.log('PASS browser world life '+results.length+' checks, '+actors.length+' real interactions');
}finally{await browser.close();}}
if(require.main===module)main().catch(e=>{fs.writeFileSync(path.join(output,'failure.json'),JSON.stringify({error:String(e),errors,failures,results},null,2));console.error(e);process.exitCode=1;});
module.exports={place};
