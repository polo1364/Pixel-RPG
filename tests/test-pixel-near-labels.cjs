'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out=path.resolve(__dirname,'../tmp/near-labels-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];const check=(v,m)=>{assert.ok(v,m);results.push(m);};
async function names(p){return p.evaluate(()=>nearLabelTexts);}
async function place(p,mapId,id,kind){
    return p.evaluate(({mapId,id,kind})=>{
        PixelLife.close();PixelWorld.leave();
        const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),map=D.makeMap(c.get(mapId),c),npcs=PixelLife.npcs(mapId);
        const n=(kind==='npc'?npcs:kind==='station'?map.stations:map.portals).find(n=>n.id===id||id==='bed'&&n.id.startsWith('bed:'));
        const cx=(n.x+.5)*32,cy=(n.y+.5)*32;
        const choice=[[0,1,'down'],[0,-1,'up'],[1,0,'right'],[-1,0,'left']].find(([dx,dy])=>[32,48,64,80].every(d=>D.canStand(map,cx+dx*d,cy+dy*d)&&npcs.every(q=>Math.hypot(cx+dx*d-(q.x+.5)*32,cy+dy*d-(q.y+.5)*32)>=19)&&map.portals.every(q=>Math.hypot(cx+dx*d-(q.x+.5)*32,cy+dy*d-(q.y+.5)*32)>28)));
        if(!choice)throw Error('No unobstructed approach '+mapId+'/'+id);
        gameState.pixelWorld={version:1,mapId,position:{x:cx+choice[0]*32,y:cy+choice[1]*32},facing:'up',spawnId:'village'};PixelWorld.enter();
        return {name:n.name||n.label,direction:choice[2]};
    },{mapId,id,kind});
}
async function retreat(p,dir,mobile){
    if(mobile){const box=await p.locator(`[data-direction="${dir}"]`).boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.clock.runFor(320);await p.mouse.up();}
    else{const key='Arrow'+dir[0].toUpperCase()+dir.slice(1);await p.keyboard.down(key);await p.clock.runFor(320);await p.keyboard.up(key);}
    await p.clock.runFor(32);
}
async function main(){const browser=await chromium.launch();try{
    for(const[mode,width,height]of[['desktop',1440,900],['portrait',390,844],['landscape',844,390]]){
        const mobile=mode!=='desktop',context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile}),p=await context.newPage();
        p.on('pageerror',e=>errors.push(e.message));await fresh(p,'劍仙真君');
        const boundary=await p.evaluate(()=>{
            const canvas=document.createElement('canvas');canvas.width=canvas.height=640;
            const ctx=canvas.getContext('2d'),ground=document.createElement('canvas'),labelCanvas=document.createElement('canvas'),lc=labelCanvas.getContext('2d');
            const text=[],fill=lc.fillText;lc.fillText=function(value,...args){text.push(value);return fill.call(this,value,...args);};
            const types=['adult','child','animal','door','road-up','road-down','road-left','road-right','travel','guard','portal','interior-exit','station','landmark'],records=[];
            for(const type of types)for(const showLandmarks of [false,true])for(const distance of [-58,-57,0,57,58]){
                const item={id:'target',name:'測試名稱',label:'測試名稱',x:10,y:10};
                const map={width:20,height:20,entry:{kind:type==='interior-exit'?'interior':'village'},props:[],portals:[],stations:[],landmarks:[]};
                const options={labelCtx:lc,showLandmarks,near:item,nearNpc:item,npcs:[],openedGates:{}};
                if(['adult','child','animal'].includes(type))options.npcs=[{...item,ambient:type!=='adult',figureHeight:type==='adult'?48:30,art:PixelWorldLife.species[0].art}];
                else if(type==='station')map.stations=[item];else if(type==='landmark')map.landmarks=[item];
                else map.portals=[{...item,door:type==='door',road:type.startsWith('road-'),edge:type.slice(5),group:type==='travel'?'travel':null,guardId:type==='guard'?'guard':null}];
                text.length=0;PixelWorldRenderer.draw(ctx,map,ground,{x:336+distance,y:336},{width:640,height:640},options);
                records.push({type,showLandmarks,distance,actual:text.some(t=>t.startsWith('測試名稱')),expected:Math.abs(distance)<58&&(type!=='landmark'||showLandmarks)});
            }
            return records;
        });
        for(const r of boundary)check(r.actual===r.expected,mode+' boundary '+JSON.stringify(r));
        await p.evaluate(()=>{
            window.nearLabelTexts=[];const ctx=document.querySelector('#pw-labels').getContext('2d'),clear=ctx.clearRect,fill=ctx.fillText;
            ctx.clearRect=function(...args){nearLabelTexts.length=0;return clear.apply(this,args);};
            ctx.fillText=function(text,...args){nearLabelTexts.push(text);return fill.call(this,text,...args);};
        });
        for(const[mapId,id,kind]of[['interior/village/inn','innkeeper','npc'],['village','ambient:village:boy','npc'],['village','ambient:village:cat','npc'],['village','door:inn','portal'],['village','longform','portal'],['interior/village/inn','bed','station']]){
            const target=await place(p,mapId,id,kind);await p.clock.runFor(32);
            check((await names(p)).some(s=>s.startsWith(target.name)),mode+' nearby name shown '+id);
            if(kind==='npc'){
                if(mobile)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
                check(await p.locator('#pl-service[open]').isVisible(),mode+' interaction retained '+id);
                await p.getByRole('button',{name:'返回行旅',exact:true}).click();
            }
            await p.screenshot({path:path.join(out,mode+'-'+id.replaceAll(':','-')+'-near.png'),scale:'css'});
            await retreat(p,target.direction,mobile);
            check(!(await names(p)).some(s=>s.startsWith(target.name)),mode+' walking away hides name '+id);
            check(await p.evaluate(()=>PixelWorld.active),mode+' stays on same map during approach');
        }
        await p.screenshot({path:path.join(out,mode+'-away.png'),scale:'css'});
        check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&visualViewport.width===innerWidth),mode+' viewport fits');
        await context.close();
    }
    for(const file of ['index.html','js/pixel-world-renderer.js','js/pixel-world-view.js']){
        const r=await fetch('http://127.0.0.1:8322/'+file),bytes=Buffer.from(await r.arrayBuffer()),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
        check(r.ok&&hash(bytes)===hash(fs.readFileSync(path.resolve(__dirname,'..',file))),'HTTP current '+file);
    }
    check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS nearby names '+results.length+' checks');
}finally{await browser.close();}}
main().catch(e=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({error:String(e),results,errors},null,2));console.error(e);process.exitCode=1;});
