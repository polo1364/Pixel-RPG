// Lying snow: soft drifts on the land, caps on whatever stands there, and footprints that fill in again.
(function(root){
    'use strict';
    const T=32,N=512,CHUNK=320,wrap=(x,n)=>((x%n)+n)%n,mix=(a,b,t)=>a+(b-a)*t;
    let field=null;
    // One repeating height picture shared by every map: broad drifts with finer ripples on top.
    function heights(){
        if(field)return field;
        field=new Float32Array(N*N);let seed=9176;const rnd=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)>>>8)/16777216;
        for(const[cells,weight]of[[6,.56],[14,.3]]){
            const g=Float32Array.from({length:cells*cells},rnd),s=cells/N;
            for(let y=0;y<N;y++){
                const fy=y*s,y0=fy|0,y1=(y0+1)%cells,ty=fy-y0,v=ty*ty*(3-2*ty);
                for(let x=0;x<N;x++){const fx=x*s,x0=fx|0,x1=(x0+1)%cells,tx=fx-x0,u=tx*tx*(3-2*tx);
                    field[y*N+x]+=weight*mix(mix(g[y0*cells+x0],g[y0*cells+x1],u),mix(g[y1*cells+x0],g[y1*cells+x1],u),v);}
            }
        }
        // Rounded tufts of many sizes instead of a finer grid, so no straight lines show in the surface.
        for(let k=0;k<3400;k++){
            const bx=rnd()*N,by=rnd()*N,r=4+rnd()*rnd()*17,flat=1.5+rnd()*.5,lift=(.018+rnd()*.03)*Math.sqrt(r/8);
            for(let dy=-Math.ceil(r/flat);dy<=r/flat;dy++)for(let dx=-Math.ceil(r);dx<=r;dx++){
                const q=(dx*dx+dy*dy*flat*flat)/(r*r);if(q<1)field[(Math.floor(by+dy)+N&N-1)*N+(Math.floor(bx+dx)+N&N-1)]+=lift*(1-q)*(1-q);
            }
        }
        return field;
    }
    // Only the map in view keeps its pictures: canvases are freed at once instead of waiting for the collector.
    let held=null;
    const drop=g=>{for(const list of g.chunks.values())for(const c of list)c.width=c.height=0;g.chunks.clear();};
    // Bare liquid holds no snow; trodden roads and bridges keep only a thin, broken layer.
    function grid(map){
        if(held?.map===map)return held;
        if(held)drop(held);
        const g={map,chunks:new Map(),land:new Float32Array(map.width*map.height),road:new Float32Array(map.width*map.height)};
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
            const t=map.tiles[y][x],i=y*map.width+x;g.land[i]=t==='water'||t==='void'?0:1;g.road[i]=t==='path'?1:t==='bridge'?.75:0;
        }
        held=g;return g;
    }
    const STAGES=[.57,.4,.2];
    function chunk(map,g,cx,cy){
        const key=cx+','+cy;if(g.chunks.has(key))return g.chunks.get(key);
        const h=heights(),w=map.width,H=map.height,stages=STAGES.map(()=>{const c=document.createElement('canvas');c.width=c.height=CHUNK;return c;});
        const data=stages.map(c=>c.getContext('2d').createImageData(CHUNK,CHUNK));
        for(let py=0;py<CHUNK;py++){
            const y=cy*CHUNK+py,fy=Math.max(0,Math.min(H-1.001,y/T-.5)),y0=fy|0,ty=fy-y0;
            for(let px=0;px<CHUNK;px++){
                const x=cx*CHUNK+px,fx=Math.max(0,Math.min(w-1.001,x/T-.5)),x0=fx|0,tx=fx-x0,i=y0*w+x0;
                if(x>=w*T||y>=H*T)continue;
                const land=mix(mix(g.land[i],g.land[i+1],tx),mix(g.land[i+w],g.land[i+w+1],tx),ty);
                if(land<.5)continue;
                const road=mix(mix(g.road[i],g.road[i+1],tx),mix(g.road[i+w],g.road[i+w+1],tx),ty);
                const at=(y&N-1)*N+(x&N-1),n=h[at],slope=h[(y-2&N-1)*N+(x-1&N-1)]-h[(y+2&N-1)*N+(x+1&N-1)],v=n-road*.19-Math.max(0,.82-land)*.9;
                const light=Math.max(0,Math.min(1,.74-slope*9)),grain=((x*73856093^y*19349663)>>>0)%97;
                for(let s=0;s<3;s++){
                    const a=(v-STAGES[s])/.045;if(a<=0)continue;
                    const rim=Math.min(1,a/1.6),o=(py*CHUNK+px)*4,d=data[s].data,l=light*(.62+.38*rim)+(grain===0?.25:0);
                    d[o]=mix(148,248,l);d[o+1]=mix(174,251,l);d[o+2]=mix(214,255,l);d[o+3]=Math.min(1,a)*(road>.5?205:238);
                }
            }
        }
        stages.forEach((c,s)=>c.getContext('2d').putImageData(data[s],0,0));
        if(g.chunks.size>40)drop(g);
        g.chunks.set(key,stages);return stages;
    }

    // ---- Footprints ---------------------------------------------------------
    let trail={map:null,prints:[],last:new Map()};
    function tread(map,walkers,time){
        if(trail.map!==map)trail={map,prints:[],last:new Map()};
        for(const w of walkers){
            const p=trail.last.get(w.id);
            if(!p||Math.hypot(w.x-p.x,w.y-p.y)>90){trail.last.set(w.id,{x:w.x,y:w.y,side:1});continue;}
            const dx=w.x-p.x,dy=w.y-p.y,d=Math.hypot(dx,dy);if(d<w.stride)continue;
            const side=-p.side,tile=map.tiles[Math.floor(w.y/T)]?.[Math.floor(w.x/T)];
            trail.last.set(w.id,{x:w.x,y:w.y,side});
            if(tile&&tile!=='water'&&tile!=='void')trail.prints.push({x:w.x-dy/d*side*w.gap,y:w.y-2+dx/d*side*w.gap*.6,a:Math.atan2(dy,dx),r:w.size,at:time});
        }
        if(trail.prints.length>240)trail.prints.splice(0,trail.prints.length-240);
    }
    function ground(ctx,map,view,offset,cover,time,walkers=[],falling=0){
        if(cover<=0)return;
        const g=grid(map);ctx.save();ctx.imageSmoothingEnabled=true;
        const ox=Math.round(offset.x),oy=Math.round(offset.y),alphas=[cover*3,cover*3-1,cover*3-2].map(a=>Math.max(0,Math.min(1,a)));
        for(let cy=Math.max(0,Math.floor(oy/CHUNK));cy*CHUNK<Math.min(map.height*T,oy+view.height);cy++)
            for(let cx=Math.max(0,Math.floor(ox/CHUNK));cx*CHUNK<Math.min(map.width*T,ox+view.width);cx++){
                const stages=chunk(map,g,cx,cy);
                stages.forEach((c,s)=>{if(alphas[s]){ctx.globalAlpha=alphas[s];ctx.drawImage(c,cx*CHUNK-ox,cy*CHUNK-oy);}});
            }
        tread(map,walkers,time);
        const life=falling?26-12*falling:60;
        if(cover>.45)for(const p of trail.prints){
            const age=(time-p.at)/life;if(age<0||age>=1)continue;
            const x=p.x-offset.x,y=p.y-offset.y;if(x<-9||y<-9||x>view.width+9||y>view.height+9)continue;
            const a=(1-age*age)*Math.min(1,(cover-.45)*4);
            ctx.globalAlpha=a*.7;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(x+.7,y+1.1,p.r*1.15,p.r*.68,p.a,0,6.2832);ctx.fill();
            ctx.globalAlpha=a*.72;ctx.fillStyle='#6f8fbd';ctx.beginPath();ctx.ellipse(x,y,p.r,p.r*.56,p.a,0,6.2832);ctx.fill();
        }
        ctx.restore();
    }

    // ---- Caps ---------------------------------------------------------------
    // Snow settles on every upper edge of a picture and on its sunlit clumps, read from the artwork itself.
    const caps=new WeakMap();let budget=3,stamp=0;
    function cap(picture,sx,sy,sw,sh,dw,dh){
        let list=caps.get(picture);if(!list)caps.set(picture,list=new Map());
        const w=Math.max(8,Math.round(dw*2)),h=Math.max(8,Math.round(dh*2)),key=[sx,sy,w,h].map(Math.round).join();
        if(list.has(key))return list.get(key);
        const now=performance.now();if(now-stamp>12){stamp=now;budget=3;}
        if(budget--<=0)return null;
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(picture,sx,sy,sw,sh,0,0,w,h);
        const image=x.getImageData(0,0,w,h),d=image.data,noise=heights(),lum=new Float32Array(w*h),alpha=new Float32Array(w*h),out=new Float32Array(w*h);
        for(let i=0;i<w*h;i++){alpha[i]=d[i*4+3]/255;lum[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;}
        const solid=(i)=>i>=0&&alpha[i]>.5;
        for(let px=0;px<w;px++){
            let depth=0;
            for(let py=0;py<h;py++){
                const i=py*w+px;if(!solid(i)){depth=0;continue;}
                const n=noise[(py*3&N-1)*N+(px*3&N-1)],low=1-py/h;
                if(!solid(i-w)&&!solid(i-3*w))depth=(5+n*13)*(.45+.75*low);
                if(depth>0){out[i]=Math.min(1,depth);depth--;}
                // A clump brighter than what lies beneath it is a surface facing the sky.
                const under=py+7<h?i+7*w:-1;
                if(under>=0&&solid(under)&&low>.12){const lift=lum[i]-lum[under]-.05;if(lift>0)out[i]=Math.max(out[i],Math.min(.92,lift*8)*(.35+n*.8)*Math.min(1,low*2));}
            }
        }
        for(let i=0;i<w*h;i++){
            const a=(out[i]*2+(out[i-1]||0)+(out[i+1]||0)+(out[i-w]||0)+(out[i+w]||0))/6,shade=(out[i+w]||0)<.2?.55:1;
            d[i*4]=mix(170,249,shade);d[i*4+1]=mix(194,252,shade);d[i*4+2]=mix(228,255,shade);d[i*4+3]=Math.min(1,a*1.15)*alpha[i]*250;
        }
        x.putImageData(image,0,0);list.set(key,c);return c;
    }
    function dress(ctx,cover,picture,sx,sy,sw,sh,x,y,w,h,bend=0){
        const c=cap(picture,sx,sy,sw,sh,w,h);if(!c)return;
        ctx.save();ctx.globalAlpha*=Math.min(1,cover*1.25);
        if(bend)root.PixelMapMotion.drawBent(ctx,c,0,0,c.width,c.height,x,y,w,h,bend);else ctx.drawImage(c,x,y,w,h);
        ctx.restore();
    }
    // ---- Litter ---------------------------------------------------------------
    // Petals, leaves and ash come to rest at fixed spots, a few at a time.
    const PER=5,spot=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v);};
    function litter(ctx,map,view,offset,kind,amount){
        const art=root.PixelWeatherFx?.piece;if(!art)return;
        ctx.save();ctx.imageSmoothingEnabled=true;
        const x0=Math.max(0,Math.floor(offset.x/T)),y0=Math.max(0,Math.floor(offset.y/T)),x1=Math.min(map.width-1,Math.floor((offset.x+view.width)/T)),y1=Math.min(map.height-1,Math.floor((offset.y+view.height)/T));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
            const tile=map.tiles[y][x];if(tile==='water'||tile==='void')continue;
            // Wind sweeps them together: some corners fill up, others stay nearly bare.
            const heap=heights()[((y*23)&N-1)*N+((x*23)&N-1)];
            for(let i=0;i<PER;i++){
                const n=(y*map.width+x)*PER+i,late=spot(n)*.9+(.62-heap)*1.5,shown=Math.min(1,(amount-late)*7);if(shown<=0)continue;
                const picture=art(kind,n),size=(kind==='embers'?7:10)*(.75+spot(n+.3)*.5);
                ctx.globalAlpha=shown*(kind==='embers'?.62:.88);ctx.save();
                ctx.translate(x*T+spot(n+.1)*T-offset.x,y*T+spot(n+.2)*T-offset.y);ctx.rotate(spot(n+.4)*6.28);ctx.scale(1,.72);ctx.drawImage(picture,-size/2,-size/2,size,size);ctx.restore();
            }
        }
        ctx.restore();
    }
    root.PixelSnow=Object.freeze({ground,dress,litter,prints:()=>trail.prints.length});
})(window);
