'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {resolveLoadout}=require('../js/equipment-element-system.js');
const world=require('../js/pixel-world-data.js');
const systems=require('../js/class-talent-systems.js');
const talents={rank:(state,id)=>state?.classTalents?.ranks?.[id] || 0};
globalThis.ClassTalents=talents;

function runtime(ranks={}){
    const gameState={classTalents:{ranks},player:{class:'劍仙真君',level:100,hp:100,ap:8,exp:0,gold:0},
        endlessMode:{currentFloor:1,stats:{}},dungeons:{records:{}}};
    const c=vm.createContext({gameState,ClassTalents:talents,ClassTalentSystems:systems,
        endlessBattleInterval:null,updateQuestProgress(){},scaleGameBattleReward:n=>n,
        getPassiveBonuses:()=>({potionBonus:0}),generateEndlessChest:()=>({amount:1,shardType:'equipment'})});
    for(const [source,names] of [['game',['getPotionRecovery','canChallengeDungeon','challengeDungeon']],
        ['game2',['showEndlessRewardWindow','showEndlessBuffSelection']]]){
        const code=fs.readFileSync(require.resolve('../js/'+source+'.js'),'utf8');
        for(const name of names){
            const start=code.lastIndexOf('function '+name+'(');
            const body=code.slice(start).split(/\r?\n\s*function /)[0];
            assert.ok(start>=0);
            vm.runInContext(body,c);
        }
    }
    return c;
}

test('節力、熟客：入口、扣費與洗點後的每日計次一致',()=>{
    const rule=Object.freeze({level:1,ap:10,dailyLimit:2});
    const ranks={'support-07':2,'support-09':1};
    const c=runtime(ranks),s=c.gameState;
    const entry={kind:'dungeon',rule,sourceId:'boss',difficulty:'easy'};
    const record={dailyCount:2,lastReset:new Date().toISOString()};
    s.dungeons.records.boss_easy=record;
    c.DUNGEONS_DATA={boss:{difficulties:{easy:rule}}};
    c.getDungeonRecord=()=>record;
    c.startDungeonBattle=(_id,_diff,_rule,_record,ap)=>ap;
    assert.equal(world.checkAccess(entry,s,{}).allowed,true);
    assert.equal(c.challengeDungeon('boss','easy',{native:true}),8);
    assert.equal(s.player.ap,0);
    s.player.ap=10;
    for(let i=0;i<=3;i++){
        ranks['support-09']=i;
        const limits=['easy','normal','hard','hell','abyss'].map(d=>systems.dungeon(s,d,rule).dailyLimit);
        assert.deepEqual(limits,[1,1,2,3,3].map(min=>i>=min?3:2));
    }
    assert.equal(systems.dungeon(s,'easy',{ap:2,dailyLimit:1}).ap,1);
    s.classTalents.ranks={};
    assert.equal(c.challengeDungeon('boss','easy',{native:true}),false);
    assert.equal(record.dailyCount,2);
    assert.equal(systems.dungeon(s,'easy',rule),rule);
});

test('天機：四選一及重抽不重複，寶藏嗅覺不重複結算',()=>{
    const c=runtime({'support-14':2,'support-12':3});
    const first=c.showEndlessBuffSelection({native:true});
    const second=c.showEndlessBuffSelection({native:true,reroll:true});
    assert.equal(first.length,4);
    assert.equal(new Set([...first,...second].map(b=>b.name)).size,8);
    assert.equal(c.showEndlessRewardWindow({native:true}).chest.amount,4);
    assert.equal(c.showEndlessRewardWindow({native:true}),undefined);
    assert.equal(c.gameState.player.shards,4);
    c.gameState.classTalents.ranks['support-14']=1;
    assert.equal(c.showEndlessBuffSelection({native:true}).length,3);
    assert.equal(systems.material(c.gameState,20,'herb'),23);
    assert.equal(systems.material(c.gameState,1,'herb'),1);
});

test('寶藏嗅覺：各材料獨立累積，預覽、讀檔、戰敗和暫停均不多領',()=>{
    for(const level of [1,2,3]){
        let s={classTalents:{ranks:{'support-12':level}}};
        const totals={herb:0,spirit_stone:0,monster_core:0};
        for(let battle=0;battle<20;battle++){
            for(const [key,amount] of Object.entries({herb:5,spirit_stone:5,monster_core:2})){
                const before=JSON.stringify(s);
                const preview=systems.material(s,amount,key);
                assert.equal(systems.material(s,amount,key),preview);
                assert.equal(JSON.stringify(s),before);
                const grant=systems.material(s,amount,key,true);
                assert.equal(grant,preview);
                totals[key]+=grant;
                s=JSON.parse(JSON.stringify(s));
            }
        }
        assert.deepEqual(totals,{herb:100+level*5,spirit_stone:100+level*5,monster_core:40+level*2});
    }
    const s={classTalents:{ranks:{'support-12':3}}};
    for(const invalid of [-5,100,99,95.5,'95',NaN,Infinity]){
        s.classTalents.materialRemainders={herb:invalid};
        assert.equal(systems.material(s,1,'herb',true),1);
        assert.equal(s.classTalents.materialRemainders.herb,15);
    }
    s.classTalents.ranks={};
    assert.equal(systems.material(s,100,'herb',true),100);
    assert.equal(s.classTalents.materialRemainders.herb,15);
});

test('元鋒與元甲只調整當次有效貢獻，重算不污染裝備及飾品',()=>{
    const equip=Object.fromEntries(['weapon','shield','head','ring'].map(type=>
        [type,Object.freeze({type,element:'fire',elementValue:10})]));
    const state={classTalents:{ranks:{'attack-15':2,'defense-15':1}}};
    const a=resolveLoadout(equip,state);
    assert.equal(a.weapon.value,12);
    assert.equal(a.shield.value,11);
    assert.equal(a.armor.fire.value,11);
    assert.equal(a.ring.value,10);
    assert.deepEqual(a,resolveLoadout(equip,state));
    assert.equal(resolveLoadout(equip).weapon.value,10);
});

test('藥理、秘境餘力、行旅與製作上限',()=>{
    const c=runtime(),s=c.gameState;
    const budget={goldReward:100,expReward:100,twoLevelExpCap:102};
    assert.equal(systems.offline(s,budget),budget);
    assert.equal(c.getPotionRecovery(100),100);
    assert.equal(systems.refund(s,20),0);
    Object.assign(s.classTalents.ranks,{'support-06':5,'support-08':3,'support-10':5,'support-15':5});
    assert.equal(c.getPotionRecovery(100),120);
    assert.equal(systems.craft(s),6);
    assert.equal(systems.enhancement(s,80),82.5);
    assert.equal(systems.enhancement(s,100),100);
    assert.deepEqual(systems.offline(s,budget),{...budget,goldReward:110,expReward:102});
    for(const [rank,expected] of [[1,3],[2,6],[3,10]]){
        s.classTalents.ranks['defense-09']=rank;
        assert.equal(systems.refund(s,20),expected);
    }
});
