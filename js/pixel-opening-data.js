(function (root) {
    'use strict';
    // Exact excerpts of ch00 dialogue. Titles and speakers come from live story/NPC data.
    const excerpts = [
        ['guardian', '沒有名字的人，也有人守嗎？'],
        ['berserker', '今晚，你還記得自己為何握刀嗎？'],
        ['shadow', '有人把你的行蹤和這棵樹連在一起。'],
        ['dao', '如果經書寫的都是真的，樹就不該暗。'],
        ['iron', '守住人和守住一扇門，有時不是同一件事。'],
        ['sword', '我建議先看清它為什麼斷。'],
        ['chain', '你家傳的工藝裡，有這種不肯放人的做法嗎？'],
        ['spirit', '可這回樹先暗了，報表才改了。'],
        ['cloud', '它落下來時還亮著，碰到古樹的影子就暗了。']
    ];
    function create(story, names, art) {
        const shots = [{kind:'village', start:0, duration:6000}];
        for (const [index, [id, quote]] of excerpts.entries()) {
            const route = story.routes.find(r => r.id === id);
            if (!route || !route.intro.some(line => line.includes(quote))) throw Error(`片頭字幕與序章不符：${id}`);
            const speaker = names.find(n => n.id === route.start)?.name;
            if (!speaker || !art[route.className]) throw Error(`片頭角色資料缺漏：${id}`);
            shots.push({kind:'class', id, start:6000 + index * 5000, duration:5000,
                className:route.className, title:route.title, speaker, quote, art:art[route.className]});
        }
        shots.push({kind:'title', start:51000, duration:9000});
        return shots.map(shot => Object.freeze(shot));
    }
    const api = {create, duration:60000, background:'assets/scenes/cultivation-village-night.png'};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelOpeningData = api;
})(typeof window !== 'undefined' ? window : globalThis);
