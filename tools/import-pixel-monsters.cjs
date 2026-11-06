'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),preview=path.join(root,'art-source/monsters/special-preview-v1');
const manifest=JSON.parse(fs.readFileSync(path.join(preview,'manifest.json'),'utf8'));
const destination=path.join(root,'assets/battles/monsters-v1');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(manifest.records.length,421);assert.equal(new Set(manifest.records.map(r=>r.id)).size,421);
// Verify every approved file before copying anything into the runtime catalog.
const records=manifest.records.map(r=>{
    assert.match(r.id,/^[a-z0-9-]+$/);assert.equal(r.width,512);assert.equal(r.height,512);
    const source=path.resolve(preview,r.file),bytes=fs.readFileSync(source);assert.equal(hash(bytes),r.sha256,r.id);
    return {id:r.id,name:r.name,groupId:r.groupId,regionId:r.regionId||null,type:r.type,file:'assets/battles/monsters-v1/'+r.id+'.png',width:512,height:512,foot:r.foot,bounds:{left:r.bounds.left,top:r.bounds.top,width:r.bounds.width,height:r.bounds.height},bindings:r.bindings||[],sha256:r.sha256,approvedSource:path.relative(root,source).replaceAll('\\','/')};
});
fs.mkdirSync(destination,{recursive:true});
for(const r of records){const bytes=fs.readFileSync(path.join(root,r.approvedSource)),target=path.join(root,r.file);if(fs.existsSync(target))assert.equal(hash(fs.readFileSync(target)),r.sha256,'Refuse to overwrite a different runtime sprite: '+r.id);else fs.writeFileSync(target,bytes);}
const catalog={version:1,resolutionScale:4,records};
for(const [target,bytes]of [[path.join(destination,'catalog.json'),JSON.stringify(catalog,null,2)+'\n'],[path.join(root,'js/pixel-monster-art-data.js'),'// Approved generated sprites. Rebuild with tools/import-pixel-monsters.cjs.\nwindow.PixelMonsterArtData='+JSON.stringify(catalog)+';\n']]){
    if(fs.existsSync(target))assert.equal(fs.readFileSync(target,'utf8'),bytes,'Refuse to overwrite a different catalog; back it up before importing');else fs.writeFileSync(target,bytes);
}
console.log('PASS imported '+records.length+' approved sprites without changing their bytes');
