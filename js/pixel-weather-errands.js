// The seven later weather errands: what is said, what lies on the map, and how each one is played.
// Each play may offer: station (what the button does here), use (a press), frame (moves things, returns people), ground and overlay (drawing).
(function(root){
    'use strict';
    const S=root.PixelWeatherQuestSystem,T=32,TAU=Math.PI*2;
    const TALK={
        lamps:{
            accept:['霧一起來，下山的路就像被人擦掉了。小芩姊姊還在上頭採藥，她一個人不敢亂走。','山路上本來有三盞石燈，霧一濕就熄了。燈簷下掛著銅鈴，聽得見，看不見。你循著鈴聲找到燈，替我點亮好不好？'],
            claim:['小芩放下藥簍，長長吐了一口氣：我數著燈走的。一盞、兩盞、三盞，就看見阿照了。','阿照把手背在後面，過了一會兒才拿出來：這個給你。下次換我去點。'],
            keepsake:'阿照解下一只小銅鈴：起霧的時候搖一搖，我聽得見的。',
            wait:'霧裡有鈴聲，你聽見了嗎？鈴聲往哪邊響，石燈就在哪邊。',stress:['銅鈴','鈴聲']},
        letters:{
            accept:['糟了，糟了！我替林子裡的人抄了一整天的家書，風一來，三張信箋全飛走了。','風大的時候別追，越追它飛越遠。等風停下來，信箋落在地上，再快步過去撿。拜託你了，那都是等了很久的話。'],
            claim:['聞墨把三張信箋按順序疊好，一個字一個字對過：一句都沒少。','她忽然笑了：其實有一張，是我自己寫的。還沒想好要不要寄。這些謝禮，請你收下。'],
            keepsake:'聞墨把一枚紅楓壓進紙裡遞給你：風帶走的東西，有時候也會有人替你追回來。',
            wait:'風吹的時候別靠近，信箋會再飛走。等風停了，再快步過去。',stress:['風停','風大']},
        embers:{
            accept:['你看天上落的火。別人躲都來不及，我卻等了很多年。','殘劍塚裡有一柄劍，劍靈凍住了。只有劫火的餘燼能暖它，可餘燼離了火，走不了多遠就會涼。你願意替我跑三趟嗎？撿起來，就別停。'],
            claim:['洛玄把手放在劍柄上，很久沒有說話。劍身輕輕響了一聲。','他還記得我。洛玄低聲說：旅人，這份熱是你送來的。收下吧。'],
            keepsake:'洛玄把一小撮劫灰包好交給你：灰是冷的，可你握久了，它會記得火。',
            wait:'餘燼撿起來就開始變涼。看準殘劍塚的方向，再動身。',stress:['殘劍塚','餘燼']},
        stars:{
            accept:['抬頭！今天的星星掉得好快。驛站有六封信寄不出去，因為寄信的人只寫了「給天上的誰」。','老驛長說，要用剛落下的星星當郵票才寄得到。星星落地就碎了，你得站到光圈裡，等光圈合攏時接住它。'],
            claim:['小滿把六顆星一顆一顆貼上信封，信封就亮了起來。','她跳起來把信往天上一拋：寄出去啦！這是跑腿費，信使說話算話。'],
            keepsake:'小滿在你手心蓋了一個戳：這是星光郵戳。你寫的信，從今天起都寄得到。',
            wait:'星星落下來之前，地上會先亮起一圈光。站進去，等光圈合攏再接。',stress:['光圈']},
        blossoms:{
            accept:['花落得這麼急，倒讓我想起一張老香方，叫「一爐春色」。寫方子的人說，點起來，就像又過了一次春天。','底香用桃花，中間用梨花，收尾用紫藤，次序錯了就只剩下煙。落花都堆在庭院裡，請你依序收來，再送進八卦丹爐。'],
            claim:['丹爐裡升起一縷很淡的煙。孟簡閉上眼睛，站了很久。','是了，就是這個味道。先生在世的時候，院子裡每年都是這樣。孟簡睜開眼：多謝你，把那年春天送回來。'],
            keepsake:'孟簡縫了一只小香囊給你：春天留不住，香味可以。',
            wait:'次序是桃花、梨花、紫藤。粉、白、紫，別收錯了。',stress:['桃花','梨花','紫藤','八卦丹爐']},
        souls:{
            accept:['下這種雨的晚上，河西岸會有魂火走失。他們認得燈，卻不敢自己過橋。','我也是滯留的，碰不得他們。你去牽他們一把，帶過橋，送到引魂鈴燈底下。慢一點走，走太快，他們會停在原地等你回頭。'],
            claim:['陸生望著對岸的燈，數了三下。三盞都亮著。','他們走的時候，有沒有回頭？……沒有就好。沒有回頭，就是放心了。這個請你收下。'],
            keepsake:'陸生遞來半截燈芯：哪天你要走夜路，就點著它。會有人替你看著橋。',
            wait:'別走太快。魂火跟不上的時候，會停在原地等你回頭。',stress:['引魂鈴燈','慢一點走']},
        bottles:{
            accept:['極光落在海上的時候，總有瓶子漂過來。裡頭的信只有在這種光底下才讀得出字。','我守陣走不開。你沿著岸邊看看，等浪把瓶子推近了再撈，早一步、晚一步都搆不著。讀完了，帶回來給我。'],
            claim:['玄衡把三封信攤在陣盤上，讀得很慢。讀到最後一封，她把燈撥亮了些。','寫信的人是我師姊。她三十年前出海，說會寫信回來。玄衡把信折好：原來一直都在路上。'],
            keepsake:'玄衡把其中一只瓶塞留給你：海很大，可是話會到的。',
            wait:'浪把瓶子推近，光環變亮，那時候撈才搆得著。',stress:['極光','等浪']},
    };
    const NOTE=['「師妹：海上沒有白天。我在船頭點了燈，你若看見，就當是我在說話。」','「今天看見極光，像你掛在陣旁的那條舊披帛。我很好，勿念。」','「若信到了，替我把陣點亮。我認得那盞燈，循著它，就能回家。」'];
    const PETALS=['桃花','梨花','紫藤花'],HUE=['#ff9ec8','#ffffff','#c79bff'];

    // ---- Small things drawn from one sheet --------------------------------------------
    const CELL=128,ART=['lamp','lit','letter','bottle','ember','ash','star','soul','peach','pear','wisteria','tray'];
    const sheet=new Image();sheet.decoding='async';
    const wake=()=>{if(!sheet.src)sheet.src='assets/pixel-world/weather-errands.webp?v=1';return sheet.complete&&sheet.naturalWidth>0;};
    // Feet at (x,y); size is the height of the whole cell.
    function item(c,name,x,y,size,{turn=0,alpha=1,flat=1}={}){
        const i=ART.indexOf(name);if(!wake()||alpha<=0)return;
        c.save();c.globalAlpha*=Math.min(1,alpha);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(x,y);if(turn){c.translate(0,-size/2);c.rotate(turn);c.translate(0,size/2);}c.scale(1,flat);
        c.drawImage(sheet,i%4*CELL,Math.floor(i/4)*CELL,CELL,CELL,-size/2,-size,size,size);c.restore();
    }
    function shade(c,x,y,r,a=.3){c.save();c.globalAlpha*=a;c.fillStyle='#10131c';c.beginPath();c.ellipse(x,y,r,r*.42,0,0,TAU);c.fill();c.restore();}
    function glow(c,x,y,r,color,a){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
    function ring(c,x,y,r,color,w=2.5,a=1,sq=.55){if(a<=0||r<=0)return;c.save();c.globalAlpha*=a;c.beginPath();c.ellipse(x,y,r,r*sq,0,0,TAU);c.strokeStyle='#1c2438';c.lineWidth=w+2.5;c.stroke();c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();}
    const drift=(c,style,x,y,now,n=4,spread=15,rise=34)=>{const A=root.PixelPortalArt;if(!A)return;c.save();for(let i=0;i<n;i++){const p=(now*.35+i/n)%1;A.bit(c,style,x+Math.sin(now+i*1.9)*spread,y-4-p*rise,3.4,now+i*2,Math.sin(Math.PI*p)*.95);}c.restore();};
    const mid=c=>({x:(c[0]+.5)*T,y:(c[1]+.5)*T}),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    // A soft arrow beside the player when the goal is too far off to see.
    function pointer(c,offset,position,to,now,color,still){
        const d=gap(position,to),k=Math.max(0,Math.min(1,(d-190)/60));if(!k)return;
        const a=Math.atan2(to.y-position.y,to.x-position.x),r=50+(still?0:Math.sin(now*3)*3),x=position.x-offset.x+Math.cos(a)*r,y=position.y-offset.y-22+Math.sin(a)*r;
        c.save();c.globalAlpha*=k*.9;c.translate(x,y);c.rotate(a);c.lineJoin='round';c.beginPath();c.moveTo(9,0);c.lineTo(-5,-7);c.lineTo(-1.5,0);c.lineTo(-5,7);c.closePath();c.strokeStyle='#1c2438';c.lineWidth=4;c.stroke();c.fillStyle=color;c.fill();c.restore();
    }
    const spot=(cell,id,label,verb)=>({id:'weather:'+id,x:cell[0],y:cell[1],label,service:'weather',verb});

    root.PixelWeatherQuests.plug(TALK,({say,advance,person,clock,calm})=>{
        const by=(cell,position,reach=46)=>gap(mid(cell),position)<reach;
        const above=(p,h=46)=>()=>({x:p.x,y:p.y-h});
        return {
            // ---- 霧裡燈聲：看不見燈，只聽得見鈴 ----
            lamps:{
                station:(t,v,l,position)=>!v.ready&&by(l.stages[v.step].cell,position)?spot(l.stages[v.step].cell,'lamp','熄滅的石燈','點燈'):null,
                use(t,v,l,s,position,save){
                    if(!advance('lamps',v.step,save))return null;
                    root.playSound?.('reward');t.p.lit=clock();const p=mid(l.stages[v.step].cell);
                    if(v.step<2){say(above(p,58),v.step?'燈亮了。山上有人喊了一聲，聽起來近了一些。':'火苗晃了一下，站穩了。霧裡讓出一小塊路。');return v.step?'第二盞石燈亮了，還有最後一盞。':'石燈亮了。遠處又傳來一聲鈴響。';}
                    t.p.walk={wait:2.2,done:0};say(()=>{const w=t.p.at||p;return {x:w.x,y:w.y-46};},'三盞都亮了！我看見路了。阿照一定等急了吧？');return '小芩循著燈火下山了，你也回去跟阿照說一聲。';
                },
                frame(t,v,l,dt,now,position){
                    const p=t.p;
                    if(!v.ready){
                        const d=gap(mid(l.stages[v.step].cell),position),every=d<260?1.3:2.1;
                        if(now-(p.rang||0)>every){p.rang=now;if(d<760)root.playSound?.('lamp_bell');}
                        return [];
                    }
                    const total=S.lengthOf(l.home);let moving=false;
                    if(p.walk){p.walk.wait-=dt;moving=p.walk.wait<=0;if(moving){p.walk.done+=dt*88;if(p.walk.done>=total){p.walk=null;moving=false;}}}
                    p.at=S.along(l.home,p.walk?p.walk.done:total);
                    return [person('xiaoqin','village','herb-apprentice','小芩',p.at,moving)];
                },
                ground(c,t,v,l,o,now,position,still){
                    l.stages.forEach((s,i)=>{
                        if(i>v.step)return;const p=mid(s.cell),x=p.x-o.x,y=p.y-o.y+8,lit=i<v.step,d=gap(p,position),a=lit?1:Math.max(0,Math.min(1,(170-d)/60));if(!a)return;
                        c.save();c.globalAlpha*=a;shade(c,x,y,17);if(!lit)ring(c,x,y,29,'#ffe6a0',2.4);c.restore();item(c,lit?'lit':'lamp',x,y+5,70,{alpha:a});
                    });
                },
                overlay(c,t,v,l,o,now,position,still){
                    l.stages.forEach((s,i)=>{if(i>=v.step)return;const p=mid(s.cell),f=still?1:.88+Math.sin(now*5+i*2)*.08;glow(c,p.x-o.x,p.y-o.y-26,88,'#ffb84a',.36*f);glow(c,p.x-o.x,p.y-o.y-26,15,'#fff0b0',.4*f);});
                    if(v.ready)return;
                    const to=mid(l.stages[v.step].cell),d=gap(to,position);
                    if(d<170){const k=Math.min(1,(170-d)/60);if(!still){c.save();c.globalAlpha*=k;drift(c,{bit:'lantern',c:['#6b3d12','#ffc45c','#fff3c4']},to.x-o.x,to.y-o.y-30,now,3,13,30);c.restore();}}
                    if(d<70)return;
                    // The bell reaches the player as arcs from its own direction, clearer the nearer it is.
                    const a=Math.atan2(to.y-position.y,to.x-position.x),clear=Math.max(.42,Math.min(1,1.15-d/900)),age=still?.45:now-(t.p.rang||0),x=position.x-o.x,y=position.y-o.y-20;
                    c.save();c.lineCap='round';for(let i=0;i<3;i++){const k=still?1:Math.max(.3,1-Math.abs(age-.2-i*.16)/.42);const r=74-i*13;for(const [color,w]of[['#25303f',6],['#ffe6a0',3]]){c.globalAlpha=k*clear;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a-.3,a+.3);c.stroke();}}c.restore();
                }
            },
            // ---- 追回信箋：起風就飛，風停才撿得到 ----
            letters:{
                paper(t,v,l){const p=t.p;if(p.step!==v.step){p.step=v.step;p.i=0;p.fly=null;p.hops=0;}return p;},
                station(t,v,l,position){
                    if(v.ready)return null;const p=this.paper(t,v,l),cell=l.stages[v.step].rests[p.i];
                    return !p.fly&&by(cell,position,50)?spot(cell,'letter','落在地上的信箋','撿起'):null;
                },
                use(t,v,l,s,position,save){
                    if(!advance('letters',v.step,save))return null;
                    root.playSound?.('item');say(above(mid([s.x,s.y]),30),['「娘，我在這裡一切都好，別再把被子寄來了。」','「你種的那棵樹，今年終於開花了。」','信上只有一行字，墨還沒乾：「你什麼時候回來？」'][v.step]);
                    return v.step<2?`撿回一張信箋，還有 ${2-v.step} 張。`:'三張信箋都追回來了，拿去還給聞墨。';
                },
                frame(t,v,l,dt,now,position){
                    if(v.ready)return [];const p=this.paper(t,v,l),rests=l.stages[v.step].rests;
                    if(p.fly){p.fly.k+=dt/p.fly.span;if(p.fly.k>=1){p.i=p.fly.to;p.fly=null;}}
                    // Six flights and the sheet is caught in the grass: nobody is chased around for ever.
                    else if(!calm()&&p.hops<6&&S.gusting(now)&&gap(mid(rests[p.i]),position)<112){const to=(p.i+1)%rests.length;p.fly={k:0,to,span:Math.max(.7,gap(mid(rests[p.i]),mid(rests[to]))/190)};p.hops++;root.playSound?.('ui_cancel');}
                    return [];
                },
                where(t,v,l){const p=t.p,r=l.stages[v.step].rests,a=mid(r[p.i||0]);if(!p.fly)return {...a,h:0};const b=mid(r[p.fly.to]),k=p.fly.k,e=k*k*(3-2*k);return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,h:Math.sin(Math.PI*k)*46};},
                ground(c,t,v,l,o,now,position,still){
                    if(v.ready)return;const p=this.where(t,v,l),x=p.x-o.x,y=p.y-o.y,wind=!still&&S.gusting(now)&&t.p.hops<6;
                    shade(c,x,y+5,11-p.h*.08,.32);if(p.h)return;if(!wind)ring(c,x,y+5,25,'#ffe08a',2.2,.9);item(c,'letter',x,y+13+(wind?Math.sin(now*17)*1.2:0),40,{turn:wind?Math.sin(now*13)*.14:-.12});
                },
                overlay(c,t,v,l,o,now,position,still){
                    if(v.ready)return;const p=this.where(t,v,l),x=p.x-o.x,y=p.y-o.y;
                    if(p.h)item(c,'letter',x,y-p.h+13,40,{turn:Math.sin(now*9)*.7});
                    else if(still||!S.gusting(now)||t.p.hops>=6){if(!still)drift(c,{bit:'maple',c:['#6b2a14','#ff9a4d','#ffe6b0']},x,y,now,3,16,30);}
                    else{c.save();c.lineCap='round';for(let i=0;i<4;i++){const k=(now*1.5+i*.27)%1,q=x-34+k*70,w=y-8-i*8+Math.sin(k*5+i)*4;for(const[color,n]of[['#4b5f6b',4],['#eef8ff',1.8]]){c.globalAlpha=Math.sin(Math.PI*k)*.8;c.strokeStyle=color;c.lineWidth=n;c.beginPath();c.moveTo(q,w);c.quadraticCurveTo(q+9,w-5,q+19,w);c.stroke();}}c.restore();}
                    pointer(c,o,position,p,now,'#ffd9a0',still);
                }
            },
            // ---- 餘燼未冷：撿起來就開始變涼 ----
            embers:{
                station(t,v,l,position,found){
                    if(v.ready)return null;
                    if(t.p.held)return found?.id==='feature:swords'||by([l.goal.x,l.goal.y],position,62)?spot([l.goal.x,l.goal.y],'forge','殘劍塚','添火'):null;
                    return by(l.stages[v.step].cell,position)?spot(l.stages[v.step].cell,'ember','還燒著的餘燼','撿起'):null;
                },
                use(t,v,l,s,position,save){
                    const p=t.p;
                    if(s.id==='weather:ember'){const life=S.heatOf(l.stages[v.step].carry);p.held={left:life,life};root.playSound?.('item');return '餘燼入手，正在變涼。快送到殘劍塚！';}
                    if(!p.held)return '';
                    if(!advance('embers',v.step,save))return null;
                    p.held=null;p.fed=clock();root.playSound?.('reward');say(above(mid([l.goal.x,l.goal.y]),96),['劍身上的霜退了一寸。','劍柄微微發紅，像是有人握過。','錚的一聲。那柄劍醒了。'][v.step]);
                    return v.step<2?`餘燼還熱著，劍身又暖了一些。還要 ${2-v.step} 塊。`:'殘劍醒了，回去告訴洛玄。';
                },
                frame(t,v,l,dt){const p=t.p;if(p.held&&!v.ready){p.held.left-=dt;if(p.held.left<=0){p.held=null;p.cold=clock();root.playSound?.('ui_cancel');say(()=>null,'餘燼涼透了……再回去撿一塊吧。');}}return [];},
                ground(c,t,v,l,o,now,position,still){
                    if(v.ready||t.p.held)return;const p=mid(l.stages[v.step].cell),x=p.x-o.x,y=p.y-o.y;shade(c,x,y+9,18);ring(c,x,y+7,27,'#ffb35c',2.4,.9);item(c,'ember',x,y+17,42);
                },
                overlay(c,t,v,l,o,now,position,still){
                    const goal=mid([l.goal.x,l.goal.y]),since=now-(t.p.fed||-9);
                    if(v.step)glow(c,goal.x-o.x,goal.y-o.y-34,40+v.step*14,'#ff7a35',.16*v.step*(still?1:.9+Math.sin(now*3)*.1));
                    if(since<1.4&&!still)for(let i=0;i<3;i++){const k=(since-i*.16)/1;if(k>0&&k<1)ring(c,goal.x-o.x,goal.y-o.y-14,24+k*90,'#ffb35c',4*(1-k)+1,(1-k)*.9);}
                    if(v.ready)return;
                    if(!t.p.held){const p=mid(l.stages[v.step].cell),x=p.x-o.x,y=p.y-o.y;glow(c,x,y-4,44,'#ff8a3c',.3*(still?1:.85+Math.sin(now*6)*.15));if(!still)drift(c,{bit:'ember',c:['#7a2a10','#ff9a3c','#fff0b8']},x,y,now,4,12,36);pointer(c,o,position,p,now,'#ffb35c',still);return;}
                    const k=t.p.held.left/t.p.held.life,x=position.x-o.x,y=position.y-o.y-62,bob=still?0:Math.sin(now*4)*1.5;
                    glow(c,x,y-9+bob,24*k+8,'#ff8a3c',.55*k);item(c,'ash',x,y+4+bob,24);item(c,'ember',x,y+4+bob,24,{alpha:.12+k*.95});
                    c.save();c.fillStyle='#17141f';c.fillRect(x-19,y+6,38,8);c.fillStyle='#4a4452';c.fillRect(x-17,y+8,34,4);c.fillStyle=k>.5?'#ffb347':k>.22?'#ff7a3c':'#e2503f';c.fillRect(x-17,y+8,Math.round(34*k),4);c.fillStyle='rgba(255,255,255,.45)';c.fillRect(x-17,y+8,Math.round(34*k),1);c.restore();
                    pointer(c,o,position,goal,now,'#ffb35c',still);
                }
            },
            // ---- 接星：站進光圈，合攏時接住 ----
            stars:{
                FALL:3,
                station(t,v,l,position){const s=t.p.star;if(v.ready||!s||s.done)return null;return gap(s,position)<44?spot([s.x/T-.5,s.y/T-.5],'star','落星的光圈','接星'):null;},
                use(t,v,l,s,position,save){
                    const p=t.p,star=p.star,now=clock();if(!star||star.done)return '';
                    const left=star.land-now;
                    if(!calm()&&left>.75)return '還沒落下來，等光圈合攏。';
                    if(p.good+1>=l.beats&&!advance('stars',v.step,save))return null;
                    star.done='caught';star.end=now;p.next=now+1.6;root.playSound?.('reward');p.good=(p.good||0)+1;
                    if(p.good<l.beats)return `接住了！（${p.good}／${l.beats}）`;
                    p.good=0;return v.step<2?`又一顆！已經有 ${(v.step+1)*l.beats} 顆星。`:'六顆星都接到了，拿去給小滿。';
                },
                frame(t,v,l,dt,now,position){
                    const p=t.p;p.good||=0;if(v.ready){p.star=null;return [];}
                    if(p.star&&!p.star.done&&now>p.star.land+.3){p.star.done='lost';p.star.end=now;p.next=now+1.3;}
                    if((!p.star||p.star.done)&&now>(p.next??now-1)){
                        // Always somewhere the player can walk straight to in time.
                        for(let i=0;i<24;i++){const a=Math.random()*TAU,r=60+Math.random()*110,x=position.x+Math.cos(a)*r,y=position.y+Math.sin(a)*r*.8,n=Math.ceil(r/8);let ok=true;for(let j=1;j<=n&&ok;j++)ok=root.PixelWorldData.canStand(t.map,position.x+(x-position.x)*j/n,position.y+(y-position.y)*j/n,10);if(ok&&t.map.portals.every(q=>gap(mid([q.x,q.y]),{x,y})>90)&&(t.map.stations||[]).every(q=>gap(mid([q.x,q.y]),{x,y})>90)){p.star={x,y,at:now,land:now+this.FALL,done:null};break;}}
                    }
                    return [];
                },
                ground(c,t,v,l,o,now,position,still){const s=t.p.star;if(!s||s.done)return;const x=s.x-o.x,y=s.y-o.y,left=Math.max(0,(s.land-now)/this.FALL);glow(c,x,y,46,'#5fa8ff',.3);ring(c,x,y,24,left<.25?'#ffe08a':'#bfe4ff',2.6);if(!still)ring(c,x,y,24+left*62,left<.25?'#ffe08a':'#8fc4ff',2.2,Math.min(1,(1-left)*3));},
                overlay(c,t,v,l,o,now,position,still){
                    const s=t.p.star;if(!s)return;const x=s.x-o.x,y=s.y-o.y;
                    if(!s.done){const left=Math.max(0,(s.land-now)/this.FALL),e=left*left,sx=x+e*230,sy=y-10-e*420;if(!still){c.save();c.lineCap='round';for(const[color,w]of[['#4d8dff',9],['#cfe6ff',4]]){const g=c.createLinearGradient(sx,sy-14,sx+60,sy-124);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.strokeStyle=g;c.globalAlpha=.75;c.lineWidth=w;c.beginPath();c.moveTo(sx,sy-14);c.lineTo(sx+60,sy-124);c.stroke();}c.restore();}glow(c,sx,sy-14,36,'#9fd0ff',.6);item(c,'star',sx,sy+2,30,{turn:still?0:now*2.2});}
                    else{const k=(now-s.end)/(s.done==='caught'?1.1:.7);if(k<1){if(s.done==='caught'){item(c,'star',position.x-o.x,position.y-o.y-54-k*20,30,{alpha:1-k*k});if(!still){ring(c,x,y,24+k*60,'#ffe08a',4*(1-k)+1,1-k);drift(c,{bit:'star',c:['#22356f','#8db8ff','#fff6cf']},x,y-12,now*3,6,28,40);}}else if(!still)for(let i=0;i<7;i++){const a=i*.9;c.save();c.globalAlpha=1-k;c.fillStyle=i%2?'#bfe4ff':'#ffe9a8';c.beginPath();c.arc(x+Math.cos(a)*k*34,y-6+Math.sin(a)*k*16-Math.sin(Math.PI*k)*14,2.4*(1-k)+.6,0,TAU);c.fill();c.restore();}}}
                }
            },
            // ---- 一爐春色：依次序辨色採花 ----
            blossoms:{
                station(t,v,l,position,found){
                    if(v.ready)return null;
                    if(v.step===3)return found?.id==='feature:furnace'?spot([found.x,found.y],'furnace','八卦丹爐','投香'):null;
                    const h=l.stages[v.step].heaps.find(h=>!t.p['no'+v.step+h.kind]&&by(h.cell,position,50));return h?{...spot(h.cell,'heap','一堆落花','收花瓣'),kind:h.kind}:null;
                },
                use(t,v,l,s,position,save){
                    const step=v.step;
                    if(s.id==='weather:heap'&&s.kind!==step){t.p['no'+step+s.kind]=true;root.playSound?.('ui_cancel');say(above(mid([s.x,s.y]),36),['這是桃花，香得太暖了。','這是梨花，清得太早了。','這是紫藤，還不到收尾的時候。'][s.kind]);return `不是這種。現在要的是${PETALS[step]}。`;}
                    if(!advance('blossoms',step,save))return null;
                    root.playSound?.(step<3?'item':'reward');
                    if(step===3){t.p.lit=clock();say(above(mid([s.x,s.y]),112),'煙先是暖的，再來是清的，最後很靜。');return '春香點上了，回去告訴孟簡。';}
                    say(above(mid([s.x,s.y]),36),['掌心一暖，像有人剛剛握過。','花瓣涼涼的，沾著一點露水。','紫藤落進袖子裡，一點聲音也沒有。'][step]);
                    return step<2?`收好${PETALS[step]}了，接著找${PETALS[step+1]}。`:'三種花瓣都齊了，送進八卦丹爐。';
                },
                frame:()=>[],
                ground(c,t,v,l,o,now,position,still){if(v.step<3)for(const h of l.stages[v.step].heaps){if(t.p['no'+v.step+h.kind])continue;const p=mid(h.cell);item(c,ART[8+h.kind],p.x-o.x,p.y-o.y+22,58,{turn:still?0:Math.sin(now*1.3+h.kind)*.05});}},
                overlay(c,t,v,l,o,now,position,still){
                    const f=t.map.stations.find(s=>s.id==='feature:furnace');
                    if(v.ready&&f){const p=mid([f.x,f.y]);glow(c,p.x-o.x,p.y-o.y-54,62,'#ffb7d8',.34);if(!still)for(let i=0;i<3;i++)drift(c,{bit:'petal',c:['#7d3f63',HUE[i],'#ffffff']},p.x-o.x+(i-1)*9,p.y-o.y-64,now+i*.7,3,14,62);return;}
                    if(v.step===3){const p=mid(l.stages[3].cell),x=position.x-o.x,y=position.y-o.y-58+(still?0:Math.sin(now*3)*1.5);item(c,'tray',x,y,28);pointer(c,o,position,p,now,'#ffb7d8',still);return;}
                    // Petals drift up from every heap; arrows show where heaps lie, not which is right.
                    for(const h of l.stages[v.step].heaps){if(t.p['no'+v.step+h.kind])continue;const p=mid(h.cell);if(!still&&gap(p,position)<420)drift(c,{bit:'petal',c:['#5f3f5f',HUE[h.kind],'#ffffff']},p.x-o.x,p.y-o.y,now+h.kind,4,20,44);pointer(c,o,position,p,now,'#fff0f6',still);}
                }
            },
            // ---- 送魂過橋：慢慢走，牠才跟得上 ----
            souls:{
                home:l=>({...mid([l.goal.x,l.goal.y]),y:mid([l.goal.x,l.goal.y]).y+8}),
                station(t,v,l,position,found){
                    const p=t.p;if(v.ready)return null;
                    if(p.led)return found?.id==='feature:soullamp'?spot([found.x,found.y],'lantern','引魂鈴燈','送行'):null;
                    return by(l.stages[v.step].cell,position,50)?spot(l.stages[v.step].cell,'soul','迷路的魂火','牽引'):null;
                },
                use(t,v,l,s,position,save){
                    const p=t.p;
                    if(s.id==='weather:soul'){const at=mid(l.stages[v.step].cell);p.led={x:at.x,y:at.y,trail:[{x:position.x,y:position.y}],lost:false};root.playSound?.('ui_confirm');say(()=>p.led&&{x:p.led.x,y:p.led.y-34},['……是要帶我過橋嗎？','我好像，在這裡等很久了。','橋那邊，有人點燈嗎？'][v.step]);return '魂火跟上來了。慢慢走，帶它到引魂鈴燈。';}
                    if(!p.led)return '';
                    if(gap(p.led,position)>120)return '魂火還在後頭，等它跟上來。';
                    if(!advance('souls',v.step,save))return null;
                    p.rise={x:p.led.x,y:p.led.y,at:clock()};p.led=null;root.playSound?.('reward');say(()=>({x:p.rise.x,y:p.rise.y-40}),['原來燈一直都亮著。謝謝你。','我想起回家的路了。','不怕了。這次我自己走。'][v.step]);
                    return v.step<2?`魂火過橋了，還有 ${2-v.step} 朵。`:'三朵魂火都過橋了，回去告訴陸生。';
                },
                frame(t,v,l,dt,now,position){
                    const s=t.p.led;if(!s)return [];
                    const last=s.trail.at(-1)||s;if(gap(last,position)>9)s.trail.push({x:position.x,y:position.y});
                    // It walks exactly where the player walked, and stops when it is left too far behind.
                    let behind=0,from=s;for(const p of s.trail){behind+=gap(from,p);from=p;}
                    if(!s.lost&&behind>250){s.lost=true;root.playSound?.('ui_cancel');say(()=>t.p.led&&{x:s.x,y:s.y-34},'等等我……我看不清路。');}
                    if(s.lost&&gap(s,position)<78){s.lost=false;s.trail=[{x:position.x,y:position.y}];behind=0;}
                    if(!s.lost){let go=dt*(behind>120?112:96);while(go>0&&s.trail.length&&gap(s,position)>34){const p=s.trail[0],d=gap(s,p);if(d<=go){s.x=p.x;s.y=p.y;s.trail.shift();go-=d;}else{s.x+=(p.x-s.x)*go/d;s.y+=(p.y-s.y)*go/d;go=0;}}}
                    return [];
                },
                soul(c,x,y,now,k,still,size=34){const b=still?0:Math.sin(now*2.6)*3;shade(c,x,y+4,9,.25*k);glow(c,x,y-14+b,36,'#59c8ff',.5*k);item(c,'soul',x,y+b,size,{alpha:k,turn:still?0:Math.sin(now*1.7)*.09});},
                ground(){},
                overlay(c,t,v,l,o,now,position,still){
                    const p=t.p,lamp=this.home(l);
                    for(let i=0;i<v.step;i++){const a=(still?0:now*.5)+i*TAU/3,x=lamp.x-o.x+Math.cos(a)*30,y=lamp.y-o.y-70+Math.sin(a)*9;glow(c,x,y,13,'#8fe0ff',.75);item(c,'soul',x,y+8,16,{alpha:.95});}
                    if(p.rise){const k=(now-p.rise.at)/1.5;if(k<1){if(!still)ring(c,p.rise.x-o.x,p.rise.y-o.y,16+k*60,'#a8ecff',3,1-k);this.soul(c,p.rise.x-o.x+(lamp.x-p.rise.x)*k,p.rise.y-o.y+(lamp.y-70-p.rise.y)*k,now,1-k*.4,still,34-k*17);}}
                    if(v.ready)return;
                    if(p.led){this.soul(c,p.led.x-o.x,p.led.y-o.y,now,p.led.lost?.55:1,still);pointer(c,o,position,p.led.lost?p.led:lamp,now,p.led.lost?'#8fe0ff':'#ffe08a',still);}
                    else{const at=mid(l.stages[v.step].cell);this.soul(c,at.x-o.x,at.y-o.y,now,.9,still);pointer(c,o,position,at,now,'#8fe0ff',still);}
                }
            },
            // ---- 海上來信：等浪把瓶子推近 ----
            bottles:{
                where(l,i,now,still){const s=l.stages[i],p=mid(s.cell),d=still?0:S.adrift(now);return {x:p.x+s.sea[0]*(22+d*42),y:p.y+s.sea[1]*(22+d*42)};},
                station:(t,v,l,position)=>!v.ready&&by(l.stages[v.step].cell,position,48)?spot(l.stages[v.step].cell,'bottle','漂來的瓶子','撈起'):null,
                use(t,v,l,s,position,save){
                    if(!calm()&&!S.ashore(clock())){root.playSound?.('ui_cancel');return '搆不著。等浪把瓶子推到岸邊再撈。';}
                    if(!advance('bottles',v.step,save))return null;
                    root.playSound?.('item');t.p.read=clock();say(above(mid([s.x,s.y]),40),NOTE[v.step]);
                    return v.step<2?`撈起一只瓶子，讀了信。還有 ${2-v.step} 只。`:'三封信都讀完了，帶回去給玄衡。';
                },
                frame:()=>[],
                ground(c,t,v,l,o,now,position,still){
                    if(v.ready)return;const p=this.where(l,v.step,now,still),x=p.x-o.x,y=p.y-o.y;
                    for(let i=0;i<2;i++){const k=still?.5:(now*.45+i*.5)%1;c.save();c.globalAlpha*=(1-k)*.75;c.strokeStyle='#dffcff';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y+4,11+k*15,4+k*6,0,0,TAU);c.stroke();c.restore();}
                    if(gap(p,position)<170)ring(c,x,y+7,25,still||S.ashore(now)?'#ffe08a':'#a8dff0',2.4,.95);
                    item(c,'bottle',x,y+15+(still?0:Math.sin(now*2.2)*1.6),44,{turn:still?0:Math.sin(now*1.6)*.16});
                },
                overlay(c,t,v,l,o,now,position,still){
                    if(v.ready)return;const p=this.where(l,v.step,now,still),x=p.x-o.x,y=p.y-o.y,close=still||S.ashore(now);
                    glow(c,x,y-6,36,'#7dffd8',close?.26:.12);pointer(c,o,position,p,now,'#a8ffe4',still);
                }
            },
        };
    });
})(window);
