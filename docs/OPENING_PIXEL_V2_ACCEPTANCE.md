# 像素開場重製驗收

日期：2026-10-04。範圍僅 `C:/Users/User/Desktop/Pixel-RPG`。

## 結果與來源

- 保留原 120 秒、13 鏡頭順序、九職業各自獨立的序章路線與所有字幕／講者／時間。
- 重新生成七個場景、十二項透明道具及六位開場 NPC；九職業使用正式像素角色立繪。NPC 以角色立繪的成人比例為基準，保留原服裝、髮型、配色與身分，避免 Q 版 NPC 與成人角色混用。
- 新 NPC 僅供開場使用，正式地圖 NPC 與角色原圖未替換。
- 使用內建 `image_gen.imagegen`，生成提示、參考、工具原圖路徑記錄在 `art-source/opening-pixel-v2/generation/records.json`、`npcs.json`、`tree-reframe.json`；所有採用原圖亦保存於專案 `sources/`。Sharp 做透明圖裁邊與等比例尺寸整理、背景 nearest 統一至960×540，以及總覽合成。
- 素材透明邊緣以 alpha ≥16 測量主體，略過工具產出的近透明雜點；保留原始 alpha 圖，主體不得碰到原圖邊界。古樹重新取景讓整個樹冠與上方天空入鏡。
- `production-plan.json` 與 `manifest.json` 保留 22 處原劇本來源，四個敘事／角色／NPC 來源檔記錄本次 SHA-256。舊開場 manifest 的 NPC 程式雜湊因既有專案演進已過期；先逐條核對劇本文字與 NPC 名稱，再記錄當前檔案，未回復或改寫劇本。

## 動畫與接入

- 固定攝影機、960×540 邏輯畫面、nearest 放大至 1920×1080、30 fps、120 秒；H.264/yuv420p 與 AAC，MP4 faststart。
- 獨立圖層呈現角色靠近、身體呼吸、經頁展開、焦誓箋放置、紙張移至茶碗下、細繩交接、鎖環一次收緊後插楔停止、古樹原有靈光逐漸消失。
- 警鐘僅一次阻尼擺動；斷劍保持已折斷、冷爐不點火、雲羽保持已失光；不演出樹枯死、重新發光、敵人來襲或九人同隊。
- 角色動作採立繪分層變形與位移，屬有限動畫，沒有新增逐幀手繪動作或配音。音訊沿用既有開場的低音量環境音。
- 減少動態版本使用固定角色／道具最終姿態，只保留每鏡頭 0.28 秒淡入淡出。字幕仍由正式播放器依原時間顯示。
- 新正式影片位於 `assets/opening/pixel-v2/{cinematic,reduced}.mp4`；獨立燒錄字幕版為同目錄 `仙途行旅-像素開場.mp4`。
- `assets/opening/timeline.json` 指向新版影片／劇照。`js/pixel-opening.js`、`index.html` 僅更新快取版本；保留暫停、聲音選擇、跳過、重播、可及性、焦點還原、背景暫停、快捷鍵隔離與媒體資源釋放。
- 舊三支影片、舊 manifest、舊劇照保留。修改前備份既有檔；不 commit、push 或部署。

## 本次驗證

### 檔案／靜態與 HTTP

- `node tests/test-pixel-opening-data.cjs`：PASS，13 連續鏡頭、九獨立主角、22 處原劇本文字、所有字幕與講者、120 秒時間、四份來源雜湊。
- `node tools/check-opening-pixel-v2.cjs`：PASS 128 項。驗證 25 新素材與九原角色來源、透明 alpha、舊影片／CSS／敘事來源未變、三支新影片皆為 1080p/30fps/3600 幀/120 秒/H.264/AAC；三支影片與 13 張劇照的 HTTP 內容雜湊等於本機檔案。
- `animation-checks.json`：九職業鏡頭與古樹的不同時間畫面確實改變，取樣關閉整張淡入淡出，排除僅靠轉場冒充動畫；葉片／道路／標題沒有角色動作。
- `node --check js/pixel-opening.js` 與 `node --check art-source/opening-pixel-v2/scene.js`：PASS。

### 真實瀏覽器

- `node tests/test-pixel-opening.cjs`：PASS 84 項，正常速度完整播放 120 秒並觀察 13 鏡頭；每一鏡頭均可跳過並釋放媒體資源；暫停、繼續、手動聲音、重播、重整重播、快捷鍵隔離及焦點還原均通過；模擬 `visibilitychange` 時暫停／恢復通過，未把它當作實際切換分頁測試。
- 實際 Chromium 桌機 1440×900、手機直式 390×844、橫式 844×390、小手機 320×568：79秒取樣時影片、字幕容器與控制按鈕的元素邊界通過；非全部鏡頭的手機文字排版驗收。初次橫式截圖落在79.00–79.15秒的原字幕空檔，另取79.57秒檢查文字確實顯示且可讀，見 `screenshots/landscape-inspected.png`。
- 追加四尺寸非空字幕可見斷言後，`node tests/test-pixel-opening.cjs --controls-only`：PASS 73項。取最後一句開始時間＋0.8秒，等待字幕文字相符，再檢查可見、容器／影片／控制項邊界及截圖；四份新截圖為 `screenshots/{desktop,portrait,landscape,small}-caption-verified.png`。保留前次正常速度完整播放84項證據，這次補查不冒充再次完整播放。
- Tab 留在對話框；減少動態載入 `pixel-v2/reduced.mp4`，媒體失敗仍可跳過。新建測試角色的出生技能保留；有角色存檔時播放與跳過不修改九欄存檔、角色及任務進度，影片結束後可載入角色進入世界地圖；無瀏覽器腳本錯誤。
- 測試只使用獨立 Playwright contexts，不存取使用者現有瀏覽器存檔。

## 證據與重跑

- `art-source/opening-pixel-v2/overview.png`：13 鏡頭總覽。
- `art-source/opening-pixel-v2/stills/*.png`：含原字幕的本次鏡頭圖。
- `art-source/opening-pixel-v2/{normalization,animation-checks,delivery-checks}.json`：素材、動畫取樣與影片／HTTP 驗證。
- `art-source/opening-pixel-v2/browser-checks.json`（84項正常速度完整測試）、`browser-controls-checks.json`（73項補查）與 `screenshots/{real-*,*-caption-verified}.png`：本次兩次成功測試的保存副本；`tmp/opening-qa/` 為最近一次控制測試輸出。
- 依序執行 `tools/prepare-opening-pixel-v2.cjs`、`normalize-opening-pixel-v2.cjs`、`render-opening-pixel-v2.cjs`、`check-opening-pixel-v2.cjs`、`tests/test-pixel-opening-data.cjs`、`tests/test-pixel-opening.cjs`。
- Sharp／Playwright 使用已提供的 Node 套件環境，FFmpeg／FFprobe 使用本機既有工具；伺服器使用專案 `python tools/serve.py` 的 8322 埠。

## 邊界

- 桌機與手機尺寸用 Chromium 實際播放驗證；實體手機／Safari／其他硬體解碼器未測。
- 雖輸出 1080p，仍為 960×540 邏輯像素畫面；角色沿用既有像素立繪解析度，不宣稱原生 1080p 逐幀人物繪製。
- 未更動任務、成長、戰鬥與存檔程式；未啟停或修改 Idle-RPG。
