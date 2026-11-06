(function () {
    'use strict';

    var activeCategory = 'general';
    function ensureModal() {
        var modal = document.getElementById('shard-overview-modal');
        if (modal) return modal;
        modal = document.createElement('div');
        modal.id = 'shard-overview-modal';
        modal.className = 'modal shard-overview-modal';
        modal.innerHTML = '<div class="modal-content"><div class="modal-header"><h2>🧩 碎片總覽</h2><p>依用途整理所有碎片與精華，數量互不混用</p></div><div class="shard-overview-tabs"><button data-category="general">通用材料</button><button data-category="growth">養成碎片</button><button data-category="special">特殊兌換</button></div><div id="shard-overview-list"></div><button class="modal-close-btn" onclick="closeShardOverview()">關閉</button></div>';
        document.body.appendChild(modal);
        modal.addEventListener('click', function (event) { if (event.target === modal) closeShardOverview(); });
        modal.querySelectorAll('[data-category]').forEach(function (button) {
            button.addEventListener('click', function () { render(button.dataset.category); });
        });
        return modal;
    }

    function image(src, extraClass) {
        return '<img class="shard-overview-art ' + (extraClass || '') + '" src="' + src + '" alt="">';
    }

    function fiveElementArt(element) {
        return '<span class="shard-overview-art shard-five-art" style="background-image:url(assets/five-elements/' + element + '-atlas.png)"></span>';
    }

    function row(item) {
        var action = item.action ? '<button class="shard-overview-action" onclick="openShardDestination(\'' + item.action + '\')">前往</button>' : '';
        return '<div class="shard-overview-row" style="--shard-color:' + item.color + '">' + item.art + '<div class="shard-overview-info"><div class="shard-overview-name">' + item.name + (item.badge ? '<small>' + item.badge + '</small>' : '') + '</div><div class="shard-overview-use">' + item.use + '</div></div><strong class="shard-overview-count">' + item.amount.toLocaleString() + '</strong>' + action + '</div>';
    }

    function buildRows(category, data) {
        if (category === 'general') {
            var rows = [{name:'裝備碎片',amount:data.equipment,use:'分解裝備取得，用於碎片商店、強化與賭博商人',color:'#55a8e8',art:image('assets/items/equipment-fragment.webp'),action:'shop'}];
            if (data.typed.equipment) rows.push({name:'裝備碎片',badge:'無盡庫',amount:data.typed.equipment,use:'無盡挑戰寶箱取得，獨立於通用裝備碎片',color:'#79bff1',art:image('assets/items/equipment-fragment.webp')});
            if (data.typed.elemental) rows.push({name:'元素碎片',badge:'無盡庫',amount:data.typed.elemental,use:'無盡挑戰特殊獎勵',color:'#d6b7ef',art:image('assets/items/elemental-shard.webp')});
            return rows;
        }
        if (category === 'growth') {
            var growth = [{name:'隨從碎片',amount:data.companion,use:'重複隨從與專屬裝備轉換，用於隨從養成',color:'#e5c05b',art:image('assets/items/companion-shard.webp'),action:'companion'}];
            if (data.typed.companion) growth.push({name:'隨從碎片',badge:'無盡庫',amount:data.typed.companion,use:'無盡挑戰寶箱取得，獨立於一般隨從碎片',color:'#d9b861',art:image('assets/items/companion-shard.webp')});
            if (data.typed.card) growth.push({name:'卡牌碎片',badge:'無盡庫',amount:data.typed.card,use:'無盡挑戰寶箱取得，尚未分配品階',color:'#a878d1',art:image('assets/items/card-shard.webp'),action:'card'});
            Object.keys(data.cards).forEach(function (rarity) { growth.push({name:getCardRarityLabel(rarity) + '卡牌碎片',amount:data.cards[rarity],use:'回收同品階卡牌取得，用於卡牌兌換與升級',color:getCardRarityColor(rarity),art:image('assets/items/card-shard.webp'),action:'card'}); });
            growth.push({name:'龍族碎片',amount:data.pets.dragon,use:'龍族靈獸進化與覺醒',color:'#e36b43',art:image('assets/items/dragon-shard.webp'),action:'pet'});
            growth.push({name:'機關族碎片',amount:data.pets.mecha,use:'機關族靈獸進化與覺醒',color:'#54bdb4',art:image('assets/items/mecha-shard.webp'),action:'pet'});
            growth.push({name:'虛空族碎片',amount:data.pets.void,use:'虛空族靈獸進化與覺醒',color:'#aa67db',art:image('assets/items/void-shard.webp'),action:'pet'});
            if (data.typed.dragon) growth.push({name:'龍族碎片',badge:'無盡庫',amount:data.typed.dragon,use:'無盡挑戰寶箱取得，獨立於靈獸養成庫',color:'#d97750',art:image('assets/items/dragon-shard.webp')});
            if (data.typed.mecha) growth.push({name:'機關族碎片',badge:'無盡庫',amount:data.typed.mecha,use:'無盡挑戰寶箱取得，獨立於靈獸養成庫',color:'#62aaa5',art:image('assets/items/mecha-shard.webp')});
            if (data.typed.void) growth.push({name:'虛空族碎片',badge:'無盡庫',amount:data.typed.void,use:'無盡挑戰寶箱取得，獨立於靈獸養成庫',color:'#9b69c0',art:image('assets/items/void-shard.webp')});
            return growth;
        }
        var special = [{name:'輪迴碎片',amount:data.reincarnation,use:'迭代寶箱取得，用於兌換輪迴仙途套裝',color:'#e96d55',art:image('assets/items/reincarnation-shard.webp'),action:'reincarnation'}];
        if (data.typed.reincarnation) special.push({name:'輪迴碎片',badge:'無盡庫',amount:data.typed.reincarnation,use:'無盡挑戰寶箱取得，獨立於迭代兌換庫',color:'#dc826d',art:image('assets/items/reincarnation-shard.webp')});
        [['metal','金行精華','#e9c75c'],['wood','木行精華','#69c98b'],['water','水行精華','#65bde8'],['fire','火行精華','#f16c4f'],['earth','土行精華','#d5a95d']].forEach(function (entry) { special.push({name:entry[1],amount:data.zodiac[entry[0]],use:'五行秘境掉落，用於兌換對應五行套裝',color:entry[2],art:fiveElementArt(entry[0]),action:'zodiac'}); });
        return special;
    }

    function render(category) {
        activeCategory = category || activeCategory;
        var data = typeof getShardOverviewData === 'function' ? getShardOverviewData() : null;
        if (!data) return;
        var modal = ensureModal();
        modal.querySelectorAll('[data-category]').forEach(function (button) { button.classList.toggle('active', button.dataset.category === activeCategory); });
        document.getElementById('shard-overview-list').innerHTML = buildRows(activeCategory, data).map(row).join('');
    }

    window.openShardOverview = function () { var modal = ensureModal(); modal.style.removeProperty('display'); modal.classList.add('active'); render(activeCategory); };
    window.closeShardOverview = function () { var modal = document.getElementById('shard-overview-modal'); if (modal) { modal.classList.remove('active'); modal.style.removeProperty('display'); } };
    window.openShardDestination = function (target) { closeShardOverview(); var actions = {shop:'openShardShopModal',companion:'openCompanionModal',card:'openCardModal',pet:'openPetModal',reincarnation:'openShardExchangeModal',zodiac:'openZodiacTempleModal'}; var fn = window[actions[target]]; if (typeof fn === 'function') fn(); };

    document.addEventListener('DOMContentLoaded', function () {
        var count = document.getElementById('player-shards');
        var resource = count && count.closest('.resource');
        if (resource) { resource.classList.add('shard-overview-trigger'); resource.tabIndex = 0; resource.title = '開啟碎片總覽'; resource.addEventListener('click', openShardOverview); resource.addEventListener('keydown', function (event) { if (event.key === 'Enter' || event.key === ' ') openShardOverview(); }); }
    });
}());
