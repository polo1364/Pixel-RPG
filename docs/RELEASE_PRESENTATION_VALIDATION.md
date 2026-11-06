# 正式介面文案整理

2026-10-01。本輪僅Pixel-RPG；未commit、push或部署。這是遊戲呈現整理，不是商業發行、收費或全部玩法完成認證。

## 修改範圍

- 移除地圖底部常駐操作教學、進場與切圖教學、NPC和故事對話中的鍵盤說明、選單教學前言、卡牌點選教學及世界總覽的試走說明。
- 空白提示區不再顯示空框；附近仍顯示人物、物件或入口名稱，互動按鈕、任務目標、小地圖與觸控方向鍵保留。螢幕閱讀器的操作描述保留。
- 將「沿用原規則」「原系統」「本批」「尚未接入」改為玩家用語；器物收藏不可穿戴、不生效的詞綴與道途效果、幻境僅供預覽等限制仍明示，不包裝成可用功能。
- 保留價格、材料、機率、正負號、道具屬性、不可退還及保存失敗訊息。沒有修改戰鬥、成長、獎勵、存檔格式或任務事件資料；傳送費用及守門人規則保留。
- 修改29個遊戲資源（27個JavaScript、地圖CSS、index），備份與逐檔SHA256在`.project/release-copy/files.json`，局部差異在`changes.diff`。另新增介面測試並同步三個既有測試的顯示文案／當前NPC斷言。

## 本輪證據

| 測試 | 結果 |
|---|---|
| `node tests/test-pixel-release-copy.cjs` | 391 checks PASS；1440×900、390×844、844×390；各39功能頁及展開的規則、世界總覽、NPC互動、實際鍵盤／觸控移動、位置存讀檔；無pageerror |
| 同測試HTTP逐檔讀回 | 29檔HTTP與磁碟bytes／SHA256一致 |
| `node tests/test-pixel-world.js` | 4,695 checks PASS |
| `node tests/test-pixel-story-core.cjs` | 418 checks PASS |
| `node tests/test-pixel-readability.cjs` | 39 checks PASS |
| `node tests/test-pixel-readability-browser.cjs` | 最終2,915 checks PASS，三尺寸，道具完整數值／效果文字及正負號保持；抽測最低對比4.67:1 |
| `node tests/test-pixel-heart.cjs` | 58 checks PASS，另HTTP10，淨心扣料／保存還原／只讀預覽 |
| `node tests/test-pixel-enlightenment.cjs` | 67 checks PASS，另HTTP12，點數／實際加成／不生效限制／保存還原 |
| `node tests/test-pixel-text-entry.cjs` | 61 checks PASS，桌機100%／125%及手機直橫版 |
| `node tests/test-pixel-story.cjs` | 45 checks PASS，另10項HTTP讀回；實際NPC對話、任務選擇、遭遇、保存失敗及結案 |

語法檢查已通過27個變更JavaScript。隔離測試使用臨時角色；39頁檢查以正式介面API開啟，展開details檢視文字，不代表完成各項成長玩法。NPC互動及移動使用正式輸入，保存、重載使用原流程。畫面與結果在`tmp/release-copy-qa/`。

舊text-entry測試原先只接受戶外「禾嫂」姓名，該人物在本輪前已移入屋內；改以當前地圖正式NPC名單比對實際畫在高解析文字層的姓名，仍禁止在低解析地形層畫字。悟道與心境測試的不生效效果／只讀預覽斷言同步新文案，未移除限制驗證。

故事擴充量與每職業168小時驗收沿用原紀錄，本輪未增加或宣稱遊玩時數。

同期index另加入開場演出CSS與兩個script，屬其他作業，本輪僅更新文案資源的快取引用，沒有修改或覆蓋開場資源。`changes.diff`保留本輪文案差異快照；`files.json`的index雜湊已更新為保留同期開場的最終磁碟版本。介面測試經可見「跳過開場」控制進入遊戲，不把開場演出當作本輪驗收。
