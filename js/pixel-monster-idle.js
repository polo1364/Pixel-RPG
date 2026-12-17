(function(root){
    'use strict';
    // Hinges in a 100-unit preview cell. Feet are at (50,90), height 70.
    // Each entry is pivot x/y, swing in degrees, then a polygon around the free end.
    const parts={
        'azure-treasure-rat':[[73,56,5, 70,5,98,5,98,64,74,58,70,42,38,35,38,5]],
        'azure-greenhorn-king':[[74,55,9, 68,10,97,10,97,57,76,57,70,41]],
        'blackstone-shell-scorpion':[[73,49,6, 36,13,90,13,90,50,69,49,57,40,38,41]],
        'blackstone-stone-wolf':[[73,59,9, 70,11,98,11,98,68,78,67,71,55]],
        'blackstone-echo-bat':[[40,52,-9, 5,8,48,8,43,44,34,57,18,58],[53,49,10, 48,7,95,7,92,45,60,51,50,47]],
        'blackstone-fault-lizard':[[76,53,6, 54,9,98,9,98,70,78,61,76,44,52,32]],
        'blackstone-vein-dragon':[[79,57,7, 63,13,98,13,98,64,77,61,71,45]],
        'scarlet-flame-fox':[[58,62,7, 54,12,99,12,99,86,68,81,55,62]],
        'scarlet-ember-bird':[[40,53,-6, 4,16,47,16,38,57,17,72],[56,47,8, 48,14,94,14,95,75,69,66,54,49]],
        'scarlet-lava-lizard':[[78,60,6, 70,14,99,14,99,81,79,73,74,56]],
        'scarlet-burning-sky-vermilion':[[38,54,-7, 4,11,44,11,37,49,24,61],[53,56,8, 49,8,94,8,93,54,58,62,51,55]],
        'nether-river-crow':[[57,51,6, 50,12,97,12,97,69,72,64,56,54]],
        'nether-chain-bone-hound':[[74,59,8, 68,14,96,14,96,64,74,61]],
        'celestial-thunder-falcon':[[35,53,-9, 12,14,43,14,37,53,20,51],[47,56,11, 46,13,93,13,93,54,53,61,45,54]],
        'celestial-windblade-eagle':[[37,50,-9, 7,9,48,9,45,42,38,52,23,51],[50,52,10, 48,11,97,11,95,55,53,59,45,51]],
        'celestial-skywhale':[[66,58,8, 65,11,99,11,99,63,70,64]],
        'celestial-storm-warbird':[[37,50,-7, 10,9,46,9,38,46,22,53],[54,55,9, 49,11,98,11,96,56,52,60]],
        'celestial-sky-kunpeng':[[38,54,-7, 5,10,49,10,37,51,23,56],[53,54,9, 49,9,94,9,95,55,62,61,50,54]],
        'tribulation-lightning-stone-beast':[[72,46,7, 57,13,96,13,96,45,74,50,62,43]],
        'stellar-sand-beast':[[61,57,5, 57,16,97,16,97,69,66,69,56,56]],
        'stellar-galaxy-whale':[[68,58,9, 50,11,98,11,98,62,73,66,62,55]],
        'stellar-meteor-hound':[[70,57,9, 61,12,99,12,99,65,71,62]],
        'stellar-void-raven':[[54,56,5, 54,41,91,43,92,86,70,81,55,62]],
        'stellar-xuanji-beast':[[69,57,5, 62,15,99,15,99,63,69,60]],
        'stellar-star-devourer':[[71,54,7, 63,10,98,10,98,58,69,58,66,45]],
        'nine-heavens-thunder-drake':[[54,52,7, 44,11,99,11,96,56,53,51]],
        'nine-heavens-feather-guard':[[58,55,6, 55,10,91,10,90,59,59,62]],
        'nine-heavens-responsive-dragon':[[56,54,8, 52,9,97,9,97,52,56,59]],
        'chaos-young-beast':[[67,57,8, 57,11,98,11,98,64,69,60]],
        'chaos-ancient-remains':[[74,54,7, 58,10,98,10,98,57,76,58,69,39]],
        'chaos-progenitor-dragon':[[58,46,6, 45,11,97,11,97,63,68,53,54,48]]
    };
    const floating=new Set(['azure-vine-sprite','blackstone-echo-bat','scarlet-forest-fire-spirit',
        'scarlet-fireleaf-sprite','nether-ghostflame-wisp','nether-soul-eater-flame','nether-emperor-wraith',
        'celestial-cloud-wind-spirit','celestial-skywhale','celestial-starwind-skiff','tribulation-ember',
        'tribulation-stela-wisp','tribulation-lightning-shard','tribulation-broken-immortal-arm',
        'stellar-galaxy-whale','void-court-runaway-sword','void-court-treasure-fragment',
        'nine-heavens-law-light','nine-heavens-punishment-spear','chaos-outer-spirit',
        'chaos-ancient-shadow','chaos-seaeye-squid','chaos-mist-demon']);
    const cache=new Map();
    function layer(d){
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=256*d;
        // Cut the static masks once in software. The battle canvas still composites on the GPU.
        const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.scale(d,d);return ctx;
    }
    function prepare(id,frame,img,sx,sy){
        const d=(img.naturalWidth||img.width)/1024,key=id+':'+frame+':'+d;
        if(cache.has(key))return cache.get(key);
        const base=id.replace(/-awakened$/,''),body=layer(d),joints=[];
        body.drawImage(img,sx*d,sy*d,256*d,256*d,0,0,256,256);
        const unit=182/70;
        // The charge pose has its own silhouette. Only cut the measured resting frame.
        for(const [x,y,angle,...points] of frame?[]:parts[base]||[]){
            const mask=new Path2D(),piece=layer(d);
            for(let i=0;i<points.length;i+=2)mask.lineTo(points[i]*unit-2,points[i+1]*unit-6);
            mask.closePath();
            // Keep a narrow overlap at the joint as the tip rotates.
            piece.save();piece.fill(mask);piece.lineWidth=8;piece.stroke(mask);
            piece.globalCompositeOperation='source-in';piece.drawImage(body.canvas,0,0,256,256);piece.restore();
            body.save();body.clip(mask);body.clearRect(0,0,256,256);body.restore();
            joints.push({image:piece.canvas,x:x*unit-2,y:y*unit-6,angle});
        }
        const family=root.PixelBattleMotion.family(root.PixelMonsterArt?.get(base)?.name||'');
        const heavy=family==='heavy',wing=family==='wing'||joints.length===2;
        const rig={d,body:body.canvas,joints,air:floating.has(base),wing,
            period:(frame?940:heavy?3300:wing?2050:family==='beast'?2190:2700)+(sy/256*73+base.length*17)%390,
            rise:frame?5:heavy?3:family==='slime'?8:4};
        if(cache.size>=12)cache.delete(cache.keys().next().value);
        cache.set(key,rig);
        return rig;
    }
    function draw(c,id,frame,img,sx,sy,x,y,h,time){
        const rig=prepare(id,frame,img,sx,sy);
        const phase=time*Math.PI*2/rig.period*(id.endsWith('-awakened')?1.24:1);
        const lift=Math.round(rig.rise*(1-Math.cos(phase))*.5);
        c.save();c.translate(x,y);c.scale(h/182,h/182);c.translate(-128,-228);
        for(const part of rig.joints){
            const swing=rig.wing?Math.sin(phase*2-.4):.78*Math.sin(phase-.7)+.22*Math.sin(phase*2);
            c.save();c.translate(part.x,part.y-lift);c.rotate(swing*part.angle*Math.PI/180);
            c.drawImage(part.image,-part.x,-part.y,256,256);c.restore();
        }
        if(rig.air)c.drawImage(rig.body,0,-lift,256,256);
        else{
            // Keep the contact pixels fixed while the chest rises above the legs.
            const seam=205,d=rig.d;
            c.drawImage(rig.body,0,0,256*d,(seam+lift)*d,0,-lift,256,seam+lift);
            c.drawImage(rig.body,0,seam*d,256*d,(256-seam)*d,0,seam,256,256-seam);
        }
        c.restore();
    }
    root.PixelMonsterIdle={draw,prepare,floats:id=>floating.has(id?.replace(/-awakened$/,''))};
})(window);
