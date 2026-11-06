# 72 位服務 NPC 免訓練語音接入

## 結果與範圍

本次從 57 位續作，補齊最後 **15 位／45 句**。這批 **72 位服務 NPC、216 句問候**已全部生成並接入，72 個聲線 ID 與 216 句創作台詞各自不重複，沒有角色繼續使用本批舊版錄音。每人有獨立設計提示、聲線 ID 與三句台詞；共用網站顯示的 Eleven v4 引擎，不進行客製訓練。

本批不是全遊戲人類 NPC 全量完成。1,386 位正式人類 NPC 中，另外 1,314 位仍在本批之外。聲線 ID 不代表獨立訓練權重，也不能代替人耳對聲線差異、口音與發音的驗收。

最後 15 位：衡定、沈記、許藏星、夜棲、星卷、津舟、寧岸、陸汐、潮錘、霍定、岸記、陸藏潮、潮棲、潮卷、寧舟。

## 網站恢復與名額回收

先前後端連線錯誤已在本次重新載入後恢復；衡定沿用已保存的 `370UNziXtuesb5WrQ0CL`，沒有重新設計。

按照使用者先前選擇及「不夠用一樣照上面方法」，本次回收 14 個已完成角色的線上聲線：桑芷、楓錘、葉定、秋記、桑藏、林棲、楓卷、林途、白蘅、渡錘、燈定、柳記、渡藏、岸棲。刪除前已驗證 42 句來源／預覽／母帶雜湊及正式檔一致性，刪除後逐一核對清單已無該聲線、個人「我的聲音」仍在。追溯紀錄：`art-source/audio/npc-voice-design-20261009/voice-slot-recycling-20261011.json`，`deletedCount: 14`、`status: complete`。

全部本機音檔、母帶與來源資料保留。線上聲線權重沒有匯出，已刪除聲線不保證能以相同 ID 重錄。沒有升級或付款；最後個人檔案正常點數餘額為 120,816，另有 v4 促銷顯示約 23.8 萬，兩者不混算。

陸藏潮儲存時網站回覆聲線 `CCWu5FsQSHZerTnzsdwb` 已建立；改從清單選取既有聲線，再用「複製聲音 ID」核對一致，未重建。潮錘第二句、陸藏潮第一句因下載入口異常，從核對過人物與台詞的歷史紀錄取得，沒有重新生成該句。網站一次提供兩個候選，通常取播放器生成 1；沒有聲稱人耳挑選候選。

## 修改內容

- `assets/audio/npc/individual/*-design1-*.mp3`：本次新增 45 句正式播放檔。
- `art-source/audio/npc/individual/*-design1-*-master.wav`：對應母帶。
- `art-source/audio/npc-voice-design-20261009/`：來源 MP3、預覽、逐句下載收據、生成日誌、處理／接入報告、逐人設計與名額回收紀錄。
- `art-source/npc-overhaul/people.json`、`village-voice-queue.json`、`js/pixel-npc-roster.js`：角色、台詞與音檔對應。
- `index.html`、`tools/npc-voice-preview.html`：NPC 資料快取版號更新至 `20261011-voicedesign72`。

既有檔案修改前備份在 `.project/backups/npc-no-training-20261011/`。沒有修改玩家存檔、Idle-RPG 或核心戰鬥；未 commit、push、部署。

## 驗證

- `node tools/check-npc-voice-design.cjs`：PASS，72 人、216 句、72 個聲線 ID、216 份來源／正式音檔與 72 組完整三句；216 份歷史錄音雜湊未變。
- `python -X utf8 tmp/finalize-npc-voices-20261011.py`：216 組來源／預覽／母帶／正式音檔雜湊 PASS，`legacyCharacters: 0`，本批無待替換角色。
- `node tests/test-pixel-npc-roster-greetings.cjs`：13 項 PASS。
- `node tests/test-pixel-npc-identities.cjs`：24,862 項 PASS。
- `node tests/test-pixel-npc-voice-preview.cjs`：312 項 PASS，桌機／手機尺寸，零瀏覽器錯誤。
- 全批遊戲內播放：2,511 項 PASS；桌機 72 位／284 次、手機 72 位／287 次，共 571 次對話。144 個角色與畫面模式組合都播過三句；無相鄰重複、解碼失敗或頁面腳本錯誤，關閉對話會停止播放。

完整瀏覽器測試入口為 `tmp/test-designed-voices-complete-20261011.cjs`，輸出於 `tmp/npc-designed-voices-complete-20261011/`。舊的 57 位階段測試保留在 `tmp/npc-designed-voices-20261011/`。測試使用隔離 Chromium 與手機尺寸／觸控模擬，不等同實體手機、實體喇叭或人耳發音驗收。

## 畫面證據

- 名額回收後：`tmp/npc-voice-recycled14-20261011.png`。
- 最後角色寧舟錄音完成：`tmp/npc-voice-last-complete-20261011.png`。
- 各角色桌機／手機對話截圖：最終瀏覽器報告同目錄。
