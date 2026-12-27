# 素材來源盤點

日期：2026-11-01。依專案內的生成紀錄與授權檔整理，只說明「紀錄寫了什麼」，不是法律意見。對外發佈前，請對照各服務當時的方案條款。

| 素材 | 位置 | 專案內的紀錄 | 發佈前要確認 |
|---|---|---|---|
| 介面框體與按鈕 | `assets/ui/ink-jade/` | 由 `tools/build_ink_jade_ui.py` 繪製，不讀取外部圖檔 | 無 |
| 怪物、人物、NPC、坐騎、道具、技能、戰鬥背景、選單圖示等 | `art-source/` 各子資料夾，部分在 `assets/pixel-characters`、`assets/pixel-world`、`assets/ui-previews` | 內建 `image_gen`／`imagegen` 生成紀錄 | 生成服務當時的輸出使用條款 |
| 語音、音效 | `assets/audio/`，來源在 `art-source/audio/` | ElevenLabs（Eleven v4、Sound Effects） | 產生時的方案是否允許商用 |
| 開場影片 | 前一版（成片已於 2026-12-17 刪除），來源在 `art-source/opening-wan-story/` | Wan 3.0（阿里雲） | 服務條款 |
| 四款寶箱 | `art-source/treasure-chests-20261227/` | Codex CLI 內建 `image_gen` | 以專案既有素材為畫風參考 |
| 各地傳送陣（18 座） | `art-source/portal-arrays-20261227/` | Codex CLI 內建 `image_gen` | 以專案既有素材為畫風參考 |
| 各地專屬景物（36 種） | `art-source/map-features-20261227/` | Codex CLI 內建 `image_gen` | 以專案既有素材為畫風參考 |
| 天氣見聞任務物件（12 種） | `art-source/weather-errands-20261227/` | Codex CLI 內建 `image_gen` | 以專案既有素材為畫風參考 |
| 九種特殊天氣環境音 | `art-source/audio/weather-v3/`（snow、blizzard、fog、gale、embers、meteors、petals、ghostfire、aurora） | ElevenLabs Sound Effects v3 | 各取第 1 版，濃霧取第 4 版；處理方式見同資料夾 `process.py` |
| 舊版開場圖 | `art-source/opening-film/` | 內建 `image_gen`；OpenArt 為規劃項目，紀錄顯示送出 0 個工作 | 無 OpenArt 素材需確認 |
| 背景音樂 35 首 | `music/` | **沒有來源或生成紀錄** | 需要你提供來源 |
| 字型、Tailwind | `desktop/vendor/` | 開放授權，附授權檔 | 隨附授權檔即可 |

## 尚未逐檔對應

`assets/` 其餘資料夾（例如 `cards`、`equipment`、`events`、`companions`、`pets`、`scenes`）沒有在資料夾內找到生成紀錄。其中有些是從 `Idle-RPG` 複製過來的（見 `.project/origin-manifest.json`，該清單只記錄複製來源，不記錄原始作者或授權）。這些檔案的來源目前無法確認。

## 已移除

Obssidian Gothic 介面素材（來自 obssidian-art.itch.io）已從執行中的遊戲移除，改用上方的自繪版本。`docs/` 內仍有當時的研究與計畫文件提到這個名稱，僅為歷史紀錄。
