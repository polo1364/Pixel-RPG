# First Two Region Monster Premium VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add balanced real skills and market-quality, non-repeating normal, active, charge, and persistent VFX for all 26 monsters in Azure Foothills and Blackstone Cavern.

**Architecture:** Extend the existing `RegionMonsterCatalog`/`MonsterSkillSystem` flow with stable ID-based definitions and VFX metadata, while leaving ATB ownership and combat mutation in `game.js`. Add a separate catalog-driven Godot monster compositor using six authored regional atlases, export canonical monster PNG sequences, and route only real enemy action/state transitions through a dedicated JS monster VFX router and the existing lifecycle-safe player.

**Tech Stack:** JavaScript, Node.js VM tests, Godot 4.7 GDScript, authored RGBA atlas PNGs, JSON manifest, Playwright/Chromium browser QA.

## Global Constraints

- Scope is exactly Azure Foothills and Blackstone Cavern: 26 monsters, 44 real skills, and 26 unique normal attacks.
- Per region: eight normal monsters with one skill each, three elites with two skills each, one lieutenant with three skills, and one boss with five skills.
- Logical action count is exactly 70. Nine persistent skills expand to `enter/loop/exit`; one charge skill expands to `enter/loop/main/exit`; physical export count is exactly 91 entries.
- Use canonical paths `monsters/<region-id>/<monster-id>/<normal-or-skill-id>/<phase>`.
- Render at 1024×1024 and downsample to 512×512 RGBA with the existing Lanczos export path.
- Regional authored atlases may be shared, but all 70 logical action fingerprints must differ and no full choreography fingerprint may match any character premium entry.
- Authored atlas sprites remain visually dominant. Procedural `Line2D`/`Polygon2D` support layers keep immutable `base_alpha <= 0.049` and effective ancestor-inclusive alpha `<= 0.05`.
- Preserve all 45 character premium entries and all 1,374 character PNGs byte-for-byte.
- Do not change player skills, ATB ordering, loot, region unlocks, monster base stats, save key, or non-target dungeon/five-element monster catalogs.
- Persistent effects use real `enter -> loop -> refresh -> exit -> clear`; canceled manifest/image work may not late-mount nodes, fallbacks, RAFs, or timers.
- Back up each existing file before modifying it, preserve unrelated dirty/untracked work, and commit only task-owned paths.

---

### Task 1: Lock the 26-monster skill contract

**Files:**

- Modify: `js/monster-skills.js`
- Create: `tmp/test-first-two-region-monster-skill-catalog.js`
- Modify: `tmp/test-monster-skill-catalog.js`
- Modify: `tmp/test-monster-skill-selection.js`

**Interfaces:**

- Consumes: `RegionMonsterCatalog.getByRegion(regionId)` and existing `MonsterSkillSystem.addSkill/addMonster` conventions.
- Produces: `MonsterSkillSystem.getMonsterDefinition(monsterIdOrName)`, exact skill pools, and `skill.vfx` metadata `{ regionId, monsterId, fallbackKind, lifecycle }`.

- [ ] **Step 1: Back up owned existing files and write the failing exact roster test**

```powershell
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
Copy-Item -LiteralPath 'js/monster-skills.js' -Destination "js/monster-skills.js.bak.$stamp"
Copy-Item -LiteralPath 'tmp/test-monster-skill-catalog.js' -Destination "tmp/test-monster-skill-catalog.js.bak.$stamp"
Copy-Item -LiteralPath 'tmp/test-monster-skill-selection.js' -Destination "tmp/test-monster-skill-selection.js.bak.$stamp"
```

Create the following immutable expectation in `tmp/test-first-two-region-monster-skill-catalog.js`:

```js
const EXPECTED = Object.freeze({
  azure_foothills: Object.freeze({
    'azure-herb-hare': [['azure-herb-kick', '靈草蹬擊', 'damage', 85]],
    'azure-moss-ape': [['azure-mossstone-smash', '苔岩重砸', 'damage', 110]],
    'azure-treasure-rat': [['azure-shadow-pounce', '迅影撲咬', 'damage', 90]],
    'azure-vine-sprite': [['azure-vine-snare', '青藤纏足', 'playerDebuff', 12]],
    'azure-bandit-scout': [['azure-ambush-cleave', '伏徑斬', 'damage', 110]],
    'azure-bandit-archer': [['azure-cloudpiercer-arrow', '穿雲箭', 'damage', 105]],
    'azure-iron-wolf': [['azure-ironmane-rend', '鐵鬃撕裂', 'dotPlayer', 7]],
    'azure-spirit-borer': [['azure-vein-spit', '靈脈蝕液', 'playerDebuff', 8]],
    'azure-cliff-guard': [
      ['azure-clifffall-crush', '斷崖墜擊', 'damage', 135],
      ['azure-cliff-bulwark', '崖壁護陣', 'enemyShield', 16],
    ],
    'azure-blackwind-swordsman': [
      ['azure-blackwind-flash', '黑風瞬斬', 'damage', 140],
      ['azure-gale-cleave', '罡風橫斬', 'damage', 130],
    ],
    'azure-ancient-pine-spirit': [
      ['azure-pineroot-prison', '古根盤鎖', 'playerDebuff', 16],
      ['azure-ancient-sap-renewal', '松髓回生', 'healEnemy', 10],
    ],
    'azure-blackwind-chief': [
      ['azure-chief-blade-raid', '寨主奔襲', 'damage', 145],
      ['azure-bandit-volley', '黑風箭雨', 'damage', 125],
      ['azure-blackwind-rally', '聚眾戰吼', 'enemyBuff', 20],
    ],
    'azure-greenhorn-king': [
      ['azure-mountain-roar', '山君震嘯', 'playerDebuff', 16],
      ['azure-greenhorn-charge', '青角崩山', 'damage', 165],
      ['azure-ridge-barrier', '山脊靈障', 'enemyShield', 22],
      ['azure-rockfall-barrage', '亂岩傾落', 'damage', 150],
      ['azure-earthpulse-renewal', '地脈復甦', 'healEnemy', 10],
    ],
  }),
  blackstone_cavern: Object.freeze({
    'blackstone-iron-beetle': [['blackstone-iron-counter', '玄鐵反震', 'counterStance', 55]],
    'blackstone-crystal-spider': [['blackstone-crystal-thread', '晶絲縛足', 'playerDebuff', 15]],
    'blackstone-shell-scorpion': [['blackstone-earthfire-sting', '地火尾針', 'dotPlayer', 8]],
    'blackstone-stone-wolf': [['blackstone-stonefang-rush', '玄牙奔襲', 'damage', 110]],
    'blackstone-ore-golem': [['blackstone-oreplate-fortification', '礦甲固化', 'enemyBuff', 20]],
    'blackstone-echo-bat': [['blackstone-resonance-shock', '岩窟震音', 'playerDebuff', 10]],
    'blackstone-obsidian-slime': [['blackstone-obsidian-splash', '黑曜濺射', 'damage', 100]],
    'blackstone-rune-construct': [['blackstone-rune-bolt', '符紋岩矢', 'damage', 115]],
    'blackstone-fault-lizard': [
      ['blackstone-fault-tail', '斷層尾擊', 'damage', 145],
      ['blackstone-rift-armor', '裂隙岩甲', 'enemyShield', 18],
    ],
    'blackstone-magnet-golem': [
      ['blackstone-magnetic-crush', '磁岩壓碎', 'damage', 140],
      ['blackstone-weapon-pull', '磁極牽引', 'gaugeModifier', 18],
    ],
    'blackstone-cavern-warden': [
      ['blackstone-rune-thunder', '洞府符雷', 'damage', 150],
      ['blackstone-seal-prison', '禁制石牢', 'playerDebuff', 1],
    ],
    'blackstone-shell-king': [
      ['blackstone-shell-ram', '玄甲衝城', 'damage', 155],
      ['blackstone-obsidian-rebound', '黑曜反擊', 'counterStance', 70],
      ['blackstone-strata-ward', '地層護壁', 'enemyShield', 20],
    ],
    'blackstone-vein-dragon': [
      ['blackstone-vein-roar', '地脈龍嘯', 'damage', 165],
      ['blackstone-crystal-dragon-charge', '晶龍蓄崩', 'charge', 190],
      ['blackstone-deepvein-armor', '深脈晶甲', 'enemyShield', 24],
      ['blackstone-geomagnetic-prison', '地磁禁域', 'playerDebuff', 20],
      ['blackstone-core-regeneration', '龍核再生', 'healEnemy', 12],
    ],
  }),
});
```

Assert 13 monsters per region, skill counts `[1×8, 2×3, 3×1, 5×1]`, 44 unique skill IDs, every multi-skill pool contains a direct attack, fixed single-skill tactical monsters remain legal, and only `blackstone-crystal-dragon-charge` is interruptible charge.

- [ ] **Step 2: Run RED**

```powershell
node tmp/test-first-two-region-monster-skill-catalog.js
```

Expected: exit 1 naming `azure-herb-hare` as missing.

- [ ] **Step 3: Add an ID-indexed region registration path without deleting legacy names**

Extend stored skills and monster definitions with the following exact fields:

```js
vfx: Object.freeze(Object.assign({
  regionId: '', monsterId: '', fallbackKind: 'hit', lifecycle: false
}, skill.vfx || {})),

// in stored monster definition
monsterId: definition.monsterId || definition.name,
regionId: definition.regionId || '',
```

Add `definitionsById`, make `getMonsterDefinition(value)` check ID first and name second, and register the exact `EXPECTED` table. Use these overrides:

```js
const FIRST_TWO_REGION_OVERRIDES = Object.freeze({
  'azure-vine-snare': { debuffStat: 'speed', cooldown: 4 },
  'azure-ironmane-rend': { dotType: '撕裂', cooldown: 4 },
  'azure-vein-spit': { debuffStat: 'def', cooldown: 4 },
  'azure-cliff-bulwark': { cooldown: 5 },
  'azure-pineroot-prison': { debuffStat: 'speed', cooldown: 5 },
  'azure-ancient-sap-renewal': { maxUsesPerBattle: 1, cooldown: 5 },
  'azure-blackwind-rally': { cooldown: 5 },
  'azure-mountain-roar': { debuffStat: 'atk', cooldown: 4 },
  'azure-ridge-barrier': { cooldown: 5 },
  'azure-earthpulse-renewal': { maxUsesPerBattle: 1, cooldown: 6 },
  'blackstone-crystal-thread': { debuffStat: 'speed', cooldown: 4 },
  'blackstone-earthfire-sting': { dotType: '地火', cooldown: 4 },
  'blackstone-resonance-shock': { debuffStat: 'atk', cooldown: 4 },
  'blackstone-weapon-pull': { gaugeAmount: -18, cooldown: 4 },
  'blackstone-seal-prison': { hardControl: true, cooldown: 5 },
  'blackstone-crystal-dragon-charge': { interruptible: true, cooldown: 6 },
  'blackstone-geomagnetic-prison': { debuffStat: 'speed', cooldown: 5 },
  'blackstone-core-regeneration': { maxUsesPerBattle: 1, cooldown: 6 },
});
```

Map `enemyShield`, `enemyBuff`, and `counterStance` to `lifecycle:true`; map `charge` to lifecycle telegraph; choose fallback only from `hit`, `guard`, or `heal`.

- [ ] **Step 4: Run catalog/selection GREEN and commit**

```powershell
node tmp/test-first-two-region-monster-skill-catalog.js
node tmp/test-monster-skill-catalog.js
node tmp/test-monster-skill-selection.js
git add -- js/monster-skills.js tmp/test-first-two-region-monster-skill-catalog.js tmp/test-monster-skill-catalog.js tmp/test-monster-skill-selection.js
git commit -m "feat: add first two region monster skills"
```

Expected: all three commands exit 0.

---

### Task 2: Prove skill runtime, balance, save, and exact VFX transition events

**Files:**

- Modify: `js/game.js`
- Modify: `tmp/test-monster-skill-runtime.js`
- Modify: `tmp/test-monster-skill-simulation.js`
- Modify: `tmp/test-monster-skill-save-migration.js`
- Create: `tmp/test-first-two-region-monster-vfx-events.js`

**Interfaces:**

- Consumes: Task 1 `skill.vfx` and real `MonsterBattleSkillBridge.performEnemyAction` results.
- Produces: `context.onMonsterVfx(event)` where event is `{ monsterId, skillId, phase, fallbackKind, stableKey, result }`.

- [ ] **Step 1: Back up files and write RED event/lifecycle tests**

For one-shot success require exactly one `main`; for charge require `enter`, refreshable `loop`, then `main` on completion or `exit` on interruption. For `enemyShield`, `enemyBuff`, and `counterStance`, require one `enter`, same-key refresh with no duplicate start, and `exit` only when the actual shield/buff/counter ends.

```js
assert.deepStrictEqual(events.map(event => event.phase), ['enter', 'loop', 'loop', 'exit']);
assert.strictEqual(events[2].result.refresh, true);
assert.strictEqual(new Set(events.map(event => event.stableKey)).size, 1);
assert.strictEqual(JSON.stringify(playerBefore), JSON.stringify(playerAfter));
```

Add a deterministic 2,000-battle matrix. Assert normal powers `<=130`, elite direct powers `<=160`, lieutenant/boss direct power `<=210`, charge `<=230`, healing usage caps, hard-control limit, and no ATB/save-schema changes.

- [ ] **Step 2: Run RED**

```powershell
node tmp/test-first-two-region-monster-vfx-events.js
```

Expected: exit 1 because `onMonsterVfx` is never called.

- [ ] **Step 3: Add a pure event builder and call it only beside real state mutation**

Inside `createMonsterSkillBattleBridge`, add:

```js
function emitMonsterVfx(context, enemy, skill, phase, result) {
  if (typeof context.onMonsterVfx !== 'function' || !skill?.vfx) return;
  context.onMonsterVfx(Object.freeze({
    monsterId: enemy.catalogId || enemy.id || skill.vfx.monsterId,
    skillId: skill.id,
    phase: phase || 'main',
    fallbackKind: skill.vfx.fallbackKind,
    stableKey: ['monster', enemy.catalogId || enemy.id, skill.id].join(':'),
    result: Object.freeze(Object.assign({}, result || {})),
  }));
}
```

Do not add timers or shadow combat state. Emit beside the existing shield/buff/counter/charge writes and their actual removal sites (`absorbEnemySkillShield`, `finishEnemyBuffs`, counter consumption, charge complete/interrupted, battle close).

- [ ] **Step 4: Run the complete monster runtime matrix and commit**

```powershell
node tmp/test-monster-skill-runtime.js
node tmp/test-monster-skill-simulation.js
node tmp/test-monster-skill-save-migration.js
node tmp/test-first-two-region-monster-vfx-events.js
node tmp/combat-balance-matrix-v2.js
git add -- js/game.js tmp/test-monster-skill-runtime.js tmp/test-monster-skill-simulation.js tmp/test-monster-skill-save-migration.js tmp/test-first-two-region-monster-vfx-events.js
git commit -m "feat: expose real monster VFX transitions"
```

Expected: every command exits 0 and the matrix reports no budget regression.

---

### Task 3: Author six regional atlas sources

**Files:**

- Create: `godot-vfx/assets/monster_vfx/azure-fauna-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/azure-fauna-atlas_alpha.png`
- Create: `godot-vfx/assets/monster_vfx/azure-forest-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/azure-forest-atlas_alpha.png`
- Create: `godot-vfx/assets/monster_vfx/azure-command-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/azure-command-atlas_alpha.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-fauna-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-fauna-atlas_alpha.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-construct-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-construct-atlas_alpha.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-command-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/blackstone-command-atlas_alpha.png`
- Create: corresponding Godot `.import` files
- Create: `godot-vfx/tests/test_monster_vfx_atlases.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**

- Produces: six imported 4×2 `Texture2D` resources, 48 unique authored cells, exact-black source matte, transparent gutters, and hashes distinct from all character atlases.

- [ ] **Step 1: Write atlas RED contracts**

```gdscript
const MONSTER_ATLASES := [
    "azure-fauna", "azure-forest", "azure-command",
    "blackstone-fauna", "blackstone-construct", "blackstone-command",
]
```

For every source/alpha pair require: file exists, 4×2 cells, exact-black source pixels wherever alpha is zero, 32px gutters, transparent corners, each cell alpha coverage `>=5%`, 48 unique cell hashes, no match with any character atlas cell hash, and no semi-transparent black fringe using the existing eight-pixel nearest-opaque reference rule.

- [ ] **Step 2: Run RED**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd
```

Expected: exit 1 naming `azure-fauna-atlas.png` as missing.

- [ ] **Step 3: Generate exactly six 4×2 source atlases with the image generation skill**

Use one generation call per file and preserve prompt text in the task report. Required cell subjects:

```text
azure-fauna: hare kick grass arc; moss ape stone fist; rat pounce shadow; iron-wolf claw; spirit-borer acid; horn charge; beast dust burst; green spirit wake
azure-forest: irregular vine lash; pine roots; flower pollen; bark shards; sap pulse; mountain mist; leaf spiral; broken root release
azure-command: bandit blade; arrow volley; cliff slab; blackwind slash; rally pennant energy; ridge barrier; rockfall; earth pulse
blackstone-fauna: iron shell ram; crystal thread; scorpion sting; stone fang; echo shock; obsidian splash; fault tail; mineral debris
blackstone-construct: ore plate; rune bolt; magnetic crush; magnetic pull; rift armor; rune thunder; seal prison; counter rebound
blackstone-command: shell king ram; strata ward; dragon roar; crystal dragon charge; deep-vein armor; geomagnetic prison; dragon-core renewal; crystal impact
```

All cells use exact black matte, no text, no panel borders, no clipped subjects, no perfect-circle dominance, and no repeated motif.

- [ ] **Step 4: Convert matte, import, inspect original images, run GREEN, and commit**

Run the following deterministic loop for the six exact basenames:

```powershell
$atlasNames = @(
  'azure-fauna', 'azure-forest', 'azure-command',
  'blackstone-fauna', 'blackstone-construct', 'blackstone-command'
)
foreach ($atlasName in $atlasNames) {
  python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py `
    --input "godot-vfx/assets/monster_vfx/$atlasName-atlas.png" `
    --out "godot-vfx/assets/monster_vfx/$atlasName-atlas_alpha.png" `
    --key-color "#000000" --soft-matte --transparent-threshold 6 `
    --opaque-threshold 80 --edge-feather 0.25 --force
}
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --editor --headless --import --quit-after 900
```

Inspect all 12 PNGs at original detail, then:

```powershell
git add -- godot-vfx/assets/monster_vfx godot-vfx/tests/test_monster_vfx_atlases.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: add first two region monster VFX atlases"
```

---

### Task 4: Add the 91-entry Godot monster catalog and host

**Files:**

- Create: `godot-vfx/scripts/monster_vfx_catalog.gd`
- Create: `godot-vfx/scripts/premium_monster_effect.gd`
- Create: `godot-vfx/tests/test_monster_vfx_catalog.gd`
- Create: `godot-vfx/tests/test_premium_monster_effect.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**

- Produces: `MonsterVfxCatalog.get_effect(monster_id, effect_id, phase)`, `get_export_entries()`, `validate_entries(entries)`, and `PremiumMonsterEffect.configure(monster_id, effect_id, phase, mirrored)`.

- [ ] **Step 1: Write exact catalog RED**

Use Task 1’s 26 monster IDs and 44 skill IDs. Add `normal/main` for every monster. One-shot skills get `main`; these nine persistent skills get `enter/loop/exit`:

```gdscript
const PERSISTENT_SKILLS := [
    &"azure-cliff-bulwark", &"azure-blackwind-rally", &"azure-ridge-barrier",
    &"blackstone-iron-counter", &"blackstone-oreplate-fortification",
    &"blackstone-rift-armor", &"blackstone-obsidian-rebound",
    &"blackstone-strata-ward", &"blackstone-deepvein-armor",
]
```

`blackstone-crystal-dragon-charge` gets `enter/loop/main/exit`. Assert exactly 70 logical actions, 91 entries, canonical paths, unique `(monster,effect,phase)` keys, `normal` 20–26 frames, normal/elite skills 24–36, lieutenant 30–42, boss 36–52, loops 32–40, and 1024/512 dimensions.

- [ ] **Step 2: Run RED**

Expected: `monster VFX catalog must exist`.

- [ ] **Step 3: Implement catalog and isolated host**

```gdscript
class_name PremiumMonsterEffect
extends Node2D

var monster_id: StringName
var effect_id: StringName
var phase: StringName = &"main"
var progress := 0.0

func configure(new_monster_id: StringName, new_effect_id: StringName, new_phase: StringName = &"main", mirrored := false) -> void:
    _clear_composition()
    monster_id = new_monster_id
    effect_id = new_effect_id
    phase = new_phase
    var entry := MonsterVfxCatalog.get_effect(monster_id, effect_id, phase)
    assert(not entry.is_empty(), "unknown monster VFX entry")
```

Keep this host separate from `PremiumCharacterEffect`; expose the same layer helpers and immutable procedural alpha metadata, but do not add 70 branches to the character host.

- [ ] **Step 4: Run GREEN and commit**

```powershell
git add -- godot-vfx/scripts/monster_vfx_catalog.gd godot-vfx/scripts/premium_monster_effect.gd godot-vfx/tests/test_monster_vfx_catalog.gd godot-vfx/tests/test_premium_monster_effect.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: catalog first two region monster VFX"
```

---

### Task 5: Compose all Azure Foothills choreography

**Files:**

- Create: `godot-vfx/scripts/azure_monster_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_monster_effect.gd`
- Modify: `godot-vfx/tests/test_premium_monster_effect.gd`

**Interfaces:**

- Produces: `AzureMonsterVfxChoreography.supports(monster_id, effect_id)`, `build(host, atlases)`, and `seek(host, progress)` for 13 normals and 22 skills.

- [ ] **Step 1: Write RED structure, beat, uniqueness, and alpha contracts**

At progress `[0,.15,.35,.5,.7,.9,1]`, every entry must retain authored effective alpha `>=.08`. Require normal fingerprints unique across 13 monsters, all 35 logical Azure fingerprints unique, skill bbox/alpha larger than its same-monster normal at representative peak, exact separate beats for two-hit/three-hit/boss skills, persistent seam movement, and all procedural effective alpha `<=.05`.

- [ ] **Step 2: Run RED**

Expected: `Azure monster choreography helper must exist`.

- [ ] **Step 3: Implement data-driven authored choreography**

```gdscript
class_name AzureMonsterVfxChoreography
extends RefCounted

static func supports(monster_id: StringName, effect_id: StringName) -> bool:
    return MonsterVfxCatalog.has_region_effect(&"azure_foothills", monster_id, effect_id)
```

Use a frozen recipe per logical action containing atlas key, unique cell list, positions, rotations, scales, beats, colors, and role tags. Do not generate recipe values from a hash alone. Boss skills must have five visibly different silhouettes; persistent skills use the catalog phase and a closing-but-moving loop seam.

- [ ] **Step 4: Capture representative frames, inspect all 35 actions, run GREEN, and commit**

```powershell
git add -- godot-vfx/scripts/azure_monster_vfx_choreography.gd godot-vfx/scripts/premium_monster_effect.gd godot-vfx/tests/test_premium_monster_effect.gd
git commit -m "feat: compose Azure Foothills monster VFX"
```

---

### Task 6: Compose all Blackstone Cavern choreography

**Files:**

- Create: `godot-vfx/scripts/blackstone_monster_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_monster_effect.gd`
- Modify: `godot-vfx/tests/test_premium_monster_effect.gd`

**Interfaces:** Produces `supports/build/seek` for 13 normals and 22 Blackstone skills.

- [ ] **Step 1: Write RED contracts**

For all 35 Blackstone logical actions, sample progress `[0.0, 0.15, 0.35, 0.5, 0.7, 0.9, 1.0]`; require authored alpha `>=0.08`, recursive procedural `base_alpha <=0.049` and effective alpha `<=0.05`, nonempty 64px alpha bbox, action-specific beat metadata, distinct full fingerprints, and moving-but-closing persistent loop seams. Add exact charge assertions: enter telegraph, loop response window, main crystal-dragon impact, interrupted exit, and no impact peak while interrupted.

- [ ] **Step 2: Implement frozen recipes and host dispatch**

```gdscript
class_name BlackstoneMonsterVfxChoreography
extends RefCounted

static func supports(monster_id: StringName, effect_id: StringName) -> bool:
    return MonsterVfxCatalog.has_region_effect(&"blackstone_cavern", monster_id, effect_id)
```

Keep crystal threads, magnetic tracks, rune constructs, counter shells, and dragon-vein effects distinct. No Azure leaves, beast-claw silhouette reuse, character atlas cell reuse, full regular dome, or simple thick ring.

- [ ] **Step 3: Capture and inspect all 35 logical actions, run full GREEN, and commit**

```powershell
git add -- godot-vfx/scripts/blackstone_monster_vfx_choreography.gd godot-vfx/scripts/premium_monster_effect.gd godot-vfx/tests/test_premium_monster_effect.gd
git commit -m "feat: compose Blackstone Cavern monster VFX"
```

---

### Task 7: Export and audit all 91 monster entries

**Files:**

- Modify: `godot-vfx/scripts/png_sequence_exporter.gd`
- Modify: `godot-vfx/scripts/export_cli.gd`
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`
- Modify: `assets/battles/vfx/manifest.json`
- Create: PNG sequences under `assets/battles/vfx/monsters/{azure_foothills,blackstone_cavern}/`

**Interfaces:**

- Produces manifest entries with `{ entityKind:"monster", regionId, monsterId, effectId, phase, frames, fps, loop, fallbackKind, path }` consumed by the browser router/player.

- [ ] **Step 1: Freeze character hashes and write disk RED**

Record sorted SHA-256 for all current 1,374 character PNGs. Extend the audit to require 91 monster manifest keys, canonical paths, 512×512 RGBA, nonempty alpha, transparent corners, no opaque black matte, representative frame in range, and distinct decoded loop endpoints.

- [ ] **Step 2: Run RED**

Expected: missing `monsters/azure_foothills/azure-herb-hare/normal/main`.

- [ ] **Step 3: Add generic entity metadata without changing character projection**

```gdscript
func monster_manifest_entry(region_id: StringName, monster_id: StringName, effect_id: StringName, phase: StringName) -> Dictionary:
    var effect := MONSTER_CATALOG.get_effect(monster_id, effect_id, phase)
    return {
        "entityKind": "monster", "regionId": String(region_id),
        "monsterId": String(monster_id), "effectId": String(effect_id),
        "phase": String(phase), "frames": effect["frames"],
        "fps": float(effect["frames"]) / float(effect["duration"]),
        "loop": effect["loop"], "fallbackKind": String(effect["fallback_kind"]),
        "path": "assets/battles/vfx/%s/%s_{frame}.png" % [effect["export_path"], effect_id],
    }
```

Add `--monster-premium-only` and leave `--premium-only` character behavior unchanged.

- [ ] **Step 4: Export with real OpenGL3, audit, prove character identity, and commit**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --monster-premium-only
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --capture
git add -- godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/scripts/export_cli.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd assets/battles/vfx/manifest.json assets/battles/vfx/monsters
git commit -m "feat: export first two region monster VFX"
```

Expected: `VFX_TESTS_OK`, explicit monster export OK marker, 91 disk entries, and 1,374/1,374 character hashes unchanged.

---

### Task 8: Route real monster actions through the lifecycle-safe player

**Files:**

- Create: `js/monster-combat-vfx-router.js`
- Modify: `js/combat-vfx-player.js`
- Modify: `js/ui-enhance.js`
- Modify: `js/game.js`
- Modify: `index.html`
- Create: `tmp/test-monster-combat-vfx-router.js`
- Create: `tmp/test-monster-combat-vfx-player.js`
- Create: `tmp/test-first-two-region-monster-vfx-game-integration.js`

**Interfaces:**

- Produces: `MonsterCombatVfxRouter.resolve({regionId, monsterId, skillId, phase, kind})` and `window.playMonsterCombatVfx(payload)`.

- [ ] **Step 1: Write router/player/game RED**

Assert all 91 manifest keys resolve, fallback kinds are own-property checked against existing common keys, normal attacks resolve by monster ID, persistent phases use one stable key, and eight manifest/image × victory/defeat/cancel/replacement races leave zero node/RAF/timer/fallback/warning.

- [ ] **Step 2: Run RED**

```powershell
node tmp/test-monster-combat-vfx-router.js
```

Expected: missing router module.

- [ ] **Step 3: Implement the narrow router and public bridge**

```js
function resolve(input) {
  const phase = input.phase || 'main';
  const effectId = input.skillId || 'normal';
  const manifestKey = ['monsters', input.regionId, input.monsterId, effectId, phase].join('/');
  const entry = premiumEffects[manifestKey];
  if (!entry) return { kind: 'fallback', manifestKey: null, persistent: false, fallbackKind: safeFallback(input.kind) };
  return { kind: 'monsterSkill', manifestKey, persistent: phase === 'loop', fallbackKind: entry.fallbackKind };
}
```

Call `window.playMonsterCombatVfx` from Task 2’s real event callback. Mount enemy-origin one-shots on the player target side, enemy defensive loops around the enemy, charge telegraphs around the enemy, and keep HUD above VFX. Battle boundaries call the existing authoritative player clear.

- [ ] **Step 4: Bump cache tokens, run Node GREEN, and commit**

```powershell
node --check js/monster-combat-vfx-router.js
node --check js/combat-vfx-player.js
node --check js/ui-enhance.js
node --check js/game.js
node tmp/test-monster-combat-vfx-router.js
node tmp/test-monster-combat-vfx-player.js
node tmp/test-first-two-region-monster-vfx-game-integration.js
node tmp/test-monster-skill-game-wiring.js
node tmp/test-combat-production-parity.js
git add -- js/monster-combat-vfx-router.js js/combat-vfx-player.js js/ui-enhance.js js/game.js index.html tmp/test-monster-combat-vfx-router.js tmp/test-monster-combat-vfx-player.js tmp/test-first-two-region-monster-vfx-game-integration.js
git commit -m "feat: route first two region monster VFX"
```

---

### Task 9: Verify desktop/mobile rendering and all real lifecycles

**Files:**

- Create: `tmp/qa-first-two-region-monster-vfx-browser.js`
- Create: `.superpowers/sdd/first-two-region-monster-vfx-report.md`

**Interfaces:** Consumes the public `window.playMonsterCombatVfx`, real battle scheduler, committed manifest, and actual 512px PNGs.

- [ ] **Step 1: Write source-coverage RED**

Require exactly two regions, 26 monsters, 70 logical actions, 91 physical entries, dark/light/checker backgrounds, 7 viewports, every normal and skill family, real normal/skill/charge/persistent journeys, forced-500 self-test, and committed-script SHA binding.

- [ ] **Step 2: Run source RED, then implement browser journeys**

```powershell
$env:MONSTER_VFX_SOURCE_ONLY='1'; node tmp/qa-first-two-region-monster-vfx-browser.js; Remove-Item Env:MONSTER_VFX_SOURCE_ONLY
```

The browser test must use `http://localhost:8321/index.html`, actual public APIs, actual manifest/PNG requests, and real enemy actions. It may freeze exact representative frames only for measurement; lifecycle cleanup must use running sequences.

- [ ] **Step 3: Enforce visual and lifecycle gates**

For every normal and skill representative require natural size 512, transparent corners, no black matte, arena containment, no HP/skill HUD overlap, correct stacking, alpha pixels `>=164`, visible ratio `>=4%`, and skill bbox/alpha greater than its same-monster normal. For each persistent family run 10 cycles of `start -> same-key refresh -> stop -> clear`, `maximumNodes=1`, and zero nodes/layers/RAF/timers/pending handles after every cycle.

- [ ] **Step 4: Run final committed browser and full regression matrix**

Commit the QA script before the one authoritative full run. At log start and end record the same Git commit, committed blob SHA, and worktree blob SHA; any mismatch is RED.

```powershell
git add -- tmp/qa-first-two-region-monster-vfx-browser.js
git commit -m "test: verify first two region monster VFX rendering"
node tmp/qa-first-two-region-monster-vfx-browser.js
node tmp/test-first-two-region-monster-skill-catalog.js
node tmp/test-monster-skill-runtime.js
node tmp/test-monster-skill-simulation.js
node tmp/test-monster-skill-save-migration.js
node tmp/test-first-two-region-monster-vfx-events.js
node tmp/test-monster-combat-vfx-router.js
node tmp/test-monster-combat-vfx-player.js
node tmp/test-first-two-region-monster-vfx-game-integration.js
node tmp/test-combat-production-parity.js
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --capture
```

Expected: browser QA OK, zero console/page/request/HTTP/VFX errors, TCP 8321 closed, Node commands exit 0, `VFX_TESTS_OK`, 91 monster entries, and 1,374 character hashes unchanged.

- [ ] **Step 5: Independent read-only release review**

The reviewer reads the design, this plan, task reports, complete diff, final browser log, all 26 normal screenshots, all 44 skill representatives, all persistent enter/loop/exit screenshots, and the hash inventory. Release is READY only with zero Critical and zero Important findings.

---

### Task 10: Record the batch boundary for regions three and four

**Files:**

- Modify: `.superpowers/sdd/progress.md`
- Modify: `.superpowers/sdd/first-two-region-monster-vfx-report.md`

**Interfaces:** Produces a handoff that states exact current counts, hashes, commands, unresolved risks, and the next batch boundary without modifying regions three through ten.

- [ ] **Step 1: Record exact final evidence**

Include commit range, 26/44/70/91 counts, PNG count and aggregate hash, old 1,374 identity result, Godot/Node/browser command hashes, visual review paths, and reviewer verdict.

- [ ] **Step 2: Verify scope and evidence hygiene**

```powershell
git diff --check 89f0893..HEAD
git status --short
```

Confirm no third-to-tenth-region production entry or PNG exists, no unrelated dirty file was staged, and every cited log/screenshot hash resolves.

- [ ] **Step 3: Stop at the approved batch boundary**

Do not begin Scarlet Forest or Nether Abyss until this batch is READY and the user authorizes the next two-region batch.
