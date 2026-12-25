'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../js/pixel-countdown.js'),T=require('../js/pixel-treasure-system.js');
const now=Date.parse('2026-12-25T10:40:30+08:00'),M=60000;
assert.equal(C.until(now+30000,now),'即將');
assert.equal(C.until(now-M,now),'即將');
assert.equal(C.until(now+5*M,now),'5 分鐘後');
assert.equal(C.until(now+60*M,now),'1 小時後');
assert.equal(C.until(now+59*M+1,now),'1 小時後');
assert.equal(C.until(T.nextReset(T.epoch(now)),now),'1 小時 20 分後');
assert.equal(C.until(now+(71*60+30)*M,now),'2 天 23 小時後');
assert.equal(C.ago(now,now),'剛剛');assert.equal(C.ago(now-59*M,now),'59 分鐘前');
assert.equal(C.ago(now-60*M,now),'1 小時前');assert.equal(C.ago(now-1440*M,now),'1 天前');
assert.equal(C.ago(undefined,now),'先前');
assert.equal(C.nextDay(now),Date.parse('2026-12-26T00:00:00+08:00'));
assert.equal(C.nextDay(C.nextDay(now)),C.nextDay(now)+1440*M);
const js=path.join(__dirname,'../js');
for(const f of fs.readdirSync(js).filter(f=>f.endsWith('.js')))
    assert.doesNotMatch(fs.readFileSync(path.join(js,f),'utf8'),/[台臺]灣時間|Asia\/Taipei/,f+' 不可顯示台灣時間');
for(const f of ['pixel-mounts.js','pixel-pets.js','pixel-journal.js','pixel-treasure.js','pixel-curios.js'])
    assert.doesNotMatch(fs.readFileSync(path.join(js,f),'utf8'),/toLocale(?:Date|Time)String\(|new Date\([^)]*\)\.toLocaleString|到期：\$/,f+' 不可顯示時鐘時間');
console.log('countdown ok');
