# 靈獸驗收

日期：2026-09-28。本批為收藏與養成第三批，完成靈獸操作整合，不代表階段 6 全部完成。

## 成果與操作

入口：行旅選單 → 收藏與養成 → 靈獸。

- 靈獸苑：持有靈獸選取列、專屬形態圖、出戰／休息、攻防氣血、等級經驗、技能、進化／覺醒條件及分解。
- 孵化巢：三族獨立蛋巢、持有數與孵化確認；每次只使用選定的一枚蛋，不額外花費材料。完成顯示孵化結果與圖片，再回到獸苑選擇出戰。
- 蛻變圖譜：龍族、機械族、虛空族，各四個形態；顯示原條件、材料持有量與形態收錄狀態。這是查閱頁，不是原圖鑑獎勵入口。
- 沿用十二張原靈獸圖片，翡翠／紙本配色；獸苑、蛋巢、蛻變路線採各自布局，不載入或搬入舊靈獸視窗。
- 方向鍵與 Enter 可操作分頁、靈獸選取、族別及確認；手機支援垂直捲動與持有靈獸橫向選取列。

## 保留原規則

- 經驗由原交戰行動與離線收益取得，沿用 100 級上限、經驗需求及攻擊成長倍率。未新增手動餵食；原程式沒有獨立餵食指令，原 `feed_pet` 任務計數由 `addPetExp` 推進。
- 三族原路線：30 級進化需 50 進化石＋20 該族碎片；60 級進化需 200 進化石＋100 碎片；90 級覺醒需 1 永恆之源＋500 碎片。實際 UI 從原形態資料讀取，不另存價格表。
- 進化／覺醒保留 instanceId、等級、經驗及出戰選擇，由原函式更新屬性、技能與圖鑑收錄。
- 分解產量沿用 `10 + floor((level - 1) × 2)` 該族碎片。原規則允許分解出戰或最後一隻靈獸；新介面明示出戰靈獸會自動卸下，不額外增加限制。
- 蛋與靈獸存於 pets，不占裝備背包容量。戰鬥／結算中阻止開啟及變更。
- 孵化、進化、覺醒、分解前可取消；完成收據停用舊操作按鈕。確認時再次驗證當前資料；失效的蛋參考不會誤用移位後的另一枚蛋。
- 新介面呼叫原同步指令期間暫緩其內部 saveGame，最後保存一次。失敗還原完整角色快照，包含 pets、materials、codex 及相關進度；不另算一份獎勵。

## 修復與修改檔案

原 `evolvePet`／`awakenPet` 在下一形態不存在時，先扣材料才返回失敗。本批先用測試重現，再將目標形態檢查移到扣除之前；正常材料、費用及成長計算未變。

- 新增 `js/pixel-pets.js`、`css/pixel-pets.css`：獸苑、孵化及圖譜專用介面。
- `js/game.js`：僅調整上述兩個形態驗證的先後順序。
- `js/pixel-journey.js`、`js/pixel-world-view.js`：新頁面、按鍵與選單入口。
- `index.html`：載入新模組及樣式，Pixel JS／CSS 與 game.js 統一版本 `pets-20260928a`。
- 新增 `tests/test-pixel-pet-core.cjs`、`tests/test-pixel-pets.cjs`、`tests/test-pixel-pets-safety.cjs`。
- `README.md`、`docs/PHASE1_FEATURE_MATRIX.md`：更新本批範圍與待辦。

## 本輪瀏覽器驗證

使用 Playwright Chromium 的隔離 context，不讀寫正式玩家的瀏覽器存檔。

| 檢查 | 通過 | 結果檔 |
|---|---:|---|
| 靈獸操作及桌機／手機版面 | 112 | tmp/pets-qa/results.json |
| 九職業、匯入匯出、交戰與離線安全 | 30 | tmp/pets-qa/safety-results.json |
| 旅伴回歸 | 100 | tmp/companions-qa/results.json |
| 生活及離線安全回歸 | 28 | tmp/native-journey-qa/safety-results.json |
| 翡翠介面回歸 | 82 | tmp/jade-ui-qa/results.json |
| 地圖載入及快取回歸 | 19 | tmp/map-load-qa/results.json |

靈獸瀏覽器檢查 **142 項**，含本輪相關回歸共 **371 項**，錯誤清單皆空。

涵蓋空持有、三族孵化、重複族別蛋只消耗一枚、出戰／休息、低等級及材料不足、兩次進化、覺醒、最終形態、取消、連點、孵化／進化／分解保存失敗、主動分解出戰靈獸、完整十二形態圖片、鍵盤導覽與重載。

隔離九欄備份經原匯入介面載入，逐一切換九職業，在獸苑出戰並保存；驗證各欄靈獸、蛋、碎片、進化石獨立，匯出再匯入仍保留。交戰測試使用隔離高氣血角色，實際走路遇敵，原靈獸行動取得經驗並升級；戰後重載不重發。原待領離線收益發放 17 點靈獸經驗，重載不能再領。

另驗證填滿實際容量的背包仍可孵化、確認期間蛋清單改變不誤耗另一枚蛋、未知族別蛋保留並顯示提醒。

執行指令（先啟動本專案 8322，Playwright 可用 PLAYWRIGHT_MODULE 指向既有安裝）：

```powershell
node tests/test-pixel-pets.cjs
node tests/test-pixel-pets-safety.cjs
node tests/test-pixel-companions.cjs
node tests/test-pixel-journey-safety.cjs
node tests/test-pixel-jade-ui.cjs
node tests/test-pixel-map-cache.cjs
```

初版測試兩處假設經定位後修正：原載入流程會補上 pets.owned 空陣列，重載比較納入此既有正規化；背包容量原程式至少 50 格，滿包測試改為填滿實際容量而非縮小容量。初版 failure JSON 保留供追溯，最終結果以上表為準。

## 資料／靜態與 HTTP 證據

- `node tests/test-pixel-pet-core.cjs`：**58 項通過**。含缺失形態不扣費、三族完整進化／覺醒、原費用、身份及經驗保留、圖鑑收錄、成長倍率、出戰分解。
- `node tests/test-pixel-save-slots.cjs`：**38 項通過**。
- 原資料回歸：`tmp/test-companion-pet-card-rarity.js`、`tmp/test-companion-pet-drop-flow.js` 通過。
- 既有四項回歸：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 通過。
- `node --check` 通過：game、pixel-pets、pixel-journey、pixel-world-view 四份變更 JS。
- 8322 HTTP：入口、26 份 Pixel JS／CSS、game.js、12 張靈獸圖片，共 **40 個資源**皆 200 且與磁碟位元組相同。證據：`tmp/pets-qa/http-results.json`。
- 原檔差異以 `.bak.20260928-210353-747` 為本批基準；未以舊驗收文件當作本輪結果。

## 畫面、限制與下一批

- 桌機 1440×900、手機直向 390×844、手機橫向 844×390；檢查面板範圍及內容無意外橫向溢位。手機族別篩選用觸控 tap，其餘使用瀏覽器點擊／鍵盤；未驗證實體手機。
- 畫面：`tmp/pets-qa/desktop-sanctuary.png`、`portrait-sanctuary.png`、`landscape-nests.png`；同目錄另有三版獸苑、蛋巢及圖譜共九張截圖。
- 高階測試透過隔離資料設定等級與材料，不是自然遊玩養成。存檔失敗為寫入前拋例外，不代表涵蓋所有儲存損壞情境。
- 沿用 `pixel_rpg_game_save` 九欄容器與原 pets 資料域，沒有新增共享靈獸庫或修改正式玩家存檔。沒有修改 Idle-RPG，未 commit、push 或部署。
- 本批圖譜沒有圖鑑領獎。隨從靈石招募原價格缺失、圖鑑／每日／成就／稱號、其他成長、劇情及副本仍待後續。
- 本批等待使用者驗收；下一批為圖鑑與收集獎勵。
