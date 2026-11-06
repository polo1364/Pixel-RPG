(function initHeartDemonEvents(global){
    'use strict';
    const labels = Object.freeze({
        greed:'貪慾',wrath:'嗔怒',ignorance:'愚痴',pride:'傲慢',suspicion:'猜忌',
    });
    const sourceLabels = Object.freeze({
        extra_reward:'索取額外獎勵',repeated_defeat:'連續戰敗',
        unprepared_breakthrough:'準備不足仍嘗試突破',reckless_low_hp:'低氣血仍強行戰鬥',
        loadout_churn:'短時間反覆更換配置',meditation:'打坐淨心',
        cleansing_pill:'服用清心丹',heart_demon_trial_victory:'戰勝心魔',
    });
    const stages = Object.freeze({
        clear:'清明',disturbed:'微擾',growth:'滋生',corruption:'侵蝕',eruption:'爆發',
    });
    const cleansingPills = Object.freeze(Object.keys(labels).map(target => Object.freeze({
        id:`heart_cleansing_${target}`,name:`${labels[target]}清心丹`,target,baseCleanse:15,
    })));
    const imageFor = (type,stage) =>
        `assets/cultivation/heart-demons/heart-demon-${type}-${stage}.webp`;
    const trialProfiles = Object.freeze(Object.keys(labels).map(type => Object.freeze({
        type,name:`${labels[type]}心魔`,images:Object.freeze({
            growth:imageFor(type,'growth'),
            corruption:imageFor(type,'corruption'),
            eruption:imageFor(type,'eruption'),
        }),
    })));
    const event = (id,heartDemon,temptation,resist) => Object.freeze({
        id,heartDemon,minStage:'growth',
        choices:Object.freeze([
            {id:'indulge',label:temptation,requirements:null,rewards:{goldMultiplier:1.25},heartDemonDelta:10},
            {id:'resist',label:resist,requirements:null,rewards:{clarityMinutes:15},heartDemonDelta:-8},
        ]),
    });
    const events = Object.freeze([Object.freeze({
        id:'greed_illusion',heartDemon:'greed',minStage:'growth',
        choices:Object.freeze([
            {id:'take',label:'取走寶物',requirements:null,rewards:{goldMultiplier:1.5},heartDemonDelta:12},
            {id:'leave',label:'克制離開',requirements:null,rewards:{clarityMinutes:20},heartDemonDelta:-8},
            {id:'see_through',label:'看破幻境',requirements:{enlightenmentNode:'ce_technique_single_thought'},rewards:{heartDemonDelta:-18},heartDemonDelta:0},
        ]),
    }),
    event('wrath_provocation','wrath','以怒還擊','按劍止怒'),
    event('ignorance_fork','ignorance','隨念妄行','靜觀辨道'),
    event('pride_worship','pride','受眾人奉承','斂心自省'),
    event('suspicion_whisper','suspicion','猜疑同伴','坦誠查證')]);
    global.HeartDemonEvents = Object.freeze({
        labels,sourceLabels,stages,cleansingPills,trialProfiles,events,imageFor,
    });
})(typeof window !== 'undefined' ? window :globalThis);
