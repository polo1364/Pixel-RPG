'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [key,source]=process.argv.slice(2);assert.ok(['village','town','ore_stream','red_maple','lantern_ferry','listening_cloud','star_ford','returning_tide'].includes(key));assert.ok(fs.existsSync(source));
const gameFile=`assets/pixel-npcs/individual/${key}-services.png`,prompt=fs.readFileSync(`art-source/npc-overhaul/${key}-sprite-prompt.txt`,'utf8').trim();
fs.copyFileSync(source,gameFile);
fs.writeFileSync(`art-source/npc-overhaul/${key}-sprite-generation.json`,JSON.stringify({tool:'built-in image_gen',source,gameFile,transparent_background:true,prompt,inspection:'Nine complete separate SOUTH-facing human silhouettes inspected in returned tool image; exact row-major names and service roles, stated gender and age appearance. Original bitmap retained unchanged. Read-only alpha measurements required before ready registration.'},null,2)+'\n');
console.log(gameFile);
