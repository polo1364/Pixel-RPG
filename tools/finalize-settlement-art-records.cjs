'use strict';
const fs=require('node:fs');
const file='art-source/npc-overhaul/people.json',roster=JSON.parse(fs.readFileSync(file,'utf8'));
const trainer=roster.people.find(p=>p.aliases.includes('trainer'));
trainer.presentation={gender:'male',age:'adult',visual:'成年男性演武教頭；細眉、黑髮小頂髻，靛藍外袍、象牙色內襟與藍束帶，深色布鞋。身形清瘦端正，腰間攜竹製教習簡，未持武器。',source:'service art production brief and inspected generated Qinghe atlas'};
fs.writeFileSync(file,JSON.stringify(roster,null,2)+'\n');
for(const key of ['village','town','ore_stream','red_maple','lantern_ferry','listening_cloud','star_ford','returning_tide']){
 const f=`art-source/npc-overhaul/${key}-sprite-generation.json`,r=JSON.parse(fs.readFileSync(f,'utf8'));
 if(key==='town')r.spacingRepair={tool:'built-in image_gen edit',reference:'C:/Users/User/.codex/generated_images/01a116ab-aa5b-7ec2-85dd-de46c67640ef/exec-9871d679-9bcd-4090-8e99-c44bfbef46bd.png',instruction:'Preserve exact nine characters and row-major order; reduce whole figures to 70% of cell height and generous transparent gaps so hats and feet do not touch. Genuine transparent RGBA; no other changes.'};
 if(key!=='village'&&key!=='town')r.additionalDirection={occupancy:key==='ore_stream'?'70% cell height, at least 10% transparency above and below':'65% cell height, at least 12% transparency above and below',identityClarification:key==='lantern_ferry'?'盧婆 elderly female with gray hair':key==='listening_cloud'?'程舟 adult male traveling merchant with herb supplies':key==='star_ford'?'溫夜 adult male innkeeper':key==='returning_tide'?'寧岸 adult male, 陸汐 adult female, both half tied short hair':null};
 fs.writeFileSync(f,JSON.stringify(r,null,2)+'\n');
}
console.log('Production directions and trainer appearance synchronized; no voice fields altered.');
