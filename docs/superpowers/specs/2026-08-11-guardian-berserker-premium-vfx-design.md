# 護法真君與狂戰真君 Premium 戰鬥特效設計

## 目標

延續劍仙真君已驗收的 authored alpha atlas + Godot 編舞 + browser lifecycle 管線，完成護法真君與狂戰真君的第一批角色特效。每個角色各有普攻、主動絕招、被動 enter/loop/exit；視覺主體、剪影、色彩、節奏與粒子語彙均不得互相重複，也不得只將劍仙素材換色。

本批只改視覺事件與資產，不改傷害、暴擊、護盾量、buff 時長、絕招蓄力、存檔或 RNG。

## 共通品質標準

- 1024×1024 Godot 工作尺寸，Lanczos 輸出 512×512 RGBA PNG。
- Authored alpha atlas 是主視覺；所有 Line2D／Polygon2D 程序 scaffold 的祖先相乘後有效 alpha 必須 ≤ 0.05。
- 普攻規模最小、主動絕招最大、被動 loop 最安靜但在 512px 與手機戰場仍可讀。
- 每個序列首尾均不得空白；loop 不輸出重複終點幀。
- 被動使用 keyed `enter → loop → exit` lifecycle；刷新沿用同一 handle，到期或戰鬥清理才退出。
- Premium asset 失敗依序 fallback 至指定 common PNG，再 fallback CSS burst，並使用去重 warning。
- 桌機與手機不得遮住玩家 HP、敵方技能、傷害文字或超出戰場。

## 護法真君

### 角色簽名

- Character ID：`guardian_true_lord`
- 核心色：深青玉、古金、玄武黑、少量珍珠白。
- Motif：玄武龜甲、厚重圓盾、四方鎮界印、不規則岩金甲片。
- 動態節奏：沉穩、先蓄壓再釋放；禁止輕快劍弧、雷柱、血焰。
- Seed：固定整數，所有 atlas region、碎片位置與 seek 結果可重現。

### 普攻：玄甲盾震

- Effect ID：`black_tortoise_bash`
- 建議 26 幀、0.78 秒、directional。
- 0.00–0.20：盾面玄武紋由暗轉亮，短距離前壓。
- 0.18–0.48：厚重青金盾影撞擊，形成非正圓的扇形壓力波。
- 0.42–0.72：岩金甲屑向外迸散，中心留下短暫白金鈍擊核。
- 0.68–1.00：碎片下沉熄滅，不留持續 aura。
- 主體必須是盾影與鈍擊，不得呈現刀刃或長條劍氣。

### 主動絕招：玄武鎮界

- Effect ID：`guardian_domain`
- 對應現有職業絕招 `guardian_domain / 玄武鎮界`。
- 建議 48 幀、1.60 秒、非 directional。
- 0.00–0.28：四角鎮界印依序點亮，地面升起玄武背甲紋理。
- 0.22–0.50：巨型半透明玄武法盾由上方壓下，內部有玉質折射與古金銘文。
- 0.44–0.68：落地產生兩層不同速度的厚重鎮壓波與岩屑衝擊。
- 0.62–0.82：中央白金壓力核收束，四角鎖鏈光紋短暫固定。
- 0.78–1.00：法盾化為沉降的龜甲碎片與青黑霧光。
- 規模與亮度必須顯著高於玄甲盾震，但不得使用規則同心圓作為主要畫面。

### 被動：護體真訣

- Effect ID：`guardian_aegis`
- 對應現有職業機制 `guardian_aegis / 護體真訣`。
- `enter`：26 幀、0.86 秒。八至十二片非均勻龜甲從四周向玩家組合；古金護印由斷線寫成完整紋樣。
- `loop`：40 幀、1.32 秒。甲片沿錯位橢圓軌跡緩慢呼吸；中心保持透明，亮度預算 ≤ 主動絕招峰值 42%。首尾 seek 指紋一致。
- `exit`：22 幀、0.72 秒。護印先出現裂痕，再由外向內崩落、下沉並熄滅。
- Loop 必須保持整個 buff 期間可見，但不得覆蓋 HP 或敵方技能。

## 狂戰真君

### 角色簽名

- Character ID：`berserker_true_lord`
- 核心色：猩紅、深血黑、燒灼橙、白熱刃芯。
- Motif：交叉雙刃、撕裂傷痕、血焰、破碎戰紋、飛散黑灰。
- 動態節奏：迅猛、前傾、連續加速；禁止盾面、龜甲、青玉與規則法陣。
- Seed：固定整數，與護法、劍仙 seed 不同。

### 普攻：血刃交斬

- Effect ID：`blood_cross_slash`
- 建議 22 幀、0.64 秒、directional。
- 0.00–0.14：第一刃以暗紅細痕預示方向。
- 0.12–0.36：兩道不同曲率的赤黑刀痕交叉撕開，刃芯短暫白熱。
- 0.30–0.56：交點爆出小型血焰、金屬碎火與黑色撕裂邊。
- 0.52–1.00：刀痕快速斷裂成餘燼，不留下護盾或法陣。
- 不得使用劍仙的青金水墨筆鋒或三筆同向劍弧。

### 主動絕招：破天狂斬

- Effect ID：`berserker_cleave`
- 對應現有職業絕招 `berserker_cleave / 破天狂斬`。
- 建議 44 幀、1.46 秒、directional。
- 0.00–0.22：地面血紋逆流，雙刃殘影向中心蓄勢。
- 0.18–0.46：巨大猩紅裂空斬由下向上撕裂戰場，輪廓不對稱且帶黑色破口。
- 0.38–0.62：第二道較窄白熱刃芯穿過主裂縫，形成爆發峰值。
- 0.54–0.78：裂縫噴出血焰、熔紅碎片與高速黑灰，產生延遲衝擊。
- 0.74–1.00：裂空傷痕向兩側崩散並冷卻成暗紅餘燼。
- 必須比血刃交斬更高、更寬、更密，不能只是放大普攻 atlas。

### 被動：浴血狂意

- Effect ID：`berserker_blood_rage`
- 對應現有職業機制 `berserker_blood / 浴血狂意`，並可映射既有低生命 buff。
- `enter`：22 幀、0.72 秒。血氣由腳下與四周逆流到角色，破碎戰紋逐段點燃。
- `loop`：32 幀、1.06 秒。兩股不對稱血焰脈動，黑色撕裂紋隨呼吸收縮；亮度預算 ≤ 主動絕招峰值 42%。首尾 seek 指紋一致。
- `exit`：20 幀、0.66 秒。血焰突然內縮，戰紋熄滅並化為向下飄落的黑灰。
- Loop 必須與護法的穩定甲片軌跡完全不同，呈現危險、不穩定、快速脈動。

## 素材策略

- 每角色建立一張或多張獨立 authored alpha atlas；不得共用劍仙、護法、狂戰的主視覺 cell。
- 護法 atlas：玄武盾、龜甲片、鎮界印、岩金碎屑、玉質壓力波、裂甲消散。
- 狂戰 atlas：雙刃痕、巨大裂空斬、血焰、熔紅碎片、黑灰餘燼、破碎戰紋。
- 使用實際 `Texture2D.get_size()` 動態切 atlas，不硬編 cell 尺寸。
- 原始生成圖非破壞保存；專案使用經驗證透明角與 alpha coverage 的 RGBA sibling。

## Catalog、Manifest 與 Browser 映射

- `CharacterVfxCatalog` 新增兩個唯一 signature。
- `SkillVfxCatalog` 新增十個 export entries：兩個普攻、兩個主動、兩套被動各三 phase；加上既有劍仙五個後 manifest 共十五個 premium entries。
- Canonical path：`characters/<character-id>/<effect-id>/<phase>`。
- `CombatVfxRouter` 依現有職業名稱、職業絕招 ID 與機制／buff 來源映射；未知角色或技能沿用 legacy fallback。
- 普攻每次成功命中都可觸發角色專屬普攻；暴擊只保留原本 `kind: crit` 差異，不切換成另一套角色技能。
- 主動絕招只在真實成功施放後播放；被動不修改原始 duration。

## 驗收與測試

- Catalog：角色 seed、motif、trail profile、effect ID、path 與 phase 唯一，禁止跨角色重複。
- Godot composer：所有效果 layer、seek、mirroring、loop seam、亮度預算與程序幾何有效 alpha 上限。
- Export：十個新序列逐幀檢查 exact count、512×512 RGBA、非空 alpha、透明四角與 loop 首尾不同。
- Browser：護法與狂戰的普攻、絕招、被動 enter/loop/exit 皆從真實 production mapping 可達。
- Race：pending enter/loop/exit、stop→clear、快速 remove→re-add 不得 late mount。
- QA：1440×900 與 390×844；dark/light/checker 背景；零 console/network error、零 overflow、clear 後零 node/RAF/timer growth。
- 視覺：authored atlas 主導，所有 Line2D／Polygon2D 有效 alpha 在所有 phase/progress 均 ≤ 0.05。

## 本批不包含

- 影殺、道法、鐵壁、鏈甲、靈智、雲霄真君。
- 怪物專屬特效。
- 音效、鏡頭震動、傷害數值或戰鬥平衡修改。
