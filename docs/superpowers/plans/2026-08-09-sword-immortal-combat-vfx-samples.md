# 劍仙真君戰鬥特效樣稿執行計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 使用 Adobe MCP 生成、檢查並交付三張劍仙真君 16:9 商用品質戰鬥特效樣稿。

**Architecture:** 三張圖以同一角色描述、鏡頭高度、深色戰場與材質詞彙為共用基底，各自增加普攻、爆發或持續增益的動作描述。每張生成後獨立預覽與驗收；只重試不合格的單張，最後下載到新的樣稿目錄，不修改遊戲素材。

**Tech Stack:** Adobe MCP `image_generate`、Adobe MCP `asset_inline_preview`、PowerShell `curl.exe`、Git。

## Global Constraints

- 畫幅固定為 16:9 橫向實戰情境概念圖。
- 三張必須維持同一劍仙角色造型、服裝材質、戰場色調與鏡頭高度。
- 共同材質為古典水墨、青銅、青玉與精緻體積靈光。
- 不得包含文字、技能名稱、按鈕、傷害數字、商標或浮水印。
- 避免簡易光圈、廉價粒子、卡通描邊、現代霓虹、科幻 HUD、塑膠材質、純白過曝、混亂構圖、模糊肢體、多餘手指及無方向性的煙霧。
- 不修改遊戲程式、戰鬥數值或既有遊戲素材。

---

### Task 1: 生成並驗收「青冥劍式」

**Files:**
- Create: `artifacts/combat-vfx-samples/sword-immortal-normal-attack.png`

**Interfaces:**
- Consumes: `docs/superpowers/specs/2026-08-09-sword-immortal-combat-vfx-samples-design.md`
- Produces: 第一張合格的 16:9 Adobe 影像 URL 與本機 PNG。

- [ ] **Step 1: 使用 Adobe `image_generate` 生成普攻樣稿**

  提示詞固定描述同一位成年男性劍仙真君：深青與象牙白古典長袍、青銅肩甲與腰飾、青玉劍、束起長黑髮；角色在左側三分之一，右側為敵人。描寫單一青白月牙劍弧、青玉弧心、青銅篆紋碎光、飛白水墨尾跡與精準命中玉屑。要求角色、攻擊方向與命中點清晰，不加入大型劍陣或全畫面爆炸。使用 `aspectRatio: "16:9"` 並套用 Global Constraints 的負面提示。

- [ ] **Step 2: 使用 Adobe `asset_inline_preview` 驗收**

  必須同時通過：角色在左、敵人在右；只有一條主要攻擊弧；角色臉部、武器與身形清楚；青玉、青銅與水墨材質可辨識；無文字、浮水印、肢體錯誤、科幻 HUD 或簡易光圈。若失敗，只調整本張提示詞並最多重試五次。

- [ ] **Step 3: 下載合格原圖到獨立目錄**

  建立 `artifacts/combat-vfx-samples/`，將 Adobe 回應中依文件優先序選出的第一個完整尺寸 HTTPS URL 交給 `curl.exe -L`，輸出為 `artifacts/combat-vfx-samples/sword-immortal-normal-attack.png`；不得覆寫其他檔案。

### Task 2: 生成並驗收「萬劍歸宗」

**Files:**
- Create: `artifacts/combat-vfx-samples/sword-immortal-active-burst.png`

**Interfaces:**
- Consumes: Task 1 的角色外觀文字與鏡頭規格。
- Produces: 第二張合格的 16:9 Adobe 影像 URL 與本機 PNG。

- [ ] **Step 1: 使用 Adobe `image_generate` 生成爆發樣稿**

  完整重複 Task 1 的角色外觀、左右站位、鏡頭高度與戰場色調。將技能改為背後展開大型青銅古劍輪，數十柄半透明青玉飛劍從墨雲中顯形，由外向中央收束並以強烈透視貫穿敵人；加入空間裂紋、青玉碎屑、少量暖金靈脈及分層衝擊環。使用 `aspectRatio: "16:9"` 並套用 Global Constraints 的負面提示。

- [ ] **Step 2: 使用 Adobe `asset_inline_preview` 驗收**

  必須同時通過：與第一張為同一角色與世界觀；飛劍具有外聚內收的清晰方向；爆發層級明顯高於普攻；角色與敵人剪影仍可辨識；青銅和青玉未被純白過曝取代；無文字、浮水印、肢體錯誤或科幻元素。若失敗，只重試本張，最多五次。

- [ ] **Step 3: 下載合格原圖**

  將 Adobe 回應中依文件優先序選出的第一個完整尺寸 HTTPS URL 交給 `curl.exe -L`，輸出為 `artifacts/combat-vfx-samples/sword-immortal-active-burst.png`，並確認不覆寫 Task 1 成品。

### Task 3: 生成並驗收「劍心通明」

**Files:**
- Create: `artifacts/combat-vfx-samples/sword-immortal-passive-buff.png`

**Interfaces:**
- Consumes: Task 1 的角色外觀文字與鏡頭規格。
- Produces: 第三張合格的 16:9 Adobe 影像 URL 與本機 PNG。

- [ ] **Step 1: 使用 Adobe `image_generate` 生成持續增益樣稿**

  完整重複 Task 1 的角色外觀、左右站位、鏡頭高度與戰場色調。角色改為安定備戰姿態，腳下是小範圍緩慢旋轉的青玉蓮形劍陣，背後有三枚小型青銅劍印；青白靈光沿周身經脈循環，搭配低密度墨粒、玉塵與柔和呼吸光。降低敵人與背景對比，避免瞬間施放、衝擊波或爆炸語意。使用 `aspectRatio: "16:9"` 並套用 Global Constraints 的負面提示。

- [ ] **Step 2: 使用 Adobe `asset_inline_preview` 驗收**

  必須同時通過：與前兩張為同一角色；不依賴文字即可理解為長駐增益；效果範圍貼近角色且不遮蔽臉部、武器與身形；不存在攻擊命中點或爆炸中心；青玉劍陣、青銅劍印、經脈靈光與水墨粒子都可辨識。若失敗，只重試本張，最多五次。

- [ ] **Step 3: 下載合格原圖**

  將 Adobe 回應中依文件優先序選出的第一個完整尺寸 HTTPS URL 交給 `curl.exe -L`，輸出為 `artifacts/combat-vfx-samples/sword-immortal-passive-buff.png`，並確認不覆寫前兩張。

### Task 4: 三圖一致性與交付驗證

**Files:**
- Verify: `artifacts/combat-vfx-samples/sword-immortal-normal-attack.png`
- Verify: `artifacts/combat-vfx-samples/sword-immortal-active-burst.png`
- Verify: `artifacts/combat-vfx-samples/sword-immortal-passive-buff.png`

**Interfaces:**
- Consumes: Tasks 1-3 的三張合格 PNG。
- Produces: 可供使用者評審的三張本機成品與驗證摘要。

- [ ] **Step 1: 檢查三個檔案均存在且非空**

  執行 `Get-Item artifacts/combat-vfx-samples/*.png | Select-Object Name,Length`。預期正好列出三張描述性檔名，且每張 `Length` 大於 0。

- [ ] **Step 2: 做最後並排語意檢查**

  確認角色造型、服裝、青玉劍、戰場色調和鏡頭一致；普攻只有單一命中線、主動技能為全場中央奇觀、被動增益為貼身循環效果。任一張破壞一致性時只回到對應 Task 重生，不重做已合格圖片。

- [ ] **Step 3: 回報交付**

  在最終回覆中嵌入三張本機圖片，逐張標註技能名稱，列出生成工具、驗收結果及剩餘風險；不得宣稱這些概念圖已是透明序列幀或已完成遊戲實裝。
