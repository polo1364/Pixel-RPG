# 仙途行旅 Windows 桌面版

## 使用

1. 若收到 ZIP，先完整解壓縮。
2. 在解壓縮的資料夾雙擊 `Pixel-RPG.exe`。
3. 保留同資料夾的 `resources`、DLL 等所有檔案；不能只複製 EXE。
4. 關閉遊戲視窗即結束程式及其本機伺服器。

適用 Windows 10/11 x64，不需另外安裝 Python、Node.js 或瀏覽器。遊戲、字型、Tailwind 與 GSAP 都隨包附上，可離線啟動。此版本未加上程式碼簽章。

## 存檔

桌面版資料位於 `%APPDATA%\Pixel-RPG`，使用原有 `pixel_rpg_game_save` 等隔離存檔 key。更新、搬移遊戲資料夾不會更換此資料目錄；刪除該目錄會失去桌面版進度。退出前可用遊戲內「保存進度」。

瀏覽器版與桌面版使用不同的儲存空間。要延續瀏覽器進度，先用原遊戲的匯出存檔功能，再在桌面版匯入；不會自動搬移任何瀏覽器或 Idle-RPG 存檔。請定期匯出存檔備份。

## 連接埠

只監聽本機 `127.0.0.1:8322`。若顯示埠號占用，先關閉 Pixel-RPG 的開發伺服器或另一份遊戲，再啟動。啟動器不會停止或接管其他服務。重複開啟同一份桌面版會聚焦原視窗。

## 開發者重建

在 Pixel-RPG 根目錄執行：

```powershell
npm.cmd ci
npm.cmd run test:desktop
npm.cmd run build:windows
npm.cmd run test:desktop-app
```

`dist/<建置時間>/Pixel-RPG-win32-x64/Pixel-RPG.exe` 是產物。`manifest.json` 記錄每個發行檔的大小與 SHA-256；`tmp/windows-latest.json` 指向本機最新建置。打包只納入遊戲程式、素材與桌面啟動器，不納入玩家存檔、原始素材工作區、備份或開發憑證。

一般建置使用 `desktop/vendor` 已保存的第三方檔案。只有需要更新第三方來源時才執行 `node tools/vendor-desktop.cjs`，並檢查 `sources.json` 的來源與雜湊。Electron 視窗停用 Node 整合，啟用 context isolation 與 sandbox，依據 [Electron 安全文件](https://www.electronjs.org/docs/latest/tutorial/security)。

桌面自動測試使用 `tmp` 下的隔離 profile，避免寫入玩家存檔；涵蓋打包後的視窗啟動、創角、地圖、保存及重啟。自動化測試不代表所有既有玩法均已完整人工驗收。
