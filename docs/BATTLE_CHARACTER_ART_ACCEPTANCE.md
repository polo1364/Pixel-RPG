# 戰鬥角色斜向站姿與清晰度 — 2026-10-05

九職業戰鬥角色改用獨立的右上斜背面站姿，玩家腳底仍在舞台寬度 23%、高度 88% 處；怪物仍在右上。新素材依現有九張行走圖的職業外觀生成，保留主要髮型、服裝配色與武器特色。這是新繪製的靜態站姿，沒有新增走路、呼吸或出招動作。

## 修改與素材

- 新增 `js/pixel-battle-character-art.js`：戰鬥專用九職業素材表、圖片快取與等比例繪製；不旋轉或傾斜原本的正面／背面圖來代替斜向姿勢。
- 新增 `assets/battles/characters/*-northeast.png`，共九張透明 PNG。原圖尺寸為 1230×1278（八張）及 1192×1320（雲霄），可見角色輪廓高 786–1067 像素。正式遊戲繪製時只讀輪廓範圍，素材本身保留生成的原始位元組。
- 素材使用內建 `image_gen` 生成。完整提示詞、各職業參考、輸出與來源保存在 `art-source/battle-characters/prompts.json`；透明度、alpha ≥128 輪廓、腳底錨點與 SHA-256 在同目錄 `measurements.json`。低透明度匯出雜點不參與輪廓及身高計算。
- `js/pixel-battle-vfx.js` 僅修改三行：預載新站姿、使用新繪製器、畫布沿用 `PixelSettings.renderRatio` 並限制最高 3 倍。節能 1 倍、標準 2 倍、清晰 3 倍（目前 battle scale=1），保持設定與 CSS 尺寸一致。角色採近鄰取樣，技能特效原本的柔光取樣保留。
- 新圖片載入期間不閃出舊背面站姿；載入失敗才使用既有朝右站姿備援。載入期間角色可能暫時未顯示，戰鬥流程繼續運行。
- `index.html` 加入新模組並更新特效模組載入版本；重新整理可載入本批修改。
- 新增 `tests/test-pixel-battle-character-art.cjs` 及本文件。沒有修改地圖／行走／創角素材、技能規則、傷害、冷卻、存檔或獎勵結算。

## 本次驗證

| 檢查 | 結果 |
| --- | --- |
| 新角色素材及瀏覽器測試 | 206 項通過；正常載入無 JS 錯誤或 HTTP 失敗 |
| 特效核心及全部 1109 個效果對應 | 1124 項通過 |
| 特效時機與修改前被動資料比較 | 404 項通過 |
| 原瀏覽器特效接入與結算清理 | 47 項通過 |
| 新模組、特效模組、測試語法 | 通過 `node --check` |

新測試以隔離的 Chromium context 建立角色，實際步行觸發正常野外遭遇，確認初始無誤播特效。九職業素材呈現則在該正式舞台以指定職業的準備資料逐一繪製，不等同九職業各自完成一場自然戰鬥。

尺寸涵蓋桌機 1440×900／DPR 1、同尺寸 DPR 2、手機直向 390×844／DPR 3、橫向 844×390／DPR 2。每種尺寸驗證九職業新圖、腳底位置、畫質設定、畫布實際解析度、視窗邊界與 44px 操作按鈕。另以刻意延遲／阻擋角色新素材的請求驗證等待與備援；這兩個案例不算正常素材 HTTP 失敗。

執行指令（Playwright、Sharp 使用現有 Node 依賴）：

```powershell
node tests/test-pixel-battle-character-art.cjs
node tests/test-pixel-battle-vfx-core.cjs
$env:VFX_TIMING_BASELINE='tmp/vfx-timing-fix-20261005/baseline.json'
node tests/test-pixel-battle-vfx-timing.cjs
node tests/test-pixel-battle-vfx-browser.cjs
```

時機測試不提供原始 baseline 時仍能獨立執行，但不包含額外 25 項修改前比較。本批新素材測試不依賴備份檔；提供 `BATTLE_POSE_BASELINE` 路徑時會額外拍攝修改前的正式舞台畫面。

## 證據與邊界

- `tmp/battle-pose-qa/results.json`：206 項結果；`desktop-combat-before.png`、四尺寸 `*-combat-after.png`：實際舞台畫面；`nine-poses-before-after.png`：相同 98px 可見高度的九職業站姿比較（上排原背面，下排新斜背面）。均已人工檢視。
- 既有程式備份時間為 `20261005-201924-335`；與備份比較，原特效模組只差上述三行，HTML 只差模組引入與載入版本。
- 服務使用 8322，身分端點確認為本 Pixel-RPG 專案。沒有使用玩家現有存檔，也沒有修改 Idle-RPG、commit、push 或部署。
- 手機證據為瀏覽器尺寸與觸控模擬，未測實體手機。新 PNG 的更細節畫風及斜向角度已人工檢查，最終外觀偏好仍可由使用者在遊戲中確認。
