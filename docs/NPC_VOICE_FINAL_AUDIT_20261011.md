# NPC 語音最終檢查（2026-10-11）

## 結果與範圍

這次檢查涵蓋已接入的 72 位服務 NPC、216 句設計語音，以及共用音效、動物叫聲、奇物商人、待製作人物的相容行為。來源、預覽、母帶與正式檔全部通過雜湊驗證；216 個正式檔解碼後的 PCM 內容也各不相同。

發現並修正 **1 個人物資料缺陷、2 支歷史測試的過時假設**。本次未重新生成或修改任何音檔，未使用供應商額度，未修改玩家存檔、Idle-RPG、戰鬥或音訊引擎。

本批仍只完成 72 位服務 NPC。全遊戲 1,386 位正式人類 NPC 中，另外 1,314 位的專屬語音尚缺；其中奇物商人另有既有三句錄音，執行時保留使用。不得把本次結果解讀為全遊戲語音製作完成，也不代表全玩法／九職業年度模擬重新驗收。

## 修正內容

1. **包路人物資料**：`false-guide` 正式劇情多次使用「他」，但名冊記為 `unspecified`／`neutral`。在原始 NPC 設定加入明確性別與台詞依據，同步 `people.json`、瀏覽器名冊及快取版號。只改 `person-hnzlt9` 的性別與依據欄位；姓名、ID、台詞、圖像及語音路徑均保留。重建測試驗證原始設定能繼續產生正確資料，且瀏覽器名冊與來源完整一致。
2. **問候語測試**：移除固定 70 個預載音檔及舊共用人聲預覽版面的假設，改驗證當前場景、正式人物身分、已接入／待製作狀態、所有動物種類與巡迴商人。保留舊 45 個素材與 26 個原始 SFX 的雜湊、來源及解碼檢查；不再從共用引路人圖片推定顧慢的性別。阿星與村莊女孩的明確女性資料仍有回歸保護。
3. **交易音效嚴格測試**：改驗證固定音效與目前場景的預載集合、160 個快取上限。對每次合成提示音記錄人物與播放前可用來源數，只允許沒有可用錄音的 NPC 使用提示音；其他事件仍必須播放正式音檔，錯誤數必須為零。測試中的即時換場景並交談可能早於解碼完成，不把這種既有提示音行為誤報成音檔故障。
4. 將完整 72 位桌機／手機對話檢查放入正式 `tests/test-pixel-designed-voices.cjs`；直接遍歷全部服務 NPC，不以註冊名單篩選而漏掉人物。

## 本次驗證

| 指令 | 結果 |
|---|---|
| `node tools/check-npc-voice-design.cjs` | PASS；72 人、216 句、72 聲線 ID；216 份歷史錄音未變 |
| `python -X utf8 tmp/check-final-npc-audio.py` | PASS；216 組來源／預覽／母帶／正式檔雜湊，216 個不重複且非靜音的 PCM |
| `node tests/test-pixel-npc-roster-greetings.cjs` | 18 項 PASS；重建輸出只攔截在記憶體中 |
| `node tests/test-pixel-npc-identities.cjs` | 24,862 項 PASS；1,386 人、3,168 張地圖、6,565 次放置 |
| `node tests/test-pixel-audio-core.cjs` | 1,035 項 PASS；靜音、背景、關閉、快取、網路／解碼失敗與交易收據 |
| `node tests/test-pixel-audio-assets.cjs` | 366 項 PASS；桌機／手機、24 音效種類／56 個檔案解碼 |
| `node tests/test-pixel-audio-settings.cjs` | 69 項 PASS；1440、390、320 像素寬度、音量、重載與保存失敗 |
| `PIXEL_AUDIO_REQUIRE_SAMPLES=1` 後執行 `node tests/test-pixel-audio-events.cjs` | 85 項 PASS；桌機／手機，保存失敗靜音、重試只播一次、零播放錯誤 |
| `node tests/test-pixel-npc-greetings.cjs` | 1,667 項 PASS；每種畫面盤點 897 個 NPC 條目並抽取各身分類別互動，不代表逐一操作 897 位 |
| `node tests/test-pixel-npc-voice-preview.cjs` | 312 項 PASS；全 72 位清單、搜尋、播放／停止與存檔不變 |
| `node tests/test-pixel-full-npc-audio-simulation.cjs` | 12,792 項檢查通過；289 個現有引用音訊 HTTP／解碼成功；1,314 人缺專屬語音，結果為 `verified-with-content-gaps` |
| `node tests/test-pixel-designed-voices.cjs` | 桌機／手機各 72 位，全 144 組都播過各自三句，無相鄰重複、解碼失敗或腳本錯誤，關閉對話停止播放 |

PowerShell 執行瀏覽器測試時使用 `PLAYWRIGHT_MODULE` 指向已安裝的 Playwright。嚴格音效模式使用 `$env:PIXEL_AUDIO_REQUIRE_SAMPLES='1'`。

正式錄音時長為 **2.351–4.911 秒**，峰值為 **-12.106 至 -8.278 dBFS**，RMS 為 **-27.596 至 -24.441 dBFS**。這些數值確認可解碼、非靜音且未達削波門檻，不驗證台詞發音或聲線是否足夠不同。

## 修改檔案

- `js/pixel-npc-data.js`、`art-source/npc-overhaul/people.json`、`js/pixel-npc-roster.js`：包路人物資料。
- `index.html`、`tools/npc-voice-preview.html`：相關快取版號 `20261011-voice-final-check`。
- `tests/test-pixel-npc-roster-greetings.cjs`：人物資料重建與名冊一致性回歸。
- `tests/test-pixel-npc-greetings.cjs`、`tests/test-pixel-audio-events.cjs`、`tests/pixel-audio-test-helpers.cjs`：目前語音模型的測試相容性。
- `tests/test-pixel-designed-voices.cjs`：完整服務 NPC 對話測試入口。
- 本文件，以及忽略目錄 `tmp/` 內的量測腳本和測試證據。

既有檔案修改前均留下同目錄 `.bak.<timestamp>` 備份；備份受 `.gitignore` 排除。未 commit、push 或部署。

## 證據與限制

- `tmp/npc-final-waveform-check.json`：216 句逐檔實測與雜湊。
- `tmp/npc-designed-voices-final-check/results.json`：最新完整服務 NPC 對話結果；同目錄含桌機／手機截圖。隨機選句導致各次互動次數不同。
- `tmp/npc-greetings-qa/report.json`、`tmp/audio-event-qa/results.json`：修正後的歷史問候與嚴格交易音效結果。
- `tmp/full-simulation/npc-audio/results.json`：全引用素材與缺漏名冊；對缺少的 3,942 個專屬音檔確認 HTTP 404，這些是已知內容缺口，不計成現有音檔解碼失敗。
- 使用隔離 Chromium 與手機尺寸／觸控模擬。人耳發音、口音、聲線差異、真實喇叭與實體手機尚未驗收。
- 既有完成文件是當時批次交付紀錄；本文件及上述最終檢查輸出為本輪依據。
