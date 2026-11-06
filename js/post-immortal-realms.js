(function initPostImmortalRealms(global){
    'use strict';

    const definitions = [
        ['earth_immortal','地仙境',52000,2.20,{atk:48,def:48,hp:240},'心魔抗性、仙階裝備'],
        ['heaven_immortal','天仙境',119600,2.25,{atk:62,def:58,hp:300},'新悟道層、天劫事件'],
        ['golden_immortal','金仙境',275080,2.30,{atk:78,def:76,hp:390},'永久減傷、仙丹'],
        ['mystic_immortal','玄仙境',660192,2.35,{atk:98,def:92,hp:500},'功法協同強化'],
        ['taiyi_golden_immortal','太乙金仙境',1584461,2.40,{atk:125,def:118,hp:650},'五行與心魔互制'],
        ['daluo_golden_immortal','大羅金仙境',3961153,2.45,{atk:160,def:150,hp:840},'離線收益與行動速度強化'],
        ['nine_heavens_mystic_immortal','九天玄仙境',9902883,2.50,{atk:205,def:192,hp:1080},'高階副本、神階裝備'],
        ['divine_lord','神君境',25747496,2.55,{atk:265,def:248,hp:1400},'個人神域被動效果'],
        ['divine_king','神王境',66943490,2.60,{atk:345,def:320,hp:1820},'終局心魔試煉與道藏'],
    ];
    const realms = Object.freeze(definitions.map(([id,name,baseExp,expMultiplier,bonus,unlock]) => Object.freeze({
        id,name,icon:'✦',maxLayers:9,baseExp,expMultiplier,color:'#e8c875',
        bonus:Object.freeze(bonus),unlock,
        image:`assets/cultivation/realms/realm-${id.replaceAll('_','-')}.webp`,
    })));
    const byId = new Map(realms.map(item => [item.id,item]));

    global.PostImmortalRealms = Object.freeze({
        realms,
        getById:id => byId.get(id) || null,
        getNext:id => realms[realms.findIndex(item => item.id === id) + 1] || null,
        isFinal:id => id === realms[realms.length - 1].id,
    });
})(typeof window !== 'undefined' ? window :globalThis);
