(function(root){
    'use strict';
    // Battle-only northeast poses. Bounds use alpha >= 128, ignoring faint export noise.
    const poses=[
        ['護法真君','guardian',382,257,487,786,625.5,1043],
        ['狂戰真君','berserker',320,251,652,831,655.5,1082],
        ['影殺真君','shadow',289,203,705,915,656,1118],
        ['道法真君','dao',274,156,698,998,653.5,1154],
        ['鐵壁真君','iron',328,236,581,865,652,1101],
        ['劍仙真君','sword',304,274,724,810,630.5,1084],
        ['鏈甲真君','chain',354,229,535,895,639.5,1124],
        ['靈智真君','spirit',310,241,680,899,619,1140],
        ['雲霄真君','cloud',256,148,767,1067,618,1215],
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
        ctx.save();ctx.imageSmoothingEnabled=false;
        ctx.drawImage(img,b.x,b.y,b.width,b.height,
            Math.round(x-(art.foot.x-b.x)*ratio),Math.round(y-height),b.width*ratio,height);
        ctx.restore();return true;
    }
    root.PixelBattleCharacterArt=Object.freeze({catalog,get,sprite,draw});
})(window);
