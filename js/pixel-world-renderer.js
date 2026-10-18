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
    const basinFrame = {x:224,y:258,width:1282,height:464};
    const npcImages = new Map();
    const buildingAtlases = new Map();
    let sceneryAtlas = atlas, roomScenery = interiorProps;
    let lifeScenery = lifeProps;
    let basinScenery = basin;
    const groundResolution = 2;
    // Source-pixel thresholds: house, gateway, tower, magic arch, and indoor doorway.
    const outdoorEntrances={6:{x:153,y:277},9:{x:157,y:287},10:{x:164,y:267},11:{x:153,y:263},12:{x:156,y:300},13:{x:158,y:224}};
    const indoorEntrance={x:155,y:267};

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
        if(!frame)return false;
        // Align the authored doorstep, not the silhouette's bounding-box centre.
        const scale=Math.min(6*T/frame.width,6*T/frame.height),w=frame.width*scale,h=frame.height*scale;
        const box=frame.door&&item.entrance?entranceRect(frame,frame.door,item.entrance,w,h,offset):
            {x:item.x-offset.x-w/2,y:item.y-offset.y-h,width:w,height:h};
        ctx.imageSmoothingEnabled=false;
        ctx.drawImage(record.image,frame.x,frame.y,frame.width,frame.height,box.x,box.y,box.width,box.height);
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

    function prepareScenery(image) {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.filter = 'saturate(0.68) sepia(0.08)';
        ctx.drawImage(image, 0, 0);
        return canvas;
    }
    atlas.addEventListener('load', () => { sceneryAtlas = prepareScenery(atlas); });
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
        ctx.filter = 'saturate(0.68) sepia(0.08)';
        ctx.drawImage(source, 0, 0);
        ctx.restore();
        return canvas;
    }

    function drawNpc(ctx, x, y, npc) {
        if(!npcImages.has(npc.art)){
            const image=new Image();image.src=npc.art;
            npcImages.set(npc.art,{image,bounds:null});
        }
        const cached=npcImages.get(npc.art), npcFront=cached.image;
        npcImages.delete(npc.art);npcImages.set(npc.art,cached);
        if (!npcFront.complete || !npcFront.naturalWidth) return false;
        const frame=npc.spriteFrame?root.PixelNPCIdentities?.spriteCrop(npc,npcFront.naturalWidth,npcFront.naturalHeight):null;
        if(npc.spriteFrame&&!frame)return false;
        const source=frame?.source||{x:0,y:0,width:npcFront.naturalWidth,height:npcFront.naturalHeight};
        const frameKey=JSON.stringify(source);
        cached.frames ||= new Map();
        let npcBounds=frame?.bounds||(frame?cached.frames.get(frameKey):cached.bounds);
        // New residents are already normalized as complete individual silhouettes.
        if(npc.ambient&&!npcBounds&&!frame){
            npcBounds={x:0,y:0,width:npcFront.naturalWidth,height:npcFront.naturalHeight};
            cached.bounds=npcBounds;
        }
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
        const ratio=height/npcBounds.height;
        ctx.drawImage(npcFront,source.x,source.y,source.width,source.height,
            x-Math.round(width/2)-(npcBounds.x-source.x)*ratio,y-height-(npcBounds.y-source.y)*ratio,
            source.width*ratio,source.height*ratio);
        return true;
    }

    function createGround(map) {
        if(map.entry.kind==='interior')return createInteriorGround(map);
        const canvas = groundCanvas(map);
        const ctx = canvas.getContext('2d');
        const [grass, light, path, rock, water, foam] = map.palette;
        const rand = D.random(map.seed);
        const themes = {jade: 0, stone: 5, autumn: 4, nether: 6, cloud: 7, ruin: 10, star: 6, court: 7, gold: 11, chaos: 6,
            fire: 10, water: 13, wood: 12, earth: 14, metal: 15};
        function texture(index, x, y) {
            if (!terrain.complete || !terrain.naturalWidth) return;
            const cell = terrain.naturalWidth / 4, sample = cell / 4;
            ctx.drawImage(terrain, index % 4 * cell + x % 4 * sample, Math.floor(index / 4) * cell + y % 4 * sample,
                sample, sample, x * T, y * T, T, T);
        }
        for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
            const tile = map.tiles[y][x], px = x * T, py = y * T;
            ctx.fillStyle = tile === 'water' || tile === 'bridge' ? water : tile === 'wall' ? rock : tile === 'path' ? path : tile === 'stone' ? '#8c9583' : grass;
            ctx.fillRect(px, py, T, T);
            const waterTexture = ['star', 'chaos', 'nether'].includes(map.entry.theme) ? 9 : ['cloud', 'court', 'gold'].includes(map.entry.theme) ? 13 : 8;
            texture(tile === 'water' || tile === 'bridge' ? waterTexture : tile === 'wall' ? 3 : tile === 'path' ? 1 : tile === 'stone' ? 2 : themes[map.entry.theme] ?? 0, x, y);
            if (tile !== 'path' && tile !== 'stone' && tile !== 'bridge') {ctx.fillStyle = map.palette[0] + '35'; ctx.fillRect(px, py, T, T);}
            for (let i = 0; i < 12; i++) {
                const xx = px + Math.floor(rand() * 16) * 2, yy = py + Math.floor(rand() * 16) * 2;
                ctx.fillStyle = i % 3 === 0 ? '#00000013' : '#ffffff0c';
                ctx.fillRect(xx, yy, 1 + Math.floor(rand() * 2), 1);
            }
            if (tile === 'grass' || tile === 'solid') {
                ctx.fillStyle = light;
                for (let i = 0; i < 5; i++) {
                    const xx = px + Math.floor(rand() * 14) * 2, yy = py + Math.floor(rand() * 14) * 2;
                    ctx.fillRect(xx, yy, 2, 4); ctx.fillRect(xx + 2, yy + 2, 2, 2);
                }
                if (rand() < 0.045) { ctx.fillStyle = map.palette[6]; ctx.fillRect(px + 14, py + 12, 4, 4); }
            } else if (tile === 'water') {
                ctx.fillStyle = foam + '65';
                ctx.fillRect(px + Math.floor(rand() * 9) * 2, py + 8, 10, 2);
                if (map.tiles[y]?.[x - 1] !== 'water' && map.tiles[y]?.[x - 1] !== 'bridge') {
                    ctx.fillStyle = foam; ctx.fillRect(px, py, 3, T);
                }
            } else if (tile === 'wall') {
                ctx.fillStyle = '#00000025'; ctx.fillRect(px, py + 5, 3, 27); ctx.fillRect(px + 19, py + 12, 4, 20);
                ctx.fillStyle = '#ffffff22'; ctx.fillRect(px, py, T, 3);
                if (map.tiles[y + 1]?.[x] !== 'wall') {
                    ctx.fillStyle = '#18232abb'; ctx.fillRect(px, py + 20, T, 12);
                    ctx.fillStyle = light; ctx.fillRect(px, py, T, 5);
                }
            } else if (tile === 'path') {
                // Soft irregular pixel shoulders keep paths distinct without a checkerboard.
                for (const [nx, ny, edge] of [[x - 1, y, 0], [x + 1, y, 1], [x, y - 1, 2], [x, y + 1, 3]]) {
                    if (['grass', 'solid'].includes(map.tiles[ny]?.[nx])) {
                        ctx.fillStyle = grass;
                        for (let i = 0; i < 8; i++) {
                            const size = 2 + Math.floor(rand() * 3) * 2;
                            if (edge === 0) ctx.fillRect(px, py + i * 4, size, 4);
                            if (edge === 1) ctx.fillRect(px + T - size, py + i * 4, size, 4);
                            if (edge === 2) ctx.fillRect(px + i * 4, py, 4, size);
                            if (edge === 3) ctx.fillRect(px + i * 4, py + T - size, 4, size);
                        }
                    }
                }
            } else if (tile === 'stone') {
                ctx.strokeStyle = '#515f5555'; ctx.lineWidth = 1;
                ctx.strokeRect(px + 1, py + 1, T - 2, T - 2);
            }
            if (tile === 'bridge' && !map.bridges) {
                ctx.fillStyle = '#584738'; ctx.fillRect(px, py, T, T);
                for (let i = 0; i < 4; i++) {
                    ctx.fillStyle = i % 2 ? '#a58c60' : '#b39a6b'; ctx.fillRect(px + i * 8 + 1, py + 1, 6, T - 2);
                    ctx.fillStyle = '#d3b982'; ctx.fillRect(px + i * 8 + 1, py + 2, 2, T - 4);
                }
            }
        }
        for(const bridge of map.bridges || [])drawBridge(ctx,bridge);
        return softenScenery(canvas);
    }

    function drawBridge(ctx,b) {
        const x=b.left*T,y=b.top*T,w=(b.right-b.left+1)*T,h=(b.bottom-b.top+1)*T;
        ctx.fillStyle='#574438';ctx.fillRect(x,y,w,h);
        const length=b.horizontal?w:h;
        for(let i=0;i<length;i+=8){
            ctx.fillStyle=i%16?'#a48d68':'#b49d78';
            if(b.horizontal)ctx.fillRect(x+i+1,y+2,6,h-4);else ctx.fillRect(x+2,y+i+1,w-4,6);
            ctx.fillStyle='#d3bd8e66';
            if(b.horizontal)ctx.fillRect(x+i+2,y+4,1,h-8);else ctx.fillRect(x+4,y+i+2,w-8,1);
        }
        ctx.fillStyle='#70553d';
        if(b.horizontal){ctx.fillRect(x,y,w,3);ctx.fillRect(x,y+h-3,w,3);}
        else{ctx.fillRect(x,y,3,h);ctx.fillRect(x+w-3,y,3,h);}
    }

    // Interior assets share the outdoor atlas camera, pixel texture and palette.
    function interiorProp(ctx,index,x,y,w,h) {
        if(!interiorProps.complete || !interiorProps.naturalWidth)return;
        const frame=propFrames.interior.frames[index];
        if(!frame)return;
        const ratio=Math.min(w/frame.originalCell,h/frame.originalCell,w/(frame.bodyWidth+frame.padding*2));
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
        ctx.drawImage(roomScenery,frame.x,frame.y,frame.width,frame.height,
            Math.round(x+w/2-frame.pivotX*ratio),Math.round(y+h-frame.pivotY*ratio),frame.width*ratio,frame.height*ratio);
    }
    function createInteriorGround(map) {
        const canvas=groundCanvas(map);
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#14231e';ctx.fillRect(0,0,canvas.width,canvas.height);
        const ready=interiorTiles.complete && interiorTiles.naturalWidth;
        const cw=interiorTiles.naturalWidth/2,ch=interiorTiles.naturalHeight/2;
        for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
            const tile=map.tiles[y][x],px=x*T,py=y*T;if(tile==='void')continue;
            const design=map.interiorDesign,wall=tile==='wall';
            const index=wall?(y<5?1:3):tile==='rug'&&!design?2:map.entry.roomType==='forge'||design?.floorMaterial==='stone'?3:0;
            ctx.fillStyle=wall?'#4b5147':'#816b4c';ctx.fillRect(px,py,T,T);
            if(ready){
                const sy=wall&&y<5?(y-3)*ch/2:y%4*ch/4,sh=wall&&y<5?ch/2:ch/4;
                ctx.drawImage(interiorTiles,index%2*cw+x%4*cw/4,Math.floor(index/2)*ch+sy,cw/4,sh,px,py,T,T);
            }
            if(wall){ctx.fillStyle='#13251e45';ctx.fillRect(px,py,T,T);}
            if(design&&!wall){ctx.fillStyle=design.floorAccent+'24';ctx.fillRect(px,py,T,T);}
            if(tile==='rug'){
                if(design){
                    const colors={inn:'#92554e',herbs:'#a79865',cultivation:'#626587',collection:'#94755b',archive:'#72676b',travel:'#7d8167'};
                    ctx.fillStyle=colors[design.rugStyle]||map.palette[6];ctx.fillRect(px,py,T,T);
                    ctx.fillStyle='#ffffff10';for(let i=2;i<T;i+=6)ctx.fillRect(px+i,py,1,T);
                }
                ctx.fillStyle=map.palette[6];
                if(map.tiles[y]?.[x-1]!=='rug')ctx.fillRect(px,py,3,T);
                if(map.tiles[y]?.[x+1]!=='rug')ctx.fillRect(px+29,py,3,T);
                if(map.tiles[y-1]?.[x]!=='rug')ctx.fillRect(px,py,T,3);
                if(map.tiles[y+1]?.[x]!=='rug')ctx.fillRect(px,py+29,T,3);
            }
        }
        // Windows and door are decorative; the collision grid owns the walkable threshold.
        if(map.interiorDesign){
            const [x,y,w]=map.interiorDesign.floors[0];
            for(const wx of [x+2,x+w-4])interiorProp(ctx,10,wx*T,(y-1)*T,2*T,2*T);
        }else{
            for(const x of [8,23])interiorProp(ctx,10,x*T,3*T,2*T,2*T);
        }
        const frame=propFrames.interior.frames[15],scale=2*T/frame.originalCell;
        if(interiorProps.complete&&interiorProps.naturalWidth)for(const portal of map.portals){
            const box=entranceRect(frame,indoorEntrance,portal,frame.width*scale,frame.height*scale);
            ctx.drawImage(roomScenery,frame.x,frame.y,frame.width,frame.height,box.x,box.y,box.width,box.height);
        }
        return softenScenery(canvas);
    }
    const furnitureTypes={bed:0,cabinet:1,books:2,herbs:3,weapons:4,forge:5,anvil:6,counter:7,desk:8,table:9};
    const lifeFurniture={bench:4,hay:7,crates:2,drying:6,packs:0};
    function furniture(ctx,item,offset){
        const w=item.w*T,h=w,x=item.x-offset.x-w/2-(item.w%2===0?T/2:0),y=item.y-offset.y-h;
        if(lifeFurniture[item.furniture]!==undefined){sprite(ctx,{...item,decoration:lifeFurniture[item.furniture],size:item.w},offset);return;}
        if(item.furniture==='basin'){
            if(!basin.complete||!basin.naturalWidth)return;
            const scale=Math.min(w/basinFrame.width,item.h*T*.8/basinFrame.height);
            const width=basinFrame.width*scale,height=basinFrame.height*scale;
            ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
            ctx.drawImage(basinScenery,basinFrame.x,basinFrame.y,basinFrame.width,basinFrame.height,
                Math.round(item.x-offset.x-width/2),Math.round(item.y-offset.y+7-height),width,height);
            return;
        }
        if(item.furniture==='stall'){
            const left=item.x-offset.x-w/2,top=item.y-offset.y-item.h*T*.65,height=item.h*T*.65;
            ctx.fillStyle='#392d2d99';ctx.fillRect(left+4,top+height-4,w-8,10);
            ctx.fillStyle='#817452';ctx.fillRect(left+5,top+8,w-10,height-12);
            ctx.fillStyle='#514035';ctx.fillRect(left,top,w,7);ctx.fillRect(left,top+height,w,7);
            ctx.fillStyle='#ac9070';
            for(const px of [left,left+w-7]){ctx.fillRect(px,top,7,height+7);ctx.fillRect(px+1,top-4,5,5);}
            sprite(ctx,{...item,x:item.x,y:item.y-12,decoration:7,size:Math.max(1.5,item.w*.6)},offset);
            ctx.fillStyle='#ac9070';ctx.fillRect(left,top+height*.72,w,5);
            return;
        }
        // The scroll desk is complete artwork; a flat route overlay obscured the tea set.
        const base=item.furniture==='mapTable'?8:item.furniture==='alchemy'||item.furniture==='display'?9:furnitureTypes[item.furniture];
        interiorProp(ctx,base,x,y,w,h);
        if(item.furniture==='alchemy')interiorProp(ctx,3,x+w*.12,y+h*.08,w*.7,h*.7);
        if(item.furniture==='display')interiorProp(ctx,4,x+w*.22,y+h*.1,w*.55,h*.65);
    }
    function sprite(ctx, item, offset, character = false) {
        const size = item.size * T;
        const x = Math.round(item.x - offset.x), y = Math.round(item.y - offset.y);
        ctx.fillStyle = '#10282240';
        ctx.beginPath(); ctx.ellipse(x, y - 3, size * 0.25, size * 0.085, 0, 0, Math.PI * 2); ctx.fill();
        const image=item.decoration===undefined?atlas:lifeProps;
        const picture=item.decoration===undefined?sceneryAtlas:lifeScenery;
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
                ctx.drawImage(picture,frame.x,frame.y,frame.width,frame.height,
                    box.x,box.y,box.width,box.height);
            }else{
                const cellW = image.naturalWidth / 4, cellH = image.naturalHeight / 4;
                ctx.drawImage(picture,index%4*cellW,Math.floor(index/4)*cellH,cellW,cellH,
                    Math.round(x-size/2),Math.round(y-size*.94),size,size);
            }
        } else {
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
    function questMarker(ctx,markers,x,y){
        const glyphs={'!':['00100','00100','00100','00100','00100','00000','00100'],'?':['01110','10001','00001','00010','00100','00000','00100']};
        ctx.save();markers.forEach((m,index)=>{const px=Math.round(x+(index-(markers.length-1)/2)*20),py=Math.round(y);ctx.fillStyle='#242630';ctx.fillRect(px-8,py-9,16,20);ctx.fillStyle=m.color;const rows=glyphs[m.symbol];rows.forEach((row,dy)=>{for(let dx=0;dx<row.length;dx++)if(row[dx]==='1')ctx.fillRect(px-5+dx*2,py-7+dy*2,2,2);});});ctx.restore();
    }
    function markerPosition(x,y,count,view,obstacles=[]){
        const half=count*10-2,bounds=(px,py)=>({left:px-half,right:px+half,top:py-9,bottom:py+11});
        const clear=(px,py)=>{const b=bounds(px,py);return !obstacles.some(r=>b.left<r.right+3&&b.right>r.left-3&&b.top<r.bottom+3&&b.bottom>r.top-3);};
        const origin={x:Math.max(half+2,Math.min(view.width-half-2,x)),y:Math.max(12,y)};
        if(clear(origin.x,origin.y))return origin;
        const xs=[origin.x,...obstacles.flatMap(r=>[r.left-half-4,r.right+half+4])],ys=[origin.y,...obstacles.flatMap(r=>[r.top-15,r.bottom+13])];
        const candidates=[];for(const px of xs)for(const py of ys)if(px>=half+2&&px<=view.width-half-2&&py>=12&&py<=Math.max(12,y+4)&&clear(px,py))candidates.push({x:px,y:py});
        candidates.sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));return candidates[0]||origin;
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
        ctx.imageSmoothingEnabled = false;
        // Ground is already downsampled at high quality once; keep frame sampling cheap.
        ctx.imageSmoothingQuality = 'low';
        ctx.fillStyle = '#29262e'; ctx.fillRect(0, 0, view.width, view.height);
        ctx.drawImage(ground, -Math.round(offset.x), -Math.round(offset.y), map.width * T, map.height * T);
        const items = map.props.map(p => ({...p, x: (p.x + 0.5) * T, y: (p.y + 0.85) * T}));
        for (const npc of options.npcs || []) items.push({x:(npc.x+.5)*T,y:(npc.y+.5)*T,sprite:14,size:1.8,npc});
        for (const box of options.treasures || []) items.push({x:(box.x+.5)*T,y:(box.y+.5)*T,treasure:box});
        items.push({x: position.x, y: position.y, sprite: 14, size: 2.2, character: true});
        items.sort((a, b) => a.y - b.y);
        for (const item of items) {
            const frame=item.furniture?propFrames.interior.frames[furnitureTypes[item.furniture]]:
                item.sprite!==undefined&&item.decoration===undefined&&!item.npc&&!item.character?propFrames.outdoor.frames[item.sprite]:null;
            const reach=frame?Math.max(170,Math.max(frame.width,frame.height)*(item.size||item.w)*T/frame.originalCell):Math.max(170,(item.w||item.size||1)*T);
            if (item.x < offset.x - reach || item.y < offset.y - reach || item.x > offset.x + view.width + reach || item.y > offset.y + view.height + reach) continue;
            if (item.character) {
                ctx.save();
                const mounted = options.mountId && root.PixelMountArt?.draw(ctx, options.mountId, options.className,
                    item.x - offset.x, item.y - offset.y, options.facing, options.walkTime, options.moving);
                const drawn = mounted || root.PixelCharacterArt?.draw(ctx, options.className, item.x - offset.x,
                    item.y - offset.y, options.facing, options.walkTime, options.moving);
                ctx.restore();
                if (drawn) continue;
            }
            if (item.treasure) root.PixelTreasure.draw(ctx,item.treasure,item.x-offset.x,item.y-offset.y);
            else if (item.furniture) furniture(ctx,item,offset);
            else if (item.npc) drawNpc(ctx, item.x - offset.x, item.y - offset.y, item.npc);
            else if(!item.buildingArt||!drawBuilding(ctx,item,offset))sprite(ctx, item, offset, item.character);
            if(item.buildingArt&&nearby({x:item.x/T-.5,y:item.y/T-.85+2})){
                label(labelCtx,item.name,item.x-offset.x,item.y-offset.y-6*T,'#f7f3ec');
            }
            if(item.npc&&nearby(item.npc))label(labelCtx,item.npc.name,item.x-offset.x,item.y-offset.y-(item.npc.figureHeight||48)-(options.questMarkers?.[item.npc.id]?.length?38:10),options.nearNpc?.id===item.npc.id?'#edb399':'#f7f3ec');
        }
        // Draw markers on the crisp label layer after actors; other sprites cannot cover them.
        for(const npc of options.npcs||[]){const markers=options.questMarkers?.[npc.id];if(!markers?.length)continue;const x=(npc.x+.5)*T-offset.x,y=(npc.y+.5)*T-offset.y-(npc.figureHeight||48)-15;if(x>=-10&&x<=view.width+10&&y>=-10&&y<=view.height+10){const point=markerPosition(x,y,markers.length,view,options.markerObstacles);questMarker(labelCtx,markers,point.x,point.y);}}
        const markerX = position.x - offset.x, markerY = position.y - offset.y;
        ctx.fillStyle = '#edb399';
        ctx.fillRect(Math.round(markerX - 2), Math.round(markerY - 40), 4, 3);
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
                ctx.strokeRect(x-15,y-9,30,18);
                const frame=propFrames.outdoor.frames[portal.landmark.sprite],anchor=outdoorEntrances[portal.landmark.sprite];
                const roof=anchor.y*4.4*T/Math.max(frame.originalCell,frame.bodyWidth+frame.padding*2);
                label(labelCtx,portal.landmark.symbol+' · '+portal.label+(unlocked?'':' · 未啟用'),x,y-roof-16,portal.landmark.color);
                continue;
            }else if(portal.guardId){
                ctx.strokeStyle=options.openedGates?.[portal.guardId]===true?'#edb399':'#a5becd';
                ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x+21,y);ctx.lineTo(x,y+14);ctx.lineTo(x-21,y);ctx.closePath();ctx.stroke();ctx.strokeRect(x-11,y-7,22,14);
            }else ctx.strokeRect(x - 13, y - 9, 26, 18);
            if(nearby(portal))label(labelCtx, portal.label+(portal.group==='travel'?(options.travelUnlocked?' · 已開通':' · 未開通'):portal.guardId?(options.openedGates?.[portal.guardId]===true?' · 已啟用':' · 未啟用'):''), x, y - (portal.group==='travel'?43:map.entry.kind==='interior'?30:78), options.near?.id === portal.id ? '#edb399' : '#f7f3ec');
        }
        for(const station of map.stations || [])if(nearby(station))label(labelCtx,station.label,(station.x+.5)*T-offset.x,(station.y+.5)*T-offset.y-32,'#edb399');
        if (options.showLandmarks) for (const mark of map.landmarks) {
            if(nearby(mark))label(labelCtx, mark.name, (mark.x + 0.5) * T - offset.x, mark.y * T - offset.y - 12);
        }
        return offset;
    }
    function minimap(ctx, map, position, size = 150) {
        ctx.clearRect(0, 0, size, size);
        const scale = size / Math.max(map.width, map.height);
        ctx.fillStyle = '#29262ef0'; ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
            const tile = map.tiles[y][x];
            ctx.fillStyle = tile === 'path' || tile === 'bridge' || tile === 'stone' || tile === 'floor' ? '#d5c5b5' : tile === 'water' ? '#668594' : tile === 'wall' || tile === 'solid' ? '#45404b' : tile === 'void' ? '#29262e' : '#7a8270';
            ctx.fillRect(x * scale, y * scale, Math.ceil(scale), Math.ceil(scale));
        }
        ctx.fillStyle = '#a5becd';
        for (const p of map.portals) ctx.fillRect(p.x * scale - 1, p.y * scale - 1, 4, 4);
        ctx.fillStyle = '#edaa89'; ctx.beginPath(); ctx.arc(position.x / T * scale, position.y / T * scale, 3, 0, Math.PI * 2); ctx.fill();
    }
    root.PixelWorldRenderer = {createGround, draw, minimap, markerPosition, atlas, terrain, interiorTiles, interiorProps,lifeProps,basin,buildingAtlases};
})(window);
