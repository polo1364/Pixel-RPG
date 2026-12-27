// Living scenery for outdoor maps: flowing water, leaping fish, wind-bent plants and drifting weather.
// Visual only. It keeps its own random numbers, so battles and drops never see an extra Math.random call.
(function(root){
    'use strict';
    const T=32,CELL=2,PER=T/CELL;
    // look: what the wind carries. wind: how open the land is. fog: standing mist in clear weather.
    const AIR={
        jade:{bits:['#a9d65c','#7fb53f','#f4c3d2'],wind:1,fog:0},
        wood:{bits:['#c5df7a','#f7dce6','#ffffff'],wind:1,fog:0},
        autumn:{bits:['#e0633a','#f0a94e','#c9432f'],wind:1.1,dense:3,large:true,fog:0},
        stone:{bits:['#aab6c4','#7f8fa3'],wind:.25,fog:.4,dust:true},
        nether:{bits:['#c79bff','#8f6fd0'],wind:.6,fog:1},
        cloud:{bits:['#ffffff','#f6dfe6'],wind:1.2,fog:.9},
        ruin:{bits:['#8d8078','#ff9a4a','#6d625c'],wind:1.1,fog:0,dust:true},
        star:{bits:['#cfe0ff','#a9c6ff'],wind:.5,fog:.6},
        court:{bits:['#ffd9e2','#ffffff','#ffe9b0'],wind:.8,fog:.7},
        gold:{bits:['#ffd25a','#fff0b8'],wind:1.2,fog:.35},
        chaos:{bits:['#e08aff','#7fe0ff'],wind:.8,fog:1},
        fire:{bits:['#8d8078','#ff9a4a'],wind:.7,fog:0,dust:true},
        water:{bits:['#dff4ff','#ffffff'],wind:.8,fog:.6},
        earth:{bits:['#d9b36c','#b98d4c'],wind:1.2,dense:2.2,fog:0,dust:true},
        metal:{bits:['#c8d4e0','#9fb3c8'],wind:.5,fog:.3,dust:true},
    };
    const KOI=[['#f4f0e6','#e8552f','#a5331f'],['#ffb63d','#ffe28a','#b8691c'],['#9fc4d8','#e4f2f7','#4c7590']];
    const SPIRIT=[['#c9a4ff','#f1e2ff','#7a55b8'],['#86d9f0','#e0fbff','#3f86a8']];
    const TAU=Math.PI*2;
    const wrap=(v,span)=>((v%span)+span)%span;
    function rngFrom(seed){let s=seed>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    const air=map=>AIR[map.entry?.theme]||AIR.jade;
    const outdoor=map=>!!map.entry&&map.entry.kind!=='interior'&&!!map.tiles;

    // ---- Wind -------------------------------------------------------------
    // Gusts travel left to right across the land, so neighbouring trees bend one after another.
    function gust(time,x=0){
        const t=time-x/260;
        return Math.max(0,.5+.32*Math.sin(t*.55)+.24*Math.sin(t*.93+1.7)+.14*Math.sin(t*1.9+.6));
    }
    // Distance the air has moved; the exact integral of a gentle gust, so drifting bits never jump.
    const travelled=time=>time*.5-.32/.55*Math.cos(time*.55)-.24/.93*Math.cos(time*.93+1.7);
    function force(map,weather){return air(map).wind*(GUSTY[weather]||1);}
    const GUSTY={storm:1.9,blizzard:2.1,rain:1.35,gale:2.7,petals:1.3,embers:1.2,fog:.5};
    // Swaying plants follow the change of weather little by little instead of jumping.
    function swing(map,weather){
        const sky=root.PixelWeather?.scene(map.id,new Date()),now=force(map,weather);
        return sky?.next?now+(force(map,sky.next)-now)*sky.mix:now;
    }
    // Sideways reach of the plant's top, as a share of its height.
    function bend(map,item,time,weather){
        const flex=item.decoration===13?.075:item.sprite===1?.05:.034;
        const sway=Math.sin(time*2.1+item.x*.045+item.y*.031)*.3+Math.sin(time*3.7+item.x*.021)*.12;
        return flex*swing(map,weather)*(gust(time,item.x)*.95+sway);
    }
    const bends=item=>!item.entrance&&!item.buildingArt&&(item.decoration===undefined?item.sprite<=3:item.decoration===13);
    // Four stacked shears make a smooth curve: roots stay put and the crown moves most.
    function drawBent(ctx,image,sx,sy,sw,sh,x,y,w,h,amount){
        const bands=4,shift=t=>amount*h*Math.pow(1-t,1.6);
        for(let i=0;i<bands;i++){
            // Whole-pixel joints: a fractional joint would leave a pale seam across the crown.
            const a=Math.round(h*i/bands)/h,b=i===bands-1?1:Math.round(h*(i+1)/bands)/h,ya=y+h*a,yb=y+h*b,k=(shift(a)-shift(b))/(ya-yb),lap=i<bands-1?1:0;
            ctx.save();ctx.transform(1,0,k,1,shift(a)-k*ya,0);
            ctx.drawImage(image,sx,sy+sh*a,sw,sh*(b-a)+lap,x,ya,w,yb-ya+lap*h/sh);
            ctx.restore();
        }
    }

    // ---- Water ------------------------------------------------------------
    const waters=new WeakMap();
    // Distance along each river, measured from one end, gives every tile a downstream direction.
    function flowField(map){
        const {width:w,height:h,tiles}=map,wet=(x,y)=>{const t=tiles[y]?.[x];return t==='water'||t==='bridge';};
        const dist=new Int32Array(w*h).fill(-1),seen=new Uint8Array(w*h),level=new Float64Array(w*h),steps=[[1,0],[-1,0],[0,1],[0,-1]];
        const walk=(start,mark)=>{
            const queue=[start],local=new Map([[start,0]]);
            for(let i=0;i<queue.length;i++){
                const c=queue[i],x=c%w,y=c/w|0;
                for(const[dx,dy]of steps){const n=(y+dy)*w+x+dx;if(wet(x+dx,y+dy)&&!local.has(n)){local.set(n,local.get(c)+1);queue.push(n);}}
            }
            if(mark)for(const[c,d]of local){dist[c]=d;seen[c]=1;}
            return queue;
        };
        for(let c=0;c<w*h;c++)if(!seen[c]&&wet(c%w,c/w|0)){
            const cells=walk(c),far=cells.at(-1),other=walk(far).at(-1);
            // Water runs from the higher end of the picture to the lower one.
            const source=(far/w|0)<=(other/w|0)?far:other,mouth=source===far?other:far;
            walk(source,true);
            // Step counts point diagonally on open water. Relaxing them into a potential between both
            // ends, with no flow through the banks, makes the current follow the bed instead.
            const span=dist[mouth]||1;for(const n of cells)level[n]=dist[n]/span;
            for(let pass=0;pass<160;pass++)for(let k=0;k<cells.length;k++){
                const n=cells[pass&1?cells.length-1-k:k];if(n===source||n===mouth)continue;
                const x=n%w,y=n/w|0;let sum=0,count=0;
                for(const[dx,dy]of steps)if(wet(x+dx,y+dy)){sum+=level[(y+dy)*w+x+dx];count++;}
                if(count)level[n]+=1.7*(sum/count-level[n]);
            }
        }
        const field=new Float32Array(w*h*2);
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const c=y*w+x;if(dist[c]<0)continue;
            let fx=0,fy=0;
            for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
                if(!wet(x+dx,y+dy)||!dx&&!dy)continue;
                const d=level[(y+dy)*w+x+dx]-level[c];fx+=dx*d;fy+=dy*d;
            }
            const n=Math.hypot(fx,fy)||1;field[c*2]=fx/n;field[c*2+1]=fy/n;
        }
        return field;
    }
    function waterOf(map){
        if(waters.has(map))return waters.get(map);
        const cells=[];
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)if(map.tiles[y][x]==='water')cells.push([x,y]);
        const shape=cells.length?root.PixelWorldArt.waterShape(map):null;
        // Ice and cloud floors share the water tile; they neither flow nor hold fish.
        if(!shape||shape.frozen){waters.set(map,null);return null;}
        const flow=flowField(map),rand=rngFrom(map.seed+211),streaks=[],deep=[];
        for(const[x,y]of cells){
            const c=y*map.width+x;
            for(let n=rand()<.4?0:1;n<2;n++)streaks.push({x:(x+rand())*PER,y:(y+rand())*PER,fx:flow[c*2],fy:flow[c*2+1],
                phase:rand(),speed:.2+rand()*.16,length:7+rand()*9,light:rand()<.72});
            const inside=(dx,dy)=>shape.depth((x+.5+dx)*PER|0,(y+.5+dy)*PER|0)>.8;
            if(inside(0,0)&&(inside(.8,0)||inside(-.8,0)))deep.push({x:(x+.5)*T,y:(y+.5)*T,left:inside(-.8,0),right:inside(.8,0)});
        }
        const data={shape,streaks,deep,molten:shape.molten,rand,jumps:[],next:0};
        waters.set(map,data);return data;
    }
    let layer=null;
    function scratch(w,h){
        layer||=document.createElement('canvas');
        if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
        const c=layer.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,w,h);return c;
    }
    // Curves on a half-size layer, enlarged with smoothing: no square steps, at a quarter of the cost.
    function drawWater(ctx,map,view,offset,time,weather){
        const water=waterOf(map);if(!water)return;
        const left=Math.round(offset.x),top=Math.round(offset.y),{shape}=water;
        const ox=Math.floor(left/CELL),oy=Math.floor(top/CELL),w=Math.ceil(view.width/CELL)+2,h=Math.ceil(view.height/CELL)+2,speed=(water.molten?.45:1)*(weather==='storm'?1.6:weather==='rain'?1.25:1);
        const seen=water.streaks.filter(s=>s.x>ox-40&&s.y>oy-40&&s.x<ox+w+40&&s.y<oy+h+40);
        if(!seen.length)return;
        const c=scratch(w,h);
        // A crest is a thin curved sliver, pointed at both ends, lying along the current.
        // Crests of equal colour and strength share one path, so a wide river costs a dozen fills, not hundreds.
        const LEVELS=6,groups=new Map(),group=(light,level)=>{const key=light+level;if(!groups.has(key))groups.set(key,{light,level,path:new Path2D()});return groups.get(key).path;};
        const sliver=(path,s,run,lift,thick)=>{
            const x=s.x+s.fx*run-ox-s.fy*lift,y=s.y+s.fy*run-oy+s.fx*lift,l=s.length/2,sway=Math.sin(s.phase*6+time*1.4)*2.6;
            const ax=x-s.fx*l,ay=y-s.fy*l,bx=x+s.fx*l,by=y+s.fy*l,mx=x-s.fy*sway,my=y+s.fx*sway;
            path.moveTo(ax,ay);path.quadraticCurveTo(mx-s.fy*thick,my+s.fx*thick,bx,by);path.quadraticCurveTo(mx+s.fy*thick,my-s.fx*thick,ax,ay);
        };
        for(const s of seen){
            const p=wrap(time*s.speed*speed+s.phase,1),run=(p-.5)*38,alpha=Math.sin(p*Math.PI);
            if(alpha<.05||!s.fx&&!s.fy)continue;
            const level=Math.max(1,Math.round(alpha*LEVELS));
            sliver(group(s.light?'under':'dark',level),s,run,s.light?.9:0,1);
            if(s.light)sliver(group('light',level),s,run,0,.95);
        }
        const strength={under:.4,dark:.5,light:water.molten?.55:.9};
        for(const name of ['under','dark','light'])for(const g of groups.values())if(g.light===name){
            c.fillStyle=name==='light'?(water.molten?'#ffb45a':shape.foam):shape.dark;c.globalAlpha=g.level/LEVELS*strength[name];c.fill(g.path);
        }
        // Shore foam: thin contour bands light up one after another, like small waves running in.
        for(let i=0;i<shape.bands.length;i++){
            const a=Math.sin(time*(water.molten?.9:1.7)+i*1.25);if(a<=0)continue;
            c.globalAlpha=a*.55;c.drawImage(shape.bands[i],-ox,-oy);
        }
        if((weather==='rain'||weather==='storm')&&!water.molten){
            c.strokeStyle='#e6f7ff';c.lineWidth=.6;const n=Math.round(w*h/(weather==='storm'?420:700));
            for(let i=0;i<n;i++){
                const cycle=time*(1.5+i%5*.17)+i*.618,p=wrap(cycle,1),k=Math.floor(cycle),r=1+p*4.5;
                c.globalAlpha=(1-p)*.75;c.beginPath();c.ellipse(wrap(i*97.3+k*61.7-ox,w),wrap(i*53.9+k*37.1-oy,h),r,r*.42,0,0,TAU);c.stroke();
            }
        }
        c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(shape.mask,-ox,-oy);
        // destination-in only clears what the mask picture covers; past the map edge nothing was drawn.
        ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(layer,ox*CELL-left,oy*CELL-top,w*CELL,h*CELL);ctx.restore();
    }

    // ---- Fish -------------------------------------------------------------
    const LURK=.9,LEAP=.95,SETTLE=1.1;
    function fishItems(map,view,offset,time){
        const water=waterOf(map);if(!water||water.molten||!water.deep.length)return [];
        water.jumps=water.jumps.filter(j=>time>=j.start&&time<j.start+LURK+LEAP+SETTLE);
        if(!water.next||water.next>time+9)water.next=time+1.2+water.rand()*1.5;
        if(time>=water.next){
            water.next=time+2.2+water.rand()*3.4;
            const seen=water.deep.filter(d=>d.x>offset.x+30&&d.x<offset.x+view.width-30&&d.y>offset.y+60&&d.y<offset.y+view.height-20
                &&!water.jumps.some(j=>Math.hypot(j.x-d.x,j.y-d.y)<70));
            if(seen.length&&water.jumps.length<3){
                const spot=seen[Math.floor(water.rand()*seen.length)],dir=spot.right&&(!spot.left||water.rand()<.5)?1:-1;
                const spirit=['nether','star','chaos'].includes(map.entry.theme),kinds=spirit?SPIRIT:KOI;
                water.jumps.push({x:spot.x,y:spot.y,dir,start:time,rise:24+water.rand()*14,reach:20+water.rand()*8,colors:kinds[Math.floor(water.rand()*kinds.length)]});
            }
        }
        return water.jumps.map(j=>({x:j.x,y:j.y+4,fish:j,age:time-j.start}));
    }
    // Smooth building blocks shared by every effect.
    const dot=(ctx,x,y,rx,ry=rx,turn=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,turn,0,TAU);ctx.fill();};
    const stamp=(ctx,path,x,y,turn=0,sx=1,sy=sx)=>{ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(sx,sy);ctx.fill(path);ctx.restore();};
    const STAR=new Path2D('M0-1Q.12-.12 1 0Q.12.12 0 1Q-.12.12-1 0Q-.12-.12 0-1Z');
    const PETAL=new Path2D('M-1 0Q-.2-.62 1 0Q-.2.62-1 0Z');
    const MAPLE=new Path2D('M0 1L.1.45Q.5.62.62.5L.5.25Q.85.15 1-.1L.62-.2Q.75-.5.65-.7L.3-.5Q.25-.8 0-1Q-.25-.8-.3-.5L-.65-.7Q-.75-.5-.62-.2L-1-.1Q-.85.15-.5.25L-.62.5Q-.5.62-.1.45Z');
    function ring(ctx,x,y,age,color){
        ctx.strokeStyle=color;
        for(const lag of [0,.22]){
            const p=(age-lag)/.85;if(p<=0||p>=1)continue;
            const rx=5+p*20;ctx.globalAlpha=(1-p)*.85;ctx.lineWidth=2-p;ctx.beginPath();ctx.ellipse(x,y,rx,rx*.38,0,0,TAU);ctx.stroke();
        }
    }
    function splash(ctx,x,y,age,color,size){
        if(age<0||age>.55)return;
        const q=age/.55;ctx.fillStyle=color;ctx.globalAlpha=1-q*.6;
        for(let i=0;i<9;i++){const s=(i-4)/4,up=size*(1-Math.abs(s)*.45)*(1+i*37%5*.13);dot(ctx,x+s*24*q,y-up*4*q*(1-q),1.7-q*.7+i%2*.4,2.2-q);}
    }
    // Side view, head to the right, about 22 px long; the tail swings about its root.
    const BODY=new Path2D('M11 0Q7-5.6-1-5Q-6-4-9-.8L-9 .8Q-6 4-1 4.6Q7 5 11 0Z'),PATCH=new Path2D('M6-4.2Q2-5.4-2-4.8Q-1-1 2 .4Q5-1 6-4.2ZM-4-4.1Q-6.5-3-8-1.2Q-5 .6-3.4-1.4Z');
    const FINS=new Path2D('M4-4.7Q0-8.6-4-4Q0-5 4-4.7ZM2 4.4Q-1 8-4 6.6Q-2 5-1 4.3Z'),TAIL=new Path2D('M1 0Q-4-1.4-7.5-5.4Q-6.4-1.6-5 0Q-6.4 1.6-7.5 5.4Q-4 1.4 1 0Z');
    function drawFish(ctx,item,offset){
        const {fish:j,age}=item,x=j.x-offset.x,y=j.y-offset.y,foam='#f1fbff',from=x-j.dir*j.reach,to=x+j.dir*j.reach;
        ctx.save();
        if(age<LURK){
            // A dark shape glides up beneath the surface first, so the leap has a visible cause.
            const p=age/LURK,sx=from-j.dir*14*(1-p);ctx.globalAlpha=.42*Math.min(1,p*2);ctx.fillStyle='#0c2436';
            const shadow=new Path2D();shadow.addPath(BODY);shadow.addPath(TAIL,new DOMMatrix().translateSelf(-8,0).scaleSelf(1,.6+.4*Math.sin(age*18)));
            stamp(ctx,shadow,sx,y-1,0,j.dir*.95,.6);
        }else{
            const t=age-LURK;ring(ctx,from,y,t,foam);splash(ctx,from,y,t,foam,11);
            if(t<LEAP){
                const p=t/LEAP,slope=(p-.5)*2*1.05;
                ctx.globalAlpha=.25;ctx.fillStyle='#0c2436';dot(ctx,from+(to-from)*p,y,8,2.4);
                ctx.globalAlpha=1;
                ctx.save();ctx.translate(from+(to-from)*p,y-j.rise*4*p*(1-p)-4);ctx.scale(j.dir,1);ctx.rotate(slope);
                ctx.fillStyle=j.colors[2];ctx.fill(FINS);stamp(ctx,TAIL,-8,0,Math.sin(t*22)*.38);
                ctx.fillStyle=j.colors[0];ctx.fill(BODY);ctx.fillStyle=j.colors[1];ctx.fill(PATCH);
                ctx.strokeStyle=j.colors[2];ctx.lineWidth=.9;ctx.stroke(BODY);
                ctx.fillStyle='#14202a';dot(ctx,7,-1.2,1.15);
                ctx.restore();
                ctx.fillStyle=foam;for(let i=1;i<4;i++){const q=p-i*.09;if(q>0){ctx.globalAlpha=.8-i*.2;dot(ctx,from+(to-from)*q,y-j.rise*4*q*(1-q)+i*2,1.5-i*.2);}}
            }else{ring(ctx,to,y,t-LEAP,foam);splash(ctx,to,y,t-LEAP,foam,17);}
        }
        ctx.restore();
    }

    // ---- Grass ------------------------------------------------------------
    const BLADES={jade:['#3f7a32','#8fc653'],wood:['#4d7f3a','#a5cc62'],autumn:['#8a5a2a','#d9a24c']};
    const meadows=new WeakMap();
    function meadow(map){
        if(meadows.has(map))return meadows.get(map);
        const rand=rngFrom(map.seed+307),list=[],green=(x,y)=>map.tiles[y]?.[x]==='grass';
        if(BLADES[map.entry.theme]) // Only lands whose painted ground really is grass.
            for(let y=1;y<map.height-1;y++)for(let x=1;x<map.width-1;x++){
                if(!green(x,y)||!green(x-1,y)||!green(x+1,y)||!green(x,y-1)||!green(x,y+1)||rand()>.3)continue;
                list.push({x:(x+rand())*T,y:(y+rand())*T,tall:4+Math.floor(rand()*3),flower:rand()<.22?Math.floor(rand()*3):-1});
            }
        meadows.set(map,list);return list;
    }
    function drawGrass(ctx,map,view,offset,time,weather){
        const [dark,light]=BLADES[map.entry.theme]||[],flowers=root.PixelWorldArt.theme(map).flowers,strength=swing(map,weather);
        // One path per colour for the whole meadow: hundreds of separate fills would cost far more.
        const roots=new Path2D(),tips=new Path2D(),petals=new Map(),hearts=new Path2D();
        for(const g of meadow(map)){
            const x=g.x-offset.x,y=g.y-offset.y;if(x<-12||y<-4||x>view.width+12||y>view.height+16)continue;
            const lean=strength*(gust(time,g.x)*5+Math.sin(time*3+g.x*.07+g.y*.05)*1.6);
            const tall=g.tall*CELL,blade=(path,b,from,wide)=>{
                // Each blade is a pointed curve; the light pass redraws only its upper part.
                const reach=tall-Math.abs(b)*CELL,at=q=>[x+b*4+b*reach*.3*q+lean*Math.pow(q*reach/tall,1.4),y-reach*q],[x0,y0]=at(from),[xm,ym]=at((from+1)/2),[x1,y1]=at(1);
                path.moveTo(x0-wide,y0);path.quadraticCurveTo(xm-wide*.7,ym,x1,y1);path.quadraticCurveTo(xm+wide*.7,ym,x0+wide,y0);path.closePath();
            };
            for(let b=-1;b<=1;b++){blade(roots,b,0,1.7);blade(tips,b,.4,.95);}
            if(g.flower>=0){const fx=x+lean,fy=y-tall;if(!petals.has(g.flower))petals.set(g.flower,new Path2D());const p=petals.get(g.flower);for(let i=0;i<5;i++){const a=i/5*TAU-1.57,cx=fx+Math.cos(a)*2,cy=fy+Math.sin(a)*2;p.moveTo(cx+1.5,cy);p.arc(cx,cy,1.5,0,TAU);}hearts.moveTo(fx+1.1,fy);hearts.arc(fx,fy,1.1,0,TAU);}
        }
        ctx.fillStyle=dark||'#000';ctx.fill(roots);ctx.fillStyle=light||'#000';ctx.fill(tips);
        for(const[k,p]of petals){ctx.fillStyle=flowers[k];ctx.fill(p);}
        ctx.fillStyle='#fff3b0';ctx.fill(hearts);
    }

    // ---- Air: leaves, gust lines, fog --------------------------------------
    // Anchored to the land: walking passes through them instead of dragging them along with the screen.
    function drawAir(ctx,map,view,offset,time,weather){
        // Rain keeps butterflies and cranes under cover.
        const sign=SIGN[map.entry.theme]||'none';
        if(weather==='clear'||!['butterfly','cranes'].includes(sign))SIGNS[sign](ctx,view,time,offset,rngFrom(map.seed+601));
        // Spirit-stone vaults and the endless tower carry a second mark of their own.
        if(map.entry.id.startsWith('dungeon/gold/'))SIGNS.glint(ctx,view,time,offset,rngFrom(map.seed+613),['#ffd86a','#fff3b8']);
        else if(map.entry.kind==='endless')SIGNS.light(ctx,view,time,offset,rngFrom(map.seed+613));
        const look=air(map),strength=force(map,weather),W=view.width+80,H=view.height+80;
        const count=Math.round(Math.min(64,Math.max(16,view.width*view.height/15000))*(look.dust?.8:1)*(look.dense||1)*(weather==='storm'?1.5:1)),rand=rngFrom(map.seed+401);
        const blown=travelled(time);
        for(let i=0;i<count;i++){
            const a=rand(),b=rand(),speed=.6+rand()*.8,phase=rand()*6.28,color=look.bits[i%look.bits.length];
            const x=wrap(a*W+blown*(70+50*strength)*speed+Math.sin(time*1.4+phase)*12-offset.x,W)-40;
            const y=wrap(b*H+time*(look.dust?6:17)*speed+Math.sin(time*2.2+phase)*9-offset.y,H)-40;
            ctx.globalAlpha=look.dust?.55:.92;ctx.fillStyle=color;
            if(look.dust){dot(ctx,x,y,1.3);continue;}
            // Leaves turn as they fall and narrow when seen edge-on.
            const size=look.large?5.6:i%3?4.2:3.2,turn=time*1.3*speed+phase,flat=.3+.7*Math.abs(Math.cos(time*2*speed+phase));
            ctx.globalAlpha=.2;ctx.fillStyle='#0a1410';dot(ctx,x+4,y+22,size*.8,size*.35);
            ctx.globalAlpha=1;ctx.fillStyle=color;stamp(ctx,look.large?MAPLE:PETAL,x,y,turn,size,size*flat);
        }
        // Pale strokes show a passing gust, ending in a small curl.
        if(strength>.45)for(let i=0;i<3;i++){
            const cycle=time/(6.4-Math.min(3,strength))+i/3,p=wrap(cycle,1)/.42,k=Math.floor(cycle);if(p>=1)continue;
            const len=70+wrap(k*37+i*23,50),y=wrap((k*.377+i*.31)*H-offset.y,H*.86)+20,x=-len+p*(view.width+len*2),wave=q=>y+Math.sin(q*4+k)*7;
            const fade=ctx.createLinearGradient(x,0,x+len,0);fade.addColorStop(0,'#ffffff00');fade.addColorStop(1,'#ffffff');
            ctx.globalAlpha=Math.sin(p*Math.PI)*.5;ctx.strokeStyle=fade;ctx.lineWidth=1.6;ctx.lineCap='round';
            ctx.beginPath();for(let q=0;q<=1.001;q+=.05)ctx.lineTo(x+len*q,wave(q));
            const ex=x+len,ey=wave(1);ctx.bezierCurveTo(ex+9,ey-1,ex+8,ey-11,ex+1,ey-9);ctx.quadraticCurveTo(ex-3,ey-6,ex+1,ey-4);ctx.stroke();
        }
        ctx.globalAlpha=1;
        const haze=Math.max(look.fog,{storm:.75,rain:.9,snow:.5,blizzard:1,fog:1.6,ghostfire:.9}[weather]||0);
        if(haze)drawFog(ctx,map,view,offset,time,haze);
    }
    let bank=null;
    function fogBank(){
        if(bank)return bank;
        bank=document.createElement('canvas');bank.width=160;bank.height=48;const c=bank.getContext('2d'),rand=rngFrom(17);
        for(let i=0;i<16;i++){
            const x=24+rand()*112,y=16+rand()*16,r=9+rand()*13,g=c.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
        }
        return bank;
    }
    function drawFog(ctx,map,view,offset,time,strength){
        const image=fogBank(),rand=rngFrom(map.seed+503),W=view.width+760,H=view.height+240,count=Math.min(9,4+Math.round(view.width/420));
        ctx.save();ctx.imageSmoothingEnabled=true;
        for(let i=0;i<count;i++){
            const w=420+rand()*320,h=w*.3,speed=10+rand()*14;
            const x=wrap(rand()*W+time*speed-offset.x,W)-740,y=wrap(rand()*H-offset.y+Math.sin(time*.3+i)*8,H)-160;
            ctx.globalAlpha=strength*(.42+.14*Math.sin(time*.4+i*2));ctx.drawImage(image,x,y,w,h);
        }
        ctx.restore();
    }

    // ---- What each land is known for ----------------------------------------
    const place=(v,off,span,pad=40)=>wrap(v-off,span+pad*2)-pad;
    let halo=null;
    // Round light that fades to nothing; tinted once per colour.
    function glow(ctx,x,y,r,color){
        halo||=new Map();let image=halo.get(color);
        if(!image){image=document.createElement('canvas');image.width=image.height=64;const c=image.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,color+'cc');g.addColorStop(.4,color+'55');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,64,64);halo.set(color,image);}
        ctx.drawImage(image,x-r,y-r,r*2,r*2);
    }
    const flame=(ctx,x,y,time,phase,outer,inner)=>{
        const alpha=ctx.globalAlpha,lick=Math.sin(time*6+phase)*4+Math.sin(time*11+phase*2)*1.6,tall=23+Math.sin(time*8+phase)*3;
        // A tall tongue with a shorter one on each side: reads as fire rather than a falling drop.
        const tongue=(cx,w,h,sway)=>{ctx.moveTo(cx+sway,y-h);ctx.bezierCurveTo(cx+sway*.2+w*.2,y-h*.62,cx+w*1.2,y-h*.4,cx+w,y);ctx.bezierCurveTo(cx+w*.7,y+w*.8,cx-w*.7,y+w*.8,cx-w,y);ctx.bezierCurveTo(cx-w*1.1,y-h*.42,cx+sway*.9-w*.5,y-h*.5,cx+sway,y-h);};
        ctx.globalAlpha=alpha*.75;glow(ctx,x,y-5,30,outer);
        ctx.globalAlpha=alpha*.92;ctx.fillStyle=outer;ctx.beginPath();tongue(x,5.6,tall,lick);ctx.fill();
        ctx.beginPath();tongue(x-4,3.2,tall*.55,lick*.5-3);ctx.fill();ctx.beginPath();tongue(x+4,3.2,tall*.6,lick*.5+3);ctx.fill();
        ctx.fillStyle=inner;ctx.beginPath();tongue(x,2.7,tall*.42,lick*.3);ctx.fill();
    };
    // Crane seen from above-side, flying right.
    const CRANE=new Path2D('M-11 1Q-4-4 5-2Q12-4 18-5Q19-3.6 17-3.2Q11-1.6 6 1.4Q-3 4-11 1Z'),CRANE_TAIL=new Path2D('M-9 0L-18 1.4Q-15 3.4-9 2.6Z'),CRANE_HEAD=new Path2D('M17-5.4L25-3.9L17.5-3Z');
    const SIGNS={
        // Village groves and the foothills: butterflies wander between the flowers.
        butterfly(ctx,v,t,off,rand){
            for(let i=0;i<7;i++){
                const a=rand(),b=rand(),p=rand()*6.28,x=place(a*(v.width+80)+Math.sin(t*.5+p)*70+Math.sin(t*1.3+p)*18,off.x,v.width),y=place(b*(v.height+80)+Math.cos(t*.4+p)*46+Math.sin(t*2.6+p)*7,off.y,v.height);
                const open=.25+.75*Math.abs(Math.sin(t*11+p));ctx.globalAlpha=1;ctx.fillStyle=['#ffe27a','#ffffff','#9fd6ff','#ffb0c8'][i%4];
                for(const s of [-1,1]){dot(ctx,x+s*3.4*open,y-2,3.6*open,2.9,s*-.5);dot(ctx,x+s*2.6*open,y+2,2.5*open,2,s*.5);}
                ctx.fillStyle='#3a2a22';dot(ctx,x,y-.4,.9,3.4);
            }
        },
        // The cavern: water gathers on the roof, falls, and rings on the floor.
        drip(ctx,v,t,off,rand){
            for(let i=0;i<12;i++){
                const cycle=t*(.32+rand()*.2)+rand(),k=Math.floor(cycle),p=wrap(cycle,1),x=place(rand()*9999+k*173,off.x,v.width),y=place(rand()*9999+k*127,off.y,v.height);
                ctx.fillStyle='#bfeaff';
                if(p<.45){const d=1-p/.45;ctx.globalAlpha=.85;dot(ctx,x,y-d*d*190,1.3,4);}
                else if(p<.8)ring(ctx,x,y,(p-.45)*2.4,'#bfeaff');
            }
            SIGNS.glint(ctx,v,t,off,rand,['#8fe6ff','#ffffff']);
        },
        glint(ctx,v,t,off,rand,colors=['#ffffff','#dce9f5']){
            for(let i=0;i<14;i++){
                const cycle=t*.4+rand(),k=Math.floor(cycle),p=wrap(cycle,1),x=place(rand()*9999+k*211,off.x,v.width),y=place(rand()*9999+k*89,off.y,v.height),a=Math.sin(Math.min(1,p*2.2)*Math.PI);
                if(a<=.02)continue;ctx.globalAlpha=a;ctx.fillStyle=colors[i%colors.length];stamp(ctx,STAR,x,y,0,3+a*6);
            }
        },
        // The abyss: spirit flames drift by, each trailing two paler ones.
        ghostfire(ctx,v,t,off,rand){
            for(let i=0;i<8;i++){
                const a=rand(),b=rand(),p=rand()*6.28,s=.5+rand()*.5,color=i%2?'#4fb4ff':'#a566ff',at=q=>[a*(v.width+80)+Math.sin(q*.45*s+p)*60+q*9,b*(v.height+80)+Math.sin(q*.8*s+p*2)*26];
                for(let n=2;n>=0;n--){const[wx,wy]=at(t-n*.35),x=place(wx,off.x,v.width),y=place(wy,off.y,v.height);
                    ctx.globalAlpha=(n?.4:.95)*(.82+.18*Math.sin(t*3+p));if(n){ctx.fillStyle=color;dot(ctx,x,y,4-n);}else flame(ctx,x,y,t,p,color,'#f4ecff');}
            }
        },
        // High lands: cranes cross the sky with their shadows on the ground below.
        cranes(ctx,v,t,off,rand){
            for(let i=0;i<3;i++){
                const lead=i===0,cycle=t/19+.12,k=Math.floor(cycle),p=wrap(cycle,1)/.62;if(p>1)return;
                const x=-120+p*(v.width+300)-(lead?0:46+i*8),y=v.height*(.2+wrap(k*.37,.45))+(lead?0:(i===1?-26:30))-p*50,flap=Math.sin(t*6+i),tip=-15*flap;
                ctx.globalAlpha=.16;ctx.fillStyle='#0a1420';dot(ctx,x,y+92,15,3);
                const wing=(shift,shade)=>{ctx.fillStyle=shade;ctx.beginPath();ctx.moveTo(x+5+shift,y-1);ctx.quadraticCurveTo(x+1+shift,y+tip*.8,x-9+shift,y+tip);ctx.quadraticCurveTo(x-7+shift,y+tip*.35,x-6+shift,y);ctx.closePath();ctx.fill();
                    ctx.fillStyle='#22303c';ctx.beginPath();ctx.moveTo(x-3+shift,y+tip*.86);ctx.lineTo(x-12+shift,y+tip*1.04);ctx.quadraticCurveTo(x-9+shift,y+tip*.7,x-6.6+shift,y+tip*.5);ctx.closePath();ctx.fill();};
                ctx.globalAlpha=.96;wing(3,'#d5e0ea');
                ctx.fillStyle='#22303c';stamp(ctx,CRANE_TAIL,x,y);ctx.fillStyle='#ffffff';stamp(ctx,CRANE,x,y);wing(0,'#ffffff');
                ctx.fillStyle='#3a3a30';stamp(ctx,CRANE_HEAD,x,y);ctx.fillStyle='#d8402f';dot(ctx,x+17.4,y-5,1.6,1.1);
            }
        },
        // Burnt ruins: ash sinks while sparks climb out of the ground.
        ash(ctx,v,t,off,rand){
            for(let i=0;i<34;i++){
                const a=rand(),b=rand(),s=.5+rand(),p=rand()*6.28,x=place(a*(v.width+80)+travelled(t)*40*s+Math.sin(t+p)*10,off.x,v.width),y=place(b*(v.height+80)+t*22*s,off.y,v.height);
                ctx.globalAlpha=.85;ctx.fillStyle=i%3?'#d3c8c0':'#8a7b73';dot(ctx,x,y,i%4?2.1:3,1+Math.abs(Math.sin(t*2+p)),p+t);
            }
            for(let i=0;i<9;i++){
                const cycle=t*(.3+rand()*.2)+rand(),k=Math.floor(cycle),p=wrap(cycle,1),x=place(rand()*9999+k*151,off.x,v.width),y=place(rand()*9999+k*67,off.y,v.height);
                for(let n=0;n<4;n++){const ex=x+Math.sin(p*7+n*2)*10+n*5-8,ey=y-p*(60+n*16);ctx.globalAlpha=(1-p)*.7;glow(ctx,ex,ey,n%2?6:9,'#ff7a35');ctx.globalAlpha=(1-p)*.95;ctx.fillStyle=n%2?'#ffd27a':'#ff9a4a';dot(ctx,ex,ey,n%2?1.2:1.9);}
            }
        },
        // The road of stars: meteors streak down across the way.
        meteor(ctx,v,t,off,rand){
            for(let i=0;i<4;i++){
                const cycle=t/(4.6+i*.9)+rand(),k=Math.floor(cycle),p=wrap(cycle,1)/.2;if(p>1)continue;
                const x=wrap(k*.381+i*.27,1)*v.width*1.1-p*260,y=wrap(k*.23+i*.31,.5)*v.height+p*143,len=Math.min(125,p*260);
                const tail=ctx.createLinearGradient(x,y,x+len,y-len*.55);tail.addColorStop(0,'#ffffff');tail.addColorStop(.2,'#9cc4ffcc');tail.addColorStop(1,'#9cc4ff00');
                ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle=tail;ctx.beginPath();ctx.moveTo(x-1,y-1.8);ctx.lineTo(x+len,y-len*.55);ctx.lineTo(x+1,y+1.8);ctx.fill();
                glow(ctx,x,y,9,'#9cc4ff');ctx.fillStyle='#ffffff';dot(ctx,x,y,2);
            }
            SIGNS.glint(ctx,v,t,off,rand,['#cfe0ff','#ffffff','#e3c8ff']);
        },
        // The palace court: grains of golden light rise from the paving.
        light(ctx,v,t,off,rand){
            for(let i=0;i<26;i++){
                const a=rand(),b=rand(),s=.5+rand()*.8,p=rand()*6.28,x=place(a*(v.width+80)+Math.sin(t*.7+p)*10,off.x,v.width),y=place(b*(v.height+80)-t*16*s,off.y,v.height);
                ctx.globalAlpha=.35+.6*Math.abs(Math.sin(t*1.3+p));glow(ctx,x,y,i%3?7:10,'#ffcf5a');
                ctx.fillStyle=i%3?'#ffe08a':'#fffbe6';if(i%3)dot(ctx,x,y,1.4,2.6);else stamp(ctx,STAR,x,y,0,5.5);
            }
        },
        // The sea of chaos: broken stone hangs in the air, bobbing, with violet sparks between.
        rift(ctx,v,t,off,rand){
            for(let i=0;i<7;i++){
                const p=rand()*6.28,x=place(rand()*(v.width+80)+t*5,off.x,v.width),ground=place(rand()*(v.height+80),off.y,v.height),y=ground-30-Math.sin(t*1.1+p)*9,s=7+i%3*2.5,facet=(color,...points)=>{ctx.fillStyle=color;ctx.beginPath();for(const[dx,dy]of points)ctx.lineTo(x+dx*s,y+dy*s);ctx.fill();};
                ctx.globalAlpha=.25;ctx.fillStyle='#0a0614';dot(ctx,x,ground,s,s*.3);
                ctx.globalAlpha=1;facet('#4a3a60',[-1,-.3],[-.35,-.8],[.55,-.7],[1,-.15],[.5,.55],[.05,1.15],[-.6,.4]);
                facet('#8f72b8',[-1,-.3],[-.35,-.8],[.55,-.7],[1,-.15],[.1,-.05]);facet('#2c2140',[.1,-.05],[1,-.15],[.5,.55],[.05,1.15]);
                const color=i%2?'#e08aff':'#7fe0ff',ex=x+Math.cos(t*2+p)*20,ey=y+Math.sin(t*2+p)*9;ctx.globalAlpha=Math.abs(Math.sin(t*4+p));glow(ctx,ex,ey,8,color);ctx.fillStyle=color;dot(ctx,ex,ey,1.5);
            }
        },
        bubbles(ctx,v,t,off,rand){
            ctx.strokeStyle='#d4f4ff';ctx.fillStyle='#ffffff';ctx.lineWidth=1.1;
            for(let i=0;i<16;i++){
                const s=.5+rand()*.7,p=rand()*6.28,r=2.6+s*2,x=place(rand()*(v.width+80)+Math.sin(t*1.5+p)*8,off.x,v.width),y=place(rand()*(v.height+80)-t*30*s,off.y,v.height);
                ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();dot(ctx,x-r*.35,y-r*.4,.9);
            }
        },
        // Dry earth: small whirls of sand wander across the open ground.
        whirl(ctx,v,t,off,rand){
            ctx.lineCap='round';
            for(let i=0;i<4;i++){
                const p=rand()*6.28,x=place(rand()*(v.width+80)+t*(16+i*5)+Math.sin(t*.6+p)*40,off.x,v.width),y=place(rand()*(v.height+80)+Math.sin(t*.4+p)*34,off.y,v.height),tall=46+i*7;
                ctx.globalAlpha=.2;ctx.fillStyle='#3a2410';dot(ctx,x,y,13,4);
                for(let n=0;n<9;n++){const q=n/8,r=3.5+q*13,a=t*7-n*.8+p;ctx.globalAlpha=.95-q*.5;ctx.strokeStyle=n%2?'#ffe9bd':'#d9a45c';ctx.lineWidth=3.2-q;ctx.beginPath();ctx.ellipse(x+Math.sin(t*2.4+q*3+p)*5*q,y-q*tall,r,r*.32,0,a,a+4.2);ctx.stroke();}
            }
        },
        none(){}
    };
    const SIGN={jade:'butterfly',wood:'butterfly',autumn:'none',stone:'drip',nether:'ghostfire',cloud:'cranes',ruin:'ash',star:'meteor',court:'light',gold:'cranes',chaos:'rift',fire:'ash',water:'bubbles',earth:'whirl',metal:'glint'};

    // ---- Rooms ------------------------------------------------------------
    // Everything hangs on the furniture and openings the room really has.
    const rooms=new WeakMap();
    function roomOf(map){
        if(rooms.has(map))return rooms.get(map);
        const at=[],slots=root.PixelWorldRenderer.furnitureSlots;
        for(const p of map.props)if(p.furniture){
            const left=(p.x+.5)*T-p.w*T/2-(p.w%2===0?T/2:0),y=(p.y+.85)*T;
            for(const s of slots(p.furniture,p.w*T))at.push({kind:p.furniture,x:p.furniture==='basin'?(p.x+.5)*T:left+s.center,y,w:s.width,h:p.h});
        }
        const floor=[],rug=[];
        map.tiles.forEach((row,y)=>row.forEach((t,x)=>{if(t==='floor'||t==='rug')floor.push([x,y]);if(root.PixelWorldArt.rugAt(map,x,y))rug.push([x,y]);}));
        const mid=list=>list.length?[list.reduce((a,c)=>a+c[0],0)/list.length*T+T/2,list.reduce((a,c)=>a+c[1],0)/list.length*T+T/2]:null;
        const data={at,floor,rug:mid(rug),windows:root.PixelWorldArt.roomWindows(map),features:map.interiorDesign?.features||[]};
        rooms.set(map,data);return data;
    }
    function drawRoomFloor(ctx,map,offset,time){
        const rand=rngFrom(map.seed+701);
        for(const f of roomOf(map).features){
            const x=f.x*T+6-offset.x,y=f.y*T+6-offset.y,w=f.w*T-12,h=f.h*T-12;
            ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
            if(f.kind==='pond'){
                // Two koi circle the basin; now and then a ring opens on the surface.
                for(let i=0;i<2;i++){
                    const a=time*(.35+i*.1)*(i?-1:1)+i*2.4,px=q=>x+w*(.5+.34*Math.cos(q)),py=q=>y+h*(.55+.28*Math.sin(q)),d=i?-.05:.05,c=KOI[i];
                    ctx.save();ctx.translate(px(a),py(a));ctx.rotate(Math.atan2(py(a+d)-py(a),px(a+d)-px(a)));ctx.scale(.62,.5);
                    ctx.globalAlpha=.95;ctx.fillStyle=c[2];stamp(ctx,TAIL,-8,0,Math.sin(time*7+i)*.4);ctx.fillStyle=c[0];ctx.fill(BODY);ctx.fillStyle=c[1];ctx.fill(PATCH);ctx.restore();
                }
                for(let i=0;i<2;i++){const q=time/2.6+i*.5,k=Math.floor(q);ring(ctx,x+w*(.2+wrap(k*.37+i*.2,.6)),y+h*(.25+wrap(k*.61,.5)),wrap(q,1)*1.3,'#e6fbff');}
            }else if(f.kind==='garden'){
                for(let i=0;i<4;i++){const p=rand()*6.28,bx=x+w*(.5+.42*Math.sin(time*.3+p)),by=y+h*(.5+.36*Math.sin(time*.43+p*2));ctx.globalAlpha=.5+.45*Math.sin(time*2+p);glow(ctx,bx,by,9,'#d8ff8a');ctx.fillStyle='#f6ffd8';dot(ctx,bx,by,1.4);}
            }else{ctx.globalAlpha=.35+.2*Math.sin(time*5)+.1*Math.sin(time*13);glow(ctx,x+w/2,y+h/2,Math.max(w,h)*.7,'#ff8a3c');}
            ctx.restore();
        }
    }
    const steam=(ctx,x,y,time,phase,color,rise,size)=>{
        for(let i=0;i<4;i++){const p=wrap(time*.32+i/4+phase,1);ctx.globalAlpha=Math.sin(p*Math.PI)*.85;glow(ctx,x+Math.sin(p*5+phase*6+time*.6)*5*p,y-p*rise,size*(.8+p),color);}
    };
    const sparks=(ctx,x,y,age,seed,count)=>{
        for(let i=0;i<count;i++){const a=-1.57+(wrap(seed*.37+i*.618,1)-.5)*2.6,v=26+wrap(seed*.7+i*.31,1)*40,sx=x+Math.cos(a)*v*age,sy=y+Math.sin(a)*v*age+70*age*age;ctx.globalAlpha=Math.max(0,1-age/.7);ctx.fillStyle=i%2?'#ffd27a':'#ff9a4a';dot(ctx,sx,sy,1.8);}
    };
    function drawRoom(ctx,map,offset,time){
        const room=roomOf(map),look=air(map),id=map.entry.id,rand=rngFrom(map.seed+709);
        // Dust hangs only where there is floor under it, brighter in the window light.
        for(let i=0;i<22;i++){
            const cycle=time*(.05+rand()*.04)+rand(),k=Math.floor(cycle),p=wrap(cycle,1),[fx,fy]=room.floor[Math.floor(wrap(rand()+k*.618,1)*room.floor.length)]||[0,0];
            ctx.globalAlpha=Math.sin(p*Math.PI)*.5;ctx.fillStyle='#fff0c8';dot(ctx,fx*T+16+Math.sin(time*.5+i)*9-offset.x,fy*T+22-p*16-offset.y,1.1);
        }
        // The village outside blows in through the lattice: maple leaves, petals, star dust.
        room.windows.forEach(([wx,wy],w)=>{for(let i=0;i<3;i++){
            const cycle=time/7.5+i/3+w*.17,p=wrap(cycle,1),k=Math.floor(cycle),x=wx*T+18+wrap(k*.37+i*.3,1)*28+Math.sin(p*7+i)*11-offset.x,y=(wy+1)*T+6+p*120-offset.y;
            ctx.globalAlpha=Math.sin(p*Math.PI)*.9;ctx.fillStyle=look.bits[(i+k)%look.bits.length];
            if(look.dust||map.entry.theme==='star'||map.entry.theme==='chaos')stamp(ctx,STAR,x,y,0,4+Math.sin(time*3+i));else stamp(ctx,look.large?MAPLE:PETAL,x,y,time+i*2,look.large?6:4.8,(look.large?6:4.8)*(.35+.65*Math.abs(Math.cos(time*1.7+i))));
        }});
        root.PixelWorldArt.lanternsOf(map).forEach(([x,y],i)=>{const f=.5+.14*Math.sin(time*3.1+i*2)+.1*Math.sin(time*8.3+i);ctx.globalAlpha=f;glow(ctx,x-offset.x,y-offset.y,34,'#ff9a4a');});
        room.at.forEach((o,i)=>{
            const x=o.x-offset.x,y=o.y-offset.y,phase=wrap(i*.37,1);
            if(o.kind==='forge'){
                const u=o.w/92;ctx.globalAlpha=.55+.2*Math.sin(time*9)+.12*Math.sin(time*17);glow(ctx,x-3*u,y-36*u,54*u,'#ff8a3c');
                for(let n=0;n<14;n++){const p=wrap(time*(.5+n%3*.14)+n/14,1);ctx.globalAlpha=(1-p)*.95;ctx.fillStyle=n%2?'#ffd27a':'#ff7a35';dot(ctx,x-3*u+Math.sin(p*6+n*2)*(6+p*22),y-36*u-p*64,2.2-p);}
                steam(ctx,x-3*u,y-92*u,time,phase,'#9a9490',46,13);
            }else if(o.kind==='anvil'){const q=time/2.4+phase,age=wrap(q,1)*2.4;if(age<.7){ctx.globalAlpha=Math.max(0,1-age*5);glow(ctx,x,y-30,20,'#ffd27a');sparks(ctx,x,y-30,age,Math.floor(q),11);}}
            else if(o.kind==='table')steam(ctx,x,y-o.w*.48,time,phase,'#ffffff',28,8);
            else if(o.kind==='alchemy'){steam(ctx,x,y-o.w*.8,time,phase,'#7dffb0',36,11);for(let n=0;n<4;n++){const p=wrap(time*.45+n/4,1);ctx.globalAlpha=(1-p)*.9;ctx.strokeStyle='#c8ffdc';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+Math.sin(p*6+n*2)*8,y-o.w*.75-p*28,1.4+p*1.8,0,TAU);ctx.stroke();}}
            else if(o.kind==='herbs'||o.kind==='drying')for(let n=0;n<3;n++){const p=wrap(time*.16+n/3+phase,1);ctx.globalAlpha=Math.sin(p*Math.PI)*.85;ctx.fillStyle=n%2?'#b8e070':'#e6f5a8';stamp(ctx,PETAL,x+(n-1)*o.w*.26+Math.sin(p*6+n)*6,y-o.w*.6+p*34,time+n*2,3.8,2.4);}
            else if(o.kind==='hay')for(let n=0;n<3;n++){const p=wrap(time*.2+n/3+phase,1);ctx.globalAlpha=Math.sin(p*Math.PI)*.8;ctx.strokeStyle='#ffe08a';ctx.lineWidth=1.1;const hx=x+(n-1)*14+Math.sin(p*5+n)*5,hy=y-26-Math.sin(p*Math.PI)*14,a=time*1.5+n*2;ctx.beginPath();ctx.moveTo(hx-Math.cos(a)*3,hy-Math.sin(a)*3);ctx.lineTo(hx+Math.cos(a)*3,hy+Math.sin(a)*3);ctx.stroke();}
            else if(o.kind==='basin'){const q=time/1.9+phase;const high=Math.min(Math.min(o.w,104)*.364,(o.h||1)*25.6);ctx.save();ctx.translate(x+Math.sin(Math.floor(q)*2)*o.w*.18,y+7-high*.8);ctx.scale(.55,.5);ring(ctx,0,0,wrap(q,1)*.85,'#dff8ff');ctx.restore();}
            else if(o.kind==='display'||o.kind==='weapons'||o.kind==='mapTable'){const q=time*.38+phase,k=Math.floor(q),a=Math.sin(Math.min(1,wrap(q,1)*2.6)*Math.PI);if(a>.02){ctx.globalAlpha=a;ctx.fillStyle=o.kind==='mapTable'?'#9fe8ff':'#fff6d0';stamp(ctx,STAR,x+(wrap(k*.37,1)-.5)*o.w*.6,y-o.w*(.3+wrap(k*.61,1)*.35),0,3+a*5);}}
            else if(o.kind==='books'&&id.endsWith('archive'))for(let n=0;n<4;n++){
                // Written strokes lift off the shelves as light.
                const p=wrap(time*.17+n/4+phase,1),gx=x+(n-1.5)*13+Math.sin(p*4+n)*4,gy=y-o.w*.75-p*42;ctx.globalAlpha=Math.sin(p*Math.PI)*.35;glow(ctx,gx,gy,8,'#ffcf5a');ctx.globalAlpha=Math.sin(p*Math.PI);ctx.strokeStyle='#ffe9a8';ctx.lineWidth=1.2;ctx.lineCap='round';
                ctx.beginPath();ctx.moveTo(gx-3,gy-2);ctx.lineTo(gx+3,gy-2);ctx.moveTo(gx,gy-4);ctx.quadraticCurveTo(gx,gy+1,gx-3,gy+4);ctx.moveTo(gx,gy);ctx.lineTo(gx+3,gy+(n%2?4:2));ctx.stroke();
            }
        });
        if(/\/(cultivation|hall)$/.test(id)&&room.rug){
            // Gathering qi: rings contract toward the mat while motes spiral up from it.
            const x=room.rug[0]-offset.x,y=room.rug[1]-offset.y;
            for(let i=0;i<3;i++){const p=wrap(time*.22+i/3,1),r=62*(1-p)+8;ctx.globalAlpha=Math.sin(p*Math.PI)*.6;ctx.strokeStyle='#8ff0d8';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,r,r*.5,0,0,TAU);ctx.stroke();}
            for(let i=0;i<12;i++){const p=wrap(time*.18+i/12,1),a=time*.9+i*2.4,r=48*(1-p)+4,gx=x+Math.cos(a)*r,gy=y+Math.sin(a)*r*.5-p*34;ctx.globalAlpha=Math.sin(p*Math.PI)*.9;glow(ctx,gx,gy,7,'#5fe0c0');ctx.fillStyle='#e4fff6';dot(ctx,gx,gy,1.3);}
        }
        if(id.endsWith('sanctuary'))for(let i=0;i<6&&room.floor.length;i++){
            // Small spirit lights keep the animals company.
            const [fx,fy]=room.floor[Math.floor(rand()*room.floor.length)],p=rand()*6.28,x=fx*T+16+Math.sin(time*.6+p)*16-offset.x,y=fy*T+Math.sin(time*.9+p*2)*10-offset.y,c=i%2?'#ffd98a':'#9fe8ff';
            ctx.globalAlpha=.55+.4*Math.sin(time*1.8+p);glow(ctx,x,y,11,c);ctx.fillStyle='#ffffff';dot(ctx,x,y,1.7);
        }
    }

    function weatherOf(map){
        return root.PixelWeather?.scene(map.id,new Date()).weather||'clear';
    }
    // One object per frame; null when motion is reduced or the energy-saving quality is on.
    function frame(map,view,offset,now,{eco=false,reduced=false}={}){
        if(eco||reduced||!map.entry||!map.tiles)return null;
        const time=now/1000;
        if(!outdoor(map))return {
            ground(ctx){ctx.save();drawRoomFloor(ctx,map,offset,time);ctx.restore();},fish:()=>[],bend:()=>0,
            air(ctx){ctx.save();drawRoom(ctx,map,offset,time);ctx.restore();}
        };
        const weather=weatherOf(map);
        return {
            ground(ctx){ctx.save();drawWater(ctx,map,view,offset,time,weather);drawGrass(ctx,map,view,offset,time,weather);ctx.restore();},
            fish:()=>fishItems(map,view,offset,time),
            bend:item=>bends(item)?bend(map,item,time,weather):0,
            air(ctx){ctx.save();drawAir(ctx,map,view,offset,time,weather);ctx.restore();}
        };
    }
    root.PixelMapMotion=Object.freeze({frame,prepare:map=>{if(outdoor(map))waterOf(map);},drawBent,drawFish,flowField,gust});
})(window);
