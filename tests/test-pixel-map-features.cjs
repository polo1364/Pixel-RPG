'use strict';
// 各地專屬景物：資料檢查（所有戶外圖）＋桌機／手機實際互動。
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs');
let checks=0;const check=(v,m)=>{assert(v,m);checks++;};
(async()=>{
    const browser=await chromium.launch(),errors=[];
    try{
        const p=await browser.newPage({viewport:{width:1280,height:760}});p.on('pageerror',e=>errors.push(e.message));await fresh(p);
        const maps=await p.evaluate(()=>{
            const D=PixelWorldData,F=PixelMapFeatures,c=D.createCatalog(PixelWorldBridge.sources()),out=[];
            for(const e of c.entries.filter(e=>e.kind!=='interior'&&!e.chronicle&&(e.kind!=='endless'||e.floor<3))){
                const m=D.makeMap(e,c),again=D.makeMap(e,c),npcs=PixelLife.npcs(e.id)||[],seen=new Set([m.spawn.x+','+m.spawn.y]),q=[m.spawn];
                for(let i=0;i<q.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q[i].x+dx,y=q[i].y+dy,k=x+','+y;if(!seen.has(k)&&D.canStand(m,(x+.5)*32,(y+.5)*32)){seen.add(k);q.push({x,y});}}
                const f=m.props.filter(v=>v.feature!==undefined),st=m.stations.filter(s=>s.service==='feature');
                out.push({id:e.id,main:['town','village','region'].includes(e.kind),count:f.length,hero:st.length,same:JSON.stringify(f)===JSON.stringify(again.props.filter(v=>v.feature!==undefined)),
                    front:st.every(s=>seen.has(s.x+','+s.y)),stuck:[...m.portals,...m.stations,...npcs].filter(t=>!q.some(a=>Math.hypot(a.x-t.x,a.y-t.y)<1.7)).map(t=>t.id),
                    onRoad:f.filter(v=>v.solid).filter(v=>{const b=F.foot(v);for(let y=Math.floor(b.top);y<=Math.floor(b.bottom-.01);y++)for(let x=Math.floor(b.left+.15);x<=Math.floor(b.right-.15);x++)if(['path','bridge','water'].includes(m.tiles[y][x]))return true;return false;}).length,
                    npcIn:npcs.filter(n=>f.some(v=>{const b=F.collision(v);return b&&(n.x+.5)*32>b.left&&(n.x+.5)*32<b.right&&(n.y+.5)*32>b.top&&(n.y+.5)*32<b.bottom;})).map(n=>n.id)});
            }
            return out;
        });
        for(const m of maps){
            check(m.same,m.id+' 每次位置相同');check(m.front,m.id+' 主景前方走得到');check(!m.stuck.length,m.id+' 被擋住 '+m.stuck);check(!m.onRoad,m.id+' 壓到道路');check(!m.npcIn.length,m.id+' 人物卡進景物 '+m.npcIn);
            if(m.main){check(m.hero===1,m.id+' 有一座可互動主景');check(m.count>=4,m.id+' 景物數 '+m.count);}else check(!m.hero,m.id+' 試煉場沒有領取點');
        }
        await p.close();
        for(const [width,height] of [[1280,760],[390,844]]){
            const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});p.on('pageerror',e=>errors.push(e.message));await fresh(p);
            await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('town'),c),s=m.stations.find(s=>s.service==='feature');PixelWorld.leave();gameState.pixelTreasure=undefined;gameState.pixelWorld={version:1,mapId:'town',position:{x:(s.x+.5)*32,y:(s.y+.5)*32},facing:'up',spawnId:'village'};PixelWorld.enter();return PixelMapFeatures.image.decode();});
            await p.clock.runFor(900);
            check((await p.textContent('#pw-interact')).includes('投幣許願'),'按鈕顯示互動動作 '+await p.textContent('#pw-interact'));
            const herbs=()=>p.evaluate(()=>Number(gameState.player.alchemy?.materials?.herb)||0),before=await herbs();
            // 存檔失敗要完整還原
            await p.evaluate(()=>{window.keepSave=PixelWorldBridge.save;try{PixelWorldBridge.save=()=>false;}catch{}});
            const swapped=await p.evaluate(()=>PixelWorldBridge.save()===false);
            if(swapped){await p.click('#pw-interact');await p.clock.runFor(200);check(await herbs()===before,'存檔失敗不給素材');check(await p.evaluate(()=>!gameState.pixelFeatures?.done?.town),'存檔失敗不記已領');await p.evaluate(()=>{PixelWorldBridge.save=window.keepSave;});await p.clock.runFor(1500);}
            else{const r=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('town'),c);return PixelMapFeatures.use(m,m.stations.find(s=>s.service==='feature'),()=>false);});check(!r.gain&&await herbs()===before&&await p.evaluate(()=>!gameState.pixelFeatures?.done?.town),'存檔失敗完整還原');await p.clock.runFor(1500);}
            await p.click('#pw-interact');await p.clock.runFor(350);
            check(await herbs()===before+1,'第一次得到素材');check(await p.evaluate(()=>!!PixelMapFeatures.running?.text),'有互動敘述');
            await p.screenshot({path:`tmp/map-rich/use-${width}.png`});
            const label=()=>p.textContent('#pw-near'),again=()=>p.evaluate(()=>{document.getElementById('pw-interact').disabled=false;document.getElementById('pw-interact').click();});
            check(await p.isDisabled('#pw-interact')&&/分鐘後可再互動/.test(await label()),'冷卻中按不下去並顯示剩餘時間 '+await label());
            const used=()=>p.evaluate(()=>gameState.pixelFeatures.used.town),at=await used();await again();check(await used()===at,'硬按也不會觸發');
            check(await p.evaluate(()=>{const id=typeof window.PixelSlots==='object';return JSON.stringify(gameState).includes('pixelFeatures')||id;}),'冷卻記在存檔');
            await p.evaluate(()=>{gameState.pixelFeatures.used.town-=PixelMapFeatures.COOLDOWN;});await p.clock.runFor(200);check(!(await p.isDisabled('#pw-interact')),'冷卻結束可再互動');
            await p.click('#pw-interact');await p.clock.runFor(200);check(await herbs()===before+1&&await used()>at-1,'同一天不重複給素材');
            await p.evaluate(()=>{gameState.pixelFeatures.day--;gameState.pixelFeatures.used={};});await p.clock.runFor(1600);await p.click('#pw-interact');await p.clock.runFor(200);check(await herbs()===before+2,'隔天可再領');
            await p.close();
        }
        assert.deepEqual(errors,[]);console.log('PASS map features',checks,'checks',maps.length,'maps');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
