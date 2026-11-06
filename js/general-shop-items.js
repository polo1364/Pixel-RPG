(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.GeneralShopItems = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    const catalog = Object.freeze({
        enhance_stone_bag: Object.freeze({name:'強化石袋',desc:'[立即] 獲得 10 顆強化石',price:1000,maxPurchase:5,resetDaily:true,type:'enhance_stone_bag',value:10,icon:'🔨'}),
        reforge_stone_box: Object.freeze({name:'重鑄石匣',desc:'[立即] 獲得 3 顆重鑄石',price:2500,maxPurchase:3,resetDaily:true,type:'reforge_stone_box',value:3,icon:'💠'}),
        forge_guard_charm: Object.freeze({name:'煉器護符',desc:'[消耗品] 強化 +11 以上失敗時防止降級',price:1500,maxPurchase:3,resetDaily:true,type:'shop_consumable',subtype:'forge_guard_charm',icon:'🧿'}),
        affix_lock_talisman: Object.freeze({name:'詞條鎖靈符',desc:'[消耗品] 重鑄時保留一條前綴或後綴',price:3000,maxPurchase:2,resetDaily:true,type:'shop_consumable',subtype:'affix_lock_talisman',icon:'🔒'}),
        forging_material_chest: Object.freeze({name:'百煉材料箱',desc:'[消耗品] 隨機獲得三組煉丹或煉器材料',price:2000,maxPurchase:3,resetDaily:true,type:'shop_consumable',subtype:'forging_material_chest',icon:'📦'})
    });

    const clone = value => JSON.parse(JSON.stringify(value));

    function createInventoryItem(subtype, quantity, idFactory) {
        const definition = catalog[subtype];
        if (!definition || definition.type !== 'shop_consumable') return null;
        return {
            id:idFactory(),
            name:definition.name,
            description:definition.desc,
            type:'consumable',
            subtype:subtype,
            quantity:Math.max(1,Math.floor(Number(quantity) || 1)),
            stackable:true,
            icon:definition.icon
        };
    }

    function consumeStack(inventory, subtype, quantity) {
        if (!Array.isArray(inventory)) return false;
        const required = Math.max(1,Math.floor(Number(quantity) || 1));
        const item = inventory.find(entry => entry && entry.type === 'consumable' && entry.subtype === subtype);
        if (!item || (Number(item.quantity) || 1) < required) return false;
        item.quantity = (Number(item.quantity) || 1) - required;
        if (item.quantity === 0) inventory.splice(inventory.indexOf(item),1);
        return true;
    }

    const commonMaterialPool = [
        {key:'iron',min:3,max:6},
        {key:'spirit_stone',min:2,max:4},
        {key:'monster_core',min:1,max:3},
        {key:'herb',min:3,max:6}
    ];

    function rollAmount(entry, rng) {
        return entry.min + Math.floor(rng() * (entry.max - entry.min + 1));
    }

    function rollMaterialChest(rng) {
        const random = typeof rng === 'function' ? rng :Math.random;
        const common = {};
        const bonus = {};
        for (let index = 0;index < 3;index++) {
            const poolIndex = Math.min(commonMaterialPool.length - 1,Math.floor(random() * commonMaterialPool.length));
            const entry = commonMaterialPool[poolIndex];
            common[entry.key] = (common[entry.key] || 0) + rollAmount(entry,random);
        }
        if (random() < 0.20) bonus.rare_herb = 1;
        if (random() < 0.15) bonus.rare_metal = 1;
        if (random() < 0.05) {
            const rewardKey = random() < 0.5 ? 'enhanceStone' :'reforgeStone';
            bonus[rewardKey] = rewardKey === 'enhanceStone' ? 5 :2;
        }
        return {common,bonus};
    }

    function getLockableAffixes(item) {
        return ['prefix','suffix'].filter(position => {
            const affix = item && item.equipmentAffix && item.equipmentAffix[position];
            return affix && !(affix.effect && affix.effect.element);
        }).map(position => ({
            position:position,
            label:item.equipmentAffix[position].name || position,
            value:clone(item.equipmentAffix[position])
        }));
    }

    function applyLockedAffix(item, lock) {
        if (!item || !item.equipmentAffix || !lock || !['prefix','suffix'].includes(lock.position) || !lock.value) return false;
        item.equipmentAffix[lock.position] = clone(lock.value);
        return true;
    }

    return {catalog,createInventoryItem,consumeStack,rollMaterialChest,getLockableAffixes,applyLockedAffix};
});
