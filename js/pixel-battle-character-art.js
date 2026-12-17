(function(root){
    'use strict';
    // Battle-only northeast poses. Bounds use alpha >= 128, ignoring faint export noise.
    const poses=[
        ['護法真君','guardian',215,128,799,1010,614.5,1138],
        ['狂戰真君','berserker',208,128,813,1010,614.5,1138],
        ['影殺真君','shadow',236,128,757,1010,614.5,1138],
        ['道法真君','dao',214,128,802,1010,615,1138],
        ['鐵壁真君','iron',112,128,1005,1010,614.5,1138],
        ['劍仙真君','sword',159,128,912,1010,615,1138],
        ['鏈甲真君','chain',220,128,790,1010,615,1138],
        ['靈智真君','spirit',117,128,996,1010,615,1138],
        ['雲霄真君','cloud',77,170,1037,1010,595.5,1180]
    ];
    const catalog=Object.freeze(Object.fromEntries(poses.map(([name,id,x,y,width,height,footX,footY])=>[name,Object.freeze({
        id,name,direction:'northeast',file:`assets/battles/characters/${id}-northeast.png`,
        bounds:Object.freeze({x,y,width,height}),foot:Object.freeze({x:footX,y:footY}),
    })])));
    const images=new Map(),failed=new Set();
    const get=name=>catalog[name]||null;
    function sprite(name){
        const art=get(name);if(!art)return null;
        if(!images.has(name)){
            const img=new Image();img.onerror=()=>failed.add(name);
            img.src=art.file;images.set(name,img);
        }
        return images.get(name);
    }
    function draw(ctx,name,x,y,height){
        const art=get(name),img=sprite(name);if(!art||failed.has(name))return false;
        // Wait for the requested pose; don't flash the old back-facing sprite during loading.
        if(!img.complete||!img.naturalWidth)return true;
        const b=art.bounds,ratio=height/b.height;
        ctx.save();ctx.imageSmoothingEnabled=true;
        ctx.drawImage(img,b.x,b.y,b.width,b.height,
            Math.round(x-(art.foot.x-b.x)*ratio),Math.round(y-height),b.width*ratio,height);
        ctx.restore();return true;
    }
    root.PixelBattleCharacterArt=Object.freeze({catalog,get,sprite,draw});
})(window);
