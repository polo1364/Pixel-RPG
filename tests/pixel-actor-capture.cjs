'use strict';
// Actors reach the map as pre-styled canvases, so the source rectangle is seen at PixelActorStyle.render
// and the placement at drawImage. Run installActorCapture in the page, then pair them with actorCapture(ctx).
function installActorCapture() {
    if (window.actorCapture) return;
    const style = PixelActorStyle, render = style.render;
    let last = null;
    style.render = function (image, sx, sy, sw, sh, ratio) {
        const canvas = render.call(this, image, sx, sy, sw, sh, ratio);
        last = canvas && {image, src: [sx, sy, sw, sh], ratio, canvas};
        return canvas;
    };
    window.actorBounds = canvas => {
        const {width, height} = canvas, data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
        let left = width, right = -1, top = height, bottom = -1;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] >= 128) {
            left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
        return {width: right - left + 1, height: bottom - top + 1, left, top, bottom};
    };
    window.actorCapture = ctx => {
        const calls = [], native = ctx.drawImage.bind(ctx);
        ctx.drawImage = (image, ...args) => {
            if (last && image === last.canvas && args.length === 2) {
                const bounds = actorBounds(image);
                calls.push({image: last.image, src: last.src, ratio: last.ratio, bounds, footRow: args[1] + bounds.bottom});
            }
            native(image, ...args);
        };
        return calls;
    };
}
module.exports = {installActorCapture};
