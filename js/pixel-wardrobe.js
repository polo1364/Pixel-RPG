(function(root){
    'use strict';
    const dir='assets/equipment/wardrobe/';
    const images=new Map();
    const reduced=root.matchMedia('(prefers-reduced-motion: reduce)');
    function load(path){
        if(!images.has(path)){
            const fallback=()=>{
                const img=new Image();
                img.src=path;
                return img.decode().then(()=>img);
            };
            // CPU composition should never force a lazy WebP decode on the frame thread.
            const texture=root.createImageBitmap?fetch(path).then(r=>{
                if(!r.ok)throw Error('Missing wardrobe texture');
                return r.blob();
            }).then(blob=>root.createImageBitmap(blob)).catch(fallback):fallback();
            images.set(path,texture.catch(()=>{images.delete(path);return null;}));
            if(images.size>18)images.delete(images.keys().next().value);
        }
        return images.get(path);
    }
    function canvas(w,h){
        const c=document.createElement('canvas');
        c.width=Math.ceil(w);c.height=Math.ceil(h);
        return c;
    }
    function level(item){return Math.max(0,Math.min(15,Math.floor(Number(item?.enhance)||0)));}
    function aura(n){
        return n===15?'#fff292':n>=12?'#ff9753':n>=9?'#d484ff':n>=6?'#56caff':n>=3?'#5bffcb':'#c9eaff';
    }
    // Fractions of visible actor height: primary, heavy, offhand.
    const proportions={
        guardian:[.61,.78,.34],iron:[.57,.74,.40],chain:[.59,.76,.31],
        berserker:[.61,.78,.27],shadow:[.39,.65,.23],spirit:[.69,.82,.26],
        dao:[.63,.79,.24],cloud:[.66,.80,.31],sword:[.68,.83,.30]
    };
    // Sample the silhouette before glow. Each scanline's endpoints bound any rotation.
    const outlines=new WeakMap();
    function outline(img){
        if(outlines.has(img))return outlines.get(img);
        const size=64,c=canvas(size,size).getContext('2d',{willReadFrequently:true});
        c.drawImage(img,0,0,size,size);
        const data=c.getImageData(0,0,size,size).data,points=[];
        for(let y=0;y<size;y++){
            let left=size,right=-1;
            for(let x=0;x<size;x++)if(data[(y*size+x)*4+3]>=32){
                left=Math.min(left,x);right=x;
            }
            if(right<0)continue;
            for(const x of [left,right+1])for(const v of [y,y+1])points.push([x/size,v/size]);
        }
        outlines.set(img,points);
        return points;
    }
    // Wait for an idle moment with a few milliseconds left, but only for a few frames.
    function quiet(){
        if(!root.requestIdleCallback)return null;
        return new Promise(resolve=>{
            let tries=8;
            const check=idle=>idle.didTimeout||idle.timeRemaining()>=6||!--tries
                ?resolve():root.requestIdleCallback(check,{timeout:250});
            root.requestIdleCallback(check,{timeout:250});
        });
    }
    // Bake the silhouette glow once per upgrade. No blur/filter work on the battle loop.
    async function gear(item,shield){
        if(!item)return null;
        const path=root.PixelUIArt.itemPath(item),n=level(item),name=item.baseName||item.name;
        if(!path)return null;
        const look=root.PixelRegalia?.look(item);
        const [img,crest]=await Promise.all([
            load(root.PixelUIArt.imageURL(path)),
            look?.crest?load(root.PixelUIArt.imageURL(look.crest)):null
        ]);
        if(!img)return null;
        await quiet();
        const w=img.width,h=img.height,pad=Math.ceil(Math.max(w,h)*.24);
        const art=canvas(w+pad*2,h+pad*2),ctx=art.getContext('2d',{willReadFrequently:true});
        if(n){
            ctx.shadowColor=aura(n);
            ctx.shadowBlur=Math.max(w,h)*(.026+n*.008);
            ctx.globalAlpha=.36+n*.04;
            ctx.drawImage(img,pad,pad);
            if(n>=6)ctx.drawImage(img,pad,pad);
            if(n>=12){
                ctx.shadowBlur*=1.52;
                ctx.drawImage(img,pad,pad);
            }
            ctx.globalAlpha=1;ctx.shadowBlur=0;
        }
        ctx.drawImage(img,pad,pad);
        // Keep the set silhouette and add the drop region's emblem.
        if(crest){
            const size=Math.min(w,h)*(shield?.36:.24);
            const x=shield?.5:look.reverse?.32:.68;
            ctx.drawImage(crest,pad+w*x-size/2,pad+h*(1-x)-size/2,size,size);
        }
        const bow=!look&&/弓|弩/.test(name);
        const index=path.startsWith(dir)?root.PixelEquipmentArt.icons['weapon:'+name]:null;
        // Normalized grip and tip coordinates in the source artwork.
        const reverse=look?look.reverse:path.includes('/two-hand/')?!/greatsword|rift-cleaver/.test(path):
            !item.setName&&Number.isInteger(index)&&(index>=80&&index<90||index===6||index===7);
        const grip=shield||bow?[.5,.5]:reverse?[.17,.83]:[.77,.23];
        return {art,w,h,pad,n,shield,bow,grip,reverse,points:outline(img),styled:!!look};
    }
    let active;
    function current(name,preview){
        const p=root.PixelWorldBridge?.state()?.player;
        if(!p||p.class!==name||!p.equipment)return null;
        let main=preview?.type==='weapon'?preview:p.equipment.weapon;
        if(preview?.type==='shield'&&root.EquipmentHandSystem.isTwoHanded(main))main=null;
        const two=root.EquipmentHandSystem.isTwoHanded(main);
        const off=two?null:preview?.type==='shield'?preview:p.equipment.offhand;
        if(!main&&!off){
            if(active){active=null;resetHud(name);}
            return null;
        }
        const id=root.PixelCharacterArt.get(name)?.id;
        if(!id)return null;
        const mainRegion=main?.regionId||main?.region,offRegion=off?.regionId||off?.region;
        const mainSet=main?.setName||main?.catalogKey,offSet=off?.setName||off?.catalogKey;
        const detailed=root.PixelSettings?.renderRatio?.(1,1)!==1;
        if(active?.detailed===detailed&&active.id===id&&active.main===main&&active.off===off&&active.two===two
            &&active.mainSet===mainSet&&active.offSet===offSet
            &&active.mainRegion===mainRegion&&active.offRegion===offRegion
            &&active.a===level(main)&&active.b===level(off))return active;
        const state={id,detailed,main,off,two,mainSet,offSet,mainRegion,offRegion,a:level(main),b:level(off),sheets:{},frames:new Map()};
        if(!preview)active=state;
        state.ready=Promise.all([gear(main,false),gear(off,true)]).then(([weapon,shield])=>{
            state.weapon=weapon;state.shield=shield;state.loaded=true;
        });
        const hud=document.getElementById('pw-portrait');
        if(hud&&!preview)applyPortrait(hud,state);
        return state;
    }
    function resetHud(name){
        const img=document.getElementById('pw-portrait');
        if(img){
            delete img.dataset.wardrobe;
            img.src=root.PixelCharacterArt.get(name).creationPortrait;
        }
    }
    function sheet(state,kind){
        if(!state.sheets[kind]){
            const key=state.id+'-'+kind,frames=root.PixelEquipmentArt.bodies[key];
            if(!frames)return null;
            const entry={frames};
            const standard=()=>load(dir+key+'.webp');
            const high=kind==='battle'&&state.detailed;
            const path='assets/battles/atb/2x/'+key+'.webp';
            const texture=high?load(path).then(img=>img||standard()):standard();
            entry.ready=Promise.all([state.ready,texture]).then(([,img])=>{
                if(img&&high&&(img.naturalWidth||img.width)===(state.id==='sword'?1536:2048))
                    entry.frames=frames.map(rect=>rect.map(v=>v*2));
                entry.img=img;
                if(!img||kind!=='battle'||reduced.matches)return;
                // Compose one attack pose per frame during the opening gauge fill.
                // Recovery still uses the static stance, now separate from the idle layers.
                const poses=state.id==='sword'?[3,5,4,6,7,0]:[2,3,0];
                // Avoid composing the first attack pose on the same frame as the idle layers.
                const schedule=cb=>root.requestIdleCallback?root.requestIdleCallback(cb,{timeout:180}):root.requestAnimationFrame(cb);
                schedule(function warm(){
                    if(active!==state)return;
                    const i=poses.shift();
                    frame(state,kind,i,img,entry.frames[i]);
                    if(poses.length)root.requestAnimationFrame(()=>schedule(warm));
                });
            });
            const settle=()=>{entry.done=true;};entry.ready.then(settle,settle);
            state.sheets[kind]=entry;
        }
        return state.sheets[kind];
    }

    // All anchors are relative to the tight figure rectangle. Positive Y points down.
    const dolls={
        guardian:[.17,.57,.84,.57],iron:[.1,.53,.91,.53],berserker:[.28,.54,.74,.54],
        chain:[.07,.55,.8,.55],shadow:[.2,.55,.83,.55],spirit:[.28,.55,.76,.55],
        dao:[.21,.56,.83,.56],cloud:[.23,.54,.75,.54],sword:[.36,.54,.92,.54]
    };
    // Pairs of (main x,y, shield x,y) in hundredths of each trimmed motion frame.
    const hands={
        guardian:[[91,63,31,65],[92,55,36,56],[90,60,26,59],[93,37,32,59],[85,30,61,39],[91,29,33,54],[49,54,83,53],[46,54,90,46]],
        iron:[[92,59,19,61],[90,50,25,52],[83,50,29,55],[93,25,23,48],[82,24,55,30],[92,21,27,52],[28,56,78,51],[33,58,80,44]],
        berserker:[[94,63,35,64],[94,63,38,64],[90,60,50,55],[95,41,40,51],[88,38,70,42],[95,28,41,50],[39,62,79,52],[36,55,87,43]],
        chain:[[94,61,29,62],[94,61,30,62],[87,57,43,55],[94,36,33,53],[83,42,40,51],[94,27,24,57],[29,61,80,52],[46,54,82,43]],
        shadow:[[88,61,31,61],[88,61,32,61],[84,63,24,56],[95,39,37,55],[78,38,52,46],[95,31,31,60],[40,59,82,52],[56,51,83,42]],
        spirit:[[90,58,49,58],[90,58,49,58],[88,52,68,55],[95,35,38,56],[83,41,54,40],[95,29,44,53],[43,60,84,52],[54,44,83,40]],
        dao:[[93,61,50,61],[93,61,53,61],[88,55,63,62],[95,36,50,55],[82,39,64,46],[95,27,39,51],[58,57,82,53],[40,48,85,39]],
        cloud:[[93,59,52,59],[93,59,52,59],[93,54,62,58],[94,34,49,53],[89,37,54,46],[95,29,45,52],[53,56,86,52],[43,48,86,34]],
        sword:[[94,61,64,53],[94,61,64,53],[94,60,65,54],[92,51,38,56],[94,47,37,9],[95,42,33,55],[94,73,52,62],[86,41,60,52],[94,29,84,53],
            [86,55,61,57],[94,56,61,57],[63,61,83,55],[87,57,55,54],[91,11,48,46],[94,31,46,58],
            // Dash: the forward hand braces against the floor. Carry the blade in the rear hand.
            [32,59,87,78],[35,44,86,42],[33,60,87,78]]
    };
    // Keep the weapon outside the face in guard, and lower it on the free side
    // while drinking or recoiling.
    const combatAngles=[-51,-54,-23,-5,-29,-29,157,161];
    const swordAngles=[-52,-56,-50,-26,-52,-4,13,-35,10,20,20,20,-41,-27,-14,-158,-173,-158];
    function rig(id,kind,i){
        if(kind==='doll')return [...dolls[id],-111];
        if(kind==='battle')return [...hands[id][i].map(v=>v/100),(id==='sword'?swordAngles:combatAngles)[i]];
        const row=kind==='ride'?i%4:Math.floor(i/5);
        const swing=kind==='walk'?[0,.09,0,-.09,0][i%5]:0;
        return [[.12,.64,.88,.64,-118],[.14+swing,.63,.72-swing,.65,-145],
            [.73+swing,.65,.89-swing,.64,-29],[.88,.64,.12,.64,-62]][row];
    }
    function stamp(c,g,x,y,length,angle,lights,minY,maxY){
        if(!g)return;
        const {art,w,h,pad,n,shield,grip,reverse,bow}=g;
        const span=shield||bow?Math.max(w,h):Math.hypot(w,h);
        let ratio=length/span;
        const axis=shield?0:bow?-90:angle;
        const rotation=shield?0:(axis-(reverse?-45:135))*Math.PI/180;
        // Fit around the fist, never shift the handle or stretch a single axis.
        const sin=Math.sin(rotation),cos=Math.cos(rotation);
        for(const [u,v] of g.points){
            const a=(u-grip[0])*w,b=(v-grip[1])*h;
            const dx=a*cos-b*sin,dy=a*sin+b*cos;
            if(dx<0)ratio=Math.min(ratio,(x-1)/-dx);
            if(dx>0)ratio=Math.min(ratio,(c.canvas.width-x-1)/dx);
            if(dy<0)ratio=Math.min(ratio,(y-minY)/-dy);
            if(dy>0)ratio=Math.min(ratio,(maxY-y)/dy);
        }
        length=ratio*span;
        c.save();c.translate(x,y);c.rotate(rotation);c.scale(ratio,ratio);
        c.drawImage(art,-grip[0]*w-pad,-grip[1]*h-pad);
        c.restore();
        if(n>=3)lights.push({x,y,n,shield,length,axis:axis*Math.PI/180});
    }
    function animate(c,lights,t){
        if(!lights.length||reduced.matches)return;
        c.save();
        c.globalCompositeOperation='lighter';
        for(const {x,y,n,shield,length,axis} of lights){
            const phase=t*(.00042+n*.000036);
            // At high levels, drifting sparks separate from the rim or blade.
            if(n>=9){
                c.fillStyle=aura(n);
                for(let k=0;k<n-6;k++){
                    const f=(phase*.78+k*.618)%1;
                    const a=shield?k*2.4:axis;
                    const r=length*(shield?.45:.2+(k*.37)%1*.5);
                    const s=length*(.01+.012*f);
                    c.globalAlpha=1-f;
                    c.fillRect(x+r*Math.cos(a)+length*.13*Math.sin(k*7)*f,
                        y+r*Math.sin(a)-length*.25*f,s,s);
                }
            }
            for(let j=0;j<1+Math.floor(n/6)+(n===15?2:0);j++){
                const f=(phase+j*.382)%1;
                const angle=shield?f*Math.PI*2:axis;
                const r=length*(shield?.39:.11+f*.58);
                const dx=x+r*Math.cos(angle),dy=y+r*Math.sin(angle);
                const s=length*(.016+n*.0017)*Math.sin(Math.PI*f);
                c.fillStyle=aura(n);c.globalAlpha=.34+.035*n;
                c.fillRect(dx-s,dy-s,s*2,s*2);
                if(n>=6){
                    c.fillStyle='#fff';
                    c.fillRect(dx-s*2,dy-s*.35,4*s,.7*s);
                    c.fillRect(dx-s*.35,dy-s*2,.7*s,4*s);
                }
            }
        }
        c.restore();
    }

    function frame(state,kind,i,img,rect,idle=false){
        const key=idle?'idle':kind==='ride'?kind+i+'-'+rect[3]:kind+i;
        if(state.frames.has(key))return state.frames.get(key);
        const [sx,sy,w,h]=rect;
        const doll=kind==='doll',battle=kind==='battle',map=!doll&&!battle;
        const margin=Math.ceil(h*(doll?.34:idle?.85:1.05)),top=doll?Math.ceil(h*.19):idle?Math.ceil(h*.4):margin;
        const art=canvas(w+2*margin,h+top+(doll||idle?h*.04:margin)),c=art.getContext('2d',{willReadFrequently:doll||battle}),lights=[];
        const [mx,my,ox,oy,angle]=rig(state.id,kind,i);
        const row=kind==='ride'?i%4:Math.floor(i/5);
        const back=map&&row===3;
        const guard=battle&&i===(state.id==='sword'?7:4);
        const drinking=battle&&(state.id==='sword'?i>=9&&i<=11:i===6);
        const mainBehind=map&&row===1||doll&&state.id==='chain'&&state.two
            ||guard||battle&&i<=2&&state.two;
        const weapon=state.weapon;
        const [primary,heavy,secondary]=proportions[state.id];
        const reach=weapon?.styled?(state.two?heavy:primary):state.two?.78:.59;
        const length=h*reach*(map?.88:1);
        const minY=map?top+1:1,maxY=top+h-(map?1:0);
        const gripX=margin+w*mx,gripY=top+h*my;
        const main=(target=c,sparks=lights)=>stamp(target,weapon,gripX,gripY,length,angle,sparks,minY,maxY);
        // The raised offhand carries the bottle. Stow its gear behind the elbow.
        const shieldY=guard?Math.max(.44,oy):drinking?.43:oy;
        const offSize=state.shield?.styled?secondary:.33;
        const off=(target=c,sparks=lights)=>stamp(target,state.shield,margin+w*ox,top+h*shieldY,h*offSize*(guard?1.1:map?.9:1),0,sparks,minY,maxY);
        const result={art,lights,x:margin+w/2,y:top+h,h,top};
        if(idle){
            c.drawImage(img,sx,sy,w,h,margin,top,w,h);
            const layer=(paint,x,y)=>{
                const image=canvas(art.width,art.height),sparks=[];
                // These clipped layers are immutable once composed.
                paint(image.getContext('2d',{willReadFrequently:true}),sparks);
                return {image,sparks,x,y};
            };
            result.behind=mainBehind;
            if(weapon)result.main=layer(main,gripX,gripY);
            if(state.shield)result.off=layer(off,margin+w*ox,top+h*shieldY);
            if(weapon&&!mainBehind){
                const hand=result.main.image.getContext('2d');
                hand.beginPath();hand.arc(gripX,gripY,h*.039,0,Math.PI*2);hand.clip();
                hand.drawImage(art,0,0);
            }
            splitIdle(result,state.id,true);
            state.frames.set(key,result);
            return result;
        }
        const behind=back||map&&row===2||drinking;
        if(behind)off();
        if(mainBehind)main();
        c.drawImage(img,sx,sy,w,h,margin,top,w,h);
        if(!behind&&!guard)off();
        if(!mainBehind&&weapon){
            main();
            // Let the knuckles cover the middle of the handle.
            c.save();c.beginPath();
            c.arc(margin+w*mx,top+h*my,h*(doll?.026:.039),0,Math.PI*2);
            c.clip();c.drawImage(img,sx,sy,w,h,margin,top,w,h);c.restore();
        }
        if(guard)off();
        state.frames.set(key,result);
        return result;
    }
    function draw(ctx,f,x,y,height,map){
        const ratio=height/f.h;
        ctx.save();
        if(map){
            ctx.imageSmoothingEnabled=true;
            ctx.beginPath();ctx.rect(x-72,y-height,144,height);ctx.clip();
        }
        ctx.translate(x,y);ctx.scale(ratio,ratio);ctx.translate(-f.x,-f.y);
        ctx.drawImage(f.art,0,0);
        animate(ctx,f.lights,performance.now());
        ctx.restore();
        return true;
    }
    function pose(ctx,state,kind,i,x,y,h){
        if(!state)return false;
        const s=sheet(state,kind);
        // 進地圖時等穿戴外觀合成好，不先露出沒穿裝備的樣子。
        if(kind==='walk'&&s&&!s.done)root.PixelImageGate?.hold(s);
        if(!s?.img||!s.frames[i])return false;
        return draw(ctx,frame(state,kind,i,s.img,s.frames[i]),x,y,h,kind==='walk');
    }
    function walk(ctx,name,x,y,facing,time,moving){
        const state=current(name);
        if(!state)return false;
        const cell=root.PixelCharacterArt.frame(facing,time,moving,name);
        return pose(ctx,state,'walk',cell.row*5+cell.column,Math.round(x),Math.round(y),48);
    }
    function ride(ctx,name,img,r,x,y,row,flying,density=1){
        const state=current(name);
        if(!state?.loaded){if(state)root.PixelImageGate?.hold(state);return false;}
        const f=frame(state,'ride',row+(flying?4:0),img,[r.x*density,r.y*density,r.width*density,r.height*density]);
        return draw(ctx,f,Math.round(x+(r.width/2-r.pivotX)),Math.round(y),48,true);
    }
    // Breath period (ms), rise in % of height, wrist, hair and hem arcs in degrees.
    // The two sets of cut lines follow the front-facing and original rear-facing art.
    const rests={
        guardian:[3100,1.5,3,5,2, [-12,40,-12,76],[-18,32,-16,70]],
        iron:    [3850,1.2,2,0,1, [0,0,-15,70],[0,0,-14,76]],
        chain:   [2280,1.8,5,4,4, [-10,32,-15,70],[-12,32,-15,64]],
        berserker:[1890,2.1,4,3,3,[-15,58,-13,70],[-18,57,-13,66]],
        shadow:  [2140,1.3,6,6,5, [-13,51,-13,70],[-10,37,-15,65]],
        spirit:  [3460,2.2,3,3,4, [-18,67,-16,71],[-19,69,-14,72]],
        dao:     [3620,1.7,2,5,3, [-16,39,-17,61],[-15,37,-20,60]],
        cloud:   [2840,2,4,5,6,   [-14,62,-17,67],[-17,64,-18,67]],
        sword:   [2660,1.6,4,3,4, [-12,71,-10,75],[-12,71,-10,75]]
    };
    function splitIdle(f,id,dressed){
        const [hair,end,hem,start]=rests[id][dressed?5:6];
        const {art,h,x,top}=f,c=art.getContext('2d');
        // Leave a small overlap at each hinge to keep the outline closed.
        function tail(edge,from,to){
            const right=Math.round(x+h*edge/100),y=Math.round(top+h*from/100);
            const left=Math.max(0,Math.floor(x-h*.5)),w=right-left,height=Math.round(top+h*to/100)-y;
            const image=canvas(w,height);
            image.getContext('2d',{willReadFrequently:true}).drawImage(art,left,y,w,height,0,0,w,height);
            c.clearRect(left,y,w-Math.ceil(h*.018),height);
            return {image,right,y};
        }
        if(end)f.hair=tail(hair,0,end);
        const flail=!dressed&&id==='chain';
        f.hem=tail(hem,start,flail?99:88);
        // Isolate only the boots. The original sheets also have low hanging blades
        // and a chain weight at ankle height, which must follow the upper body.
        const lowBlade=!dressed&&(id==='guardian'||id==='iron'||id==='sword');
        const left=Math.round(x-h*(flail?.15:.29)),right=Math.round(x+h*(lowBlade?.22:.32));
        const ankle=Math.round(top+h*.91);
        f.boots={left,ankle,image:canvas(right-left,art.height-ankle)};
        f.boots.image.getContext('2d',{willReadFrequently:true}).drawImage(art,-left,-ankle);
        const cut=ankle+Math.ceil(h*rests[id][1]/100);
        c.clearRect(left,cut,right-left,art.height-cut);
    }
    let originalIdle;
    function baseIdle(id,paint){
        const detailed=root.PixelSettings?.renderRatio?.(1,1)!==1;
        if(originalIdle?.id===id&&originalIdle.detailed===detailed)return originalIdle;
        const h=(id==='sword'?310:182)*(detailed?2:1),x=h,top=Math.ceil(h*.2),y=top+h;
        const art=canvas(h*2,y+top);
        if(!paint(art.getContext('2d'),id,x,y,h))return null;
        originalIdle={id,detailed,art,x,y,top,h};
        splitIdle(originalIdle,id,false);
        return originalIdle;
    }
    function drawIdle(c,f,id,x,y,height,time){
        const [period,rise,wrist,hair,hem]=rests[id],rad=Math.PI/180;
        const phase=time*2*Math.PI/period,breath=(1-Math.cos(phase))/2;
        const lift=Math.round(f.h*rise*.01*breath);
        const {boots}=f;
        function swing(part,angle){
            if(!part)return;
            c.save();c.translate(part.right,part.y+part.image.height*.4);c.rotate(angle*rad);
            c.drawImage(part.image,-part.image.width,-part.image.height*.4);c.restore();
        }
        function held(layer,angle){
            if(!layer)return;
            c.save();c.translate(layer.x,layer.y);c.rotate(angle*rad);c.translate(-layer.x,-layer.y);
            c.drawImage(layer.image,0,0);animate(c,layer.sparks,time);c.restore();
        }
        const tilt=wrist*Math.sin(phase-.45);
        c.save();c.translate(x,y);c.scale(height/f.h,height/f.h);c.translate(-f.x,-f.y);
        c.translate(0,-lift);
        if(f.behind)held(f.main,tilt);
        swing(f.hair,hair*(.72*Math.sin(phase*2-.8)+.28*Math.sin(phase*3)));
        swing(f.hem,hem*Math.sin(phase*2-1.6));
        c.drawImage(f.art,0,0);
        c.drawImage(boots.image,boots.left,boots.ankle+lift);
        held(f.off,-tilt*.45);
        if(!f.behind)held(f.main,tilt);
        c.restore();
        return true;
    }
    function battle(ctx,name,i,x,y,h,time,paint){
        const state=current(name);
        if(Number.isFinite(time)&&!(root.PixelSettings?.reducedMotion?.()??reduced.matches)){
            const id=state?.id||root.PixelCharacterArt.get(name)?.id;
            if(rests[id]){
                const s=state&&sheet(state,'battle');
                const f=s?.img?frame(state,'battle',0,s.img,s.frames[0],true):!state&&paint&&baseIdle(id,paint);
                if(f)return drawIdle(ctx,f,id,x,y,h,time);
            }
        }
        return pose(ctx,state,'battle',i,x,y,h);
    }
    const portraits=root.FinalizationRegistry&&new FinalizationRegistry(url=>URL.revokeObjectURL(url));
    function doll(state){
        if(!state)return null;
        const s=sheet(state,'doll');
        if(!s)return null;
        if(!state.portrait)state.portrait=s.ready.then(async()=>{
            if(!s.img)return;
            const f=frame(state,'doll',0,s.img,s.frames[0]);
            const img=new Image();
            animate(f.art.getContext('2d'),f.lights,740);
            // Encode asynchronously without stalling the first battle frames. Reading the
            // pixels back still takes a few milliseconds, so wait for a quiet moment.
            await quiet();
            const blob=await new Promise(resolve=>f.art.toBlob(resolve,'image/png'));
            if(!blob)return;
            // A data URL of this size blocks the frame thread for two frames while it
            // is parsed. Release the object URL together with the portrait instead.
            img.src=URL.createObjectURL(blob);
            portraits?.register(img,img.src);
            await img.decode();
            state.image=img;
        });
        return state.portrait;
    }
    function portrait(img,name){return applyPortrait(img,current(name));}
    async function applyPortrait(img,state){
        await doll(state);
        if(state?.image&&state===active){
            img.src=state.image.src;
            img.dataset.wardrobe=state.id;
            const slots=img.closest('.pj-loadout')?.querySelector('.pj-slots');
            slots?.style.setProperty('--pvp-portrait','url("'+img.src+'")');
        }
    }
    function cutin(name){
        const state=current(name);
        doll(state);
        return state?.image;
    }
    // Build a separate doll without replacing the map, HUD or battle state.
    async function preview(img,name,item){
        const state=current(name,item);
        await doll(state);
        if(state?.image){img.src=state.image.src;img.dataset.wardrobe=state.id;}
    }
    function prepareBattle(name){
        const state=current(name);
        if(!state)return;
        const s=sheet(state,'battle');
        if(!s)return;
        const poses=state.id==='sword'?[12,13,14,7]:[4,5,7];
        s.ready.then(()=>root.requestAnimationFrame(function warm(){
            if(active!==state||!s.img)return;
            const i=poses.shift();
            if(s.frames[i])frame(state,'battle',i,s.img,s.frames[i]);
            if(poses.length)root.requestAnimationFrame(warm);
        }));
    }
    root.PixelWardrobe={prepareBattle,preview,walk,ride,battle,portrait,cutin};
})(window);

