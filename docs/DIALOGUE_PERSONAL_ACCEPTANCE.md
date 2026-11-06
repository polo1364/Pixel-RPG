# 對話、隨身功能與室內書案

日期：2026-10-07。僅修改 Pixel-RPG，沒有 commit、push 或部署。

## 實作

- 對話以簡單清楚、減少留白為準：一般人物的姓名標題、文字與選項緊湊排列，取消固定文字高度。桌機選項依內容換行；手機雙欄，按鈕至少 44px。
- `css/pixel-dialogue.css` 在既有樣式之後載入，按服務使用藍、紫、綠與赭紅重點色。沿用 `data-kind`，讓主線、支線、坐騎及續作的敘事、證言、決定與收錄結果共用樣式，不改劇本文字或保存流程。鍵盤焦點可辨識；切換底色／字色不使用會短暫降低對比的漸變。
- `character`、`bag`、`stats` 可在探索中開啟，不需 NPC。恢復地圖背包／人物按鈕、B／C 快捷鍵及行旅選單的隨身整備。商店、工坊與離線領取仍保留原服務距離與會話限制；既有戰鬥和待處理寶箱限制沿用。
- `mapTable` 原先在茶桌素材上以 Canvas 畫出米色矩形和折線，覆蓋茶具。現在直接使用既有卷軸書案（interior frame 8），所有引用一起修正；普通茶桌素材與碰撞資料未改動。

## 驗證

- JavaScript 語法檢查：4 個修改的執行檔通過。
- `node tests/test-pixel-service-access-core.cjs`：28 項，隨身例外與距離／切圖／角色失效、離線交易回復。
- `node tests/test-pixel-service-continuations-core.cjs`：96 項，原挑戰結算函式與服務權限；結算資料是 fixture，未模擬傷害。
- `node tests/test-pixel-village-designs.cjs`：2,678 項，72 間房屋與路徑配置。
- `node tests/test-pixel-service-access-browser.cjs`：42 項，桌機與手機的隨身入口、限定服務、離線滿包／保存失敗／一次領取。
- `node tests/test-pixel-dialogue-presentation.cjs`：427 項，1440×900、390×844、844×390；九類服務對話、主線選擇、支線保存回覆、續作對話、快捷鍵、視窗溢出、44px 按鈕及文字對比至少 4.5:1。逐一用真實繪製器檢查八座聚落所有地圖桌：使用卷軸素材，不繪製米色覆蓋層。
- 證據：`tmp/dialogue-presentation-qa/results.json`、`desktop-after.png`、`mobile-after.png`、`desktop-story.png`、`desktop-scroll-desk.png`；修改前對照保留 `*-before.png`。

瀏覽器使用隔離角色與位置／續作進度 fixture，不讀寫使用者瀏覽器存檔。以上為 Chromium 桌機與行動尺寸模擬，未在實體手機或完整坐騎任務流程逐步遊玩。
