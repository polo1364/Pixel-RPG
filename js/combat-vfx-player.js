(function (window, document) {
  'use strict';

  var MANIFEST_URL = 'assets/battles/vfx/manifest.json?v=20260813-final-four-vfx-first-two-region-monster-vfx-20260827-visual-release';
  var manifestPromise = null;
  var oneShotGeneration = 0;
  var currentOneShotPromise = null;
  var oneShot = null;
  var persistentByHandle = new Map();
  var persistentHandleByKey = new Map();
  var pendingPersistentByKey = new Map();
  var pendingExitByKey = new Map();
  var detached = new Set();
  var lifecyclesByKey = new Map();
  var lifecycleExitOwnerByKey = new Map();
  var lifecycleVersionByKey = Object.create(null);
  var lifecycleTransitionsByGeneration = new Map();
  var allLifecycleStates = new Set();
  var mountedImages = new Set();
  var lifecycleGeneration = 0;
  var clearGeneration = 0;
  var reflowAnimationFrameId = null;
  var warnedFallbacks = new Map();
  var WARN_TTL_MS = 30000;

  function warnOnce(key, reason) {
    var warningKey = key + '|' + reason;
    var now = Date.now();
    if (warnedFallbacks.has(warningKey) && now - warnedFallbacks.get(warningKey) < WARN_TTL_MS) return;
    warnedFallbacks.set(warningKey, now);
    if (window.console && window.console.warn) window.console.warn('Combat VFX fallback:', key, reason);
  }

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = window.fetch(MANIFEST_URL).then(function (response) {
        if (!response.ok) throw new Error('Unable to load combat VFX manifest');
        return response.json();
      }).catch(function (error) { manifestPromise = null; throw error; });
    }
    return manifestPromise;
  }

  function framePath(template, frame) { return template.replace('{frame}', String(frame).padStart(3, '0')); }
  function loadImage(src) { return new Promise(function (resolve, reject) { var image = new window.Image(); image.onload = function () { resolve(image); }; image.onerror = reject; image.src = src; }); }
  function preload(entry) { return Promise.all(Array.from({ length: entry.frames }, function (_, index) { return loadImage(framePath(entry.path, index + 1)); })); }

  function animationDurationMs(entry) {
    var seconds = Number(entry.duration);
    if (!Number.isFinite(seconds) || seconds <= 0) {
      var fps = Number(entry.fps);
      if (!Number.isFinite(fps) || fps <= 0) return null;
      seconds = entry.frames / fps;
    }
    var milliseconds = seconds * 1000;
    return Number.isFinite(milliseconds) && milliseconds > 0 ? Math.max(1, milliseconds) : null;
  }

  async function preloadFor(payload, entry, isCurrent) {
    if (!Number.isInteger(entry.frames) || entry.frames <= 0 || animationDurationMs(entry) === null) {
      if (!isCurrent || isCurrent()) warnOnce(manifestKeyFor(payload), 'invalid-animation-metadata');
      return null;
    }
    try { return await preload(entry); }
    catch (error) { if (!isCurrent || isCurrent()) warnOnce(manifestKeyFor(payload), 'frame-preload'); return null; }
  }

  function mountFor(payload, entry, frames) {
    try {
      var image = mount(payload, entry, frames);
      if (!image) warnOnce(manifestKeyFor(payload), 'mount-missing');
      return image;
    } catch (error) {
      warnOnce(manifestKeyFor(payload), 'mount-missing');
      return null;
    }
  }

  function cancel(record) {
    if (!record) return;
    if (record.animationFrameId !== null) window.cancelAnimationFrame(record.animationFrameId);
    if (record.removalTimerId !== null) window.clearTimeout(record.removalTimerId);
    record.animationFrameId = null;
    record.removalTimerId = null;
    if (record.resolveCompletion) record.resolveCompletion(false);
  }

  function remove(record) {
    if (!record) return;
    cancel(record);
    if (record.image) {
      mountedImages.delete(record.image);
      if (record.image.parentNode) record.image.parentNode.removeChild(record.image);
      if (mountedImages.size === 0) cancelScheduledReflow();
    }
  }

  function visibleRect(element) {
    if (!element || typeof element.getBoundingClientRect !== 'function') return null;
    var rect = element.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    if (window.getComputedStyle) {
      var style = window.getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') return null;
    }
    if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= window.innerWidth || rect.top >= window.innerHeight) return null;
    return rect;
  }

  function clampAxis(value, minimum, maximum) {
    if (minimum > maximum) return (minimum + maximum) / 2;
    return Math.max(minimum, Math.min(maximum, value));
  }

  function clampCenter(point, bounds, halfWidth, halfHeight) {
    return {
      left: clampAxis(point.left, bounds.left + halfWidth, bounds.right - halfWidth),
      top: clampAxis(point.top, bounds.top + halfHeight, bounds.bottom - halfHeight)
    };
  }

  function centeredRect(point, halfWidth, halfHeight) {
    return {
      left: point.left - halfWidth,
      top: point.top - halfHeight,
      right: point.left + halfWidth,
      bottom: point.top + halfHeight
    };
  }

  function rectanglesIntersect(first, second) {
    return first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;
  }

  function fitNonPersistentToArena(image, imageRect, arenaRect) {
    var safeWidth = Math.max(0, arenaRect.width - 16);
    var safeHeight = Math.max(0, arenaRect.height - 16);
    if (imageRect.width <= safeWidth && imageRect.height <= safeHeight) return imageRect;
    var scale = Math.min(safeWidth / imageRect.width, safeHeight / imageRect.height);
    if (!Number.isFinite(scale) || scale <= 0) return imageRect;
    var fitted = { width: imageRect.width * scale, height: imageRect.height * scale };
    image.style.width = fitted.width + 'px';
    image.style.height = fitted.height + 'px';
    return fitted;
  }

  function placeInsideArena(image, anchor, imageRect, arenaRect, hudRects) {
    var gutter = 8;
    var hudClearance = 1;
    var bounds = {
      left: arenaRect.left + gutter,
      top: arenaRect.top + gutter,
      right: arenaRect.right - gutter,
      bottom: arenaRect.bottom - gutter
    };
    var halfWidth = imageRect.width / 2;
    var halfHeight = imageRect.height / 2;
    var candidates = [clampCenter(anchor, bounds, halfWidth, halfHeight)];
    hudRects.forEach(function (hudRect) {
      candidates.push(
        clampCenter({ left: anchor.left, top: hudRect.top - halfHeight - hudClearance }, bounds, halfWidth, halfHeight),
        clampCenter({ left: anchor.left, top: hudRect.bottom + halfHeight + hudClearance }, bounds, halfWidth, halfHeight),
        clampCenter({ left: hudRect.left - halfWidth - hudClearance, top: anchor.top }, bounds, halfWidth, halfHeight),
        clampCenter({ left: hudRect.right + halfWidth + hudClearance, top: anchor.top }, bounds, halfWidth, halfHeight)
      );
    });
    var legal = candidates.filter(function (candidate) {
      var candidateRect = centeredRect(candidate, halfWidth, halfHeight);
      return !hudRects.some(function (hudRect) { return rectanglesIntersect(candidateRect, hudRect); });
    });
    var selected = (legal.length ? legal : candidates).reduce(function (closest, candidate) {
      var distance = Math.pow(candidate.left - anchor.left, 2) + Math.pow(candidate.top - anchor.top, 2);
      return !closest || distance < closest.distance ? { point: candidate, distance: distance } : closest;
    }, null).point;
    image.style.left = selected.left + 'px';
    image.style.top = selected.top + 'px';
  }

  function placeMountedImage(image) {
    var placement = image.combatVfxPlacement;
    if (!placement) return;
    var arenaElement = typeof document.querySelector === 'function' ? document.querySelector('.arena-stage') : null;
    var arena = visibleRect(arenaElement);
    if (!arena) {
      image.style.visibility = 'hidden';
      return;
    }
    image.style.visibility = 'visible';
    if (image.combatVfxWasFitted) {
      image.style.width = '';
      image.style.height = '';
      image.combatVfxWasFitted = false;
    }
    var rect = image.getBoundingClientRect();
    if (!placement.persistent) {
      var fittedRect = fitNonPersistentToArena(image, rect, arena);
      image.combatVfxWasFitted = fittedRect !== rect;
      rect = fittedRect;
    }
    var hudRects = ['auto-battle-hp-display', 'enemy-skill-tray'].map(function (id) {
      return visibleRect(document.getElementById(id));
    }).filter(Boolean);
    placeInsideArena(image, { left: placement.left, top: placement.top }, rect, arena, hudRects);
  }

  function cancelScheduledReflow() {
    if (reflowAnimationFrameId === null) return;
    window.cancelAnimationFrame(reflowAnimationFrameId);
    reflowAnimationFrameId = null;
  }

  function reflowMountedImages() {
    reflowAnimationFrameId = null;
    mountedImages.forEach(function (image) {
      if (!image.parentNode) { mountedImages.delete(image); return; }
      try { placeMountedImage(image); }
      catch (error) { image.style.visibility = 'hidden'; }
    });
  }

  function scheduleMountedReflow() {
    if (mountedImages.size === 0 || reflowAnimationFrameId !== null) return;
    reflowAnimationFrameId = window.requestAnimationFrame(reflowMountedImages);
  }

  function mount(payload, entry, frames) {
    var layer = document.getElementById('vfx-layer');
    if (!layer) return null;
    var image = document.createElement('img');
    image.className = 'combat-vfx-sequence';
    if (payload.persistent) image.classList.add('is-persistent');
    if (payload.monsterId) {
      var monsterNormal = !payload.skillId || payload.skillId === 'normal';
      image.classList.add(monsterNormal ? 'is-monster-normal' : 'is-monster-skill');
      image.style.width = monsterNormal ? 'clamp(110px, 11vw, 150px)' : (payload.persistent ? 'clamp(180px, 19vw, 280px)' : 'clamp(280px, 34vw, 480px)');
      image.style.height = image.style.width;
    }
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.draggable = false;
    image.onload = function () { if (image.parentNode) placeMountedImage(image); };
    image.src = frames[0].src;
    if (payload.side === 'player' && entry.directional === true) image.classList.add('is-mirrored');
    var left = Number.isFinite(payload.left) ? payload.left : window.innerWidth / 2;
    var top = Number.isFinite(payload.top) ? payload.top : window.innerHeight / 2;
    Object.defineProperty(image, 'combatVfxPlacement', {
      value: Object.freeze({ left: left, top: top, persistent: payload.persistent === true }),
      writable: false,
      configurable: false
    });
    image.combatVfxWasFitted = false;
    layer.appendChild(image);
    mountedImages.add(image);
    try { placeMountedImage(image); }
    catch (error) {
      mountedImages.delete(image);
      if (image.parentNode) image.parentNode.removeChild(image);
      throw error;
    }
    scheduleMountedReflow();
    return image;
  }

  function representativeFrameIndex(entry, frameCount) {
    var authoredFrame = entry.representativeFrame;
    if (Number.isInteger(authoredFrame) && authoredFrame >= 1 && authoredFrame <= frameCount) return authoredFrame - 1;
    return Math.floor((frameCount - 1) / 2);
  }

  function animate(record, entry, frames, loop, onDone) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var monsterQaMode = Boolean(window.location && /(?:^|[?&])monsterVfxQa=1(?:&|$)/.test(window.location.search || ''));
    if (reduced || monsterQaMode) {
      record.image.src = frames[representativeFrameIndex(entry, frames.length)].src;
      if (!loop) record.removalTimerId = window.setTimeout(function () { onDone(); }, monsterQaMode ? 2200 : 180);
      return;
    }
    var duration = animationDurationMs(entry);
    var startTime = null;
    function tick(timestamp) {
      if (startTime === null) startTime = timestamp;
      var elapsed = Math.max(0, timestamp - startTime);
      var progress = loop ? elapsed % duration : Math.min(elapsed, duration);
      record.image.src = frames[Math.min(frames.length - 1, Math.floor(progress / duration * frames.length))].src;
      if (!loop && elapsed >= duration) { onDone(); return; }
      record.animationFrameId = window.requestAnimationFrame(tick);
    }
    record.animationFrameId = window.requestAnimationFrame(tick);
  }

  function manifestKeyFor(payload) {
    if (payload.manifestKey) return payload.manifestKey;
    if (window.MonsterCombatVfxRouter && payload.monsterId) {
      var monsterRoute = window.MonsterCombatVfxRouter.resolve(payload);
      return monsterRoute.manifestKey || payload.kind;
    }
    if (window.CombatVfxRouter && (payload.characterId || payload.skillId)) {
      var route = window.CombatVfxRouter.resolve(payload);
      return route.manifestKey || payload.kind;
    }
    return payload.kind;
  }

  async function getEntry(payload, isCurrent) {
    var key = manifestKeyFor(payload);
    var manifest;
    try { manifest = await loadManifest(); }
    catch (error) { if (!isCurrent || isCurrent()) warnOnce(key, 'manifest-fetch'); return null; }
    var entry = manifest && manifest.effects && manifest.effects[key];
    if (entry && entry.path && entry.frames) return entry;
    var fallbackKey = payload.fallbackKind || payload.kind || 'hit';
    var fallback = manifest && manifest.effects && manifest.effects[fallbackKey];
    if (fallback && fallback.path && fallback.frames) {
      if (!isCurrent || isCurrent()) warnOnce(key, 'premium-missing->' + fallbackKey);
      return fallback;
    }
    if (!isCurrent || isCurrent()) warnOnce(key, 'common-missing->' + fallbackKey);
    return null;
  }

  async function runOneShot(payload, options, generation) {
    try {
      var entry = await getEntry(payload, function () { return generation === oneShotGeneration; });
      if (generation !== oneShotGeneration || !entry) return false;
      var frames = await preloadFor(payload, entry, function () { return generation === oneShotGeneration; });
      if (generation !== oneShotGeneration || !frames || frames.length !== entry.frames) return false;
      var image = mountFor(payload, entry, frames);
      if (!image || generation !== oneShotGeneration) return false;
      var completion;
      var completed = new Promise(function (resolve) { completion = resolve; });
      var record = { image: image, stableKey: payload.stableKey || null, animationFrameId: null, removalTimerId: null, completion: completion, resolveCompletion: completion };
      oneShot = record;
      animate(record, entry, frames, false, function () { completion(true); record.resolveCompletion = null; if (oneShot === record) { remove(record); oneShot = null; } });
      return options.awaitCompletion ? completed : true;
    } catch (error) { if (generation === oneShotGeneration) { remove(oneShot); oneShot = null; } return false; }
  }

  function play(payload, options) {
    payload = payload || {};
    options = options || {};
    var generation = ++oneShotGeneration;
    remove(oneShot);
    oneShot = null;
    currentOneShotPromise = runOneShot(payload, options, generation);
    return currentOneShotPromise;
  }

  function isOneShotCurrent(promise) {
    return Boolean(promise && promise === currentOneShotPromise);
  }

  function lifecycleTransitionKey(state, phase) {
    return state.key + ':' + state.generation + ':' + phase;
  }

  function finishLifecycleTransition(record, completed) {
    if (record.finished) return;
    record.finished = true;
    remove(record);
    if (lifecycleTransitionsByGeneration.get(record.transitionKey) === record) lifecycleTransitionsByGeneration.delete(record.transitionKey);
    if (record.state.transition === record) record.state.transition = null;
    if (record.resolveStarted) { record.resolveStarted(false); record.resolveStarted = null; }
    if (record.resolveCompleted) { record.resolveCompleted(completed); record.resolveCompleted = null; }
  }

  function cancelLifecycleTransition(record) {
    if (!record || record.cancelled || record.finished) return;
    record.cancelled = true;
    if (record.resolveCancelled) { record.resolveCancelled(null); record.resolveCancelled = null; }
    finishLifecycleTransition(record, false);
  }

  function lifecycleTransitionIsCurrent(record) {
    if (record.cancelled || record.finished || record.state.cleared || record.state.generation !== record.generation) return false;
    return record.phase === 'exit'
      ? lifecycleExitOwnerByKey.get(record.state.key) === record.state
      : lifecyclesByKey.get(record.state.key) === record.state;
  }

  function startLifecycleTransition(payload, state, phase) {
    var record = {
      transitionKey: lifecycleTransitionKey(state, phase),
      key: state.key,
      generation: state.generation,
      phase: phase,
      state: state,
      image: null,
      animationFrameId: null,
      removalTimerId: null,
      cancelled: false,
      finished: false,
      resolveStarted: null,
      resolveCompleted: null,
      resolveCancelled: null,
      started: null,
      completed: null,
      cancelledSignal: null
    };
    record.started = new Promise(function (resolve) { record.resolveStarted = resolve; });
    record.completed = new Promise(function (resolve) { record.resolveCompleted = resolve; });
    record.cancelledSignal = new Promise(function (resolve) { record.resolveCancelled = resolve; });
    lifecycleTransitionsByGeneration.set(record.transitionKey, record);
    state.transition = record;
    (async function () {
      try {
        var entry = await Promise.race([getEntry(payload, function () { return lifecycleTransitionIsCurrent(record); }), record.cancelledSignal]);
        if (!entry || !lifecycleTransitionIsCurrent(record)) { finishLifecycleTransition(record, false); return; }
        var frames = await Promise.race([preloadFor(payload, entry, function () { return lifecycleTransitionIsCurrent(record); }), record.cancelledSignal]);
        if (!frames || frames.length !== entry.frames || !lifecycleTransitionIsCurrent(record)) { finishLifecycleTransition(record, false); return; }
        record.image = mountFor(payload, entry, frames);
        if (!record.image || !lifecycleTransitionIsCurrent(record)) { finishLifecycleTransition(record, false); return; }
        animate(record, entry, frames, false, function () { finishLifecycleTransition(record, true); });
        if (record.resolveStarted) { record.resolveStarted(true); record.resolveStarted = null; }
      } catch (error) { finishLifecycleTransition(record, false); }
    }());
    return record;
  }

  async function startPersistent(payload) {
    payload = payload || {};
    var stableKey = payload.stableKey;
    if (!stableKey) return null;
    var existingHandle = persistentHandleByKey.get(stableKey);
    if (existingHandle) return existingHandle;
    var pending = pendingPersistentByKey.get(stableKey);
    if (pending) return pending.promise;
    var token = { cancelled: false };
    var startPromise;
    startPromise = (async function () {
    try {
      var entry = await getEntry(payload, function () { return !token.cancelled; });
      if (token.cancelled || !entry) return null;
      var frames = await preloadFor(payload, entry, function () { return !token.cancelled; });
      if (token.cancelled || !frames || frames.length !== entry.frames || persistentHandleByKey.has(stableKey)) return persistentHandleByKey.get(stableKey) || null;
      var image = mountFor(payload, entry, frames);
      if (token.cancelled || !image) return null;
      var handle = stableKey;
      var record = { handle: handle, image: image, animationFrameId: null, removalTimerId: null };
      persistentByHandle.set(handle, record);
      persistentHandleByKey.set(stableKey, handle);
      animate(record, entry, frames, true, function () {});
      return handle;
    } catch (error) { return null; }
    }());
    pendingPersistentByKey.set(stableKey, { token: token, promise: startPromise });
    try { return await startPromise; }
    finally {
      var current = pendingPersistentByKey.get(stableKey);
      if (current && current.token === token) pendingPersistentByKey.delete(stableKey);
    }
  }

  async function playExit(payload) {
    var exitKey = payload.exitKey || payload.stableKey || payload.manifestKey;
    var pending = pendingExitByKey.get(exitKey);
    if (pending) return pending.promise;
    var token = { cancelled: false };
    var exitPromise;
    exitPromise = (async function () {
    try {
      var entry = await getEntry(payload, function () { return !token.cancelled; });
      if (token.cancelled || !entry) return false;
      var frames = await preloadFor(payload, entry, function () { return !token.cancelled; });
      if (token.cancelled || !frames) return false;
      var image = mountFor(payload, entry, frames);
      if (token.cancelled || !image) return false;
      var record = { image: image, animationFrameId: null, removalTimerId: null };
      detached.add(record);
      animate(record, entry, frames, false, function () { detached.delete(record); remove(record); });
      return true;
    } catch (error) { return false; }
    }());
    pendingExitByKey.set(exitKey, { token: token, promise: exitPromise });
    try { return await exitPromise; }
    finally {
      var current = pendingExitByKey.get(exitKey);
      if (current && current.token === token) pendingExitByKey.delete(exitKey);
    }
  }

  async function stopPersistent(handle, options) {
    options = options || { playExit: true };
    var record = persistentByHandle.get(handle);
    if (!record) {
      var pending = pendingPersistentByKey.get(handle);
      if (!pending) return false;
      pending.token.cancelled = true;
      pendingPersistentByKey.delete(handle);
      return true;
    }
    persistentByHandle.delete(handle);
    persistentHandleByKey.forEach(function (value, key) { if (value === handle) persistentHandleByKey.delete(key); });
    remove(record);
    if (options.playExit !== false && options.exitManifestKey) await playExit({ side: options.side || 'player', left: options.left, top: options.top, manifestKey: options.exitManifestKey, exitKey: handle });
    return true;
  }

  function lifecyclePayload(payload, phase) {
    return Object.assign({}, payload, { phase: phase, persistent: phase === 'loop' });
  }

  function lifecycleIsCurrent(state) {
    return !state.stopRequested && !state.cleared && lifecyclesByKey.get(state.key) === state;
  }

  function lifecycleExitPayload(state, options) {
    if (state.exitPayload) return state.exitPayload;
    if (!options || !options.exitManifestKey) return null;
    return lifecyclePayload({
      stableKey: state.key,
      side: options.side || 'player',
      left: options.left,
      top: options.top,
      manifestKey: options.exitManifestKey
    }, 'exit');
  }

  function startLifecycleExitOnce(state, options) {
    if (state.exitPromise) return state.exitPromise;
    var exitPayload = lifecycleExitPayload(state, options);
    if (!exitPayload || state.cleared) {
      if (!state.cleared) state.phase = 'stopped';
      allLifecycleStates.delete(state);
      state.exitPromise = Promise.resolve(false);
      return state.exitPromise;
    }
    state.phase = 'exit';
    lifecycleExitOwnerByKey.set(state.key, state);
    var transition = startLifecycleTransition(exitPayload, state, 'exit');
    state.exitPromise = transition.started.then(function (started) {
      transition.completed.then(function () {
        if (!state.cleared) state.phase = 'stopped';
        if (lifecycleExitOwnerByKey.get(state.key) === state) lifecycleExitOwnerByKey.delete(state.key);
        allLifecycleStates.delete(state);
      });
      if (!started && !state.cleared) state.phase = 'stopped';
      return started;
    });
    return state.exitPromise;
  }

  function startPersistentLifecycle(payload) {
    payload = payload || {};
    var stableKey = payload.stableKey;
    if (!stableKey) return Promise.resolve(null);
    var existing = lifecyclesByKey.get(stableKey);
    if (existing) return existing.promise;
    lifecycleVersionByKey[stableKey] = (lifecycleVersionByKey[stableKey] || 0) + 1;
    if (oneShot && oneShot.stableKey === stableKey) {
      oneShotGeneration += 1;
      currentOneShotPromise = null;
      remove(oneShot);
      oneShot = null;
    }
    var exiting = lifecycleExitOwnerByKey.get(stableKey);
    if (exiting) {
      exiting.replaced = true;
      if (exiting.transition) cancelLifecycleTransition(exiting.transition);
      lifecycleExitOwnerByKey.delete(stableKey);
      allLifecycleStates.delete(exiting);
    }
    var generation = ++lifecycleGeneration;
    var state = {
      key: stableKey,
      generation: generation,
      loopKey: stableKey + ':lifecycle:' + generation,
      phase: payload.enter ? 'enter' : 'loop-loading',
      stopRequested: false,
      cleared: false,
      handle: null,
      transition: null,
      promise: null,
      exitPromise: null,
      exitPayload: payload.exit ? lifecyclePayload(Object.assign({}, payload, payload.exit), 'exit') : null
    };
    allLifecycleStates.add(state);
    lifecyclesByKey.set(stableKey, state);
    state.promise = (async function () {
      if (payload.enter) {
        var enterTransition = startLifecycleTransition(lifecyclePayload(Object.assign({}, payload, payload.enter), 'enter'), state, 'enter');
        var entered = await enterTransition.completed;
        if (!entered || !lifecycleIsCurrent(state)) return null;
      }
      if (!lifecycleIsCurrent(state)) return null;
      state.phase = 'loop-loading';
      state.handle = await startPersistent(lifecyclePayload(Object.assign({}, payload, payload.loop, { stableKey: state.loopKey }), 'loop'));
      if (!lifecycleIsCurrent(state)) {
        if (state.handle) await stopPersistent(state.handle, { playExit: false });
        return null;
      }
      if (!state.handle) { state.phase = 'failed'; return null; }
      state.phase = 'loop';
      return state.handle;
    }());
    return state.promise;
  }

  async function stopPersistentLifecycle(stableKey, options) {
    var state = lifecyclesByKey.get(stableKey);
    if (!state) return stopPersistent(stableKey, options || { playExit: false });
    state.stopRequested = true;
    state.phase = 'stopping';
    if (lifecyclesByKey.get(stableKey) === state) lifecyclesByKey.delete(stableKey);
    if (state.transition && state.transition.phase === 'enter') cancelLifecycleTransition(state.transition);
    await stopPersistent(state.handle || state.loopKey, { playExit: false });
    await state.promise;
    if (state.handle) await stopPersistent(state.handle, { playExit: false });
    await startLifecycleExitOnce(state, options);
    return !state.cleared && !state.replaced;
  }

  function isLifecycleCurrent(stableKey, promise) {
    var state = lifecyclesByKey.get(stableKey);
    return Boolean(state && (!promise || state.promise === promise));
  }

  function captureClearGeneration() { return clearGeneration; }
  function isClearGenerationCurrent(generation) { return generation === clearGeneration; }
  function captureLifecycleGeneration(stableKey) { return lifecycleVersionByKey[stableKey] || 0; }
  function isLifecycleGenerationCurrent(stableKey, generation) { return captureLifecycleGeneration(stableKey) === generation; }

  function clear() {
    clearGeneration += 1;
    cancelScheduledReflow();
    lifecycleGeneration += 1;
    allLifecycleStates.forEach(function (state) { state.stopRequested = true; state.cleared = true; state.phase = 'cleared'; });
    allLifecycleStates.clear();
    lifecyclesByKey.forEach(function (state) { state.stopRequested = true; state.cleared = true; state.phase = 'cleared'; });
    lifecyclesByKey.clear();
    lifecycleTransitionsByGeneration.forEach(function (record) {
      record.state.stopRequested = true;
      record.state.cleared = true;
      record.state.phase = 'cleared';
      cancelLifecycleTransition(record);
    });
    lifecycleTransitionsByGeneration.clear();
    lifecycleExitOwnerByKey.clear();
    lifecycleVersionByKey = Object.create(null);
    oneShotGeneration += 1;
    currentOneShotPromise = null;
    remove(oneShot);
    oneShot = null;
    persistentByHandle.forEach(remove);
    persistentByHandle.clear();
    persistentHandleByKey.clear();
    pendingPersistentByKey.forEach(function (pending) { pending.token.cancelled = true; });
    pendingPersistentByKey.clear();
    pendingExitByKey.forEach(function (pending) { pending.token.cancelled = true; });
    pendingExitByKey.clear();
    detached.forEach(remove);
    detached.clear();
    mountedImages.clear();
    warnedFallbacks.clear();
  }

  function inspectRuntime() {
    return Object.freeze({
      nodes: document.querySelectorAll('.combat-vfx-sequence').length,
      layers: document.querySelectorAll('#vfx-layer .combat-vfx-sequence').length,
      mountedImages: mountedImages.size,
      persistentHandles: persistentByHandle.size,
      persistentKeys: persistentHandleByKey.size,
      pendingPersistent: pendingPersistentByKey.size,
      pendingExit: pendingExitByKey.size,
      lifecycles: lifecyclesByKey.size,
      lifecycleStates: allLifecycleStates.size,
      lifecycleTransitions: lifecycleTransitionsByGeneration.size,
      detached: detached.size,
      reflowRaf: reflowAnimationFrameId === null ? 0 : 1,
      oneShot: oneShot ? 1 : 0,
      oneShotPending: currentOneShotPromise ? 1 : 0
    });
  }

  if (window.addEventListener) {
    window.addEventListener('resize', scheduleMountedReflow);
    window.addEventListener('orientationchange', scheduleMountedReflow);
  }

  window.CombatVfxPlayer = Object.freeze({ play: play, isOneShotCurrent: isOneShotCurrent, startPersistent: startPersistent, stopPersistent: stopPersistent, startPersistentLifecycle: startPersistentLifecycle, stopPersistentLifecycle: stopPersistentLifecycle, isLifecycleCurrent: isLifecycleCurrent, captureClearGeneration: captureClearGeneration, isClearGenerationCurrent: isClearGenerationCurrent, captureLifecycleGeneration: captureLifecycleGeneration, isLifecycleGenerationCurrent: isLifecycleGenerationCurrent, inspectRuntime: inspectRuntime, clear: clear });
}(window, document));
