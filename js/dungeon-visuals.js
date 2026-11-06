(function () {
    'use strict';

    var difficultyIndex = { easy:0, normal:1, hard:2, hell:3, abyss:4 };
    var dungeonIds = ['exp', 'gold', 'equipment', 'material', 'boss'];

    function artStyle(dungeonId, index) {
        var x = (index % 3) * 50;
        var y = Math.floor(index / 3) * 100;
        return 'background-image:url("assets/dungeons/' + dungeonId + '-atlas.png");background-position:' + x + '% ' + y + '%;';
    }

    function artNode(dungeonId, index, className) {
        var node = document.createElement('div');
        node.className = className || 'dungeon-monster-art';
        node.setAttribute('style', artStyle(dungeonId, index));
        return node;
    }

    function decorateDungeonList() {
        var container = document.getElementById('dungeons-list');
        if (!container) return;
        Array.from(container.children).forEach(function (card, index) {
            var dungeonId = dungeonIds[index];
            if (!dungeonId || card.querySelector('.dungeon-list-art')) return;
            card.classList.add('dungeon-visual-card');
            card.insertBefore(artNode(dungeonId, 4, 'dungeon-monster-art dungeon-list-art'), card.firstChild);
        });
    }

    function decorateDungeonDetail(dungeonId, difficulty) {
        var content = document.getElementById('dungeon-detail-content');
        if (!content || !dungeonIds.includes(dungeonId)) return;
        var old = content.querySelector('.dungeon-detail-hero');
        if (old) old.remove();
        var hero = document.createElement('div');
        hero.className = 'dungeon-detail-hero';
        hero.appendChild(artNode(dungeonId, difficultyIndex[difficulty] || 0, 'dungeon-monster-art dungeon-detail-art'));
        hero.appendChild(artNode(dungeonId, 5, 'dungeon-monster-art dungeon-reward-emblem'));
        content.insertBefore(hero, content.firstChild);
    }

    function rewardItems(rewards) {
        var items = [];
        if (rewards.exp) items.push(['exp', '歷練', '+' + rewards.exp]);
        if (rewards.gold) items.push(['gold', '靈石', '+' + rewards.gold]);
        if (rewards.shards) items.push(['shard', '碎片', '+' + rewards.shards]);
        var materials = rewards.materials || {};
        if (materials.enhanceStone) items.push(['material', '強化石', '+' + materials.enhanceStone]);
        if (materials.reforgeStone) items.push(['material', '重鑄石', '+' + materials.reforgeStone]);
        (rewards.equipment || []).forEach(function (item) { items.push(['equipment', item.name, item.rarityLabel || '裝備']); });
        return items;
    }

    function decorateDungeonResult(dungeonId, rewards, isFirstClear) {
        var content = document.getElementById('dungeon-result-content');
        if (!content) return;
        var scene = document.createElement('div');
        scene.className = 'dungeon-reward-scene' + (isFirstClear ? ' is-first-clear' : '');
        scene.innerHTML = '<div class="dungeon-reward-rays"></div><div class="dungeon-reward-chest"></div>' +
            (isFirstClear ? '<div class="dungeon-first-clear-seal">首次通關</div>' : '') +
            '<div class="dungeon-reward-drops"></div>';
        var drops = scene.querySelector('.dungeon-reward-drops');
        rewardItems(rewards).forEach(function (item, index) {
            var drop = document.createElement('div');
            drop.className = 'dungeon-reward-drop is-' + item[0];
            drop.style.setProperty('--reward-delay', (index * 110 + 420) + 'ms');
            drop.innerHTML = '<span></span><b>' + item[1] + '</b><em>' + item[2] + '</em>';
            drops.appendChild(drop);
        });
        content.insertBefore(scene, content.firstChild);
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (typeof renderDungeonsList === 'function' && !renderDungeonsList.__visualHooked) {
            var originalList = renderDungeonsList;
            renderDungeonsList = function () { var result = originalList.apply(this, arguments); decorateDungeonList(); return result; };
            renderDungeonsList.__visualHooked = true;
        }
        if (typeof openDungeonDetail === 'function' && !openDungeonDetail.__visualHooked) {
            var originalDetail = openDungeonDetail;
            openDungeonDetail = function (dungeonId, difficulty) { var result = originalDetail.apply(this, arguments); decorateDungeonDetail(dungeonId, difficulty); return result; };
            openDungeonDetail.__visualHooked = true;
        }
        if (typeof showDungeonResult === 'function' && !showDungeonResult.__visualHooked) {
            var originalResult = showDungeonResult;
            showDungeonResult = function (dungeonId, difficulty, rewards, battleTime, record, isFirstClear) {
                var result = originalResult.apply(this, arguments);
                decorateDungeonResult(dungeonId, rewards, isFirstClear);
                return result;
            };
            showDungeonResult.__visualHooked = true;
        }
    });
})();
