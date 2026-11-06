# Obssidian Gothic Overall UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 將已購買的 Obssidian Gothic Core v3.0.1 與 Inventory Expansion v1.1.5 統一整合到 Idle-RPG 的啟動畫面、三欄 HUD、戰鬥區、功能列、全部 modal、表單控制與背包／裝備介面。

**Architecture:** 保留現有 HTML、JavaScript、DOM ID、存檔與遊戲流程，只擴充最後載入的 `css/obssidian-gothic-ui.css`。素材採少量 lossless WebP 衍生檔；可伸縮元件使用 CSS `border-image` 九宮格，文字與互動仍由現有 DOM 提供。

**Tech Stack:** Static HTML/CSS/JavaScript、Node.js 契約測試、Playwright、FFmpeg lossless WebP。

## Global Constraints

- 不修改遊戲經濟、戰鬥、存檔、LocalStorage、DOM ID、既有 onclick 或 renderer 行為。
- 不複製完整付費包、SVG、Godot demo、preview、atlas 或含英文 baked text 的 Layouts/Cards/Dialogs。
- 只處理 UI presentation；所有裝飾層不得攔截 pointer，動態寬度與稀有度色彩仍由既有 CSS／JS 擁有。
- Desktop 必驗 `1440×900`；mobile 必驗 `390×844`，無 document horizontal overflow。
- 一般道具 tooltip 必須維持 `position: fixed`；裝備詳情與一般 tooltip 的關閉鈕必須高於裝飾框。
- 按鈕、tabs、checkbox 必須保留 hover、active/pressed、focus-visible、disabled 狀態；觸控主要操作維持至少 44px。
- 現有 dirty worktree 只碰本計畫列出的檔案；改既有檔前備份到 `C:\Users\User\.agents\institution\archive\backups\`。
- 使用者未要求 commit；全程不得 commit、push、清理或回復其他工作樹變更。

---

### Task 1: Global Gothic asset foundation

**Files:**
- Modify: `assets/ui/obssidian-gothic/NOTICE.md`
- Create: `assets/ui/obssidian-gothic/panel-base-gold-amethyst.webp`
- Create: `assets/ui/obssidian-gothic/panel-dialogue-gold-ruby.webp`
- Create: `assets/ui/obssidian-gothic/panel-shop-gold.webp`
- Create: `assets/ui/obssidian-gothic/panel-quest-gold.webp`
- Create: `assets/ui/obssidian-gothic/panel-notification-gold.webp`
- Create: `assets/ui/obssidian-gothic/button-primary-medium-{normal,hover,pressed,disabled}.webp`
- Create: `assets/ui/obssidian-gothic/button-secondary-medium-{normal,hover,pressed,disabled}.webp`
- Create: `assets/ui/obssidian-gothic/button-danger-medium-{normal,hover,pressed,disabled}.webp`
- Create: `assets/ui/obssidian-gothic/tab-{normal,hover,active,disabled}.webp`
- Create: `assets/ui/obssidian-gothic/checkbox-{normal,hover,checked,disabled}.webp`
- Create: `assets/ui/obssidian-gothic/hud-bar-{health,mana,stamina,experience}-frame.webp`
- Create: `assets/ui/obssidian-gothic/divider-v2.webp`
- Create: `tmp/test-obssidian-gothic-overall-contract.js`

**Interfaces:**
- Consumes: purchased files under `D:\Download\素材\Obssidian_Gothic`.
- Produces: stable WebP filenames consumed by Tasks 2–4.

- [ ] **Step 1: Write the failing asset contract**

  Assert every filename above is RIFF/WEBP and no PNG/SVG is present in the public target folder. CSS reference coverage belongs to Task 2 so this task can finish green independently.

- [ ] **Step 2: Run the contract and verify RED**

  Run: `node tmp/test-obssidian-gothic-overall-contract.js`

  Expected: FAIL on `panel-base-gold-amethyst.webp must exist`.

- [ ] **Step 3: Convert the curated source assets**

  Use `ffmpeg -c:v libwebp -lossless 1 -compression_level 6`; copy no source PNG or SVG.

- [ ] **Step 4: Update provenance notice**

  Record every derivative-to-source mapping and the public redistribution restriction.

- [ ] **Step 5: Run the contract and verify GREEN for file integrity**

  Expected: all asset existence, WebP magic and no-source-format checks pass.

### Task 2: Shared panels, buttons, tabs and form controls

**Files:**
- Modify: `css/obssidian-gothic-ui.css`
- Modify: `tmp/test-obssidian-gothic-overall-contract.js`

**Interfaces:**
- Consumes: Task 1 WebP asset filenames.
- Produces: reusable Gothic styling for `.panel`, `.modal-content`, buttons, tabs, checkbox, inputs/selects and scrollbars.

- [ ] **Step 1: Extend the contract with selector/state assertions**

  Assert every Task 1 asset is referenced by the stylesheet. Assert the stylesheet contains panel, generic button, danger button, tab, checkbox, form and scrollbar groups; assert hover/active/focus-visible/disabled states and `pointer-events: none` for decorative pseudo-elements.

- [ ] **Step 2: Run and verify RED on missing global selectors**

  Run: `node tmp/test-obssidian-gothic-overall-contract.js`

  Expected: FAIL on the first missing shared selector.

- [ ] **Step 3: Add shared Gothic CSS**

  Use direct `border-image` without changing layout border widths. Exclude `.bag-hover-compare-panel` from relative positioning and preserve `.rb-interactive::after` ownership.

- [ ] **Step 4: Add responsive and accessibility states**

  At `max-width: 700px` reduce image widths only; preserve 44px primary actions and keyboard focus rings. Replace native checkbox appearance only for the 15 existing checkbox inputs.

- [ ] **Step 5: Run and verify GREEN**

  Run: `node tmp/test-obssidian-gothic-overall-contract.js`

### Task 3: Start screen and three-column game HUD

**Files:**
- Modify: `css/obssidian-gothic-ui.css`
- Create: `tmp/test-obssidian-gothic-hud-browser.js`

**Interfaces:**
- Consumes: shared panel/button/tab/bar rules from Task 2.
- Produces: Gothic start screen, left status/resources/equipment, center arena/log and right nav/quick-action rail.

- [ ] **Step 1: Write the failing browser HUD test**

  Seed in-memory `gameState`, show `#game-main`, run `updateUI()`/`updateEquipmentSlots()`, then assert computed Gothic border-image sources on all three columns, arena, log, nav tab, quick button and four progress bar types. Check desktop/mobile overflow, pointer hit testing, asset HTTP 200 and console/page errors.

- [ ] **Step 2: Run and verify RED**

  Run with bundled Node/Playwright and `NODE_PATH`; expected first missing HUD computed style assertion.

- [ ] **Step 3: Add shell/HUD selectors**

  Style `#start-screen .menu-panel`, `.game-layout > .panel`, `.arena-panel`, `.log-container`, `.realm-sidebar`, `.sidebar-rail`, `.nav-tab`, `#tab-content-panel .quick-btn`, `.bar-bg` and specific player/enemy/AP/EXP bars. Keep VFX layers above arena background and below interactive controls.

- [ ] **Step 4: Add responsive guards**

  Do not change grid templates or fixed widths owned by existing CSS. Ensure the theme contributes no horizontal overflow at 390px and does not hide mobile log/filter behavior.

- [ ] **Step 5: Run and verify GREEN; save screenshots**

  Save `tmp/obssidian-gothic-hud-{desktop,mobile}.png` and `tmp/obssidian-gothic-start-{desktop,mobile}.png`.

### Task 4: All modal and dynamic collection families

**Files:**
- Modify: `css/obssidian-gothic-ui.css`
- Create: `tmp/test-obssidian-gothic-surface-matrix-browser.js`

**Interfaces:**
- Consumes: Tasks 1–3 shared theme.
- Produces: consistent styling and coverage for character/stats, shop, cultivation, card, companion, pet, region, dungeon, zodiac, talents, titles, codex, quests, endless, gambler, salvage, shard and help surfaces.

- [ ] **Step 1: Write the failing surface matrix**

  In isolated Playwright pages, open safe modal fixtures using existing `openXModal`/render functions or explicit `.active` only when a function requires gameplay progress. For each surface assert visible modal stays in viewport, close/primary controls remain clickable, Gothic panel source is computed, document overflow is at most 1px, Gothic assets return HTTP 200 and console/page errors are empty.

- [ ] **Step 2: Run and verify RED**

  Expected: first uncovered functional modal/card family lacks the Gothic panel or row frame.

- [ ] **Step 3: Add semantic modal variants**

  Map shop/gambler/shard to shop panel, quests/daily/talents/titles/codex to quest/list panels, dialogue/help/iteration/offline rewards to dialogue panel, region/dungeon/zodiac/endless to base/map-like panel without changing DOM.

- [ ] **Step 4: Cover dynamic card/list families**

  Apply row/slot framing to existing collection cards and list rows while preserving `--item-color`, rarity classes, scroll owners and inline dynamic dimensions.

- [ ] **Step 5: Run and verify GREEN; save representative screenshots**

  Save desktop/mobile captures for shop, cultivation, collection and challenge surfaces.

### Task 5: Regression, visual review and handoff

**Files:**
- Test: `tmp/test-obssidian-gothic-ui-phase-one.js`
- Test: `tmp/test-obssidian-gothic-ui-browser.js`
- Test: `tmp/test-obssidian-gothic-overall-contract.js`
- Test: `tmp/test-obssidian-gothic-hud-browser.js`
- Test: `tmp/test-obssidian-gothic-surface-matrix-browser.js`

**Interfaces:**
- Consumes: all prior tasks.
- Produces: verified overall integration with explicit residual risks.

- [ ] **Step 1: Run static and existing focused regression tests**

  Include equipment list/slot, shop, cultivation card, region, build UI, offline reward and UI motion tests that do not mutate persistent user data.

- [ ] **Step 2: Run all Gothic browser matrices**

  Require exit code 0, zero console/page errors, all Gothic responses HTTP 200 and no horizontal overflow at both viewports.

- [ ] **Step 3: Fresh visual and code review**

  Review generated screenshots for hierarchy, text contrast, dense mobile layouts, close buttons, repeated ornament fatigue and VFX occlusion. Resolve all blocker/important findings with a new failing test before CSS changes.

- [ ] **Step 4: Read back diff and licensing boundary**

  Confirm no JS, save or LocalStorage contract changed; target asset folder contains only used WebP derivatives plus `NOTICE.md`; report any existing unrelated failing test separately.

- [ ] **Step 5: Final handoff without commit**

  Report exact modified files, commands/results, screenshots, source-path correction and remaining public-static-Web licensing risk.
