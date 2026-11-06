# Obssidian Gothic UI Phase One Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use executing-plans to implement this plan task-by-task.

**Goal:** 將已購買的 Obssidian Gothic Core 與 Inventory Expansion 小範圍整合到現有背包、裝備欄與裝備比較介面，同時保留既有行為、存檔與響應式版面。

**Architecture:** 保留現有 HTML 與 JavaScript，新增一個最後載入、只針對背包與裝備選擇器生效的主題 CSS。從購買包只匯入五個必要 PNG，轉為 WebP 後使用九宮格 border-image 疊加，不公開 SVG、Godot 範例或完整素材庫。

**Tech Stack:** 靜態 HTML、CSS、JavaScript、Node.js 契約測試、FFmpeg WebP 轉檔、瀏覽器桌機／手機實機檢查。

---

### Task 1: 建立整合契約

**Files:**
- Create: `tmp/test-obssidian-gothic-ui-phase-one.js`

1. 驗證新樣式表在既有主題之後載入。
2. 驗證 Core 與 Expansion 的五個 WebP 衍生素材存在且格式正確。
3. 驗證 CSS 只以現有背包／裝備選擇器掛載九宮格框線，並含手機規則與 reduced-motion 規則。
4. 先執行測試並確認因尚未實作而失敗。

### Task 2: 匯入最小素材集

**Files:**
- Create: `assets/ui/obssidian-gothic/panel-base-minimal.webp`
- Create: `assets/ui/obssidian-gothic/panel-tooltip-gold-amethyst.webp`
- Create: `assets/ui/obssidian-gothic/row-frame-ruby.webp`
- Create: `assets/ui/obssidian-gothic/slot-empty.webp`
- Create: `assets/ui/obssidian-gothic/slot-hover.webp`
- Create: `assets/ui/obssidian-gothic/NOTICE.md`

1. 從已驗證的 Core v3.0.1 與 Inventory Expansion v1.1.5 路徑轉製五個 PNG 為 lossless WebP。
2. 記錄素材來源、版本與禁止把原始素材包公開散布的維護注意事項。
3. 不複製 SVG、Godot 專案、預覽圖或其他未使用素材。

### Task 3: 新增可回復的 UI 主題層

**Files:**
- Create: `css/obssidian-gothic-ui.css`
- Modify: `index.html`

1. 對背包 modal、裝備詳情卡、比較卡與 tooltip 疊加 Core 面板框。
2. 對背包物品圖框與裝備格疊加 Expansion slot frame，hover/focus 切換對應狀態。
3. 保留原本 padding、尺寸、顏色稀有度與點擊區域；裝飾 pseudo-element 全部 `pointer-events: none`。
4. 在 700px 以下縮小裝飾框寬度，並尊重 reduced-motion。
5. 只在 `index.html` 增加最後載入的新樣式表，不改任何 JavaScript。

### Task 4: 驗證

**Files:**
- Test: `tmp/test-obssidian-gothic-ui-phase-one.js`
- Test: `tmp/test-equipment-list-layout.js`
- Test: `tmp/test-equipment-detail-card-b-css.js`
- Test: `tmp/test-equipment-slot-integration.js`

1. 執行新契約測試與既有裝備／背包回歸測試。
2. 以 HTTP 伺服器確認五個素材與 CSS 均回傳成功。
3. 在桌機與手機 viewport 實際開啟遊戲、背包與裝備詳情，檢查可讀性、點擊與 overflow。
4. 檢查瀏覽器錯誤訊息與 git diff；不建立 commit。
