# 全技能特效接入原生戰鬥

2026-10-03，依使用者確認的逐招特效接入 Pixel-RPG 原生自動戰鬥。原創角、技能管理、成長、傷害、冷卻與勝敗結算流程沿用。

## 範圍與畫面

- 沿用預覽中已確認的 1,109 款圖集：473 筆技能、252 筆普攻，以及共用技能的九職業版本；本批沒有重新生成或改動素材。
- 戰場玩家在左下、怪物在右上。玩家共用 `PixelCharacterArt.draw` 的 48 像素身高基準，再按戰場尺寸等比例放大；地圖人物尺寸不變。
- 攻擊、治療／護盾依技能錨點顯示，靈智絕招的傷害分支覆寫為敵人錨點。一般副本、時辰與五行秘境保留原怪物圖集裁切，裁切容器維持正方形。
- 普攻、共用主動技能、職業機制與絕招沿用既有出招事件。2026-10-05 已修正共用被動、職業機制與旅伴能力的開場亂播，改由真實觸發／狀態顯示；保留雲霄實際開戰護盾與先發制人初始行動條。靈獸仍在實際施放／普攻分支呈現。詳見 `docs/SKILL_VFX_TIMING_ACCEPTANCE.md`。
- 怪物技能依技能 ID 對應；普攻依怪物定義對應。缺少舊特效區域欄位的副本／舊怪物也可走新版對應，不改舊技能選擇與結果。
- 一至三隻敵人的繪製與目標索引已驗證，但正式戰鬥引擎目前仍為單敵人。三站位截圖是隔離測試資料，不代表新增複數敵人的戰鬥玩法。

## 生命週期與限制

獨立 `PixelBattleVfx` 只讀角色／敵人資料，按需載入透明圖集；不寫入存檔、不計算傷害，不推進回合或發放獎勵。每次戰鬥開始／結束清理畫布及佇列，版本編號阻止舊載入回呼進入新戰鬥。狀態離場事件也會取消尚未完成的同鍵載入。2026-10-05 起，同鍵持續狀態更新不重播或重複疊加，持續至真正退出；一次觸發動畫不再受 1.5 秒狀態節流影響。

快取上限 8 張圖集、最多 6 招同時顯示、等待載入上限 12 招。一次動畫一般依原時長結束；同鍵再次觸發會重啟，達顯示上限時非持續動畫可能提前被替換。護盾、蓄力、減益等實際持續狀態循環至退出，沒有真實狀態就不播放。減少動態偏好使用代表畫格，不播放快速連續畫格。載入失敗只停止該特效，戰鬥與結算仍可繼續。

## 2026-10-03 接入驗證（歷史）

| 檢查 | 結果 | 證據 |
|---|---|---|
| 全量 ID、職業版本、站位、離場／舊載入取消、載入失敗 | 1,124 項通過；涵蓋 1,109 款 ID | `tests/test-pixel-battle-vfx-core.cjs`；`tmp/skill-vfx-integration-qa/core.json` |
| 桌機 1440×900、手機直式 390×844、橫式 844×390 | 47 項通過；無 runtime error／素材 HTTP 失敗 | `tests/test-pixel-battle-vfx-browser.cjs`；`tmp/skill-vfx-integration-qa/browser.json` |
| 九職業共用主動技能結果／冷卻與修改前比對 | 911 項通過 | `node tests/test-pixel-skill-cleanup.cjs <修改前 game.js 備份>` |
| 野外戰鬥、勝敗、刷新恢復、保存失敗、禁止重複獎勵 | 36 項通過 | `tests/test-pixel-battle.cjs`；`tmp/battle-qa/results.json` |
| 九職業原戰鬥 runtime、勝敗及返回；滿包／保存重試 | 31 項通過 | `tests/test-pixel-battle-compatibility.cjs`；`tmp/battle-qa/compatibility.json` |
| 遊戲邏輯來源比對 | 排除新增的 7 處視覺觀察呼叫後，整份 `game.js` 與修改前完全一致 | `tmp/skill-vfx-integration-qa/mechanics-unchanged.json`；兩個 SHA-256 相同 |

瀏覽器檢查包含真實 ATB 普攻事件、九職業普攻／絕招事件、怪物與旅伴／靈獸對應、治療錨點、靈智傷害分支、舊副本普攻、第三敵人目標索引、快取限制、故意中止素材載入及結算清理。手機為瀏覽器模擬，實體手機與長時間記憶體使用未驗證。對應全量 ID 通過不等於每招已在正式戰鬥逐一施放；本批不宣稱平衡或使用者全部真實存檔驗收。

截圖：`tmp/skill-vfx-integration-qa/desktop-combat.png`、`mobile-combat.png`、`landscape-combat.png`；三站位測試為 `desktop-three-position-fixture.png`。測試使用獨立瀏覽器 context，沒有改動使用者瀏覽器的角色／存檔。

## 修改與復原

- 新增：`js/pixel-battle-vfx.js`、`css/pixel-battle-vfx.css`、`tests/test-pixel-battle-vfx-core.cjs`、`tests/test-pixel-battle-vfx-browser.cjs`、本文件。
- 局部修改：`js/game.js` 的視覺觀察呼叫、`js/ui-enhance.js` 的原生戰鬥特效分流、`js/pixel-battle.js` 的啟停／旅伴紀錄、`index.html` 的載入及快取版本、`README.md` 的接入狀態。
- 修改前備份：`.project/backups/skill-vfx-integration-20261003-225628-297/`，路徑紀錄在 `tmp/skill-vfx-qa/integration-backup.txt`。
- 開啟 `http://127.0.0.1:8322/`，載入自己的角色並進行原生野外／挑戰戰鬥即可使用。預覽與四招比較頁繼續保留。
- 未修改 Idle-RPG，未 commit、push 或部署。
