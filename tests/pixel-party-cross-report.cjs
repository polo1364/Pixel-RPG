'use strict';
// Safe to read mid-run. Only count complete records available at read time.
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir='tmp/party-cross/';
const {roles,roster,revision}=JSON.parse(fs.readFileSync(dir+'plan.json'));
const status=JSON.parse(fs.readFileSync(dir+'status.json'));
const stats=roster.map(target=>({target,wins:0,losses:0,issues:0,actions:0}));
const original=new Set(fs.readFileSync('tmp/party-85824.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>line.split(',').slice(0,3).join(',')));
assert.equal(original.size,85824);
const failures=[];
let done=0,complete=0;
for(const [idx,role] of roles.entries()){
 const file=dir+idx+'.bin',b=fs.existsSync(file)?fs.readFileSync(file):Buffer.alloc(0);
 const rows=['matrix','sets'].flatMap(group=>require('../tmp/party-'+group+'/'+role+'.json').map(r=>[group,r[0],role]));
 for(const row of rows)assert.ok(original.delete(row.join(',')));
 const length=Math.floor(b.length/8);
 assert.ok(length<=rows.length*roster.length);
 complete+=Math.floor(length/roster.length);
 for(let i=0;i<length;i++){
  const code=b[i*8],target=stats[i%roster.length],acts=b.readUInt16LE(i*8+2);
  assert.ok([1,2,129,130].includes(code)&&acts>0);
  if(code&128){
   target.issues++;
   failures.push({loadout:rows[Math.floor(i/roster.length)],target:target.target,seed:(0xa31719b9+Math.imul(idx*4000000+i,0x9e3779b1))>>>0});
  }
  if(code&1)target.wins++;else target.losses++;
  target.actions+=acts;done++;
 }
}
assert.equal(original.size,0);
const csv=['目標,已結算,勝利,敗北,異常,行動數,未完成'];
for(const {target,wins,losses,issues,actions} of stats){
 const n=wins+losses;
 assert.ok(n<=85824);
 csv.push([target.join('/'),n,wins,losses,issues,actions,85824-n].join(','));
}
const report={revision,asOf:new Date(),done,complete,remaining:85824*stats.length-done,failures};
fs.writeFileSync(dir+'coverage.csv','\uFEFF'+csv.join('\r\n')+'\r\n');
fs.writeFileSync(dir+'coverage.json',JSON.stringify(report,null,2));
console.log({...report,failures:failures.length});
if(status.state==='passed'){assert.equal(report.remaining,0);assert.equal(failures.length,0)}
if(failures.length)process.exitCode=1;
