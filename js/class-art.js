(function () {
    'use strict';

    var CLASS_ART = Object.freeze({
        '護法真君': 'assets/classes/guardian-true-lord.webp',
        '狂戰真君': 'assets/classes/berserker-true-lord.webp',
        '影殺真君': 'assets/classes/shadow-assassin-true-lord.webp',
        '道法真君': 'assets/classes/dao-true-lord.webp',
        '鐵壁真君': 'assets/classes/iron-wall-true-lord.webp',
        '劍仙真君': 'assets/classes/sword-immortal-true-lord.webp',
        '鏈甲真君': 'assets/classes/chain-armor-true-lord.webp',
        '靈智真君': 'assets/classes/spirit-wisdom-true-lord.webp',
        '雲霄真君': 'assets/classes/cloud-sky-true-lord.webp'
    });

    window.CLASS_ART = CLASS_ART;
    window.getClassArt = function (className) {
        return CLASS_ART[className] || 'assets/ui/body-paperdoll.webp';
    };
})();
