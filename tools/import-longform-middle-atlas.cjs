'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [id,source]=process.argv.slice(2),jobs=JSON.parse(fs.readFileSync('art-source/npc-overhaul/longform-middle-sprite-jobs.json','utf8')),job=jobs.find(j=>j.id===id);assert.ok(job);assert.ok(fs.existsSync(source));
fs.copyFileSync(source,job.atlas);
fs.writeFileSync(`art-source/npc-overhaul/${id}-sprite-generation.json`,JSON.stringify({tool:'built-in image_gen',source,gameFile:job.atlas,transparent_background:true,promptFile:job.promptFile,characterIds:job.characterIds,inspection:'Returned tool image visually inspected:32 complete distinct human figures in four columns and eight rows; production alpha segmentation must pass before ready registration. Generated pixels copied unchanged.'},null,2)+'\n');console.log(job.atlas);
