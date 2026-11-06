'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../tmp/village-designs-qa');fs.mkdirSync(out,{recursive:true});
(async()=>{
    const browser=await chromium.launch(),errors=[];
    try{
        const page=await browser.newPage({viewport:{width:1440,height:900}});
        page.on('pageerror',e=>errors.push(e.stack||e.message));
        await page.goto('http://127.0.0.1:8322/index.html',{waitUntil:'load'});
        await page.waitForFunction(()=>window.PixelVillageDesigns&&window.PixelWorldRenderer);
        await page.waitForFunction(()=>PixelWorldRenderer.interiorProps.complete&&PixelWorldRenderer.interiorProps.naturalWidth
            &&PixelWorldRenderer.interiorTiles.complete&&PixelWorldRenderer.interiorTiles.naturalWidth
            &&PixelWorldRenderer.lifeProps.complete&&PixelWorldRenderer.lifeProps.naturalWidth);
        const samples=[];
        for(const keys of [['village','town'],['ore_stream','red_maple'],['lantern_ferry','listening_cloud'],['star_ford','returning_tide']]){
            const data=await page.evaluate(async keys=>{
                const V=PixelVillageDesigns,D=PixelWorldData,R=PixelWorldRenderer,c=D.createCatalog(PixelWorldBridge.sources());
                const host=document.createElement('main');host.id='village-proof';
                host.style.cssText='position:relative;z-index:999999;background:#26242c;color:#eee;padding:20px;min-height:100vh;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;font-family:Microsoft JhengHei,sans-serif';
                document.getElementById('village-proof')?.remove();
                for(const child of document.body.children)child.style.display='none';
                document.body.className='';
                document.body.style.cssText='margin:0;width:100%;height:auto;display:block;overflow:auto;background:#26242c';document.body.appendChild(host);
                window.scrollTo(0,0);
                const rows=[];
                for(const key of keys){const settlement=V.settlements.find(s=>s.key===key);
                    for(const group of V.artGroups){const b=V.buildingFor(settlement.mapId,group),m=D.makeMap(c.get(b.roomId),c);
                        const card=document.createElement('section'),h=document.createElement('h3'),desc=document.createElement('p'),canvas=document.createElement('canvas');
                        card.style.cssText='background:#35313b;border:1px solid #7e747f;border-radius:8px;padding:8px';
                        h.textContent=settlement.name+' · '+V.labels[group];h.style.cssText='margin:0 0 8px;font-size:16px';
                        desc.textContent=b.layout.description;desc.style.cssText='margin:6px 0 0;font-size:12px;min-height:34px';
                        canvas.width=m.width*32;canvas.height=m.height*32;canvas.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated';
                        card.append(h,canvas,desc);host.appendChild(card);
                        const npcs=PixelNPCData.forMap(m,D.canStand),position={x:(m.spawn.x+.5)*32,y:(m.spawn.y+.5)*32},ground=R.createGround(m);
                        rows.push({b,m,npcs,position,ground,canvas});
                    }
                }
                const images=[...new Set(rows.flatMap(r=>r.npcs.map(n=>n.art)))];
                await Promise.all(images.map(async src=>{const image=new Image();image.src=src;await image.decode();}));
                const render=()=>{for(const r of rows)R.draw(r.canvas.getContext('2d'),r.m,r.ground,r.position,
                    {width:r.canvas.width,height:r.canvas.height},{npcs:r.npcs,className:c.sources.classes[0],facing:'up'});};
                render();await new Promise(resolve=>setTimeout(resolve,150));render();
                return rows.map(r=>({roomId:r.b.roomId,furniture:r.m.props.length,actor:r.b.actor,spawn:r.m.spawn,
                    actorPlaced:r.npcs.some(n=>n.serviceGroup===r.b.serviceGroup)}));
            },keys);
            samples.push(...data);
            await page.screenshot({path:path.join(out,keys.join('-')+'-rooms.png'),fullPage:true});
        }
        assert.equal(samples.length,72);assert.ok(samples.every(s=>s.furniture>=5),'role-specific furniture counts');
        assert.equal(errors.length,0,errors.join('\n'));
        fs.writeFileSync(path.join(out,'render-results.json'),JSON.stringify({rooms:samples.length,samples,errors},null,2));
        console.log('PASS village actual renderer: 72 rooms across four browser screenshots; no page errors');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
