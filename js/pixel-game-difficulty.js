(function(root,factory){
    'use strict';
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelGameDifficulty=api;
})(typeof window==='undefined'?globalThis:window,function(){
    'use strict';
    const profiles=Object.freeze({
        easy:Object.freeze({name:'簡單',hp:.75,atk:.70,reward:1}),
        normal:Object.freeze({name:'普通',hp:1,atk:1,reward:1}),
        hard:Object.freeze({name:'困難',hp:1.30,atk:1.25,reward:1.25}),
        hell:Object.freeze({name:'地獄',hp:1.65,atk:1.50,reward:1.50})
    });
    function validate(id){if(id!==undefined&&(typeof id!=='string'||!Object.hasOwn(profiles,id)))throw Error('遊戲難度格式不正確。');return id;}
    function profile(id){validate(id);return profiles[id||'normal'];}
    function applyEnemy(enemy,id){
        if(!enemy||enemy.gameDifficulty!==undefined)return enemy;
        const p=profile(id),maxHp=enemy.maxHp||enemy.hp;enemy.gameDifficulty=id||'normal';
        enemy.hp=Math.max(1,Math.floor(enemy.hp*p.hp));
        enemy.maxHp=Math.max(enemy.hp,Math.floor(maxHp*p.hp));
        enemy.atk=Math.max(1,Math.floor(enemy.atk*p.atk));
        if(enemy.baseAtk!==undefined)enemy.baseAtk=Math.max(1,Math.floor(enemy.baseAtk*p.atk));
        return enemy;
    }
    function reward(amount,id){const value=Number(amount);return Number.isFinite(value)&&value>0?Math.floor(value*profile(id).reward):0;}
    // 材料這類一次只給幾個的獎勵：小數部分按機率進位，否則 ×1.25、×1.5 對 1 個材料永遠沒有加成。
    function rewardCount(amount,id,rng=Math.random){const value=Number(amount);if(!Number.isFinite(value)||value<=0)return 0;const scaled=value*profile(id).reward,whole=Math.floor(scaled+1e-9);return whole+(rng()<scaled-whole?1:0);}
    return Object.freeze({profiles,validate,profile,applyEnemy,reward,rewardCount});
});
