'use strict';
// Import the existing full-size artwork without resizing or changing its pixels.
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {catalog} = require('../js/pixel-character-art.js');
const output = path.resolve(__dirname, '../assets/pixel-characters');
(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        await page.goto('http://127.0.0.1:8322');
        const report = [];
        for (const art of Object.values(catalog)) {
            const source = `assets/pixel-characters/source/${art.id}${art.id === 'cloud' ? '-v2' : ''}.png`;
            const result = await page.evaluate(async source => {
                const img = new Image(); img.src = source; await img.decode();
                const input = document.createElement('canvas'); input.width = img.width; input.height = img.height;
                const ctx = input.getContext('2d'); ctx.drawImage(img, 0, 0);
                const data = ctx.getImageData(0, 0, img.width, img.height).data;
                const alpha = (x,y) => data[(y * img.width + x) * 4 + 3];
                const bands = []; let start = -1;
                for (let y = 0; y < img.height; y++) {
                    let count = 0;
                    for (let x = 0; x < img.width; x++) if (alpha(x,y) >= 128) count++;
                    if (count > 10 && start < 0) start = y;
                    if ((count <= 10 || y === img.height - 1) && start >= 0) {
                        if (y - start > 10) bands.push([start,y]); start = -1;
                    }
                }
                if (bands.length !== 5) throw new Error(source + ': unexpected portrait/animation layout');
                // Use the same portrait band and body bounds as the existing importer.
                // Some sources have faint glow across the gap between illustration rows.
                let left = img.width, right = -1, top = bands[0][1], bottom = -1;
                for (let y = bands[0][0]; y < bands[0][1]; y++) for (let x = 0; x < img.width; x++) if (alpha(x,y) >= 128) {
                    left = Math.min(left,x); right = Math.max(right,x); top = Math.min(top,y); bottom = Math.max(bottom,y);
                }
                const crop = [left,top,right-left+1,bottom-top+1], padding = 4;
                const portrait = document.createElement('canvas');
                portrait.width = crop[2] + padding * 2; portrait.height = crop[3] + padding * 2;
                portrait.getContext('2d').drawImage(img, ...crop, padding, padding, crop[2], crop[3]);
                return {crop, padding, width:portrait.width, height:portrait.height, png:portrait.toDataURL().split(',')[1]};
            }, source);
            const file = `assets/pixel-characters/${art.id}-creation.png`;
            fs.writeFileSync(path.join(output, `${art.id}-creation.png`), Buffer.from(result.png,'base64'));
            const {png, ...details} = result; report.push({id:art.id, source, file, ...details});
        }
        fs.writeFileSync(path.join(output,'creation-portraits.json'), JSON.stringify(report,null,2) + '\n');
        console.log('Exported ' + report.length + ' full-resolution creation portraits');
    } finally {await browser.close();}
})().catch(error => {console.error(error); process.exitCode = 1;});
