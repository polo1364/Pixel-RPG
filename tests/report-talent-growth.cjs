'use strict';
// Run after both complete test-talent-growth.cjs batches.
const assert=require('node:assert/strict'),fs=require('node:fs');
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const range=values=>[...new Set([Math.min(...values),Math.max(...values)])].map(fmt).join('–');
const avg=(rows,key)=>fmt(sum(rows,key)/rows.length);
const pct=(a,b)=>(100*a/b).toFixed(1)+'%';
const line=(...cells)=>console.log('| '+cells.join(' | ')+' |');
const table=(...cells)=>{line(...cells);line(...cells.map(()=> '---'))};
const group=(rows,key)=>Object.entries(Object.groupBy(rows,key));
const elements=a=>a.results.filter(r=>r.kind==='elements');
const losses=a=>elements(a).filter(r=>!r.win).length;
const total={};
const economy=process.argv.includes('--economy');
const base=economy?'tmp/talent-cycle':'tmp/talent-growth';
for(const [name,dir] of [['隨機出生',base+'-random'],['固定出生三技',base]]){
    const rows=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(dir+'/'+f,'utf8')));
    assert.equal(rows.length,54);
    const classes=group(rows,a=>a.cls);
    assert.equal(classes.length,9);
    const targets=classes[0][1].map(a=>a.build.join('/'));
    assert.equal(new Set(targets).size,6);
    for(const [,runs] of classes)assert.deepEqual(runs.map(a=>a.build.join('/')),targets);
    for(const a of rows){
        assert.equal(a.controller,'PixelATB');
        assert.equal(a.daily[0].from,1);
        assert.equal(a.results[0].level,1);
        assert.equal(a.codex,75);
        assert.equal(a.cleared,75);
        const wins=elements(a).filter(r=>r.win);
        assert.equal(wins.length,75);
        assert.equal(new Set(wins.map(r=>r.key)).size,75);
        assert.equal(a.tries.reduce((s,n)=>s+n,0),elements(a).length);
        assert.ok(a.results.every(r=>Number.isFinite(r.low)&&r.seconds>0&&r.points===r.level));
        let gold=a.firstGold;
        for(const d of a.daily){
            const fights=a.results.filter(r=>r.day===d.day);
            if(economy){
                assert.ok(a.economy&&a.upgradeLimit===15);
                assert.equal(d.services,d.market.marketSpent+d.forge.reforgeGold+d.pets.petGold);
                assert.equal(d.tower.gold,d.towerGold);
                assert.equal(d.tower.ap,d.towerAp);
                assert.equal(d.tower.wins,d.tower.chests);
                assert.ok(d.stoneReserve>=0&&d.enhance.every(l=>l>=0&&l<=15));
            }
            d.net=d.rewards+d.offline+(d.towerGold||0)-d.spent;
            assert.equal(d.spent,d.gearNet+(d.services||0));
            gold+=d.net;
            assert.equal(d.balance,gold);
            assert.equal(sum(fights,'gold'),d.rewards);
            assert.equal(sum(fights,'cost')-sum(fights,'refund'),d.ap);
            assert.equal(d.wins+d.losses,fights.length);
            assert.equal(wins.filter(r=>r.day<=d.day).length,d.cleared);
            assert.ok(d.level>=d.from&&d.balance>=0&&d.stones>=0&&d.shards>=0);
        }
    }
    const days=rows.flatMap(a=>a.daily),end=rows.map(a=>a.daily.at(-1)),all=rows.flatMap(a=>a.results),e=rows.flatMap(elements);
    const lost=e.filter(r=>!r.win),first=rows.map(a=>elements(a)[0]);
    const towerFights=economy?days.reduce((n,d)=>n+d.tower.wins+d.tower.losses,0):0;
    total[name]={days:days.length,fights:all.length+towerFights,towerFights,attempts:e.length,losses:lost.length};
    console.log('\n## '+name+'\n');
    console.log('共 '+fmt(days.length)+' 個角色日，'+fmt(all.length+towerFights)+' 戰。五行 '+fmt(e.length)+' 場，通關 4,050 場，敗北 '+lost.length+' 場。單層最多挑戰 '+Math.max(...rows.flatMap(a=>a.tries))+' 次。首度進入五行在第 '+range(first.map(x=>x.day))+' 天，通關在第 '+range(end.map(x=>x.day))+' 天，等級 '+range(end.map(x=>x.level))+'。\n');
    console.log('各格依序為通關日／通關等級／五行敗場。欄名為攻擊、防禦、輔助的百點目標。\n');
    table('職業',...targets);
    for(const [cls,runs] of classes)line(cls,...runs.map(a=>[a.daily.length,a.daily.at(-1).level,losses(a)].join('／')));
    console.log('\n### 成長與資源\n');
    table('達到等級','首次達標日','當日累計通關層數');
    for(const lv of [10,30,35,45,55,64]){
        const hit=rows.map(a=>a.daily.find(d=>d.level>=lv));
        line(lv,range(hit.map(d=>d.day)),range(hit.map(d=>d.cleared)));
    }
    if(economy){
        assert.ok(e.some(r=>r.low<r.maxHp/2),'五行全部滿半血以上，需重查開局強度');
        console.log('\n以日末等級分組，列每角色日平均。實戰含勝場加賞，塔另列。強化已扣除賣裝收入，寵物使用材料。\n');
        table('等級','角色日','實耗體力','實戰','塔','離線','強化淨支出','市集','重鑄','淨增加');
        for(const [band,d] of group(days,x=>x.level<35?'1–34':x.level<50?'35–49':x.level<64?'50–63':'64 以上')){
            line(band,d.length,fmt(d.reduce((n,x)=>n+x.ap+x.towerAp+x.forge.forgeAp,0)/d.length),
                avg(d,'rewards'),avg(d,'towerGold'),avg(d,'offline'),avg(d,'gearNet'),avg(d.map(x=>x.market),'marketSpent'),
                avg(d.map(x=>x.forge),'reforgeGold'),avg(d,'net'));
        }
        const cost=sum(days,'spent'),income=cost+sum(days,'net');
        console.log('\n總收入 '+fmt(income)+' 靈石，淨支出 '+fmt(cost)+'（'+pct(cost,income)+'），通關餘額 '+range(end.map(x=>x.balance))+'。\n');
        table('職業','通關餘額範圍','平均每日支出','平均日淨增加','寵物出戰日','鍛造成功','重鑄次數');
        for(const [cls,runs] of classes){
            const d=runs.flatMap(a=>a.daily);
            line(cls,range(runs.map(a=>a.daily.at(-1).balance)),avg(d,'spent'),avg(d,'net'),sum(d.map(x=>x.pets),'petActiveDays'),sum(d.map(x=>x.forge),'forgeSuccess'),sum(d.map(x=>x.forge),'reforges'));
        }
        console.log('');
        const bosses=e.filter(x=>Number(x.key.split('_').at(-1))%5===0);
        console.log('首領戰 '+fmt(bosses.length)+' 場，曾低於半血 '+fmt(bosses.filter(x=>x.low<x.maxHp/2).length)+' 場。\n');
        table('消費或取得項目','54 名角色合計');
        for(const [category,keys] of Object.entries({
            market:{marketBuys:'市集購入件數',materialChests:'開材料箱',reforgeBoxes:'重鑄石匣',supplyBuys:'補給與護符',hpCrystals:'生命結晶',bagExpands:'擴包',cardSalvages:'分解卡牌',cardExchanges:'換卡',cardUps:'升級卡牌',companionUps:'升級旅伴裝備'},
            forge:{forgeAttempts:'鍛造次數',forgeSuccess:'鍛造成功',forgeAp:'鍛造體力',forgeMaterials:'消耗鍛造材料',reforges:'重鑄次數',reforgeShards:'消耗裝備碎片',reforgeStones:'消耗重鑄石',zodiacExchanges:'五行兌換'},
            pets:{petHatched:'孵蛋',petActiveDays:'寵物出戰日',petSalvaged:'回收寵物',petEvolved:'寵物進化',petAwakened:'寵物覺醒',petShardsUsed:'消耗同族碎片'},
            tower:{chests:'塔寶箱',stones:'塔進化石',sources:'塔永恆之源'}
        }))for(const [key,label] of Object.entries(keys))line(label,fmt(sum(days.map(d=>d[category]),key)));
        console.log('\n通關時有寵物的角色 '+end.filter(x=>x.petLevel>0).length+' 名，寵物等級 '+range(end.filter(x=>x.petLevel>0).map(x=>x.petLevel))+'。');
    }else{
        console.log('\n以日末等級分組，金額與體力為每角色日平均。實戰含加賞，淨支出為強化扣除賣裝。\n');
    table('等級','角色日','實耗體力','實戰靈石','其中加賞','離線靈石','離線占比','裝備淨支出','淨增加');
    for(const [band,d] of group(days,x=>x.level<35?'1–34':x.level<50?'35–49':x.level<64?'50–63':'64 以上')){
        const gross=sum(d,'offline')+sum(d,'rewards');
        line(band,d.length,avg(d,'ap'),avg(d,'rewards'),avg(d,'bonus'),avg(d,'offline'),pct(sum(d,'offline'),gross),avg(d,'gearNet'),fmt((gross-sum(d,'gearNet'))/d.length));
    }
    }
    console.log('\n通關時平均持有 '+avg(end,'balance')+' 靈石、'+avg(end,'stones')+' 強化石、'+avg(end,'shards')+' 份五行精華。平均每天強化 '+(sum(days,'upgrades')/days.length).toFixed(1)+' 次。\n');
    table('配點目標','通關時實投攻／防／輔','五行敗場','五行平均秒數','日均靈石淨增加');
    for(const [target,runs] of group(rows,a=>a.build.join('/'))){
        const r=runs.flatMap(elements),d=runs.flatMap(a=>a.daily);
        const spent=['attack','defense','support'].map(tree=>range(runs.map(a=>Object.entries(a.ranks).reduce((n,[id,v])=>n+(id.startsWith(tree+'-')?v:0),0))));
        line(target,spent.join('／'),r.length-675,avg(r,'seconds'),avg(d,'net'));
    }
    console.log('\n### 五行難度\n');
    table('層數','戰鬥數','敗場','戰中曾低於半血','平均秒數','最長秒數');
    for(const [k,r] of group(e,x=>Math.ceil(Number(x.key.split('_').at(-1))/5))){
        line((k*5-4)+'–'+k*5,r.length,r.filter(x=>!x.win).length,pct(r.filter(x=>x.low<x.maxHp/2).length,r.length),avg(r,'seconds'),fmt(Math.max(...r.map(x=>x.seconds))));
    }
    const top=group(lost,x=>x.key).sort((a,b)=>b[1].length-a[1].length).slice(0,5);
    if(top.length)console.log('\n敗場最多的樓層為 '+top.map(([k,r])=>k+'（'+r.length+' 敗）').join('、')+'。');
}
if(process.argv.includes('--paired')){
    console.log('\n## 相同開局的強化對照\n');
    console.log('採隨機組影殺 51/18/31 的種子，九職都抽到相同三技。各跑兩次，分別強化至多 +10 與 +15。兩組都照實消耗強化石與靈石，可能強化失敗及降階。每格列通關日／等級／五行敗場。\n');
    const read=(limit,file)=>JSON.parse(fs.readFileSync('tmp/talent-growth-paired-'+limit+'/'+file,'utf8'));
    const files=fs.readdirSync('tmp/talent-growth-paired-10').filter(f=>f.endsWith('-3.json')).sort();
    assert.equal(files.length,9);
    table('職業','+10','+15','+10 裝備淨支出','+15 裝備淨支出');
    for(const file of files){
        const runs=[read(10,file),read(15,file)];
        for(const a of runs){
            assert.deepEqual(a.skills,['xue-sha-zhan','kai-shan-zhan','lie-yan-jian-qi']);
            assert.equal(a.daily[0].from,1);
            assert.equal(a.codex,75);
            assert.equal(new Set(elements(a).filter(x=>x.win).map(x=>x.key)).size,75);
            assert.equal(a.firstGold+sum(a.daily,'rewards')+sum(a.daily,'offline')-sum(a.daily,'gearNet'),a.daily.at(-1).balance);
        }
        line(runs[0].cls,...runs.map(a=>[a.daily.length,a.daily.at(-1).level,losses(a)].join('／')),...runs.map(a=>fmt(sum(a.daily,'gearNet'))));
    }
}
console.error(total);
