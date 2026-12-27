'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/basin-qa');fs.mkdirSync(out,{recursive:true});
const results=[],errors=[];function check(value,label){assert.ok(value,label);results.push(label);}
(async()=>{const browser=await chromium.launch();try{
    for(const [mode,width,height]of [['desktop',1440,900],['mobile',390,844]]){
        const context=await browser.newContext({viewport:{width,height},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
        await p.goto('http://127.0.0.1:8322');if(await p.locator('#po-film-skip').isVisible())await p.click('#po-film-skip');
        await p.click('#new-game-btn');await p.fill('#character-name','水盆驗收');await require('./pixel-pager-helpers.cjs').pickClass(p,'護法真君');await p.click('#confirm-character-btn');await p.getByText('方案一',{exact:true}).click();await p.click('#confirm-skill-btn');await p.waitForFunction(()=>PixelWorld.active&&PixelWorldRenderer.basin.complete&&PixelWorldRenderer.basin.naturalWidth>0);
        const records=await p.evaluate(()=>{
            const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),records=[];
            for(const settlement of PixelVillageDesigns.settlements)for(const building of settlement.buildings){
                const map=D.makeMap(c.get(building.roomId),c);
                for(const prop of map.props.filter(p=>p.furniture==='basin')){
                    const canvas=document.createElement('canvas');canvas.width=480;canvas.height=320;const ctx=canvas.getContext('2d'),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx);let drawn=null,placeholder=false;
                    ctx.drawImage=(image,...args)=>{if(args.length===8&&Math.abs(args[0]/args[2]-7/1715)<1e-6&&Math.abs(args[1]/args[3]-150/611)<1e-6)drawn=args;draw(image,...args);};
                    ctx.fillRect=(...args)=>{if(ctx.fillStyle==='#456d7b'||ctx.fillStyle==='#b0ced2')placeholder=true;fill(...args);};
                    const before=JSON.stringify(map);PixelWorldRenderer.draw(ctx,{...map,props:[prop]},PixelWorldRenderer.createGround(map),{x:(prop.x+.5)*32,y:(prop.y+.5)*32},{width:480,height:320},{className:gameState.player.class});
                    records.push({mapId:map.id,settlement:settlement.key,drawn,placeholder,unchanged:before===JSON.stringify(map),maxWidth:prop.w*32,maxHeight:prop.h*32*.8});
                }
            }
            return records;
        });
        check(new Set(records.map(r=>r.settlement)).size===8,mode+' all eight settlements covered');
        for(const r of records){
            check(r.drawn&&!r.placeholder,mode+' '+r.mapId+' bitmap replaces placeholder');
            check(Math.abs(r.drawn[6]/r.drawn[7]-1715/611)<.001&&r.drawn[6]<=r.maxWidth&&r.drawn[7]<=r.maxHeight,mode+' '+r.mapId+' uniform scale within footprint');
            check(r.unchanged,mode+' '+r.mapId+' layout and collision unchanged');
        }
        await p.evaluate(()=>{
            PixelWorld.leave();const b=PixelVillageDesigns.buildingFor('village','herbs'),D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get(b.roomId),c),n=m.props.find(p=>p.furniture==='basin');
            const position=[[0,3],[0,2],[3,1],[-3,1]].map(([dx,dy])=>({x:(n.x+dx+.5)*32,y:(n.y+dy+.5)*32})).find(p=>D.canStand(m,p.x,p.y));
            gameState.pixelWorld={version:1,mapId:b.roomId,position,facing:'up'};PixelWorld.enter();
        });
        await p.screenshot({path:path.join(out,mode+'-herbs-basin.png')});
        check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode+' no horizontal overflow');
        await context.close();
    }
    check(!errors.length,'no browser errors '+errors.join('; '));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks:results.length,results,errors},null,2));console.log('PASS basin browser '+results.length+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
