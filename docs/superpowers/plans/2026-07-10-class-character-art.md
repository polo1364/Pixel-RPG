# 九職業角色立繪 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 依核准的美術規格生成九張可供職業選擇與戰鬥畫面使用的獨立角色立繪。

**Architecture:** 每個職業使用同一份構圖、光向與畫風骨架，再加入職業專屬造型。內建圖片生成先輸出純色鍵背景來源圖，之後逐張移除背景並驗證透明邊緣與角色覆蓋率；本階段不修改遊戲程式。

**Tech Stack:** 內建圖片生成工具、Python Pillow、imagegen `remove_chroma_key.py`

## Global Constraints

- 每個職業一張 2:3 直式全身立繪，三分之二側身朝右。
- 寫實東方仙俠遊戲風格，九張維持一致鏡頭距離、頭身比、光向與精緻度。
- 最終輸出為透明背景 WebP，沒有文字、浮水印、邊框、場景或額外人物。
- 武器、法術效果與肢體完整留在畫布內。
- 素材只新增至 `assets/classes/`，不修改職業數值、戰鬥邏輯或 UI。

---

### Task 1: 建立九張職業來源圖

**Files:**
- Create: `tmp/imagegen/classes/guardian-true-lord-source.png`
- Create: `tmp/imagegen/classes/berserker-true-lord-source.png`
- Create: `tmp/imagegen/classes/shadow-assassin-true-lord-source.png`
- Create: `tmp/imagegen/classes/dao-true-lord-source.png`
- Create: `tmp/imagegen/classes/iron-wall-true-lord-source.png`
- Create: `tmp/imagegen/classes/sword-immortal-true-lord-source.png`
- Create: `tmp/imagegen/classes/chain-armor-true-lord-source.png`
- Create: `tmp/imagegen/classes/spirit-wisdom-true-lord-source.png`
- Create: `tmp/imagegen/classes/cloud-sky-true-lord-source.png`

**Interfaces:**
- Consumes: `docs/superpowers/specs/2026-07-10-class-character-art-design.md`
- Produces: 九張使用純 `#00ff00` 或不與角色衝突之鍵色背景的來源 PNG。

- [ ] **Step 1: 生成前三張防禦與爆發職業**

使用核准的共通規格，分別生成護法真君、狂戰真君、影殺真君；每張提示詞明列性別、服裝、主色、武器、備戰姿勢與禁止項目。

- [ ] **Step 2: 檢查前三張構圖**

逐張確認單人、全身、朝右、武器完整、純色背景及沒有文字；不合格者只重做該張。

- [ ] **Step 3: 生成中間三張道法與劍系職業**

分別生成道法真君、鐵壁真君、劍仙真君，維持與前三張相同鏡頭、光向及人物比例。

- [ ] **Step 4: 檢查中間三張構圖**

逐張確認職業剪影可辨識，法術效果不接觸鍵色邊界，武器沒有裁切。

- [ ] **Step 5: 生成最後三張防禦與術法職業**

分別生成鏈甲真君、靈智真君、雲霄真君，維持同一美術品質與安全留白。

- [ ] **Step 6: 檢查最後三張構圖**

逐張確認沒有額外人物、錯誤肢體、文字或場景背景。

### Task 2: 去背並輸出正式 WebP

**Files:**
- Create: `assets/classes/guardian-true-lord.webp`
- Create: `assets/classes/berserker-true-lord.webp`
- Create: `assets/classes/shadow-assassin-true-lord.webp`
- Create: `assets/classes/dao-true-lord.webp`
- Create: `assets/classes/iron-wall-true-lord.webp`
- Create: `assets/classes/sword-immortal-true-lord.webp`
- Create: `assets/classes/chain-armor-true-lord.webp`
- Create: `assets/classes/spirit-wisdom-true-lord.webp`
- Create: `assets/classes/cloud-sky-true-lord.webp`

**Interfaces:**
- Consumes: Task 1 的九張鍵色來源 PNG。
- Produces: 九張含 alpha channel 的正式 WebP。

- [ ] **Step 1: 執行背景移除**

對九張來源圖執行：

```powershell
$names = @('guardian-true-lord','berserker-true-lord','shadow-assassin-true-lord','dao-true-lord','iron-wall-true-lord','sword-immortal-true-lord','chain-armor-true-lord','spirit-wisdom-true-lord','cloud-sky-true-lord')
foreach ($name in $names) {
    python "$env:USERPROFILE\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py" --input "tmp/imagegen/classes/$name-source.png" --out "assets/classes/$name.webp" --auto-key border --soft-matte --transparent-threshold 12 --opaque-threshold 220 --despill
}
```

- [ ] **Step 2: 驗證透明資料**

以 Pillow 確認每張輸出模式含 alpha、四角 alpha 為 0、非透明角色覆蓋率介於畫布的 20% 至 80%。

- [ ] **Step 3: 修正鍵色邊緣**

若角色輪廓仍有綠邊，只對該張重新執行並加入 `--edge-contract 1`；不得以裁切方式移除武器或法術效果。

### Task 3: 九張素材整體視覺驗收

**Files:**
- Verify: `assets/classes/*.webp`

**Interfaces:**
- Consumes: Task 2 的九張正式 WebP。
- Produces: 可交付的九職業素材集合與驗收紀錄。

- [ ] **Step 1: 產生九宮格檢視圖**

使用中性深色底將九張 WebP 等比例縮放至相同角色高度並排列，檢查畫風、鏡頭、比例與光向是否一致。

- [ ] **Step 2: 檢查職業辨識度**

確認每個職業只看主色、武器和剪影即可與另外八個職業區分。

- [ ] **Step 3: 檢查縮圖可讀性**

將每張縮至戰鬥介面預計顯示尺寸，確認臉部、武器和職業主特徵仍清楚，且沒有透明邊緣雜色。

- [ ] **Step 4: 保存驗收結果**

保留九張正式素材與九宮格預覽；來源 PNG 僅作為本次生成中間檔，不由遊戲引用。
