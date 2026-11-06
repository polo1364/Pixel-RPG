# Final Four Premium Combat VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add market-quality, non-repeating normal, ultimate, and passive VFX for Bulwark, Chain, Sage, and Cloud True Lords without changing combat mechanics.

**Architecture:** Extend the catalog-driven Godot pipeline with one authored 4×2 alpha atlas and one focused `supports/build/seek` choreography helper per character. Export canonical PNG sequences, route only verified class events through the existing JS router/player lifecycle, and validate the rendered result in the real desktop/mobile arena.

**Tech Stack:** Godot 4 GDScript, authored RGBA atlas PNGs, HTML/CSS/JavaScript, Node.js VM contract tests, Playwright/Chromium browser QA.

## Global Constraints

- Preserve all existing 25 premium sequences and 744 PNGs byte-for-byte.
- Add exactly 20 premium entries / 630 PNGs; final premium inventory is 45 entries / 1374 PNGs and complete manifest inventory is 52 entries including 7 common effects.
- Render at 1024×1024 and downsample with Lanczos to 512×512 RGBA.
- Use canonical paths `characters/<character-id>/<effect-id>/<phase>`.
- Keep authored atlas sprites visually dominant; every procedural `Line2D` and `Polygon2D` retains immutable `base_alpha <= 0.049` and ancestor-inclusive runtime effective alpha `<= 0.05`.
- Instant mechanics never create fake persistent loops. Persistent effects use the existing keyed enter→loop→exit controller and stop only when the real gameplay state ends.
- Do not modify combat values, probabilities, hit counts, cooldowns, ultimate gauge, save schema, or enemy VFX.
- Preserve unrelated `.superpowers`, `tmp`, backup, and user changes.

---

### Task 1: Lock four character signatures and 20 export records

**Files:**

- Modify: `godot-vfx/scripts/character_vfx_catalog.gd`
- Modify: `godot-vfx/scripts/skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_character_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`
- Modify: `godot-vfx/tests/test_combat_feedback_effect.gd`

**Interfaces:**

- Consumes: `CharacterVfxCatalog.get_signature(character_id)` and `SkillVfxCatalog.get_export_entries()`.
- Produces: four signatures and 20 canonical entries used by choreography, exporter, workshop, router tests, and manifest audit.

- [ ] **Step 1: Add failing exact signature assertions**

```gdscript
const EXPECTED_SIGNATURES := {
    &"bulwark_true_lord": [&"forged_rampart_pressure", &"iron_mass_molten_seam", 41621],
    &"chain_true_lord": [&"asymmetric_chain_reversal", &"silver_link_copper_spark", 67217],
    &"sage_true_lord": [&"layered_celestial_deduction", &"indigo_oracle_ivory_count", 53831],
    &"cloud_true_lord": [&"folded_cloud_canopy", &"azure_mist_gilded_horizon", 79423],
}
```

Assert primary/secondary/highlight colors exist, all four seeds are unique, and all signature fingerprints differ from the existing nine characters.

- [ ] **Step 2: Add failing exact entry assertions**

```gdscript
const EXPECTED_NEW := {
    "iron_rampart_crush/main": [24, 0.54, false, true, "hit"],
    "bulwark_immortal/main": [50, 1.08, false, false, "guard"],
    "bulwark_stillness/enter": [24, 0.66, false, false, "heal"],
    "bulwark_stillness/loop": [36, 1.20, true, false, "guard"],
    "bulwark_stillness/exit": [22, 0.58, false, false, "guard"],
    "chain_hook_reversal/main": [26, 0.58, false, true, "hit"],
    "chain_array/main": [52, 1.12, false, true, "guard"],
    "chain_guard/enter": [22, 0.62, false, false, "guard"],
    "chain_guard/loop": [38, 1.24, true, false, "guard"],
    "chain_guard/exit": [20, 0.54, false, false, "guard"],
    "sage_star_calculation/main": [24, 0.56, false, true, "hit"],
    "sage_revelation/main": [50, 1.08, false, true, "buff"],
    "sage_deduction/enter": [20, 0.56, false, false, "buff"],
    "sage_deduction/loop": [36, 1.18, true, false, "buff"],
    "sage_deduction/exit": [20, 0.54, false, false, "buff"],
    "cloud_edge_descent/main": [26, 0.58, false, true, "hit"],
    "cloud_canopy/main": [54, 1.16, false, true, "guard"],
    "cloud_aegis/enter": [24, 0.68, false, false, "guard"],
    "cloud_aegis/loop": [40, 1.30, true, false, "guard"],
    "cloud_aegis/exit": [22, 0.60, false, false, "guard"],
}
```

Assert 45 premium entries, 1374 premium frames, unique effect/phase keys, canonical paths, and catalog-derived selector/manifest counts instead of hard-coded old totals.

- [ ] **Step 3: Run the full non-capture suite and record RED**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --quit-after 900
```

Expected: exit 1 without `VFX_TESTS_OK`, naming the first missing signature or entry.

- [ ] **Step 4: Add only the four signatures and 20 records**

Follow existing dictionary layout and validator rules. Make all aggregate tests derive counts from the canonical catalog; do not weaken phase, path, duration, fallback, or alpha validation.

- [ ] **Step 5: Run GREEN and commit**

Expected: exit 0 with `VFX_TESTS_OK`.

```powershell
git add -- godot-vfx/scripts/character_vfx_catalog.gd godot-vfx/scripts/skill_vfx_catalog.gd godot-vfx/tests/test_character_vfx_catalog.gd godot-vfx/tests/test_skill_vfx_catalog.gd godot-vfx/tests/test_premium_character_effect.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd godot-vfx/tests/test_combat_feedback_effect.gd
git commit -m "feat: catalog final four premium VFX"
```

---

### Task 2: Author Bulwark and Chain atlases

**Files:**

- Create: `godot-vfx/assets/premium_vfx/bulwark-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/bulwark-atlas_alpha.png`
- Create: `godot-vfx/assets/premium_vfx/chain-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/chain-atlas_alpha.png`
- Create: corresponding `.import` metadata
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:**

- Consumes: dynamic 4×2 atlas-cell convention.
- Produces: two imported `Texture2D` resources with transparent gutters and unique authored cell hashes.

- [ ] **Step 1: Write failing resource, matte, gutter, coverage, and uniqueness contracts**

```gdscript
for path in [BULWARK_SOURCE, BULWARK_ALPHA, CHAIN_SOURCE, CHAIN_ALPHA]:
    _require(FileAccess.file_exists(path), "%s must exist" % path)
_assert_exact_black_transparent_matte(BULWARK_SOURCE, BULWARK_ALPHA)
_assert_exact_black_transparent_matte(CHAIN_SOURCE, CHAIN_ALPHA)
_assert_atlas_gutters(BULWARK_SOURCE, BULWARK_ALPHA, 32)
_assert_atlas_gutters(CHAIN_SOURCE, CHAIN_ALPHA, 32)
_assert_unique_atlas_hashes([BULWARK_ALPHA, CHAIN_ALPHA] + EXISTING_ALPHA_ATLASES)
```

Each of eight cells must exceed 5% authored alpha coverage and remain inside its cell.

- [ ] **Step 2: Run RED**

Expected: missing Bulwark source atlas.

- [ ] **Step 3: Generate one 4×2 source per character with the image generation skill**

Bulwark cells: layered iron rampart, molten rivet seam, downward armor crush, broken rock pressure, cleansing gold pulse, three-hit reduction plate, restrained iron breathing texture, extinguishing seam.

Chain cells: asymmetric hook chain, recoil chain, copper link sparks, three-direction chain array, off-center chain mesh, shield latch, counter-tension streak, released broken links.

Reject readable text, borders, dividers, clipped motifs, perfect-circle dominance, Guardian jade, Berserker blood flame, or repeated cells.

- [ ] **Step 4: Convert exact-black matte to alpha and import**

```powershell
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/bulwark-atlas.png --out godot-vfx/assets/premium_vfx/bulwark-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/chain-atlas.png --out godot-vfx/assets/premium_vfx/chain-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --editor --headless --import --quit-after 900
```

- [ ] **Step 5: Inspect all four images at original detail, run GREEN, and commit**

```powershell
git add -- godot-vfx/assets/premium_vfx/bulwark-atlas* godot-vfx/assets/premium_vfx/chain-atlas* godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: add bulwark and chain VFX atlases"
```

---

### Task 3: Author Sage and Cloud atlases

**Files:**

- Create: `godot-vfx/assets/premium_vfx/sage-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/sage-atlas_alpha.png`
- Create: `godot-vfx/assets/premium_vfx/cloud-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/cloud-atlas_alpha.png`
- Create: corresponding `.import` metadata
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:** Same contracts as Task 2, with hashes unique against all eleven earlier character atlases.

- [ ] **Step 1: Write and run failing atlas contracts**

Use the exact resource/matte/gutter/coverage/hash assertions from Task 2 with `SAGE_*` and `CLOUD_*`. Expected RED names the first missing Sage resource.

- [ ] **Step 2: Generate both 4×2 authored sources**

Sage cells: unequal ivory counting rods, indigo star path, offset celestial page, reversed cooldown ticks, violet oracle core, deduction trace, restrained foresight plate, collapsing calculation.

Cloud cells: descending compressed cloud edge, two-layer mist wake, three irregular canopy sheets, gilded horizon line, breathing cloud shield, broken-cloud recoil, regenerated thin veil, folding exit vapor.

Reject Tao five-color fragments, Sword brush arcs, Tribulation purple bolt columns, Jade/Guardian crystal shards, regular domes, or repeated cells.

- [ ] **Step 3: Run the same chroma helper/import pipeline, inspect original images, run GREEN, and commit**

```powershell
git add -- godot-vfx/assets/premium_vfx/sage-atlas* godot-vfx/assets/premium_vfx/cloud-atlas* godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: add sage and cloud VFX atlases"
```

---

### Task 4: Compose Bulwark choreography

**Files:**

- Create: `godot-vfx/scripts/bulwark_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:**

- Produces: `BulwarkVfxChoreography.supports(effect_id)`, `build(host, atlas)`, `seek(host, value)`.

- [ ] **Step 1: Write failing structure and timing tests**

At progress `[0.0, 0.15, 0.35, 0.5, 0.7, 0.9, 1.0]`, require at least 6/10/5 authored sprites for normal/active/each passive phase; all five fingerprints differ; active has three reduction beats; all frames retain authored alpha and procedural alpha caps.

- [ ] **Step 2: Run RED**

Expected: `bulwark choreography helper must exist`.

- [ ] **Step 3: Implement the narrow helper and dispatch**

```gdscript
class_name BulwarkVfxChoreography
extends RefCounted

static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"iron_rampart_crush", &"bulwark_immortal", &"bulwark_stillness"]
```

Build only authored atlas sprites plus low-alpha support layers. Normal is one forward/downward crush; active builds three locking walls and a cleanse pulse; passive phases establish/breathe/extinguish iron seams.

- [ ] **Step 4: Run focused/full GREEN, inspect five representative frames, and commit**

```powershell
git add -- godot-vfx/scripts/bulwark_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose bulwark premium VFX"
```

---

### Task 5: Compose Chain choreography

**Files:**

- Create: `godot-vfx/scripts/chain_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:** Produces `ChainVfxChoreography.supports/build/seek` for `chain_hook_reversal`, `chain_array`, and `chain_guard`.

- [ ] **Step 1: Write RED contracts**

Require at least 7/11/5 authored sprites, three directionally distinct active chain closures, asymmetric passive mesh, no full regular ring, unique fingerprints, nonempty endpoints, loop seam movement, and effective procedural alpha `<= 0.05`.

- [ ] **Step 2: Implement and dispatch only Chain IDs**

```gdscript
static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"chain_hook_reversal", &"chain_array", &"chain_guard"]
```

Normal extends then recoils; active closes three different chain directions then counters; passive enter latches, loop alternates tension without enclosing the actor, exit releases broken links.

- [ ] **Step 3: Run focused/full GREEN, inspect frames, and commit**

```powershell
git add -- godot-vfx/scripts/chain_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose chain premium VFX"
```

---

### Task 6: Compose Sage choreography

**Files:**

- Create: `godot-vfx/scripts/sage_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:** Produces `SageVfxChoreography.supports/build/seek` for `sage_star_calculation`, `sage_revelation`, and `sage_deduction`.

- [ ] **Step 1: Write RED contracts**

Require at least 6/10/5 authored sprites, three unequal normal rods, reversed active cooldown ticks, a distinct violet revelation peak, restrained off-center passive loop, five unique fingerprints, and no Tao atlas/cell hashes.

- [ ] **Step 2: Implement the approved timing**

```gdscript
static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"sage_star_calculation", &"sage_revelation", &"sage_deduction"]
```

Normal solves one star path; active unfolds pages, reverses ticks, then reveals the core; passive enter is a valid one-shot deduction pulse while loop/exit are reusable only for the real next-active multiplier lifecycle.

- [ ] **Step 3: Run focused/full GREEN, inspect frames, and commit**

```powershell
git add -- godot-vfx/scripts/sage_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose sage premium VFX"
```

---

### Task 7: Compose Cloud choreography

**Files:**

- Create: `godot-vfx/scripts/cloud_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:** Produces `CloudVfxChoreography.supports/build/seek` for `cloud_edge_descent`, `cloud_canopy`, and `cloud_aegis`.

- [ ] **Step 1: Write RED contracts**

Require at least 6/11/6 authored sprites, three irregular active canopy sheets, no closed regular dome, passive regeneration reuses choreography but creates a fresh lifecycle generation, unique fingerprints, visible loop seam, and nonempty exit endpoint.

- [ ] **Step 2: Implement and dispatch**

```gdscript
static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"cloud_edge_descent", &"cloud_canopy", &"cloud_aegis"]
```

Normal descends as a compressed cloud edge; active folds three canopy depths and a thin gold horizon; passive enter/loop/exit establish, breathe, and break an irregular cloud veil.

- [ ] **Step 3: Run focused/full GREEN, inspect frames, and commit**

```powershell
git add -- godot-vfx/scripts/cloud_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose cloud premium VFX"
```

---

### Task 8: Export and audit all 45 premium sequences

**Files:**

- Modify: `assets/battles/vfx/manifest.json`
- Create: 630 PNGs under `assets/battles/vfx/characters/{bulwark_true_lord,chain_true_lord,sage_true_lord,cloud_true_lord}/`
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`

**Interfaces:** Produces the disk manifest and PNG assets consumed by `CombatVfxPlayer`.

- [ ] **Step 1: Freeze SHA-256 for all existing 744 premium PNGs and write failing 45-entry/1374-frame disk audit**

The audit loads the committed disk manifest, checks exact five phases per new character, exact counts from Task 1, 512×512 RGBA, nonempty alpha, four transparent corners, zero opaque-black pixels, canonical paths, and different decoded loop endpoints.

- [ ] **Step 2: Run capture RED**

Expected: missing `iron_rampart_crush/main` export directory.

- [ ] **Step 3: Export using OpenGL3**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only --quit-after 900
```

Expected: `VFX_EXPORT_OK 45`.

- [ ] **Step 4: Run exhaustive GREEN and visual review**

Run capture suite to `VFX_TESTS_OK`; verify all prior 744 hashes unchanged; inspect 20 new representative midframes plus early/late passive frames at original detail.

- [ ] **Step 5: Commit only new exports, manifest, and audit tests**

```powershell
git add -- assets/battles/vfx/characters/bulwark_true_lord assets/battles/vfx/characters/chain_true_lord assets/battles/vfx/characters/sage_true_lord assets/battles/vfx/characters/cloud_true_lord assets/battles/vfx/manifest.json godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd
git commit -m "feat: export final four premium VFX"
```

---

### Task 9: Route real combat events and lifecycles

**Files:**

- Modify: `js/combat-vfx-router.js`
- Modify: `js/game.js`
- Modify: `js/ui-enhance.js` only if existing metadata/lifecycle forwarding lacks a required field
- Modify: `index.html` cache query tokens
- Modify: `tmp/test-premium-combat-vfx-router.js`
- Modify: `tmp/test-combat-vfx-player.js`
- Modify: `tmp/test-premium-combat-vfx-game-integration.js`
- Modify: `tmp/test-class-ultimate-game-wiring.js`

**Interfaces:**

- Consumes: existing `CombatVfxRouter.resolve(payload)`, `CombatVfxPlayer.play/startPersistentLifecycle/stopPersistentLifecycle/clear`, real `ClassUltimateSystem` result objects, class shields, reductions, counter stance, and next-active multiplier state.
- Produces: four normal routes, four active routes, four passive phase families, stable lifecycle keys, and battle-boundary cleanup.

- [ ] **Step 1: Add router RED for all 20 keys and fallbacks**

```js
assertRoute({ characterId: 'bulwark_true_lord', kind: 'normal' }, 'iron_rampart_crush/main');
assertRoute({ characterId: 'chain_true_lord', kind: 'activeSkill' }, 'chain_array/main');
assertRoute({ characterId: 'sage_true_lord', kind: 'passive', phase: 'enter' }, 'sage_deduction/enter');
assertRoute({ characterId: 'cloud_true_lord', kind: 'passive', phase: 'loop' }, 'cloud_aegis/loop');
```

Use existing common `hit`, `guard`, `heal`, and `buff` fallback kinds that actually exist in the manifest.

- [ ] **Step 2: Add executable gameplay RED probes**

Boot the real VM harness and assert:

```js
// Bulwark: heal proc only when result.heal > 0; reduction lifecycle consumes exactly 3 hits.
// Chain: shield lifecycle only when the 20% proc adds shield; counter stance consumes exactly 3 hits.
// Sage: deduction one-shot only when reduceSkillCooldown exists; revelation lifecycle ends on real next-active consumption.
// Cloud: initial shield enter, break exit, sixth-action regeneration re-enter; canopy uses a separate key and exits on break.
```

Also assert player/class runtime JSON is unchanged except for existing gameplay mutations, resume restores exactly one handle per live stable key, and surrender/defeat/cancel/replacement clear all handles.

- [ ] **Step 3: Run RED**

```powershell
node tmp/test-premium-combat-vfx-router.js
node tmp/test-premium-combat-vfx-game-integration.js
node tmp/test-class-ultimate-game-wiring.js
```

Expected: missing final-four routes/events.

- [ ] **Step 4: Add the minimum production routing**

Use result-driven helpers near existing `emitPremiumCombatClassMechanicVfx`; do not duplicate combat calculations. Stable keys must include source where two states coexist, for example `cloud_aegis` vs `cloud_canopy` and `chain_guard` vs `chain_array`.

- [ ] **Step 5: Add pending race and fallback tests**

For manifest and image awaits, test all four boundaries. After `clear()`, assert zero VFX nodes, RAFs, timers, active/pending handles, and no late CSS fallback. Cancellation must not log asset-failure warnings.

- [ ] **Step 6: Run the focused Node matrix and commit**

```powershell
node --check js/combat-vfx-router.js
node --check js/combat-vfx-player.js
node --check js/ui-enhance.js
node --check js/game.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
node tmp/test-premium-combat-vfx-game-integration.js
node tmp/test-class-ultimate-game-wiring.js
node tmp/test-combat-production-parity.js
node tmp/test-shared-active-skills.js
node tmp/test-shared-passives.js
```

Expected: all exit 0, parity reports 6 checks.

```powershell
git add -- js/combat-vfx-router.js js/game.js js/ui-enhance.js index.html tmp/test-premium-combat-vfx-router.js tmp/test-combat-vfx-player.js tmp/test-premium-combat-vfx-game-integration.js tmp/test-class-ultimate-game-wiring.js
git commit -m "feat: route final four premium combat VFX"
```

---

### Task 10: Browser QA, final regression, and independent review

**Files:**

- Modify: `tmp/qa-premium-combat-vfx-browser.js`
- Do not commit screenshots or logs
- Append evidence to ignored `.superpowers/sdd/final-four-premium-vfx-report.md`

**Interfaces:** Uses public `window.playCombatVfx`, real `CombatVfxPlayer` lifecycle, real gameplay harness, normal HTTP on `http://localhost:8321/index.html`, and the existing placement/compositing probes.

- [ ] **Step 1: Add source RED for the four families and evidence matrix**

```js
assert.deepStrictEqual(finalFourFamilies, ['bulwark', 'chain', 'sage', 'cloud']);
assert.deepStrictEqual(compositedBackgrounds, ['dark', 'light', 'checker']);
assert.strictEqual(requiredViewportCount, 7);
```

Require desktop/mobile normal, active, passive enter/loop/exit, real lifecycle/proc evidence, three before/with compositing backgrounds, and 10-cycle cleanup for each persistent family.

- [ ] **Step 2: Run full browser QA**

```powershell
node tmp/qa-premium-combat-vfx-browser.js
```

Expected: `PREMIUM_VFX_QA_OK`, zero page/console/request/HTTP/VFX errors, cold start under 5 seconds, port 8321 closed afterward.

- [ ] **Step 3: Inspect fresh screenshots at original detail**

Verify authored dominance, four distinct character identities, normal/active/passive readability, no matte/clipping/HUD overlap, valid dark/light/checker composition, and portrait→landscape→portrait recovery.

- [ ] **Step 4: Run final Godot/Node/export gates**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --capture --quit-after 900
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only --quit-after 900
git diff --check
```

Expected: `VFX_TESTS_OK`, `VFX_EXPORT_OK 45`, unchanged prior 744 hashes, and clean diff check.

- [ ] **Step 5: Commit QA only, then perform fresh read-only review**

```powershell
git add -- tmp/qa-premium-combat-vfx-browser.js
git commit -m "test: verify final four premium VFX rendering"
```

The reviewer must inspect the design, plan, complete diff, 20 Godot representatives, desktop/mobile screenshots, lifecycle/fallback tests, 45/1374 inventory, and prior-744 identity. Any Critical or Important finding returns to the owning task for RED→GREEN repair before READY.
