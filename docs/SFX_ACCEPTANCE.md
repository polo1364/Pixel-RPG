# ElevenLabs 仙俠音效：製作與接入紀錄

日期：2026-10-02～2026-10-03。範圍僅 Pixel-RPG，未 commit、push 或部署。

## 交付與來源

- 24 種音效、26 個遊戲 MP3；普攻與受擊各兩個不同來源版本。
- `assets/audio/sfx/`：遊戲用 MP3。
- `art-source/audio/sfx/`：26 個官方素材庫 Opus 原檔、完整 WAV 轉檔、提示詞與來源 ID、SHA-256、量測報告。
- `tools/sfx-preview.html`：分組試聽、變化版輪播、音量／停止、MP3 與 WAV 下載；不寫遊戲設定或存檔。
- 本機試聽：<http://127.0.0.1:8322/tools/sfx-preview.html>。

以 ElevenLabs 網站 Sound Effects 生成，每款一次、每次四候選；未再生成。預設取第一候選，普攻／受擊各取兩個不同候選。提示詞採木、金屬、玉石、靈氣與短尾音，排除人聲、背景音樂和環境底音。這些是生成要求，**不是人工聽感驗收結果**。

網站設定為固定時長、非循環、提示詞影響度 30%、不自動加強提示詞、不分享 Explore。UI 三提示的網站最短固定時長為 0.5 秒，遊戲版裁至 0.30／0.35 秒。[官方流程](https://elevenlabs.io/docs/eleven-creative/playground/sound-effects)說明四候選及 WAV／MP3 下載方式。

本次網站 WAV 下載未能在自動化瀏覽器完成，改從官方「儲存至素材庫」的音訊預覽取得 Opus 原檔。WAV 是原檔解碼的完整 48 kHz、32-bit float PCM，**不是 ElevenLabs 原生無損 WAV 下載**。保留 Opus 避免混淆來源；沒有使用合成音冒充 ElevenLabs 成品。

初始畫面 10,000 點，完成後重載顯示 9,048 點，餘額減少 952。各次固定時長的標價加總為 1,032，80 點差額未以帳務明細核對，不推定折抵原因；未購買額度或升級。完整提示詞、生成 ID、實際秒數與挑選來源見 `catalog.json`、`downloads.json`。專案紀錄不保留簽署下載網址。

## 音檔處理

執行 `python tools/prepare-sfx.py` 可由保留原檔重建：

1. 先驗證 24 類型與 take 範圍，拒絕同款重複來源，分別報告已有及完整類型數。
2. 用浮點樣本與一致的 mono 混音方式量測，避免超過 0 dB 的來源在整數分析階段先被削波。暴擊來源曾觸發此問題，已修正。
3. 完整母檔保留來源聲道；遊戲 MP3 為 mono、44.1 kHz、128 kbps，裁除多餘頭尾並保留淡入／淡出。
4. UI 與其他音效使用不同 RMS 目標及峰值上限；編碼後再次解碼驗證，最終峰值高於 −3 dBFS 即失敗。
5. `processing-report.json` 記錄最終長度、峰值、RMS、增益、裁切位置、捨棄尾音能量、hash、缺項及 `listeningVerified: false`。

定版保留規格內的自然尾音，僅確認／返回／NPC 三款裁去少量低能量尾段（捨棄段 RMS 均低於 −49 dBFS）。這些量測不代表主觀上尾音自然或長時間聆聽舒適；完整母檔可供重新剪輯。

## 接入行為

- 保留 `playSound(type)`，載入成功優先樣本、失敗使用原合成聲。舊連擊／護盾相容，反擊仍格擋後接攻擊。
- 最多六個樣本同時播放、原節流、鍵盤／觸控解鎖。背景停止並丟棄過期事件，不因解碼完成或回到分頁而補播。
- 主動技能、絕招、地圖遇敵與首領使用實際動作入口；原 VFX 格擋聲保留，移除重複觸發。
- 寶箱、勝敗結算、主線／支線、工坊／製作、修行／迭代與稱號／圖鑑／自動裝備的同步交易捕捉既有成功聲，保存成功才釋放；回滾丟棄。保存重試成功播一次，讀檔／重畫不重播。
- 一般物品及裝備沿用原有效動作聲，不把任意按鈕 click 當作成功；即時戰鬥聲不等整場結算。
- 共用 `pixel_rpg_settings` 保存總音量／音效音量／開場音量，缺值為 `1 / 0.72 / 0.35`。開場影片保持預設靜音，音量滑桿不自行取消靜音。

## 修改檔案

- 核心／清單：`js/audio-enhance.js`、`js/pixel-audio-manifest.js`。
- 設定／開場：`js/pixel-settings.js`、`js/pixel-opening.js`、`css/pixel-settings.css`。
- 動作／交易：`js/game.js`（兩處技能聲）、`js/pixel-{treasure,battle,iteration,story,sidequests,workshop,crafting,cultivation,life,honors,codex,auto-gear}.js`。
- 載入／說明：`index.html`、`README.md`、本文件。
- 素材／工具：以上音訊目錄、`tools/prepare-sfx.py`、`tools/sfx-preview.html`。
- 測試：`tests/test-pixel-settings.cjs`、`tests/test-pixel-audio-{core,settings,events,assets}.cjs`。

## 驗證邊界

所有瀏覽器測試使用隔離 Playwright context，不使用玩家瀏覽器 profile 或既有存檔。測試分成檔案量測、HTTP／實際瀏覽器音訊節點播放、人工試聽三層。前兩層不能替代第三層，也不能替代實體手機測試。

既有回歸仍有失敗，未修改無關遊戲功能或旧測試以取得綠燈：

| 測試 | 結果／對照 |
|---|---|
| 寶箱核心 | 27,794 checks 通過 |
| 原戰鬥 | 桌機／直向／橫向 36 checks 通過；第一次併跑的遇敵移動失敗未在單跑重現 |
| 寶箱安全 | `test-pixel-treasure-safety.cjs:44`，`walk through chest without automatic opening`；修改前 hook 備份也同錯 |
| 主線安全 | `test-pixel-story-safety.cjs:3`，舊「九職業角色名冊」按鈕逾時；修改前備份也同錯 |
| 修行安全 | `test-pixel-cultivation-safety.cjs:11`，`heart victory original reduction and one-attempt clearance`；修改前備份也同錯 |
| 工坊／製作／迭代安全 | 同舊名冊入口逾時；未另重跑各自 baseline，不宣稱其餘安全分支通過 |

精確命令、錯誤與 baseline 路由方法保存在 `tmp/audio-event-qa/regression-summary.json`。最終本輪音訊專用驗證另記於下方。

## 定版驗證結果

| 層級 | 結果 |
|---|---|
| 原始素材／產物 | 24 類完整、26 Opus、26 WAV、26 MP3，無缺項；普攻／受擊來源 hash 各異 |
| 編碼／量測 | 遊戲 MP3 mono／44.1 kHz／128 kbps，0.154～2.0 秒，峰值 −14.14～−4.81 dBFS，滿刻度樣本 0 |
| 產物大小 | MP3 合計 404,047 bytes；完整 WAV 合計 10,370,392 bytes |
| 語法 | 17 個修改的 JavaScript `node --check` 通過 |
| 核心 | `node tests/test-pixel-audio-core.cjs`：104 checks PASS，含合成備援、節流、六樣本限制、解锁、背景與 receipt |
| 設定回歸 | `node tests/test-pixel-settings.cjs`：354 checks PASS，桌機／手機／窄螢幕／橫向 |
| 音量／開場 | `node tests/test-pixel-audio-settings.cjs`：69 checks PASS，音量保存、靜音、影片音量且保持 muted、播放錯誤處理 |
| 正式事件 | `PIXEL_AUDIO_REQUIRE_SAMPLES=1` 執行 `node tests/test-pixel-audio-events.cjs`：85 checks PASS；兩尺寸共 36 次 sample，合成回退與播放錯誤增量 0 |
| 正式素材／試聽 UI | `node tests/test-pixel-audio-assets.cjs`：350 checks PASS；桌機 1440×900、手機觸控 390×844，各 24 款實按鈕播放，各 52 個 MP3／WAV URL HTTP 200 且 Chromium 解碼成功；無 404／頁面錯誤／殘留節點／存檔變更／水平溢出 |
| 本機可見頁面 | Codex 試聽頁显示 24／24；實際點擊「試聽開箱」，顯示正在試聽；已保留頁面供使用者操作 |
| 人工聽感 | **尚未驗收**。未以解碼成功、播放節點或畫面狀態宣稱人聲排除、音色舒適度與長時間耐聽程度通過 |
| 實體手機／喇叭／耳機 | **尚未驗收**；上述手機為瀏覽器觸控模擬 |

音訊／設定／正式素材五組合計 962 checks PASS。以本輪結果為準，不把歷史安全測試失敗列為通過。

驗證資料：`tmp/audio-qa/final-processing-verification.json`、`tmp/audio-event-qa/results.json`、`tmp/audio-assets-qa/report.json`、`tmp/audio-settings-qa/`。原始瀏覽器生成與額度畫面 `tmp/audio-qa/elevenlabs-generation.jpg`，完成試聽畫面 `tmp/audio-qa/sfx-preview-ready.jpg`，完整桌機／手機截圖 `tmp/audio-assets-qa/desktop-preview.png`、`mobile-preview.png`。

PowerShell 重跑瀏覽器測試前設定：

```powershell
$env:PLAYWRIGHT_MODULE='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
$env:PIXEL_AUDIO_REQUIRE_SAMPLES='1'
```

使用者聽感驗收可先依序試聽開箱、普攻兩變化、技能、受擊兩變化，再播放短 UI 聲；如需調整，從保留母檔重新剪輯／混音，或從原四候選改選，不必先重新花額度生成。

## 2026-10-05 NPC 問候更新

依使用者聽感回饋，正式 NPC 開場已改為古風人物短句與動物／靈獸短叫聲，每位人形角色三句、各生靈兩種，隨機且避免连续重複。新增 45 個問候素材，原 26 SFX 檔案保留；此文件上方的 26 預載、52 下載 URL 與 350 項素材檢查是歷史結果，目前預載 70 個有效 MP3，原音效試聽頁有 56 個 MP3／WAV 下載 URL，素材檢查 366 項通過。最新範圍、額度及所有驗證見 [NPC 問候驗收](NPC_GREETINGS_ACCEPTANCE.md)，另有 [人物與生靈試聽](../tools/npc-voice-preview.html)。
