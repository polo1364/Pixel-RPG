// Weather errands: rules first, then both errands played through on the real map. SHOTS=dir keeps pictures.
// Arguments pick a part: [desktop|phone] [tracks|drum|lamps|letters|embers|stars|blossoms|souls|bottles].
const assert=require('node:assert/strict'),S=require('../js/pixel-weather-quest-system.js');
let checks=0;const ok=(v,label)=>{checks++;assert.ok(v,label);};
const LATER=['lamps','letters','embers','stars','blossoms','souls','bottles'];
const DAY=864e5,now=Date.UTC(2027,0,5,4);
{
    const s={player:{level:40,expToNext:1000}},snow={weather:'snow'};
    ok(!S.apply(s,{type:'accept',id:'tracks',weather:'clear'},now)&&!s.pixelWeatherQuests,'needs its weather');
    ok(S.action(s,'dugui','celestial_expanse','blizzard',now).type==='accept','a blizzard counts as snow');
    ok(S.action(s,'dugui','town','snow',now)===null&&S.action(s,'axing','nine_heavens_domain','snow',now)===null,'right place and right weather only');
    ok(S.apply(s,{type:'accept',id:'tracks',...snow},now)&&!S.apply(s,{type:'accept',id:'tracks',...snow},now),'accept once');
    ok(!S.apply(s,{type:'claim',id:'tracks'},now)&&!S.apply(s,{type:'step',id:'tracks',step:1},now),'no skipping');
    for(let i=0;i<3;i++)ok(S.apply(s,{type:'step',id:'tracks',step:i},now+DAY),'step '+i+' survives the night');
    ok(S.action(s,'dugui','celestial_expanse','clear',now+DAY).type==='claim','can report under a clear sky');
    ok(S.reward(s,'tracks').keepsake&&S.apply(s,{type:'claim',id:'tracks'},now+DAY)&&!S.reward(s,'tracks').keepsake,'keepsake once');
    ok(!S.apply(s,{type:'claim',id:'tracks'},now+DAY)&&!S.action(s,'dugui','celestial_expanse','snow',now+DAY),'once a day');
    ok(S.action(s,'dugui','celestial_expanse','snow',now+2*DAY).type==='accept','again the next day');
    s.pixelWeatherQuests.done=['tracks','tracks','drum'];ok(!S.action(s,'axing','nine_heavens_domain','blizzard',now+DAY),'three a day in all');
    for(const bad of[null,7,{active:5,done:{},total:[],keepsakes:'x'},{active:{tracks:{step:'x'}}}])ok(S.view({pixelWeatherQuests:bad},'tracks',now).step===0,'damaged records read as empty');
    const low=S.reward({player:{level:1,expToNext:100}},'drum'),high=S.reward({player:{level:150,expToNext:1e12}},'drum');
    ok(low.exp<=50&&high.gold>low.gold&&high.exp<=1e12*.04&&high.count===4,'rewards follow the level');
    ok(Object.values(S.QUESTS).every(q=>q.goals.length===q.steps&&q.memento&&q.material&&q.report)&&new Set(Object.values(S.QUESTS).map(q=>q.map)).size===9,'nine errands, one to a map');
    for(const [id,q]of Object.entries(S.QUESTS)){const e={player:{level:60,expToNext:9000}};ok(S.apply(e,{type:'accept',id,weather:q.weather[0]},now),id+' accepts');for(let i=0;i<q.steps;i++)S.apply(e,{type:'step',id,step:i},now);ok(S.view(e,id,now).ready&&S.apply(e,{type:'claim',id},now)&&S.view(e,id,now).keepsake,id+' finishes');}
    // A comparator that draws random numbers gave the same seed different places from one visit to the next.
    ok(!/\.sort\(\(\)\s*=>/.test(require('fs').readFileSync(__dirname+'/../js/pixel-weather-quest-system.js','utf8')),'places never depend on a random comparator');
    ok(S.gusting(0)&&!S.gusting(3)&&S.ashore(0)&&!S.ashore(2),'wind and waves');
    ok(S.good(0)&&S.good(S.PERIOD-.2)&&!S.good(S.PERIOD/2),'drum timing');
}
// One painted frame per tenth of a second: bursts of dozens of frames can bring a software-rendered browser down.
const {chromium}=require('playwright'),{fresh}=require('./test-pixel-story.cjs'),fs=require('fs');
async function play(browser,mode,size){try{await through(browser,mode,size);}catch(e){if(process.env.SHOTS)for(const c of browser.contexts())for(const p of c.pages())await p.screenshot({path:process.env.SHOTS+'/fail-'+mode+'.png'}).catch(()=>{});throw e;}}
async function through(browser,mode,size){
    const context=await browser.newContext({viewport:size,hasTouch:mode==='phone',isMobile:mode==='phone'}),p=await context.newPage(),errors=[];p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
    await fresh(p);const shot=async n=>process.env.SHOTS&&p.screenshot({path:`${process.env.SHOTS}/${mode}-${n}.png`});
    await p.evaluate(()=>{const W=PixelWeather;window.sky='clear';window.PixelWeather={...W,scene:()=>({period:'day',weather:sky,next:null,mix:0,until:Date.now()+9e5,force:1,rainbow:0}),cover:()=>/snow|bliz/.test(sky)?.95:0,litter:()=>({kind:null,amount:0}),label:id=>W.name(sky,id)};PixelTreasure.boxes=()=>[];PixelNpcPatrol.setEnabled(false);
        // Wandering animals would take the button in the moments when an errand has nothing to press.
        const folk=PixelLife.npcs;PixelLife.npcs=m=>/^village/.test(m)?folk(m):folk(m).filter(n=>!n.id.startsWith('ambient:'));gameState.player.ap=0;gameState.player.level=150;
        window.go=(id,x,y)=>{gameState.player.ap=0;gameState.apRegenTime=Date.now();PixelJourney.close();PixelLife.close();PixelWorld.leave();gameState.pixelWorld={version:1,mapId:id,position:{x,y},facing:'down'};PixelWorld.enter();};
        window.beside=n=>{const v=PixelLife.npcs(gameState.pixelWorld.mapId||PixelWorld.getSnapshot().mapId).find(k=>k.id===n);const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),id=PixelWorld.getSnapshot().mapId,m=D.makeMap(c.get(id),c);for(const[dx,dy]of[[0,34],[34,0],[-34,0],[0,-34]]){const x=(v.x+.5)*32+dx,y=(v.y+.5)*32+dy;if(D.canStand(m,x,y))return go(id,x,y);}};});
    const run=async ms=>{for(let t=0;t<ms;t+=100)await p.clock.fastForward(100);};
    const view=id=>p.evaluate(id=>PixelWeatherQuestSystem.view(gameState,id),id);
    const press=async()=>{await run(200);await p.locator('#pw-interact').click();await run(120);};
    const talk=async(npc,word,last)=>{await p.evaluate(n=>beside(n),npc);await run(300);const w=await p.evaluate(()=>PixelWorld.getSnapshot());ok(w.nearNpc===npc,mode+' stands beside '+npc+' '+JSON.stringify([w.position,w.nearNpc,w.menuOpen]));await press();for(let i=0;i<4&&await p.getByRole('button',{name:'繼續交談',exact:true}).count();i++)await p.getByRole('button',{name:'繼續交談',exact:true}).click();await p.getByRole('button',{name:new RegExp(word)}).first().click();await run(100);await p.getByRole('button',{name:'繼續',exact:true}).click();await shot(npc+'-'+last);await p.getByRole('button',{name:last,exact:true}).click();await run(100);};
    const word=mode==='phone'?'雪中足跡':'支線 · 雪中足跡';
    const part=process.argv[3];
    // ---- the seven later errands
    async function later(id){
        const q=S.QUESTS[id],title=(mode==='phone'?'':'支線 · ')+q.title,step=async()=>(await view(id)).step,xy=c=>[(c[0]+.5)*32,(c[1]+.5)*32];
        const put=async(c,dy=0)=>{await p.evaluate(([m,x,y])=>go(m,x,y),[q.map,xy(c)[0],xy(c)[1]+dy]);await run(300);};
        const look=()=>p.evaluate(()=>{const t=PixelWeatherQuests.trip,w=PixelWorld.getSnapshot();return {p:JSON.parse(JSON.stringify(t.p)),now:performance.now()/1000,at:w.position,verb:document.querySelector('#pw-interact').textContent};});
        const tap=async()=>{await p.evaluate(()=>document.querySelector('#pw-interact').click());await run(100);};
        // Walks a line at the ordinary pace, through the game's own movement.
        const walk=async(line,speed=1)=>{await p.evaluate(([line,speed])=>{const D=PixelWorldData,W=PixelWeatherQuestSystem;window.move0||=D.move;const total=W.lengthOf(line);let d=0;window.walked=false;D.move=(m,at,dir,sec)=>{if(sec>=.02)d=Math.min(total,d+sec*125*speed);if(d>=total)window.walked=true;const n=W.along(line,d);return {x:n.x,y:n.y};};},[line,speed]);
            await p.keyboard.down('ArrowDown');for(let i=0;i<260&&!await p.evaluate(()=>walked);i++)await run(100);await p.keyboard.up('ArrowDown');await p.evaluate(()=>{PixelWorldData.move=move0;});await run(100);};
        // 整套連跑時一天只能做三件；每件之間清掉當日次數，等於換了一天。
        if(!part)await p.evaluate(()=>{if(gameState.pixelWeatherQuests)gameState.pixelWeatherQuests.done=[];});
        await p.evaluate(([m,w])=>{sky=w;go(m,400,400);},[q.map,q.weather[0]]);await run(300);
        ok(await p.evaluate(([m,g])=>PixelQuestMarkers.forMap(gameState,m)[g]?.some(k=>k.kind==='weather'),[q.map,q.giver]),mode+' '+id+' mark');
        await talk(q.giver,title,'答應幫忙');ok((await view(id)).accepted,mode+' '+id+' accepted');
        const plan=id==='stars'?null:await p.evaluate(id=>{const D=PixelWorldData,W=PixelWeatherQuestSystem,c=D.createCatalog(PixelWorldBridge.sources()),l=W.layout(D,D.makeMap(c.get(W.QUESTS[id].map),c),id,W.view(gameState,id).seed);return l;},id);
        if(id==='lamps'){
            await put(q.from);await run(700);await shot(id+'-bell');
            for(let i=0;i<3;i++){await put(plan.stages[i].cell,24);if(!i)await shot(id+'-dark');await tap();ok(await step()===i+1,mode+' lamp '+i);await run(500);await shot(id+i);}
            await run(3500);await shot(id+'-home');
        }
        if(id==='letters')for(let i=0;i<3;i++){
            const until=async(want)=>{for(let k=0;k<60&&await p.evaluate(w=>{const n=performance.now()/1000,G=PixelWeatherQuestSystem.gusting;return !(G(n)===w&&G(n+1.5)===w&&G(n+.75)===w);},want);k++)await run(100);};
            await until(true);await put(plan.stages[i].rests[0],20);const flown=await look();ok(flown.p.hops>=1,mode+' the wind takes the letter '+i);await tap();ok(await step()===i,mode+' nothing to pick up in the wind');await run(200);await shot(id+'-fly'+i);
            await until(false);await put(plan.stages[i].rests[0],20);if(i===1)await shot(id+'-still');await tap();ok(await step()===i+1,mode+' letter '+i);await run(400);await shot(id+i);
        }
        if(id==='embers')for(let i=0;i<3;i++){
            await put(plan.stages[i].cell,20);if(!i)await shot(id+'-spot');await tap();ok((await look()).p.held,mode+' ember in hand '+i);
            if(!i){await run((await look()).p.held.life*1000+400);ok(!(await look()).p.held&&await step()===0,mode+' a slow ember goes cold');await shot(id+'-cold');await tap();}
            if(!i){
                const before=(await look()).p.held.left;await p.evaluate(()=>{window.fight=PixelBattle;window.PixelBattle=new Proxy(fight,{get:(t,k)=>k==='active'?true:t[k]});});await run(5000);
                ok(Math.abs((await look()).p.held.left-before)<.25,mode+' an ember waits while a battle is on');await p.evaluate(()=>{window.PixelBattle=fight;});
            }
            await walk(plan.stages[i].carry);const l=await look();ok(l.p.held&&l.p.held.left/l.p.held.life>.12,mode+' an ordinary walk is quick enough '+i+' '+JSON.stringify(l.p.held));await shot(id+'-carry'+i);await tap();ok(await step()===i+1,mode+' forge '+i);await run(400);await shot(id+i);
        }
        if(id==='stars'){
            // A star that lands beside someone can still be caught.
            await p.evaluate(()=>go('stellar_road',343,576));await run(300);const beside=await p.evaluate(()=>PixelWorld.getSnapshot().nearNpc);
            await p.evaluate(()=>{const n=performance.now()/1000,w=PixelWorld.getSnapshot().position;PixelWeatherQuests.trip.p.star={x:w.x,y:w.y,at:n,land:n+9,done:null};});await run(200);ok(beside&&(await look()).verb.includes('接星'),mode+' a star beside someone keeps the button');
            await put([12,20]);let early=false,got=0;
            for(let i=0;i<30&&!(await view(id)).ready;i++){
                let l=await look();for(let k=0;k<40&&!(l.p.star&&!l.p.star.done&&l.p.star.land-l.now>2.4);k++){await run(100);l=await look();}
                await walk([l.at,{x:l.p.star.x,y:l.p.star.y}]);l=await look();
                if(!early){early=true;await shot(id+'-ring');await tap();ok(!(await look()).p.star.done,mode+' too early');}
                for(let k=0;k<30&&l.p.star.land-l.now>.45;k++){await run(100);l=await look();}
                await tap();l=await look();if(l.p.star?.done==='caught'||(await view(id)).ready){got++;await run(200);if(got<3)await shot(id+'-caught'+got);}
            }
            ok((await view(id)).ready&&got===6,mode+' six stars '+got);
        }
        if(id==='blossoms'){
            for(let i=0;i<3;i++){const wrong=plan.stages[i].heaps.find(h=>h.kind!==i),right=plan.stages[i].heaps.find(h=>h.kind===i);
                await put(wrong.cell,24);if(!i)await shot(id+'-heap');await tap();ok(await step()===i,mode+' wrong blossom '+i);await run(300);await shot(id+'-wrong'+i);await put(right.cell,24);await tap();ok(await step()===i+1,mode+' blossom '+i);await run(300);await shot(id+i);}
            await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('grand_void_court'),c);for(let r=20;r<50;r+=4)for(let a=0;a<12;a++){const x=33.5*32+Math.cos(a/6*Math.PI)*r,y=13.5*32+Math.sin(a/6*Math.PI)*r;if(D.canStand(m,x,y))return go('grand_void_court',x,y);}});await run(300);await shot(id+'-tray');await tap();ok((await view(id)).ready,mode+' furnace');await run(900);await shot(id+'-smoke');
            await p.evaluate(()=>{gameState.pixelWeatherQuests.keepsakes=Object.keys(PixelWeatherQuestSystem.QUESTS).filter(k=>k!=='blossoms');gameState.titles.claimable=gameState.titles.claimable.filter(t=>t!=='sky_watcher');});
        }
        if(id==='souls')for(let i=0;i<3;i++){
            await put(plan.stages[i].cell,26);if(!i)await shot(id+'-spot');await tap();ok((await look()).p.led,mode+' soul follows '+i);
            if(!i){await walk(plan.stages[i].carry,2.4);ok((await look()).p.led.lost,mode+' too fast loses it');await shot(id+'-lost');await put(plan.stages[i].cell,26);await tap();}
            await walk(plan.stages[i].carry);await shot(id+'-walk'+i);await run(3000);await tap();ok(await step()===i+1,mode+' soul crosses '+i+' '+JSON.stringify((await look()).p));await run(500);await shot(id+i);
        }
        if(id==='bottles')for(let i=0;i<3;i++){
            await put(plan.stages[i].cell);for(const want of[false,true]){for(let k=0;k<50&&await p.evaluate(w=>PixelWeatherQuestSystem.ashore(performance.now()/1000)!==w,want);k++)await run(100);if(!i)await shot(id+(want?'-near':'-far'));await tap();ok(await step()===i+(want?1:0),mode+' bottle '+i+want);}
            await run(400);await shot(id+i);
        }
        ok((await view(id)).ready,mode+' '+id+' ready');await p.evaluate(()=>{sky='clear';});
        const gold=await p.evaluate(()=>gameState.player.gold),due=await p.evaluate(id=>PixelWeatherQuestSystem.reward(gameState,id),id);
        await talk(q.giver,title,'收下謝禮');await shot(id+'-reward');
        ok(await p.evaluate(()=>gameState.player.gold)===gold+due.gold&&(await view(id)).keepsake&&(await view(id)).done,mode+' '+id+' paid once');
        if(id==='blossoms')ok(await p.evaluate(()=>gameState.titles.claimable.includes('sky_watcher')),mode+' nine keepsakes earn the title');
    }
    // ---- footprints
    if(!part||part==='tracks'){
    await p.evaluate(()=>go('celestial_expanse',370,560));await run(600);
    ok(await p.evaluate(()=>!PixelQuestMarkers.forMap(gameState,'celestial_expanse').dugui?.some(m=>m.kind==='weather')),mode+' no mark under a clear sky');
    await p.evaluate(()=>{sky='snow';});await run(1200);
    ok(await p.evaluate(()=>PixelQuestMarkers.forMap(gameState,'celestial_expanse').dugui.some(m=>m.kind==='weather'&&m.symbol==='!')),mode+' mark appears with the snow');await shot('mark');
    await talk('dugui',word,'答應幫忙');ok((await view('tracks')).accepted,mode+' accepted');await shot('accepted');
    await p.evaluate(()=>go('celestial_expanse',370,560));await run(900);await shot('trail');
    ok(await p.evaluate(()=>!document.querySelector('#pw-sidequest').hidden&&document.querySelector('#pw-sidequest').textContent.includes('雪中足跡')),mode+' tracker');
    const plan=await p.evaluate(()=>{const D=PixelWorldData,c=D.createCatalog(PixelWorldBridge.sources()),m=D.makeMap(c.get('celestial_expanse'),c),r=PixelWeatherQuestSystem.search(D,m,PixelWeatherQuestSystem.view(gameState,'tracks').seed);return r.stages.map(s=>({cell:s.cell,decoy:s.decoy?.cell,line:s.line}));});
    for(let i=0;i<3;i++){
        const at=c=>[(c[0]+.5)*32,(c[1]+.5)*32];
        if(plan[i].decoy){await p.evaluate(([x,y])=>go('celestial_expanse',x,y),at(plan[i].decoy));await run(400);if(i===1)await shot('birds');await press();ok((await view('tracks')).step===i,mode+' bird tracks lead nowhere '+i);await run(300);if(i===1)await shot('decoy');}
        await p.evaluate(([x,y])=>go('celestial_expanse',x,y),[at(plan[i].cell)[0],at(plan[i].cell)[1]+(i===2?26:0)]);await run(500);await shot('spot'+i);
        if(i===0){await p.evaluate(()=>{window.keep=persistGameSnapshot;persistGameSnapshot=()=>false;});await press();ok((await view('tracks')).step===0,mode+' failed save takes the step back');await p.evaluate(()=>{persistGameSnapshot=keep;});}
        await press();ok((await view('tracks')).step===i+1,mode+' stage '+i);await run(500);await shot('found'+i);
    }
    await run(3300);await shot('home');
    await p.evaluate(()=>{sky='clear';});await p.evaluate(()=>beside('dugui'));await run(500);await shot('return');
    const purse=await p.evaluate(()=>[gameState.player.gold,gameState.player.exp,gameState.player.level,PixelWeatherQuestSystem.reward(gameState,'tracks')]);
    await talk('dugui',word,'收下謝禮');await shot('reward');
    const after=await p.evaluate(()=>[gameState.player.gold,gameState.player.exp,gameState.player.level,gameState.player.alchemy.materials.herb]);
    ok(after[0]===purse[0]+purse[3].gold&&(after[1]===purse[1]+purse[3].exp||after[2]>purse[2])&&after[3]>=purse[3].count,mode+' paid exactly once');
    ok((await view('tracks')).keepsake,mode+' keepsake');
    }
    // ---- drum
    if(!part||part==='drum'){
    await p.evaluate(()=>{sky='blizzard';go('nine_heavens_domain',24.5*32,24.9*32);});await run(500);
    await talk('axing',mode==='phone'?'鼓引歸人':'支線 · 鼓引歸人','答應幫忙');
    await p.evaluate(()=>go('nine_heavens_domain',24.5*32,24.9*32));await run(700);
    ok(await p.evaluate(()=>document.querySelector('#pw-interact').textContent.includes('擊鼓')),mode+' drum offers a beat');
    const beat=async phase=>{const t=await p.evaluate(()=>performance.now()/1000%PixelWeatherQuestSystem.PERIOD);const wait=((phase-t)%1.5+1.5)%1.5;let left=Math.round((wait<.5?wait+1.5:wait)*1000);for(;left>100;left-=100)await p.clock.fastForward(100);await p.clock.fastForward(Math.max(1,left));await p.evaluate(()=>document.querySelector('#pw-interact').click());};
    await beat(.75);ok(await p.evaluate(()=>PixelWeatherQuests.trip.drum.good===0),mode+' an early beat is lost');await shot('missed');
    for(let i=0;i<12;i++){await beat(.02);if(i===2){await run(200);await shot('drum');}if(i===7){await run(900);await shot('drum2');}}
    ok((await view('drum')).ready,mode+' twelve good beats bring three people home');await run(3500);await shot('three');
    ok(await p.evaluate(()=>!gameState.pixelFeatures?.used?.nine_heavens_domain),mode+' errand beats never use up the drum');
    await p.evaluate(()=>PixelServiceAccess.withContinuation('quests',()=>PixelJourney.open('quests')));await run(200);ok(await p.locator('[data-quest-id="weather/drum"]').count()===1,mode+' quest list');await shot('list');
    await p.evaluate(()=>PixelServiceAccess.withContinuation('sidequests',()=>PixelJourney.open('sidequests')));await run(200);await p.locator('[data-weather-quest=drum]').scrollIntoViewIfNeeded();await shot('notebook');
    ok(await p.locator('[data-weather-quest]').count()===9,mode+' notebook lists all nine');
    await talk('axing',mode==='phone'?'鼓引歸人':'支線 · 鼓引歸人','收下謝禮');await shot('reward2');
    ok((await view('drum')).done&&(await view('drum')).keepsake,mode+' drum finished');
    ok(await p.evaluate(()=>{const raw=JSON.parse(JSON.stringify(gameState.pixelWeatherQuests));return raw.keepsakes.includes('drum')&&Object.keys(raw.active).length===0;}),mode+' record');
    }
    for(const id of LATER)if(!part||part===id)await later(id);
    if(part&&part!=='tracks')ok(await p.evaluate(t=>PixelActivity.entries.some(e=>e.title==='天氣見聞 · '+t&&e.gains.length),S.QUESTS[part].title),mode+' reward is in the activity log');
    assert.deepEqual(errors,[],mode+' page errors');await context.close();
}
(async()=>{if(process.env.SHOTS)fs.mkdirSync(process.env.SHOTS,{recursive:true});const b=await chromium.launch();const watch=await b.newBrowserCDPSession();await watch.send('Target.setDiscoverTargets',{discover:true});watch.on('Target.targetCrashed',e=>console.error('CRASH',JSON.stringify(e)));
    try{const only=process.argv[2];await Promise.all([['desktop',{width:1120,height:720}],['phone',{width:844,height:390}]].filter(m=>!only||m[0]===only).map(m=>play(b,...m)));console.log('PASS weather quests',checks);}
    finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
