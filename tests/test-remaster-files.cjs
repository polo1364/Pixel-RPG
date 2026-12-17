'use strict';
// Complete release pass. Run without --partial after installing every batch.
const assert=require('node:assert/strict'),fs=require('node:fs'),sharp=require('sharp');
const {execFileSync}=require('node:child_process');
const dir='tmp/art-remaster-v2/',partial=process.argv.includes('--partial');
execFileSync(process.execPath,['tools/audit-art-remaster.cjs'],{stdio:'inherit'});
const report=JSON.parse(fs.readFileSync(dir+'audit.json'));
const pending=report.filter(r=>r.scope!=='excluded'&&r.state!=='exported');
const images=report.filter(r=>r.state==='exported'&&!r.file.endsWith('.mp4'));
async function run(){
 const errors=[],details=[];
 let index=0;
 async function worker(){
    while(index<images.length){
        const {file,exportBatch}=images[index++];
        try{
            const img=sharp(file,{failOn:'warning'});
            const {width,height,hasAlpha}=await img.metadata();
            assert(width>0&&height>0);
            const {data}=await img.ensureAlpha().raw().toBuffer({resolveWithObject:true});
            let visible=false,clear=false;
            for(let j=3;j<data.length&&!(visible&&clear);j+=4){
                visible||=data[j]>8;clear||=!data[j];
            }
            assert(visible,'entirely transparent');
            if(/\/atb\/(motion-|poses-)|\/pixel-npcs\/|\/battles\/monsters-v1\//.test(file))assert(clear,'missing cutout');
            details.push({file,batch:exportBatch,width,height,hasAlpha,clear});
        }catch(e){errors.push({file,error:e.message})}
    }
 }
 await Promise.all(Array.from({length:4},worker));
 fs.writeFileSync(dir+'decode.json',JSON.stringify({errors,pending:pending.map(r=>r.file),details:details.sort((a,b)=>a.file.localeCompare(b.file))},null,1));
 console.log('Decoded',details.length,'errors',errors.length,'pending',pending.length);
 assert.deepEqual(errors.slice(0,8),[]);
 if(!partial)assert.deepEqual(pending.slice(0,8),[]);
}
run().catch(e=>{console.error(e);process.exitCode=1});
