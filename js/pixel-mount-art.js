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
    async function ready(id, className) {
        id = root.PixelMounts.assetId(id);
        const data = await metadata(), actor = root.PixelCharacterArt.get(className);
        if (!data?.mounts[id] || !actor || !data.riders[actor.id]) return false;
        const values = await Promise.all([sprite(data.mounts[id].sheet).loaded, sprite(data.riders[actor.id].sheet).loaded]);
        return values.every(Boolean);
    }
    function draw(ctx, id, className, x, y, facing = 'down', elapsed = 0, moving = false) {
        id = root.PixelMounts.assetId(id);
        const actor = root.PixelCharacterArt.get(className);
        if (!manifest?.mounts[id] || !actor || !manifest.riders[actor.id]) {ready(id,className); return false;}
        const mount = manifest.mounts[id], rider = manifest.riders[actor.id];
        const mountImage = sprite(mount.sheet).image, riderImage = sprite(rider.sheet).image;
        if (!mountImage.complete || !mountImage.naturalWidth || !riderImage.complete || !riderImage.naturalWidth) return false;
        const row = Math.max(0,directions.indexOf(facing));
        const phase = moving ? 1 + Math.floor(Math.max(0,elapsed)*8)%2 : 0;
        const m = mount.frames[row*3+phase], r = rider.frames[(id==='sword'?4:0)+row];
        // Animal/sword and rider share a ground anchor. The rider alone stays 48px tall.
        const ratio = id==='sword' ? .65 : .75;
        const bob = moving && phase === 2 ? -1 : 0;
        const floating = id==='sword' ? -6 + (phase===2?-1:0) : bob;
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#172b2450';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),id==='sword'?18:16,4,0,0,Math.PI*2);ctx.fill();
        ctx.drawImage(mountImage,m.x,m.y,m.width,m.height,Math.round(x-m.pivotX*ratio),Math.round(y-m.pivotY*ratio+floating),m.width*ratio,m.height*ratio);
        const footY = y - (id==='sword' ? (row===0||row===3?20:7) : (row===0?18:row===3?16:12)) + floating;
        ctx.drawImage(riderImage,r.x,r.y,r.width,r.height,Math.round(x-r.pivotX),Math.round(footY-48),r.width,48);
        if (id!=='sword' && row===0) {
            // The forward-facing neck is in front of the seated rider's knees.
            const front = Math.floor(m.height*.2);
            ctx.drawImage(mountImage,m.x,m.y+front,m.width,m.height-front,
                Math.round(x-m.pivotX*ratio),Math.round(y-(m.pivotY-front)*ratio+floating),m.width*ratio,(m.height-front)*ratio);
        }
        ctx.restore();
        return true;
    }
    root.PixelMountArt = {ready,draw};
})(window);
