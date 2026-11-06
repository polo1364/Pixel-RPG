# 流派共鳴系統 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立四種可自由混搭的 3／6／9 點流派共鳴，接入現有戰鬥、存檔與響應式 UI，且不破壞舊存檔與既有玩法。

**Architecture:** 用四個獨立瀏覽器腳本分隔靜態定義、配置計分、單場 runtime 與 UI；各模組透過凍結的 `window` API 溝通。`game.js` 只負責產生共鳴快照、在現有戰鬥流程呼叫窄事件接點，以及套用 runtime 回傳的 command，模組不存在時維持原戰鬥。

**Tech Stack:** Vanilla JavaScript IIFE、HTML、CSS、Node.js `assert`／`vm` 合約測試、現有靜態 HTTP server 與 Playwright browser QA。

## Global Constraints

- 不新增 npm 或 CDN 依賴。
- 保留 `darui_game_save` 存檔 key；舊存檔的 `primaryArchetype` 預設 `null`，`fiveElementStart` 預設 `wood`。
- 共鳴點只解鎖機制，不直接增加基礎屬性。
- 3／6 點效果可跨流派共存；只有選定且達 9 點的主修可啟動核心效果。
- 戰鬥開始建立不可變快照；戰中變更於下一場生效。
- 所有衍生傷害帶 `derived: true`，不得觸發流派累積、一般命中附加、吸血、冷卻縮減或其他衍生傷害。
- 桌機驗證 viewport 為 1440×900；手機為 390×844。
- 現有工作樹已有其他修改；只修改本計畫列出的區塊，不還原或整理無關程式。
- 依專案規則，未取得使用者明確授權前不執行 `git commit`；每個 task 以測試通過作為 review checkpoint。

---

## File Map

- Create `js/build-archetypes.js`: 流派 catalog、門檻、顯示文案、平衡常數與來源標籤映射。
- Create `js/build-resonance.js`: 正規化玩家配置、來源去重、共鳴點與來源明細計算。
- Create `js/build-runtime.js`: 四種流派的單場狀態、固定結算管線與 command 產生器。
- Create `js/build-ui.js`: 摘要、詳情 modal、主修／起始五行選擇與來源標籤渲染。
- Modify `js/game.js`: 新遊戲預設、遷移、戰鬥快照、事件 bridge、command 套用與 UI refresh 接點。
- Modify `index.html`: 流派摘要、modal markup 與四個新 script 的安全載入順序。
- Modify `css/game-ui.css`: 桌機／手機流派 UI 樣式。
- Create `tmp/test-build-archetypes.js`: catalog 與常數合約。
- Create `tmp/test-build-resonance.js`: 計分、去重、主修門檻測試。
- Create `tmp/test-build-runtime.js`: 四流派 runtime、結算順序、上限與非遞迴測試。
- Create `tmp/test-build-save-migration.js`: 預設值、舊存檔與無效值回退測試。
- Create `tmp/test-build-game-wiring.js`: `game.js` 接點與缺少模組時的降級合約。
- Create `tmp/test-build-ui.js`: DOM renderer 與互動合約。
- Create `tmp/build-archetype-browser.spec.js`: 1440×900 與 390×844 browser QA。

---

### Task 1: 流派定義與來源標籤

**Files:**
- Create: `js/build-archetypes.js`
- Test: `tmp/test-build-archetypes.js`

**Interfaces:**
- Consumes: 無。
- Produces: `window.BuildArchetypeCatalog`，包含 `ids`、`elements`、`definitions`、`sourceTags`、`get(id)`、`normalizePrimary(value)`、`normalizeElement(value)`。

- [ ] **Step 1: 寫入會失敗的 catalog 合約測試**

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('js/build-archetypes.js', 'utf8'), context);

const catalog = context.window.BuildArchetypeCatalog;
assert.ok(catalog);
assert.deepStrictEqual(Array.from(catalog.ids), ['sword_crit', 'five_elements', 'beast_link', 'body_counter']);
assert.deepStrictEqual(Array.from(catalog.elements), ['wood', 'fire', 'earth', 'metal', 'water']);
for (const id of catalog.ids) {
  const entry = catalog.get(id);
  assert.deepStrictEqual(Array.from(entry.thresholds), [3, 6, 9]);
  assert.ok(entry.name && entry.icon && entry.effects[3] && entry.effects[6] && entry.effects[9]);
}
assert.strictEqual(catalog.get('sword_crit').balance.intentMax, 5);
assert.strictEqual(catalog.get('five_elements').balance.bonusDamagePercent, 20);
assert.strictEqual(catalog.get('beast_link').balance.cooldownChancePercent, 30);
assert.strictEqual(catalog.get('body_counter').balance.shieldMaxHpPercent, 12);
assert.strictEqual(catalog.normalizePrimary('bad'), null);
assert.strictEqual(catalog.normalizeElement('bad'), 'wood');
console.log('PASS: build archetype catalog');
```

- [ ] **Step 2: 執行測試並確認因檔案不存在而失敗**

Run: `node tmp/test-build-archetypes.js`

Expected: FAIL，錯誤包含 `ENOENT` 或 `BuildArchetypeCatalog` 未定義。

- [ ] **Step 3: 建立凍結 catalog 與明確來源映射**

```js
(function (global) {
  'use strict';
  const ids = Object.freeze(['sword_crit', 'five_elements', 'beast_link', 'body_counter']);
  const elements = Object.freeze(['wood', 'fire', 'earth', 'metal', 'water']);
  const definitions = Object.freeze({
    sword_crit: Object.freeze({ id: 'sword_crit', name: '暴擊劍修', icon: '⚔️', thresholds: Object.freeze([3, 6, 9]), effects: Object.freeze({ 3: '暴擊累積劍意', 6: '滿層追加攻擊', 9: '追加攻擊必定暴擊並保留劍意' }), balance: Object.freeze({ intentMax: 5, critDamagePerStackPercent: 8, followUpPercent: 60, retainedIntent: 2 }) }),
    five_elements: Object.freeze({ id: 'five_elements', name: '五行術修', icon: '☯️', thresholds: Object.freeze([3, 6, 9]), effects: Object.freeze({ 3: '附加目前五行傷害', 6: '相生流轉', 9: '五行歸一' }), balance: Object.freeze({ bonusDamagePercent: 20, unityAtkPercent: 100, skillBuffPercent: 15, skillBuffUses: 3 }) }),
    beast_link: Object.freeze({ id: 'beast_link', name: '御獸召喚', icon: '🐾', thresholds: Object.freeze([3, 6, 9]), effects: Object.freeze({ 3: '縮短靈獸技能冷卻', 6: '靈獸強化下一擊', 9: '人獸合擊' }), balance: Object.freeze({ cooldownChancePercent: 30, cooldownReduction: 1, nextAttackPercent: 25, linkPairs: 3, playerAtkPercent: 120, petAtkPercent: 120 }) }),
    body_counter: Object.freeze({ id: 'body_counter', name: '反傷體修', icon: '🛡️', thresholds: Object.freeze([3, 6, 9]), effects: Object.freeze({ 3: '受擊累積罡氣', 6: '滿層反擊', 9: '反擊護盾與破盾震波' }), balance: Object.freeze({ qiMax: 5, reductionPerStackPercent: 3, reductionCapPercent: 15, counterDefPercent: 80, shieldMaxHpPercent: 12, totalShieldCapMaxHpPercent: 30, breakDefPercent: 80, breakEnemyMaxHpCapPercent: 5 }) })
  });
  const sourceTags = Object.freeze({ techniques: Object.freeze({}), skills: Object.freeze({}), pets: Object.freeze({}), companions: Object.freeze({}), titles: Object.freeze({}), affixes: Object.freeze({}) });
  global.BuildArchetypeCatalog = Object.freeze({ ids, elements, definitions, sourceTags, get: id => definitions[id] || null, normalizePrimary: value => ids.includes(value) ? value : null, normalizeElement: value => elements.includes(value) ? value : 'wood' });
})(window);
```

實作時把經專案資料表核對過的模板 ID 填入 `sourceTags`；每個 entry 只能是 `{ archetypeId, points: 1|2 }`，不得以名稱比對。

- [ ] **Step 4: 執行 catalog 測試**

Run: `node tmp/test-build-archetypes.js`

Expected: `PASS: build archetype catalog`

- [ ] **Step 5: Review checkpoint**

Run: `git diff --check -- js/build-archetypes.js tmp/test-build-archetypes.js`

Expected: 無輸出；不 commit。

---

### Task 2: 共鳴計算器

**Files:**
- Create: `js/build-resonance.js`
- Test: `tmp/test-build-resonance.js`

**Interfaces:**
- Consumes: `BuildArchetypeCatalog.sourceTags`。
- Produces: `window.BuildResonanceSystem.createSnapshot(state, catalog)`、`isThresholdActive(snapshot, id, threshold)`；snapshot shape 為 `{ primaryArchetype, fiveElementStart, points, sources, active }`。

- [ ] **Step 1: 寫入計分、裝備實例去重與主修測試**

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.createContext(context);
for (const file of ['js/build-archetypes.js', 'js/build-resonance.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
const system = context.window.BuildResonanceSystem;
const catalog = {
  ...context.window.BuildArchetypeCatalog,
  sourceTags: {
    techniques: { sword_a: { archetypeId: 'sword_crit', points: 2 } },
    skills: { sword_b: { archetypeId: 'sword_crit', points: 1 } },
    pets: {}, companions: {}, titles: {},
    affixes: { deadly: { archetypeId: 'sword_crit', points: 1 } }
  }
};
const state = { primaryArchetype: 'sword_crit', fiveElementStart: 'fire', player: { techniques: { sword_a: 1 }, sharedSkills: { equipped: ['sword_b'] }, equipment: { weapon: { id: 7, affixes: ['deadly', 'deadly'] }, ring: { id: 8, affixes: ['deadly'] } } }, pets: { collection: [], equipped: null }, companions: { active: null }, titles: { equippedSlots: [] } };
const snapshot = system.createSnapshot(state, catalog);
assert.strictEqual(snapshot.points.sword_crit, 5);
assert.strictEqual(snapshot.sources.sword_crit.length, 4);
assert.strictEqual(snapshot.active.sword_crit[3], true);
assert.strictEqual(snapshot.active.sword_crit[6], false);
assert.strictEqual(snapshot.active.sword_crit[9], false);
assert.strictEqual(snapshot.fiveElementStart, 'fire');
assert.ok(Object.isFrozen(snapshot));
console.log('PASS: build resonance calculation');
```

- [ ] **Step 2: 執行並確認 API 尚未存在**

Run: `node tmp/test-build-resonance.js`

Expected: FAIL，包含 `ENOENT` 或 `createSnapshot` 未定義。

- [ ] **Step 3: 實作純函式計分器**

```js
(function (global) {
  'use strict';
  function createSnapshot(state, catalog = global.BuildArchetypeCatalog) {
    const points = Object.fromEntries(catalog.ids.map(id => [id, 0]));
    const sources = Object.fromEntries(catalog.ids.map(id => [id, []]));
    const seen = new Set();
    function add(kind, sourceKey, templateId, label) {
      const tag = catalog.sourceTags[kind]?.[templateId];
      const key = `${kind}:${sourceKey}`;
      if (!tag || seen.has(key) || !catalog.ids.includes(tag.archetypeId)) return;
      seen.add(key);
      const value = tag.points === 2 ? 2 : 1;
      points[tag.archetypeId] += value;
      sources[tag.archetypeId].push({ key, kind, label: label || templateId, points: value });
    }
    collectTechniqueSources(state, add);
    collectSharedSkillSources(state, add);
    collectEquipmentSources(state, add);
    collectPetSource(state, add);
    collectCompanionSource(state, add);
    collectTitleSources(state, add);
    const active = Object.fromEntries(catalog.ids.map(id => [id, { 3: points[id] >= 3, 6: points[id] >= 6, 9: points[id] >= 9 && catalog.normalizePrimary(state.primaryArchetype) === id }]));
    return deepFreeze({ primaryArchetype: catalog.normalizePrimary(state.primaryArchetype), fiveElementStart: catalog.normalizeElement(state.fiveElementStart), points, sources, active });
  }
  function deepFreeze(value) { if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value; Object.values(value).forEach(deepFreeze); return Object.freeze(value); }
  global.BuildResonanceSystem = Object.freeze({ createSnapshot, isThresholdActive: (snapshot, id, threshold) => snapshot?.active?.[id]?.[threshold] === true });
})(window);
```

同一步建立上列六個 collector。功法／技能／寵物／隨從／稱號以模板 ID 作為來源鍵；裝備以 `${slot}:${item.id ?? item.instanceId}` 作為來源鍵，依 slot 順序掃描 `item.affixes`，遇到第一個存在於 `sourceTags.affixes` 的 ID 時呼叫一次 `add('affixes', sourceKey, affixId, item.name)` 並停止該件掃描。

- [ ] **Step 4: 增加無效資料測試並執行**

加入 assertions：缺少 `player` 回傳全零；無效主修使 9 點 false；同一 title slot 重複 ID 只計一次；不同裝備實例的相同詞綴各計 1 點。

Run: `node tmp/test-build-resonance.js`

Expected: `PASS: build resonance calculation`

- [ ] **Step 5: Review checkpoint**

Run: `git diff --check -- js/build-resonance.js tmp/test-build-resonance.js`

Expected: 無輸出；不 commit。

---

### Task 3: 單場 runtime 與 command 管線

**Files:**
- Create: `js/build-runtime.js`
- Test: `tmp/test-build-runtime.js`

**Interfaces:**
- Consumes: Task 1 catalog 與 Task 2 snapshot。
- Produces: `createRuntime(snapshot)`、`beginPlayerAction(runtime)`、`resolvePlayerHit(runtime, input, rng)`、`resolvePetSkill(runtime, input)`、`resolveIncomingHit(runtime, input)`、`resolveShieldBroken(runtime, input)`、`finishBattle(runtime)`。
- Commands: `{ type: 'damage'|'shield'|'cooldown'|'log', source, amount?, derived?: true, element?, skillIndex?, text? }`。

- [ ] **Step 1: 寫入四流派狀態與防遞迴測試**

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.createContext(context);
for (const file of ['js/build-archetypes.js', 'js/build-runtime.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
const runtimeSystem = context.window.BuildRuntimeSystem;
const active = { sword_crit: { 3: true, 6: true, 9: true }, five_elements: { 3: true, 6: true, 9: true }, beast_link: { 3: true, 6: true, 9: true }, body_counter: { 3: true, 6: true, 9: true } };
const runtime = runtimeSystem.createRuntime({ primaryArchetype: 'sword_crit', fiveElementStart: 'wood', active });
assert.strictEqual(runtime.sword.intent, 0);
assert.strictEqual(runtime.elements.current, 'wood');
assert.strictEqual(runtime.beast.linkPairs, 0);
assert.strictEqual(runtime.body.qi, 0);
assert.deepStrictEqual(Array.from(runtimeSystem.resolvePlayerHit(runtime, { hit: false })), []);
assert.deepStrictEqual(Array.from(runtimeSystem.resolvePlayerHit(runtime, { hit: true, derived: true, finalDirectDamage: 100 })), []);
console.log('PASS: build runtime');
```

- [ ] **Step 2: 執行並確認失敗**

Run: `node tmp/test-build-runtime.js`

Expected: FAIL，包含 `ENOENT` 或 `BuildRuntimeSystem` 未定義。

- [ ] **Step 3: 實作 deterministic state machine**

```js
(function (global) {
  'use strict';
  function createRuntime(snapshot) {
    return { snapshot, sword: { intent: 0, consumeThisAction: false }, elements: { current: snapshot.fiveElementStart, completed: 0, buffUses: 0 }, beast: { nextAttack: false, linkPairs: 0 }, body: { qi: 0, counterArmed: false }, finished: false };
  }
  function beginPlayerAction(runtime) {
    runtime.sword.consumeThisAction = runtime.sword.intent >= 5;
    return { beastMultiplier: runtime.beast.nextAttack ? 1.25 : 1, swordFollowUpArmed: runtime.sword.consumeThisAction };
  }
  function damage(source, amount, extra = {}) { return { type: 'damage', source, amount: Math.max(0, Math.floor(amount)), derived: true, ...extra }; }
  global.BuildRuntimeSystem = Object.freeze({ createRuntime, beginPlayerAction, resolvePlayerHit, resolvePetSkill, resolveIncomingHit, resolveShieldBroken, finishBattle });
})(window);
```

在同一 IIFE 中實作六個 export 前引用的具名函式。`resolvePlayerHit` 嚴格依規格的 canonical pipeline 回傳陣列；`resolveIncomingHit` 用 `enemyActionId` 去重，每個 enemy action 最多加一層罡氣，達滿層只武裝下一次反擊；`resolveShieldBroken` 回傳 `body_counter_break` command，amount 為 `Math.min(Math.floor(playerDef * 0.8), Math.floor(enemyMaxHp * 0.05))`。所有函式只回傳 command，不讀 DOM、`gameState` 或修改 enemy/player；`finishBattle` 將 `finished` 設為 true 並將四個流派暫態欄位重設為初始值。

- [ ] **Step 4: 加入完整 Given-When-Then assertions**

測試至少包含：第 5 次暴擊只疊滿、下一次才追擊；9 點追擊使用 `preCritDirectDamage * 0.6 * critMultiplier`；五次有效攻擊依相生循環觸發五行歸一；30% RNG 邊界為 `0.299` 觸發、`0.3` 不觸發；三組御獸聯動才合擊；第 5 層罡氣不立即反擊、下一次受擊才反擊；護盾總上限 30%；所有 `derived: true` input 不產生命令。

Run: `node tmp/test-build-runtime.js`

Expected: `PASS: build runtime`

- [ ] **Step 5: Review checkpoint**

Run: `git diff --check -- js/build-runtime.js tmp/test-build-runtime.js`

Expected: 無輸出；不 commit。

---

### Task 4: 存檔欄位與安全遷移

**Files:**
- Modify: `js/game.js:970`（初始 `gameState`）
- Modify: `js/game.js:4776-4824`（`migrateGameData`）
- Test: `tmp/test-build-save-migration.js`

**Interfaces:**
- Consumes: `window.BuildArchetypeCatalog.normalizePrimary/normalizeElement`；模組缺少時使用本地 allowlist。
- Produces: `normalizeBuildArchetypeState(state)`，回傳同一 state reference。

- [ ] **Step 1: 寫入 migration extraction test**

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const game = fs.readFileSync('js/game.js', 'utf8');
const start = game.indexOf('function normalizeBuildArchetypeState(');
const end = game.indexOf('function migrateGameData(', start);
assert.notStrictEqual(start, -1);
assert.notStrictEqual(end, -1);
const context = { window: {} };
vm.runInNewContext(`${game.slice(start, end)};globalThis.normalizeBuildArchetypeState = normalizeBuildArchetypeState;`, context);
assert.deepStrictEqual(context.normalizeBuildArchetypeState({}), { primaryArchetype: null, fiveElementStart: 'wood' });
assert.deepStrictEqual(context.normalizeBuildArchetypeState({ primaryArchetype: 'bad', fiveElementStart: 'void' }), { primaryArchetype: null, fiveElementStart: 'wood' });
assert.strictEqual(context.normalizeBuildArchetypeState({ primaryArchetype: 'sword_crit', fiveElementStart: 'fire' }).primaryArchetype, 'sword_crit');
console.log('PASS: build save migration');
```

- [ ] **Step 2: 執行並確認函式尚未存在**

Run: `node tmp/test-build-save-migration.js`

Expected: FAIL，訊息包含 `normalizeBuildArchetypeState`。

- [ ] **Step 3: 加入預設值與 migration**

在初始 `gameState` root 加入：

```js
primaryArchetype: null,
fiveElementStart: 'wood',
```

在 `migrateGameData` 前加入並於其內 `migrateTitleLoadout(loadedState)` 後呼叫：

```js
function normalizeBuildArchetypeState(state) {
  if (!state || typeof state !== 'object') return state;
  const ids = ['sword_crit', 'five_elements', 'beast_link', 'body_counter'];
  const elements = ['wood', 'fire', 'earth', 'metal', 'water'];
  state.primaryArchetype = ids.includes(state.primaryArchetype) ? state.primaryArchetype : null;
  state.fiveElementStart = elements.includes(state.fiveElementStart) ? state.fiveElementStart : 'wood';
  return state;
}
```

- [ ] **Step 4: 執行 migration 與既有存檔測試**

Run: `node tmp/test-build-save-migration.js; node tmp/test-title-loadout-migration.js; node tmp/test-shared-skill-save-migration.js; node tmp/test-monster-skill-save-migration.js`

Expected: 四個指令皆輸出 PASS 且 exit code 0。

- [ ] **Step 5: Review checkpoint**

Run: `git diff --check -- js/game.js tmp/test-build-save-migration.js`

Expected: 無輸出；不 commit。

---

### Task 5: 戰鬥 bridge 與既有流程接線

**Files:**
- Modify: `index.html:2645-2666`（script order）
- Modify: `js/game.js:1420-1610`（battle start/player hit/enemy hit/pet skill）
- Modify: `js/game.js:1735-1940`（victory/defeat cleanup）
- Modify: `js/game.js:3877-3878`（pet skill event）
- Test: `tmp/test-build-game-wiring.js`

**Interfaces:**
- Consumes: `BuildResonanceSystem.createSnapshot` 與 `BuildRuntimeSystem` APIs。
- Produces: `createBuildBattleBridge()`、`applyBuildCommands(commands, context)`；當 API 不存在時回傳 no-op bridge。

- [ ] **Step 1: 寫入接線合約測試**

```js
const assert = require('assert');
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const game = fs.readFileSync('js/game.js', 'utf8');
for (const src of ['js/build-archetypes.js', 'js/build-resonance.js', 'js/build-runtime.js', 'js/build-ui.js']) assert(html.includes(`src="${src}`), `${src} must load`);
assert(html.indexOf('js/build-archetypes.js') < html.indexOf('js/game.js'));
assert(html.indexOf('js/build-runtime.js') < html.indexOf('js/game.js'));
for (const marker of ['function createBuildBattleBridge(', 'function applyBuildCommands(', 'buildBridge.startBattle(', 'buildBridge.beginPlayerAction(', 'buildBridge.resolvePlayerHit(', 'buildBridge.resolveIncomingHit(', 'buildBridge.resolvePetSkill(', 'buildBridge.finishBattle(']) assert(game.includes(marker), marker);
assert(game.includes('if(!window.BuildRuntimeSystem || !window.BuildResonanceSystem)'));
console.log('PASS: build game wiring');
```

- [ ] **Step 2: 執行並確認接點不存在**

Run: `node tmp/test-build-game-wiring.js`

Expected: FAIL，第一個缺少的 script 或函式 marker 被指出。

- [ ] **Step 3: 先建立 no-op bridge 再逐點接線**

```js
function createBuildBattleBridge() {
  if (!window.BuildRuntimeSystem || !window.BuildResonanceSystem) {
    return { startBattle(){}, beginPlayerAction(){ return { beastMultiplier: 1, swordFollowUpArmed: false }; }, resolvePlayerHit(){ return []; }, resolveIncomingHit(){ return []; }, resolvePetSkill(){ return []; }, resolveShieldBroken(){ return []; }, finishBattle(){} };
  }
  let runtime = null;
  return {
    startBattle() { const snapshot = window.BuildResonanceSystem.createSnapshot(gameState); runtime = window.BuildRuntimeSystem.createRuntime(snapshot); },
    beginPlayerAction() { return runtime ? window.BuildRuntimeSystem.beginPlayerAction(runtime) : { beastMultiplier: 1, swordFollowUpArmed: false }; },
    resolvePlayerHit(input) { return runtime ? window.BuildRuntimeSystem.resolvePlayerHit(runtime, input) : []; },
    resolveIncomingHit(input) { return runtime ? window.BuildRuntimeSystem.resolveIncomingHit(runtime, input) : []; },
    resolvePetSkill(input) { return runtime ? window.BuildRuntimeSystem.resolvePetSkill(runtime, input) : []; },
    resolveShieldBroken(input) { return runtime ? window.BuildRuntimeSystem.resolveShieldBroken(runtime, input) : []; },
    finishBattle() { if (runtime) window.BuildRuntimeSystem.finishBattle(runtime); runtime = null; }
  };
}
const buildBridge = createBuildBattleBridge();
```

`applyBuildCommands` 只處理四種 command：damage 先 clamp 再扣 enemy HP；shield 與現有 `player.shield` 相加但 cap 為 `maxHp * 0.30`；cooldown 只更新指定 pet skill 的非負剩餘冷卻；log 呼叫 `addLog('流派', text)`。每次 damage 後立即檢查 enemy HP，並由現有唯一 victory 路徑結算。

- [ ] **Step 4: 依 canonical pipeline 放置接點**

在 `battle(enemy)` 建立敵人與戰鬥狀態後呼叫 `buildBridge.startBattle()`；玩家傷害計算前呼叫 `beginPlayerAction()`，在暴擊及既有效果完成後套用 beast multiplier，保留 `preCritDirectDamage`、`finalDirectDamage`、`isCrit` 並呼叫 `resolvePlayerHit()`；敵方攻擊結算時傳入 `enemyActionId`、格擋、護盾前傷害與實際結果；`petAction()` 只在技能確實施放時呼叫 `resolvePetSkill()`。victory、defeat 與中止戰鬥路徑都呼叫 `finishBattle()`。

- [ ] **Step 5: 執行接線與既有戰鬥回歸測試**

Run: `node tmp/test-build-game-wiring.js; node tmp/test-class-ultimate-game-wiring.js; node tmp/test-shared-skill-active-combat.js; node tmp/test-monster-skill-game-wiring.js; node tmp/test-offline-reward-balance.js`

Expected: 五個指令皆 PASS；若現有檔名已變更，先以 `rg --files tmp | rg 'class-ultimate|shared-skill-active|monster-skill-game|offline-reward-balance'` 核對，不自行猜測替代檔名。

- [ ] **Step 6: Review checkpoint**

Run: `git diff --check -- index.html js/game.js tmp/test-build-game-wiring.js`

Expected: 無輸出；不 commit。

---

### Task 6: 流派摘要、詳情 modal 與響應式樣式

**Files:**
- Create: `js/build-ui.js`
- Modify: `index.html`（角色摘要與 modal）
- Modify: `css/game-ui.css`
- Test: `tmp/test-build-ui.js`

**Interfaces:**
- Consumes: `BuildArchetypeCatalog`、`BuildResonanceSystem.createSnapshot(state)`、callbacks `{ getState, save, isBattleActive }`。
- Produces: `window.BuildArchetypeUI.mount(options)`、`render()`、`open()`、`close()`。

- [ ] **Step 1: 寫入 DOM 合約測試**

```js
const assert = require('assert');
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/game-ui.css', 'utf8');
for (const id of ['build-resonance-summary', 'build-archetype-modal', 'build-archetype-list', 'build-element-start', 'build-archetype-close']) assert(html.includes(`id="${id}"`));
for (const selector of ['.build-summary', '.build-archetype-card', '.build-thresholds', '.build-source-list']) assert(css.includes(selector));
assert(css.includes('@media (max-width:600px)'));
const ui = fs.readFileSync('js/build-ui.js', 'utf8');
for (const marker of ['function render(', 'function setPrimary(', 'function setFiveElementStart(', '下一場戰鬥生效']) assert(ui.includes(marker));
console.log('PASS: build UI contract');
```

- [ ] **Step 2: 執行並確認 markup 尚未存在**

Run: `node tmp/test-build-ui.js`

Expected: FAIL，指出第一個缺少的 ID。

- [ ] **Step 3: 新增最小語意 markup**

```html
<button id="build-resonance-summary" class="build-summary" type="button" onclick="window.BuildArchetypeUI?.open()" aria-haspopup="dialog">流派共鳴</button>
<div id="build-archetype-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="build-archetype-title" style="display:none">
  <section class="modal-content build-archetype-panel">
    <header><h2 id="build-archetype-title">流派共鳴</h2><button id="build-archetype-close" type="button" aria-label="關閉流派共鳴">×</button></header>
    <label>五行起始<select id="build-element-start"><option value="wood">木</option><option value="fire">火</option><option value="earth">土</option><option value="metal">金</option><option value="water">水</option></select></label>
    <div id="build-archetype-list"></div>
  </section>
</div>
```

- [ ] **Step 4: 實作 renderer 與互動**

```js
(function (global) {
  'use strict';
  let options;
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
  function render() {
    const state = options.getState();
    const snapshot = global.BuildResonanceSystem.createSnapshot(state);
    const list = document.getElementById('build-archetype-list');
    const summary = document.getElementById('build-resonance-summary');
    const select = document.getElementById('build-element-start');
    if (!list || !summary || !select) return;
    select.value = snapshot.fiveElementStart;
    summary.textContent = snapshot.primaryArchetype ? `${global.BuildArchetypeCatalog.get(snapshot.primaryArchetype).name} · ${snapshot.points[snapshot.primaryArchetype]} 點` : '流派共鳴 · 未選主修';
    list.innerHTML = global.BuildArchetypeCatalog.ids.map(id => {
      const entry = global.BuildArchetypeCatalog.get(id);
      const point = snapshot.points[id];
      const next = entry.thresholds.find(value => point < value);
      const thresholds = entry.thresholds.map(value => `<li class="${snapshot.active[id][value] ? 'is-active' : ''}"><strong>${value} 點</strong><span>${escapeHtml(entry.effects[value])}</span></li>`).join('');
      const sources = snapshot.sources[id].map(source => `<li>${escapeHtml(source.label)} +${source.points}</li>`).join('') || '<li>尚無來源</li>';
      const notice = options.isBattleActive() ? '<p class="build-next-battle">下一場戰鬥生效</p>' : '';
      return `<article class="build-archetype-card" data-archetype="${id}"><header><span>${entry.icon}</span><h3>${escapeHtml(entry.name)}</h3><strong>${point} 點</strong></header><ol class="build-thresholds">${thresholds}</ol><p>${next ? `距離下一階還差 ${next - point} 點` : '已達最高共鳴'}</p><ul class="build-source-list">${sources}</ul><button type="button" data-primary="${id}" ${point < 9 ? 'aria-describedby="build-primary-hint"' : ''}>${snapshot.primaryArchetype === id ? '目前主修' : '設為主修'}</button>${notice}</article>`;
    }).join('');
    list.querySelectorAll('[data-primary]').forEach(button => button.addEventListener('click', () => setPrimary(button.dataset.primary)));
  }
  function setPrimary(id) { const state = options.getState(); state.primaryArchetype = global.BuildArchetypeCatalog.normalizePrimary(id); options.save(); render(); }
  function setFiveElementStart(value) { const state = options.getState(); state.fiveElementStart = global.BuildArchetypeCatalog.normalizeElement(value); options.save(); render(); }
  function open() { render(); const modal = document.getElementById('build-archetype-modal'); modal.style.display = 'flex'; document.getElementById('build-archetype-close').focus(); }
  function close() { document.getElementById('build-archetype-modal').style.display = 'none'; document.getElementById('build-resonance-summary')?.focus(); }
  function mount(input) { options = input; document.getElementById('build-archetype-close')?.addEventListener('click', close); document.getElementById('build-element-start')?.addEventListener('change', event => setFiveElementStart(event.target.value)); document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); }); render(); }
  global.BuildArchetypeUI = Object.freeze({ mount, render, open, close, setPrimary, setFiveElementStart });
})(window);
```

戰鬥中仍可改選，但卡片提示固定文案「下一場戰鬥生效」。所有來源名稱在插入 HTML 前使用 escape helper；不得把 ID 直接拼成 `onclick`。

- [ ] **Step 5: 加入響應式 CSS 並掛載**

桌機 modal 最大寬 880px、最大高 `min(82vh, 760px)`；`.build-archetype-list` 使用兩欄。`@media (max-width:600px)` 改單欄、panel 寬 `calc(100vw - 24px)`、最大高 `calc(100vh - 24px)`、內容 `overflow-y:auto`。在 `startGame()` 與 `loadGame()` 完成 UI 初始化後呼叫 `mountBuildArchetypeUi()`；此 wrapper 以 module-level boolean `buildArchetypeUiMounted` 防止重複 listener，傳入 `getState: () => gameState`、`save: () => persistGameSnapshot({ recordOfflineTime: false, silent: true })`、`isBattleActive: () => isBattleInProgress`。

- [ ] **Step 6: 執行 UI 合約與既有 modal 測試**

Run: `node tmp/test-build-ui.js; node tmp/test-core-modal-scroll.js; node tmp/test-title-loadout-ui.js`

Expected: 三個指令皆 PASS。

- [ ] **Step 7: Review checkpoint**

Run: `git diff --check -- index.html css/game-ui.css js/build-ui.js tmp/test-build-ui.js`

Expected: 無輸出；不 commit。

---

### Task 7: 完整回歸與桌機／手機驗收

**Files:**
- Create: `tmp/build-archetype-browser.spec.js`
- Modify only if a failure proves a requirement is unmet: files owned by Tasks 1–6。

**Interfaces:**
- Consumes: 完整本地遊戲。
- Produces: 可重跑 browser QA 與最終驗證紀錄。

- [ ] **Step 1: 建立 browser QA script**

```js
const { test, expect } = require('@playwright/test');
for (const viewport of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
  test(`${viewport.name} build archetype modal`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:8321/index.html');
    await page.evaluate(() => {
      document.getElementById('start-screen').style.display = 'none';
      document.getElementById('game-main').style.display = 'block';
    });
    await page.locator('#build-resonance-summary').click();
    await expect(page.locator('#build-archetype-modal')).toBeVisible();
    await expect(page.locator('.build-archetype-card')).toHaveCount(4);
    await page.locator('#build-element-start').selectOption('fire');
    await page.keyboard.press('Escape');
    await expect(page.locator('#build-archetype-modal')).toBeHidden();
  });
}
```

執行前先用 `rg -n "playwright" tmp package.json` 找到專案現有 Playwright runtime；若沒有 `@playwright/test` package script，沿用現有 `tmp/*browser*.js` 的 `require` 路徑與啟動方式，不安裝新依賴。

- [ ] **Step 2: 啟動本地 server 並執行 browser QA**

Run server: `python -m http.server 8321`

Run QA: 使用 Step 1 核對到的既有 Playwright 指令執行 `tmp/build-archetype-browser.spec.js`。

Expected: desktop、mobile 兩個 case PASS；無 page error；390×844 下 modal 可捲到最後一張卡且關閉按鈕可見。

- [ ] **Step 3: 執行所有流派專屬測試**

Run:

```powershell
node tmp/test-build-archetypes.js
node tmp/test-build-resonance.js
node tmp/test-build-runtime.js
node tmp/test-build-save-migration.js
node tmp/test-build-game-wiring.js
node tmp/test-build-ui.js
```

Expected: 六個指令皆 exit code 0 並輸出各自 PASS 訊息。

- [ ] **Step 4: 執行相關既有回歸測試**

Run:

```powershell
node tmp/test-class-ultimate-system.js
node tmp/test-class-ultimate-game-wiring.js
node tmp/test-shared-skill-system.js
node tmp/test-shared-skill-active-combat.js
node tmp/test-monster-skill-runtime.js
node tmp/test-monster-skill-game-wiring.js
node tmp/test-offline-reward-balance.js
node tmp/test-title-loadout-migration.js
node tmp/test-core-modal-scroll.js
```

Expected: 全部 exit code 0；若任何失敗，記錄完整錯誤並先判斷是否由本次修改造成，不以刪除 assertion 方式通過。

- [ ] **Step 5: 最終靜態檢查**

Run: `git diff --check -- js/build-archetypes.js js/build-resonance.js js/build-runtime.js js/build-ui.js js/game.js index.html css/game-ui.css tmp/test-build-archetypes.js tmp/test-build-resonance.js tmp/test-build-runtime.js tmp/test-build-save-migration.js tmp/test-build-game-wiring.js tmp/test-build-ui.js tmp/build-archetype-browser.spec.js`

Expected: 無輸出。

- [ ] **Step 6: Review checkpoint 與交付紀錄**

整理：實際修改檔案、六個新測試結果、九個既有回歸結果、兩個 viewport QA 結果、尚未驗證項目。未獲使用者明確授權時保持未 commit 狀態。
