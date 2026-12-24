(function(root){
    'use strict';
    const catalog = {
recovery:[
                {name:'小回血丹',desc:'[立即] 回復25%最大氣血',price:75,type:'hp_percent',value:0.25,icon:'🧪'},{name:'中回血丹',desc:'[立即] 回復40%最大氣血',price:135,type:'hp_percent',value:0.40,icon:'🧪'},{name:'大回血丹',desc:'[立即] 回復60%最大氣血',price:225,type:'hp_percent',value:0.60,icon:'🧪'},{name:'極品回血丹',desc:'[立即] 回復100%最大氣血',price:450,type:'hp_percent',value:1.00,icon:'✨'},{name:'小回氣丹',desc:'[立即] 回復5點體力',price:90,type:'ap_fixed',value:5,icon:'⚡'},{name:'中回氣丹',desc:'[立即] 回復10點體力',price:165,type:'ap_fixed',value:10,icon:'⚡'},{name:'大回氣丹',desc:'[立即] 回復20點體力',price:300,type:'ap_fixed',value:20,icon:'⚡'},{name:'戰鬥補給包',desc:'[立即] 回復50%最大氣血 + 10點體力',price:330,type:'both_percent',hpPercent:0.50,ap:10,icon:'🎁'},{name:'完全補給包',desc:'[立即] 回復100%最大氣血 + 20點體力',price:660,type:'both_percent',hpPercent:1.00,ap:20,icon:'🎁'},{name:'再生藥劑',desc:'[持續5戰] 每回合回復5%最大氣血',price:240,type:'hp_regen',value:0.05,duration:5,icon:'💚'},{name:'活力藥劑',desc:'[持續3戰] 每回合回復10%最大氣血 + 2點體力',price:360,type:'both_regen',hpValue:0.10,apValue:2,duration:3,icon:'💚'}
            ],
battle:[
                {name:'煙霧彈',desc:'[持續1戰] 敵人攻擊力-25%',price:180,type:'smoke_bomb',value:0.25,duration:1,icon:'💨'},{name:'強化藥水',desc:'[持續3戰] 攻擊+15%、防禦+15%',price:260,type:'power_potion',duration:3,icon:'💪'},{name:'偵查卷軸',desc:'[使用3次] 顯示敵人詳細資訊(HP/ATK/DEF/掉落率)',price:200,type:'scout_scroll',value:3,icon:'🔍'},{name:'歷練藥水',desc:'[持續3戰] 歷練獲得+40%',price:220,type:'exp_potion',value:0.4,duration:3,icon:'📚'},{name:'幸運藥水',desc:'[持續3戰] 掉落率+35%',price:240,type:'luck_potion',value:0.35,duration:3,icon:'🍀'},{name:'狂戰藥劑',desc:'[持續5戰] 攻擊+25%、防禦-10%',price:280,type:'berserk_potion',duration:5,icon:'🔥'}
            ],
other:[
                {name:'背包擴充券',desc:'[永久] 永久增加背包 +5 格(最多10次)',price:500,type:'bag_expand',value:5,maxPurchase:10,icon:'🎒'},{name:'回氣丹',desc:'[立即] 立即回復 10 點體力',price:240,type:'ap_potion',value:10,icon:'⚡'},{name:'重置石',desc:'[每日1次] 重置所有每日任務',price:1000,type:'reset_daily',maxPurchase:1,resetDaily:true,icon:'🔄'},{name:'生命結晶',desc:'[永久] 永久增加最大HP +50',price:500,type:'hp_crystal',value:50,icon:'💖'},{name:'護身符',desc:'[一次性] 受到致命傷時保留1HP',price:500,type:'guardian_charm',value:1,icon:'🛡️'},{name:'祝福靈丹',desc:'[持續5戰] 所有屬性+8%',price:350,type:'blessing_potion',duration:5,icon:'✨'}
            ]
    };
    root.PixelJourneyData={shop(tab){const items=catalog[tab] || [];const list=tab==='other'?items.concat(Object.values(root.GeneralShopItems?.catalog || {})):items.slice();
        // 生命結晶 shows its live price and is bought one at a time, because the price climbs.
        return list.map(item=>item.type==='hp_crystal'&&typeof root.getHpCrystalPrice==='function'?{...item,price:root.getHpCrystalPrice(item.price),single:true,desc:item.desc+'；每 10 級可用原價買 1 顆，超出後越買越貴'}:item);}};
})(window);
