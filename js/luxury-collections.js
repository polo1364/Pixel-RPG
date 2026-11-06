(function () {
    'use strict';

    function ui() {
        return window.ItemCardUI;
    }

    function state() {
        try {
            return gameState;
        } catch (error) {
            return null;
        }
    }

    function ready() {
        return !!(ui() && state());
    }

    function setGrid(id) {
        var el = document.getElementById(id);
        if (el) {
            el.style.display = 'grid';
            el.style.gridTemplateColumns = 'repeat(auto-fill,minmax(340px,1fr))';
            el.style.gap = '10px';
        }
        return el;
    }

    function emptyAcross(title, text) {
        return '<div style="grid-column:1/-1;">' + ui().emptyCard(title, text) + '</div>';
    }

    function ownedCompanionEntry(companionId) {
        return (gameState.companions.owned || []).find(function (entry) {
            return String(typeof entry === 'string' ? entry : entry.id) === String(companionId);
        });
    }

    function companionLevelData(entry) {
        return typeof entry === 'object'
            ? { level: entry.level || 1, exp: entry.exp || 0, expToNext: entry.expToNext || 100 }
            : { level: 1, exp: 0, expToNext: 100 };
    }

    function updateCompanionListLux() {
        if (!ready() || typeof ZODIAC_COMPANIONS === 'undefined') return;
        var companionList = setGrid('companion-list');
        if (!companionList) return;
        var owned = gameState.companions.owned || [];
        if (!owned.length) {
            companionList.innerHTML = emptyAcross('尚無隨從', '擊敗怪物或商店取得後會顯示在這裡');
            return;
        }
        companionList.innerHTML = owned.map(function (entry) {
            var companionId = typeof entry === 'string' ? entry : entry.id;
            var companion = ZODIAC_COMPANIONS[companionId];
            if (!companion) return '';
            var data = companionLevelData(entry);
            var isActive = gameState.companions.active === companionId;
            var attrs = 'tabindex="0" data-item-id="' + ui().attr(companionId) + '" data-target-slot="companion" data-compare-kind="companion" data-compare-source="companion"';
            return ui().renderCompanion(Object.assign({}, companion, { id: companionId }), {
                level: data.level,
                exp: data.exp,
                expToNext: data.expToNext,
                attrs: attrs,
                extraClass: 'bag-card-equipment',
                equipped: isActive,
                actions: isActive
                    ? [{ label: '卸下', onclick: 'unequipCompanion()', variant: 'danger' }]
                    : [
                        { label: '裝備', onclick: "equipCompanion('" + companionId + "')", variant: 'primary' },
                        { label: '分解', onclick: "decomposeZodiac('" + companionId + "')", variant: 'danger' }
                    ]
            });
        }).join('');
    }

    function updateEquipmentListLux() {
        if (!ready() || typeof ZODIAC_EQUIPMENT === 'undefined') return;
        var equipmentList = setGrid('equipment-list');
        if (!equipmentList) return;
        var ownedEquipment = gameState.companions.ownedEquipment || [];
        if (!ownedEquipment.length) {
            equipmentList.innerHTML = emptyAcross('尚無隨從裝備', '取得生肖專屬裝備後會顯示在這裡');
            return;
        }
        equipmentList.innerHTML = ownedEquipment.map(function (owned) {
            var equipment = ZODIAC_EQUIPMENT[owned.id];
            if (!equipment) return '';
            var isEquipped = false;
            if (gameState.companions.equipment && gameState.companions.active) {
                var activeEquip = gameState.companions.equipment[gameState.companions.active];
                isEquipped = !!(activeEquip && (activeEquip.weapon === owned.id || activeEquip.armor === owned.id || activeEquip.accessory === owned.id));
            }
            var zodiacName = (ZODIAC_COMPANIONS[equipment.zodiac] && ZODIAC_COMPANIONS[equipment.zodiac].name) || equipment.zodiac;
            var hasZodiac = (gameState.companions.owned || []).some(function (entry) {
                return String(typeof entry === 'string' ? entry : entry.id) === String(equipment.zodiac);
            });
            var isActiveZodiacEquipment = gameState.companions.active === equipment.zodiac;
            var canEquip = !isEquipped && hasZodiac && isActiveZodiacEquipment;
            var upgradeCost = owned.level * 10 + 20;
            var canUpgrade = owned.level < 10 && (gameState.companions.shards || 0) >= upgradeCost;
            var actions = [];
            if (canEquip) actions.push({ label: '裝備', onclick: "equipZodiacEquipment('" + owned.id + "')", variant: 'primary' });
            if (!isEquipped && hasZodiac && !isActiveZodiacEquipment) actions.push({ label: '需裝備' + zodiacName, disabled: true, variant: 'muted' });
            if (!hasZodiac) actions.push({ label: '需要' + zodiacName, disabled: true, variant: 'muted' });
            if (canUpgrade) actions.push({ label: '升級 ' + upgradeCost, onclick: "upgradeEquipment('" + owned.id + "')" });
            if (!canUpgrade && owned.level < 10) actions.push({ label: '碎片不足', disabled: true, variant: 'muted' });
            if (!isEquipped) actions.push({ label: '分解', onclick: "decomposeZodiacEquipment('" + owned.id + "')", variant: 'danger' });
            if (isEquipped) actions.push({ label: '已裝備', disabled: true, variant: 'muted' });
            return ui().renderZodiacEquipment(equipment, owned, {
                description: '專屬：' + zodiacName,
                badges: [zodiacName],
                equipped: isEquipped,
                actions: actions
            });
        }).join('');
    }

    function renderCompanionEquippedLux() {
        if (!ready() || typeof ZODIAC_COMPANIONS === 'undefined') return;
        var companionDisplay = document.getElementById('current-companion-display');
        if (companionDisplay) {
            if (gameState.companions.active && ZODIAC_COMPANIONS[gameState.companions.active]) {
                var companion = ZODIAC_COMPANIONS[gameState.companions.active];
                var entry = ownedCompanionEntry(gameState.companions.active);
                var data = companionLevelData(entry);
                companionDisplay.innerHTML = ui().renderCompanion(companion, {
                    level: data.level,
                    exp: data.exp,
                    expToNext: data.expToNext,
                    compact: true,
                    equipped: true,
                    actions: [{ label: '卸下', onclick: 'unequipCompanion()', variant: 'danger' }]
                });
            } else {
                companionDisplay.innerHTML = ui().emptyCard('未裝備隨從', '從下方收藏選擇一位隨從');
            }
        }
        ['weapon', 'armor', 'accessory'].forEach(function (slot) {
            var slotDisplay = document.getElementById(slot + '-slot-display');
            if (!slotDisplay) return;
            var equipmentId = null;
            if (gameState.companions.active && gameState.companions.equipment && gameState.companions.equipment[gameState.companions.active]) {
                equipmentId = gameState.companions.equipment[gameState.companions.active][slot];
            }
            if (equipmentId && gameState.companions.zodiacEquipment && gameState.companions.zodiacEquipment[equipmentId] && ZODIAC_EQUIPMENT[equipmentId]) {
                slotDisplay.innerHTML = ui().renderZodiacEquipment(ZODIAC_EQUIPMENT[equipmentId], gameState.companions.zodiacEquipment[equipmentId], {
                    compact: true,
                    equipped: true,
                    actions: [{ label: '卸下', onclick: "unequipZodiacEquipment('" + gameState.companions.active + "','" + slot + "')", variant: 'danger' }]
                });
            } else {
                var slotName = { weapon: '武器', armor: '護甲', accessory: '飾品' }[slot] || '裝備';
                slotDisplay.innerHTML = ui().emptyCard('未裝備' + slotName, '裝備相同生肖的專屬器物');
            }
        });
    }

    function updatePetCollectionListLux() {
        if (!ready()) return;
        var collectionList = setGrid('pet-collection-list');
        if (!collectionList) return;
        var pets = gameState.pets.collection || [];
        if (!pets.length) {
            collectionList.innerHTML = emptyAcross('尚無靈獸', '孵化靈獸蛋後會顯示在這裡');
            return;
        }
        collectionList.innerHTML = pets.map(function (pet) {
            var isEquipped = gameState.pets.equipped === pet.instanceId;
            var actions = [];
            actions.push(isEquipped
                ? { label: '卸下', onclick: "unequipPet();updateEquippedPetDisplay();updatePetCollectionList();", variant: 'danger' }
                : { label: '裝備', onclick: "equipPet('" + pet.instanceId + "');updateEquippedPetDisplay();updatePetCollectionList();", variant: 'primary' });
            if (pet.evolution) {
                var canEvolve = pet.level >= pet.evolution.requiredLevel;
                var materials = pet.evolution.materials;
                var canAfford = (gameState.materials.evolutionStone || 0) >= materials.evolutionStone && (gameState.pets.shards[pet.family] || 0) >= materials.petShards;
                actions.push(canEvolve && canAfford
                    ? { label: '進化', onclick: "evolvePet('" + pet.instanceId + "');updateEquippedPetDisplay();updatePetCollectionList();" }
                    : { label: canEvolve ? '材料不足' : '等級不足', disabled: true, variant: 'muted' });
            }
            if (pet.awakening) {
                var canAwaken = pet.level >= pet.awakening.requiredLevel;
                var awakening = pet.awakening.materials;
                var awakenAfford = (gameState.materials.eternalSource || 0) >= awakening.eternalSource && (gameState.pets.shards[pet.family] || 0) >= awakening.petShards;
                actions.push(canAwaken && awakenAfford
                    ? { label: '覺醒', onclick: "awakenPet('" + pet.instanceId + "');updateEquippedPetDisplay();updatePetCollectionList();" }
                    : { label: canAwaken ? '覺醒材料不足' : '覺醒等級不足', disabled: true, variant: 'muted' });
            }
            actions.push({ label: '分解', onclick: "luxSalvagePet('" + pet.instanceId + "')", variant: 'danger' });
            return ui().renderPet(pet, {
                attrs: 'tabindex="0" data-item-id="' + ui().attr(pet.instanceId) + '" data-target-slot="pet" data-compare-kind="pet" data-compare-source="pet"',
                extraClass: 'bag-card-equipment',
                equipped: isEquipped,
                actions: actions
            });
        }).join('');
    }

    function updatePetEggsListLux() {
        if (!ready()) return;
        var eggsList = setGrid('pet-eggs-list');
        if (!eggsList) return;
        var eggs = gameState.pets.eggs || [];
        if (!eggs.length) {
            eggsList.innerHTML = emptyAcross('尚無靈獸蛋', '探索第三、第四區域可獲得');
            return;
        }
        var familyNames = { dragon: '龍族', mecha: '機關族', void: '虛空族' };
        eggsList.innerHTML = eggs.map(function (egg, index) {
            return ui().renderCard({
                kind: 'pet-egg',
                name: (familyNames[egg.family] || '未知') + '靈獸蛋',
                icon: '蛋',
                rarity: 'fine',
                rarityLabel: '靈胎',
                typeLabel: '靈獸蛋',
                description: '獲得時間：' + (egg.obtainedAt ? new Date(egg.obtainedAt).toLocaleString('zh-TW') : '未知'),
                stats: [ui().statRow('family', familyNames[egg.family] || '未知', { label: '族系', icon: '族', raw: true })],
                actions: [{ label: '孵化', onclick: 'hatchPetEgg(' + index + ');updatePetEggsList();updatePetCollectionList();', variant: 'primary' }]
            });
        }).join('');
    }

    function updateEquippedPetDisplayLux() {
        if (!ready() || typeof getEquippedPet !== 'function') return;
        var equippedPetInfo = document.getElementById('equipped-pet-info');
        if (!equippedPetInfo) return;
        var equippedPet = getEquippedPet();
        if (!equippedPet) {
            equippedPetInfo.innerHTML = ui().emptyCard('未裝備靈獸', '從靈獸收藏選擇一隻上陣');
            return;
        }
        equippedPetInfo.innerHTML = ui().renderPet(equippedPet, {
            compact: true,
            equipped: true,
            actions: [{ label: '卸下', onclick: 'unequipPet();updateEquippedPetDisplay();updatePetCollectionList();', variant: 'danger' }]
        });
    }

    function updateCardShardsDisplayLux() {
        return typeof window.updateCultivationCardShardsDisplay === 'function'
            ? window.updateCultivationCardShardsDisplay()
            : undefined;
    }

    function updateEquippedCardsDisplayLux() {
        return typeof window.updateCultivationDeckDisplay === 'function'
            ? window.updateCultivationDeckDisplay()
            : undefined;
    }

    function updateCardCollectionDisplayLux() {
        return typeof window.updateCultivationCardCollectionDisplay === 'function'
            ? window.updateCultivationCardCollectionDisplay()
            : undefined;
    }

    window.luxSalvagePet = function (instanceId) {
        var pet = (gameState.pets.collection || []).find(function (entry) { return String(entry.instanceId) === String(instanceId); });
        if (!pet) return;
        if (confirm('確定要分解 ' + pet.name + '(等級' + pet.level + ') 嗎？')) {
            salvagePet(instanceId);
            updateEquippedPetDisplay();
            updatePetCollectionList();
        }
    };

    function install() {
        if (!ready()) return;

        var originalCompanionModal = window.updateCompanionModal;
        if (typeof originalCompanionModal === 'function' && !originalCompanionModal.__luxWrapped) {
            window.updateCompanionModal = function () {
                var result = originalCompanionModal.apply(this, arguments);
                updateCompanionListLux();
                updateEquipmentListLux();
                renderCompanionEquippedLux();
                return result;
            };
            window.updateCompanionModal.__luxWrapped = true;
        }

        window.updateCompanionList = updateCompanionListLux;
        window.updateEquipmentList = updateEquipmentListLux;
        window.updatePetCollectionList = updatePetCollectionListLux;
        window.updatePetEggsList = updatePetEggsListLux;
        window.updateEquippedPetDisplay = updateEquippedPetDisplayLux;
        window.updateCardShardsDisplay = updateCardShardsDisplayLux;
        window.updateEquippedCardsDisplay = updateEquippedCardsDisplayLux;
        window.updateCardCollectionDisplay = updateCardCollectionDisplayLux;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', install);
    } else {
        install();
    }
})();
