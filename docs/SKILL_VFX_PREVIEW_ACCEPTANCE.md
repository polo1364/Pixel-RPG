# 全技能特效預覽交付紀錄

日期：2026-10-03。狀態：舊制清理與預覽已完成；視覺風格待使用者審閱，正式戰鬥畫面及新特效接入尚未實作。

## 開啟與查閱

在本專案啟動 `python tools/serve.py --no-browser`，開啟 http://127.0.0.1:8322/tools/skill-vfx-preview.html 。頁面不載入 `game.js`，不讀取或寫入遊戲存檔。

- 完整技能名稱、擁有者與原始 ID：`docs/SKILL_VFX_INVENTORY.md`。
- 機器可讀對應：`assets/battles/skill-preview/catalog.json`。
- 逐招主造型與編排：`assets/battles/skill-preview/designs.json`。
- 同類四招同步比較：http://127.0.0.1:8322/tools/skill-vfx-compare.html 。
- 24 招共用主動技能四格總覽：`assets/battles/skill-preview/active-overview.png`。
- 生成來源、原始提示詞與素材路徑：`art-source/skill-vfx/generation-record.json`。

## 清單範圍

| 類別 | 技能定義 | 動畫版本 |
|---|---:|---:|
| 九職業機制與絕招 | 18 | 18 |
| 共用主動及被動技能 | 48 | 432 |
| 怪物技能 | 351 | 351 |
| 生肖旅伴能力 | 32 | 32 |
| 靈獸技能 | 24 | 24 |
| 技能合計 | 473 | 857 |
| 普攻：九職業、231 種怪物身份、12 種靈獸形態 | 252 | 252 |
| 含普攻合計 | 725 | 1,109 |

舊制 27 招排除後，技能定義由 500 筆變為 473 筆。怪物數量依程式身份計算；同名怪物在不同技能庫中可能具有不同 ID。旅伴金幣／經驗能力使用收益提示特效，不當作傷害技能。

## 生成與預覽

使用 `image_gen` 自行生成 12 類透明來源圖集：聖光、法陣、火焰、寒冰、雷電、水流、自然、金石、空間、靈魂、命中、護佑。原圖留存在 `art-source/skill-vfx/`，標準化來源位於 `assets/battles/skill-preview/sources/`。

新版 1,109 款動畫採逐招的語意主造型、排列、動作路徑、職業施法結構與收尾編排；12 類生成紋理裁切在主造型內，用作柔光細節。設計定義為 `tools/skill-vfx-designs.cjs`，繪製器為 `js/skill-vfx-distinct-renderer.js`，由原 `js/skill-vfx-renderer.js` 委派。每款有獨立檔案與對應 ID，並非每招各呼叫一次圖像生成服務；底層紋理、幾何組件及動畫函式仍有共用。技能資料由現有正式資料表抽取，不新增戰鬥能力。

每款動畫為 16 格、每格 512 × 512，透明 WebP 圖集為 2,048 × 2,048。預覽四格為蓄勢、成形、爆發、消散。新版全部動畫約 359 MiB，單檔最大約 0.57 MiB；頁面按需載入選定動畫，清單使用 128 像素縮圖。

預覽玩家在左下、怪物在右上，可切換一至三個怪物及個別受術目標。玩家沿用既有角色繪製器；怪物沿用既有肖像，未具圖像身份的技能以山兔示範站位。怪物肖像有原背景，不是新生成的透明怪物全身素材。頁面提供搜尋、類別／擁有者／元素篩選、分頁、播放／暫停、速度、逐幀、四種底色與角色顯示開關；減少動態偏好預設暫停。

## 舊制程式清理

`js/game.js` 移除舊 `SKILLS` 表、職業 `preferredSkills` 名單、舊觸發分支、死分支及舊制必定暴擊參數引用。保留新共用主動／被動、職業機制、絕招、裝備元素回合與旅伴回合入口。

`normalizeSharedSkillPlayer` 保持原樣，`player.skill` 繼續鏡像第一個共用技能 ID。已選有效技能與其他進度保留；已淘汰舊名稱仍按既有補足規則轉成三個有效技能，不新增破壞性存檔遷移。修改前基準保留在忽略目錄 `.project/backups/skill-vfx-20261003/`。

## 首次交付與舊制清理驗證

| 驗證 | 結果 | 證據 |
|---|---|---|
| JavaScript 語法 | 通過 | `node --check js/game.js`，另檢查新增預覽與繪製器 |
| 舊引用、正規化、九職業 × 24 主動技能及原始基準比較 | 911 項通過 | `tests/test-pixel-skill-cleanup.cjs`，比較 8 回合輸出與玩家技能狀態 |
| 新角色、目前格式與舊單技能讀存、成功重置 | 20 項通過 | `tmp/skill-vfx-qa/save-compatibility.json` |
| 九欄存檔核心 | 38 項通過 | `tests/test-pixel-save-slots.cjs` |
| 旅伴／靈獸核心 | 54／58 項通過 | 對應既有 core tests |
| 桌機、手機直橫版野外戰鬥、讀檔及勝敗結算 | 36 項通過 | `tmp/battle-qa/results.json` |
| 九職業實際創角、遭遇與原戰鬥流程 | 31 項通過 | `tmp/battle-qa/compatibility.json` |
| 全量圖集、對應、透明度、尺寸、唯一雜湊、縮圖及來源 | 5,193 項通過 | `tmp/skill-vfx-qa/assets.json` |
| 17,744 格畫格邊界與可見像素 | 0 個違規 | `tmp/skill-vfx-qa/raster-report.final.json`；畫格邊緣 alpha ≤ 8 |
| 預覽桌機 1440×1000、手機 390×844、橫版 844×390 | 53 項通過 | `tmp/skill-vfx-qa/browser.json`，含載入失敗與減少動態測試 |

桌機與手機截圖位於 `tmp/skill-vfx-qa/desktop.png`、`mobile.png`、`mobile-landscape.png`。手機驗證是瀏覽器觸控模擬，實體手機未測試。瀏覽器測試使用隔離存檔，未改動使用者正在使用的瀏覽器進度；「目前存檔」證據指目前格式測試資料，不代表驗證了使用者所有真實角色槽位。

本表與下一節記錄首次交付及線條修正階段；重用的報告與截圖路徑會指向最新版，現在的驗證數字以末節為準。完整視覺風格仍需使用者逐招審閱，圖集唯一雜湊不代表每招都具有完全不同的底層美術語彙。正式戰鬥尚未引用任何新預覽圖集，未 commit、push 或部署，未修改 Idle-RPG。

## 2026-10-03 斬擊線條修正

斬擊類原本將生成的能量主體與四條等寬橢圓弧線疊加；部分造型另有地面法陣，輪廓走向不一致。現已移除弧刃斬擊、重刃劈落、多段交錯、爪痕撕裂、迴旋流線的外加輪廓線及底環，保留生成素材主體與粒子，並混合相鄰來源畫格，平滑紋理切換。共重新輸出 151 款動畫、2,416 畫格及對應縮圖；技能資料、傷害、冷卻和正式戰鬥程式未變更。

修正後全量素材 5,193 項、桌機與手機預覽 53 項重新通過。151 款輸出無透明邊界違規、無重複圖集，證據在 `tmp/skill-vfx-qa/line-cleanup-raster.json`；其餘 22 種造型的 88 個代表畫格與修改前逐像素相同，證據在 `tmp/skill-vfx-qa/line-cleanup-unaffected.json`。最終全量圖集雜湊已更新至 `raster-report.final.json`。外加線條的四格前後比對為 `tmp/skill-vfx-qa/line-cleanup-final.png`，預覽截圖及主動技能總覽已更新。

## 2026-10-03 逐招造型差異重製

因共用素材的旋轉、數量及顏色變化不足以辨識技能，重新設計全部 1,109 款主體與編排。破軍劍訣用飛劍破盾、開山斬用重斧山岳、追魂刺用光槍螺旋、寒霜封脈用冰晶合圍、驚雷訣用縱列雷枝、回春術用繁花與氣血心凝聚。九職業共用技能的版本另有護盾側翼、重擊傾斜、影分身、陰陽雙身、城壁底座、飛劍隊列、鎖鏈束陣、晶位環列及雲翼承托等結構。

725 個定義的主造型／排列／動作群組亦去重：不能只靠小型徽記、收尾碎片、種子、色彩、角度或尺寸宣稱不同。相近外輪廓的符號採同一比較群組。怪物及靈獸的共用身份大徽記已移除，避免蓋住技能主體；反傷、吸髓、鐮斬、吐息、復生等近似項依實際技能名稱另行調整。靈獸護盾的預覽目標改為玩家，僅修正預覽對應資料。

新增四招並排頁，可選同元素、同技能四職業、怪物、被動及靈獸組合，也可獨立更換任一招。提供同步慢放、逐幀與去色輪廓；桌機四欄，手機依寬度改為兩欄或單欄。頁面不載入正式戰鬥與存檔模組。

本版驗證以 `assets.json`、`raster-report.final.json`、`distinctness.json`、`browser.json`、`compare-browser.json` 為準；舊制、保存、九職業戰鬥的既有通過紀錄屬首次交付，此次沒有重跑那些未改動的正式戰鬥流程。

輸出器的 Canvas shadow 在旋轉後的消散畫格會留下極淡的整張底色；已改為沿同一主體輪廓的有界柔光。原始及輸出畫格均檢查透明度，另加入天火龍「減傷」第 16 格四角的回歸檢查。所有 17,744 畫格的邊界 alpha 為 0，四個 16×16 角落亦全為 0，證據在 `tmp/skill-vfx-qa/distinct-framing.json`。本版全部沿用原尺寸。

| 本版驗證 | 結果 | 證據 |
|---|---|---|
| 全量圖集、透明度、對應、唯一雜湊、縮圖與來源 | 5,199 項通過 | `tests/test-skill-vfx-assets.cjs` / `assets.json` |
| 逐招設計、九職業結構與去色輪廓 | 2,270 項通過；614,386 組比較；最高重疊 0.8322，無超過 0.84 的組合 | `tests/test-skill-vfx-distinctness.cjs` / `distinctness.json` |
| 全量輸出與畫格邊界 | 1,109 圖集、17,744 格；0 違規、0 重複 | `raster-report.final.json` |
| 桌機、手機直橫版逐招預覽 | 53 項通過 | `tests/test-skill-vfx-preview.cjs` / `browser.json` |
| 桌機、手機直橫版四招並排 | 71 項通過 | `tests/test-skill-vfx-compare.cjs` / `compare-browser.json` |

本版修改範圍：逐招設計 `tools/skill-vfx-designs.cjs`、繪圖器 `js/skill-vfx-distinct-renderer.js` 及 `js/skill-vfx-renderer.js`；清單建立器 `tools/build-skill-vfx-catalog.cjs`、輸出器 `tools/render-skill-vfx.cjs`、留白檢查 `tools/fit-skill-vfx.cjs` 與 `tools/skill-vfx-framing.json`；預覽 `tools/skill-vfx-preview.html`、`js/skill-vfx-preview.js`；並排頁 `tools/skill-vfx-compare.html`、`css/skill-vfx-compare.css`、`js/skill-vfx-compare.js`；素材、縮圖、catalog、designs、總覽、README、技能清單、本文件及相關測試。

輪廓檢查取第 4、9、13 畫格，縮至 48×48，以 alpha > 75 的可見輪廓作三階段 Jaccard 比較，排除顏色。全部 1,109 款兩兩比較共 614,386 組；相似門檻預先設為 0.84。這是近似輪廓篩查，不是人眼美術驗收，也不能據此宣稱所有人都能立即分辨每招。

修改前完整動畫、縮圖與程式備份位於 `.project/backups/skill-vfx-distinct-20261003-211726-499/`。四招截圖為 `tmp/skill-vfx-qa/compare-desktop.png`、`compare-mobile.png`、`compare-mobile-landscape.png`。正式戰鬥、技能傷害、冷卻、存檔及玩家進度沒有修改；尚待使用者審閱視覺，沒有接入正式戰鬥。
