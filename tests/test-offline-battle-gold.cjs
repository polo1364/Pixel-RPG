'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {h,state}=create(), c=h.context, model=c.OfflineRewardModel;
const day=20260101;
const time=new Date(2026,0,1,23,59).getTime();
c.Date=class extends Date {
    constructor(...args){super(...(args.length?args:[time]));}
    static now(){return time;}
};
c.saveGame=()=>true;
c.updateUI=()=>{};
c.Math=Object.create(Math);
h.api.setLogSink(()=>{});
const base=state('護法真君',100,'normal',['po-jun-jian-jue','san-cai-lian-zhan','tie-gu']);
base.region=3;
base.player.expToNext=875245;
c.initCodexSystem();
const input=c.createOfflineCombatSnapshot();
const budget=level=>model.calculateBudget({...input,level},8*3600000);
const battle=(kind='field',paidAp=1)=>({
    phase:'result',outcome:'victory',paidAp,challenge:kind==='field'?null:{kind,apCost:paidAp}
});

test('離線靈石按等級漸進，同一快照的 8 小時預算與 100 點勝場體力合計守恆',()=>{
    let previous=50;
    for(let level=1;level<=150;level++){
        const s={player:{level},pixelBattle:battle('dungeon',100)};
        const b=budget(level);
        assert.ok(b.offlineGoldPercent<=previous&&b.offlineGoldPercent>=previous-1);
        previous=b.offlineGoldPercent;
        if(level===1)assert.equal(b.offlineGoldPercent,50);
        if(level===30)assert.equal(b.offlineGoldPercent,46);
        if(level>=100)assert.equal(b.offlineGoldPercent,35);
        const active=model.awardBattleGold(s,day,'dungeon',()=>({...input,level}));
        assert.equal(active+b.goldReward,b.standardGold);
        assert.equal(model.calculateBudget({...input,level},24*3600000).goldReward,b.goldReward);
    }
});

test('未離線也能取得每日勝場獎勵，不同費用共用 100 點，跨日、讀檔、回撥、重播不得多領',()=>{
    let s={player:{level:100}};
    const max=budget(100).standardGold-budget(100).goldReward;
    let snapshots=0;
    const earn=(kind='field',date=day)=>model.awardBattleGold(s,date,kind,()=>{ snapshots++;return input; });
    assert.equal(earn(),0);
    for(const record of [battle('tower',10),battle('tribulation',1),battle('field',2),
        {...battle(),phase:'combat'},{...battle(),outcome:'defeat'},{...battle(),paidAp:undefined},
        {...battle('timeDungeon',20),paidAp:1}]){
        s.pixelBattle=record;
        assert.equal(earn(record.challenge?.kind||'field'),0);
    }
    assert.equal(snapshots,0);
    let total=0;
    for(const [kind,cost] of [['field',1],['dungeon',35],['timeDungeon',20],['fiveElement',30],['dungeon',25]]){
        s.pixelBattle=battle(kind,cost);
        total+=earn(kind);
        s=JSON.parse(JSON.stringify(s));
        assert.equal(earn(kind),0);
    }
    assert.equal(total,max);
    assert.equal(snapshots,1);
    s.pixelBattle=battle();
    assert.equal(earn(),0);
    s.pixelBattle=battle();
    assert.equal(earn('field',day+1),Math.floor(max/100));
    s.pixelBattle=battle();
    assert.equal(earn('field',day),0);
    assert.equal(snapshots,2);
    delete s.dailyBattleGold;
    let cheap=0;
    for(let i=0;i<105;i++){s.pixelBattle=battle();cheap+=earn();}
    assert.equal(cheap,total);
});

test('五行戰報合計與入帳相符，難度只放大原戰利品，行旅只提升離線',()=>{
    vm.runInContext(fs.readFileSync(require.resolve('../js/pixel-elements.js'),'utf8'),c);
    c.PixelBattle={active:true};
    assert.equal(c.getDailySeed(),day);
    const first=c.PixelElements.floors('metal')[0];
    function settle(difficulty,rank){
        const s=structuredClone(base);
        h.api.setState(s);
        c.ClassTalents.ensure(s).ranks={'support-15':rank};
        c.Math.random=rng(71);
        const offline=c.calculateOfflineRewards(8*3600000).goldReward;
        const enemy=c.generateEnemy(c.audit.REGIONS[s.region],false);
        enemy.gameDifficulty=difficulty;
        s.pixelBattle=battle('fiveElement',first.floor.ap);
        Object.assign(s.pixelBattle.challenge,{realmId:'metal',constellationId:first.constellationId,
            floorIndex:0,battleStartTime:time});
        s.player.ap-=first.floor.ap;
        const before=s.player.gold;
        c.PixelElements.settle('victory',s.pixelBattle.challenge,enemy);
        const row=s.pixelBattle.rewards.find(r=>r.type==='gold');
        assert.equal(row.amount,s.player.gold-before);
        assert.equal(row.dailyGold,s.pixelBattle.dailyGold);
        assert.ok(row.dailyGold>0);
        assert.equal(s.dailyBattleGold.usedAp,first.floor.ap);
        assert.equal(s.currentZodiacFloor,null);
        return {offline,daily:row.dailyGold,standard:row.amount-row.dailyGold};
    }
    const normal=settle('normal',0),hard=settle('hell',5);
    assert.equal(hard.daily,normal.daily);
    assert.equal(hard.standard,c.PixelGameDifficulty.reward(normal.standard,'hell'));
    assert.equal(hard.offline,normal.offline+Math.ceil(normal.offline/10));
});
