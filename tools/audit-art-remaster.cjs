// Compare current assets to the frozen pre-remaster list and signed-off exports.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = 'art-source/art-remaster-v2';
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const baseline = fs.readFileSync('docs/superpowers/plans/2026-12-15-art-remaster.csv','utf8').trim().split(/\r?\n/).slice(1);
const outputs = new Map();
for (const batch of ['', ...fs.readdirSync(root).filter(n=>/^[A-HM]\d+$/.test(n)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))]) {
    const list = path.join(root,batch,'outputs.json');
    if (!fs.existsSync(list)) continue;
    for (const row of JSON.parse(fs.readFileSync(list))) outputs.set(row.file,{...row,batch:batch||'A1'});
}
const seen = new Set(), report = [], totals = {};
function check(batch,scope,file,old) {
    if (seen.has(file)) throw Error('Duplicate '+file);
    seen.add(file);
    const entry=outputs.get(file), current=fs.existsSync(file)?hash(file):null;
    const state=!current?'missing':current===old?'original':entry?.sha256===current?'exported':entry?'drift':'unverified';
    const group=scope==='candidate'?batch:scope;
    const counts=totals[group]??={original:0,exported:0,unverified:0,missing:0,drift:0};
    counts[state]++;
    report.push({batch,scope,file,state,exportBatch:entry?.batch,current});
}
for (const row of baseline) {
    const [,batch,scope,file,,old]=row.match(/^([^,]+),([^,]+),(.+),(\d+),([a-f0-9]{64})$/);
    check(batch,scope,file,old);
}
for (const file of fs.readdirSync('assets',{recursive:true})) {
    const key='assets/'+file.replaceAll('\\','/');
    if (!seen.has(key)&&/\.(png|webp|jpe?g|gif|svg|avif)$/i.test(key)) check('new','added',key,null);
}
fs.mkdirSync('tmp/art-remaster-v2',{recursive:true});
fs.writeFileSync('tmp/art-remaster-v2/audit.json',JSON.stringify(report,null,2)+'\n');
console.table(totals);
if(report.some(r=>r.state==='drift'||r.state==='missing'))process.exitCode=1;
