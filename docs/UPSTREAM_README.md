# 仙途問道（Idle-RPG）

放置型修真 RPG。**遊戲邏輯**完整搬遷自 `mafa-deep-well-main`（未改動一行邏輯），**介面**重製為 `idle-lineage-class-main`（放置天堂）的三欄式金褐奇幻風格。兩個來源專案皆未被修改。

## 執行方式

因瀏覽器安全限制，建議用本地伺服器開啟：

```powershell
python -m http.server 8321
# 瀏覽器開 http://localhost:8321/index.html
```

（直接雙擊 `index.html` 也能玩，但 Tailwind CDN 需要網路連線。）

## 專案結構

| 路徑 | 說明 |
|---|---|
| `index.html` | 新版三欄介面（左：角色狀態 340px／中：戰鬥區＋日誌／右：功能分頁 380px）＋原遊戲全部 40+ 功能視窗 |
| `css/style.css` | 放置天堂設計系統：金褐漸層 `.panel`、`.tab-bar`、pill 進度條、VFX 特效、怪物卡 |
| `css/legacy-bridge.css` | 把原遊戲的 class（modal、quick-btn、log、quest…）重新皮膚成放置天堂風格；**所有視覺重塑集中在此** |
| `js/game.js` | 原遊戲主邏輯（約 4,700 行，逐字搬遷：資料表、戰鬥、修煉、副本、無盡、輪迴、存檔…） |
| `js/game2.js` | 原遊戲第二段邏輯（角色/屬性/展示視窗、無盡挑戰流程等） |
| `js/game3.js` | 原遊戲快捷鍵與視窗關閉行為 |
| `js/ui-enhance.js` | 新增介面層（不動舊邏輯）：SVG 怪物徽章卡、漂浮傷害數字、自動戰鬥按鈕狀態 |
| `_ref/` | 從來源專案抽出的唯讀參考檔（可刪） |
| `_build/` | index.html 組裝用的中間檔（可刪） |

## 設計原則

- **邏輯零改動**：`js/game*.js` 與原專案位元相同（僅去除 `<script>` 標籤行）。存檔 key（`darui_game_save`）相容，舊存檔可直接匯入。
- **同 id 換皮**：新版面保留原邏輯依賴的全部 335 個元素 id，重新排進放置天堂的三欄骨架；視覺由 `legacy-bridge.css` 統一重塑。
- **圖片全 SVG/emoji**：怪物徽章由 `ui-enhance.js` 以 SVG 產生（依普通/妖王/魔尊/特殊魔尊配色），不依賴任何點陣圖。
