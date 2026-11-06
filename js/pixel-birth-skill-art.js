(function (root) {
    'use strict';
    const ids = [
        'po-jun-jian-jue','kai-shan-zhan','zhui-hun-ci','san-cai-lian-zhan','zhu-xie-yi-ji','xue-sha-zhan',
        'lie-yan-jian-qi','han-shuang-feng-mai','jing-lei-jue','qing-mu-chan-shen','hou-tu-zhen-ji','wu-xing-lun-zhuan',
        'hui-chun-shu','jin-gang-hu-ti','qing-xin-jue','xuan-jia-fan-zhen','ji-feng-bu','ning-shen-jue',
        'po-jia-zhou','zhen-hun-yin','qu-san-jue','ni-ming-jue','jie-shi-fan-ji','tai-xu-gui-yi',
        'jian-xin-tong-ming','tie-gu','qiang-jian-ti-po','ling-qiao-shen-fa','dong-cha-xian-ji','zhi-ming-zhi-jue',
        'hui-xin-zhi-li','lian-huan-gong-shi','chuan-jia-jin','hu-ti-gang-qi','yin-xue','sheng-sheng-bu-xi',
        'xian-fa-zhi-ren','yu-zhan-yu-yong','yi-shou-wei-gong','jue-jing-fan-ji','bu-qu-yi-zhi','cheng-sheng-zhui-ji',
        'ling-li-hui-xiang','fa-shu-zhuan-zhu','jing-xin-tiao-xi','yuan-su-gong-ming','qu-ji-bi-xiong','tian-ming-juan-gu'
    ];
    const paths = Object.freeze(Object.fromEntries(ids.map(id => [id, `assets/birth-skills/${id}.webp`])));
    const api = Object.freeze({paths, get: id => Object.hasOwn(paths,id) ? paths[id] : null});
    root.PixelBirthSkillArt = api;
    if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
