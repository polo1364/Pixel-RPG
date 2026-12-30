// Errands that only turn up in certain weather. Rules, daily limits, rewards and routes; no page access.
(function(root){
    'use strict';
    const T=32,DAILY=3;
    // `from` is the open ground beside the giver; `areas` are the places each stage may lie in (left, top, right, bottom).
    const QUESTS={
        tracks:{title:'雪中足跡',map:'celestial_expanse',weather:['snow','blizzard'],season:'下雪或暴風雪',giver:'dugui',giverName:'杜歸',place:'蒼穹天域',steps:3,from:[11,17],
            areas:[[[19,18,28,23]],[[18,6,31,10],[14,29,29,31]],[[34,12,45,20],[33,28,40,31]]],
            decoys:[[[29,18,41,21]],[[4,12,13,15],[34,18,42,21]]],
            goals:['跟著雪地上的小鞋印，找到阿桃第一次停下的地方','鞋印分成兩路，跟著鞋印走，不是三趾的鳥印','再跟一段鞋印，阿桃應該就在前面'],report:'阿桃找到了，回去告訴杜歸',memento:'阿桃的紅手套',material:'herb'},
        drum:{title:'鼓引歸人',map:'nine_heavens_domain',weather:['blizzard'],season:'暴風雪',giver:'axing',giverName:'阿星',place:'九霄神域',steps:3,beats:4,
            starts:[[22,9],[28,15],[27,32]],stands:[[21,26],[27,26],[24,27]],
            goals:['到龍紋戰鼓前，趁光圈合攏時擊鼓，引第一個人回來','鼓聲不能停，還有兩個人在風雪裡','再擊一陣鼓，引最後一個人回來'],report:'三個人都回來了，去告訴阿星',memento:'阿星的小風車',material:'iron'},
        lamps:{title:'霧裡燈聲',map:'azure_foothills',weather:['fog'],season:'濃霧',giver:'azhao',giverName:'阿照',place:'青雲山麓',steps:3,from:[9,14],avoid:[[36,16],[10,18],[8,14]],
            areas:[[[14,14,23,18]],[[25,10,34,17]],[[27,16,43,18],[21,25,34,31]]],
            goals:['循著鈴聲在霧裡找到熄滅的石燈，把它點亮','鈴聲又響了，找到第二盞石燈','再點亮最後一盞，山路就接起來了'],report:'小芩循著燈火下山了，回去告訴阿照',memento:'小銅鈴',material:'herb'},
        letters:{title:'追回信箋',map:'scarlet_forest',weather:['gale'],season:'狂風落葉',giver:'wenmo',giverName:'聞墨',place:'赤霞古林',steps:3,from:[11,16],avoid:[[36,14],[10,19],[10,16]],
            areas:[[[14,12,27,20]],[[15,21,29,27],[22,8,34,13]],[[29,13,40,21],[28,24,41,30]]],
            goals:['第一張信箋被風捲進林子，趁風停時撿起來','還有兩張信箋，風一起就會飛走，風停再靠近','最後一張飛得最遠，追上去撿回來'],report:'三張信箋都追回來了，交給聞墨',memento:'紅楓書籤',material:'herb'},
        embers:{title:'餘燼未冷',map:'tribulation_ruins',weather:['embers'],season:'劫灰火雨',giver:'luoxuan',giverName:'洛玄',place:'萬劫仙墟',steps:3,from:[11,15],avoid:[[10,18],[10,15]],
            areas:[[[22,9,30,12]],[[5,17,14,23],[20,14,27,16]],[[28,17,37,20],[34,9,44,12]]],
            goals:['撿起還燒著的餘燼，趁熱送到殘劍塚','再送一塊餘燼，劍身剛有一點溫度','送來最後一塊餘燼，把劍喚醒'],report:'殘劍醒了，回去告訴洛玄',memento:'不冷的劫灰',material:'iron'},
        stars:{title:'接星',map:'stellar_road',weather:['meteors'],season:'流星雨',giver:'xiaoman',giverName:'小滿',place:'星河古道',steps:3,beats:2,from:[9,15],avoid:[[10,18],[8,15]],
            goals:['在空曠處等流星落下，光圈合攏時接住','接得很穩，再接兩顆','最後兩顆，信就能寄出去了'],report:'星星都接到了，拿去給小滿',memento:'星光郵戳',material:'iron'},
        blossoms:{title:'一爐春色',map:'grand_void_court',weather:['petals'],season:'花瓣雨',giver:'mengjian',giverName:'孟簡',place:'太虛仙庭',steps:4,from:[11,17],avoid:[[10,20],[10,17],[33,13]],
            heaps:[[[3,9,11,13],[3,21,11,26],[14,9,20,11]],[[15,14,20,19],[22,20,28,25],[24,9,30,12]],[[36,13,43,17],[36,21,43,25],[36,3,43,7]]],
            goals:['底香要暖：收一捧粉色的桃花瓣','中間要清：收一捧白色的梨花瓣','收尾要靜：收一捧紫色的藤花瓣','把三種花瓣送進八卦丹爐'],report:'春香已經點上，回去告訴孟簡',memento:'春色香囊',material:'herb'},
        souls:{title:'送魂過橋',map:'nether_abyss',weather:['ghostfire'],season:'冥火飄雨',giver:'lusheng',giverName:'陸生',place:'幽冥深淵',steps:3,from:[11,17],avoid:[[36,13],[10,20],[10,17]],
            areas:[[[4,13,8,16]],[[4,19,11,22]],[[4,8,11,12],[3,25,8,27]]],
            goals:['找到河西岸迷路的魂火，慢慢帶它過橋到引魂鈴燈','還有兩朵魂火，走太快它會跟不上','帶最後一朵魂火過橋'],report:'三朵魂火都過橋了，回去告訴陸生',memento:'渡橋燈芯',material:'herb'},
        bottles:{title:'海上來信',map:'chaos_sea',weather:['aurora'],season:'極光',giver:'xuanheng',giverName:'玄衡',place:'混沌界海',steps:3,from:[19,6],avoid:[[10,18],[19,5]],shore:true,
            areas:[[[14,4,25,12]],[[18,11,33,16],[19,22,35,25]],[[3,12,13,21],[3,23,17,29]]],
            goals:['沿著岸邊找漂流瓶，等浪把它推近再撈起','極光下還有兩只瓶子，信沒有讀完','找到最後一只漂流瓶'],report:'三封信都讀完了，帶回去給玄衡',memento:'極光瓶塞',material:'iron'},
    };
    const has=id=>Object.hasOwn(QUESTS,id);
    const dayOf=now=>Math.floor((now+8*3600000)/86400000);
    function book(state){
        const raw=state?.pixelWeatherQuests;
        return {version:1,day:Number(raw?.day)||0,done:Array.isArray(raw?.done)?raw.done.filter(has):[],active:raw?.active&&typeof raw.active==='object'?raw.active:{},
            total:raw?.total&&typeof raw.total==='object'?raw.total:{},keepsakes:Array.isArray(raw?.keepsakes)?raw.keepsakes.filter(has):[]};
    }
    const doneToday=(state,now)=>{const b=book(state);return b.day===dayOf(now)?b.done:[];};
    function view(state,id,now=Date.now()){
        const q=QUESTS[id],b=book(state),raw=Object.hasOwn(b.active,id)?b.active[id]:null,step=raw?Math.max(0,Math.min(q.steps,Math.floor(Number(raw.step)||0))):0;
        return {id,accepted:!!raw,step,ready:!!raw&&step>=q.steps,seed:raw?Math.floor(Number(raw.seed)||0):0,done:doneToday(state,now).includes(id),total:Number(b.total[id])||0,keepsake:b.keepsakes.includes(id),
            goal:raw?step>=q.steps?q.report:q.goals[step]:''};
    }
    // Accepting needs the weather; once accepted, the errand can be finished under any sky.
    function action(state,npcId,mapId,weather,now=Date.now()){
        for(const id of Object.keys(QUESTS)){
            const q=QUESTS[id];if(q.giver!==npcId||q.map!==mapId)continue;
            const v=view(state,id,now);
            if(v.ready)return {id,type:'claim'};
            // 每天合計三件：手上進行中的也算，免得先接一堆再一次回報。
            if(!v.accepted&&!v.done&&doneToday(state,now).length+Object.keys(book(state).active).filter(has).length<DAILY&&q.weather.includes(weather))return {id,type:'accept'};
        }
        return null;
    }
    function reward(state,id){
        const p=state.player,level=Math.max(1,Number(p.level)||1),need=Math.max(100,Number(p.expToNext)||100);
        return {gold:200+level*12,exp:Math.floor(Math.min(need*.5,60+need*.03)),material:QUESTS[id].material,count:2+(level>=30?1:0)+(level>=70?1:0),keepsake:!book(state).keepsakes.includes(id)};
    }
    // Changes the errand book only; money and experience are paid by the caller in the same save.
    function apply(state,event,now=Date.now()){
        const id=event.id;if(!has(id))return false;
        const b=book(state),v=view(state,id,now),today=dayOf(now),next={...b,active:{...b.active},total:{...b.total},keepsakes:[...b.keepsakes],done:b.day===today?[...b.done]:[],day:today};
        if(event.type==='accept'){
            if(action(state,QUESTS[id].giver,QUESTS[id].map,event.weather,now)?.type!=='accept')return false;
            next.active[id]={step:0,seed:today*7+v.total};
        }else if(event.type==='step'){
            if(!v.accepted||v.ready||event.step!==v.step)return false;
            next.active[id]={...b.active[id],step:v.step+1};
        }else if(event.type==='claim'){
            if(!v.ready)return false;
            delete next.active[id];next.done.push(id);next.total[id]=v.total+1;if(!v.keepsake)next.keepsakes.push(id);
        }else return false;
        state.pixelWeatherQuests=next;return true;
    }

    // ---- Routes ---------------------------------------------------------------
    function random(seed){let a=seed>>>0;return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
    const middle=c=>({x:(c[0]+.5)*T,y:(c[1]+.5)*T});
    // Shortest walk over open tiles, then corners cut wherever a body fits straight through.
    function route(D,map,from,to){
        const w=map.width,h=map.height,open=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&D.canStand(map,(x+.5)*T,(y+.5)*T,9);
        const start=from[1]*w+from[0],goal=to[1]*w+to[0],back=new Map([[start,-1]]),queue=[start];
        for(let i=0;i<queue.length&&!back.has(goal);i++){
            const k=queue[i],x=k%w,y=(k-x)/w;
            for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=(y+dy)*w+x+dx;if(!back.has(n)&&open(x+dx,y+dy)){back.set(n,k);queue.push(n);}}
        }
        if(!back.has(goal))return null;
        const cells=[];for(let k=goal;k!==-1;k=back.get(k))cells.unshift(middle([k%w,Math.floor(k/w)]));
        const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/7);for(let i=1;i<n;i++)if(!D.canStand(map,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,9))return false;return true;};
        const line=[cells[0]];
        for(let i=0;i<cells.length-1;){let j=Math.min(cells.length-1,i+9);while(j>i+1&&!clear(cells[i],cells[j]))j--;line.push(cells[j]);i=j;}
        return line;
    }
    const lengthOf=line=>line.reduce((sum,p,i)=>i?sum+Math.hypot(p.x-line[i-1].x,p.y-line[i-1].y):0,0);
    function along(line,distance){
        for(let i=1;i<line.length;i++){
            const a=line[i-1],b=line[i],d=Math.hypot(b.x-a.x,b.y-a.y);
            if(distance<=d||i===line.length-1){const t=d?Math.min(1,distance/d):0;return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)};}
            distance-=d;
        }
        return {...line[0],a:0};
    }
    // Each item draws its own number first. A comparator that draws numbers itself gives no fixed order:
    // the same seed then moved the hiding places between two visits to one map.
    const shuffled=(items,next)=>items.map(item=>({item,n:next()})).sort((a,b)=>a.n-b.n).map(d=>d.item);
    // Draws open cells from boxes, clear of doors, stations and people, and only ones that can be walked to.
    function picker(D,map,q,seed){
        const next=random(seed*2654435761),keep=[...map.portals,...(map.stations||[]),...map.landmarks||[],...(q.avoid||[]).map(([x,y])=>({x,y}))];
        // Tall scenery standing in front would hide whatever lies here.
        const hidden=(x,y)=>map.props.some(p=>{const s=Number(p.size)||1;return p.y>=y-.2&&p.y+.85-s<y+.4&&Math.abs(p.x-x)<s/2+.3;});
        const pick=(boxes,from,min,fits)=>search(boxes,from,min,fits,true)||search(boxes,from,min,fits,false);
        const search=(boxes,from,min,fits,seen)=>{
            for(const box of shuffled(boxes,next)){
                const list=[];for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++)if(D.canStand(map,(x+.5)*T,(y+.5)*T,13)&&Math.hypot(x-from[0],y-from[1])>=min&&!keep.some(k=>Math.hypot(k.x-x,k.y-y)<3)&&!(seen&&hidden(x,y))&&(!fits||fits(x,y)))list.push([x,y]);
                while(list.length){const cell=list.splice(Math.floor(next()*list.length),1)[0],line=route(D,map,from,cell);if(line)return {cell,line};}
            }
            return null;
        };
        return {next,pick};
    }
    // Open water two tiles deep beside a cell, for things that float in.
    function seaward(map,x,y){
        const wet=(x,y)=>map.tiles[y]?.[x]==='water';
        return [[0,1],[1,0],[-1,0],[0,-1]].find(([dx,dy])=>wet(x+dx,y+dy)&&wet(x+dx*2,y+dy*2))||null;
    }
    // Where everything lies for one of the later errands; the same seed always gives the same places.
    function layout(D,map,id,seed){
        const q=QUESTS[id],{next,pick}=picker(D,map,q,seed),stages=[];let from=q.from;
        if(id==='blossoms'){
            for(const boxes of q.heaps){
                const kinds=shuffled([0,1,2],next),heaps=boxes.map((b,i)=>({kind:kinds[i],...pick([b],from,3)}));
                if(heaps.some(h=>!h.cell))return null;
                stages.push({heaps,cell:heaps.find(h=>h.kind===stages.length).cell});
            }
            const furnace=map.stations.find(s=>s.id==='feature:furnace');return furnace&&{stages:[...stages,{heaps:[],cell:[furnace.x,furnace.y]}]};
        }
        for(let i=0;i<q.steps;i++){
            const spot=pick(q.areas[i],from,id==='letters'||id==='bottles'?4:5,q.shore?(x,y)=>!!seaward(map,x,y):null);if(!spot)return null;
            if(q.shore)spot.sea=seaward(map,...spot.cell);
            if(id==='letters'){
                // Places the sheet settles: each a short flight from the last.
                spot.rests=[spot.cell];
                while(spot.rests.length<4){const [x,y]=spot.rests.at(-1),box=[Math.max(2,x-6),Math.max(2,y-5),Math.min(map.width-3,x+6),Math.min(map.height-3,y+5)],n=pick([box],[x,y],3.5,(a,b)=>spot.rests.every(r=>Math.hypot(r[0]-a,r[1]-b)>=3));if(!n)return null;spot.rests.push(n.cell);}
            }
            stages.push(spot);from=id==='embers'||id==='souls'?q.from:spot.cell;
        }
        const out={stages},goal={embers:'feature:swords',souls:'feature:soullamp'}[id];
        if(goal){
            const s=map.stations.find(s=>s.id===goal);if(!s)return null;
            const stand=[[0,1],[1,1],[-1,1],[1,0],[-1,0],[0,0]].map(([dx,dy])=>[s.x+dx,s.y+dy]).find(([x,y])=>D.canStand(map,(x+.5)*T,(y+.5)*T,9));if(!stand)return null;
            for(const g of stages){g.carry=route(D,map,g.cell,stand);if(!g.carry)return null;}
            out.goal=s;
        }
        if(id==='lamps'&&!(out.home=route(D,map,from,q.from)))return null;
        return out;
    }
    // Every stage of one search: where the child stopped, the tracks there, and the birds that cross them.
    function search(D,map,seed){
        const q=QUESTS.tracks,{pick}=picker(D,map,q,seed);
        const stages=[];let from=q.from;
        for(let i=0;i<q.steps;i++){
            const spot=pick(q.areas[i],from,i?7:6);if(!spot)return null;
            stages.push({...spot,decoy:i?pick(q.decoys[i-1].filter(b=>spot.cell[0]<b[0]-2||spot.cell[0]>b[2]+2||spot.cell[1]<b[1]-2||spot.cell[1]>b[3]+2),from,6):null});from=spot.cell;
        }
        const home=route(D,map,from,q.from);
        return home&&{stages,home};
    }
    // Paths the lost travellers walk in from, one for each round of drumming.
    const walkers=(D,map)=>QUESTS.drum.starts.map((s,i)=>route(D,map,s,QUESTS.drum.stands[i]));

    // ---- Drum timing ------------------------------------------------------------
    const PERIOD=1.5,WINDOW=.27;
    // 0 when the ring touches the drum; the ring keeps closing whether or not anyone plays.
    const offBeat=time=>{const p=(time%PERIOD+PERIOD)%PERIOD;return Math.min(p,PERIOD-p);};
    const good=time=>offBeat(time)<=WINDOW;
    // Gusts blow for a while, then drop; loose paper only lies still in between.
    const GUST=4.2,gusting=time=>(time%GUST+GUST)%GUST<2.2;
    // How far out a bottle rides, 0 at the shore to 1 at sea.
    const SWELL=4,adrift=time=>.5-.5*Math.cos(time/SWELL*Math.PI*2),ashore=time=>adrift(time)<.3;
    // An ember stays hot long enough for a walk at an ordinary pace, with some to spare.
    const heatOf=line=>lengthOf(line)/125*1.5+4;

    const api={QUESTS,DAILY,PERIOD,WINDOW,book,view,action,reward,apply,doneToday,dayOf,route,lengthOf,along,search,layout,walkers,offBeat,good,gusting,adrift,ashore,heatOf};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelWeatherQuestSystem=api;
})(typeof window!=='undefined'?window:globalThis);
