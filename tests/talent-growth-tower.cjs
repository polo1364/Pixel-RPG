'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {rng}=require('./pixel-combat-audit-helpers.cjs');
const {fight}=require('./talent-growth-battle.cjs');
const {setup}=require('./talent-growth-elements.cjs');

function tower(f,s,day,seed){
    const c=f.h.context,p=s.player;
    const out={seconds:0,wins:0,losses:0,ap:0,gold:0,chests:0,stones:0,sources:0,shards:0,buffs:0,special:0,exp:0};
    f.h.api.setState(s);
    c.checkDungeonDailyReset();
    const mode=c.ensureEndlessModeState();
    if((!mode.unlocked&&p.level<30)||mode.active||mode.dailyEntered||p.ap<10||p.hp<=0)return out;
    const hooks=setup(f);
    assert.ok(!hooks.busy()&&!s.pixelBattle,'Tower entered during another battle on day '+day);
    if(!c.PixelTower){
        const filename=require.resolve('../js/pixel-tower.js');
        vm.runInContext(fs.readFileSync(filename,'utf8'),c,{filename});
    }
    const {ap,gold}=p,previous=c.Math,native={native:true};
    const kills=mode.stats.totalKills;
    c.Math=Object.assign(Object.create(previous),{random:rng(seed)});
    try{
        c.checkEndlessModeUnlock();
        let enemy=c.startEndlessMode(mode.checkpoint>1,native);
        out.ap=ap-p.ap;
        assert.ok(enemy&&mode.dailyEntered&&out.ap===10);
        // Stop at the next checkpoint. Resuming replays the checkpoint itself.
        const target=10*(Math.floor(mode.currentFloor/10)+1);
        for(;;){
            const floor=mode.currentFloor;
            const challenge={kind:'tower',floor,battleStartTime:c.Date.now()+out.seconds*1000};
            enemy=c.PixelGameDifficulty.applyEnemy(enemy,s.gameDifficulty);
            s.pixelBattle={phase:'combat',challenge,paidAp:0,rewards:[],logs:[]};
            const result=fight(f,s,enemy,seed+floor);
            out.seconds+=result.seconds+3;
            assert.ok(['victory','defeat'].includes(result.outcome));
            Object.assign(s.pixelBattle,{phase:'result',outcome:result.outcome});
            const receipt=c.PixelTower.settle(result.outcome);
            hooks.finish();
            if(result.outcome==='defeat'){
                out.losses++;
                assert.ok(receipt.exited&&!mode.active);
                break;
            }
            const {chest,exp}=receipt.reward;
            assert.equal(receipt.reward.floor,floor);
            out.wins++;
            out.exp+=exp;
            out.chests++;
            out.shards+=chest.amount;
            out.stones+=chest.evolutionStone||0;
            out.sources+=chest.eternalSource||0;
            if(floor%50===0){
                c.showEndlessSpecialReward(native);
                out.special++;
            }
            if(floor%20===0){
                c.showEndlessBuffSelection(native);
                const i=mode.pendingBuffs.findIndex(b=>b.effect.atk||b.effect.all);
                assert.ok(c.selectEndlessBuff(Math.max(i,0),native));
                out.buffs++;
            }
            if(floor===target){
                c.closeEndlessChallengeModal();
                c.recalculateStats();
                p.hp=p.maxHp;
                break;
            }
            mode.currentFloor++;
            mode.lastRewardedFloor=null;
            enemy=c.startEndlessFloor(native);
            p.hp=Math.floor(Number(mode.currentPlayerHp)||p.hp||p.maxHp);
        }
        assert.equal(mode.stats.totalKills-kills,out.chests);
        assert.ok(!mode.active&&mode.dailyEntered&&out.wins+out.losses<=11);
        out.gold=p.gold-gold;
        return out;
    }finally{
        c.Math=previous;
        s.pixelBattle=null;
    }
}

module.exports={tower};
