'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {roles}=require('../tmp/party-matrix/catalog.json');
const lines=fs.readFileSync('tmp/party-85824.csv','utf8').trim().split(/\r?\n/);
const header=lines.shift().split(',').slice(0,16);
const summary={total:0,victory:0,defeat:0,actions:0,longest:0,withDots:0,withShields:0,withRecast:0,issues:0,roles:{}};
const results=new Map();
for(const role of roles){
 const counts=summary.roles[role]={matrix:0,sets:0,victory:0,defeat:0};
 for(const line of fs.readFileSync('tmp/party-full/'+role+'.jsonl','utf8').trim().split('\n')){
  const row=JSON.parse(line),group=row[0]?'sets':'matrix',id=[group,row[1],role].join(',');
  assert.ok(!results.has(id),id);
  assert.ok(['victory','defeat'].includes(row[2]),id+' '+row[3]);
  assert.equal(row.length,16);
  results.set(id,row);
  counts[group]++;counts[row[2]]++;summary.total++;summary[row[2]]++;
  summary.actions+=row[3];summary.longest=Math.max(summary.longest,row[3]);
  if(row[7])summary.withDots++;
  if(row[10])summary.withShields++;
  if(row[5]>=2)summary.withRecast++;
  if(row[15])summary.issues++;
 }
}
assert.equal(summary.total,85824);
assert.equal(lines.length,85824);
const csv=[header.join(',')+',勝負,總行動含末擊,玩家行動不含末擊,主動施放不含末擊,絕招不含末擊,有持傷行動不含末擊,最高灼傷層,最高中毒層,有盾行動不含末擊,有寵盾行動不含末擊,金幣增量,經驗增量,結算後生命,檢查'];
for(const line of lines){
 const fields=line.split(',');
 assert.equal(fields.length,24);
 const id=fields.slice(0,3).join(','),r=results.get(id);
 assert.ok(r,id);results.delete(id);
 csv.push([...fields.slice(0,16),r[2]==='victory'?'勝':'敗',...r.slice(3,15),r[15]||'通過'].join(','));
}
assert.equal(results.size,0);
fs.writeFileSync('tmp/party-full-85824.csv','\uFEFF'+csv.join('\r\n')+'\r\n');
fs.writeFileSync('tmp/party-full-summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(summary);
assert.equal(summary.issues,0);
