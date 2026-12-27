(function (root) {
    'use strict';
    // Finishes every room after its architecture and working furniture are set: small standing pieces,
    // painted floor areas and wall hangings chosen by the room's purpose and its settlement.
    // Pure and deterministic, so collision, NPC placement and drawing always agree.
    const T=32;
    // kind: footprint width, height, and where it likes to stand.
    const PIECES={plant:[1,1,'edge'],flowers:[2,1,'edge'],censer:[1,1,'any'],jars:[2,1,'edge'],screen:[3,1,'any'],
        reeds:[1,1,'edge'],mushroom:[2,1,'edge'],net:[2,1,'edge'],fodder:[2,1,'edge'],lamp:[1,1,'any'],notice:[2,1,'any'],
        tea:[2,2,'any'],shelf:[2,1,'edge'],arms:[2,1,'edge'],writing:[2,1,'any'],dryer:[2,1,'edge'],stove:[2,2,'any'],goods:[3,2,'any'],vat:[3,1,'any']};
    const ROOMS={
        inn:{stand:['tea','plant','screen','jars','tea','flowers','lamp','shelf'],floor:['cushions','mat'],wall:['painting','plaques','banner','jarshelf']},
        forge:{stand:['arms','jars','vat','lamp','arms','jars','plant'],floor:['ingots','slab'],wall:['tools','blades','banner','tools']},
        herbs:{stand:['dryer','plant','mushroom','stove','jars','flowers','shelf','jars'],floor:['drymat','drymat'],wall:['bundles','jarshelf','bundles','painting']},
        cultivation:{stand:['censer','plant','screen','lamp','flowers','writing','censer'],floor:['cushions','taiji'],wall:['banner','painting','banner','plaques']},
        commissions:{stand:['notice','plant','tea','jars','lamp','shelf','flowers'],floor:['runner','mat'],wall:['plaques','map','banner','plaques']},
        collection:{stand:['screen','shelf','plant','arms','lamp','censer','flowers'],floor:['mat','mat'],wall:['painting','blades','jarshelf','painting']},
        sanctuary:{stand:['fodder','reeds','vat','flowers','jars','mushroom','fodder','plant'],floor:['straw','paws','straw'],wall:['bundles','plaques','bundles','banner']},
        archive:{stand:['writing','shelf','plant','censer','screen','lamp','shelf'],floor:['scrolls','mat'],wall:['map','painting','plaques','jarshelf']},
        travel:{stand:['goods','jars','lamp','plant','jars','tea','notice'],floor:['compass','mat'],wall:['map','banner','plaques','map']},
        home:{stand:['tea','plant','jars','screen','flowers','shelf','lamp'],floor:['cushions','mat'],wall:['painting','jarshelf','bundles','banner']}
    };
    // One signature piece and a cloth colour per settlement, so two inns do not look alike.
    const PLACES=[['lantern_ferry','net','#4a4a78'],['returning_tide','net','#2f6f7c'],['ore_stream','jars','#5a6478'],['red_maple','flowers','#a8452c'],
        ['listening_cloud','censer','#6f8fa6'],['star_ford','lamp','#3f4d88'],['town','plant','#2f7a5c'],['village','dryer','#4c6640']];
    const placeOf=id=>PLACES.find(p=>id.includes(p[0]))||PLACES[7];
    const groupOf=map=>{const s=map.stations.find(q=>q.serviceGroup)?.serviceGroup;return s||({gallery:'collection',study:'archive',herbs:'herbs',forge:'forge',inn:'inn'})[map.entry.roomType]||'home';};
    const hash=text=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
    function dress(map,actors=[]){
        const {width,height,tiles,props}=map,recipe=ROOMS[groupOf(map)],place=placeOf(map.id),seed=hash(map.id);
        const inside=(x,y)=>['floor','rug'].includes(tiles[y]?.[x]),wall=(x,y)=>!tiles[y]?.[x]||['wall','void'].includes(tiles[y][x]);
        const cells=[];for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(inside(x,y))cells.push([x,y]);
        const people=[...actors,...map.stations,map.spawn],near=(x,y,p,r)=>Math.abs(x-p.x)<=r&&Math.abs(y-p.y)<=r;
        const door=map.portals[0]||map.spawn;
        const reserved=(x,y)=>people.some(p=>near(x,y,p,1))||Math.abs(x-door.x)<=1&&y>=door.y-5||map.portals.some(p=>near(x,y,p,2))||props.some(p=>p.decoration!==undefined&&near(x,y,p,1));
        const boxes=props.filter(p=>p.furniture).map(p=>({x:p.x-Math.floor(p.w/2),y:p.y-p.h+1,w:p.w,h:p.h}));
        for(const f of map.interiorDesign?.features||[])boxes.push({x:f.x,y:f.y,w:f.w,h:f.h});
        for(const p of props)if(p.decoration!==undefined)boxes.push({x:p.x,y:p.y,w:1,h:1});
        const gap=(x,y,w,h)=>{let best=99;for(const b of boxes)best=Math.min(best,Math.hypot(Math.max(0,b.x-x-w+1,x-b.x-b.w+1),Math.max(0,b.y-y-h+1,y-b.y-b.h+1)));return best;};
        const joined=()=>{
            const seen=new Set([map.spawn.y*width+map.spawn.x]),list=[...seen];
            for(const k of list)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=k%width+dx,y=Math.floor(k/width)+dy,n=y*width+x;if(inside(x,y)&&!seen.has(n)){seen.add(n);list.push(n);}}
            return cells.every(([x,y])=>!inside(x,y)||seen.has(y*width+x));
        };
        const target=Math.min(11,Math.round(cells.length/34)),stand=[...recipe.stand];stand.splice(2,0,place[1]);
        let placed=0;
        for(let n=0;n<stand.length*2&&placed<target;n++){
            const kind=stand[(n+(n<stand.length?0:seed%3))%stand.length],[w,h,where]=PIECES[kind];let best=null;
            const options=[];
            for(const[x,y]of cells){
                let fits=true;
                for(let yy=y;yy<y+h&&fits;yy++)for(let xx=x;xx<x+w;xx++)if(tiles[yy]?.[xx]!=='floor'||reserved(xx,yy)){fits=false;break;}
                if(!fits||!inside(x+(w>>1),y+h))continue;
                const room=gap(x,y,w,h);if(room<2.2)continue;
                const back=wall(x,y-1)&&wall(x+w-1,y-1),side=wall(x-1,y)||wall(x+w,y),low=wall(x,y+h+1);
                // The back wall belongs to windows and hangings, so only low pieces stand under it.
                if(back&&!['jars','fodder','vat','writing'].includes(kind))continue;
                const hug=where==='edge'?(side?7:0)+(side&&low?2:0):(side?-2:0);
                options.push([hug+Math.min(room,7)*1.5+((x*7+y*13+seed+n*5)%11)*.22,x,y]);
            }
            options.sort((a,b)=>b[0]-a[0]);
            for(const[,x,y]of options.slice(0,6)){
                for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)tiles[yy][xx]='solid';
                if(joined()){best=[x,y];break;}
                for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)tiles[yy][xx]='floor';
            }
            if(!best)continue;
            const[x,y]=best;boxes.push({x,y,w,h});placed++;
            props.push({x:x+Math.floor(w/2),y:y+h-1,furniture:kind,w,h,dressing:true});
        }
        // Floor areas are walkable paint: they take the largest clear patches that are left.
        const areas=[],sizes={cushions:[4,3],taiji:[4,4],compass:[5,4],runner:[3,5],mat:[5,3],drymat:[4,2],ingots:[3,2],slab:[5,3],straw:[4,3],paws:[5,3],scrolls:[3,2]};
        for(const kind of recipe.floor){
            const[w,h]=sizes[kind];let best=null,score=0;
            for(const[x,y]of cells){
                let clear=true;
                for(let yy=y;yy<y+h&&clear;yy++)for(let xx=x;xx<x+w;xx++)if(tiles[yy]?.[xx]!=='floor'){clear=false;break;}
                if(!clear||map.portals.some(p=>p.x>=x-1&&p.x<=x+w&&p.y>=y-1&&p.y<=y+h)||props.some(p=>p.decoration!==undefined&&p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h)
                    ||areas.some(a=>x<a.x+a.w+1&&a.x<x+w+1&&y<a.y+a.h+1&&a.y<y+h+1))continue;
                const s=1+Math.min(gap(x,y,w,h),4)-(wall(x,y-1)?1.5:0)+((x*5+y*3+seed)%7)*.1;if(s>score){score=s;best=[x,y];}
            }
            if(best)areas.push({kind,x:best[0],y:best[1],w,h});
        }
        map.dressing={areas,wall:recipe.wall,cloth:place[2],seed};
        return map;
    }
    const pen=ctx=>({r:(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},
        o:(c,x,y,a,b=a)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();},
        l:(c,w,...p)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}});
    const random=seed=>()=>((seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
    function paintFloor(ctx,map){
        const d=map.dressing;if(!d)return;const {r,o,l}=pen(ctx),next=random(d.seed|1);
        const cushion=(x,y,c)=>{o('#120a0644',x+1,y+4,13,7);o('#3a2418',x,y+1,13,8);o(c,x,y-1,12.4,7.4);o('#ffffff26',x-2,y-3,8,3.6);l('#e4c98a',1,[x-7,y-1],[x+7,y-1]);o('#e4c98a',x,y-1,2,1.4);};
        const cloth=(x,y,w,h,c,edge)=>{r('#120a0633',x+2,y+3,w,h);r(c,x,y,w,h);ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.strokeRect(x+4,y+4,w-8,h-8);ctx.lineWidth=1;ctx.strokeRect(x+8,y+8,w-16,h-16);for(let i=x+2;i<x+w;i+=5){r(edge,i,y-3,1.5,3);r(edge,i,y+h,1.5,3);}};
        for(const a of d.areas){
            const x=a.x*T,y=a.y*T,w=a.w*T,h=a.h*T,cx=x+w/2,cy=y+h/2;
            ctx.save();
            if(a.kind==='mat'||a.kind==='runner'){cloth(x+6,y+8,w-12,h-16,d.cloth,'#dcc48c');for(let i=0;i<(a.kind==='mat'?3:1);i++){const mx=a.kind==='mat'?cx+(i-1)*38:cx;l('#dcc48c',1.6,[mx,cy-11],[mx+11,cy],[mx,cy+11],[mx-11,cy],[mx,cy-11]);o('#dcc48c',mx,cy,3);}}
            else if(a.kind==='cushions'){cloth(x+18,y+16,w-36,h-32,'#6b5334','#c9ad74');o('#2a1a12',cx,cy+3,20,11);o('#7a4a2a',cx,cy,20,11);o('#95603a',cx,cy-1,17,8.6);o('#dfeee6',cx-6,cy-3,3.4,2.4);o('#dfeee6',cx+6,cy-1,3.4,2.4);o('#4f8a74',cx,cy-5,5,4);for(const[dx,dy]of[[-44,0],[44,0],[0,-30],[0,31]])cushion(cx+dx,cy+dy,d.cloth);}
            else if(a.kind==='taiji'){const R=52;ctx.globalAlpha=.8;o('#c9bd97',cx,cy,R);o('#3b4650',cx,cy,R-3);o('#c9bd97',cx,cy,R-16);o('#2b333b',cx,cy,R-18);ctx.fillStyle='#d8d2bc';ctx.beginPath();const q=R-18;ctx.arc(cx,cy,q,Math.PI/2,Math.PI*1.5);ctx.arc(cx,cy-q/2,q/2,-Math.PI/2,Math.PI/2);ctx.arc(cx,cy+q/2,q/2,-Math.PI/2,Math.PI/2,true);ctx.fill();o('#2b333b',cx,cy-q/2,4);o('#d8d2bc',cx,cy+q/2,4);
                for(let i=0;i<8;i++){ctx.save();ctx.translate(cx,cy);ctx.rotate(i*Math.PI/4);for(let k=0;k<3;k++){const yy=-R+5+k*3.4;if(i>>k&1)r('#d8c48a',-7,yy,14,1.8);else{r('#d8c48a',-7,yy,6,1.8);r('#d8c48a',1,yy,6,1.8);}}ctx.restore();}}
            else if(a.kind==='compass'){const R=54;ctx.globalAlpha=.82;o('#7a5a34',cx,cy,R);o('#e0cc98',cx,cy,R-3);o('#8a6a3e',cx,cy,R-12);o('#e9dab0',cx,cy,R-14);for(let i=0;i<8;i++){const t=i*Math.PI/4,q=i%2?22:37;ctx.fillStyle=i%2?'#a98a55':i?'#6d4c30':'#a63d2c';ctx.beginPath();ctx.moveTo(cx+Math.sin(t)*q,cy-Math.cos(t)*q);ctx.lineTo(cx+Math.sin(t+.5)*8,cy-Math.cos(t+.5)*8);ctx.lineTo(cx,cy);ctx.lineTo(cx+Math.sin(t-.5)*8,cy-Math.cos(t-.5)*8);ctx.fill();}o('#d8b45a',cx,cy,4);}
            else if(a.kind==='drymat'){r('#120a0633',x+8,y+10,w-12,h-14);r('#3f2c1a',x+5,y+5,w-10,h-12);r('#8a6638',x+7,y+7,w-14,h-16);for(let i=x+11;i<x+w-9;i+=5)r('#6b4c28',i,y+7,1,h-16);r('#c79a58',x+7,y+7,w-14,2);r('#c79a58',x+7,y+h-11,w-14,2);
                for(let row=0;row<2;row++)for(let i=0;i<7;i++){const px=x+19+i*(w-38)/6,py=y+19+row*18,c=[['#5f9a4a','#8cc46a'],['#b8543a','#e08a5a'],['#d6a83e','#f0d27a'],['#7a6ab0','#a99ad8']][(i>>1)+row&3];o('#20140a55',px,py+2,7,4.5);for(let k=0;k<5;k++){ctx.save();ctx.translate(px,py);ctx.rotate(k*1.26+i);o(c[0],3.6,0,4.2,2.3);o(c[1],3.8,-.5,2.6,1.1);ctx.restore();}}}
            else if(a.kind==='ingots'){o('#120a0633',cx,cy+12,40,12);for(const[k,c,s]of[[0,'#8f9aa8','#c6d0da'],[1,'#b27a45','#e2ae74']]){const bx=cx-36+k*40;for(const[dx,dy]of[[0,8],[17,8],[8.5,-1]]){r('#2a2420',bx+dx-1,cy+dy-1,18,11);r(c,bx+dx,cy+dy,16,9);r(s,bx+dx+1.5,cy+dy,13,3);r('#00000030',bx+dx,cy+dy+7,16,2);}}}
            else if(a.kind==='slab'){for(let j=0;j<a.h;j++)for(let i=0;i<a.w;i++){const s=(i*7+j*5+d.seed)%3;r('#2a2521',x+i*T,y+j*T,T,T);r(['#5d5750','#66605a','#544e49'][s],x+i*T+1,y+j*T+1,T-2,T-2);r('#ffffff12',x+i*T+1,y+j*T+1,T-2,2);}for(let i=0;i<16;i++)o(i%3?'#1a121055':'#d8823a55',x+8+next()*(w-16),y+8+next()*(h-16),2+next()*5,1.5+next()*3);}
            else if(a.kind==='straw'){ctx.globalAlpha=.5;o('#b8923e',cx,cy,w*.42,h*.36);ctx.globalAlpha=1;for(let i=0;i<90;i++){const t=next()*6.28,q=Math.sqrt(next()),px=cx+Math.cos(t)*w*.44*q,py=cy+Math.sin(t)*h*.4*q,b=next()*3.14;l(['#d9b65a','#a8823a','#edd28a'][i%3],1.3,[px,py],[px+Math.cos(b)*8,py+Math.sin(b)*5]);}o('#2a1a12',cx+22,cy+8,12,6.5);o('#8a5a38',cx+22,cy+6,12,6.5);o('#4d86a0',cx+22,cy+5,9,4.2);o('#a8dcea',cx+19,cy+4,3,1.2);}
            else if(a.kind==='paws')for(let i=0;i<7;i++){const px=x+14+i*(w-28)/6,py=cy+Math.sin(i*1.1)*22+(i%2?5:-5);ctx.globalAlpha=.42;o('#1c100a',px,py,4,3.2);for(const[k,q]of[[-4,-4],[0,-5.6],[4,-4]])o('#1c100a',px+k,py+q,1.6);}
            else if(a.kind==='scrolls'){o('#120a0633',cx,cy+12,36,10);for(const[dx,dy,c]of[[-26,6,'#e6d6aa'],[-26,-2,'#d9c48e'],[-20,-9,'#efe2bc']]){r('#4a2f1d',cx+dx-2,cy+dy,34,7);r(c,cx+dx+1,cy+dy,28,7);r('#ffffff40',cx+dx+1,cy+dy+1,28,1.6);r('#a8452c',cx+dx+13,cy+dy,3,7);}for(const[dy,c]of[[9,'#3f5f86'],[4,'#8a3f34'],[-1,'#4f7a56'],[-6,'#7a5a8a']]){r('#20140e',cx+15,cy+dy-1,24,7);r(c,cx+16,cy+dy,22,5);r('#efe6cc',cx+17,cy+dy+3,20,2);}}
            ctx.restore();
        }
    }
    // Hangings fill plain stretches of wall between posts, windows, lanterns and tall furniture.
    function paintWalls(ctx,map,windows,taken){
        const d=map.dressing;if(!d)return;const {r,o,l}=pen(ctx),tile=(x,y)=>map.tiles[y]?.[x],open=t=>['floor','rug','solid'].includes(t);
        let n=d.seed%d.wall.length;
        for(let y=0;y<map.height;y++){let last=-9;for(let x=0;x<map.width-1;x++){
            if(![x-1,x,x+1,x+2].every(k=>tile(k,y)==='wall'&&open(tile(k,y+1)))||x%6===1||(x+1)%6===1||x-last<4)continue;
            if(windows.some(([wx,wy])=>wy===y&&x+1>=wx-0&&x<=wx+1)||taken.some(([tx,ty])=>ty===y&&tx>=x-1&&tx<=x+2))continue;
            if(map.props.some(p=>p.furniture&&x+1>=p.x-Math.floor(p.w/2)-1&&x<p.x-Math.floor(p.w/2)+p.w+1&&p.y>y&&p.y-Math.max(p.h,2)<=y+(['jars','fodder','vat','bench'].includes(p.furniture)?-1:0)))continue;
            const kind=d.wall[n++%d.wall.length],cx=(x+1)*T,top=y*T+2;last=x;
            const shade=(a,b,w,h)=>r('#00000038',a+2,b+2,w,h);
            if(kind==='painting'){shade(cx-25,top,50,24);r('#5a3a22',cx-25,top,50,24);r('#d8b46a',cx-24,top+1,48,22);r('#e9e2cb',cx-22,top+3,44,18);o('#d8694a',cx+13,top+7,2.6);ctx.fillStyle='#8fa7a0';ctx.beginPath();ctx.moveTo(cx-22,top+19);ctx.lineTo(cx-12,top+8);ctx.lineTo(cx-4,top+15);ctx.lineTo(cx+5,top+6);ctx.lineTo(cx+17,top+18);ctx.lineTo(cx+22,top+15);ctx.lineTo(cx+22,top+21);ctx.lineTo(cx-22,top+21);ctx.fill();ctx.fillStyle='#4f6f68';ctx.beginPath();ctx.moveTo(cx-22,top+21);ctx.quadraticCurveTo(cx-10,top+13,cx+2,top+18);ctx.quadraticCurveTo(cx+12,top+21,cx+22,top+17);ctx.lineTo(cx+22,top+21);ctx.fill();}
            else if(kind==='map'){shade(cx-24,top+1,48,22);r('#4a2f1d',cx-26,top,52,3);r('#4a2f1d',cx-26,top+21,52,3);r('#dcc692',cx-23,top+3,46,18);l('#5f93a8',2,[cx-22,top+8],[cx-10,top+11],[cx-1,top+8],[cx+9,top+14],[cx+22,top+12]);l('#a63d2c',1.2,[cx-15,top+17],[cx-5,top+14],[cx+6,top+18],[cx+15,top+8]);o('#a63d2c',cx+15,top+8,2);o('#6d5a34',cx-15,top+17,1.8);for(const[a,b]of[[-6,5],[1,17],[18,17]]){ctx.fillStyle='#7d8a5a';ctx.beginPath();ctx.moveTo(cx+a-4,top+b+3);ctx.lineTo(cx+a,top+b-1.5);ctx.lineTo(cx+a+4,top+b+3);ctx.fill();}}
            else if(kind==='banner')for(const s of[-13,13]){const bx=cx+s;shade(bx-8,top,16,23);r('#5a3a22',bx-10,top-1,20,3);ctx.fillStyle=d.cloth;ctx.beginPath();ctx.moveTo(bx-8,top+2);ctx.lineTo(bx+8,top+2);ctx.lineTo(bx+8,top+25);ctx.lineTo(bx,top+20);ctx.lineTo(bx-8,top+25);ctx.fill();l('#e4c98a',1.2,[bx-6,top+4],[bx-6,top+20]);l('#e4c98a',1.2,[bx+6,top+4],[bx+6,top+20]);o('#e4c98a',bx,top+10,4);o(d.cloth,bx,top+10,2.4);}
            else if(kind==='plaques'){r('#5a3a22',cx-26,top+1,52,3);for(let i=0;i<5;i++){const px=cx-24+i*10;l('#3a2418',1,[px+4,top+3],[px+4,top+8]);shade(px,top+7,8,14);r('#6b4426',px,top+7,8,14);r(['#c99a5a','#d8b070','#bd8a4c'][i%3],px+1,top+8,6,12);r('#3a2418',px+2.5,top+10,3,1.4);r('#3a2418',px+3.2,top+12.5,1.6,5);}}
            else if(kind==='tools'){r('#3a2418',cx-27,top+3,54,3);r('#7a5430',cx-27,top+3,54,1);for(const[a,c]of[[-20,'h'],[-7,'t'],[7,'h'],[20,'s']]){const px=cx+a;l('#8a5a34',2.4,[px,top+6],[px,top+22]);if(c==='h'){r('#2c3038',px-6,top+6,12,6.5);r('#9aa6b4',px-5,top+7,10,2.4);}else if(c==='t'){l('#2c3038',2.2,[px-3,top+22],[px,top+12],[px+3,top+22]);l('#8a96a4',1.2,[px-4,top+6],[px,top+12],[px+4,top+6]);}else{o('#2c3038',px,top+9,5);o('#8a96a4',px,top+8.4,3.4);}}}
            else if(kind==='blades'){r('#5a3a22',cx-26,top+5,52,3);r('#5a3a22',cx-26,top+17,52,3);for(const s of[-1,1]){l('#232830',4.4,[cx-22*s,top+22],[cx+16*s,top+4]);l('#c8d4de',2.6,[cx-12*s,top+17.3],[cx+16*s,top+4]);l('#8a5a34',2.8,[cx-22*s,top+22],[cx-14*s,top+18.2]);l('#e0b858',2.2,[cx-14.5*s,top+14.5],[cx-10.5*s,top+20.5]);}o('#a63d2c',cx,top+12,3);}
            else if(kind==='bundles'){r('#6b4a2c',cx-27,top+1,54,3);for(let i=0;i<5;i++){const px=cx-22+i*11,c=[['#4f8a3e','#84bc5c'],['#a8452c','#e07a4a'],['#b0923a','#e6cc70'],['#6a8a52','#a8c888'],['#7a5a9a','#b49ad4']][(i+n)%5];l('#cbb27a',1,[px,top+3],[px,top+7]);for(let k=-2;k<=2;k++){l(c[0],2.6,[px,top+8],[px+k*2,top+20-Math.abs(k)]);}for(let k=-1;k<=1;k++)l(c[1],1.1,[px,top+9],[px+k*2.6,top+18]);r('#d8c08a',px-2,top+7,4,2);}}
            else if(kind==='jarshelf'){shade(cx-27,top+19,54,4);r('#4a2f1d',cx-27,top+19,54,4);r('#8a5a34',cx-27,top+19,54,1.4);for(let i=0;i<5;i++){const px=cx-21+i*10.5,c=['#e8efe9','#b5653a','#4f8f82','#d8a84a','#5a78a8'][(i+n)%5],q=i%2?5.4:4.6;o('#1c120c',px,top+13.5,q+.9,6.2);o(c,px,top+13.5,q,5.3);r(c,px-2.6,top+6.6,5.2,3);r(i%2?'#a63d2c':'#3a2418',px-3.2,top+5.4,6.4,2.2);o('#ffffff66',px-1.7,top+12,1.1,2);}}
        }}
    }
    const api={PIECES,ROOMS,dress,groupOf,paintFloor,paintWalls};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelRoomDecor=api;
})(typeof window!=='undefined'?window:globalThis);
