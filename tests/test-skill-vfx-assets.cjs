'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const {build,ROOT}=require('../tools/build-skill-vfx-catalog.cjs');
let checks=0;function check(value,label){assert.ok(value,label);checks++;}
(async()=>{
    const catalog=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/battles/skill-preview/catalog.json'))),fresh=build();
    assert.deepEqual(catalog.summary,fresh.summary);checks++;
    assert.deepEqual(catalog.effects,JSON.parse(JSON.stringify(fresh.effects)));checks++;
    check(catalog.summary.skillDefinitions===473,'473 current skill definitions');check(catalog.summary.normalDefinitions===252,'252 identity-specific normal attacks');
    check(catalog.effects.length===1109,'all 1109 variants');check(new Set(catalog.effects.map(e=>e.key)).size===1109,'unique effect IDs');
    check(new Set(catalog.effects.map(e=>e.atlas)).size===1109,'no atlas filename hash collisions');
    for(const owner of ['fortress_golem','genesis_core'])check(catalog.effects.find(e=>e.key==='pet/'+owner+'/1')?.target==='player','pet shield preview protects player '+owner);
    const release=catalog.effects.find(e=>e.key==='companion/dragon/1');
    for(const [x,y]of [[1536,1536],[2032,1536],[1536,2032],[2032,2032]]){
        const pixels=await sharp(path.join(ROOT,release.atlas)).extract({left:x,top:y,width:16,height:16}).ensureAlpha().raw().toBuffer();
        check(pixels.every((v,i)=>i%4!==3||v===0),'rotated release does not leave a full-canvas glow tint '+x+','+y);
    }
    for(const def of catalog.definitions){const variants=catalog.effects.filter(e=>e.definitionKey===def.key);check(variants.length===(['active','passive'].includes(def.category)?9:1),'complete variants '+def.key);}
    const record=JSON.parse(fs.readFileSync(path.join(ROOT,'art-source/skill-vfx/generation-record.json')));check(record.entries.length===12,'12 generated source sheets with provenance');
    for(const family of catalog.families){const entry=record.entries.find(e=>e.name===family);check(entry&&entry.prompt&&fs.existsSync(path.join(ROOT,entry.workspaceSource)),'retained generated source '+family);const meta=await sharp(path.join(ROOT,entry.normalized)).metadata();check(meta.hasAlpha&&meta.width===2048&&meta.height===2048,'normalized transparent source '+family);}
    const hashes=new Map(),sizes=[];
    for(const e of catalog.effects){
        const file=path.join(ROOT,e.atlas),bytes=fs.readFileSync(file),meta=await sharp(bytes).metadata();
        check(meta.width===2048&&meta.height===2048&&meta.hasAlpha,'16 transparent 512px frames '+e.key);
        const corner=await sharp(bytes).extract({left:0,top:0,width:16,height:16}).ensureAlpha().raw().toBuffer();check(corner.every((v,i)=>i%4!==3||v===0),'transparent outer corner '+e.key);
        const hash=crypto.createHash('sha256').update(bytes).digest('hex');check(!hashes.has(hash),'independent exported animation '+e.key);hashes.set(hash,e.key);
        const thumb=await sharp(path.join(ROOT,e.thumbnail)).metadata();check(thumb.width===128&&thumb.height===128&&thumb.hasAlpha,'small transparent thumbnail '+e.key);
        sizes.push(bytes.length);
    }
    const report={checks,summary:catalog.summary,totalBytes:sizes.reduce((a,b)=>a+b,0),largestAtlasBytes:Math.max(...sizes),uniqueAtlasHashes:hashes.size,provenanceSources:12};
    fs.mkdirSync(path.join(ROOT,'tmp/skill-vfx-qa'),{recursive:true});fs.writeFileSync(path.join(ROOT,'tmp/skill-vfx-qa/assets.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS skill VFX assets '+checks+' checks; '+hashes.size+' unique animations');
})().catch(error=>{console.error(error);process.exitCode=1;});
