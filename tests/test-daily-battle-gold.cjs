'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {h,state}=create(), c=h.context, model=c.DailyBattleGold;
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
const input=c.createDailyGoldSnapshot();
const budget=level=>model.calculateBudget({...input,level});
const battle=(kind='field',paidAp=1)=>({
    phase:'result',outcome:'victory',paidAp,challenge:kind==='field'?null:{kind,apCost:paidAp}
});

test('每日勝場靈石占標準預算的比例按等級漸進，100 點勝場體力剛好領完',()=>{
    let previous=50;
    for(let level=1;level<=150;level++){
        const s={player:{level},pixelBattle:battle('dungeon',100)};
        const b=budget(level);
        assert.ok(b.sharePercent>=previous&&b.sharePercent<=previous+1);
        previous=b.sharePercent;
        if(level===1)assert.equal(b.sharePercent,50);
        if(level===30)assert.equal(b.sharePercent,54);
        if(level>=100)assert.equal(b.sharePercent,65);
        assert.equal(model.awardBattleGold(s,day,'dungeon',()=>({...input,level})),b.battleGold);
        assert.equal(b.battleGold,b.standardGold-Math.floor(b.standardGold*(100-b.sharePercent)/100));
    }
});

test('每日勝場獎勵：不同費用共用 100 點，跨日、讀檔、回撥、重播不得多領',()=>{
    let s={player:{level:100}};
    const max=budget(100).battleGold;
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

test('五行戰報合計與入帳相符，難度只放大原戰利品，行旅只提升每日勝場靈石',()=>{
    vm.runInContext(fs.readFileSync(require.resolve('../js/pixel-elements.js'),'utf8'),c);
    c.PixelBattle={active:true};
    assert.equal(c.getDailySeed(),day);
    const first=c.PixelElements.floors('metal')[0];
    function settle(difficulty,rank){
        const s=structuredClone(base);
        h.api.setState(s);
        c.ClassTalents.ensure(s).ranks={'support-15':rank};
        c.Math.random=rng(71);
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
        return {ledger:s.dailyBattleGold,daily:row.dailyGold,standard:row.amount-row.dailyGold};
    }
    const normal=settle('normal',0),hard=settle('hell',5);
    const {budget,usedAp}=normal.ledger;
    assert.deepEqual({...hard.ledger},{...normal.ledger});
    assert.equal(normal.daily,Math.floor(budget*usedAp/100));
    assert.equal(hard.daily,Math.floor(budget*110*usedAp/10000));
    assert.equal(hard.standard,c.PixelGameDifficulty.reward(normal.standard,'hell'));
});

test('每日勝場歷練：與靈石共用 100 點勝場體力，隨升級需求提高，每日 2.4 級封頂',()=>{
    const earn=(s,kind,ap,date=day)=>{s.pixelBattle=battle(kind,ap);model.awardBattleGold(s,date,kind,()=>input);return s.pixelBattle.dailyExp;};
    const at=(expToNext,expBonus=0)=>({player:{level:30,expToNext,expBonus}});
    assert.equal(earn(at(10000),'dungeon',100),24000);
    assert.equal(earn(at(20000),'dungeon',100),48000);
    assert.equal(earn(at(10000,50),'dungeon',100),36000);
    assert.equal(earn(at(10000,999),'dungeon',100),48000);
    const s=at(10000);let total=0;
    for(let i=0;i<7;i++)total+=earn(s,'dungeon',15)||0;
    assert.equal(total,24000);
    assert.ok(!earn(s,'field',1));
    assert.equal(earn(s,'field',1,day+1),240);
    for(const record of [battle('tower',10),{...battle(),outcome:'defeat'},{...battle(),phase:'combat'}]){
        const lost=at(10000);lost.pixelBattle=record;model.awardBattleGold(lost,day,record.challenge?.kind||'field',()=>input);
        assert.equal(record.dailyExp,undefined);
    }
});

test('野外、副本與時辰秘境的每日勝場歷練確實入帳一次',()=>{
    let shown;c.PixelBattle={active:true,loot(rows){shown=rows;}};
    const need=1e9,share=ap=>Math.floor(need*2.4*ap/100);
    const setup=(kind,ap)=>{const s=structuredClone(base);s.player.expToNext=need;s.player.exp=0;h.api.setState(s);s.pixelBattle=battle(kind,ap);return s;};
    const field=setup('field',1);c.Math.random=rng(71);
    c.victory(c.generateEnemy(c.audit.REGIONS[field.region],false));
    const row=shown.find(r=>r.type==='exp');
    assert.equal(row.dailyExp,share(1));
    assert.ok(row.amount>row.dailyExp&&field.player.exp===row.amount);
    const id='exp',cost=vm.runInContext('DUNGEONS_DATA',c)[id];
    const ap=cost.difficulties.easy.apCost??cost.difficulties.easy.ap??cost.apCost;
    const s=setup('dungeon',ap);c.checkDungeonDailyReset();
    const context={kind:'dungeon',dungeonId:id,difficulty:'easy',apCost:ap,battleStartTime:time,dailyConfig:{affixes:[],element:null}};
    s.pixelBattle.challenge=context;
    const {rewards}=c.settleDungeonBattle('victory',context,{native:true});
    assert.equal(rewards.dailyExp,share(ap));
    assert.equal(s.player.exp,rewards.exp);
    const dungeonId=Object.keys(vm.runInContext('TIME_CYCLE_DUNGEONS',c))[0],timed=vm.runInContext('TIME_CYCLE_DUNGEONS',c)[dungeonId];
    const t=setup('timeDungeon',timed.apCost);
    t.timeCycleDungeons={records:{[dungeonId]:{dailyCount:0,lastReset:time}}};
    c.settleTimeCycleDungeon('victory',t.pixelBattle.challenge=Object.assign(t.pixelBattle.challenge,{dungeonId}),{native:true});
    assert.equal(t.player.exp,share(timed.apCost));
});

test('等級上限時需求超過 2^53，歷練仍低於需求，升級迴圈會停',()=>{
    for(const need of [1000,1e9,1e16,1e100]){
        const s=structuredClone(base);s.player.level=150;s.player.expToNext=need;s.player.exp=need*3;h.api.setState(s);
        c.levelUp();
        assert.equal(s.player.level,150);
        assert.ok(s.player.exp<need&&s.player.exp>=need*0.99);
        if(need===1000)assert.equal(s.player.exp,999);
    }
});
