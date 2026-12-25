(function (root) {
    'use strict';
    const images = new Map();
    let manifest = null, manifestRequest = null;
    const directions = ['down','left','right','up'];
    function metadata() {
        if (!manifestRequest) manifestRequest = fetch('assets/pixel-mounts/manifest.json?v=mounts-20261004a')
            .then(response => {if (!response.ok) throw Error('坐騎素材表載入失敗'); return response.json();})
            .then(value => {manifest = value; return value;}).catch(() => null);
        return manifestRequest;
    }
    function sprite(path) {
        if (!images.has(path)) {
            const image = new Image(); image.src = path;
            const loaded = image.decode().then(() => image).catch(() => null);
            images.set(path, {image, loaded});
        }
        return images.get(path);
    }
    function detailed(sheet) {
        return sprite(sheet.replace('assets/pixel-mounts/', 'assets/actors-2x/'));
    }
    async function ready(id, className) {
        id = root.PixelMounts.assetId(id);
        const data = await metadata(), actor = root.PixelCharacterArt.get(className);
        if (!data?.mounts[id] || !actor || !data.riders[actor.id]) return false;
        const values = await Promise.all([sprite(data.mounts[id].sheet).loaded, sprite(data.riders[actor.id].sheet).loaded]);
        await Promise.all([detailed(data.mounts[id].sheet).loaded, detailed(data.riders[actor.id].sheet).loaded]);
        return values.every(Boolean);
    }
    function draw(ctx, id, className, x, y, facing = 'down', elapsed = 0, moving = false) {
        id = root.PixelMounts.assetId(id);
        const actor = root.PixelCharacterArt.get(className);
        if (!manifest?.mounts[id] || !actor || !manifest.riders[actor.id]) {ready(id,className); return false;}
        const mount = manifest.mounts[id], rider = manifest.riders[actor.id];
        const high = Math.abs(ctx.getTransform?.().a || 1) >= 1.5;
        const hdMount = high && detailed(mount.sheet).image, hdRider = high && detailed(rider.sheet).image;
        const density = hdMount.complete && hdMount.naturalWidth && hdRider.complete && hdRider.naturalWidth ? 2 : 1;
        if (high && density === 1) for (const image of [hdMount, hdRider]) if (!image.naturalWidth) root.PixelImageGate?.need(image);
        const mountImage = density === 2 ? hdMount : sprite(mount.sheet).image;
        const riderImage = density === 2 ? hdRider : sprite(rider.sheet).image;
        if (!mountImage.complete || !mountImage.naturalWidth || !riderImage.complete || !riderImage.naturalWidth) { for (const image of [mountImage, riderImage]) if (!image.naturalWidth) root.PixelImageGate?.need(image); return false; }
        const row = Math.max(0,directions.indexOf(facing));
        const phase = moving ? 1 + Math.floor(Math.max(0,elapsed)*8)%2 : 0;
        const m = mount.frames[row*3+phase], frame = rider.frames[(id==='sword'?4:0)+row];
        // Original 1x fallback still includes the baked blade below the boots.
        const r = density===1 && id==='sword' && ['guardian','dao','sword'].includes(actor.id)
            ? {...frame, height:38} : frame;
        // Animal/sword and rider share a ground anchor. The rider alone stays 48px tall.
        const ratio = id==='sword' ? .65 : .75;
        const bob = moving && phase === 2 ? -1 : 0;
        const floating = id==='sword' ? -6 + (phase===2?-1:0) : bob;
        ctx.save(); ctx.imageSmoothingEnabled = density === 2;
        ctx.fillStyle = '#172b2450';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),id==='sword'?18:16,4,0,0,Math.PI*2);ctx.fill();
        ctx.drawImage(mountImage,m.x*density,m.y*density,m.width*density,m.height*density,Math.round(x-m.pivotX*ratio),Math.round(y-m.pivotY*ratio+floating),m.width*ratio,m.height*ratio);
        const footY = y - (id==='sword' ? (row===0||row===3?20:11) : (row===0?18:row===3?16:12)) + floating;
        if (!root.PixelWardrobe?.ride(ctx,className,riderImage,r,x,footY,row,id==='sword',density))
            ctx.drawImage(riderImage,r.x*density,r.y*density,r.width*density,r.height*density,Math.round(x-r.pivotX),Math.round(footY-48),r.width,48);
        if (id!=='sword' && row===0) {
            // The forward-facing neck is in front of the seated rider's knees.
            const front = Math.floor(m.height*.2);
            ctx.drawImage(mountImage,m.x*density,(m.y+front)*density,m.width*density,(m.height-front)*density,
                Math.round(x-m.pivotX*ratio),Math.round(y-(m.pivotY-front)*ratio+floating),m.width*ratio,(m.height-front)*ratio);
        }
        ctx.restore();
        return true;
    }
    root.PixelMountArt = {ready,draw};
})(window);
