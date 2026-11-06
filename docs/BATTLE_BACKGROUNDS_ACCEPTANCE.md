# 各區戰鬥背景驗證（2026-10-04）

已自行生成並接入 26 張不同的彩色像素戰鬥背景。戰鬥畫面依野外區域／挑戰種類選圖，玩家左下、妖獸右上的既有站位與技能特效維持原流程。

## 範圍與素材

| 類別 | 場景 |
|---|---|
| 十個野外區域 | 青雲山麓、玄石洞窟、赤霞古林、幽冥深淵、蒼穹天域、萬劫仙墟、星河古道、太虛仙庭、九霄神域、混沌界海 |
| 五種一般副本 | 修煉之地、靈石洞府、古仙遺跡、靈材秘境、魔尊仙府 |
| 五種時辰秘境 | 甲子初始秘境、戊辰修煉洞府、庚申劍塚秘境、壬子靈泉秘境、丙午火域試煉 |
| 五行秘境 | 木行樹林、火行火晶沙地、土行峽谷、金行金石露臺、水行水岸 |
| 無盡塔 | 塔內石柱、階梯與青灰鋪地 |

全部採 1774×887 不透明背景，大片平坦地面供角色與特效使用，場景主體位於遠景及兩側。26 張檔案雜湊皆不同；森林、洞窟、宮廷、星空、火山及水岸各有不同地形與主色。

- 原始生成 PNG、提示詞及雜湊：`art-source/battle-backgrounds/`。使用內建 `image_gen.imagegen`，`generation-record.json` 保留生成來源。
- 遊戲 WebP、480×240 縮圖及分類目錄：`assets/battles/backgrounds/`。完整背景採無損 WebP，單張約 1.40–2.28 MB，26 張合計約 49.28 MB；遊戲按當前場景載入，不預載全部背景。
- 第一張生成原稿保留為 `meadow-v1.png`；初步轉檔 `assets/battles/pixel-meadow-v1.webp` 保留但未接入正式畫面。
- 可從已保存的原稿重建：`node tools/import-battle-backgrounds.cjs`（需可用的 `sharp`）。這會重新寫出背景、縮圖及目錄。
- 預覽：`http://127.0.0.1:8322/tools/battle-background-preview.html`。支援分類、點選大圖及手機排版；此頁不載入遊戲程式，也不寫存檔。

## 接入與相容

`js/pixel-battle-backgrounds.js` 的選圖函式涵蓋現行區域與挑戰資料。一般副本／時辰／五行／無盡塔優先使用專屬背景，續作交鋒沿用目前區域；心魔使用幽冥深淵，渡劫使用蒼穹天域。未知識別碼回退至有效野外區域，再回退至青雲山麓。

`js/pixel-battle.js` 在既有挑戰裝飾之後套用背景。無盡塔在取消認輸、按「繼續戰鬥」時再次套用塔內背景，避免舊裝飾蓋回舊圖。`css/pixel-battle-vfx.css` 僅為戰鬥階段的 arena 設定不透明底色、正常混色與 cover，不再透出父層的灰色背景。

未修改 `js/game.js`，本輪前後 SHA-256 均為 `74A1CE46A216BD4DC4BB1577C75296B0145B8395555A986C81D5B44E3021A12C`。未修改存檔欄位、獎勵、冷卻、傷害或時辰開放條件；既有存檔恢復戰鬥亦經由 `begin` 套用選圖。無盡塔結算頁仍沿用原裝飾，這批範圍為交戰時背景。未操作 Idle-RPG，未 commit、push 或部署。

## 驗證證據

使用本專案 8322 服務與可用的 Node／Playwright／sharp，執行：

| 檢查 | 本輪結果與邊界 |
|---|---|
| `node tests/test-pixel-battle-backgrounds.cjs` | **188 項通過**：十區與三類挑戰資料覆蓋、有效／無效路由、26 張不同雜湊、尺寸、不透明度、縮圖、原稿對應，以及本輪引擎雜湊不變。保存的本輪 baseline 不在時，此命令為 187 項，不再驗證舊 baseline。 |
| `node tests/test-pixel-battle-backgrounds-browser.cjs` | **128 項通過**：桌機 1440×900、手機模擬直向 390×844／橫向 844×390；三尺寸各 26 路由及圖片 HTTP 載入／解碼，正式野外遭遇顯示新背景、桌機 prepared context 的 26 次 `begin` 裝飾順序、塔內繼續戰鬥、預覽分類／大圖／存檔不變，零 JS 錯誤及資源 HTTP 失敗。 |
| `node tests/test-pixel-battle-vfx-browser.cjs` | **47 項通過**：既有九職業特效事件、普攻／絕招、治療／怪物／旅伴／靈獸、實際 ATB 事件、三怪站位 fixture、退出清場與資源失敗處理；桌機與手機模擬排版。 |
| `node --check` | 新背景模組、修改後的戰鬥模組及素材重建工具語法通過。 |

目前測試輸出在 `tmp/battle-background-qa/core.json`、`browser.json` 與 `tmp/skill-vfx-integration-qa/browser.json`；這些是本輪可回讀的本機證據，不是提交產物。新增測試會建立所需輸出目錄。生成工具與測試需依使用者 Node 環境取得依賴；本機使用已配置的 workspace runtime，未安裝新套件。

畫面已實際檢視：桌機、手機直／橫向交戰，以及 26 張預覽目錄。前後截圖在 `tmp/battle-background-qa/{desktop,mobile,landscape}-{before,after}.png`；十區 arena 圖及各尺寸 gallery 圖亦在同目錄。背景前後對照確認灰色繁複地景改為彩色且保留安靜的角色站位區域。

手機驗證為 Playwright Chromium 模擬，未在實體手機操作。prepared context 是視覺接入驗證，不代表各副本自然入場、通關與獎勵流程全部重玩；一般副本各難度／時辰各階段／五行各樓層共用其場景背景。本輪野外測試包含一次正式入口的遭遇，未宣稱十區均以玩家自然解鎖流程遊玩。舊灰色背景素材仍保留於原處，沒有刪除其他畫面使用的素材。
