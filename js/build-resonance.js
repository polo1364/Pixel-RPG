(function (global) {
  'use strict';

  function createSnapshot(state, catalog = global.BuildArchetypeCatalog) {
    const ids = Array.isArray(catalog?.ids) ? catalog.ids : [];
    const points = Object.fromEntries(ids.map(id => [id, 0]));
    const sources = Object.fromEntries(ids.map(id => [id, []]));
    const seen = new Set();
    const safeState = state || {};

    function add(kind, sourceKey, templateId, label) {
      const tag = catalog.sourceTags?.[kind]?.[templateId];
      const key = `${kind}:${sourceKey}`;
      if (!tag || seen.has(key) || !ids.includes(tag.archetypeId)) return;

      const value = tag.points === 2 ? 2 : 1;
      seen.add(key);
      points[tag.archetypeId] += value;
      sources[tag.archetypeId].push({ key, kind, label: label || templateId, points: value });
    }

    collectTechniqueSources(safeState, add);
    collectSharedSkillSources(safeState, add);
    collectEquipmentSources(safeState, add, catalog);
    collectPetSource(safeState, add);
    collectCompanionSource(safeState, add);
    collectTitleSources(safeState, add);

    const primaryArchetype = catalog.normalizePrimary(safeState.primaryArchetype);
    const active = Object.fromEntries(ids.map(id => [id, {
      3: points[id] >= 3,
      6: points[id] >= 6,
      9: points[id] >= 9 && primaryArchetype === id
    }]));

    return deepFreeze({
      primaryArchetype,
      fiveElementStart: catalog.normalizeElement(safeState.fiveElementStart),
      points,
      sources,
      active
    });
  }

  function collectTechniqueSources(state, add) {
    const techniques = state.player?.techniques;
    if (Array.isArray(techniques)) {
      techniques.forEach(id => add('techniques', id, id));
      return;
    }
    if (!techniques || typeof techniques !== 'object') return;
    Object.entries(techniques).forEach(([id, value]) => {
      if (value) add('techniques', id, id);
    });
  }

  function collectSharedSkillSources(state, add) {
    const player = state.player;
    if (!player) return;
    if (Array.isArray(player.skills)) {
      player.skills.forEach(id => add('skills', id, id, getSharedSkillLabel(id)));
    }
    if (Array.isArray(player.sharedSkills?.equipped)) {
      player.sharedSkills.equipped.forEach(id => add('skills', id, id, getSharedSkillLabel(id)));
    }
  }

  function getSharedSkillLabel(id) {
    return global.SharedSkillSystem?.getScaledSkill?.(id, 1)?.name || id;
  }

  function collectEquipmentSources(state, add, catalog) {
    const equipment = state.player?.equipment;
    if (!equipment || typeof equipment !== 'object') return;
    const seenItemIds = new Set();
    const seenItems = new WeakSet();

    Object.entries(equipment).forEach(([slot, item]) => {
      if (!item || typeof item !== 'object' || !Array.isArray(item.affixes)) return;
      const itemId = item.id ?? item.instanceId;
      if (itemId != null && itemId !== '') {
        const idKey = String(itemId);
        if (seenItemIds.has(idKey)) return;
        seenItemIds.add(idKey);
      } else {
        if (seenItems.has(item)) return;
        seenItems.add(item);
      }
      const sourceKey = itemId != null && itemId !== '' ? `id:${itemId}` : `slot:${slot}`;
      for (const affix of item.affixes) {
        const affixId = typeof affix === 'object' ? affix?.id : affix;
        if (catalog.sourceTags?.affixes?.[affixId]) {
          add('affixes', sourceKey, affixId, item.name);
          break;
        }
      }
    });
  }

  function collectPetSource(state, add) {
    const pets = state.pets;
    if (!pets || !Array.isArray(pets.collection) || pets.equipped == null) return;
    const equipped = pets.collection.find(pet => pet && String(pet.instanceId) === String(pets.equipped));
    if (!equipped) return;
    const templateId = equipped.baseId ?? equipped.id;
    add('pets', templateId, templateId, equipped.name);
  }

  function collectCompanionSource(state, add) {
    const companion = state.companions?.active;
    if (companion == null) return;
    const templateId = typeof companion === 'object' ? companion.id : companion;
    add('companions', templateId, templateId, companion.name);
  }

  function collectTitleSources(state, add) {
    const equippedSlots = state.titles?.equippedSlots;
    if (!Array.isArray(equippedSlots)) return;
    equippedSlots.forEach(id => add('titles', id, id));
  }

  function deepFreeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  global.BuildResonanceSystem = Object.freeze({
    createSnapshot,
    isThresholdActive: (snapshot, id, threshold) => snapshot?.active?.[id]?.[threshold] === true
  });
})(window);
