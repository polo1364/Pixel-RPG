# itch.io UI／HUD 素材短清單（Idle-RPG）

查證日期：2026-09-03（Asia/Taipei）  
範圍：只看 UI／HUD；不評估角色、怪物、裝備內容素材。價格與特價會變動，以下是查證當下頁面顯示。

## 結論

有適合素材，但不建議整套覆蓋現有介面。**首選仍是先用免費的 Emberhold Free 做一個面板／血條／裝備槽／tooltip 小樣**；它有 SVG、PNG、四種按鈕狀態、9-slice 文件與 Web 匯入說明，且商品頁完整列出商用、修改、免署名與禁止重新販售素材包等條款；若只看授權確定性，**Kenney 的 CC0 最高**。

四個直接相關選項的結論是：**Emberhold Free = A；Obssidian Gothic Core = A（接受 AI-assisted provenance 才成立）；Gothic Inventory & Equipment Expansion = B；Dark Relic Pixel = C**。若確定要付費且也會重做背包／裝備視覺，Core＋Expansion 的 [US$10.99 bundle](https://itch.io/s/199527/obssidian-gothic-rpg-ui-complete-bundle) 比單買 Core 更合理；但若只處理目前主 HUD，US$7.99 Core 已足夠。Dark Relic 雖完整且有免費 Starter，像素風與現有高解析人物／Godot VFX 的斷層不是改色能解決。

現有專案已經有很明確的玄墨金經色票與三欄結構，因此素材應作為「邊框與控制元件皮膚」，不要取代 DOM、ID、inline handler 或版面骨架。

## 專案適配基準

- 專案是靜態 Web 放置修真 RPG，主介面為左角色狀態／中戰鬥＋日誌／右功能分頁的三欄 HUD（`README.md:3,20-26`）。
- 現行最終桌機 grid 為 `minmax(350px, 420px) minmax(560px, 1fr) minmax(370px, 440px)`，左右欄最後覆寫為 `width: auto`，因此早期 356px／420px 宣告不是固定實際寬度；素材 prototype 應以 1280×720 執行時的 computed width 為桌機基準。面板維持深褐透明底、金邊與局部玉／朱砂點綴（`css/xuanyuan-theme.css:99-107,3559-3579`）。
- 色票是墨夜、金經、玉色、朱砂，且明確排除藍色與淺色書院風（`css/tokens.css:1,6-45`）。
- 現有可替換的視覺接點：面板／標題列（`css/xuanyuan-theme.css:99-138`）、資源／屬性／裝備槽（`:258-270`）、18px 資源圖示（`:337-343`）、HP／AP／EXP 條（`:419-440`）。
- 因為左右欄窄、資源列為四欄，邊框必須能 9-slice 或有 SVG 原檔；只提供固定寬完整畫面的素材，手機與窄欄整合風險高。
- 現行 QA 畫面 `tmp/premium-vfx-desktop-chain-real-active.png` 顯示主 HUD 使用平滑細線、漸層、中文大字與高解析人物／VFX；`css/xuanyuan-theme.css:5062-5329,5375-5499` 已有背包 hover compare、裝備詳情、屬性比較與 700／420px responsive 版面。因此新素材的主要價值是「skin／icons」，不是再導入一套 Godot inventory behavior。

## 四個直接候選快速比較

| 選項 | 分級 | 單買可用範圍 | 對本專案的判斷 |
|---|---|---|---|
| [Emberhold Free](https://victorgabrielf.itch.io/emberhold-free-dark-fantasy-ui-kit-with-matching-sounds) | A | 免費的通用 panel、bars、slots、tooltip、四態按鈕；SVG／PNG／9-slice | 最低成本、最適合先證明混搭方向；仍須去西式尖角感。 |
| [Obssidian Gothic Core](https://obssidian-art.itch.io/obssidian-gothic-ui-godot) | A（條件式） | US$7.99；通用 HUD、panel、controls、41 組 icons；SVG／PNG；多數 frame 可 nine-slice | 最適合的付費主 HUD skin；接受 AI-assisted artwork provenance 後才建議採購。 |
| [Gothic Inventory & Equipment Expansion](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion) | B | US$5.99；裝備／背包／商店／比較／製作專用層；不含 Core | 適合補 icons、slots、tooltip／compare 外觀，不是完整 HUD，也不值得為既有行為重導 Godot 元件。 |
| [Dark Relic Pixel](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready) | C | 特價 US$7.19；PNG 與 Godot 元件完整，但為原生低解析 pixel art | 功能齊、價格合理，仍與目前非像素 HUD／人物／VFX 不相容；只值得先測免費 Starter。 |

## A．強烈適合

### 1. Emberhold Free — Dark Fantasy UI Kit with Matching Sounds（首選先試）

- 官方頁：[Emberhold Free](https://victorgabrielf.itch.io/emberhold-free-dark-fantasy-ui-kit-with-matching-sounds)
- 查證當下價格：Name your own price（可免費下載），ZIP 2.7 MB。
- 內容／格式：52 個 icons；SVG master 與 32／64／128px PNG；25 個介面元件，含 panel、四種狀態按鈕、HP／mana bar、inventory slot、checkbox、toggle、tooltip、header banner、divider；另有 24 個 WAV／OGG UI 音效。
- 切片／縮放：panel、button、bar 有 README 記載的 9-slice inset；官方明列 Web 匯入說明與乾淨 alpha。介面元件原始像素尺寸：**頁面未查證**。
- 授權：商用／非商用、無限作品可用；可修改與改色；免署名；禁止把素材本身重新包裝販售。
- 本專案用法：先替換 `.panel`／`.panel-header`、`.bar-bg`、`.equipment-slot`、tooltip 外框和主要按鈕狀態；圖示先只挑資源或系統功能，不碰現有角色／裝備圖。
- 適配判斷：深墨底＋細金線與現有色票最接近。外部 SVG 檔不會直接繼承頁面的 `--bronze-bright`／`--jade`／`--cinnabar`；要套用 token，需改成 inline SVG、build-time 替換 `fill`／`stroke`，或用 `mask`＋`currentColor`。官方預覽仍是西式 dark fantasy，需減少尖角與寶石感，保留竹簡／卷軸語彙。
- AI 資訊：頁面標示 AI Assisted（Code），但作者說圖形由向量幾何程式化生成，並非生成式圖片。

### 2. Obssidian Gothic UI — Godot Ready Dark Fantasy UI Kit（條件式完整付費候選）

- 官方頁：[Obssidian Gothic UI](https://obssidian-art.itch.io/obssidian-gothic-ui-godot)
- 查證當下價格：US$7.99 或以上；ZIP 11 MB。
- 內容／格式：263 個 editable SVG＋263 個透明 PNG；五個按鈕族與 normal／hover／pressed／disabled；小／中／大尺寸；panel、dialogue、inventory、quest、shop、notification、tooltip、tabs、dropdown、slider、badge、HP／mana／stamina／EXP、hotbar、portrait／minimap frame、41 組 framed／glyph-only icons。
- 切片／縮放：多數 frame 為 9-slice，含 margin guide；官方明列 Web interfaces 與 desktop／mobile 使用。PNG 實際像素尺寸：**頁面未查證**，但 SVG 可無損調整。
- 授權：個人／商用 end product 均可、可修改、署名可選；禁止將素材包單獨重發或轉售。
- 本專案用法：商品頁的品項清單涵蓋左右側欄面板、右側 tabs、modal／tooltip、血魔經驗條、資源計數框、裝備槽框與通知等需求類別；實際 CJK 字排、窄欄縮放及既有 DOM 整合仍待 prototype 驗證。Web 專案只評估 SVG／PNG 與 nine-slice guide，不引入 Godot addon。
- 適配判斷：金黑細框與三欄 HUD 很接近，且預覽已展示窄側欄＋中央大面板＋右資訊欄；但紫寶石、銀色尖角、教堂式哥德語彙偏西方，需改為銅／玉／朱砂並刪掉十字或聖堂感裝飾。
- AI 資訊：官方明稱 artwork、Godot integration 與 documentation 都是在 AI-assisted workflow 下開發；只明確排除 early raster image-generator concepts 出現在下載品與商用預覽中。因此是否採用須先由使用者接受這項 provenance。

## B．可局部使用

### 3. Yamato RPG GUI（東方感最接近，但購買前先確認授權）

- 官方頁：[Yamato RPG GUI](https://kodiakgraphics.itch.io/yamato-rpg-gui)
- 查證當下價格：US$4.00 或以上；ZIP 928 MB。即時頁面沒有顯示先前搜尋索引中的特價，因此以 US$4.00 記錄。
- 內容／格式：面向 1920×1080；10 個 Main PSD、10 個 resources PSD、已切好的 PNG、字型與文件；Smart Object 可在原始尺寸範圍內縮放；手繪、分層整理。
- 授權：商用、是否允許修改、署名與再散布限制：**官方商品頁未查證**。商品頁雖提供 PSD 並說明自訂方法，但不能把這等同於商用授權。
- 本專案用法：只考慮中性的木框／竹簡框、標題牌、分頁、portrait frame；不要直接搬完整 HUD layout。
- 適配風險：官方明寫 Japanese／Oriental，而本專案是中國修仙；家紋、盔甲、日式刀裝等視覺會跑題。PSD 深度自訂需 Photoshop CS4+ 與中等 Photoshop 技能；未提供 Web／9-slice／responsive 說明。
- 建議：購買前先向作者確認「可商用 Web game、允許裁切／改色、能否隨遊戲發布衍生 PNG、字型授權」。
- AI 資訊：itch.io 頁面標示 No generative AI was used。

### 4. Fantasy RPG UI Pack — Moon Tribe（高畫質零件庫）

- 官方頁：[Fantasy RPG UI Pack](https://moon-tribe.itch.io/fantasy-rpg-ui-pack)；授權回覆：[作者在 itch.io 的授權說明](https://itch.io/post/11159546)
- 查證當下價格：US$17.99 或以上；ZIP 671 MB，另列 Unity project 671 MB。
- 內容／格式：50+ board base、150+ decorative elements、150+ icons；metallic／golden 兩套 HP／mana bar（各 30+ details）；skill 與 XP panel；4K，PNG＋PSD。
- 切片／縮放：頁面聲稱可縮放至需求，但 9-slice inset、個別 PNG 解析度／safe area：**未查證**。
- 授權：商品頁未掛 CC0；作者在同頁留言明確說付費包使用自訂授權，可商用、修改／改編，免署名，禁止將素材單獨轉售，且不可作 harmful purposes。完整條款仍以下載包 README 為準。
- 本專案用法：局部取 golden bar frame、board decoration、skill／EXP panel 和少量通用 icons；避免直接套西式角色／盔甲語彙。
- 適配風險：官方定位是 Diablo 2／Path of Exile 式西方 old-school dark fantasy；作者也確認沒有獨立 pressed button 圖，Web 端要靠 CSS brightness／filter 或自行從 PSD 製作狀態。價格與檔案量都高於本專案實際需要。
- AI 資訊：itch.io 頁面標示 No generative AI was used。

### 5. Fantasy UI Borders — Kenney（免費 9-slice 骨架）

- 官方頁：[Fantasy UI Borders](https://kenney-assets.itch.io/fantasy-ui-borders)
- 查證當下價格：Name your own price（可免費下載）；ZIP 350 kB。
- 內容／格式：130+ sprites，提供 tilesheet 與 separate sprites，專為 fantasy／RPG window／dialog 的 9-slice 使用。格式與個別解析度：**商品頁未查證**。
- 授權：CC0 1.0；商用可用、免詢問、免署名，修改與衍生使用不受限制。
- 本專案用法：做 panel corner／divider／dialog border 的低風險原型，或先驗證 CSS `border-image-slice`；不建議整包當最終美術。
- 適配風險：官方預覽偏白色幾何／通用 fantasy，缺少現成玄墨金經質感；需自行重著色、加銅／玉細節，且沒有完整 tabs、tooltip、resource icons 系統的頁面證據。
- AI 資訊：itch.io 頁面標示 No generative AI was used。

### 6. Obssidian Gothic Inventory & Equipment — Godot Ready RPG UI Expansion（背包／裝備專用，B）

- 官方頁：[Gothic Inventory & Equipment Expansion](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)；組合包：[Obssidian Gothic RPG UI Complete Bundle](https://itch.io/s/199527/obssidian-gothic-rpg-ui-complete-bundle)。
- 價格／bundle：Expansion 單買 US$5.99、ZIP 18 MB；Core 單買 US$7.99。官方 bundle 為 US$10.99，含 Core＋Expansion，較分開購買的 US$13.98 少 US$2.99（官方 bundle 頁標示省 21%）。來源：[Expansion 商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)、[Core 商品頁](https://obssidian-art.itch.io/obssidian-gothic-ui-godot)、[bundle](https://itch.io/s/199527/obssidian-gothic-rpg-ui-complete-bundle)。
- 內容／格式：80 個新 item concepts，各有 glyph／framed 版與 editable SVG、透明 PNG；PNG 提供 32／48／64／128／256px，另有 64px atlas、edge-extruded padded atlas 與 JSON map。介面內容含 equipment／rarity／inventory slot states、search／filter／sort、quantity、capacity／durability、quickbar、pagination；另有 loot、stash、merchant、item compare、crafting 五種 workflow，以及 tooltip、item inspect、split-stack、confirm-sell、destroy warning 等支援 UI。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)。
- Godot-only 與 raw assets：Godot 4 project 內含 12 個可重用 scenes，包括 Inventory Slot、涵蓋 10 種裝備部位的 Equipment Slot、Dynamic Item Card／Tooltip、Context Menu、Quantity Stepper、Capacity／Durability Bar、Quickbar、Merchant Row、Compare Panel、NinePatchRect panel，並有 drag-and-drop、signals 與 focus states。這些 `.tscn`／Theme／StyleBox／interaction 邏輯不能直接套入本專案的靜態 Web；Web 端只取 SVG／PNG／atlas。商品頁沒有像 Core 那樣明列 Web interfaces 或 responsive 支援，因此 Web-specific 文件與 CJK 長文表現仍屬**未查證**。來源：[Expansion 商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)、[Core 商品頁](https://obssidian-art.itch.io/obssidian-gothic-ui-godot)。
- 是否必須搭配 Core：商品頁明說 Core **不包含**在 Expansion、也沒有重複 Core 的通用 buttons、tabs、generic slots、HUD elements、panels、dialogue 與 Core icons；要最完整的 Gothic UI 才建議兩者合用。另一方面，Expansion 本身仍提供專用 SVG／PNG、NinePatchRect panel、matching Theme 與 12 個 scenes，商品頁沒有宣稱「執行時必須安裝 Core」；所以可合理判斷**單買可用於專用背包／裝備層，但不是完整 HUD**。未下載付費 ZIP，scene 是否存在對 Core 路徑的隱性依賴仍未查證。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)。
- 授權：商品頁允許個人／商用 end product、可修改、署名非必要；禁止把 source assets 作為 standalone／competing pack 轉售、再散布、轉授權或贈送。下載包完整 LICENSE 尚未查證。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)。
- AI 資訊：頁面標示 AI Assisted（Code），但沒有像 Core 頁面那樣進一步說明 artwork／documentation 的製作 provenance；不可把「Code」標籤擴張成「美術已明確排除生成式 AI」。若買 bundle，仍必須接受 Core 頁面已公開的 AI-assisted artwork workflow。來源：[Expansion 商品頁](https://obssidian-art.itch.io/obssidian-gothic-inventory-equipment-godot-ready-rpg-ui-expansion)、[Core 商品頁](https://obssidian-art.itch.io/obssidian-gothic-ui-godot)。
- 本專案最適合拿：glyph-only 裝備／物品 icons、equipment-specific slots、rarity state、小型 tooltip／compare 外框。現有背包已經有 hover compare、裝備詳情、屬性差異與手機 responsive 版面，所以素材只應覆蓋 skin，不要改既有 DOM／資料流或重做比較邏輯。
- 不建議拿：整套 merchant／crafting／drag ghost／controller prompts（除非之後真的實作對應功能）、Godot drag-and-drop scenes，以及西式盾劍／聖物語彙過強的 icons。
- 最小 prototype：先從 SVG 或 64／128px PNG 挑一個中性裝備 glyph、一個 slot frame、一個 tooltip／compare frame，只套在既有 `.bag-compact-item` 與 `.bag-hover-compare-panel`；保留中文字型、既有 rarity 色與 responsive grid，在 1280×720、375px 檢查長名稱、屬性差異與觸控版詳情。若這一步成立且主 HUD 也要同風格，再買 bundle；不要先單買 Expansion 後才補 Core。

## C．不建議

### 7. Ornate Fantasy Pixel UI: Modular Interface for Unity（看似很齊，但風格契約不合）

- 官方頁：[Ornate Fantasy Pixel UI](https://z-spider.itch.io/dark-fantasy-pixel-ui-modular-interface-for-unity)
- 查證當下價格：US$7.99 或以上；狀態為 In development。商品頁明列目前信用卡／卡片付款不可用。
- 內容／格式：1,500+ assets、8 色系（含 rose gold／gold wood／ghost teal）、Unity package 與 raw PNG spritesheets；核心含 16×16 9-slice panels、按鈕三態、bars、inventory slots、selectors、scrollbars 等。
- 授權：可用於個人／商用、可修改；禁止轉售／再散布／重新上傳（即使修改後）、NFT 與 AI dataset；免署名。
- 不建議原因：gold wood 看起來會很誘人，元件覆蓋也完整，但其核心是低解析 pixel art／16px 模組；本專案現有角色、背景、字體、面板與 VFX 都不是像素風。混用會讓 18px 資源圖示與高解析人物旁邊出現明顯美術斷層，不能靠改色解決。
- AI 資訊：itch.io 頁面標示 No generative AI was used。

### 8. Obssidian Dark Relic Pixel UI & HUD Pack — Godot 4 Ready（完整但像素風不合，C）

- 官方頁：[Dark Relic Pixel UI & HUD Pack](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)；免費樣本說明：[Free Starter devlog](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready/devlog/1637616/free-starter-pack-now-available-dark-relic-pixel-ui)。
- 價格／檔案：原價 US$8.99，查證時商品頁顯示 launch sale US$7.19（20% off）；FULL ZIP 2.2 MB。官方另提供 34 kB Free Starter，可先測 Blood Covenant 風格。促銷價與期限可能變動，購買時仍以結帳頁為準。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- 內容：商品頁列出 311 個透明 PNG、Blood Covenant／Abyssal 兩套風格、40 個 core premium icons、11 個 bonus icons；buttons 有 normal／hover／pressed／selected／disabled，另有 tabs、toggles、checkboxes、radio、inputs、dropdowns、sliders、scrollbars、inventory／hotbar／crafting／rarity slots、health／resource／XP／boss bars、portrait、notification、quest、dialog、save、map、skill tree、tooltip、input glyph 與 cursor。預覽圖另寫「430+ assets」，與頁面「311 PNG」不是同一計數口徑，完整 manifest 未購買查證，不把 430+ 當成透明 PNG 數量。來源：[官方商品頁與預覽](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- 原生尺寸：完整包各檔尺寸**商品頁未列**。已由官方頁下載 Free Starter v1.0.1 並唯讀檢查：button 160×32、panel 192×128、bar frame 160×16（fill 150×6）、slot／icon 32×32、cursor 16×16；README 要求關閉 filtering／mipmaps、使用 nearest-neighbor、盡量整數倍縮放並保留原生 pixel dimensions。這些尺寸只證明 Starter 樣本，不代表 FULL 每個檔案。來源：[官方商品頁／Starter ZIP](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)、[Starter devlog](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready/devlog/1637616/free-starter-pack-now-available-dark-relic-pixel-ui)。
- 9-slice：商品文字與 Starter README 都**未查證有 nine-slice guide／inset**；不能因為 Godot Ready 或 panel 可見就假設可任意拉伸。Free Starter 的 panel 是固定 192×128，主 HUD 350–440px 側欄若直接放大會遇到非整數縮放或留白配置問題。來源：[官方商品頁／Starter ZIP](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- Godot-only 與 Web：Godot 部分含 9 個 reusable components、2 個 Theme resources、Quick Start scene 與 UI Lab，並標示以 Godot 4.7.1 stable 驗證；本專案不使用這些。engine-agnostic 部分是個別透明 PNG，官方明列可用於 Web projects，另有 PNG-only download；未提供 SVG。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- 授權：商品頁允許個人／商用 game／app、修改、以 compiled／exported project 出貨與 active team 使用；禁止把 source assets 單獨轉售／再散布、上傳公開素材庫、轉授權／贈送、冒稱原作者或把素材包本身作為主要轉售產品。Starter LICENSE 另明列免署名、禁止作為 NFT collection／competing product，且禁止拿 source assets 訓練或建立重現美術的生成模型／dataset；FULL 完整 LICENSE 未購買查證。來源：[官方商品頁／Starter ZIP](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- AI 資訊：itch.io 頁面標示 AI Assisted（Code）；商品文字沒有補充 artwork provenance，因此只能確認其公開 disclosure 類別，不能推論美術完全人工或完全 AI 生成。來源：[官方商品頁](https://obssidian-art.itch.io/obssidian-dark-relic-pixel-ui-hud-pack-godot-4-ready)。
- 不適合本專案的根因：它不是只有「一點像素邊角」，而是按鈕、字形、icons、slots、bars 與 panel 都以低解析硬邊 pixel grammar 組成。現有 QA 畫面則是平滑金線、半透明漸層、中文襯線字、高解析角色圖與 Godot 輸出 VFX；把 32px icon 壓到現有 18px 資源槽是 0.5625 倍非整數縮放，把 160px button 拉到約 350px 側欄也不是整數倍，容易在模糊與過度鋸齒之間二選一。即使統一用 Blood Covenant 的金黑朱紅配色，材質解析度仍會斷層。
- 若堅持採用的最小 prototype：只用免費 Starter，在次要背包 modal 內測一個 32×32 slot／icon、一個原生 160×32 button 與一條 160×16 bar；CSS 固定原生或 2×整數尺寸並設 `image-rendering: pixelated`，不套主三欄 panel、不換中文字型、不碰高解析人物／戰鬥 VFX。於 1280×720 和 375px 各截圖；只有在三者同框仍像同一款遊戲時才考慮付費。預期判斷仍是 C。

## 建議採用順序

1. 先下載 Emberhold Free，不改 DOM，只做一個局部 CSS prototype：一個 `.panel`、一條 `.bar-bg`、一個 `.equipment-slot`、一個 tooltip；在 1280×720 記錄三欄的 computed width 作為桌機基準。
2. 手機至少測 350px、360px、375px viewport，檢查邊角變形、文字可讀性與資產重量；其他桌機／平板尺寸也以執行時 computed width 為準，並保留 `prefers-reduced-motion` 行為。
3. 若免費小樣成立且使用者接受 AI-assisted artwork provenance：只改主 HUD 買 US$7.99 Gothic Core；背包／裝備也確定會重做 skin 才買 US$10.99 Core＋Expansion bundle。Expansion 單買只適合明確缺 80 個 item icons／裝備 slots 的情況。
4. Dark Relic Pixel 先用免費 Starter 做隔離小樣；目前列 C，不建議直接購買或套主三欄。若只缺邊框可先用 Kenney CC0，不必採購整套。
5. Yamato 在作者補足商用／修改／字型授權確認前，不進正式專案。

## 查證邊界

- 已查商品頁與預覽：Emberhold Free、Emberhold paid、Obssidian Gothic UI、Obssidian Gothic Inventory & Equipment Expansion、Obssidian Dark Relic Pixel UI、Yamato RPG GUI、Moon Tribe Fantasy RPG UI Pack、Kenney Fantasy UI Borders、Ornate Fantasy Pixel UI；另看過 Wenrexa Lite 與 ZSS Starter，但未列入最終八項。
- 已下載並唯讀檢查官方 Dark Relic Free Starter v1.0.1 的 README、LICENSE 與 PNG dimensions；這只驗證 Starter，不代表 FULL manifest、Theme 或 nine-slice 設定。
- 沒有購買或下載付費 ZIP，因此下載包內 LICENSE／README、檔名清單、真實透明邊界、九宮格 inset 數值與 PSD 圖層品質均未驗證。
- 價格只代表 2026-09-03 查證當下；促銷、匯率、稅金與付款方式可能改變。
