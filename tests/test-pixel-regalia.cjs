'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out='tmp/regalia';
fs.mkdirSync(out,{recursive:true});
(async()=>{
    const b=await chromium.launch(),errors=[];
    try{
        const page=await b.newPage({viewport:{width:1440,height:900}});
        page.on('pageerror',e=>errors.push(e.message));
        page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
        await fresh(page);await page.clock.resume();
        const result=await page.evaluate(async()=>{
            const player=gameState.player,eq=player.equipment;
            const paths=new Set(),names=new Set(),portraits=new Set(),walks=new Set(),attacks=new Set();
            const probe=document.createElement('canvas');probe.width=248;probe.height=140;
            const ctx=probe.getContext('2d');
            async function capture(draw,set){
                ctx.clearRect(0,0,248,140);
                for(let i=0;i<120;i++){
                    if(draw()){set.add(probe.toDataURL());return;}
                    await new Promise(resolve=>setTimeout(resolve,16));
                }
                throw Error('failed to draw '+player.class);
            }
            const cv=document.createElement('canvas');
            cv.width=1910;cv.height=1850;
            const c=cv.getContext('2d');
            c.fillStyle='#0c1924';c.fillRect(0,0,cv.width,cv.height);
            c.textAlign='center';c.fillStyle='#f7db93';c.font='bold 22px sans-serif';
            const classes=Object.values(PixelCharacterArt.catalog);
            const regions=RegionWorldSystem.regions;
            const drops=REGIONS.map(region=>[
                createWeightedRegularEquipment(region,'rare',()=>.25,{type:'weapon',name:'青鋒短劍',handedness:'one_hand'}),
                createWeightedRegularEquipment(region,'rare',()=>.25,{type:'shield',name:'木紋圓盾',handedness:'off_hand'})
            ]);
            if(PixelRegalia.look({type:'head',region:regions[0].name})||PixelRegalia.look({type:'weapon',region:'unknown'}))throw Error('unexpected skin');
            for(const [j,role] of PixelRegalia.roles.entries()){
                const cls=classes.find(a=>a.id===role).name;
                player.class=cls;
                c.fillText(cls,60,148+j*200);
                for(const [i,region] of regions.entries()){
                    const x=200+i*180,y=45+j*200;
                    if(!j)c.fillText(region.name,x,32);
                    const [main,off]=drops[i];
                    if(main.region!==region.name||off.region!==region.name)throw Error('drop region '+region.name);
                    eq.weapon=main;eq.offhand=off;
                    for(const item of [main,off]){
                        const skin=PixelRegalia.look(item),path=PixelUIArt.itemPath(item);
                        if(path!==skin.path||!path.endsWith('/'+region.id+'/'+role+'-'+item.type+'.webp'))throw Error(path);
                        const image=new Image();image.src=PixelUIArt.imageURL(path);await image.decode();
                        paths.add(path);names.add(skin.name);
                    }
                    const img=new Image();await PixelWardrobe.portrait(img,cls);await img.decode();
                    await capture(()=>PixelWardrobe.walk(ctx,cls,90,100,'down',0,false),walks);
                    await capture(()=>PixelWardrobe.battle(ctx,cls,role==='sword'?5:3,82,126,94),attacks);
                    const w=192*img.naturalWidth/img.naturalHeight;
                    c.drawImage(img,x-w/2,y,w,192);
                    const small=document.createElement('canvas');small.width=small.height=64;
                    small.getContext('2d').drawImage(img,0,0,64,64);portraits.add(small.toDataURL());
                }
            }
            if(PixelRegalia.look({region:'初入仙途',type:'shield'}).origin!==regions[0].name)throw Error('legacy origin');
            if(PixelRegalia.look({regionId:regions[9].id,type:'weapon'}).origin!==regions[9].name)throw Error('id origin');
            eq.weapon=drops[0][0];eq.offhand=drops[9][1];
            eq.weapon.enhance=12;eq.offhand.enhance=9;
            if(PixelRegalia.look(eq.weapon).origin!==regions[0].name||PixelRegalia.look(eq.offhand).origin!==regions[9].name)throw Error('mixed origin');
            PixelJourney.open('character');
            return {counts:[paths.size,names.size,portraits.size,walks.size,attacks.size],pic:cv.toDataURL()};
        });
        console.log(result.counts);
        assert.deepEqual(result.counts,[180,180,90,90,90]);
        fs.writeFileSync(out+'/collection.png',Buffer.from(result.pic.split(',')[1],'base64'));
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            await page.setViewportSize({width,height});
            await page.evaluate(()=>PixelJourney.refresh());
            await page.waitForSelector('.pj-loadout img[data-wardrobe]',{state:'attached'});
            await page.waitForTimeout(200);
            const clipped=await page.locator('[data-equipment-slot=weapon] strong,[data-equipment-slot=offhand] strong').evaluateAll(list=>
                list.some(n=>n.clientWidth>0&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)));
            assert(!clipped,'visible hand labels fit at '+width);
            const src=await page.locator('.pj-slots [data-equipment-slot] img').evaluateAll(imgs=>imgs.filter(i=>i.src.includes('/regalia/')).map(i=>i.src));
            assert(src.some(p=>p.includes('azure_foothills/sword-weapon')));
            assert(src.some(p=>p.includes('chaos_sea/sword-shield')));
            assert.equal(await page.locator('[data-equipment-slot=weapon] strong').textContent(),'翠竹飛仙劍');
            assert.equal(await page.locator('[data-equipment-slot=offhand] strong').textContent(),'淵瞳劍陣輪');
            await page.screenshot({path:out+'/mixed-'+width+'.png'});
        }
        assert.deepEqual(errors,[]);
    }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
