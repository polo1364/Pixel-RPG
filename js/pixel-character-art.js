(function (root) {
    'use strict';
    const names = ['護法真君', '狂戰真君', '影殺真君', '道法真君', '鐵壁真君', '劍仙真君', '鏈甲真君', '靈智真君', '雲霄真君'];
    const ids = ['guardian', 'berserker', 'shadow', 'dao', 'iron', 'sword', 'chain', 'spirit', 'cloud'];
    const completeWalkIds = new Set(ids);
    const catalog = Object.fromEntries(names.map((name, i) => [name, Object.freeze({
        id: ids[i], name, portrait: `assets/pixel-characters/${ids[i]}-portrait.png`,
        creationPortrait: `assets/pixel-characters/${ids[i]}-creation.png`,
        sheet: `assets/pixel-characters/${ids[i]}-walk.png`, frameSize: 64, footX: 32, footY: 56,
        columns: completeWalkIds.has(ids[i]) ? 5 : 4,
        walkCycle: Object.freeze(completeWalkIds.has(ids[i]) ? [1, 2, 3, 4] : [1, 2, 3, 2]),
    })]));
    const directions = ['down', 'left', 'right', 'up'];
    const images = new Map();
    const measurements = new WeakMap();
    const figureHeight = 48;
    function get(name) { return catalog[name] || null; }
    function frame(facing, elapsed, moving, name = names[0]) {
        const cycle = get(name)?.walkCycle || catalog[names[0]].walkCycle;
        return {row: Math.max(0, directions.indexOf(facing)), column: moving ? cycle[Math.floor(Math.max(0, elapsed) * 10) % cycle.length] : 0};
    }
    function sprite(name) {
        const art = get(name);
        if (!art || typeof Image === 'undefined') return null;
        if (!images.has(name)) { const img = new Image(); img.src = art.sheet; images.set(name, img); }
        return images.get(name);
    }
    function draw(ctx, name, x, y, facing = 'down', elapsed = 0, moving = false, scale = 1) {
        const art = get(name), img = sprite(name);
        if (!art || !img?.complete || !img.naturalWidth) { if (img) root.PixelImageGate?.need(img); return false; }
        const cell = frame(facing, elapsed, moving, name);
        if (scale === 1 && root.PixelActorStyle?.drawDetailed?.(ctx, art.sheet, cell.column, cell.row, x, y, figureHeight)) return true;
        let bounds = measurements.get(img);
        if (!bounds) {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
            const sample = canvas.getContext('2d'); sample.drawImage(img, 0, 0);
            const pixels = sample.getImageData(0, 0, canvas.width, canvas.height).data;
            bounds = [];
            for (let row = 0; row < directions.length; row++) for (let column = 0; column < art.columns; column++) {
                let left = 64, top = 64, right = -1, bottom = -1;
                for (let py = 0; py < 64; py++) for (let px = 0; px < 64; px++) {
                    if (pixels[((row * 64 + py) * canvas.width + column * 64 + px) * 4 + 3] === 0) continue;
                    left = Math.min(left, px); right = Math.max(right, px);
                    top = Math.min(top, py); bottom = Math.max(bottom, py);
                }
                bounds.push(right < left ? null : {x:left, y:top, width:right-left+1, height:bottom-top+1});
            }
            measurements.set(img, bounds);
        }
        const box = bounds[cell.row * art.columns + cell.column];
        if (!box) return false;
        // Whole poses share one visible height. Preserve aspect ratio and the atlas's
        // horizontal foot anchor; transparent padding must not enlarge a walking pose.
        const height = figureHeight * scale, ratio = height / box.height;
        ctx.imageSmoothingEnabled=true;
        // On the map the player shares the NPC treatment; the outline stays inside the 48px height.
        const style = scale === 1 && typeof root !== 'undefined' && root.PixelActorStyle, inner = (height - 2) / box.height;
        const styled = style && style.render(img, cell.column * 64 + box.x, cell.row * 64 + box.y, box.width, box.height, inner);
        if (styled) {
            ctx.drawImage(styled, Math.round(x - (art.footX - box.x) * inner) - style.MARGIN, Math.round(y - height + 1) - style.MARGIN);
            return true;
        }
        ctx.drawImage(img, cell.column * 64 + box.x, cell.row * 64 + box.y, box.width, box.height,
            Math.round(x - (art.footX - box.x) * ratio), Math.round(y - height), box.width * ratio, height);
        return true;
    }
    const api = {catalog: Object.freeze(catalog), directions, figureHeight, get, frame, sprite, draw};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelCharacterArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
