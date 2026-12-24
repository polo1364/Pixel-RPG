'use strict';
// Summarise tmp/talent-full* runs: level 1 to the level cap, then the days after it.
const fs=require('node:fs');
const dirs=(process.argv[2]||'tmp/talent-full,tmp/talent-full-random').split(',');
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const n=v=>Math.round(v).toLocaleString('en-US');
const range=a=>a.length?(Math.min(...a)===Math.max(...a)?String(Math.min(...a)):Math.min(...a)+'–'+Math.max(...a)):'—';
const table=(head,rows)=>console.log(['| '+head.join(' | ')+' |','| '+head.map(()=>'---').join(' | ')+' |',...rows.map(r=>'| '+r.join(' | ')+' |')].join('\n')+'\n');
for(const dir of dirs){
    if(!fs.existsSync(dir))continue;
    const runs=fs.readdirSync(dir).filter(x=>x.endsWith('.json')).map(x=>JSON.parse(fs.readFileSync(dir+'/'+x,'utf8')));
    console.log('## '+dir+'（'+runs.length+' 名角色）\n');
    const classes=[...new Set(runs.map(r=>r.cls))];
    const firstDay=(r,level)=>r.daily.find(d=>d.level>=level)?.day;
    const clearDay=r=>r.daily.find(d=>d.cleared>=75)?.day;
    table(['職業','75 層通關日','100 級日','滿級日','滿級時餘額','滿級後 '+'90 天餘額','結束時強化（最低–最高）','未滿級人數'],classes.map(cls=>{
        const g=runs.filter(r=>r.cls===cls),done=g.filter(r=>r.capDay);
        return [cls,range(g.map(clearDay).filter(Boolean)),range(g.map(r=>firstDay(r,100)).filter(Boolean)),range(done.map(r=>r.capDay)),
            range(done.map(r=>Math.round(r.daily[r.capDay-1].balance/1e4)))+' 萬',range(done.map(r=>Math.round(r.daily.at(-1).balance/1e4)))+' 萬',
            range(g.flatMap(r=>r.daily.at(-1).enhance||[])),String(g.length-done.length)];
    }));
    // Phase table. Post-cap days are split in three 30-day windows.
    const phases=[['1–34',d=>d.level<35],['35–63',d=>d.level<64],['64–99',d=>d.level<100],['100–149',()=>true]];
    const buckets=new Map();
    const put=(key,d)=>{if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(d)};
    for(const r of runs)for(const d of r.daily){
        if(r.capDay&&d.day>r.capDay){const k=Math.min(2,Math.floor((d.day-r.capDay-1)/30));put('滿級後 '+(k*30+1)+'–'+(k*30+30)+' 天',d)}
        else put(phases.find(p=>p[1](d))[0]+' 級',d);
    }
    const col=(list,f)=>n(avg(list.map(f)));
    table(['階段','角色日','體力','實戰','塔','離線','強化淨支出','市集','重鑄','寵物','總收入','總支出','淨增加','勝／敗'],[...buckets].map(([k,list])=>{
        const income=d=>d.rewards+(d.towerGold||0)+d.offline;
        return [k,String(list.length),col(list,d=>d.ap+(d.towerAp||0)),col(list,d=>d.rewards),col(list,d=>d.towerGold||0),col(list,d=>d.offline),
            col(list,d=>d.gearNet),col(list,d=>d.market?.marketSpent||0),col(list,d=>d.forge?.reforgeGold||0),col(list,d=>d.pets?.petGold||0),
            col(list,income),col(list,d=>d.spent),col(list,d=>income(d)-d.spent),
            list.reduce((a,d)=>a+d.wins+(d.tower?.wins||0),0)+'／'+list.reduce((a,d)=>a+d.losses+(d.tower?.losses||0),0)];
    }));
    // Post-cap battles by kind.
    const kinds=new Map();
    for(const r of runs){
        if(!r.capDay)continue;
        for(const x of r.results){
            if(x.day<=r.capDay)continue;
            const key=x.kind==='dungeon'?x.key:x.kind;
            if(!kinds.has(key))kinds.set(key,[]);
            kinds.get(key).push(x);
        }
    }
    table(['滿級後戰鬥','場數','敗場','曾低於半血','平均秒數','平均靈石'],[...kinds].sort().map(([k,list])=>[k,String(list.length),String(list.filter(x=>!x.win).length),
        (100*avg(list.map(x=>Number(x.low<x.maxHp/2)))).toFixed(1)+'%',n(avg(list.map(x=>x.seconds))),n(avg(list.map(x=>x.gold)))]));
    table(['配點','滿級日','滿級後 90 天餘額（萬）','滿級後日均淨增加','滿級後敗場'],[...new Set(runs.map(r=>r.build.join('/')))].map(b=>{
        const g=runs.filter(r=>r.build.join('/')===b&&r.capDay);
        const post=g.flatMap(r=>r.daily.filter(d=>d.day>r.capDay));
        return [b,range(g.map(r=>r.capDay)),range(g.map(r=>Math.round(r.daily.at(-1).balance/1e4))),
            n(avg(post.map(d=>d.rewards+(d.towerGold||0)+d.offline-d.spent))),String(post.reduce((a,d)=>a+d.losses+(d.tower?.losses||0),0))];
    }));
    const el=runs.flatMap(r=>r.results.filter(x=>x.kind==='elements'));
    console.log('五行 '+el.length+' 場，敗 '+el.filter(x=>!x.win).length+' 場；零敗通關 '+runs.filter(r=>!r.results.some(x=>x.kind==='elements'&&!x.win)).length+'／'+runs.length+
        ' 人；第 5、10、15 層首領戰曾低於半血 '+el.filter(x=>/_(5|10|15)$/.test(x.key)&&x.low<x.maxHp/2).length+'／'+el.filter(x=>/_(5|10|15)$/.test(x.key)).length+' 場。\n');
}
