'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {reforgeDemand,reforgeSaving}=require('./talent-growth-forge.cjs');

const visits=new WeakMap(),catalogs=new WeakMap();
function catalog(c){
    if(!catalogs.has(c)){
        if(!c.PixelJourneyData){
            const filename=require.resolve('../js/pixel-journey-data.js');
            vm.runInContext(fs.readFileSync(filename,'utf8'),c,{filename});
        }
        const offers=['recovery','other'].flatMap(tab=>c.PixelJourneyData.shop(tab));
        const data=vm.runInContext('({FORGING_RECIPES,ZODIAC_EQUIPMENT,busy:()=>isBattleInProgress})',c);
        catalogs.set(c,{...data,offer:type=>offers.find(item=>(item.subtype||item.type)===type)});
    }
    return catalogs.get(c);
}

function cards(c,s,m){
    // Spend card fragments on one missing card before upgrading the active deck.
    const deck=s.cards,slot=deck.equipped.indexOf(null);
    // Only dismantle a level-one spare of a card already in the deck, same grade.
    const active=deck.equipped.filter(Boolean).map(id=>c.getCultivationCardInstance(id)).filter(Boolean);
    const spare=deck.collection.find(card=>card.level===1&&!deck.equipped.includes(card.uuid)&&
        active.some(a=>a.id===card.id&&a.rarity===card.rarity&&a.level<10));
    if(spare){
        const before=deck.shards[spare.rarity]||0;
        assert.ok(c.salvageCard(spare.uuid));
        assert.equal(deck.shards[spare.rarity]-before,c.getShardAmount(spare.rarity));
        m.cardSalvages++;
    }
    if(slot>=0&&!deck.collection.some(card=>c.isCultivationCardEligibleForSlot(card,slot))){
        const template=c.getCultivationCardTemplates().find(t=>!deck.collection.some(card=>card.id===t.id));
        const grade=c.CultivationCardSystem.cardGrades.find(g=>deck.shards[g.id]>=c.getShardAmount(g.id)*5);
        if(template&&grade){
            const cost=c.getShardAmount(grade.id)*5,before=deck.shards[grade.id];
            assert.ok(c.buyCardWithShards(template.id,grade.id,cost,{keepShop:true}));
            assert.equal(before-deck.shards[grade.id],cost);
            const acquired=deck.collection.find(card=>card.id===template.id);
            c.equipCard(acquired.uuid,slot+1);
            assert.equal(deck.equipped[slot],acquired.uuid);
            m.cardExchanges++;m.cardShards+=cost;
        }
    }
    const equipped=deck.equipped.filter(Boolean).map(id=>c.getCultivationCardInstance(id))
        .filter(card=>card&&card.level<10).sort((a,b)=>a.level-b.level);
    for(const card of equipped){
        const cost=c.getUpgradeShardCost(card.level,card.rarity),before=deck.shards[card.rarity]||0;
        if(before<cost)continue;
        const level=card.level;
        assert.ok(c.upgradeCard(card.uuid));
        assert.equal(card.level,level+1);
        assert.equal(before-deck.shards[card.rarity],cost);
        m.cardUps++;m.cardShards+=cost;
        break;
    }
}

function companion(c,s,m,definitions){
    const team=s.companions,id=team.active;
    if(!id)return;
    for(const item of team.ownedEquipment||[]){
        if(definitions[item.id]?.zodiac!==id)continue;
        const slot=c.getEquipmentSlot(item.id);
        if(!team.equipment?.[id]?.[slot])c.equipZodiacEquipment(item.id);
        if(team.equipment?.[id]?.[slot]!==item.id||item.level>=10)continue;
        const cost=item.level*10+20,before=team.shards||0;
        if(before<cost)continue;
        const level=item.level;
        c.upgradeEquipment(item.id);
        assert.equal(item.level,level+1);
        assert.equal(before-team.shards,cost);
        m.companionUps++;m.companionShards+=cost;
        break;
    }
}

function market(f,s,day,reserve=0){
    assert.ok(Number.isInteger(day)&&day>=1&&Number.isFinite(reserve)&&reserve>=0);
    const m={marketSpent:0,marketBuys:0,materialChests:0,reforgeBoxes:0,reforgeStonesBought:0,
        supplyBuys:0,hpCrystals:0,bagExpands:0,cardSalvages:0,cardExchanges:0,cardUps:0,cardShards:0,companionUps:0,companionShards:0};
    const c=f.h.context,p=s.player,gold=p.gold,floor=reserve;
    if(day<=(visits.get(s)||0)||s.pixelBattle||c.PixelBattle?.active)return m;
    f.h.api.setState(s);
    const {offer,FORGING_RECIPES,ZODIAC_EQUIPMENT,busy}=catalog(c);
    if(busy())return m;
    visits.set(s,day);
    // Same single-unit transaction as buyGeneralItemBatch, with live prices and limits.
    function buy(item){
        const before=p.gold;
        if(before-item.price<reserve)return false;
        const ok=c.buyGeneralItem(item,true);
        assert.equal(before-p.gold,ok?item.price:0,item.name);
        if(ok){m.marketSpent+=item.price;m.marketBuys++}
        return ok;
    }
    const previous={openBagModal:c.openBagModal,updateCardModal:c.updateCardModal,updateCompanionModal:c.updateCompanionModal};
    try{
        c.openBagModal=c.updateCardModal=c.updateCompanionModal=()=>{};
        // At most one chest when no affordable, useful recipe can be crafted today.
        const stat={weapon:'atk',armor:'def',accessory:'cultivationBonus'};
        const upgrades=Object.values(FORGING_RECIPES).filter(r=>r.apCost<=p.ap&&
            (p.treasures?.[r.type]?.stats?.[stat[r.type]]||0)<r.stats[stat[r.type]]);
        if(upgrades.length&&!upgrades.some(r=>c.checkForgingMaterials(r.materials))){
            const chest=()=>s.inventory.find(i=>i.subtype==='forging_material_chest');
            if(chest()||buy(offer('forging_material_chest'))){
                const before=chest().quantity||1;
                assert.ok(c.useConsumable(chest().id));
                assert.equal(chest()?.quantity||0,before-1);
                m.materialChests++;
            }
        }
        const box=offer('reforge_stone_box'),stones=s.materials.reforgeStone||0;
        const cost=reforgeDemand(f,s,reserve+box.price);
        // Save up across days: a high-grade reforge needs more stones than one day's boxes give.
        if(cost&&cost.stones>stones){
            while(s.materials.reforgeStone<cost.stones&&buy(box))m.reforgeBoxes++;
            m.reforgeStonesBought=s.materials.reforgeStone-stones;
            assert.equal(m.reforgeStonesBought,m.reforgeBoxes*box.value);
            if(s.materials.reforgeStone>=cost.stones)reserve+=cost.gold;
        }
        // Save for the worst piece when it is still out of reach; stones for it are bought first.
        let saving=0;const target=reforgeSaving(f,s)?.cost;
        if(target){
            while(s.materials.reforgeStone<target.stones&&buy(box))m.reforgeBoxes++;
            m.reforgeStonesBought=s.materials.reforgeStone-stones;
            saving=target.gold;
        }
        // Buy permanent space only near capacity, never exceed the permanent cap.
        const bag=offer('bag_expand');
        if(s.inventory.length>=s.maxInventory-12&&c.ClassTalents.permanentCapacity(s)+bag.value<=100&&buy(bag))
            m.bagExpands++;
        // Keep one fatal-hit safeguard for harder runs and two basic healing doses.
        if(p.level>=35&&!p.buffs?.some(b=>b.type==='guardian')&&buy(offer('guardian_charm')))m.supplyBuys++;
        const stock=s.inventory.reduce((n,item)=>n+(item.type==='consumable'&&
            ['hp_percent','hp_fixed','hp','hp_potion'].includes(item.subtype)?item.quantity||1:0),0);
        for(let i=stock;i<2&&buy(offer('hp_percent'));i++)m.supplyBuys++;
        // Avoid stacking unlimited crystals: one per ten levels, at most one per day.
        const crystal=()=>({...offer('hp_crystal'),price:c.getHpCrystalPrice()});
        if(process.env.GROWTH_FULL==='1'){
            // Long runs put spare gold into crystals while keeping 50,000 for gear.
            for(let i=0;i<30&&p.gold-crystal().price>=reserve+saving+50000&&buy(crystal());i++)m.hpCrystals++;
        }else if((p.shopHpBonus||0)<Math.floor(p.level/10)*crystal().value&&buy(crystal()))m.hpCrystals++;
        cards(c,s,m);
        companion(c,s,m,ZODIAC_EQUIPMENT);
    }finally{Object.assign(c,previous)}
    assert.equal(gold-p.gold,m.marketSpent);
    assert.ok(m.marketSpent<=Math.max(0,gold-floor));
    return m;
}
module.exports={market};
