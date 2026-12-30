// Visual-only art pass for outdoor maps: organic terrain, scenery belts and atmosphere.
// Nothing here touches tiles or collision; the grid stays the single source of gameplay truth.
(function(root){
    'use strict';
    const T=32,CELLS=16,GROUND=2,CELL_PX=T/CELLS*GROUND;
    const THEMES={
        jade:{ground:0,alt:12,swap:1,path:1,plaza:2,water:8,belt:[0,0,1],particle:'firefly',tint:'#ffe9b0',sky:true,flowers:['#f4e6a2','#f0b7c6','#ffffff']},
        wood:{ground:12,alt:0,swap:1,path:1,plaza:2,water:8,belt:[0,1,0],particle:'firefly',tint:'#d8f0a8',sky:true,flowers:['#f7e08a','#ffffff','#c9b6ff']},
        autumn:{ground:4,alt:12,swap:2,path:14,plaza:2,water:8,belt:[2,2,0],particle:'leaf',tint:'#ffb46b',sky:true,flowers:['#f2a65a','#e0603c','#f6d982']},
        stone:{ground:5,alt:5,path:14,plaza:5,water:8,belt:[4,5,4],particle:'dust',tint:'#8fb4d8',sky:false,flowers:['#7fd0ff','#b8c6d2','#5f9fd0']},
        nether:{ground:6,alt:10,path:5,plaza:5,water:9,belt:[3,3,4],particle:'wisp',tint:'#a884ff',sky:false,flowers:['#c79bff','#8fe0ff','#e5b3ff']},
        cloud:{ground:7,alt:13,swap:1,path:1,plaza:7,water:13,belt:[4,4,1],particle:'mote',tint:'#fff4d8',sky:true,flowers:['#fff4c8','#ffffff','#bfe6ff']},
        ruin:{ground:10,alt:5,swap:4,path:14,plaza:5,water:10,belt:[11,4,4],particle:'ember',tint:'#ff9a5c',sky:false,flowers:['#ff8a4a','#ffc35a','#c9593a']},
        star:{ground:6,alt:13,path:5,plaza:15,water:9,belt:[5,5,3],particle:'sparkle',tint:'#8ea2ff',sky:false,flowers:['#a9c6ff','#ffffff','#d4b6ff']},
        court:{ground:7,alt:13,swap:1,path:1,plaza:15,water:13,belt:[4,4,1],particle:'mote',tint:'#ffeac0',sky:true,flowers:['#ffd98a','#ffffff','#f4b8c4']},
        gold:{ground:11,alt:1,swap:4,path:14,plaza:11,water:8,belt:[4,4,1],particle:'mote',tint:'#ffcf73',sky:true,flowers:['#ffd25a','#ffefb0','#e9a23c']},
        chaos:{ground:6,alt:10,path:5,plaza:5,water:9,belt:[3,4,5],particle:'wisp',tint:'#c46cff',sky:false,flowers:['#e08aff','#7fe0ff','#ff9ad0']},
        fire:{ground:10,alt:5,swap:4,path:14,plaza:5,water:10,belt:[4,4,11],particle:'ember',tint:'#ff8650',sky:false,flowers:['#ff7a3c','#ffc14a','#ffe08a']},
        water:{ground:13,alt:5,path:7,plaza:15,water:8,belt:[4,1,4],particle:'mote',tint:'#a8e4ff',sky:true,flowers:['#bfe9ff','#ffffff','#9fd0ff']},
        earth:{ground:14,alt:11,swap:4,path:1,plaza:5,water:8,belt:[4,4,0],particle:'dust',tint:'#ffd29a',sky:true,flowers:['#e8c37a','#f0dfa8','#c98a4a']},
        metal:{ground:15,alt:13,path:5,plaza:15,water:13,belt:[4,5,4],particle:'dust',tint:'#c8dcf0',sky:false,flowers:['#d8e4f0','#9fc0e0','#ffffff']},
    };
    const theme=map=>THEMES[map.entry?.theme]||THEMES.jade;
    const clamp=(v,a,b)=>v<a?a:v>b?b:v;
    const smooth=t=>t*t*(3-2*t);
    function rngFrom(seed){let s=seed>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function valueNoise(w,h,seed,wave){
        const gw=Math.ceil(w/wave)+2,gh=Math.ceil(h/wave)+2,rand=rngFrom(seed),grid=new Float32Array(gw*gh).map(()=>rand());
        const out=new Float32Array(w*h);
        for(let y=0,i=0;y<h;y++){
            const fy=y/wave,gy=Math.floor(fy),ty=smooth(fy-gy);
            for(let x=0;x<w;x++,i++){
                const fx=x/wave,gx=Math.floor(fx),tx=smooth(fx-gx),a=gy*gw+gx;
                const top=grid[a]+(grid[a+1]-grid[a])*tx,bottom=grid[a+gw]+(grid[a+gw+1]-grid[a+gw])*tx;
                out[i]=top+(bottom-top)*ty;
            }
        }
        return out;
    }
    function occupancy(map,w,h,test){
        const out=new Float32Array(w*h);
        for(let ty=0;ty<map.height;ty++)for(let tx=0;tx<map.width;tx++){
            if(!test(map.tiles[ty][tx]))continue;
            for(let y=ty*CELLS;y<(ty+1)*CELLS;y++)out.fill(1,y*w+tx*CELLS,y*w+(tx+1)*CELLS);
        }
        return out;
    }
    // Two box passes per axis approximate a gaussian; off-map cells repeat the edge so roads reach the border.
    function blur(src,w,h,r){
        let a=src.slice(),b=new Float32Array(w*h);const size=2*r+1;
        for(let pass=0;pass<2;pass++){
            for(let y=0;y<h;y++){
                const row=y*w;let sum=0;
                for(let k=-r;k<=r;k++)sum+=a[row+clamp(k,0,w-1)];
                for(let x=0;x<w;x++){b[row+x]=sum/size;sum+=a[row+clamp(x+r+1,0,w-1)]-a[row+clamp(x-r,0,w-1)];}
            }
            for(let x=0;x<w;x++){
                let sum=0;
                for(let k=-r;k<=r;k++)sum+=b[clamp(k,0,h-1)*w+x];
                for(let y=0;y<h;y++){a[y*w+x]=sum/size;sum+=b[clamp(y+r+1,0,h-1)*w+x]-b[clamp(y-r,0,h-1)*w+x];}
            }
        }
        return a;
    }
    const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    // A cell-resolution RGBA layer; fn returns packed 0xAABBGGRR or 0 to skip. Scaled without smoothing to keep pixel edges.
    function cellLayer(w,h,fn){
        const canvas=canvasOf(w,h),ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h),data=new Uint32Array(image.data.buffer);
        for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)data[i]=fn(x,y,i);
        ctx.putImageData(image,0,0);return canvas;
    }
    const pack=(r,g,b,a)=>((a&255)<<24|(b&255)<<16|(g&255)<<8|(r&255))>>>0;
    function rgb(hex){const n=parseInt(hex.slice(1),16);return[n>>16&255,n>>8&255,n&255];}
    const patterns=new Map(),gradedTextures=new Map();
    function textureCell(terrain,index){
        if(patterns.has(index))return patterns.get(index);
        const cell=terrain.naturalWidth/4,size=4*T*GROUND,canvas=canvasOf(size,size),ctx=canvas.getContext('2d');
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(terrain,index%4*cell,Math.floor(index/4)*cell,cell,cell,0,0,size,size);
        patterns.set(index,canvas);return canvas;
    }
    function paintOutdoor(ctx,map,terrain){
        const W=map.width*CELLS,H=map.height*CELLS,look=map.entry.kind==='town'?{...theme(map),path:7,plaza:2}:theme(map),pxW=map.width*T*GROUND,pxH=map.height*T*GROUND;
        const fine=valueNoise(W,H,map.seed+11,14),broad=valueNoise(W,H,map.seed+23,120);
        const edge=i=>(fine[i]-.5)*.3;
        const temp=canvasOf(pxW,pxH),tempCtx=temp.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);
        // Rounds the cell steps off a mask before it is enlarged, so banks and road edges read as curves.
        const soften=mask=>{const out=canvasOf(W,H),c=out.getContext('2d');c.filter='blur(.9px)';c.drawImage(mask,0,0);return out;};
        // 遮罩都是用一次就丟的：畫完當場歸零，不等瀏覽器回收（每張 2～4 MB，一張地圖會用上二十幾張）。
        const drop=(...used)=>{for(const c of used)if(c)c.width=c.height=0;};
        const layer=(canvas,crisp=false)=>{const soft=crisp?null:soften(canvas);ctx.imageSmoothingEnabled=!crisp;ctx.drawImage(soft||canvas,0,0,pxW,pxH);drop(soft,canvas);};
        function stamp(index,mask,filter='none'){
            tempCtx.globalCompositeOperation='source-over';tempCtx.clearRect(0,0,pxW,pxH);tempCtx.filter=filter;
            tempCtx.fillStyle=tempCtx.createPattern(textureCell(terrain,index),'repeat');tempCtx.fillRect(0,0,pxW,pxH);tempCtx.filter='none';
            const soft=soften(mask);
            tempCtx.globalCompositeOperation='destination-in';tempCtx.imageSmoothingEnabled=true;tempCtx.drawImage(soft,0,0,pxW,pxH);
            ctx.drawImage(temp,0,0);drop(soft,mask);
        }
        const inside=f=>(_,__,i)=>f(i)?0xffffffff:0;
        ctx.fillStyle=map.palette[0];ctx.fillRect(0,0,pxW,pxH);
        ctx.fillStyle=ctx.createPattern(textureCell(terrain,look.ground),'repeat');ctx.fillRect(0,0,pxW,pxH);
        // Broad patches of a sibling texture and tone keep the repeating ground from reading as wallpaper.
        stamp(look.alt,cellLayer(W,H,inside(i=>broad[i]+(fine[i]-.5)*.22>.6)),'saturate(.92)');
        layer(cellLayer(W,H,(x,y,i)=>{const v=broad[i];return v<.42?pack(10,26,24,Math.round((.42-v)*170)):v>.6?pack(255,238,178,Math.round((v-.6)*70)):0;}));
        const fWater=blur(occupancy(map,W,H,t=>t==='water'||t==='bridge'),W,H,8);
        const fPath=blur(occupancy(map,W,H,t=>t==='path'||t==='bridge'),W,H,7);
        const fStone=blur(occupancy(map,W,H,t=>t==='stone'),W,H,4);
        const fWall=blur(occupancy(map,W,H,t=>t==='wall'),W,H,3);
        // Stone courts sit below paths so roads read as running across them.
        layer(cellLayer(W,H,(x,y,i)=>fStone[i]+edge(i)*.5>.4?pack(44,42,36,110):0));
        stamp(look.plaza,cellLayer(W,H,inside(i=>fStone[i]+edge(i)*.5>.5)));
        const earth=rgb(map.palette[2]);
        layer(cellLayer(W,H,(x,y,i)=>{const v=fPath[i]+edge(i);return v>.34?pack(earth[0]*.42,earth[1]*.38,earth[2]*.32,v>.4?170:92):0;}));
        stamp(look.path,cellLayer(W,H,inside(i=>fPath[i]+edge(i)>.46)),'saturate(.86) brightness(.94)');
        // Trodden centres lighten, shoulders darken, so a road has volume instead of one flat fill.
        layer(cellLayer(W,H,(x,y,i)=>{const v=fPath[i]+edge(i);return v<=.46?0:v<.6?pack(40,30,22,Math.round((.6-v)*260)):v>.9?pack(255,244,214,Math.round(12+(fine[i]*16))):0;}));
        if(look===THEMES.jade)grassShoulders(ctx,map,fPath,fWater,fStone,fWall,W,H);
        decals(ctx,map,look,fPath,fWater,fStone,fWall,W);
        canopyShadows(ctx,map);
        paintWater(ctx,layer,stamp,W,H,fWater,edge,look,map);
        for(const bridge of map.bridges||[])drawBridge(ctx,bridge);
        paintCliffs(ctx,layer,stamp,W,H,fWall,edge,map);
        // Release the working canvas at once; its backing store is as large as the whole map.
        temp.width=temp.height=0;
    }
    function paintWater(ctx,layer,stamp,W,H,field,edge,look,map){
        const body=i=>field[i]+edge(i)*.45>.5,bank=rgb(map.palette[2]),foam=rgb(map.palette[5]);
        layer(cellLayer(W,H,(x,y,i)=>{const v=field[i]+edge(i)*.45;return v>.36&&v<=.5?pack(bank[0]*.6,bank[1]*.52,bank[2]*.42,220):0;}));
        stamp(look.water,cellLayer(W,H,(x,y,i)=>body(i)?0xffffffff:0),'saturate(.96)');
        layer(cellLayer(W,H,(x,y,i)=>{
            if(!body(i))return 0;
            const v=field[i]+edge(i)*.45,upper=i-W*5;
            if(upper>=0&&!body(upper))return pack(14,30,44,104);
            if(v<.54)return pack(foam[0],foam[1],foam[2],190);
            if(v<.68)return pack(foam[0],foam[1],foam[2],44);
            return v>.92?pack(8,28,60,62):0;
        }));
    }
    // Cell-resolution picture of the visible water, for the moving surface drawn over the painted one.
    function waterShape(map){
        const W=map.width*CELLS,H=map.height*CELLS,fine=valueNoise(W,H,map.seed+11,14),look=theme(map);
        const field=blur(occupancy(map,W,H,t=>t==='water'||t==='bridge'),W,H,8),walls=blur(occupancy(map,W,H,t=>t==='wall'),W,H,3);
        const covered=new Uint8Array(W*H);
        for(const b of map.bridges||[])for(let y=Math.max(0,b.top*CELLS-10);y<Math.min(H,(b.bottom+1)*CELLS+10);y++)
            covered.fill(1,y*W+Math.max(0,b.left*CELLS-10),y*W+Math.min(W,(b.right+1)*CELLS+10));
        const value=i=>covered[i]||walls[i]>.3?0:field[i]+(fine[i]-.5)*.3*.45,foam=rgb(map.palette[5]),dark=rgb(map.palette[4]);
        const band=(from,to)=>cellLayer(W,H,(x,y,i)=>{const v=value(i);return pack(Math.min(255,foam[0]+36),Math.min(255,foam[1]+36),Math.min(255,foam[2]+36),255*Math.max(0,Math.min(1,1.2-Math.abs(v-(from+to)/2)/(to-from)*1.1))|0);});
        return {mask:cellLayer(W,H,(x,y,i)=>pack(255,255,255,255*Math.max(0,Math.min(1,(value(i)-.5)*11))|0)),bands:[band(.5,.56),band(.6,.65),band(.7,.74)],
            depth:(x,y)=>x<0||y<0||x>=W||y>=H?0:value(y*W+x),molten:look.water===10,frozen:look.water===13,
            foam:`rgb(${foam.map(v=>Math.min(255,v+30))})`,dark:`rgb(${dark.map(v=>Math.round(v*.5))})`};
    }
    function paintCliffs(ctx,layer,stamp,W,H,field,edge,map){
        const body=(x,y)=>x>=0&&y>=0&&x<W&&y<H?field[y*W+x]+edge(y*W+x)*.4>.5:y<0||x<0||x>=W;
        const FACE=11,lip=rgb(map.palette[1]);
        stamp(3,cellLayer(W,H,(x,y)=>body(x,y)?0xffffffff:0));
        layer(cellLayer(W,H,(x,y)=>{
            if(!body(x,y)){
                for(let k=1;k<=7;k++)if(body(x,y-k))return pack(8,12,18,Math.round((8-k)*19));
                return 0;
            }
            let depth=0;while(depth<FACE&&body(x,y+depth+1)&&y+depth+1<H)depth++;
            if(y+depth+1>=H)return 0;
            if(depth>=FACE)return body(x,y-1)?0:pack(lip[0],lip[1],lip[2],150);
            // Cliff face: darkens toward its foot with vertical rock seams.
            const seam=(x*7^(x>>2)*13)%9===0?26:0;
            return pack(14,16,24,Math.min(226,Math.round(92+(FACE-depth)*9+seam)));
        }),true);
    }
    // Painted at ground-build time. Keep tufts outside the worn walking line.
    function grassShoulders(ctx,map,path,water,stone,wall,W,H){
        const rand=rngFrom(map.seed+403),s=GROUND;
        for(let y=2;y<H-2;y+=2)for(let x=2;x<W-2;x+=2){
            const i=y*W+x;
            if(path[i]<.24||path[i]>.49||water[i]>.2||stone[i]>.3||wall[i]>.2||rand()>.34)continue;
            const px=x*CELL_PX,py=y*CELL_PX,h=2+Math.floor(rand()*4);
            ctx.fillStyle='#27382a85';ctx.fillRect(px-2*s,py,6*s,2*s);
            ctx.fillStyle=rand()<.5?'#336544':'#51823c';
            ctx.fillRect(px,py-h*s,2*s,(h+1)*s);
            ctx.fillRect(px-2*s,py-2*s,2*s,2*s);
            ctx.fillRect(px+2*s,py-3*s,2*s,3*s);
            ctx.fillStyle=rand()<.2?'#ffe3a1':'#a6c85c';
            ctx.fillRect(px,py-h*s,s,2*s);ctx.fillRect(px+3*s,py-3*s,s,s);
        }
    }
    function drawBridge(ctx,b){
        const s=GROUND,x=b.left*T*s,y=b.top*T*s,w=(b.right-b.left+1)*T*s,h=(b.bottom-b.top+1)*T*s,plank=8*s,rail=5*s;
        ctx.fillStyle='#0a1a2a55';
        if(b.horizontal)ctx.fillRect(x,y+h,w,6*s);else ctx.fillRect(x+w,y,6*s,h);
        const length=b.horizontal?w:h;
        for(let i=0,k=0;i<length;i+=plank,k++){
            const tone=['#a86339','#b77845','#975536','#b97240'][(k*7+(k>>1))%4];
            ctx.fillStyle=tone;
            if(b.horizontal)ctx.fillRect(x+i,y,plank-s,h);else ctx.fillRect(x,y+i,w,plank-s);
            ctx.fillStyle='#783d3066';
            const grain=(k*17)%(Math.max(1,(b.horizontal?h:w)/s-12))*s;
            if(b.horizontal)ctx.fillRect(x+i+4*s,y+grain,s,10*s);
            else ctx.fillRect(x+grain,y+i+4*s,10*s,s);
            ctx.fillStyle='#ffcd77a8';
            if(b.horizontal)ctx.fillRect(x+i,y,s,h);else ctx.fillRect(x,y+i,w,s);
            ctx.fillStyle='#3d2e2288';
            if(b.horizontal)ctx.fillRect(x+i+plank-s,y,s,h);else ctx.fillRect(x,y+i+plank-s,w,s);
        }
        const rails=b.horizontal?[[x,y,w,rail],[x,y+h-rail,w,rail]]:[[x,y,rail,h],[x+w-rail,y,rail,h]];
        for(const [rx,ry,rw,rh] of rails){ctx.fillStyle='#5b4330';ctx.fillRect(rx,ry,rw,rh);ctx.fillStyle='#8a6a48';ctx.fillRect(rx,ry,b.horizontal?rw:s*2,b.horizontal?s*2:rh);}
        for(const [rx,ry,rw,rh] of rails){
            ctx.fillStyle='#dfad5d';
            ctx.fillRect(rx,ry,b.horizontal?rw:s,b.horizontal?s:rh);
        }
        const bays=Math.max(1,Math.round(length/(T*s)));
        for(let i=0;i<=bays;i++){
            const along=Math.round(i*(length-rail-s)/bays);
            for(const off of [0,(b.horizontal?h:w)-rail-s]){
                const cx=x+(b.horizontal?along:off)+3*s,cy=y+(b.horizontal?off:along)+3*s;
                ctx.fillStyle='#382539';ctx.fillRect(cx-5*s,cy-5*s,10*s,11*s);
                ctx.fillStyle='#b47038';ctx.fillRect(cx-4*s,cy-4*s,8*s,8*s);
                ctx.fillStyle='#ffdb84';ctx.fillRect(cx-4*s,cy-4*s,8*s,2*s);
                ctx.fillStyle='#134d4d';ctx.fillRect(cx-2*s,cy-2*s,4*s,4*s);
                ctx.fillStyle='#75e5be';ctx.fillRect(cx-2*s,cy-2*s,3*s,2*s);
            }
        }
    }
    // Ground-level detail is baked: flowers, pebbles and clover gather in clusters rather than a uniform sprinkle.
    function decals(ctx,map,look,fPath,fWater,fStone,fWall,W){
        const rand=rngFrom(map.seed+37),s=GROUND,cellAt=(tx,ty)=>(ty*CELLS+CELLS/2|0)*W+(tx*CELLS+CELLS/2|0);
        const clear=i=>fPath[i]<.3&&fWater[i]<.25&&fStone[i]<.3&&fWall[i]<.25;
        const cluster=valueNoise(map.width,map.height,map.seed+51,5);
        for(let ty=2;ty<map.height-2;ty++)for(let tx=2;tx<map.width-2;tx++){
            if(!['grass','solid'].includes(map.tiles[ty][tx])||!clear(cellAt(tx,ty)))continue;
            const density=cluster[ty*map.width+tx];
            if(density<.5)continue;
            const count=Math.floor((density-.45)*9*rand());
            for(let n=0;n<count;n++){
                const px=(tx*T+rand()*T)*s|0,py=(ty*T+rand()*T)*s|0,kind=rand();
                if(kind<.62){
                    const color=look.flowers[Math.floor(rand()*look.flowers.length)];
                    ctx.fillStyle='#1d3a2288';ctx.fillRect(px,py+2*s,s,3*s);
                    ctx.fillStyle=color;ctx.fillRect(px-s,py,3*s,s);ctx.fillRect(px,py-s,s,3*s);
                    ctx.fillStyle='#fff2b0';ctx.fillRect(px,py,s,s);
                }else if(kind<.82){
                    ctx.fillStyle='#00000030';ctx.fillRect(px,py+s,3*s,s);
                    ctx.fillStyle='#a7a29a';ctx.fillRect(px,py,3*s,s);
                    ctx.fillStyle='#d7d2c8';ctx.fillRect(px,py,s,s);
                }else{
                    ctx.fillStyle=map.palette[1]+'cc';
                    ctx.fillRect(px,py,s,3*s);ctx.fillRect(px-2*s,py+s,s,2*s);ctx.fillRect(px+2*s,py+s,s,2*s);
                }
            }
        }
    }
    function canopyShadows(ctx,map){
        const s=GROUND;
        for(const p of map.props){
            if(p.sprite===undefined||p.sprite>3||p.entrance)continue;
            const x=(p.x+.62)*T*s,y=(p.y+.86)*T*s,r=p.size*T*s*.44,g=ctx.createRadialGradient(x,y,r*.2,x,y,r);
            g.addColorStop(0,'#08181276');g.addColorStop(1,'#08181200');
            ctx.save();ctx.translate(x,y);ctx.scale(1,.42);ctx.translate(-x,-y);
            ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();
        }
    }
    const decorCache=new WeakMap();
    // Scenery standing on impassable cells only: the frame of a map becomes forest or crags instead of masonry.
    function decor(map){
        if(decorCache.has(map))return decorCache.get(map);
        const list=[],look=theme(map),rand=rngFrom(map.seed+71),belt=look.belt,{width,height,tiles}=map;
        const wall=(x,y)=>tiles?.[y]?.[x]==='wall';
        const place=(x,y,size,along)=>{
            const fx=Math.floor(x),fy=Math.floor(y);
            // Keep clear of openings: the neighbours along the frame must be solid too, so gates stay visible.
            if(!wall(fx,fy)||along==='x'&&(fx>0&&!wall(fx-1,fy)||fx<width-1&&!wall(fx+1,fy))||along==='y'&&(fy>0&&!wall(fx,fy-1)||fy<height-1&&!wall(fx,fy+1)))return;
            const sprite=belt[Math.floor(rand()*belt.length)];
            list.push({x,y,sprite,size:(sprite===4||sprite===5?size*.72:size)*(.88+rand()*.28),solid:false,decor:true,flip:rand()<.5,variant:Math.floor(rand()*3)});
        };
        for(let x=.3;x<width;x+=1.5+rand()*.8){place(x,0,3.1,'x');place(x+.7,1,3.5,'x');}
        for(let x=.4;x<width;x+=1.5+rand()*.8)place(x,height-1,2.5,'x');
        for(let y=2.4;y<height-1;y+=1.4+rand()*.7){place(.1+rand()*.6,y,3.2,'y');place(1+rand()*.5,y+.4,3,'y');place(width-1.5-rand()*.4,y,3,'y');place(width-.9+rand()*.5,y+.4,3.2,'y');}
        for(let y=3;y<height-3;y++)for(let x=3;x<width-3;x++)if(wall(x,y)&&wall(x,y+1)&&rand()<.05)place(x,y,2.2);
        list.sort((a,b)=>a.y-b.y);decorCache.set(map,list);return list;
    }
    const soft=(()=>{let c;return()=>{if(c)return c;c=canvasOf(256,256);const x=c.getContext('2d'),g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#0a141cff');g.addColorStop(.6,'#0a141c88');g.addColorStop(1,'#0a141c00');x.fillStyle=g;x.fillRect(0,0,256,256);return c;};})();
    const sparkleCache=new WeakMap();
    function sparkles(map){
        if(sparkleCache.has(map))return sparkleCache.get(map);
        const rand=rngFrom(map.seed+91),list=[];
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)if(map.tiles?.[y]?.[x]==='water')for(let n=0;n<2;n++)list.push({x:(x+rand())*T,y:(y+rand())*T,phase:rand()*6.28,w:3+rand()*7});
        sparkleCache.set(map,list);return list;
    }
    function particles(ctx,map,view,time,kind,offset){
        // Anchored to the land, so walking does not drag them along with the screen.
        const on=(v,shift,span)=>(((v-shift)%span)+span)%span;
        const rand=rngFrom(map.seed+103),count=kind==='firefly'?16:26;
        for(let i=0;i<count;i++){
            const bx=rand(),by=rand(),speed=.3+rand(),phase=rand()*6.28,size=1+rand()*1.6;
            let x,y,alpha;
            if(kind==='ember'){x=((bx+Math.sin(time*.4+phase)*.02)%1+1)%1*view.width;y=(1-((by+time*.05*speed)%1))*view.height;x=on(x,offset.x,view.width);y=on(y,offset.y,view.height);alpha=.35+.55*Math.abs(Math.sin(time*2+phase));ctx.globalAlpha=alpha;ctx.fillStyle=i%3?'#ff9a4a':'#ffd27a';ctx.fillRect(x,y,size*1.4,size*1.4);continue;}
            if(kind==='dust'||kind==='mote'){x=((bx+time*.008*speed)%1)*view.width;y=((by+Math.sin(time*.2+phase)*.03)%1+1)%1*view.height;x=on(x,offset.x,view.width);y=on(y,offset.y,view.height);alpha=(kind==='mote'?.5:.3)*(.4+.6*Math.abs(Math.sin(time*.7+phase)));ctx.globalAlpha=alpha;ctx.fillStyle=kind==='mote'?'#fff6d8':'#c9d2dc';ctx.beginPath();ctx.arc(x,y,size*.6,0,6.28);ctx.fill();continue;}
            x=(bx*view.width+Math.sin(time*.35*speed+phase)*38);y=(by*view.height+Math.cos(time*.3*speed+phase*2)*26);
            x=on(x,offset.x,view.width);y=on(y,offset.y,view.height);alpha=Math.max(0,Math.sin(time*(.8+speed*.6)+phase));
            const color=kind==='firefly'?'#e8ff9a':kind==='wisp'?'#c6a0ff':'#cfe0ff';
            ctx.globalAlpha=alpha*.2;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size*(kind==='wisp'?5:3.4),0,6.28);ctx.fill();
            ctx.globalAlpha=alpha*.95;
            if(kind==='sparkle'){ctx.fillRect(x-size*2,y,size*4,1);ctx.fillRect(x,y-size*2,1,size*4);}else{ctx.beginPath();ctx.arc(x,y,size*.75,0,6.28);ctx.fill();}
        }
        ctx.globalAlpha=1;
    }
    // Screen-space mood drawn over the scene; labels and quest markers live on their own layer and stay crisp.
    function atmosphere(ctx,map,view,offset,now,{eco=false,reduced=false}={}){
        if(eco)return;
        const indoors=map.entry?.kind==='interior',look=indoors?{particle:'mote',tint:'#ffd9a0',sky:false}:theme(map),time=now/1000;
        ctx.save();
        if(!reduced){
            ctx.fillStyle='#f4fbff';
            for(const s of sparkles(map)){
                const x=s.x-offset.x,y=s.y-offset.y;
                if(x<-10||y<-10||x>view.width||y>view.height)continue;
                const a=Math.sin(time*1.5+s.phase);
                if(a<=.2)continue;
                ctx.globalAlpha=(a-.2)*.55;ctx.beginPath();ctx.ellipse(x+Math.sin(time*.5+s.phase)*3,y,s.w*.6,.9,0,0,6.28);ctx.fill();
            }
            ctx.globalAlpha=1;
        }
        if(look.sky&&!reduced){
            for(let i=0;i<3;i++){
                const span=Math.max(map.width*T,view.width)+900,x=((time*(20+i*6)+i*640+map.seed%500)%span)-450-offset.x,y=(i*.37+.14)*map.height*T-offset.y-220;
                ctx.globalAlpha=.17;ctx.drawImage(soft(),x,y,760,440);
            }
            ctx.globalAlpha=1;
        }
        if(!reduced&&!indoors&&['firefly','mote','dust'].includes(look.particle))particles(ctx,map,view,time,look.particle,offset);
        ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.3;ctx.fillStyle=look.tint;ctx.fillRect(0,0,view.width,view.height);
        ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
        const r=Math.hypot(view.width,view.height)*.56,g=ctx.createRadialGradient(view.width/2,view.height/2,r*.52,view.width/2,view.height/2,r);
        g.addColorStop(0,'#0a081400');g.addColorStop(1,look.sky?'#0a081455':indoors?'#0a05036e':'#05040c8c');
        ctx.fillStyle=g;ctx.fillRect(0,0,view.width,view.height);
        ctx.restore();
    }
    // Furniture standing on a carpet claims those cells as solid; the carpet still runs underneath it.
    function rugAt(map,x,y){
        const t=map.tiles[y]?.[x];
        if(t==='rug')return true;
        if(t!=='solid')return false;
        return [[0,-1],[0,1],[-1,0],[1,0]].filter(([dx,dy])=>map.tiles[y+dy]?.[x+dx]==='rug').length>=2;
    }
    // Rooms get depth from light rather than new furniture: wall shadows, window pools, panelling and rug trim.
    const windowCache=new WeakMap();
    function roomWindows(map){
        // Read from the finished room, so a window always sits in an outside wall with clear floor beneath it.
        if(windowCache.has(map))return windowCache.get(map);
        const {width,height,tiles}=map,tile=(x,y)=>tiles[y]?.[x],open=t=>t==='floor'||t==='rug'||t==='solid',found=[];
        const wall=(x,y)=>tile(x,y)==='wall'&&open(tile(x,y+1));
        const outside=(x,y)=>{for(let k=y-1;k>=0;k--)if(open(tile(x,k)))return false;return true;};
        const furnished=(x,y,deep)=>map.props.some(p=>{if(!p.furniture)return false;const left=p.x-Math.floor(p.w/2);return x>=left&&x<left+p.w&&p.y>y&&Math.min(p.y-p.h+1,p.y-2)<=y+deep;});
        const usable=(x,y,deep)=>wall(x,y)&&outside(x,y)&&!furnished(x,y,deep);
        let minX=width,maxX=0,back=height;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(open(tile(x,y))){minX=Math.min(minX,x);maxX=Math.max(maxX,x);back=Math.min(back,y-1);}
        const scroll=Math.round((minX+maxX+1)/2);
        // Two clear rows below for the light to fall on; a crowded room settles for one.
        for(const deep of [2,1])if(!found.length)for(let y=0;y<height;y++)for(let x=0;x<width;x++){
            if(!wall(x,y)||wall(x-1,y))continue;
            let end=x;while(wall(end+1,y))end++;
            // Keep off corners, timber posts and the hanging scroll.
            const spots=[];
            for(let k=x+1;k+1<end;k++)if(usable(k,y,deep)&&usable(k+1,y,deep)&&k%6!==1&&(k+1)%6!==1&&!(y===back&&k<=scroll&&k+1>=scroll-1))spots.push(k);
            const length=end-x+1,wanted=length>=14?[.22,.78]:length>=4?[.5]:[],chosen=[];
            for(const share of wanted){
                const aim=x+length*share-1,best=spots.filter(k=>chosen.every(c=>Math.abs(c-k)>4)).sort((a,b)=>Math.abs(a-aim)-Math.abs(b-aim))[0];
                if(best!==undefined)chosen.push(best);
            }
            for(const k of chosen)found.push([k,y]);
        }
        windowCache.set(map,found);return found;
    }
    // Purpose-specific ground: each building type reads differently before any furniture is seen.
    function paintRoomFloor(ctx,map,terrain,open){
        const texture=map.interiorDesign?.floorTexture;
        if(texture===undefined||!terrain?.naturalWidth)return;
        // The graded texture is prepared once and all cells filled as one path: a filter per cell would allocate a layer each time.
        let graded=gradedTextures.get(texture);
        if(!graded){
            const source=textureCell(terrain,texture);
            graded=canvasOf(source.width,source.height);
            const g=graded.getContext('2d');g.filter='saturate(.82) brightness(.82)';g.drawImage(source,0,0);
            gradedTextures.set(texture,graded);
        }
        ctx.save();ctx.setTransform(1,0,0,1,0,0);
        ctx.fillStyle=ctx.createPattern(graded,'repeat');ctx.beginPath();
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)if(open(map.tiles[y][x])&&!rugAt(map,x,y))ctx.rect(x*T*GROUND,y*T*GROUND,T*GROUND,T*GROUND);
        ctx.fill();ctx.restore();
    }
    function paintRoomFeature(ctx,feature,terrain){
        const x=feature.x*T,y=feature.y*T,w=feature.w*T,h=feature.h*T;
        ctx.fillStyle='#5f5a50';ctx.fillRect(x,y,w,h);
        ctx.fillStyle='#8a8476';ctx.fillRect(x,y,w,3);ctx.fillRect(x,y,3,h);
        ctx.fillStyle='#3a362e';ctx.fillRect(x,y+h-3,w,3);ctx.fillRect(x+w-3,y,3,h);
        const inset=6,ix=x+inset,iy=y+inset,iw=w-inset*2,ih=h-inset*2;
        const index=feature.kind==='pond'?8:feature.kind==='garden'?12:10;
        if(terrain?.naturalWidth){
            ctx.save();ctx.setTransform(1,0,0,1,0,0);
            ctx.fillStyle=ctx.createPattern(textureCell(terrain,index),'repeat');
            ctx.fillRect(ix*GROUND,iy*GROUND,iw*GROUND,ih*GROUND);ctx.restore();
        }
        const rand=rngFrom(feature.x*31+feature.y*17+feature.w);
        if(feature.kind==='pond'){
            ctx.fillStyle='#0a1e2e44';ctx.fillRect(ix,iy,iw,5);
            for(let i=0;i<5;i++){const lx=ix+8+rand()*(iw-24),ly=iy+8+rand()*(ih-20);ctx.fillStyle='#3f8a4c';ctx.fillRect(lx,ly,9,6);ctx.fillStyle='#5fb268';ctx.fillRect(lx+1,ly+1,4,2);if(i%2){ctx.fillStyle='#f3b6c8';ctx.fillRect(lx+3,ly+1,3,3);}}
            for(let i=0;i<3;i++){const fx=ix+6+rand()*(iw-16),fy=iy+10+rand()*(ih-20);ctx.fillStyle='#e8704a';ctx.fillRect(fx,fy,6,2);ctx.fillRect(fx-2,fy,2,1);}
        }else if(feature.kind==='garden'){
            for(let i=0;i<Math.max(8,iw*ih/170);i++){const fx=ix+3+rand()*(iw-8),fy=iy+3+rand()*(ih-8),c=['#f4e6a2','#f0b7c6','#ffffff','#c9b6ff'][i%4];ctx.fillStyle=c;ctx.fillRect(fx-1,fy,3,1);ctx.fillRect(fx,fy-1,1,3);}
            ctx.fillStyle='#6f6a60';ctx.fillRect(x+w/2-9,y+h/2-6,18,12);ctx.fillStyle='#918b7e';ctx.fillRect(x+w/2-9,y+h/2-6,18,3);
        }else{
            ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x+w/2,y+h/2,4,x+w/2,y+h/2,Math.max(w,h)*.7);g.addColorStop(0,'#ff8a3c66');g.addColorStop(1,'#ff8a3c00');ctx.fillStyle=g;ctx.fillRect(x-T,y-T,w+T*2,h+T*2);ctx.restore();
        }
    }
    const roomLanterns=new WeakMap();
    function finishInterior(ctx,map,terrain){
        const {width,height,tiles}=map,tile=(x,y)=>tiles[y]?.[x],open=t=>t==='floor'||t==='rug'||t==='solid';
        paintRoomFloor(ctx,map,terrain,open);
        root.PixelRoomDecor?.paintFloor(ctx,map);
        for(const feature of map.interiorDesign?.features||[])paintRoomFeature(ctx,feature,terrain);
        const gradientFill=(x0,y0,x1,y1,rx,ry,rw,rh,from,to)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,from);g.addColorStop(1,to);ctx.fillStyle=g;ctx.fillRect(rx,ry,rw,rh);};
        let minX=width,maxX=0,minY=height,maxY=0;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(open(tile(x,y))){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
        const cx=(minX+maxX+1)/2*T,cy=(minY+maxY+1)/2*T,span=Math.max(maxX-minX,maxY-minY)*T;
        const windows=roomWindows(map),row=minY-1,accent=map.interiorDesign?.floorAccent;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
            const t=tile(x,y),px=x*T,py=y*T;
            if(t==='wall'){
                const below=tile(x,y+1),faces=open(below)||below==='wall'&&open(tile(x,y+2));
                // Wall tops read as dark timber caps, so inner partitions stand out from any floor material.
                if(!faces){ctx.fillStyle='#2b1f17';ctx.fillRect(px,py,T,T);ctx.fillStyle='#46332444';ctx.fillRect(px+2,py+2,T-4,T-4);ctx.fillStyle='#ffffff14';ctx.fillRect(px,py,T,2);continue;}
                if(open(below)){
                    if(y>row+1){ctx.fillStyle='#958b76';ctx.fillRect(px,py,T,T-15);ctx.fillStyle='#2b1f17';ctx.fillRect(px,py,T,4);}
                    ctx.fillStyle='#3d2a1c';ctx.fillRect(px,py+T-15,T,15);
                    ctx.fillStyle='#5a3f2a';ctx.fillRect(px,py+T-15,T,2);
                    ctx.fillStyle='#2a1c13';ctx.fillRect(px,py+T-2,T,2);
                    ctx.fillStyle='#2a1c1388';ctx.fillRect(px+15,py+T-13,1,11);
                }else{ctx.fillStyle='#2e2015';ctx.fillRect(px,py,T,6);ctx.fillStyle='#55392444';ctx.fillRect(px,py+6,T,2);}
                if(accent&&y<=row){ctx.fillStyle=accent+'40';ctx.fillRect(px,py,T,T-15);}
                if(x%6===1){ctx.fillStyle='#3a281b';ctx.fillRect(px+10,py,12,T);ctx.fillStyle='#5a3f2a';ctx.fillRect(px+10,py,2,T);ctx.fillStyle='#22160f';ctx.fillRect(px+20,py,2,T);}
                continue;
            }
            if(rugAt(map,x,y)){
                for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){
                    if(rugAt(map,x+dx,y+dy))continue;
                    ctx.fillStyle='#1a100a55';
                    if(dy)ctx.fillRect(px,dy<0?py-2:py+T,T,dy<0?2:4);else ctx.fillRect(dx<0?px-2:px+T,py,dx<0?2:3,T);
                    ctx.fillStyle='#f0dcae66';
                    if(dy)ctx.fillRect(px,dy<0?py+6:py+T-7,T,1);else ctx.fillRect(dx<0?px+6:px+T-7,py,1,T);
                }
            }
            if(!open(t))continue;
            if(tile(x,y-1)==='wall')gradientFill(0,py,0,py+30,px,py,T,30,'#120a0680','#120a0600');
            if(tile(x-1,y)==='wall')gradientFill(px,0,px+14,0,px,py,14,T,'#120a0660','#120a0600');
            if(tile(x+1,y)==='wall')gradientFill(px+T,0,px+T-14,0,px+T-14,py,14,T,'#120a0660','#120a0600');
            if(tile(x,y+1)==='wall')gradientFill(0,py+T,0,py+T-10,px,py+T-10,T,10,'#120a0650','#120a0600');
        }
        // Warm pool at the room's centre, falling off toward the corners.
        const glow=ctx.createRadialGradient(cx,cy,span*.12,cx,cy,span*.72);
        glow.addColorStop(0,'#ffdca022');glow.addColorStop(.55,'#ffdca000');glow.addColorStop(1,'#0a050366');
        // Per tile, so irregular rooms do not leak light into the surrounding void.
        ctx.fillStyle=glow;
        for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(open(tile(x,y)))ctx.fillRect(x*T,y*T,T,T);
        // Sunlight falling straight down from the lattice windows.
        ctx.save();ctx.globalCompositeOperation='lighter';
        for(const[wx,wy]of windows){
            const top=(wy+1)*T,left=wx*T+6,w=2*T-12,len=5*T,slant=0,g=ctx.createLinearGradient(0,top,0,top+len);
            g.addColorStop(0,'#ffe2a838');g.addColorStop(1,'#ffe2a800');ctx.fillStyle=g;
            ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left+w,top);ctx.lineTo(left+w+slant,top+len);ctx.lineTo(left+slant,top+len);ctx.closePath();ctx.fill();
        }
        ctx.restore();
        for(const p of map.props){
            // Bench, hay and similar sprites already carry their own contact shadow.
            if(!p.furniture||!p.w||['bench','hay','crates','drying','packs','stall'].includes(p.furniture)||p.dressing)continue;
            if(p.furniture==='basin')continue;
            // One soft shadow under each drawn piece, as wide as the piece rather than its blocked cells.
            const x=(p.x+.5)*T-p.w*T/2-(p.w%2===0?T/2:0),y=(p.y+.85)*T;
            for(const s of root.PixelWorldRenderer?.furnitureSlots(p.furniture,p.w*T)||[])for(const[c,k]of[['#120a0630',.54],['#120a0640',.48]]){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x+s.center,y,s.width*k,6*k/.48,0,0,Math.PI*2);ctx.fill();}
        }
        // Back-wall dressing keeps clear of the windows: a hanging scroll at the centre and lanterns either side.
        const mid=Math.round((minX+maxX+1)/2);
        const backWall=x=>tile(x,row)==='wall'&&open(tile(x,row+1));
        const lanterns=[];roomLanterns.set(map,lanterns);
        if(backWall(mid)&&backWall(mid-1)){
            const x=mid*T-11,y=row*T+1;
            ctx.fillStyle='#00000040';ctx.fillRect(x+2,y+2,22,26);
            ctx.fillStyle='#6b4a2c';ctx.fillRect(x-2,y,26,3);ctx.fillRect(x-2,y+23,26,3);
            ctx.fillStyle='#e7dcc0';ctx.fillRect(x,y+3,22,20);
            ctx.fillStyle='#3a3a36';for(const[a,b,c]of[[10,5,3],[8,9,7],[11,12,2],[9,15,5],[10,18,3]])ctx.fillRect(x+a,y+b,c,2);
            ctx.fillStyle='#a33a2a';ctx.fillRect(x+16,y+18,3,3);
        }
        for(const lx of[Math.round(minX+(maxX-minX)*.37),Math.round(minX+(maxX-minX)*.63)+1]){
            if(!backWall(lx)||windows.some(([w,y])=>y===row&&lx>=w-1&&lx<=w+2))continue;
            const x=lx*T+16,y=row*T+4;lanterns.push([x,y+7]);
            ctx.save();ctx.globalCompositeOperation='lighter';const halo=ctx.createRadialGradient(x,y+9,1,x,y+9,30);halo.addColorStop(0,'#ff9a4a55');halo.addColorStop(1,'#ff9a4a00');ctx.fillStyle=halo;ctx.fillRect(x-30,y-21,60,60);ctx.restore();
            ctx.fillStyle='#2a1c13';ctx.fillRect(x-1,y-4,2,4);
            ctx.fillStyle='#b5362a';ctx.fillRect(x-6,y,12,14);ctx.fillRect(x-7,y+2,14,10);
            ctx.fillStyle='#e8654a';ctx.fillRect(x-4,y+1,3,12);
            ctx.fillStyle='#e8b45a';ctx.fillRect(x-4,y-1,8,2);ctx.fillRect(x-4,y+14,8,2);ctx.fillRect(x-1,y+16,2,5);
        }
        root.PixelRoomDecor?.paintWalls(ctx,map,windows,[...(backWall(mid)&&backWall(mid-1)?[[mid,row],[mid-1,row]]:[]),...lanterns.map(([x])=>[Math.floor(x/T),row])]);
    }
    // Scattered crystals belong to crystal biomes; elsewhere the same spot shows a plant or boulder of that land.
    const dressed=(map,prop)=>{const swap=theme(map).swap;return swap!==undefined&&prop.sprite===5&&!prop.entrance?{...prop,sprite:swap}:prop;};
    root.PixelWorldArt={paintOutdoor,finishInterior,roomWindows,rugAt,lanternsOf:map=>roomLanterns.get(map)||[],decor,dressed,atmosphere,theme,waterShape};
})(window);
