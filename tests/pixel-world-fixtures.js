'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8');

// Read the actual production literals; no duplicate dungeon levels, limits or IDs.
function literal(name) {
    const match = new RegExp(`const ${name}\\s*=\\s*`).exec(source);
    if (!match) throw new Error(`Missing production constant: ${name}`);
    const start = match.index + match[0].length;
    let depth = 0, quote = '', escaped = false;
    for (let i = start; i < source.length; i++) {
        const ch = source[i];
        if (quote) {
            if (escaped) escaped = false;
            else if (ch === '\\') escaped = true;
            else if (ch === quote) quote = '';
            continue;
        }
        if (ch === '"' || ch === "'" || ch === '`') {quote = ch; continue;}
        if (ch === '{' || ch === '[') depth++;
        if (ch === '}' || ch === ']') depth--;
        if (depth === 0) return vm.runInNewContext(`(${source.slice(start, i + 1)})`, {}, {timeout: 1000});
    }
    throw new Error(`Unclosed production constant: ${name}`);
}
require('../js/region-world-system.js');
module.exports = {
    sources: {regions: global.RegionWorldSystem.regions, dungeons: literal('DUNGEONS_DATA'),
        timeDungeons: literal('TIME_CYCLE_DUNGEONS'), elements: literal('ZODIAC_DUNGEONS'), classes: Object.keys(literal('CLASSES'))},
    regionUnlockLevel: global.RegionWorldSystem.getRegionUnlockLevel,
};
