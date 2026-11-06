# 旅伴驗收

日期：2026-09-28。本批為收藏與養成第二批，僅接入隨從／旅伴；不是階段 6 全部完成。

## 操作成果

入口：行旅選單 → 收藏與養成 → 旅伴。

- 同行整備：旅伴大圖、等級與經驗、三部位行裝、原三件套效果、休息及更換旅伴。
- 旅伴名冊：已結契／十二生肖篩選、專屬圖片、技能與成長、邀請同行、解除靈契；方向鍵選取、Enter 操作。
- 行裝庫：按生肖篩選，裝卸、查看效果、升級與分解，沿用 12 張隨從及 36 張行裝素材。
- 介面沿用翡翠／紙本配色，分別採同行整備、肖像名冊、器物清單與詳情，不載入舊隨從視窗。
- 成長只沿用原戰鬥及離線經驗流程，沒有新增手動餵養或付費升級隨從。
- 原行裝上限 10 級，升級花費目前等級 × 10 + 20 隨從碎片；三件套沿用原函式。解除靈契取得 50 碎片，同行中或最後一位不可分解；隨從持有行裝保留。
- 行裝分解沿用原品階與等級產量；任何旅伴已裝配的行裝，包括休息中的旅伴，均須先卸下。消耗前可取消，成功後顯示收據並停用舊操作按鈕。
- 新介面同步呼叫原指令期間暫緩內部 saveGame，最後保存一次；寫入失敗還原角色快照並重算效果。戰鬥／結算期間禁止變更。

## 既有缺陷與本批處理

1. `unequipCompanion` 原先清空所有隨從裝備；改為只解除同行狀態，保留各旅伴的行裝配置。
2. 槽位表只有舊 `goat_*` ID，實際裝備是 `sheep_*`；補上羊的武器、護甲、飾品對應，保留舊 ID。舊存檔錯位行裝可先卸下，再裝入正確部位，不自動搬動存檔內容。
3. 原 `equipCompanion` 缺少持有判斷；新增目錄及持有驗證。
4. 分解函式增加可選的原生確認參數；舊呼叫仍使用原確認，新介面只確認一次。
5. 十二生肖原資料皆沒有 `price`，舊 `buyCompanion` 可能以 undefined 扣款。新介面不使用此路徑、不新增價格；靈石招募仍待定價及修復，出生禮包與野外取得途徑保留。

## 修改檔案

- 新增 `js/pixel-companions.js`、`css/pixel-companions.css`：旅伴專用操作與版面。
- `js/game.js`：上述局部缺陷修復及確認相容參數，不重寫戰鬥／成長系統。
- `js/pixel-journey.js`、`js/pixel-world-view.js`：頁面、方向鍵與行旅選單入口。
- `index.html`：載入模組及樣式，Pixel 資源與 game.js 使用 `companions-20260928f` 版本。
- 新增三個 `tests/test-pixel-companion*.cjs` 測試；`README.md`、`docs/PHASE1_FEATURE_MATRIX.md` 同步完成與待辦範圍。

## 本輪瀏覽器證據

全部使用 Playwright Chromium 的隔離 context，未讀寫實際玩家存檔。

| 檢查 | 通過 | 結果檔 |
|---|---:|---|
| 旅伴操作、桌機、手機直／橫向 | 100 | tmp/companions-qa/results.json |
| 九職業、匯入匯出、戰鬥與離線經驗 | 29 | tmp/companions-qa/safety-results.json |
| 卡牌操作回歸 | 103 | tmp/cards-qa/results.json |
| 生活及離線安全回歸 | 28 | tmp/native-journey-qa/safety-results.json |
| 翡翠介面回歸 | 82 | tmp/jade-ui-qa/results.json |
| 地圖載入與快取回歸 | 19 | tmp/map-load-qa/results.json |

本批旅伴瀏覽器檢查 129 項；含上述回歸共 **361 項**，錯誤清單皆空。

旅伴操作涵蓋空持有、實際開啟出生禮包、十二生肖圖像、舊字串形式隨從資料、三部位裝備及套裝、休息保留配置、休息旅伴行裝分解保護、舊檔羊錯位卸下、升級即時加成、資源不足、10 級上限、取消／連點、存檔失敗、最後一位保護、重新載入不重複扣款。

安全檢查由隔離九欄備份經原匯入介面載入，逐一切換九職業、在旅伴頁休息並保存，再匯出及匯入核對獨立成長／碎片／行裝。另以隔離強化角色實際走路隨機遇敵，驗證原勝利流程增加隨從經驗與等級，返回／重載不重發；原待領離線收據發放 17 點隨從經驗，重載仍為一次。

指令（先啟動本專案 8322，Playwright 可由 PLAYWRIGHT_MODULE 指定既有安裝）：

```powershell
node tests/test-pixel-companions.cjs
node tests/test-pixel-companions-safety.cjs
node tests/test-pixel-cards.cjs
node tests/test-pixel-journey-safety.cjs
node tests/test-pixel-jade-ui.cjs
node tests/test-pixel-map-cache.cjs
```

## 資料／靜態及 HTTP

- `node tests/test-pixel-companion-core.cjs`：54 項通過。修改前先重現休息會清空行裝的失敗，修改後通過；包含十二生肖各三槽、三件套、原成本、持有／分解限制及舊確認相容。
- `node tests/test-pixel-save-slots.cjs`：38 項通過。
- 原隨從兩組回歸通過：`tmp/test-companion-pet-card-rarity.js`、`tmp/test-companion-pet-drop-flow.js`。
- 既有四項回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 四份變更的 JavaScript 通過 `node --check`：game、pixel-companions、pixel-journey、pixel-world-view。
- 8322 HTTP：入口、24 個 Pixel JS／CSS、game.js、12 張旅伴圖、36 張行裝圖共 **74 個資源**，回應 200 且與磁碟位元組一致。證據：`tmp/companions-qa/http-results.json`。
- 差異檢查以本批修改前 `.bak.20260928-204221-847` 備份為基準。PowerShell 初次輸出遇 CP950 無法列印既有 emoji，改為 UTF-8 輸出後檢查；不是遊戲執行錯誤。

## 畫面、相容性及待辦

- 桌機 1440×900、手機直向 390×844、橫向 844×390：檢查面板範圍及無意外水平溢出；名冊手機橫向捲動列為設計內操作。手機測試含觸控篩選，其他操作使用瀏覽器點擊／鍵盤，未驗證實體手機。
- 截圖：`tmp/companions-qa/desktop-company.png`、`portrait-roster.png`、`landscape-equipment.png`；同目錄另有三種尺寸的同行、名冊、行裝畫面。內容可垂直捲動。
- 沿用九欄與原 companions 欄位，不更換存檔命名空間。驗證舊字串持有資料及羊錯位行裝，不宣稱涵蓋所有歷史存檔變體。
- 存檔失敗模擬為寫入前拋出例外，不代表已驗證所有瀏覽器儲存損壞。高階與成長測試使用隔離資料，並非自然遊玩取得。
- 隨從技能頁顯示原描述及等級倍率後的技能數值；角色最終加成另經原系統平衡計算，不將兩者視為同一數字。
- 靈石招募缺少原價格；靈獸孵蛋／養成／覺醒／進化、原圖鑑領獎、其他成長、劇情及副本仍待後續。
- 未修改 Idle-RPG，未 commit、push 或部署。本批等待使用者驗收，下一批為靈獸。
