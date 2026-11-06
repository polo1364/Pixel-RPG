# 開場角色高解析重製驗收

日期：2026-10-04。範圍僅 `C:/Users/User/Desktop/Pixel-RPG`。

## 問題與變更

- 舊版開場使用 160×192 角色立繪，在 960×540 畫布繪製後放大成 1080p；原始人物細節與低解析畫布共同限制清晰度。
- 透過內建 `image_gen.imagegen` 逐位重新生成九職業的高解析像素人物，依正式像素立繪、正式職業美術與開場 NPC 參考保留性別、髮型、配色、服裝和武器。採完整身形、透明背景與成人比例。
- 新素材僅用於開場；遊戲地圖 48px 人物繪製、原角色／NPC 圖與戰鬥素材保持原樣。九職業各自的序章、原 120 秒／13 鏡頭／22 處劇本來源及字幕時序保留。
- 六位開場 NPC、七個場景與十二項道具沿用 v2 工具原圖，以較高尺寸重新整理；本次共 34 個圖層，其中九個角色為新生成素材。
- 人物工具原圖至少 1024px 寬，主要身形高度超過 360px。裁邊時以 alpha ≥16 測量主體，略過近透明雜點，保留原始 alpha。每位人物主體完整、不得碰到原圖邊界。人物縮至 360px 高並加透明留白，NPC 縮至 348px；不放大舊角色圖。
- 畫布原生 1920×1080；960×540 僅為既有構圖的座標單位，透過畫布 transform 對應實體像素。角色素材直接繪至高解析畫布，取消最終幀的兩倍放大。背景原圖仍由 1672×941 整理至 1920×1080，並非所有背景都具有原生 1080p 細節。
- 影片採 H.264/yuv420p、30fps、120 秒、3600 幀、CRF14、AAC 與 faststart，降低細線壓縮損失。有限分層動畫與既有環境音沿用，不新增逐幀動作或配音。
- 部分人物圖在合成時水平鏡像，使主角面向左側 NPC。原裝備種類保留。

## 產物與接入

- `art-source/opening-pixel-v3-hd/generation/heroes-hd.json`：九位人物的提示、參考、工具原圖路徑與專案副本位置；工具原圖保留。
- `art-source/opening-pixel-v3-hd/sources/`：九個新人物與從 v2 保存的其他工具原圖。`normalized/`：實際合成輸入。
- `heroes-overview.png`：九職業附名稱總覽。`overview.png`：13 鏡頭總覽。
- `clarity-comparison.png`：護法同尺寸截圖，左為 v2、右為新版預覽。`encoded-clarity-comparison.png`：兩支實際編碼影片 21 秒的同尺寸人物比較；`screenshots/export-guardian.png`：新版實際影片的完整畫面。人工檢視人物臉部、盾牌紋樣與衣服邊線，確認高解析細節在編碼後仍保留。
- `assets/opening/pixel-v3-hd/{cinematic,reduced}.mp4`：正式與減少動態版本。同目錄 `仙途行旅-像素開場.mp4` 為燒錄字幕版。
- `assets/opening/timeline.json` 改指新版影片及劇照，`index.html` 與 `js/pixel-opening.js` 更新快取版本。保留既有播放控制、焦點／快捷鍵處理與存檔隔離。
- 原三支開場影片及 v2 三支影片保留；原人物圖、NPC 地圖圖、CSS、四份敘事／角色資料在 `baseline.json` 記錄雜湊並核對未變。修改既有程式與文件前均備份。不 commit、push 或部署。

## 驗證

- `node tests/test-pixel-opening-data.cjs`：PASS，13 連續鏡頭、九獨立主角、九個高解析人物圖層、1920×1080 畫布、22 處來源、原字幕／講者／120 秒與四份來源雜湊。
- `node --check`：合成場景、整理／輸出／交付檢查工具及瀏覽器測試語法通過。
- `animation-checks.json`：原生 1920×1080 畫布；九職業與古樹在不同時間畫面改變，取樣關閉整張轉場，避免僅將淡入淡出當作動畫。
- `node tools/check-opening-hd.cjs`：PASS 201 項。34 素材來源／整理輸入雜湊、透明 alpha、九人物來源身形高度不小於360px、九個整理圖的368px高度、原生1080p畫布、35份保留原檔雜湊、原字幕時間均通過。三支影片皆為1080p/30fps/120秒/3600幀/H.264/yuv420p/AAC；三支影片與13張劇照的HTTP內容雜湊等於本機檔案。
- `node tests/test-pixel-opening.cjs`：PASS 90 項。正常速度完整播放120秒、13鏡頭逐一觀察；正式入口確實選擇`pixel-v3-hd`影片，實際解碼回報1920×1080。逐鏡頭跳過／媒體釋放、暫停／繼續、手動聲音、重播／重整、焦點還原、Tab限制與A/S/E快捷鍵隔離通過。以模擬`document.hidden`與`visibilitychange`驗證暫停／恢復，不宣稱實際切換分頁驗收。
- Chromium桌機1440×900、手機直式390×844、橫式844×390、小手機320×568：實際播放至靈智鏡頭最後一句開始＋0.8秒，等待字幕文字相符，檢查非空字幕可見及影片／字幕容器／控制項邊界；不是全部鏡頭的手機文字排版驗收。
- 減少動態選片、媒體失敗仍可跳過、新建角色出生技能、有角色時九欄存檔與任務／角色進度保留、跳過影片後載入角色進入世界地圖均通過；已監聽的正常播放與四尺寸測試沒有瀏覽器腳本錯誤。
- 證據保存於`art-source/opening-pixel-v3-hd/{normalization,animation-checks,delivery-checks,browser-checks}.json`與`screenshots/{real-*,desktop,portrait,landscape,small}.png`。四尺寸截圖是本次新版影片的實際播放畫面。

## 重跑

使用專案 8322 服務及既有 Sharp／Playwright／FFmpeg／FFprobe，依序執行 `tools/normalize-opening-hd.cjs`、`tools/render-opening-hd.cjs`、`tools/check-opening-hd.cjs`、`tests/test-pixel-opening-data.cjs`、`tests/test-pixel-opening.cjs`。製作計畫與來源已保存，不需重新生成圖片才能重跑輸出。

## 邊界

- 桌機與手機尺寸使用獨立 Playwright contexts 驗證；不讀寫使用者現有瀏覽器存檔。
- 實體手機、Safari 與其他硬體解碼器未測；不將檔案／HTTP 檢查等同實際瀏覽器播放。
- 不修改任務、成長、戰鬥與存檔程式；未修改、啟停或寫入 Idle-RPG。
