# 場景背景音樂驗收

日期：2026-10-29；開場配樂修正：2026-10-30（Asia/Taipei）

## 實作結果

- 直接使用 music/ 的 35 首原始 MP3；未轉碼、剪輯或修改音檔。
- js/pixel-music.js 使用單一 HTMLAudioElement 串流當前曲，loop=true；不一次下載／解碼全部音樂。
- 開場動畫、主選單、創角、出生技能選擇使用開場曲。各村鎮、十區與副本依下表映射。
- 屋舍和續作調查房間依正式 catalog 的 parentId 承接音樂；一般副本各難度、五行各樓層、塔各樓層使用對應副本曲。
- 副本戰鬥依 pixelBattle.challenge 優先選曲，涵蓋由村莊服務直接開始挑戰；結果畫面沿用戰鬥曲，返回後恢復地圖曲。無專曲的其他修行試煉沿用原場景音樂。
- 同曲 refresh 不重設 src/currentTime；切曲先暫停，非同步舊播放請求不能回寫新曲狀態。
- 首次可信點擊／觸控或按鍵後啟動；瀏覽器拒絕播放可由下次手勢重試。靜音、失焦、隱藏及 pagehide 時暫停；符合條件後續播。開場動畫另跟隨影片暫停、緩衝和聲音開關。
- 音樂預設 40%，受總音量及獨立 musicVolume 控制，與 SFX、開場影片音量分開。舊版 version:1 設定缺欄位時補預設，不修改角色存檔格式。
- 桌面靜態服務與 Windows 打包清單已包含 music/。本次未重建既有 Windows 成品，也未 commit、push 或部署。

## 2026-10-29 場景接入驗證

| 層級 | 指令／證據 | 結果 |
|---|---|---|
| 模擬核心 | node tests/test-pixel-music-core.cjs | 3513 項通過；35 檔、全 catalog、75 層五行、25 副本難度、2961 調查房間與播放生命週期 |
| 音效回歸 | node tests/test-pixel-audio-core.cjs | 1035 項通過 |
| 桌面 HTTP | node --test tests/test-desktop-server.cjs | 通過；中文 MP3 URL、Range、HEAD、安全路徑／副檔名限制 |
| 真實瀏覽器媒體 | node tests/test-pixel-music-browser.cjs | 147 項通過，37 次 MP3 播放／曲尾循環觀察（全部 35 首，另含手機直／橫向村莊曲） |
| 音量控制 | tmp/music-settings-targeted-qa/report.json | 30 項通過，桌機與手機直／橫向、4 滑桿、真鍵盤／點擊／觸控、保存／重載 |
| 靜態 | node --check 修改的 JS/CJS | 通過 |
| 完整設定頁舊測試 | node tests/test-pixel-settings.cjs | 既有失敗：桌機前後頁按鈕高度 40px，測試要求 44px；route 替換回修改前備份也重現 |

瀏覽器報告與截圖：tmp/music-qa/report.json、desktop-music-settings.png、portrait-music-settings.png、landscape-music-settings.png、portrait-world.png、landscape-world.png。

35 首矩陣使用隔離瀏覽器角色，預備高等級與時辰以覆蓋尚未自然開放的場景。另實際操作創角、走門進屋、由村莊直接開始修煉之地、認輸結算、返回與回主選單；不把矩陣當成全遊戲進度實玩。音樂請求無 HTTP 錯誤，無頁面 JS 錯誤。

## 2026-10-30 開場配樂修正

原影片與減少動畫版均有 120 秒 AAC 音軌，但 ffmpeg 全片量測平均 -54.7 dB、峰值 -39.9 dB；提供的開場 MP3 平均 -18.8 dB、峰值 -3.8 dB。瀏覽器修正前證據（tmp/opening-music-qa/baseline.json）顯示影片預設 muted=true，按「開啟聲音」也只開啟舊微弱音軌，PixelMusic 仍 paused=true。

修正使動畫使用開場 MP3，原影片音軌保持靜音；首次可信互動啟用配樂，手動關聲後其他互動不會重開。暫停／緩衝影片時暫停配樂；播放與恢復時續播。動畫用開場音量，主選單用背景音樂音量。未修改任何影片或 MP3。

本輪驗證：

- `node tests/test-pixel-music-core.cjs`：3518 項通過。
- `node tests/test-pixel-audio-core.cjs`：1035 項通過。
- `node tests/test-opening-music.cjs`：84 項通過；桌機、手機直向／橫向、減少動畫版，實際 MP3 播放位置推進、首次畫面點擊／聲音按鈕／一般鍵盤開聲、暫停／靜音／重播／跳過與音量分離。報告在 `tmp/opening-music-qa/report.json`。
- `node tests/test-pixel-music-browser.cjs --flow-only`：45 項通過、3 次實際循環；本輪未重跑全部 35 首矩陣。最新流程報告在 `tmp/music-qa/report.json`，首次 35 首媒體循環證據保留於 `tmp/music-qa/first-all-tracks.json`。
- `node tests/test-opening-wan-browser.cjs --controls-only`：90 項通過。
- `node tests/test-pixel-opening.cjs --controls-only`：91 項通過。首次與另一套並行執行時在 320×568 小畫面等待開場逾時；單獨重跑通過，未調低斷言，載入時序偶發原因尚未確定。
- Tab 從最後一個按鈕移至瀏覽器介面會使頁面失焦，音樂按規則暫停；點回影片會恢復。診斷證據在 `tmp/opening-music-qa/keyboard-diagnostic.json`，一般 a 鍵開聲另通過。

## 限制

- 未以喇叭／耳機人工聽感驗收，也未在實體手機測試。
- 原 MP3 自帶前奏、尾音或靜音會原樣循環；本次驗證自動重播，未保證接點無縫。
- 既有設定頁 40px 分頁按鈕未在本次調整；修改前重現證據見 tmp/music-settings-targeted-qa/report.json。
- 原影片檔未變；播放時保持 video.muted，改由單一音樂播放器播放《仙途初啟》，避免舊微弱音軌重疊。動畫期間採 masterVolume × openingVolume，結束／跳過後續播並恢復 masterVolume × musicVolume。首次點一下畫面或按「開啟聲音」即可開始；已手動關聲時其他互動不會擅自重開。

## 變更檔案

- js/pixel-music.js：曲目對應與播放器。
- index.html：載入播放器。
- js/pixel-world-view.js、js/pixel-battle.js、js/pixel-opening.js：場景／交戰／影片生命週期接點。
- js/pixel-settings.js：背景音樂音量、靜音與偏好保存。
- desktop/server.cjs、tools/build-windows.cjs：music 靜態檔與打包範圍。
- tests/test-pixel-music-core.cjs、tests/test-pixel-music-browser.cjs：新增驗證。
- tests/test-pixel-settings.cjs、tests/test-desktop-server.cjs：相關回歸更新。
- tests/test-opening-music.cjs：開場 MP3 配樂專項；tests/test-opening-wan-browser.cjs、tests/test-pixel-opening.cjs：既有影片回歸改驗證單一音樂播放器，保留字幕／畫面檢查。
- README.md、docs/BGM_ACCEPTANCE.md：使用方式與本次證據。

## 曲目映射

| 場景 ID／曲目群組 | music/ 音檔 |
|---|---|
| opening | 開場曲《仙途初啟》.mp3 |
| village | 青禾村｜《禾風初行》.mp3 |
| town | 青雲城｜《青雲市聲》.mp3 |
| village/ore_stream | 礦溪村｜《石火溪聲》.mp3 |
| village/red_maple | 赤楓村｜《楓影藥香》.mp3 |
| village/lantern_ferry | 渡燈村｜《岸燈未眠》.mp3 |
| village/listening_cloud | 聽雲村｜《茶煙聽雲》.mp3 |
| village/star_ford | 星津村｜《星盤長夜》.mp3 |
| village/returning_tide | 歸潮村｜《潮盡歸燈》.mp3 |
| azure_foothills | 青雲山麓｜《踏雲入山》.mp3 |
| blackstone_cavern | 玄石洞窟｜《玄石回音》.mp3 |
| scarlet_forest | 赤霞古林｜《赤影藤火》.mp3 |
| nether_abyss | 幽冥深淵｜《冥河無聲》.mp3 |
| celestial_expanse | 蒼穹天域｜《風行天際》.mp3 |
| tribulation_ruins | 萬劫仙墟｜《劫後殘碑》.mp3 |
| stellar_road | 星河古道｜《星渡千程》.mp3 |
| grand_void_court | 太虛仙庭｜《玉階空庭》.mp3 |
| nine_heavens_domain | 九霄神域｜《九霄法輪》.mp3 |
| chaos_sea | 混沌界海｜《界海無岸》.mp3 |
| dungeon/exp | 修煉之地｜《凝息問道》.mp3 |
| dungeon/gold | 靈石洞府｜《靈礦藏光》.mp3 |
| dungeon/equipment | 古仙遺跡｜《古陣甦醒》.mp3 |
| dungeon/material | 靈材秘境｜《百靈流轉》.mp3 |
| dungeon/boss | 魔尊仙府｜《魔府禁門》.mp3 |
| time/甲子 | 初始秘境（甲子）｜《一炁初生》.mp3 |
| time/戊辰 | 修煉洞府（戊辰）｜《厚土守心》.mp3 |
| time/庚申 | 劍塚秘境（庚申）｜《萬劍藏鋒》.mp3 |
| time/壬子 | 靈泉秘境（壬子）｜《泉心映月》.mp3 |
| time/丙午 | 火域試煉（丙午）｜《烈焰試心》.mp3 |
| element/metal | 金行秘境｜《金罡列陣》.mp3 |
| element/wood | 木行秘境｜《青藤生陣》.mp3 |
| element/water | 水行秘境｜《玄潮暗流》.mp3 |
| element/fire | 火行秘境｜《赤爐不息》.mp3 |
| element/earth | 土行秘境｜《山鎮八荒》.mp3 |
| endless | 無盡塔｜《一階又一階》.mp3 |

