// 角色名稱資料庫：姓氏 × 名字組合，另有道號。創角畫面可隨機取名，也可自行輸入。
(function (root) {
    'use strict';
    const surnames = [...new Set(('李 王 張 劉 陳 楊 趙 黃 周 吳 徐 孫 胡 朱 高 林 何 郭 馬 羅 梁 宋 鄭 謝 韓 唐 馮 于 董 蕭 程 曹 袁 鄧 許 傅 沈 曾 彭 呂 蘇 盧 蔣 蔡 賈 丁 魏 薛 葉 閻 余 潘 杜 戴 夏 鍾 汪 田 任 姜 范 方 石 姚 譚 廖 鄒 熊 金 陸 郝 孔 白 崔 康 毛 邱 秦 江 史 顧 侯 邵 孟 龍 萬 段 雷 錢 湯 尹 黎 易 常 武 喬 賀 賴 龔 文 '
        + '柳 雲 風 花 葉 溫 寧 洛 蘭 顏 楚 燕 冷 莫 秋 聞 凌 岳 衛 殷 簡 裴 霍 祁 晏 藍 明 桑 池 景 樓 尚 '
        + '上官 歐陽 司馬 諸葛 慕容 東方 南宮 西門 令狐 皇甫 獨孤 司徒 夏侯 軒轅 公孫 長孫 宇文 澹臺 百里 端木 北冥 聞人 尉遲 鍾離').split(' '))];
    const given = {
        male: ('長風 雲舟 清玄 子墨 景行 承影 無涯 懷瑾 天行 修遠 明軒 逸塵 凌霄 寒川 青山 鶴鳴 星河 靖遠 北辰 問天 驚鴻 朗月 玄策 雲崢 樂山 守拙 知白 行舟 昭明 載舟 '
            + '破軍 重光 棲梧 臨淵 扶搖 觀海 聽松 望舒 奉先 伯言 元朗 仲謀 劍秋 霜寒 烈 恆 毅 淵 澈 嶽 珩 昭 衡 朔 玦 凜 策 霆 曜 弈').split(' '),
        female: ('清歌 如月 雪晴 婉兮 靈犀 紫萱 若水 青璃 晚晴 素心 念慈 映雪 采薇 疏影 聽雨 知夏 芷若 凝香 雲裳 月見 棠梨 霜華 流螢 輕羽 南梔 初晴 錦瑟 暮雪 幽蘭 朝露 '
            + '時雨 浣溪 挽月 扶光 照影 拂衣 吟秋 攬星 枕書 拾翠 瑤 璃 嫣 寧 蘅 鳶 綰 漪 蕪 姝 苒 婧 玥 妍 霏 黛 瑾 芸 棠 靈').split(' '),
        neutral: ('無塵 青禾 見微 歸一 不語 長安 清和 雲深 知遠 行止 澄明 守一 逍遙 平生 如晦 渡川 觀瀾 問心 半夏 拾光 予安 既白 未央 允執 懷谷 息壤 辭樹 照夜 遠山 初七 '
            + '禾 川 舟 言 默 安 一 朝 野 微').split(' '),
    };
    // 道號：不帶俗家姓氏。
    const titlesA = '青 玄 紫 白 赤 蒼 雲 鶴 松 竹 霜 雪 星 月 風 雷 清 靜 明 虛 靈 丹 墨 寒 無 太 元 守 抱 觀'.split(' ');
    const titlesB = '陽 陰 虛 微 霞 鶴 松 塵 涯 極 一 真 玄 和 淵 衡 機 寂 素 樸 嶽 川 河 岫 崖 霄 冥 華 影 心'.split(' ');
    const suffixes = ['子', '道人', '真人', '散人', '居士', '山人', '客', ''];
    const KINDS = ['any', 'male', 'female', 'title'];
    const MAX = 12;
    const pick = (list, rng) => list[Math.floor(rng() * list.length)];
    function title(rng) {
        for (let i = 0; i < 20; i++) { const a = pick(titlesA, rng), b = pick(titlesB, rng); if (a !== b) return a + b + pick(suffixes, rng); }
        return '清虛子';
    }
    function person(kind, rng) {
        const pool = kind === 'male' || kind === 'female' ? (rng() < .8 ? given[kind] : given.neutral) : pick([given.male, given.female, given.neutral], rng);
        return pick(surnames, rng) + pick(pool, rng);
    }
    // kind: any（姓名或道號）、male、female、title（道號）。回傳不超過 12 字的名稱。
    function random(kind = 'any', rng = Math.random) {
        const style = KINDS.includes(kind) ? kind : 'any';
        const name = style === 'title' || style === 'any' && rng() < .15 ? title(rng) : person(style, rng);
        return [...name].slice(0, MAX).join('');
    }
    const count = {
        male: surnames.length * (given.male.length + given.neutral.length), female: surnames.length * (given.female.length + given.neutral.length),
        title: titlesA.length * titlesB.length * suffixes.length,
    };
    function bind(doc) {
        const input = doc.getElementById('character-name'), button = doc.getElementById('character-name-random'), style = doc.getElementById('character-name-style');
        if (!input || !button || button.dataset.bound) return;
        button.dataset.bound = '1';
        button.addEventListener('click', () => {
            let name = random(style?.value || 'any');
            for (let i = 0; i < 5 && name === input.value; i++) name = random(style?.value || 'any');
            input.value = name;
            input.dispatchEvent(new Event('input', {bubbles: true}));
        });
    }
    const api = {surnames, given, random, count, KINDS, MAX, bind};
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.PixelNames = api;
    if (root.document) {
        if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => bind(root.document));
        else bind(root.document);
    }
})(typeof window !== 'undefined' ? window : globalThis);
