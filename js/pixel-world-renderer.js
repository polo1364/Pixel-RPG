(function (root) {
    'use strict';
    const D = root.PixelWorldData;
    const propFrames = root.PixelPropFrames;
    const T = D.TILE;
    const atlas = new Image();
    atlas.src = propFrames.outdoor.file;
    const terrain = new Image();
    terrain.src = 'assets/pixel-world/terrain.png';
    const interiorTiles = new Image();
    interiorTiles.src = 'assets/pixel-world/interior-tiles.png';
    const interiorProps = new Image();
    interiorProps.src = propFrames.interior.file;
    const lifeProps = new Image();
    lifeProps.src = 'assets/pixel-world/life/props.png';
    const basin = new Image();
    basin.src = 'assets/pixel-world/basin.png';
    // Alpha silhouette with a four-pixel transparent margin in the generated source.
    const basinFrame = {x:7,y:150,width:1715,height:611};
    const npcImages = new Map();
    const buildingAtlases = new Map();
    let sceneryAtlas = atlas, roomScenery = interiorProps, sceneryVariants = null;
    let lifeScenery = lifeProps;
    let basinScenery = basin;
    const groundResolution = 2;
    // Source-pixel thresholds: house, gateway, tower, magic arch, and indoor doorway.
    const outdoorEntrances={6:{x:153,y:277},9:{x:157,y:287},10:{x:164,y:267},11:{x:153,y:263},12:{x:156,y:300},13:{x:158,y:224}};
    const indoorEntrance={x:155,y:267};

    function exitMat(ctx,cx,cy){
        const w=Math.round(T*1.5),h=Math.round(T*.62),x=Math.round(cx-w/2),y=Math.round(cy-h/2);
        ctx.fillStyle='#00000040';ctx.fillRect(x+2,y+3,w,h);
        ctx.fillStyle='#7a2f2a';ctx.fillRect(x,y,w,h);
        ctx.fillStyle='#d2ae62';ctx.fillRect(x,y,w,2);ctx.fillRect(x,y+h-2,w,2);ctx.fillRect(x,y,2,h);ctx.fillRect(x+w-2,y,2,h);
        ctx.fillStyle='#9c4a3c';ctx.fillRect(x+5,y+5,w-10,h-10);
        ctx.fillStyle='#d2ae62';for(let i=0;i<3;i++)ctx.fillRect(Math.round(cx-9+i*8),Math.round(cy-1),3,3);
    }
    function entranceRect(frame,anchor,entrance,width,height,offset={x:0,y:0}){
        return {x:(entrance.x+.5)*T-offset.x-anchor.x*width/frame.width,
            y:(entrance.y+.5)*T-offset.y-anchor.y*height/frame.height,width,height};
    }

    function loadBuildingAtlas(file){
        if(buildingAtlases.has(file))return buildingAtlases.get(file);
        const image=new Image(),record={image,frames:null};buildingAtlases.set(file,record);
        image.addEventListener('load',()=>{
            const key=file.split('/').pop().replace(/\.png$/,''),authored=root.PixelVillageDesigns?.buildingFrames?.[key]||root.PixelBuildingFrames?.[key];
            if(authored&&authored.width===image.naturalWidth&&authored.height===image.naturalHeight){
                record.frames=authored.frames;return;
            }
            const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
            const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
            const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,cw=canvas.width/3,ch=canvas.height/3;
            record.frames=Array.from({length:9},(_,index)=>{
                const sx=Math.round(index%3*cw),sy=Math.round(Math.floor(index/3)*ch),ex=Math.round(sx+cw),ey=Math.round(sy+ch);
                let left=ex,top=ey,right=sx,bottom=sy;
                for(let y=sy;y<ey;y++)for(let x=sx;x<ex;x++)if(data[(y*canvas.width+x)*4+3]>16){
                    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
                }
                return right>left&&bottom>top?{x:left,y:top,width:right-left,height:bottom-top}:null;
            });
        });
        image.src=file;return record;
    }
    for(const settlement of root.PixelVillageDesigns?.settlements||[])loadBuildingAtlas(settlement.buildings[0].buildingArt);

    function drawBuilding(ctx,item,offset){
        const record=loadBuildingAtlas(item.buildingArt),frame=record.frames?.[item.buildingFrame];
        // 新房子還在載入時先不畫，不拿通用的舊房子頂替。
        if(!frame){if(record.frames||!root.PixelImageGate?.loading(record.image))return false;root.PixelImageGate.need(record.image);return true;}
        // Align the authored doorstep, not the silhouette's bounding-box centre.
        const scale=Math.min(6*T/frame.width,6*T/frame.height),w=frame.width*scale,h=frame.height*scale;
        const box=frame.door&&item.entrance?entranceRect(frame,frame.door,item.entrance,w,h,offset):
            {x:item.x-offset.x-w/2,y:item.y-offset.y-h,width:w,height:h};
        ctx.imageSmoothingEnabled=true;
        ctx.drawImage(record.image,frame.x,frame.y,frame.width,frame.height,box.x,box.y,box.width,box.height);
        if(snowCover)root.PixelSnow.dress(ctx,snowCover,record.image,frame.x,frame.y,frame.width,frame.height,box.x,box.y,box.width,box.height);
        return true;
    }

    function groundCanvas(map) {
        const canvas = document.createElement('canvas');
        canvas.width = map.width * T * groundResolution;
        canvas.height = map.height * T * groundResolution;
        const ctx = canvas.getContext('2d');
        ctx.scale(groundResolution, groundResolution);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        return canvas;
    }

    // Large artwork shrunk many times in one step gets ragged edges. Ready-made half, quarter and eighth
    // copies keep every draw below a twofold reduction, which is both smooth and cheap.
    const reductions=new WeakMap();
    function drawReduced(ctx,picture,sx,sy,sw,sh,dx,dy,dw,dh){
        const scale=Math.abs(ctx.getTransform().a)||1;let level=0;
        while(level<3&&sw/2**(level+1)>=dw*scale)level++;
        const width=picture.naturalWidth||picture.width,height=picture.naturalHeight||picture.height;
        if(level&&width){
            const copies=reductions.get(picture)||[picture];reductions.set(picture,copies);
            for(let i=copies.length;i<=level;i++){
                const copy=document.createElement('canvas');copy.width=Math.ceil(width/2**i);copy.height=Math.ceil(height/2**i);
                const c=copy.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(copies[i-1],0,0,width/2**i,height/2**i);copies.push(copy);
            }
            const k=1/2**level;ctx.drawImage(copies[level],sx*k,sy*k,sw*k,sh*k,dx,dy,dw,dh);
        }else ctx.drawImage(picture,sx,sy,sw,sh,dx,dy,dw,dh);
    }
    function prepareScenery(image, filter = 'saturate(0.96) contrast(1.04)') {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.filter = filter;
        ctx.drawImage(image, 0, 0);
        return canvas;
    }
    atlas.addEventListener('load', () => {
        sceneryAtlas = prepareScenery(atlas);
        // Sun-warmed and shaded takes of the same plants, so a forest is not one tree repeated.
        sceneryVariants = [sceneryAtlas, prepareScenery(atlas, 'saturate(0.94) sepia(0.2) hue-rotate(-10deg)'), prepareScenery(atlas, 'saturate(0.88) hue-rotate(12deg) brightness(0.86)')];
    });
    interiorProps.addEventListener('load', () => { roomScenery = prepareScenery(interiorProps); });
    lifeProps.addEventListener('load', () => { lifeScenery = prepareScenery(lifeProps); });
    basin.addEventListener('load', () => { basinScenery = prepareScenery(basin); });

    // Grade scenery once when a map is built. Actors and HTML labels stay crisp.
    function softenScenery(canvas) {
        const source = document.createElement('canvas');
        source.width = canvas.width; source.height = canvas.height;
        source.getContext('2d').drawImage(canvas, 0, 0);
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.filter = 'saturate(0.94) contrast(1.03)';
        ctx.drawImage(source, 0, 0);
        ctx.restore();
        source.width = source.height = 0; // full-map scratch copy: release now rather than at GC
        return canvas;
    }

    // Residents redrawn as four-direction sheets: one row per person, a standing and a stepping pose per facing.
    const sheetImages=new Map(),sheetBounds=new WeakMap();
    function drawSheetNpc(ctx,x,y,npc,entry){
        const sheets=root.PixelNpcSheets,size=sheets.frameSize;
        const pose=root.PixelNpcPatrol?.pose(npc),facing=Math.max(0,['down','left','right','up'].indexOf(pose?.facing||'down'));
        const column=facing*2+(pose?.moving&&Math.floor(pose.time*4)%2===0?1:0),key=entry.row*8+column;
        if(root.PixelActorStyle?.drawDetailed?.(ctx,entry.sheet,column,entry.row,x,y,
            npc.figureHeight||root.PixelCharacterArt.figureHeight,entry.unit))return true;
        if(!sheetImages.has(entry.sheet)){const image=new Image();image.src=entry.sheet;sheetImages.set(entry.sheet,image);}
        const image=sheetImages.get(entry.sheet);
        if(!image.complete||!image.naturalWidth){
            if(!root.PixelImageGate?.loading(image))return false;
            root.PixelImageGate.need(image);return true;
        }
        let all=sheetBounds.get(image);
        if(!all){all=new Map();sheetBounds.set(image,all);}
        let box=all.get(key);
        if(box===undefined){
            const sample=document.createElement('canvas');sample.width=size;sample.height=size;
            const sc=sample.getContext('2d',{willReadFrequently:true});sc.drawImage(image,column*size,entry.row*size,size,size,0,0,size,size);
            const data=sc.getImageData(0,0,size,size).data;let left=size,top=size,right=-1,bottom=-1;
            for(let py=0;py<size;py++)for(let px=0;px<size;px++)if(data[(py*size+px)*4+3]){left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}
            box=right<left?null:{x:left,y:top,width:right-left+1,height:bottom-top+1};all.set(key,box);
        }
        if(!box)return false;
        // Same treatment as the player: one shared visible height, feet on the anchor, shared outline.
        // Children and other short residents keep the height their data gives them.
        // Animals keep one scale for all facings (entry.unit = their front pose): a side view is longer, not larger.
        const height=npc.figureHeight||root.PixelCharacterArt.figureHeight,inner=(height-2)/(entry.unit||box.height),style=root.PixelActorStyle;
        x=Math.round(x);y=Math.round(y);
        ctx.fillStyle='#10282240';ctx.beginPath();ctx.ellipse(x,y-3,Math.round(13*height/48),4,0,0,Math.PI*2);ctx.fill();
        const styled=style?.render(image,column*size+box.x,entry.row*size+box.y,box.width,box.height,inner);
        if(!styled)return false;
        ctx.imageSmoothingEnabled=true;
        // Feet stay on the anchor whatever the pose's own height.
        ctx.drawImage(styled,Math.round(x-(sheets.footX-box.x)*inner)-style.MARGIN,y-1-Math.ceil(box.height*inner-1e-6)-style.MARGIN);
        return true;
    }
    function drawNpc(ctx, x, y, npc) {
        // People are keyed by their atlas cell, animals (one picture each) by that picture.
        const sheetEntry=root.PixelNpcSheets?.people[npc.spriteFrame?`${npc.art}#${npc.spriteFrame.row},${npc.spriteFrame.column}`:npc.art];
        if(sheetEntry&&drawSheetNpc(ctx,x,y,npc,sheetEntry))return true;
        if(!npcImages.has(npc.art)){
            const image=new Image();image.src=npc.art;
            npcImages.set(npc.art,{image,bounds:null});
        }
        const cached=npcImages.get(npc.art), npcFront=cached.image;
        npcImages.delete(npc.art);npcImages.set(npc.art,cached);
        if (!npcFront.complete || !npcFront.naturalWidth) {root.PixelImageGate?.need(npcFront);return false;}
        const frame=npc.spriteFrame?root.PixelNPCIdentities?.spriteCrop(npc,npcFront.naturalWidth,npcFront.naturalHeight):null;
        if(npc.spriteFrame&&!frame)return false;
        const source=frame?.source||{x:0,y:0,width:npcFront.naturalWidth,height:npcFront.naturalHeight};
        const frameKey=JSON.stringify(source);
        cached.frames ||= new Map();
        let npcBounds=frame?.bounds||(frame?cached.frames.get(frameKey):cached.bounds);
        if (!npcBounds) {
            // Measure the front-facing figure once; transparent padding never changes its scale.
            const sample = document.createElement('canvas');
            sample.width = npcFront.naturalWidth; sample.height = npcFront.naturalHeight;
            const sampleCtx = sample.getContext('2d');
            sampleCtx.drawImage(npcFront, 0, 0);
            const pixels = sampleCtx.getImageData(0, 0, sample.width, sample.height).data;
            let left = source.x+source.width, top = source.y+source.height, right = -1, bottom = -1;
            for (let py = source.y; py < source.y+source.height; py++) for (let px = source.x; px < source.x+source.width; px++) {
                if (pixels[(py * sample.width + px) * 4 + 3] < 128) continue;
                left = Math.min(left, px); right = Math.max(right, px);
                top = Math.min(top, py); bottom = Math.max(bottom, py);
            }
            if (right < left) return false;
            npcBounds = {x:left, y:top, width:right - left + 1, height:bottom - top + 1};
            if(frame)cached.frames.set(frameKey,npcBounds);else cached.bounds=npcBounds;
        }
        const height = npc.figureHeight || root.PixelCharacterArt.figureHeight, width = height * npcBounds.width / npcBounds.height;
        // Atlas residents also shrink from detailed artwork into a 48px body.
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        x = Math.round(x); y = Math.round(y);
        ctx.fillStyle = '#10282240';
        ctx.beginPath(); ctx.ellipse(x, y - 3, Math.max(5,Math.min(18,width*.35)), 4, 0, 0, Math.PI * 2); ctx.fill();
        // Use the opaque body only to measure its 48px scale; draw all source edges and translucent details.
        const ratio=height/npcBounds.height,inner=(height-2)/npcBounds.height,style=root.PixelActorStyle;
        // Whole pixels of padding around the body, so its edges land on the grid and it fills exactly the shared height.
        const padX=Math.floor((npcBounds.x-source.x)*inner),padY=Math.floor((npcBounds.y-source.y)*inner);
        const sx=npcBounds.x-padX/inner,sy=npcBounds.y-padY/inner;
        // Rounded down so an atlas cell never samples its neighbour; the body itself always fits inside.
        const cols=Math.floor((source.x+source.width-sx)*inner+1e-6),rows=Math.floor((source.y+source.height-sy)*inner+1e-6);
        const styled=style?.render(npcFront,sx,sy,cols/inner,rows/inner,inner);
        if(styled){
            ctx.imageSmoothingEnabled=true;
            // Residents have one front-facing picture: a stroll is shown as a small step-hop, mirrored when heading left.
            const pose=root.PixelNpcPatrol?.pose(npc),hop=pose?.moving?Math.round(Math.abs(Math.sin(pose.time*9))*2):0;
            const left=Math.round(x-npcBounds.width/2*inner)-padX-style.MARGIN,top=y-height+1-padY-style.MARGIN-hop;
            if(pose?.moving&&pose.facing==='left'){ctx.save();ctx.translate(x*2,0);ctx.scale(-1,1);ctx.drawImage(styled,left,top);ctx.restore();}
            else ctx.drawImage(styled,left,top);
            return true;
        }
        ctx.drawImage(npcFront,source.x,source.y,source.width,source.height,
            x-Math.round(width/2)-(npcBounds.x-source.x)*ratio,y-height-(npcBounds.y-source.y)*ratio,
            source.width*ratio,source.height*ratio);
        return true;
    }

    function createGround(map) {
        if(map.entry.kind==='interior')return createInteriorGround(map);
        const canvas = groundCanvas(map);
        const ctx = canvas.getContext('2d');
        if (!terrain.complete || !terrain.naturalWidth) {ctx.fillStyle = map.palette[0]; ctx.fillRect(0, 0, map.width * T, map.height * T); return canvas;}
        root.PixelWorldArt.paintOutdoor(ctx, map, terrain);
        root.PixelMapMotion?.prepare(map); // Behind the loading cover, not on the first visible frame.
        return canvas;
    }

    // Interior assets share the outdoor atlas camera, pixel texture and palette.
    function interiorProp(ctx,index,x,y,w,h) {
        if(!interiorProps.complete || !interiorProps.naturalWidth)return;
        const frame=propFrames.interior.frames[index];
        if(!frame)return;
        const ratio=Math.min(w/frame.originalCell,h/frame.originalCell,w/(frame.bodyWidth+frame.padding*2));
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
        drawReduced(ctx,roomScenery,frame.x,frame.y,frame.width,frame.height,
            Math.round(x+w/2-frame.pivotX*ratio),Math.round(y+h-frame.pivotY*ratio),frame.width*ratio,frame.height*ratio);
    }
    function createInteriorGround(map) {
        const canvas=groundCanvas(map);
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#0e0b09';ctx.fillRect(0,0,canvas.width,canvas.height);
        const ready=interiorTiles.complete && interiorTiles.naturalWidth;
        const cw=interiorTiles.naturalWidth/2,ch=interiorTiles.naturalHeight/2;
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
            const tile=map.tiles[y][x],px=x*T,py=y*T;if(tile==='void')continue;
            const design=map.interiorDesign,wall=tile==='wall';
            const onRug=root.PixelWorldArt.rugAt(map,x,y),index=wall?(y<5?1:3):onRug&&!design?2:map.entry.roomType==='forge'||design?.floorMaterial==='stone'?3:0;
            ctx.fillStyle=wall?'#4b5147':'#816b4c';ctx.fillRect(px,py,T,T);
            if(ready){
                const sy=wall&&y<5?(y-3)*ch/2:y%4*ch/4,sh=wall&&y<5?ch/2:ch/4;
                ctx.drawImage(interiorTiles,index%2*cw+x%4*cw/4,Math.floor(index/2)*ch+sy,cw/4,sh,px,py,T,T);
            }
            if(wall){ctx.fillStyle='#13251e45';ctx.fillRect(px,py,T,T);}
            if(design&&!wall){ctx.fillStyle=design.floorAccent+'24';ctx.fillRect(px,py,T,T);}
            if(onRug){
                if(design){
                    const colors={inn:'#92554e',herbs:'#a79865',cultivation:'#626587',collection:'#94755b',archive:'#72676b',travel:'#7d8167'};
                    ctx.fillStyle=colors[design.rugStyle]||map.palette[6];ctx.fillRect(px,py,T,T);
                    ctx.fillStyle='#ffffff10';for(let i=2;i<T;i+=6)ctx.fillRect(px+i,py,1,T);
                }
                ctx.fillStyle=map.palette[6];
                if(!root.PixelWorldArt.rugAt(map,x-1,y))ctx.fillRect(px,py,3,T);
                if(!root.PixelWorldArt.rugAt(map,x+1,y))ctx.fillRect(px+29,py,3,T);
                if(!root.PixelWorldArt.rugAt(map,x,y-1))ctx.fillRect(px,py,T,3);
                if(!root.PixelWorldArt.rugAt(map,x,y+1))ctx.fillRect(px,py+29,T,3);
            }
        }
        root.PixelWorldArt.finishInterior(ctx,map,terrain);
        // Windows and door are decorative; the collision grid owns the walkable threshold.
        // A two-row wall takes one tall lattice; a one-row wall takes a pair of panes, so none hangs over the floor.
        for(const [wx,wy] of root.PixelWorldArt.roomWindows(map)){
            if(map.tiles[wy-1]?.[wx]==='wall')interiorProp(ctx,10,wx*T,(wy-1)*T,2*T,2*T);
            else for(const side of [0,1])interiorProp(ctx,10,wx*T+side*T,wy*T-1,T,T);
        }
        // 室內出口不再畫成獨立門樓（屋內立一座門不合理），改為地上的出口踏墊。
        for(const portal of map.portals)exitMat(ctx,(portal.x+.5)*T,(portal.y+.5)*T);
        return softenScenery(canvas);
    }
    const furnitureTypes={bed:0,cabinet:1,books:2,herbs:3,weapons:4,forge:5,anvil:6,counter:7,desk:8,table:9};
    const lifeFurniture={bench:4,hay:7,crates:2,drying:6,packs:0};
    // Drawn widths in world pixels, judged against the 48px actor. A wide footprint gets a row of units
    // (a long counter, a wall of shelves) rather than one enlarged piece; single pieces stay within a range.
    const furnitureSizes={books:{unit:66},cabinet:{unit:68},herbs:{unit:62},weapons:{unit:62},counter:{unit:88},stall:{unit:88},display:{unit:62},
        bench:{unit:56},crates:{unit:50},hay:{unit:52},drying:{unit:66},packs:{unit:50},
        bed:{min:56,max:72},forge:{min:80,max:104},anvil:{min:32,max:36},table:{min:60,max:68},desk:{min:74,max:82},mapTable:{min:80,max:90},alchemy:{min:58,max:62}};
    // Dressing pieces: which atlas cell, and its drawn width.
    const dressings={plant:['room',12,40],jars:['room',13,46],shelf:['room',3,60],arms:['room',4,58],tea:['room',9,64],
        flowers:['life',5,58],censer:['life',14,50],reeds:['life',13,50],mushroom:['life',12,54],net:['life',10,64],fodder:['life',7,58],writing:['life',15,60],dryer:['life',6,62],stove:['life',14,64],goods:['life',1,88]};
    function furnitureSlots(type,footprint){
        const size=furnitureSizes[type];
        if(!size)return [{center:footprint/2,width:footprint}];
        if(!size.unit)return [{center:footprint/2,width:Math.max(size.min,Math.min(size.max,footprint*.72))}];
        const count=Math.max(1,Math.round(footprint/size.unit)),step=footprint/count;
        return Array.from({length:count},(_,i)=>({center:step*(i+.5),width:Math.min(size.unit,step)}));
    }
    function roomProp(ctx,index,center,bottom,width){
        if(!interiorProps.complete||!interiorProps.naturalWidth)return;
        const frame=propFrames.interior.frames[index];
        if(!frame)return;
        const ratio=width/frame.bodyWidth;
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
        drawReduced(ctx,roomScenery,frame.x,frame.y,frame.width,frame.height,Math.round(center-frame.pivotX*ratio),Math.round(bottom-frame.pivotY*ratio),frame.width*ratio,frame.height*ratio);
    }
    function furniture(ctx,item,offset){
        const w=item.w*T,h=w,x=item.x-offset.x-w/2-(item.w%2===0?T/2:0),y=item.y-offset.y-h,bottom=item.y-offset.y;
        if(lifeFurniture[item.furniture]!==undefined){
            for(const slot of furnitureSlots(item.furniture,w))sprite(ctx,{...item,x:x+slot.center+offset.x,decoration:lifeFurniture[item.furniture],size:slot.width/T},offset);
            return;
        }
        const piece=dressings[item.furniture];
        if(piece){
            const center=x+w/2;
            if(piece[0]==='room'){ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(center,bottom-2,piece[2]*.42,5,0,0,Math.PI*2);ctx.fill();roomProp(ctx,piece[1],center,bottom,piece[2]);}
            else sprite(ctx,{x:center+offset.x,y:item.y,decoration:piece[1],size:piece[2]/T},offset);
            return;
        }
        if(item.furniture==='screen'){foldingScreen(ctx,x+w/2,bottom,item);return;}
        if(item.furniture==='lamp'){paperLamp(ctx,x+w/2,bottom);return;}
        if(item.furniture==='notice'){notice(ctx,x+w/2,bottom);return;}
        if(item.furniture==='stall'){pen(ctx,item,x,bottom,w,offset);return;}
        if(item.furniture==='basin'||item.furniture==='vat'){
            if(!basin.complete||!basin.naturalWidth)return;
            const scale=Math.min(Math.min(w,104)/basinFrame.width,item.h*T*.8/basinFrame.height);
            const width=basinFrame.width*scale,height=basinFrame.height*scale;
            ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
            drawReduced(ctx,basinScenery,basinFrame.x,basinFrame.y,basinFrame.width,basinFrame.height,
                Math.round(item.x-offset.x-width/2),Math.round(item.y-offset.y+7-height),width,height);
            return;
        }
        // The scroll desk is complete artwork; a flat route overlay obscured the tea set.
        const base=item.furniture==='mapTable'?8:furnitureTypes[item.furniture];
        furnitureSlots(item.furniture,w).forEach((slot,i)=>{
            const center=x+slot.center;
            // A pill furnace between its jars; a display is a row of whole cases and racks, never one stacked on another.
            if(item.furniture==='alchemy'){
                if(w>=120)roomProp(ctx,13,center-w*.33,bottom,38);
                sprite(ctx,{x:center+offset.x,y:item.y,decoration:14,size:2.1},offset);
                if(w>=90)roomProp(ctx,12,center+w*.33,bottom,30);
                return;
            }
            roomProp(ctx,item.furniture==='display'?[3,4,2][(i+Math.round(item.x/T)+Math.round(item.y/T))%3]:base,center,bottom,slot.width);
        });
    }
    // Four hinged leaves with one landscape running across them.
    function foldingScreen(ctx,x,y,item){
        x=Math.round(x);y=Math.round(y);
        ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(x,y-1,50,6,0,0,Math.PI*2);ctx.fill();
        const ink=[['#6f8f86','#48685f'],['#8f86a8','#665d86'],['#b08a62','#86603c']][Math.abs(Math.round(item.x/T)+Math.round(item.y/T))%3];
        for(let i=0;i<4;i++){
            const left=x-48+i*24,d=i%2?0:3,r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(left+a,y-58+d+b,w,h);};
            r('#1f110b',0,0,24,58-d);r('#6e3422',1,1,22,53-d);r('#94523a',1,1,22,1.5);r('#94523a',1,1,1.5,50);
            r('#c79a52',3,3,18,33);r('#efe6cd',4,4,16,31);
            ctx.save();ctx.beginPath();ctx.rect(left+4,y-54+d,16,31);ctx.clip();
            const base=x-48;
            ctx.fillStyle='#d9644a';ctx.beginPath();ctx.arc(base+70,y-46+d,4,0,Math.PI*2);ctx.fill();
            for(const[c,pts]of[[ink[0],[[0,20],[16,6],[30,18],[46,10],[60,22],[80,9],[96,20]]],[ink[1],[[0,28],[14,20],[34,27],[56,19],[76,28],[96,22]]]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(base,y-20+d);pts.forEach(([px,py])=>ctx.lineTo(base+px,y-54+d+py));ctx.lineTo(base+96,y-20+d);ctx.fill();}
            ctx.restore();
            r('#3a1c12',3,38,18,13-d);r('#c79a52',5,40,14,9-d);r('#6e3422',6.5,41.5,11,6-d);r('#c79a52',11,40,2,9-d);
            if(i<3)for(const b of[10,30])r('#e4bf6a',22.5,b,3,3);
        }
    }
    function paperLamp(ctx,x,y){
        x=Math.round(x);y=Math.round(y);const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h);};
        ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(x,y-1,12,4,0,0,Math.PI*2);ctx.fill();
        ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y-32,3,x,y-32,46);g.addColorStop(0,'#ffb45a66');g.addColorStop(1,'#ffb45a00');ctx.fillStyle=g;ctx.fillRect(x-46,y-78,92,92);ctx.restore();
        r('#1f110b',-10,-5,20,5);r('#7a3f28',-9,-4.5,18,2.5);
        r('#1f110b',-9.5,-49,19,45);const paper=ctx.createLinearGradient(x,y-46,x,y-8);paper.addColorStop(0,'#ffe2a0');paper.addColorStop(.55,'#fff4d2');paper.addColorStop(1,'#f0a850');
        ctx.fillStyle=paper;ctx.fillRect(x-7.5,y-46,15,38);
        for(const a of[-9,6.5])r('#7a3f28',a,-48,2.5,43);for(const b of[-48,-35,-21,-8])r('#7a3f28',-8,b,16,2);r('#7a3f28',-1,-46,1.6,11);
        r('#1f110b',-12,-52,24,4.5);r('#9a5638',-11,-51.5,22,2);r('#e4bf6a',-2,-54,4,3);
    }
    function notice(ctx,x,y){
        const r=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)+a,Math.round(y)+b,w,h);};
        ctx.fillStyle='#10282244';ctx.beginPath();ctx.ellipse(x,y-1,30,5,0,0,Math.PI*2);ctx.fill();
        for(const a of[-27,23]){r('#2a1710',a,-52,5,52);r('#7a4a2a',a+1,-51,2,50);}
        r('#2a1710',-31,-56,62,6);r('#a8452c',-30,-55,60,3);r('#2a1710',-24,-46,48,32);r('#8a5a34',-22,-44,44,28);r('#9f6c40',-22,-44,44,2);
        for(const[a,b,w,h,c]of[[-19,-41,12,15,'#efe4c4'],[-4,-40,11,12,'#f6eed6'],[10,-42,10,17,'#e6d3a0'],[-5,-26,13,8,'#efe4c4']]){r('#4a2f1d55',a+1,b+1,w,h);r(c,a,b,w,h);r('#a63d2c',a+w/2-1,b-1,2,2);for(let k=4;k<h-2;k+=3)r('#6d5a44',a+2,b+k,w-4,1);}
    }
    // A railed pen with bedding and a resting animal, sized to the four-cell stall it blocks.
    function pen(ctx,item,x,bottom,w,offset){
        const left=Math.round(x+6),right=Math.round(x+w-6),top=Math.round(bottom-item.h*T+34),low=Math.round(bottom-2),mid=(left+right)/2;
        ctx.fillStyle='#8a6a34';ctx.fillRect(left+2,top-6,right-left-4,low-top+2);
        ctx.strokeStyle='#d9b65a';ctx.lineWidth=1.3;for(let i=0;i<70;i++){const px=left+8+(i*37%97)/97*(right-left-20),py=top+(i*53%89)/89*(low-top-8),a=i*1.7;ctx.globalAlpha=i%3?.55:.95;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*8,py+Math.sin(a)*3);ctx.stroke();}ctx.globalAlpha=1;
        const post=(px,py)=>{ctx.fillStyle='#2e1a10';ctx.fillRect(px-4,py-26,8,26);ctx.fillStyle='#8a5a34';ctx.fillRect(px-3,py-25,6,24);ctx.fillStyle='#b98048';ctx.fillRect(px-3,py-25,2,24);ctx.fillStyle='#d8a860';ctx.fillRect(px-4,py-28,8,3);};
        const rail=(py)=>{for(const d of[-20,-10]){ctx.fillStyle='#2e1a10';ctx.fillRect(left,py+d-1,right-left,6);ctx.fillStyle='#8a5a34';ctx.fillRect(left,py+d,right-left,4);ctx.fillStyle='#b98048';ctx.fillRect(left,py+d,right-left,1);}};
        rail(top);post(left,top);post(Math.round(mid),top);post(right,top);
        for(const px of[left,right]){ctx.fillStyle='#2e1a10';ctx.fillRect(px-3,top-18,6,low-top);ctx.fillStyle='#8a5a34';ctx.fillRect(px-2,top-18,4,low-top);}
        const list=root.PixelWorldLife.species,ids=['goat','rabbit','deer','fox'],pick=Math.abs(Math.round(item.x/T)*3+Math.round(item.y/T))%4;
        sprite(ctx,{x:left+28+offset.x,y:top+26+offset.y,decoration:7,size:1.5},offset);
        for(const[k,px,py]of[[0,mid+14,top+34],[1,mid-14,top+52]]){const who=list.find(s=>s.id===ids[(pick+k)%4]);if(who)drawNpc(ctx,px,Math.min(py,low-16),{...who,id:`pen:${item.x}:${item.y}:${k}`,facing:'down'});}
        rail(low);post(left,low);post(Math.round(mid),low);post(right,low);
    }
    // Everything on the map faces the camera square-on. Life-atlas pieces painted at an angle are shown as upright equivalents.
    const uprightBaskets=new Set([0,2,8]),uprightSwap={11:9};
    function straightBench(ctx,x,y,width){
        const w=Math.round(width),left=Math.round(x-w/2),u=Math.max(1,Math.round(w/28));
        ctx.fillStyle='#3a2616';for(const lx of [left+3*u,left+w-6*u])ctx.fillRect(lx,y-8*u,3*u,8*u);
        ctx.fillStyle='#4a3120';ctx.fillRect(left+2*u,y-11*u,w-4*u,3*u);
        ctx.fillStyle='#7a5430';ctx.fillRect(left,y-16*u,w,5*u);
        ctx.fillStyle='#9a7040';ctx.fillRect(left,y-16*u,w,2*u);
        ctx.fillStyle='#4a312088';for(let px=left+7*u;px<left+w-2*u;px+=7*u)ctx.fillRect(px,y-16*u,1,5*u);
    }
    // Depth of lying snow for the map being drawn; zero everywhere else.
    let snowCover=0;
    function drawSnowy(ctx,picture,...box){
        drawReduced(ctx,picture,...box);
        if(snowCover)root.PixelSnow.dress(ctx,snowCover,picture,...box);
    }
    function sprite(ctx, item, offset, character = false, bend = 0) {
        const size = item.size * T;
        const x = Math.round(item.x - offset.x), y = Math.round(item.y - offset.y);
        ctx.fillStyle = '#10282240';
        ctx.beginPath(); ctx.ellipse(x, y - 3, size * 0.25, size * 0.085, 0, 0, Math.PI * 2); ctx.fill();
        if(item.decoration===4){straightBench(ctx,x,y,size*.92);return;}
        if(uprightBaskets.has(item.decoration)){roomProp(ctx,13,x,y,size*.94);return;}
        if(uprightSwap[item.decoration]!==undefined)item={...item,decoration:uprightSwap[item.decoration]};
        const image=item.decoration===undefined?atlas:lifeProps;
        const natural=item.decoration===undefined&&item.sprite<=5&&!item.entrance&&!character;
        // Plants vary per spot; the choice comes from position so it never flickers between frames.
        const spot=Math.abs(Math.round(item.x*3)+Math.round(item.y*7));
        const variant=item.variant??(natural?spot%3:0),flip=item.flip??(natural&&spot%2===1);
        const picture=item.decoration===undefined?(sceneryVariants?.[variant]||sceneryAtlas):lifeScenery;
        const index=item.decoration===undefined?item.sprite:item.decoration;
        if (image.complete && image.naturalWidth) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'low';
            if(item.decoration===undefined){
                const frame=propFrames.outdoor.frames[index],ratio=size/Math.max(frame.originalCell,frame.bodyWidth+frame.padding*2);
                const pivotY=frame.pivotY-(character?frame.originalCell*.16:0);
                const box=item.entrance&&outdoorEntrances[index]?
                    entranceRect(frame,outdoorEntrances[index],item.entrance,frame.width*ratio,frame.height*ratio,offset):
                    {x:Math.round(x-frame.pivotX*ratio),y:Math.round(y-pivotY*ratio),width:frame.width*ratio,height:frame.height*ratio};
                if(flip){ctx.save();ctx.translate(box.x*2+box.width,0);ctx.scale(-1,1);}
                if(bend)root.PixelMapMotion.drawBent(ctx,picture,frame.x,frame.y,frame.width,frame.height,
                    box.x,box.y,box.width,box.height,flip?-bend:bend);
                else drawReduced(ctx,picture,frame.x,frame.y,frame.width,frame.height,
                    box.x,box.y,box.width,box.height);
                if(snowCover&&!character)root.PixelSnow.dress(ctx,snowCover,picture,frame.x,frame.y,frame.width,frame.height,
                    box.x,box.y,box.width,box.height,flip?-bend:bend);
                if(flip)ctx.restore();
            }else{
                const cellW = image.naturalWidth / 4, cellH = image.naturalHeight / 4;
                const box=[index%4*cellW,Math.floor(index/4)*cellH,cellW,cellH,Math.round(x-size/2),Math.round(y-size*.94),size,size];
                if(bend)root.PixelMapMotion.drawBent(ctx,picture,...box,bend);
                else drawReduced(ctx,picture,...box);
                if(snowCover)root.PixelSnow.dress(ctx,snowCover,picture,...box,bend);
            }
        } else {
            root.PixelImageGate?.need(image);
            ctx.fillStyle = character ? '#86c6ed' : '#274938';
            ctx.fillRect(x - size / 4, y - size / 2, size / 2, size / 2);
        }
    }
    function label(ctx, text, x, y, accent = '#f7f3ec') {
        ctx.font = '14px "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        const width = Math.min(300, ctx.measureText(text).width + 18);
        ctx.fillStyle = '#35313bf2'; ctx.fillRect(x - width / 2, y - 16, width, 27);
        ctx.strokeStyle = '#b0a4ad88'; ctx.strokeRect(x - width / 2, y - 16, width, 27);
        ctx.fillStyle = accent; ctx.fillText(text, x, y + 2, 282);
    }
    // A solid badge (gold: main story, blue: side quests) with a dark glyph reads on any
    // ground. It keeps the old footprint and stays still, so it never covers the scene.
    function questMarker(ctx,markers,x,y){
        const query=['01110','11011','00011','00110','00100','00000','00100'];
        ctx.save();
        markers.forEach((m,index)=>{
            const px=Math.round(x+(index-(markers.length-1)/2)*20),py=Math.round(y);
            const box=(color,left,top,width,height)=>{ctx.fillStyle=color;ctx.fillRect(px+left,py+top,width,height);};
            box('#1b1822',-7,-10,14,20);box('#1b1822',-9,-8,18,16);box('#1b1822',-3,10,6,2);
            box(m.color,-6,-9,12,18);box(m.color,-8,-7,16,14);box(m.color,-1,9,2,2);
            box('#ffffff99',-6,-9,12,1);
            if(m.symbol==='!'){box('#1b1822',-2,-7,4,9);box('#1b1822',-2,4,4,3);return;}
            query.forEach((row,dy)=>{for(let dx=0;dx<5;dx++)if(row[dx]==='1')box('#1b1822',-5+dx*2,-7+dy*2,2,2);});
        });
        ctx.restore();
    }
    function markerPosition(x,y,count,view,obstacles=[]){
        const half=count*10-1,bounds=(px,py)=>({left:px-half,right:px+half,top:py-10,bottom:py+12});
        const clear=(px,py)=>{const b=bounds(px,py);return !obstacles.some(r=>b.left<r.right+3&&b.right>r.left-3&&b.top<r.bottom+3&&b.bottom>r.top-3);};
        const origin={x:Math.max(half+2,Math.min(view.width-half-2,x)),y:Math.max(12,y)};
        if(clear(origin.x,origin.y))return origin;
        const xs=[origin.x,...obstacles.flatMap(r=>[r.left-half-4,r.right+half+4])],ys=[origin.y,...obstacles.flatMap(r=>[r.top-15,r.bottom+13])];
        const candidates=[];for(const px of xs)for(const py of ys)if(px>=half+2&&px<=view.width-half-2&&py>=12&&py<=Math.max(12,y+4)&&clear(px,py))candidates.push({x:px,y:py});
        candidates.sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));return candidates[0]||origin;
    }
    // Each place has its own array; the generic arch only stands in when that artwork cannot load.
    function drawArray(ctx,map,item,offset,options,nearby,time,still){
        const art=root.PixelPortalArt,portal=map.portals.find(p=>p.x===item.entrance.x&&p.y===item.entrance.y);
        if(!art||!portal)return false;
        if(!art.ready()){if(!root.PixelImageGate?.loading(art.image))return false;root.PixelImageGate.need(art.image);return true;}
        return art.draw(ctx,map,portal,offset,{open:options.openedGates?.[portal.guardId]===true,near:nearby(portal),still,time,reduce:drawReduced});
    }
    function draw(ctx, map, ground, position, view, options = {}) {
        // Keep current residents and a small recent image cache when crossing many story scenes.
        if(npcImages.size>16){
            const current=new Set((options.npcs||[]).map(npc=>npc.art));
            for(const art of npcImages.keys())if(!current.has(art)){
                npcImages.delete(art);if(npcImages.size<=16)break;
            }
        }
        const offset = D.camera(map, position, view.width, view.height, view.insetTop, view.avoid);
        const labelCtx = options.labelCtx || ctx;
        const nearby = item => Math.hypot(position.x-(item.x+.5)*T,position.y-(item.y+.5)*T)<58;
        ctx.imageSmoothingEnabled=true;
        // Ground is already downsampled at high quality once; keep frame sampling cheap.
        ctx.imageSmoothingQuality = 'low';
        ctx.fillStyle = '#29262e'; ctx.fillRect(0, 0, view.width, view.height);
        ctx.drawImage(ground, -Math.round(offset.x), -Math.round(offset.y), map.width * T, map.height * T);
        const settings=root.PixelSettings?.getSnapshot?.(),now=performance.now();
        const effects={eco:settings?.quality==='eco',reduced:settings?.motion==='reduce'||(settings?.motion!=='full'&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)};
        const motion=root.PixelMapMotion?.frame(map,view,offset,now,effects);
        motion?.ground(ctx);
        snowCover=root.PixelSnow&&map.entry&&map.tiles&&root.PixelWeather?.cover?.(map.id,new Date())||0;
        const litter=root.PixelSnow&&map.entry&&root.PixelWeather?.litter?.(map.id,new Date());
        if(litter?.amount)root.PixelSnow.litter(ctx,map,view,offset,litter.kind,litter.amount);
        if(snowCover){
            const walkers=options.hideActor?[]:[{id:'player',x:position.x,y:position.y,stride:options.mountId?17:11,gap:options.mountId?5:3.5,size:options.mountId?4:3.1},
                ...(options.followers||[]).map((f,i)=>({id:'f'+i,x:f.x,y:f.y,stride:10,gap:3,size:2.3}))];
            const sky=root.PixelWeather.scene(map.id,new Date());
            root.PixelSnow.ground(ctx,map,view,offset,snowCover,now/1000,walkers,sky.weather==='blizzard'?1:sky.weather==='snow'?.5:0);
        }
        root.PixelWeatherQuests?.ground(ctx,map,offset,view,position,snowCover);
        const scenery = map.entry?.kind==='interior' ? map.props : [...map.props.map(p=>root.PixelWorldArt.dressed(map,p)), ...root.PixelWorldArt.decor(map)];
        const time=now/1000,still=effects.eco||effects.reduced;
        const items = scenery.map(p => ({...p, x: (p.x + 0.5) * T, y: (p.y + 0.85) * T}));
        for (const npc of options.npcs || []) items.push({x:(npc.x+.5)*T,y:(npc.y+.5)*T,sprite:14,size:1.8,npc});
        for (const npc of root.PixelWeatherQuests?.actors(map,position) || []) items.push({x:(npc.x+.5)*T,y:(npc.y+.5)*T,sprite:14,size:1.8,npc});
        for (const box of options.treasures || []) items.push({x:(box.x+.5)*T,y:(box.y+.5)*T,treasure:box});
        for (const follower of options.followers || []) items.push({x:follower.x,y:follower.y,follower});
        for (const fish of motion?.fish() || []) items.push(fish);
        items.push({x: position.x, y: position.y, sprite: 14, size: 2.2, character: true});
        items.sort((a, b) => a.y - b.y);
        for (const item of items) {
            const frame=item.furniture?propFrames.interior.frames[furnitureTypes[item.furniture]]:
                item.sprite!==undefined&&item.decoration===undefined&&!item.npc&&!item.character?propFrames.outdoor.frames[item.sprite]:null;
            const reach=frame?Math.max(170,Math.max(frame.width,frame.height)*(item.size||item.w)*T/frame.originalCell):Math.max(170,(item.w||item.size||1)*T);
            if (item.x < offset.x - reach || item.y < offset.y - reach || item.x > offset.x + view.width + reach || item.y > offset.y + view.height + reach) continue;
            if (item.character) {
                if(options.hideActor)continue;
                ctx.save();
                if(!options.mountId){ctx.fillStyle='#10282240';ctx.beginPath();ctx.ellipse(Math.round(item.x-offset.x),Math.round(item.y-offset.y)-3,13,4,0,0,Math.PI*2);ctx.fill();}
                const mounted = options.mountId && root.PixelMountArt?.draw(ctx, options.mountId, options.className,
                    item.x - offset.x, item.y - offset.y, options.facing, options.walkTime, options.moving);
                const drawn = mounted || root.PixelWardrobe?.walk(ctx, options.className, item.x - offset.x,
                    item.y - offset.y, options.facing, options.walkTime, options.moving) || root.PixelCharacterArt?.draw(ctx, options.className, item.x - offset.x,
                    item.y - offset.y, options.facing, options.walkTime, options.moving);
                ctx.restore();
                if (drawn) continue;
                const walker=root.PixelCharacterArt?.sprite(options.className);
                if(walker&&!walker.naturalWidth&&root.PixelImageGate?.loading(walker))continue;
            }
            if (item.fish) root.PixelMapMotion.drawFish(ctx,item,offset);
            else if (item.follower) root.PixelFollowers.mapActor(ctx,item.follower,item.x-offset.x,item.y-offset.y);
            else if (item.treasure) root.PixelTreasure.draw(ctx,item.treasure,item.x-offset.x,item.y-offset.y);
            else if (item.portalArray&&drawArray(ctx,map,item,offset,options,nearby,time,still)) continue;
            else if (item.feature!==undefined) root.PixelMapFeatures.draw(ctx,map,item,offset,drawSnowy);
            else if (item.furniture) furniture(ctx,item,offset);
            else if (item.npc) drawNpc(ctx, item.x - offset.x, item.y - offset.y, item.npc);
            else if(!item.buildingArt||!drawBuilding(ctx,item,offset))sprite(ctx, item, offset, item.character, motion?.bend(item) || 0);
            if(item.buildingArt&&nearby({x:item.x/T-.5,y:item.y/T-.85+2})){
                label(labelCtx,item.name,item.x-offset.x,item.y-offset.y-6*T,'#f7f3ec');
            }
            if(item.npc&&nearby(item.npc))label(labelCtx,item.npc.name,item.x-offset.x,item.y-offset.y-(item.npc.figureHeight||48)-(options.questMarkers?.[item.npc.id]?.length?38:10),options.nearNpc?.id===item.npc.id?'#edb399':'#f7f3ec');
        }
        snowCover=0;
        root.PixelWorldArt.atmosphere(ctx,map,view,offset,now,effects);
        motion?.air(ctx);
        if ((map.entry?.kind === 'region' || root.PixelWeather?.has?.(map.id)) && !root.PixelBattle?.active) {
            root.PixelWeatherFx?.draw(ctx, map.id, view.width, view.height, performance.now(),
                position.x - offset.x, position.y - offset.y, offset);
        }
        // Draw markers on the crisp label layer after actors; other sprites cannot cover them.
        for(const npc of options.npcs||[]){const markers=options.questMarkers?.[npc.id];if(!markers?.length)continue;const x=(npc.x+.5)*T-offset.x,y=(npc.y+.5)*T-offset.y-(npc.figureHeight||48)-15;if(x>=-10&&x<=view.width+10&&y>=-10&&y<=view.height+10){const point=markerPosition(x,y,markers.length,view,options.markerObstacles);questMarker(labelCtx,markers,point.x,point.y);}}
        for (const portal of map.portals) {
            const x = (portal.x + 0.5) * T - offset.x, y = (portal.y + 0.5) * T - offset.y;
            if (x < -130 || x > view.width + 130 || y < -30 || y > view.height + (portal.landmark ? 210 : 80)) continue;
            ctx.strokeStyle = options.near?.id === portal.id ? '#edb399' : portal.door ? '#d59479' : '#acbfceaa';
            ctx.lineWidth = 2;
            if(portal.road){
                // A roadside direction post replaces the magic ring; the road reaches the map edge.
                const horizontal=['left','right'].includes(portal.edge);
                const sx=x+(horizontal?0:40),sy=y+(horizontal?40:0);
                ctx.fillStyle='#6c5140';ctx.fillRect(sx-2,sy-24,4,22);
                ctx.fillStyle='#c9b38d';ctx.fillRect(sx-15,sy-30,30,11);
                if(nearby(portal))label(labelCtx,portal.label+(portal.edge==='up'?' ↑':portal.edge==='down'?' ↓':portal.edge==='left'?' ←':' →'),
                    horizontal?x+(portal.edge==='left'?100:-100):x,y-(portal.edge==='down'?28:-32),'#f7f3ec');
                continue;
            }else if(portal.group==='travel'){
                ctx.fillStyle='#35313bd9';ctx.fillRect(x-30,y-22,60,44);
                ctx.strokeStyle=options.travelUnlocked?'#edb399':'#a5becd';
                ctx.beginPath();ctx.moveTo(x,y-24);ctx.lineTo(x+32,y);ctx.lineTo(x,y+24);ctx.lineTo(x-32,y);ctx.closePath();ctx.stroke();
                ctx.strokeRect(x-19,y-13,38,26);ctx.fillStyle=ctx.strokeStyle;
                for(const [dx,dy]of [[0,-19],[25,0],[0,19],[-25,0]])ctx.fillRect(x+dx-2,y+dy-2,4,4);
            }else if(portal.landmark){
                const unlocked=root.PixelGatekeepers.unlocked({pixelStory:{dialogue:options.openedGates}},portal.guardId);
                ctx.strokeStyle=portal.landmark.color;
                if(portal.group!=='longform')ctx.strokeRect(x-15,y-9,30,18);
                const frame=propFrames.outdoor.frames[portal.landmark.sprite],anchor=outdoorEntrances[portal.landmark.sprite];
                const array=portal.group==='longform'&&root.PixelPortalArt?.ready();
                const roof=array?y-root.PixelPortalArt.roof(map,portal,offset):anchor.y*4.4*T/Math.max(frame.originalCell,frame.bodyWidth+frame.padding*2);
                label(labelCtx,portal.landmark.symbol+' · '+portal.label+(unlocked?'':' · 未啟用'),x,y-roof-16,portal.landmark.color);
                continue;
            }else if(portal.group==='longform'&&root.PixelPortalArt?.ready()){
                // The platform itself shows whether the array is awake.
                if(nearby(portal))label(labelCtx,portal.label+(options.openedGates?.[portal.guardId]===true?' · 已啟用':' · 未啟用'),x,root.PixelPortalArt.roof(map,portal,offset)-10,options.near?.id===portal.id?'#edb399':'#f7f3ec');
                continue;
            }else if(portal.guardId){
                ctx.strokeStyle=options.openedGates?.[portal.guardId]===true?'#edb399':'#a5becd';
                ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x+21,y);ctx.lineTo(x,y+14);ctx.lineTo(x-21,y);ctx.closePath();ctx.stroke();ctx.strokeRect(x-11,y-7,22,14);
            }else if(options.near?.id===portal.id){
                // Doors stay clean until approached; the threshold then glows as the call to enter.
                ctx.strokeStyle='#ffdf9e';ctx.globalAlpha=.55+.35*Math.sin(performance.now()/260);ctx.strokeRect(x-13,y-9,26,18);ctx.globalAlpha=1;
            }
            if(nearby(portal))label(labelCtx, portal.label+(portal.group==='travel'?(options.travelUnlocked?' · 已開通':' · 未開通'):portal.guardId?(options.openedGates?.[portal.guardId]===true?' · 已啟用':' · 未啟用'):''), x, y - (portal.group==='travel'?43:map.entry?.kind==='interior'?30:78), options.near?.id === portal.id ? '#edb399' : '#f7f3ec');
        }
        for(const station of map.stations || [])if(nearby(station)&&!(station.lift&&root.PixelMapFeatures.running?.map===map.id))label(labelCtx,station.label,(station.x+.5)*T-offset.x,(station.y+.5)*T-offset.y-(station.lift?station.lift+10:32),'#edb399');
        root.PixelMapFeatures?.caption(labelCtx,map,offset,view);
        root.PixelWeatherQuests?.overlay(labelCtx,map,offset,view,position);
        if(options.followers?.length)root.PixelPetLife?.draw(labelCtx,options.followers,offset,view);
        if (options.showLandmarks) for (const mark of map.landmarks) {
            if(nearby(mark))label(labelCtx, mark.name, (mark.x + 0.5) * T - offset.x, mark.y * T - offset.y - 12);
        }
        return offset;
    }
    // The terrain never changes after a map loads. Paint its 1728 tiles once, then
    // only copy that picture and move the player's dot.
    const miniatures = new WeakMap();
    function miniature(map, size) {
        const ready = miniatures.get(map);
        if (ready?.width === size) return ready;
        const image = document.createElement('canvas');
        image.width = image.height = size;
        const ctx = image.getContext('2d');
        const scale = size / Math.max(map.width, map.height);
        ctx.fillStyle = '#29262ef0'; ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
            const tile = map.tiles[y][x];
            ctx.fillStyle = tile === 'path' || tile === 'bridge' || tile === 'stone' || tile === 'floor' ? '#d5c5b5' : tile === 'water' ? '#668594' : tile === 'wall' || tile === 'solid' ? '#45404b' : tile === 'void' ? '#29262e' : '#7a8270';
            ctx.fillRect(x * scale, y * scale, Math.ceil(scale), Math.ceil(scale));
        }
        ctx.fillStyle = '#a5becd';
        for (const p of map.portals) ctx.fillRect(p.x * scale - 1, p.y * scale - 1, 4, 4);
        miniatures.set(map, image);
        return image;
    }
    function minimap(ctx, map, position, size = 150) {
        const scale = size / Math.max(map.width, map.height);
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(miniature(map, size), 0, 0);
        ctx.fillStyle = '#edaa89'; ctx.beginPath(); ctx.arc(position.x / T * scale, position.y / T * scale, 3, 0, Math.PI * 2); ctx.fill();
    }
    root.PixelWorldRenderer = {furnitureSlots,createGround, draw, minimap, exitMat, markerPosition, atlas, terrain, interiorTiles, interiorProps,lifeProps,basin,buildingAtlases};
})(window);
