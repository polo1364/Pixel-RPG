# 影殺真君與道法真君高品質戰鬥特效設計

## 目標

沿用既有 authored alpha atlas、Godot 編排、PNG 序列匯出與瀏覽器生命週期管線，完成影殺真君與道法真君的普攻、主動技能與被動特效。兩名角色必須具有獨立且不與劍仙、護法、狂戰重複的視覺語彙，同時保持戰鬥數值、技能規則、RNG、存檔格式及既有 UI 契約不變。

## 共通品質標準

- 以 1024×1024 Godot 畫面編排，匯出為 512×512 RGBA PNG。
- Authored alpha atlas 必須是主視覺；程序 Line2D／Polygon2D 僅能作低透明度輔助，不得以簡單圓圈或幾何圖形充數。
- 普攻、主動技能與被動的構圖、節奏與色彩必須可明確區分。
- 每名角色使用獨立 atlas；影殺、道法及既有三類角色的 decoded RGBA 必須不同。
- 特效必須保持透明角、無黑底、無空白匯出影格，且 loop 首尾不能使用完全相同的 PNG 資料。
- 瀏覽器播放時須位於戰鬥 arena 內、避開 HP 與技能 HUD，支援桌機、手機、resize 與 orientation change。

## 影殺真君

### 角色語彙

- Character ID：`assassin_true_lord`
- 核心色：墨紫、冷黑、銀白，處決段落少量深紅。
- 造型語彙：錯位殘像、窄刃寒光、斷續影痕、瞬間消失與再現。
- 動態節奏：高速、短促、不對稱；避免護法的厚重領域、狂戰的大面積血焰及劍仙的青金筆鋒。

### 普攻：影刃瞬襲

- Effect ID：`shadow_blade_dash`
- Phase：`main`
- 約 0.45 秒，建議 20–24 frames。
- 起手留下低亮度墨影，主體向前瞬移；銀白斜刃於命中點短暫爆發，隨後以碎影收尾。
- 主視覺保持窄而快，不使用大型圓環。

### 主動技能：無影絕殺

- Effect ID：`assassin_execution`
- Phase：`main`
- 約 0.9 秒，建議 40–48 frames。
- 三段攻擊須對應真實三次傷害指令：第一段橫切、第二段逆向穿刺、第三段深紅處決裂痕。
- 三段各有獨立方向、殘像位置與峰值，第三段最強但不遮蔽 HUD。

### 被動：追影步

- Effect ID：`assassin_step`
- Catalog 保留 `enter / loop / exit` 三 phase，以維持工作坊與匯出結構一致。
- 正式戰鬥僅在每次行動首次暴擊成功取得 `gaugeGain: 8` 時播放一次性 proc，不啟動常駐 loop。
- Proc 由短暫墨影分離、冷白腳步閃光與迅速收束構成；同一行動後續暴擊不得重播。
- Catalog 的 loop 僅供預覽與素材驗證，不得接入 production lifecycle。

## 道法真君

### 角色語彙

- Character ID：`tao_true_lord`
- 核心色：青綠、暖金、象牙白。
- 造型語彙：陰陽雙魚、五行符籙、呼吸式氣流、圓融收束。
- 動態節奏：平衡、連續、由外而內；避免影殺的斷裂高速節奏與既有角色的雷、劍、血、玄武語彙。

### 普攻：兩儀法印

- Effect ID：`tao_duality_seal`
- Phase：`main`
- 約 0.55 秒，建議 24–28 frames。
- 青金雙魚流光交會，形成短暫法印後壓縮為一道術法衝擊。
- 法印採 authored brush texture，不以規則圓圈作主體。

### 主動技能：萬法歸一

- Effect ID：`tao_unity`
- Phase：`main`
- 約 1 秒，建議 46–52 frames。
- 五行符籙依序點亮，匯聚陰陽核心，完成淨化與三項屬性強化的視覺敘事。
- 最終釋放為青金氣流而非爆炸，維持道法角色的沉穩感。

### 被動：道法自然

- Effect ID：`tao_balance`
- `enter`：淡金符籙與青白氣流展開。
- `loop`：低亮度陰陽氣流持續環繞角色，亮度遵守既有 persistent output budget。
- `exit`：符籙逆向收束並淡出。
- 因真實機制在 `recalculate` 時提供常駐攻、防、速倍率，被動於 class combat 初始化時啟動；續戰恢復時重建顯示，戰鬥結束、換敵或取消時清除。
- 顯示生命週期不得修改或新增任何戰鬥狀態欄位。

## Catalog、匯出與路由

- `CharacterVfxCatalog` 新增兩名角色的 normal、active、passive metadata，保留既有 signature 與 fallback 行為。
- `SkillVfxCatalog` 新增 10 個 premium export entries，每名角色各 5 個 phase entry。
- Canonical path：`characters/<character-id>/<effect-id>/<phase>`。
- `CombatVfxRouter` 從真實 class mechanic／ultimate metadata 路由，不以顯示名稱猜測。
- 普攻每次命中皆走角色專屬 normal；主動技能只在真實 class ultimate 成功執行時播放。
- 影殺被動只在首次暴擊真正回傳 gauge gain 時播放；道法被動使用既有 keyed persistent lifecycle。
- Premium asset 缺失時保留既有 fallback 與 reason-deduped warning，不得靜默失敗。

## 驗證

- Catalog：角色 ID、effect ID、phase、seed、motif、frame count、duration、path 均完整且唯一。
- Godot：兩名角色各自 helper 支援 build／seek，所有 phase/progress 無空白影格；程序幾何有效 alpha 不超過既有上限。
- Export：精確計數、512×512 RGBA、透明四角、非空 alpha、無 opaque black matte、loop seam 不相同。
- Regression：既有 Sword、Guardian、Berserker 匯出檔 hash 與數量不得改變。
- Integration：影殺首次暴擊／同回合重複暴擊、三連擊 ultimate、道法初始化／續戰／結束生命週期皆有可執行測試。
- Browser QA：桌機與手機覆蓋兩名角色的 normal、active、passive；深色、淺色、checker 背景；HUD 避讓；live resize；10 次播放後 node、RAF、timer 回到基線；console、page、network 與 HTTP errors 為零。

## 不在本次範圍

- 不調整傷害、暴擊率、行動條增益、屬性倍率、技能持續回合或 ultimate gauge。
- 不修改存檔 schema、角色資料結構或既有角色素材。
- 不處理怪物特效；怪物將在所有角色完成後另立批次。
- 不順帶重構 class combat 或 VFX player 架構。
