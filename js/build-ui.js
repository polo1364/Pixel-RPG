(function (global) {
  'use strict';

  let options = null;
  let listenersAttached = false;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  function getSnapshot() {
    if (!options || typeof options.getState !== 'function'
      || !global.BuildResonanceSystem
      || typeof global.BuildResonanceSystem.createSnapshot !== 'function') return null;
    return global.BuildResonanceSystem.createSnapshot(options.getState());
  }

  function getBuildScrollContainer() {
    return document.querySelector('.build-archetype-panel');
  }

  function render() {
    const catalog = global.BuildArchetypeCatalog;
    const snapshot = getSnapshot();
    const list = document.getElementById('build-archetype-list');
    const summary = document.getElementById('build-resonance-summary');
    const select = document.getElementById('build-element-start');
    if (!catalog || !snapshot || !list || !summary || !select) return;

    select.value = snapshot.fiveElementStart;
    const primary = snapshot.primaryArchetype ? catalog.get(snapshot.primaryArchetype) : null;
    summary.textContent = primary
      ? `${primary.name} ${snapshot.points[snapshot.primaryArchetype]} 點`
      : '流派共鳴：尚未設定主修';

    list.innerHTML = catalog.ids.map(id => {
      const entry = catalog.get(id);
      const point = snapshot.points[id] || 0;
      const thresholds = Array.isArray(entry?.thresholds) ? entry.thresholds : [];
      const next = thresholds.find(value => point < value);
      const isPrimary = snapshot.primaryArchetype === id;
      const isPrimaryActive = isPrimary && snapshot.active?.[id]?.[9] === true;
      const thresholdMarkup = thresholds.map(value => `<li class="${snapshot.active?.[id]?.[value] ? 'is-active' : ''}"><strong>${value} 點</strong><span>${escapeHtml(entry.effects?.[value])}</span></li>`).join('');
      const sourceMarkup = (snapshot.sources?.[id] || []).map(source => `<li>${escapeHtml(source.label)} +${Number(source.points) || 0}</li>`).join('') || '<li>尚無來源</li>';
      const primaryLabel = isPrimary
        ? (isPrimaryActive ? '主修已生效' : '預選主修（尚未啟動）')
        : '設為主修';
      const battleNotice = typeof options.isBattleActive === 'function' && options.isBattleActive()
        ? '<p class="build-next-battle">下一場戰鬥生效</p>'
        : '';

      return `<article class="build-archetype-card${isPrimary ? ' is-primary' : ''}${isPrimaryActive ? ' is-active' : ''}" data-archetype="${escapeHtml(id)}"><header><span aria-hidden="true">${escapeHtml(entry.icon)}</span><h3>${escapeHtml(entry.name)}</h3><strong>${point} 點</strong></header><ol class="build-thresholds">${thresholdMarkup}</ol><p class="build-next-threshold">${next ? `距離下一階還差 ${next - point} 點` : '已達最高門檻'}</p><ul class="build-source-list">${sourceMarkup}</ul><button type="button" data-primary="${escapeHtml(id)}" aria-pressed="${isPrimary}" aria-describedby="${point < 9 ? 'build-primary-hint' : ''}">${primaryLabel}</button>${battleNotice}</article>`;
    }).join('');

    list.querySelectorAll('[data-primary]').forEach(button => {
      button.addEventListener('click', () => setPrimary(button.dataset.primary));
    });
  }

  function setPrimary(id, input = {}) {
    const catalog = global.BuildArchetypeCatalog;
    if (!options || typeof options.getState !== 'function' || !catalog) return;
    const state = options.getState();
    if (!state) return;
    state.primaryArchetype = catalog.normalizePrimary(id);
    if (!input.native) {
      if (typeof options.save === 'function') options.save();
      render();
    }
    return { ok: true };
  }

  function setFiveElementStart(value, input = {}) {
    const catalog = global.BuildArchetypeCatalog;
    if (!options || typeof options.getState !== 'function' || !catalog) return;
    const state = options.getState();
    if (!state) return;
    state.fiveElementStart = catalog.normalizeElement(value);
    if (!input.native) {
      if (typeof options.save === 'function') options.save();
      render();
    }
    return { ok: true };
  }

  function open() {
    const modal = document.getElementById('build-archetype-modal');
    if (!modal) return;
    render();
    modal.style.display = 'flex';
    const scrollContainer = getBuildScrollContainer();
    if (scrollContainer) scrollContainer.scrollTop = 0;
    document.getElementById('build-archetype-close')?.focus();
  }

  function close() {
    const modal = document.getElementById('build-archetype-modal');
    if (!modal) return;
    modal.style.display = 'none';
    document.getElementById('build-resonance-summary')?.focus();
  }

  function mount(input) {
    options = input || {};
    if (!listenersAttached) {
      document.getElementById('build-resonance-summary')?.addEventListener('click', open);
      document.getElementById('build-archetype-close')?.addEventListener('click', close);
      document.getElementById('build-element-start')?.addEventListener('change', event => setFiveElementStart(event.target.value));
      document.addEventListener('keydown', event => {
        const modal = document.getElementById('build-archetype-modal');
        if (event.key === 'Escape' && modal?.style.display === 'flex') close();
      }, true);
      listenersAttached = true;
    }
    render();
  }

  global.BuildArchetypeUI = Object.freeze({ mount, render, open, close, setPrimary, setFiveElementStart });
})(window);
