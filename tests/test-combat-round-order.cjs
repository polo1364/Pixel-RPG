'use strict';
const assert=require('node:assert/strict');
const {advanceRound}=require('../js/combat-turn-runtime.js');
for(const [p,e] of [[120,100],[100,120],[100,100],[300,40]]){
    const bars={player:0,enemy:0}, counts={player:0,enemy:0};
    let used=null;
    for(let n=0;n<200;n++){
        let actor;
        for(let tick=0;!actor&&tick<200;tick++)actor=advanceRound(bars,used,p,e,100);
        assert.ok(actor);
        assert.notEqual(actor,used);
        if(!n){
            assert.equal(actor,p>=e?'player':'enemy');
            assert.ok(Math.abs(Math.min(bars.player,bars.enemy)-100*Math.min(p,e)/Math.max(p,e))<1e-6);
        }
        counts[actor]++;bars[actor]=0;used=used?null:actor;
    }
    assert.deepEqual(counts,{player:100,enemy:100});
}
const bars={player:99,enemy:99.9};
assert.equal(advanceRound(bars,null,100,100,50),'enemy');
assert.ok(Math.abs(bars.player-99.1)<1e-6);
assert.equal(advanceRound({player:100,enemy:20},'player',300,40,50),null);
console.log('PASS waiting ATB: 400 rounds, same-tick arrival, banked gauge');
