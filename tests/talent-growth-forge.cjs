'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');

const catalogs=new WeakMap(),lastDay=new WeakMap();
function catalog(c){
    if(!catalogs.has(c))catalogs.set(c,vm.runInContext('({FORGING_RECIPES,ZODIAC_SETS,RARITIES,busy:()=>isBattleInProgress})',c));
    return catalogs.get(c);
}

// Craft equippable treasures, not the expanded profession's collection records.
function treasure(c,p,recipes,m){
    c.CultivationExpandedUI?.ensureState();
    const slots=p.treasures||{};
    const choices=['sword_3','sword_2','sword_1','armor_2','armor_1','accessory_2']
        .map(id=>recipes[id])
        .sort((a,b)=>Number(!!slots[a.type])-Number(!!slots[b.type]));
    for(const r of choices){
        const main={weapon:'atk',armor:'def',accessory:'cultivationBonus'}[r.type];
        if((slots[r.type]?.stats?.[main]||0)>=r.stats[main])continue;
        if(p.ap<r.apCost||!c.checkForgingMaterials(r.materials))continue;
        const ap=p.ap,before={...p.forging.materials};
        const result=c.craftTreasure(r.id,{native:true});
        assert.ok(result.ok,r.id);
        m.forgeAttempts++;
        m.forgeSuccess+=Number(result.success);
        m.forgeAp=ap-p.ap;
        assert.equal(m.forgeAp,r.apCost);
        for(const [key,cost] of Object.entries(r.materials)){
            assert.equal(before[key]-p.forging.materials[key],cost);
            m.forgeMaterials+=cost;
        }
        return;
    }
}

function exchange(c,s,sets,m){
    if(!s.zodiac?.shards||!s.zodiac.obtainedSets)return;
    for(const [id,set] of Object.entries(sets)){
        const before=s.zodiac.shards[set.shardType]||0;
        if(before<set.shardCost)continue;
        const choices=Object.entries(set.pieces)
            .filter(([key])=>!s.zodiac.obtainedSets[id+'_'+key])
            .map(([key,piece])=>{
                const item={type:piece.slot,rarity:'zodiac',set:id,...piece.stats};
                const current=s.player.equipment[c.getPlayerEquipmentSlot(item)];
                return {key,gain:c.calculateEquipmentScore(item)-(current?c.calculateEquipmentScore(current):0)};
            }).sort((a,b)=>b.gain-a.gain);
        if(!choices.length)continue;
        const item=c.exchangeZodiacSet(id,choices[0].key,{native:true});
        if(!item)continue; // Inventory full; the production exchange refunds the shards.
        assert.equal(before-s.zodiac.shards[set.shardType],set.shardCost);
        m.zodiacShards+=set.shardCost;
        m.zodiacExchanges++;
    }
}

function candidate(c,s,reserve,stones,saving=false){
    const p=s.player;
    if(!saving&&!(stones>0&&p.gold>reserve))return null;
    const rarities=catalog(c).RARITIES;
    const equipped=Object.values(p.equipment).filter(Boolean);
    const all=equipped.concat(s.inventory.filter(item=>c.isPlayerEquipment(item)));
    let best=null;
    for(const item of equipped){
        if(item.set||!c.isPlayerEquipment(item)||all.filter(x=>String(x.id)===String(item.id)).length!==1)continue;
        const grade=rarities.find(r=>(r.id||r.name)===item.rarity);
        if(!grade)continue;
        const cost=c.getReforgeCosts(item.rarity);
        if(!saving&&(cost.gold>p.gold-reserve||cost.shards>p.shards||cost.stones>stones))continue;
        // Estimate the minimum primary stat before random rolls. Never reroll a
        // well-scaled item just to use up resources or undo a disappointing roll.
        const difficulty=c.audit.REGIONS[s.region]?.difficulty||1;
        const mult=(grade.budgetMultiplier??grade.multiplier)*(item.type==='weapon'||['ring','necklace','earring'].includes(item.type)?difficulty:Math.sqrt(difficulty));
        const weapon=item.type==='weapon',jewel=['ring','necklace','earring'].includes(item.type);
        const base=weapon?6+p.level*.85:jewel?3+p.level*.35:4+p.level*.55;
        const ratio=(item[weapon||jewel?'atk':'def']||0)/Math.max(1,Math.floor(base*mult));
        if(ratio<(saving?.5:.85)&&(!best||ratio<best.ratio))best={item,cost,ratio};
    }
    return best;
}
function reforgeDemand(f,s,reserve=0){
    f.h.api.setState(s);
    return candidate(f.h.context,s,reserve,Infinity)?.cost||null;
}
// A badly under-scaled piece the character cannot afford yet: from level 100 it saves up for it
// instead of spending every spare stone on crystals. GROWTH_NO_SAVE=1 restores the old policy.
function reforgeSaving(f,s){
    if(process.env.GROWTH_NO_SAVE==='1'||s.player.level<100)return null;
    f.h.api.setState(s);
    return candidate(f.h.context,s,0,Infinity,true);
}
function reforge(c,s,reserve,m){
    const best=candidate(c,s,reserve,s.materials?.reforgeStone);
    if(!best)return;
    // While saving for a broken piece, do not spend the savings on small rerolls of other pieces.
    const target=process.env.GROWTH_NO_SAVE==='1'||s.player.level<100?null:candidate(c,s,0,Infinity,true);
    if(target&&best.item!==target.item&&best.ratio>=.5)return;
    const p=s.player;
    const gold=p.gold,shards=p.shards,stones=s.materials.reforgeStone;
    assert.ok(c.reforgeEquipment(best.item.id));
    m.reforges++;
    m.reforgeGold=gold-p.gold;
    m.reforgeShards=shards-p.shards;
    m.reforgeStones=stones-s.materials.reforgeStone;
    assert.deepEqual({gold:m.reforgeGold,shards:m.reforgeShards,stones:m.reforgeStones},{...best.cost});
    assert.ok(p.gold>=reserve);
}

function forge(f,s,day,reserve=0){
    const c=f.h.context;
    assert.ok(Number.isInteger(day)&&day>0&&Number.isFinite(reserve)&&reserve>=0);
    const m={forgeAttempts:0,forgeSuccess:0,forgeAp:0,forgeMaterials:0,reforges:0,
        reforgeGold:0,reforgeShards:0,reforgeStones:0,zodiacExchanges:0,zodiacShards:0};
    if(day<=(lastDay.get(s)||0)||s.pixelBattle||c.PixelBattle?.active)return m;
    f.h.api.setState(s);
    const data=catalog(c);
    if(data.busy())return m;
    lastDay.set(s,day);
    const save=c.saveGame;
    try{
        c.saveGame=()=>true;
        treasure(c,s.player,data.FORGING_RECIPES,m);
        exchange(c,s,data.ZODIAC_SETS,m);
        reforge(c,s,reserve,m);
    }finally{c.saveGame=save;}
    return m;
}
module.exports={reforgeSaving,forge,reforgeDemand};
