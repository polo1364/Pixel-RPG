'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/dialogue-presentation-qa');fs.mkdirSync(out,{recursive:true});
const before=process.env.CAPTURE_BEFORE==='1',results=[],errors=[];
function check(value,label){assert.ok(value,label);results.push(label);}
async function start(p){
    await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');
    await p.click('#new-game-btn');await p.fill('#character-name','對話驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');
    await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>window.PixelWorld?.active);
}
async function visit(p,group){return p.evaluate(group=>{
    PixelLife.close();PixelWorld.leave();const b=PixelVillageDesigns.buildingFor('village',group),c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),map=PixelWorldData.makeMap(c.get(b.roomId),c),n=PixelLife.npcs(b.roomId).find(n=>n.serviceGroup===group);
    const position=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(p=>PixelWorldData.canStand(map,p.x,p.y));
    gameState.pixelWorld={version:1,mapId:b.roomId,position,facing:'up'};PixelWorld.enter();PixelLife.talk(n.id);return n.id;
},group);}
async function approach(p,id,mapId){return p.evaluate(({id,mapId})=>{
    PixelLife.close();PixelWorld.leave();mapId=PixelNPCData.location(id,mapId);const c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),map=PixelWorldData.makeMap(c.get(mapId),c),n=PixelLife.npcs(mapId).find(n=>n.id===id);
    const position=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(p=>PixelWorldData.canStand(map,p.x,p.y));
    gameState.pixelWorld={version:1,mapId,position,facing:'up'};PixelWorld.enter();
},{id,mapId});}
async function inspect(p,label){
    const data=await p.evaluate(()=>{
        const panel=document.querySelector('#pl-service[open],#pj-panel[open]'),r=panel.getBoundingClientRect();
        const light=color=>(color.match(/[\d.]+/g)||[]).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
        const rows=[...panel.querySelectorAll('.px-copy,.px-speaker,.px-key,.pl-header h2,.ps-actions button,.pst-dialogue-actions button,.plf-actions button')].filter(n=>n.getBoundingClientRect().width).map(n=>{
            let a=n,bg;while(a){bg=getComputedStyle(a).backgroundColor;if(!['rgba(0, 0, 0, 0)','transparent'].includes(bg))break;a=a.parentElement;}
            const style=getComputedStyle(n),x=light(style.color),y=light(bg);return {text:n.textContent,color:style.color,bg,hover:n.matches(':hover'),focus:n.matches(':focus'),transition:style.transition,ratio:(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
        });
        return {fits:panel.scrollWidth<=panel.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,rows,small:[...panel.querySelectorAll('button')].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height<44).map(n=>n.className+':'+n.textContent+':'+n.getBoundingClientRect().height)};
    });
    check(data.fits,label+' fits viewport');check(!data.small.length,label+' touch targets >=44px '+data.small.join(' | '));check(data.rows.length>0,label+' text visible');
    for(const row of data.rows)check(row.ratio>=4.5,label+' contrast '+JSON.stringify(row));
}
(async()=>{const browser=await chromium.launch();try{
    for(const [mode,width,height]of [['desktop',1440,900],['mobile',390,844],['landscape',844,390]]){
        const context=await browser.newContext({viewport:{width,height},isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await start(p);
        await visit(p,'cultivation');await p.getByRole('button',{name:'繼續交談',exact:true}).click();
        await p.screenshot({path:path.join(out,mode+(before?'-before':'-after')+'.png')});
        if(before){await context.close();continue;}
        await inspect(p,mode+' service dialogue');
        const focus=await p.evaluate(()=>document.activeElement.textContent);await p.keyboard.press('ArrowRight');check(await p.evaluate(t=>document.activeElement.textContent!==t,focus),mode+' arrow changes choice focus');
        await p.getByRole('button',{name:'研習功法',exact:true}).click();check(await p.locator('#pj-panel[data-screen=techniques]').isVisible(),mode+' service choice still opens original function');await p.keyboard.press('Escape');
        await p.click('#pw-bag');check(await p.locator('#pj-panel[data-screen=bag]').isVisible(),mode+' HUD bag without NPC session');
        await p.locator('.pj-nav [data-page=stats]').click();check(await p.locator('#pj-panel[data-screen=stats]').isVisible(),mode+' personal stats from bag');await p.keyboard.press('Escape');
        await p.keyboard.press('c');check(await p.locator('#pj-panel[data-screen=character]').isVisible(),mode+' C opens equipment');await p.keyboard.press('Escape');
        await p.keyboard.press('b');check(await p.locator('#pj-panel[data-screen=bag]').isVisible(),mode+' B opens bag');await p.keyboard.press('Escape');
        check(await p.evaluate(()=>PixelJourney.open('shop')===false&&PixelJourney.open('workshop')===false),mode+' remote merchant and forge still denied');
        await p.click('#pw-menu');check(await p.getByRole('button',{name:/詳細屬性/}).isVisible(),mode+' personal menu entry');await p.getByRole('button',{name:/詳細屬性/}).click();check(await p.locator('#pj-panel[data-screen=stats]').isVisible(),mode+' menu opens stats');await p.keyboard.press('Escape');
        await p.screenshot({path:path.join(out,mode+'-personal-hud.png')});
        // Real side quest renderer transitions through dialogue and save receipt.
        await visit(p,'inn');await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:/支線 ·/}).click();await inspect(p,mode+' sidequest dialogue');
        await p.getByRole('button',{name:'繼續',exact:true}).click();await p.getByRole('button',{name:'接受支線並保存',exact:true}).click();await inspect(p,mode+' sidequest receipt');
        await p.screenshot({path:path.join(out,mode+'-receipt.png')});
        await approach(p,'elder','village');await p.evaluate(()=>PixelStory.openNPC('elder'));await inspect(p,mode+' main story dialogue');
        while(await p.locator('.pst-dialogue-actions').getByRole('button',{name:'繼續',exact:true}).count())await p.locator('.pst-dialogue-actions').getByRole('button',{name:'繼續',exact:true}).click();
        await p.locator('.pst-dialogue-actions button').first().click();await inspect(p,mode+' main story decision');await p.screenshot({path:path.join(out,mode+'-story.png')});await p.keyboard.press('Escape');
        // Isolated progression fixture selects a real sequel conversation node.
        const sequel=await p.evaluate(()=>{
            const c=PixelLongformSystem.campaign(gameState),q=c.quests[0],i=q.steps.findIndex(n=>n.type==='talk'),n=q.steps[i];gameState.player.level=999;
            gameState.pixelStory={version:2,completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],dialogue:{},longform:{version:1,campaignId:c.id,quests:{[q.id]:{accepted:true,step:i,cursorId:n.id,evidence:{},choices:{}}},receipts:{}}};
            return {questId:q.id,id:q.id+':'+n.targetId,mapId:n.mapId};
        });
        await approach(p,sequel.id,sequel.mapId);check(await p.evaluate(id=>PixelLongform.openNode(id),sequel.questId),mode+' real sequel node opens');await inspect(p,mode+' sequel dialogue');await p.screenshot({path:path.join(out,mode+'-sequel.png')});
        for(const group of ['inn','forge','herbs','commissions','collection','sanctuary','archive','travel']){
            await visit(p,group);await inspect(p,mode+' '+group+' palette');
        }
        await p.keyboard.press('Escape');await p.screenshot({path:path.join(out,mode+'-scroll-desk.png')});
        const furniture=await p.evaluate(()=>{
            const c=PixelWorldData.createCatalog(PixelWorldBridge.sources()),frame=PixelPropFrames.interior.frames[8],records=[];
            for(const settlement of PixelVillageDesigns.settlements)for(const b of settlement.buildings){
                const map=PixelWorldData.makeMap(c.get(b.roomId),c);
                for(const prop of map.props.filter(p=>p.furniture==='mapTable')){
                    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx);let desk=false,overlay=false;
                    ctx.drawImage=(img,...args)=>{if(args[0]===frame.x&&args[1]===frame.y&&args[2]===frame.width&&args[3]===frame.height)desk=true;draw(img,...args);};
                    ctx.fillRect=(...args)=>{if(ctx.fillStyle==='#d2c2a2')overlay=true;fill(...args);};
                    PixelWorldRenderer.draw(ctx,{...map,props:[prop]},PixelWorldRenderer.createGround(map),{x:(prop.x+.5)*32,y:(prop.y+.5)*32},{width:640,height:480},{className:gameState.player.class});
                    records.push({mapId:map.id,desk,overlay});
                }
            }
            return records;
        });
        check(furniture.length>=8,mode+' map desks audited across villages');for(const f of furniture)check(f.desk&&!f.overlay,mode+' '+f.mapId+' real scroll desk without flat overlay');
        await context.close();
    }
    check(!errors.length,'no browser errors '+errors.join('; '));fs.writeFileSync(path.join(out,before?'before.json':'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS dialogue presentation '+results.length);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
