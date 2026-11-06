# 鐵壁、鏈甲、靈智、雲霄真君高階戰鬥特效設計

## 目標

為剩餘四個職業製作可直接進入正式遊戲的 Godot 高階戰鬥特效。每個角色均有獨立的普攻、職業絕招與被動視覺語彙；所有持續特效只跟隨既有戰鬥狀態，不新增或改變傷害、治療、護盾、冷卻、機率、存檔或回合規則。

本批完成後，premium character VFX 將由目前 25 個 export entries 增至 45 個；每角固定 5 個 entries：normal/main、active/main、passive/enter、passive/loop、passive/exit。

## 共通品質規格

- 每角使用一張獨立 4×2 authored alpha atlas；不得重用其他角色 atlas、主構圖或 signature fingerprint。
- Godot 以 1024×1024 合成，輸出 512×512 RGBA PNG；四角透明、不得有黑色 matte、不得有空白輸出幀。
- authored `AtlasTexture` / `Sprite2D` 必須是畫面主體；`Line2D`、`Polygon2D`、規則圓環與程序幾何只准作低透明輔助，runtime effective alpha 上限沿用既有 0.05 contract。
- 普攻短、集中、易讀；絕招更大、更密、更有多段節奏；被動 enter 清楚建立狀態、loop 克制且不遮角色、exit 明確收束。
- 四角彼此及既有劍仙、護法、狂戰、影殺、道法特效，在 atlas decoded hash、色盤、輪廓、運動方向與代表幀 fingerprint 上皆不得重複。
- 不降低既有 browser 可見度、合成差異、HUD 避讓、生命週期或輸出完整性門檻來取得假綠。

## 角色設計

### 鐵壁真君 `bulwark_true_lord`

視覺語彙：玄鐵城牆、熔金鉚釘、沉重岩層與向下壓實的衝擊。主色為鐵黑與暗赭，次色熔金，亮點為灼白金；禁止使用護法真君的青玉碎片、金色符環或龜甲構圖。

- 普攻 `iron_rampart_crush/main`：重甲壁面前推後下砸，單次厚重震波；不得像劍弧或鏈條抽擊。
- 絕招 `bulwark_immortal/main`：三層玄鐵城牆依序咬合，熔金裂紋封閉並完成一次淨化脈衝；高潮明顯大於普攻。
- 被動 `bulwark_stillness/enter|loop|exit`：對應「不動如山」實際治療 proc。production 只在 `afterAction` 真正產生 `heal > 0` 時播放一次 enter 式脈衝，不建立虛構 loop。catalog 仍保留三 phase 供工作坊與合約驗證；`loop` 表現極低亮度岩層呼吸，`exit` 為金縫熄滅。
- 絕招產生的三次減傷狀態另以既有 lifecycle controller 顯示：絕招主動畫播完後進入同角色的 restrained defensive loop，真實 hits 用盡或戰鬥邊界時 exit/clear；不可改變 hits。

### 鏈甲真君 `chain_true_lord`

視覺語彙：銀黑鍛鏈、赤銅鎖扣、拉力火星與不對稱反向牽引。主色冷銀黑，次色赤銅，亮點冰白；禁止使用規則同心環或鐵壁的整面城牆。

- 普攻 `chain_hook_reversal/main`：一條主鏈斜向甩出、勾住後急拉回，尾端留下少量赤銅火星。
- 絕招 `chain_array/main`：三組不同方向的鎖鏈先封位，再向中心反拉並形成一次反擊爆點；三段受擊語義必須可辨。
- 被動 `chain_guard/enter|loop|exit`：僅在 `incomingHit` 的 20% 真實 proc 且新增護盾量大於零時 enter；同 source 護盾增加時刷新同 stable key，護盾吸收到零時 exit。loop 為鬆緊交替的偏心鏈網，不得整圈封死角色。
- `chain_array` 的三次 counter stance 依真實剩餘 hits 維持獨立 stable key；消耗完或戰鬥邊界才退場，不與 `chain_guard` 護盾 key 混用。

### 靈智真君 `sage_true_lord`

視覺語彙：靛藍星盤、象牙算籌、紫色推演軌跡與錯位的多層天機頁。主色深靛藍，次色象牙白，亮點紫晶；禁止使用道法真君的五行彩色碎符與陰陽雙流。

- 普攻 `sage_star_calculation/main`：三枚不等長算籌先後定位，單一路徑星光穿透目標；輪廓不可像飛劍或符籙爆散。
- 絕招 `sage_revelation/main`：多層天機頁錯位展開、冷卻刻度逆轉，再由紫晶星核完成頓悟脈衝；有主動技能與無主動技能兩條既有 gameplay 分支共用同一主動畫，不改命令結果。
- 被動 `sage_deduction/enter|loop|exit`：只有 `activeSkillCast` 真正回傳 `reduceSkillCooldown` 時播放一次 enter 推演脈衝；三行動內未再次觸發不代表存在 gameplay buff，因此不得常駐 loop。
- 絕招產生的 `nextActiveSkillMultiplier` 以同角色的預知狀態 lifecycle 顯示，從真實 buff 建立／刷新持續到下一次主動技能實際消耗或戰鬥清除；loop 為低亮度偏心星盤，exit 為刻度被抽回星核。

### 雲霄真君 `cloud_true_lord`

視覺語彙：青白雲海、層疊天幕、細金天際線與少量天青雷光。主色雲青白，次色深天青，亮點細金；禁止使用雷劫的紫雷柱、玉盾碎片或完整規則圓罩。

- 普攻 `cloud_edge_descent/main`：壓縮雲刃由上斜降，命中後散成兩層薄霧，不使用劍仙筆鋒。
- 絕招 `cloud_canopy/main`：三層不規則雲幕由遠至近合攏，細金天際線封頂並留下破盾反擊伏筆；不得是單一透明圓罩。
- 被動 `cloud_aegis/enter|loop|exit`：battle start 真正建立護盾時 enter，護盾存在期間 loop，破裂時 exit；第六次有效行動後真實再生成功時重新 enter。同 stable key 不重複掛載，source shield 歸零即停止。
- `cloud_canopy` 護盾使用獨立 stable key，破裂時先 exit，再播放既有 on-break damage 對應的一次天幕反震；不與 `cloud_aegis` 的一次再生旗標混用。

## Catalog、Godot 與輸出

- `CharacterVfxCatalog` 新增四個 character signatures、normal/active/passive metadata、fallback 與 canonical IDs。
- `SkillVfxCatalog` 新增 20 個 premium export entries；canonical path 固定為 `characters/<character-id>/<effect-id>/<phase>`。
- 每角 choreography 使用獨立 helper，公開介面沿用 `supports/build/seek`；`PremiumCharacterEffect` 只增加明確 dispatch 與必要 host adapters，不重構既有五角 helper。
- Atlas source 必須是 exact-black matte，alpha sibling 必須保留柔邊；八格皆有有效 authored coverage、透明 gutter、互異 decoded RGBA hash。
- Exporter、manifest、工作坊與 selector 由 catalog 派生數量，禁止再新增硬編碼 25/32 等舊總數。
- 正式 premium export 完成後逐張稽核 45 entries 的所有 PNG，並證明既有 744 PNG byte-identical。

## 真實戰鬥資料流

- 普攻只在真實命中成功路徑觸發；沿用現有 critical metadata，不因 VFX 額外擲骰。
- 絕招只在 `resolveUltimate` 真正回傳 commands 並消耗 gauge 的成功路徑觸發。
- 鐵壁 heal、鏈甲 shield、靈智 cooldown reduction、雲霄 shield／regeneration 全由 `resolveClassEvent` 的真實非空結果觸發。
- 持續狀態由既有 class runtime、class shield、incoming reduction、counter stance 或 next-active multiplier 的實際新增、刷新、消耗、破裂與 battle boundary 驅動；VFX 不寫入 gameplay state。
- Resume 只重建存檔中仍有效的 lifecycle，每個 stable key 恰一個 handle；surrender、defeat、cancel、enemy replacement 與 clear 都必須取消 pending preload、DOM、RAF、timer 及 late fallback。
- Premium manifest/image/mount 失敗時走既有 common fallback 並 reason-deduped warning；取消不視為資產失敗，不得 late-mount CSS fallback。

## 驗證與完成條件

- TDD：catalog、atlas、四個 choreography、export、router/player/game wiring 與 browser QA 均先有可重現 RED，再做最小 GREEN。
- Godot：完整 non-capture 與 OpenGL3 capture suite 必須 fail-fast；45 entries 全數可匯出，所有 PNG 為 512×512 RGBA、非空 alpha、四角透明、opaque-black matte 為零。
- 視覺：每個 normal、active、passive enter/loop/exit 至少各檢視一張原尺寸代表幀；四角 signature 與既有五角 decoded fingerprints 全異，authored texture 主導。
- Browser：桌機與手機均透過 public `window.playCombatVfx` 及真實 gameplay path 驗證四角 normal、active、passive；深色、淺色、checker 三背景皆做 before/with-VFX pixel delta。
- Layout：VFX 完整位於 arena，不遮 HP／技能 HUD，不被角色壓住；涵蓋現有 responsive viewports 與 portrait→landscape→portrait live resize。
- Lifecycle：每個持續狀態至少 10 次 start/refresh/stop/clear 壓力測試，最後 nodes、RAF、timers、pending handles 回到 baseline；另驗證 manifest/image pending race 與 resume。
- Network/runtime：page error、console error、request failure、HTTP 4xx/5xx 與 VFX asset failure皆為零；localhost QA server 結束後 port 關閉。

## 範圍限制與風險

- 不調整戰鬥數值、proc 機率、ultimate gauge、狀態持續次數、存檔 schema 或敵人特效。
- 不清理目前工作樹中的 `.superpowers/sdd/progress.md`、既有 tmp 證據、backup 或其他使用者變更。
- 四角同批增加 20 sequences，主要風險是 catalog 硬編碼總數、輸出時間、持續狀態 race 與視覺趨同；以 catalog-derived contracts、分角 focused capture、舊資產 hash freeze 與最終 browser QA 控制。
