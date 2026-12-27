(function(root){
    'use strict';
    // 各地專屬景物。每張圖一座可互動的主景，加上幾處同風格的陪襯；位置由地圖編號決定，每次都一樣。
    const T=32,CELL=320,COLS=6;
    // [代號, 名稱, 大小(格), 落地寬, 落地深]；順序就是圖集的格子順序。
    const ART=[
        ['fountain','錦鯉許願池',3.5,.8,.34],['teastall','傘下茶座',3.5,.74,.26],['beehive','蜂箱',2.9,.86,.28],['scarecrow','稻草人菜圃',3.3,.92,.34],
        ['sluice','淘金水槽',3.2,.86,.3],['minecart','礦車',3,.86,.28],['dyevat','染布缸',3.3,.9,.3],['firewood','柴堆',2.6,.9,.3],
        ['lanterns','河燈臺',3.3,.84,.3],['ferry','擱岸渡船',3.6,.8,.26],['guqin','石臺古琴',3,.84,.3],['chimes','風鈴架',3,.86,.18],
        ['telescope','觀星筒',3.3,.84,.28],['starchart','星圖石盤',3,.86,.28],['conch','歸潮大螺',2.9,.84,.3],['fishrack','曬魚架',3,.86,.24],
        ['herbbed','靈草藥圃',3,.9,.42],['weiqi','石桌棋局',2.9,.86,.32],['vein','玄晶礦脈',3.3,.88,.32],['stalagmite','晶尖石筍',3.2,.88,.34],
        ['spirit','沉睡樹靈',3.2,.86,.32],['foxshrine','狐仙小祠',3.4,.86,.28],['crane','仙鶴玉盆',3.1,.84,.28],['pillar','纏雲玉柱',3.2,.5,.24],
        ['soullamp','引魂鈴燈',3.1,.5,.24],['lilies','彼岸花叢',2.6,.88,.34],['vortex','混沌石眼',3.4,.88,.26],['beastbone','古獸遺骨',3.6,.9,.32],
        ['swords','殘劍塚',3.1,.88,.3],['charred','雷擊焦木',3.3,.7,.26],['furnace','八卦丹爐',3.6,.8,.28],['lotus','白蓮玉缸',2.8,.86,.36],
        ['meteor','墜星坑',3,.92,.42],['armillary','斷軌星儀',3.1,.8,.28],['drum','龍紋戰鼓',3.3,.84,.28],['banners','金龍旗臺',3.2,.88,.24],
    ];
    const INDEX=Object.fromEntries(ART.map((a,i)=>[a[0],i]));
    // 主景：[景物, 按鍵字, 效果, 顏色(暗/主/亮), 素材, 三種結果]
    const HERO={
        town:['fountain','投幣許願','star',['#1d5a63','#6fe0e6','#fff3b8'],'herb',['銅錢落水，錦鯉甩了甩尾巴，像是聽見了。','水面晃出一圈金光，旁邊的孩子說這是好兆頭。','你默念了一個願望，沒有說出口。']],
        village:['beehive','採蜜','petal',['#7a4a12','#ffc84f','#fff0bb'],'herb',['蜜香撲鼻，蜂群只是繞了你兩圈。','你留下一半，蜜蜂沒有生氣。','巢裡嗡嗡作響，今年的花開得很好。']],
        'village/ore_stream':['sluice','淘洗礦砂','ember',['#6d4712','#ffca55','#fff3c4'],'iron',['水流帶走泥沙，留下幾點亮光。','晃了三晃，盤底沉著小小的鐵砂。','老礦工說，心急的人淘不到東西。']],
        'village/red_maple':['dyevat','攪動染缸','maple',['#7b231d','#ff7a45','#ffd9a0'],'herb',['布匹浮上來，染成了傍晚的顏色。','手指沾上一點赤紅，三天才會褪。','晾著的布隨風揚起，像一整排楓葉。']],
        'village/lantern_ferry':['lanterns','放河燈','lantern',['#6b2a55','#ff9ec4','#fff0c4'],'herb',['河燈輕輕離岸，載著一句沒說完的話。','燈火漂遠，水面多了一顆星。','擺渡人朝你點了點頭。']],
        'village/listening_cloud':['guqin','撫琴','note',['#27566d','#8fe0f2','#f2fdff'],'herb',['一聲清響，雲慢了下來。','你彈得生疏，風卻替你和了一段。','餘音散在石階上，久久不去。']],
        'village/star_ford':['telescope','觀星','star',['#22356f','#8db8ff','#fff6cf'],'iron',['鏡中星河緩緩轉動，有一顆特別亮。','你找到了自己出生那天的星。','流星劃過，鏡片上留下一道光。']],
        'village/returning_tide':['conch','貼耳聽潮','bubble',['#1b5c66','#7fe3dc','#f4fffb'],'herb',['螺裡傳來潮聲，還有誰在喚船歸來。','聽了一會兒，心跳跟浪合成一拍。','海風帶著鹽味，從螺口吹了出來。']],
        azure_foothills:['herbbed','採靈草','bamboo',['#1f5a2f','#8fe07a','#f0ffd0'],'herb',['你只取葉、不傷根，明日還會再長。','露水未乾，藥香正濃。','竹影落在藥圃上，一切都很安靜。']],
        blackstone_cavern:['vein','敲採晶脈','crystal',['#163f77','#58c4ff','#e2f8ff'],'iron',['鎬聲在洞裡迴盪，碎晶落了一地。','晶脈亮了一下，像在呼吸。','敲下一小塊，斷面映出你的臉。']],
        scarlet_forest:['spirit','輕喚樹靈','maple',['#6b2a14','#ff9a4d','#ffe6b0'],'herb',['樹靈翻了個身，掉下幾片葉子給你。','它沒醒，樹洞裡的光卻暖了一些。','林間傳來一聲很輕的哈欠。']],
        nether_abyss:['soullamp','搖響魂鈴','flame',['#3a1c66','#b57bff','#f0dcff'],'herb',['鈴聲過處，徘徊的影子慢慢散去。','紫焰低了低頭，像在行禮。','遠處有人說了聲多謝，回頭卻不見人。']],
        celestial_expanse:['crane','掬水淨手','feather',['#2f6d96','#a8e4ff','#ffffff'],'herb',['清水過手，倦意也被帶走。','水中映出鶴影，抬頭天上卻是空的。','一根白羽落進盆裡，沒有沉下去。']],
        tribulation_ruins:['swords','憑弔殘劍','ember',['#6b2410','#ff8a3d','#ffe0a8'],'iron',['你扶正一柄斷劍，它輕輕鳴了一聲。','劍上的字已看不清，只剩溫度。','風過劍塚，像有人在練最後一招。']],
        stellar_road:['meteor','觸摸星核','star',['#243a86','#7fb4ff','#ffe9a6'],'iron',['星核還帶著天外的餘溫。','裂縫裡的光順著指尖流過。','你聽見極遠處，有星辰轉動的聲音。']],
        grand_void_court:['furnace','添柴煉丹','flame',['#6d3510','#ffae4a','#fff0c0'],'herb',['爐火一旺，八卦紋逐一亮起。','丹香淡淡，可惜火候還差三百年。','爐中劈啪一聲，彈出些許藥渣。']],
        nine_heavens_domain:['drum','擂鼓','scale',['#7a2114','#ffcf5a','#fff5cf'],'iron',['鼓聲如雷，雲層裡有龍應了一聲。','一槌下去，連腳下的金磚都在震。','三通鼓罷，胸中一片開闊。']],
        chaos_sea:['vortex','凝視石眼','shard',['#3c1a70','#a56bff','#8ff0ff'],'iron',['石眼也在看你，然後先眨了眼。','漩渦裡閃過一座還沒出現的城。','你伸手一撈，抓到一片不屬於此世的碎屑。']],
    };
    // 陪襯：同一張圖的其他景物，讓大片重複的樹石有變化。
    const EXTRA={
        town:['teastall','lotus','banners','teastall','lotus','chimes'],village:['scarecrow','firewood','scarecrow','herbbed','teastall'],
        'village/ore_stream':['minecart','stalagmite','minecart','firewood','vein'],'village/red_maple':['firewood','foxshrine','teastall','firewood','weiqi'],
        'village/lantern_ferry':['ferry','lilies','lilies','chimes','ferry'],'village/listening_cloud':['chimes','weiqi','pillar','lotus','chimes'],
        'village/star_ford':['starchart','armillary','weiqi','starchart','meteor'],'village/returning_tide':['fishrack','ferry','fishrack','conch','firewood'],
        azure_foothills:['weiqi','firewood','spirit','weiqi'],blackstone_cavern:['stalagmite','minecart','stalagmite','stalagmite'],
        scarlet_forest:['foxshrine','firewood','lilies','weiqi'],nether_abyss:['lilies','beastbone','lilies','lilies'],
        celestial_expanse:['pillar','pillar','chimes','pillar'],tribulation_ruins:['charred','swords','charred','beastbone','charred'],
        stellar_road:['armillary','starchart','armillary','meteor'],grand_void_court:['lotus','pillar','lotus','pillar','weiqi'],
        nine_heavens_domain:['banners','lotus','banners','banners'],chaos_sea:['beastbone','meteor','beastbone'],
        wood:['spirit','herbbed'],fire:['charred','swords'],metal:['vein','minecart'],water:['lotus','crane'],earth:['stalagmite','beastbone'],
        jade:['herbbed','weiqi'],stone:['stalagmite','minecart'],autumn:['foxshrine','firewood'],nether:['lilies','beastbone'],cloud:['pillar','chimes'],
        ruin:['charred','swords'],star:['armillary','starchart'],court:['lotus','pillar'],gold:['banners','lotus'],chaos:['beastbone','meteor'],
    };
    // 大片雲海與界海上的浮空小島：走不到，只負責讓遠處有東西可看。
    const SKY={celestial_expanse:['pillar','lotus','spirit','chimes','pillar','weiqi'],chaos_sea:['meteor','armillary','beastbone','swords','meteor','charred']};
    const mainOf=entry=>['town','village','region'].includes(entry.kind);
    const listFor=entry=>mainOf(entry)?EXTRA[entry.id]:entry.kind==='interior'?null:EXTRA[entry.theme];
    const heroOf=entry=>mainOf(entry)&&Object.hasOwn(HERO,entry.id)?HERO[entry.id]:null;
    const LIFE=()=>root.PixelWorldLife||require('./pixel-world-life.js');
    function rng(seed){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};}
    const box=(x,y,size)=>({left:x+.5-size/2,right:x+.5+size/2,top:y+.85-size,bottom:y+.92});
    const foot=p=>{const a=ART[p.feature];return {left:p.x+.5-p.size*a[3]/2,right:p.x+.5+p.size*a[3]/2,top:p.y+.85-p.size*a[4],bottom:p.y+.85};};
    const collision=p=>{if(p.isle)return null;const f=foot(p);return {left:f.left*T,right:f.right*T,top:f.top*T,bottom:f.bottom*T};};
    const hits=(a,b,gap=0)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;

    function dress(map){
        const names=listFor(map.entry),hero=heroOf(map.entry);if(!names)return map;
        const L=LIFE(),{width,height,tiles,props}=map,rand=rng(map.seed^0x5f3a),actors=L.ambient(map);
        const open=new Set(['grass','stone','path','bridge','floor','rug']),ground=new Set(['grass','stone']);
        const key=(x,y)=>y*width+x,plain=p=>!p.entrance&&!p.buildingArt&&p.decoration===undefined&&p.feature===undefined&&p.sprite<=5&&p.size<=3.7;
        // 每格能不能站，先算好一次；放上景物後只改被佔住的格子。
        const blocked=new Uint8Array(width*height),mark=(b,v)=>{for(let y=Math.max(0,Math.floor(b.top-.2));y<=Math.min(height-1,Math.floor(b.bottom+.2));y++)for(let x=Math.max(0,Math.floor(b.left-.2));x<=Math.min(width-1,Math.floor(b.right+.2));x++)if(hits(b,{left:x+.28,right:x+.72,top:y+.28,bottom:y+.72}))blocked[key(x,y)]=v;};
        const refresh=()=>{for(let y=0;y<height;y++)for(let x=0;x<width;x++)blocked[key(x,y)]=open.has(tiles[y][x])?0:1;for(const p of props){const b=p.feature!==undefined?foot(p):null,c=b||L.collisionBounds(p);if(c)mark(b||{left:c.left/T,right:c.right/T,top:c.top/T,bottom:c.bottom/T},1);}};
        function flood(){const seen=new Uint8Array(width*height),queue=[key(map.spawn.x,map.spawn.y)];seen[queue[0]]=1;for(let i=0;i<queue.length;i++){const k=queue[i],x=k%width;for(const n of [x?k-1:-1,x<width-1?k+1:-1,k-width,k+width])if(n>=0&&n<seen.length&&!seen[n]&&!blocked[n]){seen[n]=1;queue.push(n);}}return {seen,count:queue.length};}
        refresh();let reach=flood();
        const road=new Int16Array(width*height).fill(99);{const queue=[];for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(['path','bridge'].includes(tiles[y][x])||tiles[y][x]==='stone'&&['town','grand_void_court'].includes(map.entry.id)){road[key(x,y)]=0;queue.push(key(x,y));}for(let i=0;i<queue.length;i++){const k=queue[i],x=k%width;for(const n of [x?k-1:-1,x<width-1?k+1:-1,k-width,k+width])if(n>=0&&n<road.length&&road[n]>road[k]+1){road[n]=road[k]+1;queue.push(n);}}}
        const plaza=['town','grand_void_court'].includes(map.entry.id),placed=[],spots=[...map.portals,...map.stations,map.spawn],marks=map.landmarks||[];
        const order=[...(hero?[[hero[0],true]]:[]),...names.map(n=>[n,false])];
        for(const [name,main] of order){
            const index=INDEX[name],size=ART[index][2],options=[];
            for(let y=4;y<height-3;y++)for(let x=4;x<width-4;x++){
                const p={x,y,size,feature:index},b=box(x,y,size),f=foot(p);
                if(road[key(x,y)]>(main?5:8))continue;
                let ok=true,trees=0;
                for(let j=Math.floor(b.top+1);ok&&j<=Math.floor(f.bottom-.01);j++)for(let i=Math.floor(b.left+.15);i<=Math.floor(b.right-.15);i++)if(!ground.has(tiles[j]?.[i])&&tiles[j]?.[i]!=='solid'){ok=false;break;}
                if(!ok||tiles[y+1]?.[x]===undefined||!open.has(tiles[y+1][x])||!reach.seen[key(x,y+1)])continue;
                if(spots.some(q=>Math.hypot(q.x-x,q.y-(y-1))<(q.group?5:4.2))||marks.some(q=>hits(f,{left:q.x-.3,right:q.x+1.3,top:q.y-.3,bottom:q.y+1.3})))continue;
                if(actors.some(n=>hits(b,{left:n.x-.6,right:n.x+1.6,top:n.y-1.2,bottom:n.y+1.4}))||(map.bridges||[]).some(q=>hits(b,{left:q.left,right:q.right+1,top:q.top,bottom:q.bottom+1},.4)))continue;
                const gone=[];
                for(const q of props){const qb=q.feature!==undefined?box(q.x,q.y,q.size):{left:q.x+.5-(q.size||2)/2,right:q.x+.5+(q.size||2)/2,top:q.y+.85-(q.size||2)*.94,bottom:q.y+.95};if(!hits(b,qb,plain(q)?-.35:.15))continue;if(!plain(q)){ok=false;break;}gone.push(q);if(++trees>3){ok=false;break;}}
                if(!ok)continue;
                // 佔用的格子若還是牆面般的實心格，必須正好是要移走的樹石。
                for(let j=Math.floor(b.top+1);ok&&j<=Math.floor(f.bottom-.01);j++)for(let i=Math.floor(b.left+.15);i<=Math.floor(b.right-.15);i++)if(tiles[j][i]==='solid'&&!gone.some(q=>q.x===i&&q.y===j)){ok=false;break;}
                if(!ok)continue;
                const same=placed.filter(q=>q.feature===index).reduce((d,q)=>Math.min(d,Math.hypot(q.x-x,q.y-y)),30),near=placed.reduce((d,q)=>Math.min(d,Math.hypot(q.x-x,q.y-y)),24);
                if(near<4.5||same<11)continue;
                const life=props.reduce((d,q)=>plain(q)?d:Math.min(d,Math.hypot(q.x-x,q.y-y)),9),center=Math.hypot(x-width/2,y-height/2);
                options.push({p,gone,score:life*.9+Math.min(near,18)*.75-Math.abs((plaza?0:road[key(x,y)])-2.5)*(main?.9:.5)-trees*.5-center*(main?.22:plaza?.2:.08)+rand()*1.5});
            }
            options.sort((a,b)=>b.score-a.score);
            for(const {p,gone} of options.slice(0,6)){
                const removed=gone.map(q=>[q,tiles[q.y][q.x]]);
                for(const [q] of removed){props.splice(props.indexOf(q),1);if(tiles[q.y][q.x]==='solid')tiles[q.y][q.x]='grass';}
                props.push(p);refresh();const next=flood();
                const kept=[...spots,...marks].every(q=>!reach.seen[key(q.x,q.y)]||next.seen[key(q.x,q.y)]);
                // 不得把任何一塊原本走得到的地方圍起來。
                if(kept&&next.seen[key(p.x,p.y+1)]&&next.count>=reach.count-11){
                    p.solid=true;p.name=ART[index][1];reach=next;placed.push(p);
                    if(main){p.hero=true;map.stations.push({id:'feature:'+name,x:p.x,y:p.y+1,label:ART[index][1],service:'feature',verb:hero[1],lift:Math.round((size+.3)*T)});}
                    break;
                }
                props.pop();for(const [q,tile] of removed){props.push(q);tiles[q.y][q.x]=tile;}
            }
        }
        const sky=SKY[map.entry.id];
        if(sky){
            const water=(x,y)=>tiles[y]?.[x]==='water',isles=[];
            for(const name of sky){
                const index=INDEX[name];let best=null;
                for(let y=5;y<height-4;y++)for(let x=5;x<width-5;x++){
                    let ok=true;for(let j=-4;ok&&j<=1;j++)for(let i=-2;i<=2;i++)if(!water(x+i,y+j)){ok=false;break;}
                    if(!ok||props.some(q=>Math.hypot(q.x-x,q.y-y)<4)||isles.some(q=>Math.hypot(q.x-x,q.y-y)<9))continue;
                    // 離岸近一點，走在路上才看得到。
                    let shore=14;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++)if(open.has(tiles[y+j]?.[x+i]))shore=Math.min(shore,Math.hypot(i,j));
                    const score=-Math.abs(shore-4)+isles.reduce((d,q)=>Math.min(d,Math.hypot(q.x-x,q.y-y)),16)*.3+rand();
                    if(!best||score>best.score)best={x,y,score};
                }
                if(best)isles.push({x:best.x,y:best.y,size:ART[index][2]*.86,feature:index,solid:false,isle:true,name:ART[index][1]});
            }
            props.push(...isles);
        }
        refresh();return map;
    }

    const api={ART,HERO,EXTRA,INDEX,dress,collision,foot,heroOf};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelMapFeatures=api;
    if(typeof document==='undefined')return;

    // ---- 畫面 ----
    const image=new Image();image.decoding='async';image.src='assets/pixel-world/map-features.webp?v=1';
    const ready=()=>image.complete&&image.naturalWidth>0,clock=()=>performance.now()/1000;
    const still=()=>root.PixelSettings?.reducedMotion?.()??false;
    const today=()=>Math.floor((Date.now()+8*3600000)/86400000);
    // 互動一次後要等這麼久才能再來；時間記在存檔，重新整理也跳不過。
    const COOLDOWN=30*60*1000;
    function wait(state,id){const used=Number(state?.pixelFeatures?.used?.[id])||0,left=used+COOLDOWN-Date.now();return left>0&&left<=COOLDOWN?left:0;}
    const waitText=ms=>ms>60000?`${Math.ceil(ms/60000)} 分鐘`:`${Math.max(1,Math.ceil(ms/1000))} 秒`;
    let running=null,struck=null;
    const knock=map=>{struck={map,at:clock()};};
    const taken=(state,id)=>state?.pixelFeatures?.day===today()&&!!state.pixelFeatures.done?.[id];
    function draw(ctx,map,item,offset,reduce){
        if(!ready()){root.PixelImageGate?.need(image);return;}
        const [,,size,w]=ART[item.feature],x=item.x-offset.x,S=item.size*T,t=clock(),base=item.y-offset.y,y=base-(item.isle?12+(still()?0:Math.sin(t*.8+item.x)*4):0);
        ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(x+2,base-S*.07+(item.isle?10:0),S*w*(item.isle?.46:.56),S*(item.isle?.09:.13),0,0,Math.PI*2);ctx.fill();
        const act=item.hero&&running?.map===map.id?t-running.at:9,blow=item.hero&&struck?.map===map.id?Math.min(act,t-struck.at):act,jolt=!still()&&blow<.5?Math.sin(blow*32)*(1-blow*2)*.035:0;
        ctx.save();ctx.translate(x,y+2);if(jolt){ctx.rotate(jolt*.5);ctx.scale(1+jolt,1-jolt);}ctx.imageSmoothingEnabled=true;
        const args=[image,item.feature%COLS*CELL,Math.floor(item.feature/COLS)*CELL,CELL,CELL,-S/2,-S,S,S];if(reduce)reduce(ctx,...args);else ctx.drawImage(...args);ctx.restore();
        if(!item.hero)return;
        const hero=HERO[map.id],style={bit:hero[2],c:hero[3]},A=root.PixelPortalArt;if(!A)return;
        // 可以互動的主景會偶爾飄出一點光，遠遠就看得見。
        if(!still()&&act>2&&!wait(root.PixelWorldBridge?.state?.(),map.id)){ctx.save();for(let i=0;i<3;i++){const p=(t*.22+i/3)%1;A.bit(ctx,style,x+Math.sin(t*.9+i*2.1)*S*.3,y-S*(.35+p*.62),3.1,t+i*2,Math.sin(Math.PI*p)*.85);}ctx.restore();}
        if(act<1.9){
            const k=Math.max(0,1-act/1.9);ctx.save();ctx.globalCompositeOperation='lighter';A.glow(ctx,x,y-S*.45,S*(.45+act*.35),hero[3][1],k*.6);ctx.globalCompositeOperation='source-over';
            if(!still())for(let i=0;i<20;i++){const p=(act-i*.022)/1.35;if(p<=0||p>=1)continue;const a=i*2.399,q=S*(.18+.62*p)*(.7+i%4*.13);A.bit(ctx,style,x+Math.cos(a)*q,y-S*.42+Math.sin(a)*q*.55-S*.55*p+S*.35*p*p,3.4+i%3*1.3,act*3+i,Math.sin(Math.PI*Math.min(1,p*1.15+.05)));}
            ctx.restore();
        }
    }
    function caption(ctx,map,offset,view){
        if(!running||running.map!==map.id)return;const t=clock()-running.at,life=2.6+running.text.length*.09;if(t>life){running=null;return;}
        const k=Math.min(1,t/.18,(life-t)/.3),x=(running.x+.5)*T-offset.x,y=(running.y-1+.85)*T-offset.y-running.lift;
        root.PixelPetLife?.bubble(ctx,view,x,y+6,running.text,k);
        if(running.gain&&t<2.4){const p=t/2.4;ctx.save();ctx.globalAlpha=Math.min(1,t*6,(1-p)*3);ctx.font='bold 16px "Microsoft JhengHei", sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#33220f';const gy=y+running.lift*.72-p*26;ctx.strokeText(running.gain,x,gy);ctx.fillStyle='#ffe59a';ctx.fillText(running.gain,x,gy);ctx.restore();}
    }

    // ---- 互動：每座主景每天第一次有少量素材；每次互動後都要等冷卻 ----
    const NAMES={herb:'靈草',iron:'鐵礦'};
    function use(map,station,save){
        const hero=heroOf(map.entry);if(!hero||wait(gameState,map.id))return null;
        const state=gameState,first=!taken(state,map.id),lines=hero[5];let gain='',text=lines[Math.floor(Math.random()*lines.length)];
        const material=hero[4],n=1+(state.player.level>=30?1:0)+(state.player.level>=70?1:0)+(root.PixelWeather?.scene(map.id,new Date()).rainbow?1:0),type=material==='herb'?'alchemy':'forging';
        const before=[state.player[type],state.pixelFeatures].map(v=>JSON.stringify(v??null));
        const old=state.pixelFeatures,ledger=state.pixelFeatures={version:1,day:today(),done:old?.day===today()?{...old.done}:{},used:{...old?.used,[map.id]:Date.now()}};
        if(first){
            const craft=state.player[type] ||= {recipes:[],materials:{},level:1,exp:0};craft.materials ||= {};
            craft.materials[material]=(Number(craft.materials[material])||0)+n;ledger.done[map.id]=true;gain=`${NAMES[material]} +${n}`;
        }
        if(!save()){
            const [craft,features]=before.map(v=>JSON.parse(v));
            if(craft===null)delete state.player[type];else state.player[type]=craft;
            if(features===null)delete state.pixelFeatures;else state.pixelFeatures=features;
            gain='';text='存檔失敗，這次互動不算，請再試一次。';
        }
        running={map:map.id,at:clock(),x:station.x,y:station.y,lift:station.lift,text,gain};
        root.PixelAudio?.play?.(gain?'reward':'click');
        return {text,gain};
    }
    Object.assign(api,{knock,image,ready,draw,caption,use,taken,wait,waitText,COOLDOWN});
    Object.defineProperty(api,'running',{get:()=>running});
})(typeof window!=='undefined'?window:globalThis);
