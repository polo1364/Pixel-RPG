'use strict';
// 寵物與隨從：跟隨順暢、待機動作、說話、靠近互動。
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs');
let checks=0;const check=(v,m)=>{assert(v,m);checks++;};
(async()=>{
    const browser=await chromium.launch(),errors=[];
    try{
        const run=async([width,height])=>{
            const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});p.on('pageerror',e=>errors.push(e.message));await fresh(p);
            if(width>600){
                const data=await p.evaluate(()=>{const L=PixelPetLife.data,ids=[...Object.keys(PETS),...Object.keys(ZODIAC_COMPANIONS)],places=[...Object.keys(PixelMapFeatures.HERO),'water','hurt','home'];
                    return {ids,missing:ids.filter(id=>!L.WHO[id]||['idle','walk','touch','win'].some(k=>(L.WHO[id][k]||[]).length<2)||L.WHO[id].acts.some(a=>!L.DURATION[a])),places:places.filter(k=>['lively','calm','proud','cool','machine'].some(v=>!L.PLACE[k]?.[v])),
                        lines:ids.flatMap(id=>['idle','walk','touch','win'].flatMap(k=>L.WHO[id][k]))};});
                check(data.ids.length===24&&!data.missing.length,'二十四隻都有自己的話 '+data.missing);check(!data.places.length,'各地都有台詞 '+data.places);check(new Set(data.lines).size===data.lines.length,'沒有重複台詞');
                const move=await p.evaluate(async()=>{
                    const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),base=D.makeMap(c.get('azure_foothills'),c),map={...base,id:'pet-field',tiles:Array.from({length:40},()=>Array(60).fill('grass')),width:60,height:40,props:[]};
                    const s={player:{hp:9,maxHp:9},pets:{equipped:1,collection:[{baseId:'drake_hatchling',instanceId:1}]},companions:{active:'dog',owned:['dog']}};for(const t of PixelFollowers.party(s))await t.actor.ready;
                    const f=PixelFollowers.createTrail();let x=700,y=500,now=1e3,last=null,jump=0,far=0;
                    for(const [dx,dy,sec] of [[0,0,.5],[1,0,1.5],[-1,0,1.5],[0,1,1],[0,-1,1],[1,0,1],[0,0,3]])for(let i=0;i<sec*60;i++){now+=1000/60;x+=dx*125/60;y+=dy*125/60;const t=f(s,map,{x,y},'right',null,now);if(last)t.forEach((m,k)=>{jump=Math.max(jump,Math.hypot(m.x-last[k][0],m.y-last[k][1]));});last=t.map(m=>[m.x,m.y]);far=Math.max(far,Math.hypot(t[0].x-x,t[0].y-y));}
                    return {jump,far,end:last.map(v=>Math.hypot(v[0]-x,v[1]-y))};});
                check(move.jump<7,'反向走也不瞬移 '+move.jump);check(move.far<130,'不會落後太遠 '+move.far);check(move.end.every(d=>d>25&&d<130),'停下後站在旁邊 '+move.end);
            }
            await p.evaluate(()=>{initPetSystem();initCompanionSystem();gameState.pets.eggs.push({family:'dragon',hatchTime:null,obtainedAt:Date.now()});hatchPetEgg(gameState.pets.eggs.length-1);equipPet(gameState.pets.collection.at(-1).instanceId);gameState.companions.owned.push({id:'dog',level:1,exp:0});equipCompanion('dog');
                window.acts=new Set();const pose=PixelPetLife.pose;PixelPetLife.pose=m=>{if(m.act)acts.add(m.act.type);return pose(m);};PixelTreasure.boxes=()=>[];
                PixelWorld.leave();gameState.pixelWorld={version:1,mapId:'azure_foothills',position:{x:24.5*32,y:15.5*32},facing:'right',spawnId:'village'};PixelWorld.enter();return Promise.all(PixelFollowers.party(gameState).map(m=>m.actor.ready));});
            let first=null;for(let i=0;i<30&&!first;i++){await p.clock.runFor(250);first=await p.evaluate(()=>PixelPetLife.speaking);}
            check(first&&['竹子好高喔！'].includes(first.text),'到新地方會說當地的話 '+JSON.stringify(first));
            check(!(await p.locator('#pw-interact').isHidden())&&/摸/.test(await p.textContent('#pw-interact')),'停下來可以摸');
            const a=await p.textContent('#pw-near');await p.click('#pw-interact');await p.clock.runFor(200);
            check(await p.evaluate(()=>{const s=PixelPetLife.speaking;return PixelPetLife.data.WHO[s.id].touch.includes(s.text);}),'摸了會回應');
            check(await p.textContent('#pw-near')!==a,'輪到另一隻');
            await p.click('#pw-interact');await p.clock.runFor(300);check(await p.locator('#pw-interact').isHidden(),'兩隻都摸過就要等');
            await p.clock.runFor(15000);check(await p.locator('#pw-interact').isHidden(),'一分鐘內不能一直摸');check(await p.evaluate(()=>acts.size>=2),'待機有不同小動作 '+await p.evaluate(()=>[...acts]));
            await p.keyboard.down('ArrowRight');await p.clock.runFor(300);check(await p.locator('#pw-interact').isHidden(),'走路時不顯示摸摸鍵');await p.keyboard.up('ArrowRight');
            await p.evaluate(()=>PixelPetLife.debug.skip(60));await p.clock.runFor(900);check(!(await p.locator('#pw-interact').isHidden()),'隔一分鐘又可以摸');
            await p.close();
        };
        await Promise.all([[1280,760],[390,844]].map(run));
        assert.deepEqual(errors,[]);console.log('PASS pet life',checks,'checks');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
