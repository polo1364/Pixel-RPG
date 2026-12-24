'use strict';
// Print the measured tables, without replacing the interpretation in the report.
const assert=require('node:assert/strict');
require('../js/class-talent-data.js');
const samples=Object.keys(ClassTalentData.classes).map(cls=>require('../tmp/talent-long/'+cls+'.json'));
const labels=samples[0].builds.map(target=>target.join('/'));
const kinds={field:'野外',dungeon:'魔尊仙府',tower:'固定塔怪',adaptive:'動態塔怪'};
const all=samples.flatMap(({cls,rows})=>rows.map(r=>({...r,cls})));
assert.equal(all.length,39960);
const primary=all.filter(r=>r.profile===undefined);
const live=rows=>rows.filter(r=>r.kind!=='tower');
const base=live(primary);
const group=(rows,n)=>rows.filter(r=>r.build===n);
const total=(rows,key)=>rows.reduce((s,r)=>s+r[key],0);
const rate=rows=>100*total(rows,'win')/rows.length;
const percent=n=>n.toFixed(1)+'%';
const wins=rows=>rows.filter(r=>r.win);
const time=rows=>rows.length?(total(rows,'seconds')/rows.length).toFixed(1):'—';
function cell(rows){
    return percent(rate(rows))+' / '+time(wins(rows));
}
function table(columns,rows){
    const write=cells=>console.log('| '+cells.join(' | ')+' |');
    write(columns);write(columns.map((_,i)=>i?'---:':'---'));
    rows.forEach(write);
    console.log('');
}
const label=cls=>cls.slice(0,-2);
const six=labels.slice(0,7);
const compare=rows=>six.map((_,n)=>cell(group(rows,n)));
console.log('## 九職業勝率與平均勝場秒數\n');
table(['職業',...six],samples.map(({cls})=>[label(cls),...compare(base.filter(r=>r.cls===cls))]));
console.log('## 分場景對照\n');
table(['場景',...six],Object.entries(kinds).map(([kind,name])=>[name,...compare(primary.filter(r=>r.kind===kind))]));
console.log('## 等級與裝備階段\n');
table(['等級',...six],[100,125,150].map(level=>[level,...compare(base.filter(r=>r.level===level))]));
console.log('## 同敵人、同日、同職業配對\n');
const key=r=>[r.cls,r.day,r.kind].join('/');
const fixed=primary.filter(r=>r.kind!=='adaptive');
const control=new Map(group(fixed,0).map(r=>[key(r),r]));
table(['配點','場數','敗轉勝','勝轉敗','共同勝場','共同勝場省時','勝場剩餘氣血','絕招次數','主動技次數'],six.map((text,i)=>{
    const g=group(fixed,i),won=wins(g),paired=won.filter(r=>control.get(key(r)).win);
    const previous=total(paired.map(r=>control.get(key(r))),'seconds');
    return [text,g.length,won.length-paired.length,g.filter(r=>!r.win&&control.get(key(r)).win).length,
        paired.length,percent(100*(1-total(paired,'seconds')/previous)),percent(100*total(won,'left')/won.length),total(g,'ult'),total(g,'casts')];
}));
console.log('## 分歧方向\n');
table(['第一組／第二組',...six.slice(1)],['左／左','右／左','左／右','右／右'].map((text,mask)=>{
    const g=base.filter(r=>r.mask===mask);
    return [text,...six.slice(1).map((_,i)=>cell(group(g,i+1)))];
}));
console.log('## 主動技數量對照\n');
table(['主動技數量','零投入','51/49/0','30/0/70'],[0,1,2,3].map(profile=>{
    const rows=live(all.filter(r=>r.profile===profile));
    return [profile,...[0,7,3].map(n=>cell(group(rows,n)))];
}));
console.log('## 各職業分場景明細\n');
for(const {cls} of samples){
    console.log('### '+cls+'\n');
    const rows=primary.filter(r=>r.cls===cls);
    table(['配點',...Object.values(kinds),'勝場剩餘氣血','每百場絕招'],six.map((text,i)=>{
        const g=group(rows,i),w=wins(live(g));
        return [text,...Object.keys(kinds).map(k=>cell(g.filter(r=>r.kind===k))),
            percent(100*total(w,'left')/w.length),(100*total(live(g),'ult')/live(g).length).toFixed(1)];
    }));
}
