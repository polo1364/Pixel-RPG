'use strict';
// Continuous calendar simulation. Dungeon consumption is an explicit fixture;
// resets, equipment draws, mount transitions, treasure generation and save/load
// use the production implementations. No battle victories are synthesized here.
process.env.TZ = 'Asia/Taipei';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {bootProductionGame} = require('../tmp/game-recalculate-harness.js');
const T = require('../js/pixel-treasure-system.js');
const D = require('../js/pixel-world-data.js');
const N = require('../js/pixel-npc-data.js');
const M = require('../js/pixel-mounts.js');
const Slots = require('../js/pixel-save-slots.js');
const GeneralShop = require('../js/general-shop-items.js');
const {sources} = require('./pixel-world-fixtures.js');
const out = path.resolve(__dirname, '../tmp/year-simulation/calendar');
fs.mkdirSync(out, {recursive:true});
const clone = value => JSON.parse(JSON.stringify(value));
const finiteNumbers = value => typeof value==='number' ? Number.isFinite(value) :
    value && typeof value==='object' ? Object.values(value).every(finiteNumbers) : true;
const DAY = 86400000, start = Date.parse('2027-02-01T00:00:00+08:00'), days = 400;
const sourceHashes=Object.fromEntries(['js/game.js','js/pixel-treasure-system.js','js/pixel-mounts.js','js/pixel-npc-data.js'].map(file=>
    [file,crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'..',file))).digest('hex')]));
let now = start;
class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
}
const h = bootProductionGame();
h.context.Date = Clock;
const gamblerElements = new Map(['free-roll-info','free-roll-cooldown','free-roll-timer','gamble-btn','slot-machine',
    'gambler-fragments','gambler-total-rolls','gambler-total-fragments','gambler-fine-count','gambler-rare-count',
    'gambler-epic-count','gambler-legendary-count','gambler-mythic-count','gambler-affix-count','shop-shards-display'].map(id=>[id,
    {style:{},classList:{toggle(){}},setAttribute(){},textContent:'',innerHTML:'',disabled:false}]));
const getElementById=h.context.document.getElementById.bind(h.context.document);
h.context.document.getElementById=id=>gamblerElements.get(id)||getElementById(id);
// UI painting is outside this VM calendar test; storage remains fixture-local.
vm.runInContext(`updateUI=()=>{};playSound=()=>{};addLog=()=>{};updateDailyQuestsUI=()=>{};
    globalThis.yearCalendar={checkDungeonDailyReset,getDungeonRecord,getGamblerQuote,performGamble,
        checkDailyQuestReset,buyGeneralItem,buySpecialItem,DUNGEONS_DATA,TIME_CYCLE_DUNGEONS};`,h.context);
const A = h.context.yearCalendar, catalog = D.createCatalog(sources);
const messages=[];h.api.setLogSink((type,message)=>messages.push(String(message)));
const outdoor = catalog.entries.filter(e => ['town','village','region'].includes(e.kind) && !e.chronicle);
const maps = outdoor.map(e => D.makeMap(e,catalog));
const report = {method:'Production VM plus imported production modules; nine independent persistent states, 400 Taiwan calendar days, four six-hour checkpoints per day; daily dungeon consumption is a fixture, not a battle claim.',
    fixtures:{timezone:'Asia/Taipei',equipmentRngSeed:20270201,inventoryCapacity:1000,
        inventoryPurpose:'Retain all 134 generated items for calendar-ledger checks; this is not a claim of a legitimate 1000-slot upgrade.',
        dailyDungeonConsumption:'Pre-consumed daily limits and permanent achievement receipts; production resets are tested, not battle completion.'},
    start:new Date(start).toISOString(), end:new Date(start+days*DAY).toISOString(), daysPerClass:days,
    checks:0,errors:[],classes:[],boundaries:[],sourceHashes};
function check(value,label) { report.checks++; assert.ok(value,label); }
function section(name,run) { try { run(); } catch(error) { report.errors.push({name,error:error.stack}); } }
function createState(name,index) {
    const s = clone(h.initialState);s.player.class=name;s.player.name='年曆模擬'+index;s.player.shards=0;s.maxInventory=1000;
    s.dungeons={records:{}};s.timeCycleDungeons={records:{}};
    for(const [id,d] of Object.entries(A.DUNGEONS_DATA)) for(const [difficulty,rules] of Object.entries(d.difficulties))
        s.dungeons.records[id+'_'+difficulty]={cleared:true,dailyCount:rules.dailyLimit,totalCount:41,bestTime:12,lastReset:start};
    for(const id of Object.keys(A.TIME_CYCLE_DUNGEONS)) s.timeCycleDungeons.records[id]={dailyCount:1,totalCount:23,cleared:true,lastReset:start};
    s.endlessMode={...s.endlessMode,highestFloor:100,checkpoint:91,lastReset:start,dailyEntered:true,todayFailed:true,lastEntryDate:'2027-02-01'};
    s.pixelMounts=M.grantStarterTrial(s,M.trialCatalog[index%3].id,start).value;
    s.pixelMounts=M.transition(s,'select',M.trialCatalog[index%3].id,[],start).value;
    s.pixelMounts=M.transition(s,'ride',null,[],start).value;
    return s;
}
function consume(s) {
    for(const [id,d] of Object.entries(A.DUNGEONS_DATA)) for(const [difficulty,rules] of Object.entries(d.difficulties)) s.dungeons.records[id+'_'+difficulty].dailyCount=rules.dailyLimit;
    for(const record of Object.values(s.timeCycleDungeons.records)) record.dailyCount=1;
    s.endlessMode.dailyEntered=true;s.endlessMode.todayFailed=true;
}
for(const [index,name] of (process.argv.includes('--boundaries-only')?[]:Slots.names).entries()) section(name,()=>{
    now=start;let s=createState(name,index);h.api.setState(s);
    let seed=20270201+index;h.context.Math=Object.create(Math);
    h.context.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const visited=new Set(), epochs=new Set();let draws=0,placements=0;
    for(let day=0;day<days;day++) {
        for(const hour of [0,6,12,18]) {
            now=start+day*DAY+hour*3600000;
            A.checkDungeonDailyReset();
            for(const record of Object.values(s.dungeons.records)) {
                check(record.totalCount===41&&record.bestTime===12&&record.cleared, name+' permanent dungeon results');
                if(day>0&&hour===0)check(record.dailyCount===0,name+' dungeon resets at midnight');
                else check(record.dailyCount>0,name+' consumed dungeon allowance stays consumed');
            }
            for(const record of Object.values(s.timeCycleDungeons.records)) {
                check(record.totalCount===23&&record.cleared,name+' permanent time results');
                check(record.dailyCount===(day>0&&hour===0?0:1),name+' time daily allowance');
            }
            check(s.endlessMode.highestFloor===100&&s.endlessMode.checkpoint===91,name+' tower progress preserved');
            check(s.endlessMode.dailyEntered===!(day>0&&hour===0)&&s.endlessMode.todayFailed===!(day>0&&hour===0),name+' tower daily flags');
            if(hour===0)consume(s);
            const afterReset=JSON.stringify([s.dungeons,s.timeCycleDungeons,s.endlessMode]);
            A.checkDungeonDailyReset();check(JSON.stringify([s.dungeons,s.timeCycleDungeons,s.endlessMode])===afterReset,name+' repeat reset no renewed quota');
            const visit=N.curiosVisit(catalog,now);visited.add(visit.mapId);
            check(outdoor.some(e=>e.id===visit.mapId)&&visit.nextReset===start+(day+1)*DAY,name+' roaming destination and next midnight');
            check(JSON.stringify(N.curiosVisit(catalog,now))===JSON.stringify(N.curiosVisit(catalog,now+1)),name+' stable roaming within day');
            const treasure=T.ensure(s,now,'year-calendar-'+index).state;epochs.add(treasure.epoch);
            check(treasure.epoch===T.epoch(now)&&T.nextReset(treasure.epoch)===now+T.PERIOD,name+' six-hour refresh');
            const map=maps[(day*4+hour/6)%maps.length];T.place(treasure,map,[],D);placements++;
            const boxes=T.boxes(treasure,map);
            check(boxes.length<=T.limit(map.entry)&&new Set(boxes.map(b=>b.id)).size===boxes.length,name+' canonical finite treasure count');
            // Consumption receipt fixture exercises the real refresh and box filtering.
            for(const box of boxes)treasure.opened[box.id]=map.id;
            const claimed=JSON.stringify(T.boxes(treasure,map));
            T.ensure(s,now+1);T.place(treasure,map,[],D);
            check(T.boxes(treasure,map).every(b=>b.opened)&&JSON.stringify(T.boxes(treasure,map))===claimed,name+' consumed treasure does not reopen');
            M.syncExpiration(s,now);
            check(M.getSnapshot(s,'region',false,[],now).speed===(day<3?[175,212.5,250][index%3]:125),name+' exact 72-hour expiry');
            check(!M.grantStarterTrial(s,'starter_horse',now).ok,name+' lifetime claim survives every date');
            const expectedFree=day%3===0&&hour===0;
            check(A.getGamblerQuote().isFree===expectedFree,name+' only one free draw every 72 hours');
            if(expectedFree) {
                const before=s.inventory.length,result=A.performGamble({immediate:true,type:'weapon'});
                check(result?.ok&&result.isFree&&s.inventory.length===before+1,name+' production free equipment draw');draws++;
                const saved=JSON.stringify(s),second=A.performGamble({immediate:true,type:'weapon'});
                check(second?.ok===false&&JSON.stringify(s)===saved,name+' second free draw blocked without currency');
            }
        }
        check(finiteNumbers(s)&&s.player.gold>=0&&s.player.shards>=0,name+' finite numeric state before save (JSON cannot conceal NaN)');
        const serialized=JSON.stringify(s);s=JSON.parse(serialized);h.api.setState(s);
        check(JSON.stringify(s)===serialized&&s.player.class===name,name+' daily save-load preserves full persistent state');
    }
    check(epochs.size===1600&&placements===1600,name+' every six-hour epoch visited');
    check(draws===134&&s.gambler.totalRolls===134&&s.gambler.totalFragmentsSpent===0,name+' exact 400-day free budget');
    check(Object.values(s.gambler.qualityCount).reduce((sum,value)=>sum+value,0)===134,name+' accumulated draw quality counts');
    check(new Set(s.inventory.map(item=>item.id)).size===s.inventory.length,name+' stable unique production equipment IDs');
    check(visited.size===outdoor.length,name+' yearly merchant visits all eligible maps');
    check(Object.keys(s.dungeons.records).length===25&&Object.keys(s.timeCycleDungeons.records).length===5,name+' canonical record counts');
    fs.writeFileSync(path.join(out,Slots.ids[index]+'-final.json'),JSON.stringify(s,null,2));
    report.classes.push({class:name,days,epochs:epochs.size,placements,freeDraws:draws,merchantMaps:visited.size,inventory:s.inventory.length,saveBytes:Buffer.byteLength(JSON.stringify(s))});
});
for(const [index,name] of Slots.names.entries()) {
    section(name+' missing reset timestamps preserve legacy initialization',()=>{
        for(const missing of [undefined,null,0,'']) {
            now=start;const s=createState(name,index);h.api.setState(s);
            for(const record of [...Object.values(s.dungeons.records),...Object.values(s.timeCycleDungeons.records)])record.lastReset=missing;
            s.endlessMode.lastReset=missing;s.dailyQuests.lastReset=missing;
            A.checkDungeonDailyReset();A.checkDailyQuestReset();
            check(Object.values(s.dungeons.records).every(r=>r.dailyCount>0&&r.lastReset===start)&&Object.values(s.timeCycleDungeons.records).every(r=>r.dailyCount===1&&r.lastReset===start),name+' missing date initializes without renewing consumed quota');
            check(s.endlessMode.dailyEntered&&s.endlessMode.lastReset===start&&s.dailyQuests.lastReset===start,name+' missing legacy dates retain original initialization');
        }
    });
    section(name+' malformed legacy tower entry date recovery',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);delete s.endlessMode.lastReset;s.endlessMode.lastEntryDate='not-a-date';
        A.checkDungeonDailyReset();
        const recovered=!s.endlessMode.dailyEntered&&!s.endlessMode.todayFailed&&s.endlessMode.lastReset===start;
        report.boundaries.push({class:name,kind:'malformed-legacy-entry-date',recovered});
        check(recovered,name+' legacy malformed entry date retains prior reset recovery');
    });
    section(name+' invalid saved daily timestamps retain recovery',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);
        for(const record of [...Object.values(s.dungeons.records),...Object.values(s.timeCycleDungeons.records)])record.lastReset='not-a-date';
        s.endlessMode.lastReset='not-a-date';s.dailyQuests.lastReset='not-a-date';
        A.checkDungeonDailyReset();A.checkDailyQuestReset();
        const recovered=Object.values(s.dungeons.records).every(r=>r.dailyCount===0&&r.lastReset===start)&&Object.values(s.timeCycleDungeons.records).every(r=>r.dailyCount===0&&r.lastReset===start)&&!s.endlessMode.dailyEntered&&s.endlessMode.lastReset===start&&s.dailyQuests.lastReset===start;
        report.boundaries.push({class:name,kind:'invalid-calendar-timestamps',recovered});
        check(recovered,name+' invalid saved dates recover using existing reset behavior');
    });
    section(name+' invalid saved shop timestamps retain recovery',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);s.player.gold=100000;s.player.shards=100000;
        const item=GeneralShop.catalog.enhance_stone_bag,key=item.type+'_'+item.name;
        s.player.shopPurchases={[key]:{count:item.maxPurchase,lastReset:'not-a-date'},special_legendary_box:{count:3,lastReset:'not-a-date'}};
        const general=A.buyGeneralItem(item,true),special=A.buySpecialItem('legendary_box');
        report.boundaries.push({class:name,kind:'invalid-shop-timestamps',general,special,receipts:clone(s.player.shopPurchases)});
        check(general&&special&&s.player.shopPurchases[key].count===1&&s.player.shopPurchases.special_legendary_box.count===1,name+' invalid shop dates reset instead of permanent lock');
    });
    section(name+' legacy tower clock rollback recovery',()=>{
        now=start;const s=createState(name,index);delete s.endlessMode.lastReset;h.api.setState(s);
        now=start-DAY;A.checkDungeonDailyReset();
        check(s.endlessMode.dailyEntered&&s.endlessMode.todayFailed,name+' legacy tower allowance preserved on rollback');
        now=start;A.checkDungeonDailyReset();
        check(s.endlessMode.dailyEntered&&s.endlessMode.todayFailed,name+' returning to legacy entry date cannot renew');
        now=start+DAY;A.checkDungeonDailyReset();
        check(!s.endlessMode.dailyEntered&&!s.endlessMode.todayFailed&&s.endlessMode.highestFloor===100,name+' legacy entry renews only next day');
        report.boundaries.push({class:name,kind:'legacy-tower-clock-recovery',passed:true});
    });
    section(name+' daily quest clock rollback',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);A.checkDailyQuestReset();
        s.dailyQuests.completed=s.dailyQuests.quests.map(q=>q.id);s.dailyQuests.totalCompleted=123;
        s.dailyQuests.rewardsClaimed={three:true,five:true};s.dailyQuests.refreshCount=0;
        const before=clone(s.dailyQuests);now=start-DAY;A.checkDailyQuestReset();
        report.boundaries.push({class:name,kind:'daily-quest-rollback',before,after:clone(s.dailyQuests)});
        check(JSON.stringify(s.dailyQuests)===JSON.stringify(before),name+' rollback preserves claimed quests and milestone receipts');
        now=start;A.checkDailyQuestReset();check(JSON.stringify(s.dailyQuests)===JSON.stringify(before),name+' original day does not renew quests');
        now=start+DAY;A.checkDailyQuestReset();check(s.dailyQuests.totalCompleted===123&&s.dailyQuests.completed.length===0&&s.dailyQuests.refreshCount===3,name+' next day resets quests once');
    });
    for(const [id,item] of Object.entries(GeneralShop.catalog).filter(([,v])=>v.resetDaily))section(name+' general shop clock rollback '+id,()=>{
        now=start;const s=createState(name,index);h.api.setState(s);s.player.gold=100000;
        const key=item.type+'_'+item.name;s.player.shopPurchases={[key]:{count:item.maxPurchase,lastReset:start}};
        const before=clone({receipt:s.player.shopPurchases[key],gold:s.player.gold,materials:s.materials,inventory:s.inventory});
        now=start-DAY;messages.length=0;const result=A.buyGeneralItem(item,false);
        report.boundaries.push({class:name,kind:'general-shop-rollback',id,before,after:clone({receipt:s.player.shopPurchases[key],gold:s.player.gold,materials:s.materials,inventory:s.inventory})});
        check(result===false&&s.player.gold===before.gold&&s.player.shopPurchases[key].count===item.maxPurchase&&s.player.shopPurchases[key].lastReset===start,name+' general shop daily quota cannot renew on rollback '+id);
        check(messages.some(message=>message.includes('48小時0分鐘')),name+' general shop countdown honors future receipt '+id);
        now=start;messages.length=0;check(A.buyGeneralItem(item,false)===false,name+' general shop quota remains exhausted on original date '+id);
        check(messages.some(message=>message.includes('24小時0分鐘')),name+' general shop normal midnight countdown '+id);
        now=start+DAY;check(A.buyGeneralItem(item,true)===true&&s.player.shopPurchases[key].count===1,name+' general shop next day allows one purchase '+id);
    });
    for(const [id,limit] of [['set_box',1],['legendary_box',3]])section(name+' special shop clock rollback '+id,()=>{
        now=start;const s=createState(name,index);h.api.setState(s);s.player.shards=100000;
        const key='special_'+id;s.player.shopPurchases={[key]:{count:limit,lastReset:start}};
        const before=clone({receipt:s.player.shopPurchases[key],shards:s.player.shards,inventory:s.inventory});
        now=start-DAY;messages.length=0;const result=A.buySpecialItem(id);
        report.boundaries.push({class:name,kind:'special-shop-rollback',id,before,after:clone({receipt:s.player.shopPurchases[key],shards:s.player.shards,inventory:s.inventory})});
        check(!result&&s.player.shards===before.shards&&s.player.shopPurchases[key].count===limit&&s.player.shopPurchases[key].lastReset===start,name+' special shop daily quota cannot renew on rollback '+id);
        check(messages.some(message=>message.includes('48小時0分鐘')),name+' special shop countdown honors future receipt '+id);
        now=start;messages.length=0;check(!A.buySpecialItem(id),name+' special shop quota remains exhausted on original date '+id);
        check(messages.some(message=>message.includes('24小時0分鐘')),name+' special shop normal midnight countdown '+id);
        now=start+DAY;check(A.buySpecialItem(id)===true&&s.player.shopPurchases[key].count===1,name+' special shop next day allows one purchase '+id);
    });
    section(name+' backwards clock cannot renew daily quota',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);const before=JSON.stringify([s.dungeons,s.timeCycleDungeons,s.endlessMode]);
        now=start-DAY;A.checkDungeonDailyReset();
        const after=JSON.stringify([s.dungeons,s.timeCycleDungeons,s.endlessMode]);
        report.boundaries.push({class:name,kind:'clock-rollback',unchanged:after===before,before:JSON.parse(before),after:JSON.parse(after)});
        check(after===before,name+' backwards clock preserves consumed daily allowances');
    });
    section(name+' 400-day offline and pending treasure',()=>{
        now=start;const s=createState(name,index);h.api.setState(s);const t=T.ensure(s,now,'offline-'+index).state;
        t.pending={id:'prepared-receipt'};t.history=[{id:'retained-receipt'}];const epoch=t.epoch;
        now=start+400*DAY;A.checkDungeonDailyReset();M.syncExpiration(s,now);T.ensure(s,now);
        check(t.epoch===epoch&&t.pending.id==='prepared-receipt',name+' uncommitted treasure postpones refresh across long absence');
        t.pending=null;T.ensure(s,now);check(t.epoch===T.epoch(now)&&t.history[0].id==='retained-receipt',name+' resolved receipt refreshes directly to current epoch');
        const savedEpoch=t.epoch;T.ensure(s,start);check(t.epoch===savedEpoch,name+' treasure clock rollback cannot reroll');
        check(Object.values(s.dungeons.records).every(r=>r.dailyCount===0&&r.totalCount===41)&&Object.values(s.timeCycleDungeons.records).every(r=>r.dailyCount===0&&r.totalCount===23),name+' long absence grants one reset without altering totals');
        check(!s.endlessMode.dailyEntered&&s.endlessMode.highestFloor===100&&!s.pixelMounts.riding&&s.pixelMounts.starterTrial.claimed,name+' tower permanent and expired mount claim preserved');
        check(A.getGamblerQuote().isFree,name+' long absence permits one free draw');
        check(A.performGamble({immediate:true,type:'weapon'})?.isFree&&!A.getGamblerQuote().isFree,name+' no accumulation of offline free draws');
        s.pixelMounts.owned=['horse'];s.pixelMounts=M.transition(s,'select','horse',[],now).value;
        s.pixelMounts=M.transition(s,'ride',null,[],now).value;
        M.syncExpiration(s,now+400*DAY);
        check(M.getSnapshot(s,'region',false,[],now+400*DAY).speed===175&&s.pixelMounts.owned.length===1,name+' permanent ownership unaffected by another 400 days');
        report.boundaries.push({class:name,kind:'long-offline',days:400,passed:true});
    });
}
report.finishedAt=new Date().toISOString();
fs.writeFileSync(path.join(out,process.argv.includes('--boundaries-only')?'boundaries-results.json':'results.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({checks:report.checks,classes:report.classes,errors:report.errors},null,2));
assert.equal(report.errors.length,0,'annual calendar simulation failures');
