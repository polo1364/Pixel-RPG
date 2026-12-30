// Weather errands on the map: conversations, footprints to follow, the drum to beat, and the people who come home.
(function(root){
    'use strict';
    const S=root.PixelWeatherQuestSystem,T=32,Q=S.QUESTS;
    const state=()=>gameState,clock=()=>performance.now()/1000,calm=()=>!!root.PixelSettings?.reducedMotion?.();
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const button=(label,fn)=>{const n=el('button','',label);n.type='button';n.onclick=fn;return n;};
    const skyOf=mapId=>root.PixelWeather?.scene(mapId,new Date()).weather||'clear';
    const TALK={
        tracks:{
            accept:['雪一下，路就沒了。聽雲村的阿桃一早跟著我上來看雪，我才低頭綁個鞋帶，她人就不見了。','雪地上還留著她的小鞋印，可我腿腳慢，等我追到，雪早把腳印蓋掉了。你替我跟過去看看好嗎？別跟錯了，這裡的仙鶴也愛到處踩。'],
            claim:['阿桃躲在杜歸身後，手裡還捧著一團雪：我只是想看看，腳印走到底會變成什麼。','杜歸蹲下來替她把手套戴好：下回要看，先喊我一聲。旅人，謝謝你。這點心意請收下。'],
            keepsake:'阿桃把另一隻紅手套塞給你：這隻給你，這樣我們就都記得這場雪了。',
            wait:'阿桃還沒回來。她的鞋印很小，圓圓的；三趾的是仙鶴，別跟錯了。',stress:['小鞋印','仙鶴']},
        drum:{
            accept:['風雪把路全吃掉了！師父許宿、樵叔、還有採茶的林爺爺都還在外頭，喊破喉嚨也沒人聽得見。','可是鼓聲聽得見！那面龍紋戰鼓，以前就是用來叫人回家的。你力氣大，幫我擊鼓好不好？要等光圈合到鼓面上再打，聲音才傳得遠。'],
            claim:['阿星一個一個數過去，數到三，才敢把風車放下來：都回來了，一個都沒少。','許宿拍掉肩上的雪：我在外頭什麼都看不見，就只聽見鼓。一聲接一聲，像有人一直站在門口。這些你收著。'],
            keepsake:'阿星把風車遞給你：下次起風，你一轉它，我就知道你也在找路。',
            wait:'鼓聲一停，外頭的人就又找不到方向了。等光圈合到鼓面上再擊，聲音才傳得遠。',stress:['龍紋戰鼓','光圈']},
    };
    const BACK=['鼓聲……是這個方向！我總算看見路了。','我還以為是自己聽錯了。多謝你一直沒停。','腿都凍僵了，還好有這鼓聲領著我。'];
    const FALSE=['腳印到水邊就沒了，旁邊落著一根白羽。這是仙鶴踩的。','三根趾頭，走得又直又急。阿桃可沒有這種腳。'];

    // Later errands bring their own words and their own way of playing; see pixel-weather-errands.js.
    const plays={};
    const playing=map=>{const id=Object.keys(plays).find(id=>Q[id].map===map?.id);if(!id)return null;const v=S.view(state(),id);if(!v.accepted)return null;
        const t=visit(map);if(t.seed!==v.seed||!t.lay){t.seed=v.seed;t.p={};t.lay=id==='stars'?{beats:Q.stars.beats}:S.layout(root.PixelWorldData,map,id,v.seed)||{none:true};}
        return t.lay.none?null:{id,v,t,l:t.lay,play:plays[id]};};
    function plug(talk,make){
        Object.assign(TALK,talk);
        Object.assign(plays,make({say,clock,calm,
            advance(id,step,save){if(!commit({type:'step',id,step},save))return false;root.PixelSidequests?.refreshTracker();return true;},
            person(key,home,npc,name,p,moving){const n=figure(trip,key,home,npc,name);return n&&place(n,p,moving,clock(),'down');}}));
    }

    // ---- One visit to a map ------------------------------------------------------
    let trip=null,speech=null,tried=false,busy=false;
    function visit(map){
        if(trip?.map===map)return trip;
        trip={map,time:clock(),seen:new Set(),walk:null,drum:{good:0,last:-9,hit:-9,miss:-9,at:[]},spent:new Set(),cast:new Map(),search:null,seed:null,lay:null,p:{}};speech=null;
        return trip;
    }
    // Borrow the drawn figure of someone who already lives in one of the villages.
    function figure(t,key,mapId,npcId,name){
        if(!t.cast.has(key)){
            const n=root.PixelLife?.npcs(mapId).find(v=>v.id===npcId);
            t.cast.set(key,n?{...n,id:'weather:'+key,name,x:0,y:0,pose:{facing:'down',moving:false,time:0}}:null);
        }
        return t.cast.get(key);
    }
    const FOLK=[['xusu','village/star_ford','resident:star_ford:local','許宿'],['qiaoshu','village/red_maple','resident:red_maple:local','樵叔'],['linji','village/listening_cloud','resident:listening_cloud:local','林霽']];
    function place(npc,p,moving,now,facing){
        npc.x=p.x/T-.5;npc.y=p.y/T-.5;
        npc.pose={facing:moving?Math.abs(Math.cos(p.a))>.72?Math.cos(p.a)>0?'right':'left':Math.sin(p.a)>0?'down':'up':facing||'down',moving,time:now};
        return npc;
    }
    // Footprints keep a steady stride and drift a little from side to side, the way a child wanders.
    function prints(line,bird){
        const list=[],total=S.lengthOf(line),stride=bird?15:12;
        for(let d=bird?26:18,i=0;d<total-10;d+=stride,i++){
            const p=S.along(line,d),side=i%2?1:-1,sway=Math.sin(d*.021+(bird?2:0))*4+side*(bird?2.6:3.6);
            list.push({x:p.x-Math.sin(p.a)*sway,y:p.y+4+Math.cos(p.a)*sway*.7,a:p.a});
        }
        return list;
    }
    function hunt(t){
        const v=S.view(state(),'tracks');if(!v.accepted||t.map.id!==Q.tracks.map)return null;
        if(t.seed!==v.seed||!t.search){
            t.seed=v.seed;t.search=S.search(root.PixelWorldData,t.map,v.seed);t.seen.clear();t.spent.clear();
            t.search?.stages.forEach(s=>{s.prints=prints(s.line,false);if(s.decoy)s.decoy.prints=prints(s.decoy.line,true);});
        }
        return t.search&&{...t.search,v};
    }
    const say=(who,text)=>{speech={who,text,at:clock()};};

    // ---- What the player can use here -------------------------------------------------
    const near=(cell,position,reach=46)=>Math.hypot(position.x-(cell[0]+.5)*T,position.y-(cell[1]+.5)*T)<reach;
    function station(map,position,found){
        if(!map?.entry)return found;
        const on=playing(map);if(on)return on.play.station(on.t,on.v,on.l,position,found)||found;
        if(map.id===Q.drum.map&&found?.service==='feature'){
            const v=S.view(state(),'drum');
            return v.accepted&&!v.ready?{...found,id:'weather:drum',service:'weather',verb:'擊鼓'}:found;
        }
        if(map.id!==Q.tracks.map||found)return found;
        const h=hunt(visit(map));if(!h||h.v.ready)return found;
        const s=h.stages[h.v.step];
        if(near(s.cell,position))return {id:'weather:spot',x:s.cell[0],y:s.cell[1],label:h.v.step===2?'躲在雪裡的阿桃':'凌亂的小鞋印',service:'weather',verb:h.v.step===2?'呼喚':'察看'};
        if(s.decoy&&!trip.spent.has(h.v.step)&&near(s.decoy.cell,position))return {id:'weather:decoy',x:s.decoy.cell[0],y:s.decoy.cell[1],label:'鳥印的盡頭',service:'weather',verb:'察看'};
        return found;
    }
    function commit(event,save){
        const before=JSON.stringify(state().pixelWeatherQuests??null);
        if(S.apply(state(),event)&&save())return true;
        const old=JSON.parse(before);if(old===null)delete state().pixelWeatherQuests;else state().pixelWeatherQuests=old;
        return false;
    }
    const LOST='存檔失敗，這一步還不算，請再試一次。';
    function use(map,spot,position,save){
        const t=visit(map),now=clock(),on=playing(map);
        if(on){const said=on.play.use(on.t,on.v,on.l,spot,position,save);return said===null?LOST:said;}
        if(spot.id==='weather:drum')return beat(t,now,save);
        const h=hunt(t);if(!h)return '';
        const here={x:(spot.x+.5)*T,y:(spot.y+.5)*T-30};
        if(spot.id==='weather:decoy'){t.spent.add(h.v.step);root.playSound?.('ui_cancel');const text=FALSE[h.v.step-1]||FALSE[0];say(()=>here,text);return '跟錯了。回到上一處，改跟小鞋印走。';}
        const step=h.v.step;
        if(!commit({type:'step',id:'tracks',step},save))return LOST;
        root.PixelSidequests?.refreshTracker();
        if(step<2){
            root.playSound?.('item');
            say(()=>here,step?'雪地上有個小小的雪人，頭上插著半截糖葫蘆。她剛離開不久。':'她在這裡摔了一跤，拍拍雪又站起來了。掉了一隻紅手套。');
            return step?'鞋印又往前去了，旁邊還有一串三趾鳥印。':'撿到紅手套。前面分成小鞋印和三趾鳥印兩路。';
        }
        root.playSound?.('reward');t.walk={at:now,wait:2.6,done:0};
        say(()=>girlAt(t,h),'你也是跟著腳印來的嗎？……杜爺爺在找我？那我們快回去！');
        return '找到阿桃了！她先跑回杜歸身邊，你也回去說一聲吧。';
    }
    function beat(t,now,save){
        const d=t.drum,v=S.view(state(),'drum');if(!v.accepted||v.ready||now-d.last<.45)return '';
        const easy=calm(),hit=easy||S.good(now);
        d.last=now;root.PixelMapFeatures?.knock?.(t.map.id);root.playSound?.('drum');
        if(!hit){d.miss=now;return '鼓聲被風吹散了。等光圈合到鼓面上再擊。';}
        d.hit=now;d.good++;
        if(d.good<Q.drum.beats)return `鼓聲傳出去了（${d.good}／${Q.drum.beats}）`;
        const step=v.step;
        if(!commit({type:'step',id:'drum',step},save)){d.good=Q.drum.beats-1;return LOST;}
        d.good=0;root.PixelSidequests?.refreshTracker();
        const name=FOLK[step][3];
        return step<2?`${name}聽見鼓聲回來了，還有 ${2-step} 個人。`:`${name}也回來了！三個人都到齊，去告訴阿星。`;
    }

    // ---- Drawing -----------------------------------------------------------------------
    // The map keeps being painted behind a battle; whatever is cooling or walking waits until it is over.
    function step(t){const now=clock(),dt=root.PixelBattle?.active?0:Math.min(.1,Math.max(0,now-t.time));t.time=now;return dt;}
    function girlAt(t,h){
        const line=h.home,total=S.lengthOf(line);
        return t.walk?S.along(line,t.walk.done):h.v.ready||S.view(state(),'tracks').ready?S.along(line,total):{x:(h.stages[2].cell[0]+.5)*T,y:(h.stages[2].cell[1]+.5)*T,a:0};
    }
    function actors(map,position){
        const on=playing(map);if(on)return on.play.frame(on.t,on.v,on.l,step(on.t),on.t.time,position).filter(Boolean);
        const list=[];if(!map?.entry||map.id!==Q.tracks.map&&map.id!==Q.drum.map)return list;
        const t=visit(map),dt=step(t),now=t.time;
        const h=hunt(t);
        if(h&&(h.v.step===2||h.v.ready)){
            const girl=figure(t,'atao','village/listening_cloud','ambient:village/listening_cloud:girl','阿桃');
            if(girl){
                let moving=false;
                if(t.walk){
                    t.walk.wait-=dt;moving=t.walk.wait<=0;
                    if(moving){t.walk.done+=dt*88;if(t.walk.done>=S.lengthOf(h.home)){t.walk=null;moving=false;}}
                }
                list.push(place(girl,girlAt(t,h),moving,now));
            }
        }
        const v=map.id===Q.drum.map?S.view(state(),'drum'):null;
        if(v?.accepted){
            t.paths ||= S.walkers(root.PixelWorldData,map);
            FOLK.forEach(([key,home,id,name],i)=>{
                const line=t.paths[i],npc=line&&figure(t,key,home,id,name);if(!npc||i>v.step)return;
                const total=S.lengthOf(line),goal=i<v.step?total:total*t.drum.good/Q.drum.beats;
                // Those already home before this visit are simply there.
                let at=t.drum.at[i]??(i<v.step?total:0);
                const moving=at<goal-1;if(moving){at=Math.min(goal,at+dt*108);if(at>=total&&i<v.step){say(()=>({x:(npc.x+.5)*T,y:(npc.y+.5)*T-46}),BACK[i]);root.playSound?.('reward');}}
                t.drum.at[i]=at;if(at<=0)return;
                list.push(place(npc,S.along(line,at),moving,now,i<v.step?['right','left','up'][i]:'down'));
            });
        }
        return list;
    }
    function shoe(ctx,x,y,a,snowy){
        const mark=(d,rx,ry)=>{ctx.beginPath();ctx.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,rx,ry,a,0,6.2832);ctx.fill();};
        if(snowy){ctx.fillStyle='#ffffff';const g=ctx.globalAlpha;ctx.globalAlpha=g*.75;ctx.save();ctx.translate(.8,1.3);mark(1.4,3.9,2.7);mark(-3,2.5,2.2);ctx.restore();ctx.globalAlpha=g;}
        ctx.fillStyle=snowy?'#5b7cb0':'#33261c';mark(1.4,3.3,2.1);mark(-3,1.9,1.6);
    }
    function claw(ctx,x,y,a,snowy){
        const toes=()=>{ctx.beginPath();for(const turn of[-.62,0,.62]){ctx.moveTo(x-Math.cos(a)*2,y-Math.sin(a)*1.6);ctx.lineTo(x+Math.cos(a+turn)*6,y+Math.sin(a+turn)*4.8);}ctx.moveTo(x-Math.cos(a)*2,y-Math.sin(a)*1.6);ctx.lineTo(x-Math.cos(a)*5,y-Math.sin(a)*4);ctx.stroke();};
        ctx.lineCap='round';
        if(snowy){ctx.save();ctx.translate(.8,1.2);ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4;toes();ctx.restore();}
        ctx.strokeStyle=snowy?'#5b7cb0':'#33261c';ctx.lineWidth=1.6;toes();
    }
    function ground(ctx,map,offset,view,position,cover){
        const on=playing(map);if(on){on.play.ground(ctx,on.t,on.v,on.l,offset,clock(),position,calm());return;}
        if(map.id!==Q.tracks.map)return;
        const t=visit(map),h=hunt(t);if(!h||h.v.ready)return;
        const snowy=cover>.3;ctx.save();
        const draw=(list,key,shape,strength)=>list.forEach((p,i)=>{
            const x=p.x-offset.x,y=p.y-offset.y,d=Math.hypot(p.x-position.x,p.y-position.y),name=key+i;
            if(d<150)t.seen.add(name);
            // The way ahead shows only close by; what has been walked past stays readable.
            const a=i<5?1:Math.max(t.seen.has(name)?.72:0,Math.min(1,(215-d)/70));
            if(a<=0||x<-9||y<-9||x>view.width+9||y>view.height+9)return;
            ctx.globalAlpha=a*strength*(snowy?.92:.6);shape(ctx,x,y,p.a,snowy);
        });
        h.stages.forEach((s,i)=>{if(i>h.v.step)return;draw(s.prints,'s'+i+'.',shoe,i<h.v.step?.4:1);if(s.decoy&&i===h.v.step)draw(s.decoy.prints,'d'+i+'.',claw,t.spent.has(i)?.4:1);});
        const s=h.stages[h.v.step];
        if(h.v.step<2)for(let i=0;i<9;i++){const a=i*2.4,r=7+i*1.7,x=(s.cell[0]+.5)*T+Math.cos(a)*r-offset.x,y=(s.cell[1]+.5)*T+4+Math.sin(a)*r*.7-offset.y;ctx.globalAlpha=(Math.hypot(x+offset.x-position.x,y+offset.y-position.y)<215?1:0)*(snowy?.92:.6);if(ctx.globalAlpha)shoe(ctx,x,y,a*1.7,snowy);}
        ctx.restore();
    }
    function overlay(ctx,map,offset,view,position){
        if(!map?.entry)return;
        const t=trip?.map===map?trip:null;if(!t)return;
        const now=clock(),still=calm(),glint={bit:'feather',c:['#3b6c9c','#bfe4ff','#ffffff']},A=root.PixelPortalArt;
        const h=hunt(t),on=playing(map);
        if(on)on.play.overlay(ctx,on.t,on.v,on.l,offset,now,position,still);
        if(h&&!h.v.ready&&A){
            const s=h.stages[h.v.step],x=(s.cell[0]+.5)*T,y=(s.cell[1]+.5)*T;
            if(!still&&Math.hypot(x-position.x,y-position.y)<230){ctx.save();for(let i=0;i<4;i++){const p=(now*.35+i/4)%1;A.bit(ctx,glint,x-offset.x+Math.sin(now+i*1.9)*15,y-offset.y-4-p*34,3.4,now+i*2,Math.sin(Math.PI*p)*.95);}ctx.restore();}
        }
        if(map.id===Q.drum.map){
            const v=S.view(state(),'drum'),drum=map.stations.find(s=>s.id==='feature:drum'),d=t.drum;
            if(v.accepted&&!v.ready&&drum){
                const x=(drum.x+.5)*T-offset.x,y=(drum.y-1+.85)*T-offset.y-drum.lift*.5,close=Math.hypot(position.x-(drum.x+.5)*T,position.y-(drum.y+.5)*T);
                const k=Math.max(0,Math.min(1,(150-close)/50));
                if(k>0){
                    const left=(S.PERIOD-(now%S.PERIOD))/S.PERIOD,ready=S.good(now),since=now-d.hit,lost=now-d.miss;
                    ctx.save();ctx.lineWidth=3;
                    ctx.globalAlpha=k*.95;ctx.strokeStyle='#33220f';ctx.beginPath();ctx.arc(x,y,24,0,6.2832);ctx.lineWidth=6;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=lost<.35?'#e2705f':ready||still?'#ffe08a':'#dfeaf6';ctx.beginPath();ctx.arc(x,y,24,0,6.2832);ctx.stroke();
                    if(!still){ctx.globalAlpha=k*Math.min(1,(1-left)*2.4+.12);ctx.strokeStyle='#28405f';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,24+left*52,0,6.2832);ctx.stroke();ctx.strokeStyle=ready?'#ffe08a':'#bfe4ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,24+left*52,0,6.2832);ctx.stroke();}
                    if(since<.9&&!still)for(let i=0;i<3;i++){const p=(since-i*.12)/.66;if(p<=0||p>=1)continue;ctx.globalAlpha=(1-p)*.8;ctx.strokeStyle='#ffd873';ctx.lineWidth=4*(1-p)+1;ctx.beginPath();ctx.arc(x,y,28+p*150,0,6.2832);ctx.stroke();}
                    for(let i=0;i<Q.drum.beats;i++){const px=x+(i-(Q.drum.beats-1)/2)*15,py=y-drum.lift*.5-38;ctx.globalAlpha=k;ctx.fillStyle='#1b1822';ctx.fillRect(px-6,py-6,12,12);ctx.fillStyle=i<d.good?'#ffd45e':'#5a5668';ctx.fillRect(px-4,py-4,8,8);if(i<d.good){ctx.fillStyle='#fff3c0';ctx.fillRect(px-4,py-4,8,2);}}
                    ctx.restore();
                }
            }
        }
        if(speech){
            const age=now-speech.at,life=2.4+speech.text.length*.1;
            if(age>life)speech=null;else{const p=speech.who()||{x:position.x,y:position.y-60};root.PixelPetLife?.bubble(ctx,view,p.x-offset.x,p.y-offset.y-(h?.v.ready||trip.walk?22:0),speech.text,Math.min(1,age/.18,(life-age)/.3));}
        }
    }

    // ---- Conversation -----------------------------------------------------------------------
    const blocked=()=>!!root.PixelBattle?.active||isBattleInProgress||!!gameState.endlessMode?.active;
    const at=mapId=>{const w=root.PixelWorld?.getSnapshot();return !!w?.active&&w.mapId===mapId;};
    const pending=npcId=>{const w=root.PixelWorld?.getSnapshot();return w?.active?S.action(state(),npcId,w.mapId,skyOf(w.mapId)):null;};
    const prize=r=>[`靈石 ${r.gold}`,`歷練 ${r.exp}`,`${r.material==='herb'?'靈草':'鐵礦'} ${r.count}`].join(' · ');
    function pay(id){
        const r=S.reward(state(),id),p=state().player,type=r.material==='herb'?'alchemy':'forging';
        p.gold+=r.gold;const craft=p[type] ||= {recipes:[],materials:{},level:1,exp:0};craft.materials ||= {};craft.materials[r.material]=(Number(craft.materials[r.material])||0)+r.count;
        p.exp+=r.exp;if(p.exp>=p.expToNext)levelUp();
        return r;
    }
    // Levelling up saves by itself, so everything is held back and written once, or undone together.
    function submit(event){
        const before=JSON.stringify(gameState),save=root.saveGame;busy=true;
        try{
            root.PixelWorld.capturePosition();root.saveGame=()=>{};let r=null;
            const run=()=>{if(event.type==='claim'){r=pay(event.id);root.PixelActivity?.because('天氣見聞 · '+S.QUESTS[event.id].title);}if(!S.apply(gameState,event))throw Error('任務狀態已變動，請重新交談。');if(event.type==='claim')checkTitleUnlocks();root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，任務進度已還原，可重新確認。');};
            const sound=root.PixelAudio?.capture?root.PixelAudio.capture(run):{value:run()};root.PixelAudio?.release?.(sound);
            updateUI();return {ok:true,reward:r};
        }catch(error){gameState=JSON.parse(before);recalculateStats();updateUI();return {ok:false,message:error.message};}
        finally{root.saveGame=save;busy=false;}
    }
    function offer(npc,actions,ui){
        const todo=pending(npc.id);if(!todo)return;
        const q=Q[todo.id],talk=TALK[todo.id],claim=todo.type==='claim';
        actions.append(button('支線 · '+q.title+(claim?' · ? 可回報':' · ! 可接取'),()=>{
            const same=()=>{const a=pending(npc.id);return !busy&&!blocked()&&a?.id===todo.id&&a.type===todo.type;};
            if(!same()){ui.back();return;}
            let index=0;const lines=talk[todo.type];
            const show=()=>{
                if(ui.label){ui.label.textContent=npc.name+' · 人物對話';ui.label.dataset.kind='dialogue';}
                root.PixelReadability.textInto(ui.text,lines[index],{kind:'dialogue',emphasis:talk.stress});actions.replaceChildren();
                if(index<lines.length-1)actions.append(button('繼續',()=>{index++;show();}));
                else actions.append(button(claim?'收下謝禮':'答應幫忙',()=>{
                    if(!same()){document.getElementById('pl-feedback').textContent='天氣已經變了，或任務狀態不同，請重新交談。';ui.back();return;}
                    const result=submit({type:todo.type,id:todo.id,weather:skyOf(q.map)});
                    if(!result.ok){document.getElementById('pl-feedback').textContent=result.message;return;}
                    root.playSound?.(claim?'quest_complete':'ui_confirm');trip=null;root.PixelSidequests?.refreshTracker();
                    const first=result.reward?.keepsake;
                    if(ui.label){ui.label.textContent=claim?'收到謝禮':'已接下 · '+q.title;ui.label.dataset.kind='receipt';}
                    root.PixelReadability.textInto(ui.text,claim?prize(result.reward)+(first?`\n${talk.keepsake}\n紀念物「${q.memento}」已收進支線記事。`:''):q.goals[0]+'。天氣變了也不會失敗，可以慢慢來。',{kind:'receipt'});
                    actions.replaceChildren(button('再聊別的',ui.back));actions.firstChild.focus();
                    document.getElementById('pl-feedback').textContent=claim?'任務完成，謝禮已入帳。':'任務已接下並保存。';
                }));
                actions.append(button('稍後再談',ui.back));actions.firstChild.focus({preventScroll:true});
            };show();
        }));
    }
    function ambientLines(npc){
        for(const id in Q){const v=S.view(state(),id);if(Q[id].giver===npc.id&&at(Q[id].map)&&v.accepted&&!v.ready)
            return [TALK[id].wait];}
        return null;
    }
    // Marks over heads. The key changes whenever the answer might, so callers can cache.
    function marks(mapId){
        const out={};if(!root.PixelWeather)return out;
        for(const id in Q)if(Q[id].map===mapId){const a=S.action(state(),Q[id].giver,mapId,skyOf(mapId));if(a)out[Q[id].giver]=a.type==='claim'?'?':'!';}
        return out;
    }
    const hint=npcId=>{const a=pending(npcId);return a?'支線 · '+Q[a.id].title:null;};
    const current=()=>Object.keys(Q).map(id=>S.view(state(),id)).filter(v=>v.accepted);
    const tracker=()=>{const v=current().sort((a,b)=>at(Q[b.id].map)-at(Q[a.id].map))[0];return v?`${Q[v.id].title}：${v.goal}`:null;};
    function tasks(from){
        return Object.keys(Q).map(id=>[Q[id],S.view(from,id)]).filter(([,v])=>v.accepted).map(([q,v])=>({id:'weather/'+v.id,kind:'side',source:'天氣見聞 · '+q.place,title:q.title,status:v.ready?'可回報':'進行中',objectives:[v.goal],progress:v.step,max:q.steps,page:'sidequests'}));
    }
    // What an errand is offering right now, for the atlas.
    const offering=mapId=>Object.keys(Q).filter(id=>Q[id].map===mapId&&S.action(state(),Q[id].giver,mapId,skyOf(mapId))?.type==='accept').map(id=>Q[id].title)[0]||null;
    function render(host){
        const done=S.doneToday(state(),Date.now()).length,doing=Object.keys(S.book(state()).active).filter(id=>Q[id]).length;
        const head=el('header','psq-weather');head.append(el('small','','天氣見聞 / 特殊天氣才會遇到'),el('h3','','天氣見聞'),el('p','',`今日已完成 ${done} / ${S.DAILY} 件`+(doing?`，進行中 ${doing} 件（進行中的也算在每日 ${S.DAILY} 件內）`:'')));host.append(head);
        const list=el('div','psq-evidence psq-errands');
        for(const id in Q){
            const q=Q[id],v=S.view(state(),id),card=el('article',v.accepted||v.keepsake?'is-known':'');card.dataset.weatherQuest=id;
            card.append(el('small','',v.ready?'可回報':v.accepted?'進行中':v.done?'今日已完成':offering(q.map)?'現在可接':'等待天氣'),el('h4','',q.title),
                el('p','',v.accepted?v.goal:`${q.place}出現${q.season}時，找${q.giverName}接取。`),el('small','',v.keepsake?`紀念物：${q.memento}　累計 ${v.total} 次`:'首次完成可得紀念物'));
            list.append(card);
        }
        host.append(list,el('p','psq-note','接下之後天氣變了也不會失敗，進度會保留。每件每天可完成一次，謝禮隨等級提高。集滿九件紀念物，可在稱號頁領取「觀天客」。'));
    }
    root.PixelWeatherQuests={plug,station,use,actors,ground,overlay,offer,ambientLines,marks,hint,tracker,tasks,offering,render,get trip(){return trip;}};
})(window);
