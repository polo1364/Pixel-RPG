'use strict';
// Run with node tests/test-talent-economy.cjs. The VM never reads a player save.
const assert=require('node:assert/strict');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {route,plan}=require('./class-talent-plans.cjs');
require('../js/class-talent-data.js');
require('../js/class-talents.js');

const days=30, hour=3600000;
const builds=[[0,0,0],[69,31,0],[31,69,0],[30,0,70],[51,18,31],[31,51,18],[34,33,33]];
const fixture=create(), {h}=fixture, c=h.context;
let now;
c.Date=class extends Date {
    constructor(...args){super(...(args.length?args:[now]));}
    static now(){return now;}
};
c.Math=Object.create(Math);
const seed=(day,event)=>{c.Math.random=rng(20261222+day*1000+event*137);};
// Only replace presentation, persistence, location gates and the fight itself.
c.PixelBattle={challenge:(_enemy,context)=>context};
c.PixelServiceAccess={can:()=>true};
c.saveGame=()=>true;
c.updateUI=()=>{};
let fieldReceipt;
c.showBattleLootReveal=rows=>{fieldReceipt=rows.find(r=>r.type==='gold');};
h.api.setLogSink(()=>{});
const native={native:true};
const catalog=c.GeneralShopItems.catalog;
const shopping=[catalog.enhance_stone_bag,catalog.reforge_stone_box];
const spend=shopping.reduce((total,item)=>total+item.price*item.maxPurchase,0);

function initial(cls){
    now=new Date(2026,0,1,8).getTime();
    seed(0,0);
    const state=fixture.state(cls,1,'normal',['po-jun-jian-jue','san-cai-lian-zhan','tie-gu']);
    c.initCodexSystem();
    // Use the real level-up curve (a level-100 fixture otherwise has level-1 XP).
    for(let i=1;i<100;i++){
        state.player.exp=state.player.expToNext;
        c.levelUp();
    }
    assert.equal(state.player.level,100);
    state.region=3;
    fixture.equip(state,'Fine',77);
    return state;
}

function simulate(base,target,mask){
    now=new Date(2026,0,1,8).getTime();
    seed(0,0);
    const state=structuredClone(base),p=state.player;
    h.api.setState(state);
    const ranks=Object.assign({},...['attack','defense','support'].map((tree,i)=>
        plan(route(state,tree,mask),target[i])));
    assert.equal(c.ClassTalents.validate(state,ranks,100),'');
    Object.assign(c.ClassTalents.ensure(state),{ranks,focusSlot:ranks['attack-07']?0:null,
        passiveId:ranks['support-11']?'jian-xin-tong-ming':null});
    h.api.recalculateStats();
    const startGold=p.gold, startItems=state.stats.items, startShards=p.shards;
    const m={offline:0,offlineExp:0,cap:0,gold:0,spent:0,ap:0,daily:0,field:0,fieldItems:0,
        wins:0,losses:0,refund:0,first:0,materials:0,shop:0};
    for(let day=0;day<days;day++){
        now=new Date(2026,0,day+1,8).getTime();
        seed(day,1);
        c.checkAndRecoverResources();
        c.checkDungeonDailyReset();
        assert.equal(p.ap,p.maxAp);
        assert.equal(p.maxAp,100);
        const ap=p.ap,gold=p.gold;
        let winGold=0;
        // Mirror the native result boundary. Raw victory() calls earn no AP bonus.
        function settle(ctx,won=true){
            const before=p.gold;
            state.pixelBattle={phase:'result',outcome:won?'victory':'defeat',paidAp:ctx?.apCost??1,challenge:ctx};
            let result;
            if(ctx){
                const fn=ctx.kind==='dungeon'?c.settleDungeonBattle:c.settleTimeCycleDungeon;
                result=fn(state.pixelBattle.outcome,ctx,native);
            }else{
                fieldReceipt=null;
                c.victory(c.generateEnemy(c.audit.REGIONS[state.region],false));
            }
            if(won){
                const entry=ctx?result.rewards:fieldReceipt;
                assert.equal(p.gold-before,ctx?entry.gold:entry.amount);
                assert.equal(entry.dailyGold,state.pixelBattle.dailyGold);
                winGold+=entry.dailyGold;
            }else assert.equal(state.pixelBattle.dailyGold,undefined);
            state.pixelBattle=null;
            return result;
        }
        // Daily inventory sorting, with no income from selling or dismantling.
        state.inventory.length=0;
        const reward=c.calculateOfflineRewards(23*hour);
        assert.equal(reward.offlineHours,8);
        assert.equal(reward.offlineGoldPercent,35);
        assert.ok(reward.expReward<=reward.twoLevelExpCap);
        if(reward.expReward===reward.twoLevelExpCap&&reward.twoLevelExpCap>0)m.cap++;
        state.offline.pendingRewards=reward;
        assert.equal(c.applyOfflineRewards({keepModal:true}),true);
        assert.equal(c.applyOfflineRewards({keepModal:true}),false);
        assert.equal(p.gold-gold,reward.goldReward);
        m.offline+=reward.goldReward;
        m.offlineExp+=reward.expReward;
        const beforeField=p.gold, beforeItems=state.stats.items;
        for(let i=0;i<6;i++){
            seed(day,2+i);
            p.ap--; // Same one-point entry as pixel-battle.js.
            settle();
        }
        m.field+=p.gold-beforeField;
        m.fieldItems+=state.stats.items-beforeItems;

        seed(day,10);
        if(!day){
            const before=JSON.stringify(state.classTalents.materialRemainders);
            const attempt=c.challengeTimeCycleDungeon('戊辰',native);
            assert.equal(settle(attempt,false).refunded,20);
            assert.equal(JSON.stringify(state.classTalents.materialRemainders),before);
        }
        const timed=c.challengeTimeCycleDungeon('戊辰',native);
        const timeLoot=settle(timed).rewards;
        m.materials+=Object.values(timeLoot.materials).reduce((x,y)=>x+y,0);
        function challenge(id,difficulty,event,won=true){
            seed(day,event);
            const before=p.ap,record=c.getDungeonRecord(id,difficulty),count=record.dailyCount;
            const ctx=c.challengeDungeon(id,difficulty,native);
            assert.equal(ctx.apCost,before-p.ap);
            const result=settle(ctx,won);
            assert.equal(record.dailyCount,count+Number(won));
            if(won){
                m.first+=Number(result.isFirstClear);
                m.wins++;
            }else{
                assert.equal(result.refunded,ctx.apCost);
                assert.equal(p.ap,before);
                m.refund+=result.refunded;
                m.losses++;
            }
        }
        if(day%5===0)challenge('boss','easy',11,false);
        challenge('boss','easy',12);
        challenge('equipment','easy',13);
        challenge('material','easy',14);
        for(const [id,difficulty,event] of [['gold','normal',20],['exp','easy',30],['gold','easy',40]]){
            let n=0;
            while(c.canChallengeDungeon(id,difficulty).canChallenge){
                assert.ok(n<6);
                challenge(id,difficulty,event+n++);
            }
            if(event===20)assert.equal(n,5+Number(!!ranks['support-09']));
        }
        assert.ok(p.ap>=0&&p.ap<5);
        assert.equal(state.dailyBattleGold.usedAp,ap-p.ap);
        assert.equal(winGold,Math.floor(state.dailyBattleGold.budget*(ap-p.ap)/100));
        m.daily+=winGold;
        m.ap+=ap-p.ap;
        m.gold+=p.gold-gold;
        const beforeShop=p.gold;
        for(const item of shopping){
            for(let n=0;n<item.maxPurchase;n++)assert.equal(c.buyGeneralItem(item,true),true);
            assert.equal(c.buyGeneralItem(item,true),false);
            m.shop+=item.value*item.maxPurchase;
        }
        assert.equal(beforeShop-p.gold,spend);
        m.spent+=beforeShop-p.gold;
        assert.ok(!p.pendingEquipmentReturns?.length);
    }
    assert.equal(p.gold-startGold,m.gold-m.spent);
    assert.equal(state.offline.stats.claimCount,days);
    assert.equal(m.losses,6);
    assert.equal(m.first,Object.keys(state.dungeons.records).filter(id=>state.dungeons.records[id].cleared).length);
    const pct=(ranks['support-12']||0)*5;
    assert.equal(m.materials,days*12+[5,5,2].reduce((s,n)=>s+Math.floor(n*days*pct/100),0));
    assert.ok(p.level<=150);
    return {...m,level:p.level,items:state.stats.items-startItems,shards:p.shards-startShards};
}

const rows=[];
for(const cls of Object.keys(ClassTalentData.classes)){
    const base=initial(cls);
    for(const [index,build] of builds.entries()){
        const m=simulate(base,build,Math.max(0,index-1)%4);
        rows.push({cls,build:build.join('/'),...m});
    }
}
assert.equal(rows.length,63);
for(let i=0;i<rows.length;i+=builds.length){
    const base=rows[i],support=rows[i+3];
    assert.equal(base.wins,270);
    assert.equal(support.wins,450);
    assert.ok(support.gold>base.gold);
    assert.ok(support.offline>base.offline);
}

// A fight can last through one or more 120-second AP ticks.
function checkRecoveryDuringDefeat(){
    const state=initial('護法真君'), p=state.player;
    const vm=require('node:vm'), fs=require('node:fs');
    vm.runInContext(fs.readFileSync(require.resolve('../js/pixel-elements.js'),'utf8'),c);
    const first=c.PixelElements.floors('metal')[0];
    const ranks=plan(route(state,'defense',0),69);
    c.ClassTalents.ensure(state).ranks=ranks;
    for(const remaining of [0,1]){
        for(const kind of ['dungeon','timeDungeon','fiveElement']){
            now=new Date(2026,0,1,8).getTime();
            state.apRegenTime=now;
            p.ap=p.maxAp;
            let ctx;
            if(kind==='dungeon')ctx=c.challengeDungeon('gold','easy',native);
            if(kind==='timeDungeon')ctx=c.challengeTimeCycleDungeon('戊辰',native);
            if(kind==='fiveElement'){
                ctx={kind,realmId:'metal',constellationId:first.constellationId,floorIndex:0,
                    apCost:first.floor.ap,battleStartTime:now};
                assert.ok(c.PixelElements.validChallenge(ctx));
                p.ap-=ctx.apCost;
            }
            now+=(ctx.apCost-remaining)*120000;
            c.checkAndRecoverResources();
            assert.equal(p.ap,p.maxAp-remaining);
            const result=kind==='fiveElement'?c.PixelElements.settle('defeat',ctx)
                :kind==='dungeon'?c.settleDungeonBattle('defeat',ctx,native)
                :c.settleTimeCycleDungeon('defeat',ctx,native);
            assert.equal(p.ap,p.maxAp,kind);
            assert.equal(result.refunded,remaining,kind);
        }
    }
}
checkRecoveryDuringDefeat();

// Compare the live normal-enemy equipment roll before other loot consumes RNG.
function checkDropChance(){
    const start=initial('劍仙真君'),original=c.calculateEquipmentDropChance;
    const chances=[];
    c.calculateEquipmentDropChance=(...args)=>{
        const value=original(...args);
        chances.push(value);
        return value;
    };
    try{
        for(let level=0;level<=5;level++){
            const state=structuredClone(start);
            h.api.setState(state);
            c.ClassTalents.ensure(state).ranks={'support-05':level};
            h.api.recalculateStats();
            seed(1,7);
            const enemy=c.generateEnemy(c.audit.REGIONS[state.region],false);
            assert.ok(!enemy.isBoss&&!enemy.isElite);
            c.victory(enemy);
            assert.equal(chances.length,level+1);
            assert.ok(Math.abs(chances[level]-chances[0]-level*.003)<1e-8,JSON.stringify(chances));
        }
    }finally{
        c.calculateEquipmentDropChance=original;
    }
    return chances;
}
const dropChances=checkDropChance();
if(!process.argv.includes('--json'))console.log('尋寶 0–5 階一般怪裝備掉落率',dropChances);
if(process.argv.includes('--json'))console.log(JSON.stringify(rows));
else console.log(rows.length+' 組、'+rows.length*days+' 角色日、'+rows.reduce((v,r)=>v+r.wins+r.losses,0)+' 場一般副本結算通過');
