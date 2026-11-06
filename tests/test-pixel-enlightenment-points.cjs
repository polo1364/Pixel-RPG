'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const context={window:{}};vm.createContext(context);for(const file of ['cultivation-content.js','cultivation-system.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file),'utf8'),context);
const S=context.window.CultivationSystem,results=[];
function same(p,n,label){assert.equal(p.enlightenment.points,n);assert.equal(p.cultivationSystem.enlightenment.points,n);results.push(label);}
const p={enlightenment:{points:100,paths:{sword:2}},cultivationPoints:44,techniques:{nine_yang:1}};
assert.equal(S.adjustEnlightenmentPoints(p,10).ok,true);same(p,110,'legacy reward migration synchronizes both balances');
assert.equal(p.enlightenment.paths.sword,2);assert.equal(p.cultivationPoints,44);assert.equal(p.techniques.nine_yang,1);results.push('unrelated growth and path level preserved');
S.adjustEnlightenmentPoints(p,-50);same(p,60,'shared spend does not restore canonical balance');
S.adjustEnlightenmentPoints(p,7);same(p,67,'award after spend uses remaining balance');
p.enlightenment.points=70;S.adjustEnlightenmentPoints(p,5);same(p,75,'unmerged legacy award keeps original max merge');
const before=JSON.stringify(p);assert.equal(S.adjustEnlightenmentPoints(p,-76).ok,false);assert.equal(JSON.stringify(p),before);results.push('insufficient spend leaves normalized player unchanged');
for(const value of [NaN,Infinity,'invalid']){assert.equal(S.adjustEnlightenmentPoints(p,value).ok,false);assert.equal(JSON.stringify(p),before);}results.push('invalid deltas cannot change balance');
S.adjustEnlightenmentPoints(p,-75);same(p,0,'exact balance can be spent');
const other={enlightenment:{points:999,paths:{}}};S.adjustEnlightenmentPoints(other,1);same(other,1000,'separate role receives its own points');same(p,0,'separate role does not change first role');
S.adjustEnlightenmentPoints(other,Number.MAX_SAFE_INTEGER);same(other,Number.MAX_SAFE_INTEGER,'normalization cap stays identical in both schemas');
fs.mkdirSync(path.join(__dirname,'../tmp/enlightenment-qa'),{recursive:true});fs.writeFileSync(path.join(__dirname,'../tmp/enlightenment-qa/points.json'),JSON.stringify({checks:results.length,results},null,2));console.log('PASS enlightenment point engine '+results.length);
