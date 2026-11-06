# Assassin and Tao Premium Combat VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add market-quality, character-unique normal attack, active skill, and passive VFX for Assassin True Lord and Tao True Lord without changing combat mechanics.

**Architecture:** Preserve the existing catalog, exporter, manifest, router, player, placement, and lifecycle contracts. Add one focused Godot choreography helper and one authored alpha atlas per character, dispatch them through `PremiumCharacterEffect`, then route only verified production events: Assassin passive as a one-shot proc and Tao passive as a keyed persistent lifecycle.

**Tech Stack:** Godot 4 GDScript, authored RGBA atlas PNGs, HTML/CSS/JavaScript, Node.js contract tests, Playwright browser QA.

## Global Constraints

- Preserve the existing 15 premium sequences and 448 PNGs for Sword, Guardian, and Berserker byte-for-byte.
- Add exactly 10 entries / 296 PNGs: Assassin 132 and Tao 164. The combined premium manifest must contain exactly 25 entries / 744 PNGs.
- Render at 1024×1024 and downsample with Lanczos to 512×512 RGBA.
- Use canonical paths: `characters/<character-id>/<effect-id>/<phase>`.
- Keep authored atlas sprites visually dominant. Every procedural `Line2D` and `Polygon2D` must retain ancestor-inclusive effective alpha `<= 0.05` at every tested progress.
- Assassin passive is a one-shot proc only when the real first-critical `gaugeGain: 8` occurs. Its catalog loop is preview-only and must never become a production persistent lifecycle.
- Tao passive uses keyed `enter -> loop -> exit`, remains for the class-combat lifetime, restores after encounter resume, and clears at existing battle boundaries.
- Do not modify damage, critical chance, action gauge values, stat multipliers, buff duration, cooldown, RNG, save schema, or class balance.
- Preserve unrelated user files and existing dirty `.superpowers` / `tmp` artifacts.

---

### Task 1: Lock character and sequence contracts

**Files:**

- Modify: `godot-vfx/scripts/character_vfx_catalog.gd`
- Modify: `godot-vfx/scripts/skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_character_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_png_exporter.gd`

**Interfaces:**

- Consumes: existing `CharacterVfxCatalog.get_signature(character_id)` and `SkillVfxCatalog.get_export_entries()` contracts.
- Produces: two character signatures and ten validated export entries consumed by choreography and exporter tasks.

- [ ] **Step 1: Write failing character-signature tests**

Add exact assertions:

```gdscript
var assassin := CharacterVfxCatalog.get_signature(&"assassin_true_lord")
assert_eq(assassin["motif"], &"void_step_threefold_execution")
assert_eq(assassin["trail_profile"], &"broken_shadow_silver_edge")
assert_eq(assassin["seed"], 73127)

var tao := CharacterVfxCatalog.get_signature(&"tao_true_lord")
assert_eq(tao["motif"], &"five_phase_duality_convergence")
assert_eq(tao["trail_profile"], &"balanced_jade_gold_breath")
assert_eq(tao["seed"], 58439)
assert_ne(assassin["seed"], tao["seed"])
```

- [ ] **Step 2: Write failing export-entry tests**

Assert these exact records:

```gdscript
const EXPECTED_NEW := {
    "shadow_blade_dash/main": [22, 0.48, false, true, "hit"],
    "assassin_execution/main": [48, 0.96, false, true, "crit"],
    "assassin_step/enter": [18, 0.42, false, true, "crit"],
    "assassin_step/loop": [28, 0.94, true, true, "crit"],
    "assassin_step/exit": [16, 0.36, false, true, "crit"],
    "tao_duality_seal/main": [26, 0.58, false, true, "hit"],
    "tao_unity/main": [52, 1.10, false, false, "buff"],
    "tao_balance/enter": [24, 0.76, false, false, "buff"],
    "tao_balance/loop": [40, 1.28, true, false, "buff"],
    "tao_balance/exit": [22, 0.68, false, false, "buff"],
}
```

Also assert 25 total premium entries, unique `effect_id/phase`, canonical paths, and exact total frame count 744.

- [ ] **Step 3: Run Godot tests and record RED**

Run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --quit-after 900
```

Expected: exit 1 without `VFX_TESTS_OK`; the first failure names a missing Assassin or Tao signature/entry.

- [ ] **Step 4: Add minimal catalog records**

Add only the two signatures, approved timing pairs, and ten export entries. Keep validator rules and the existing 15 entries unchanged.

- [ ] **Step 5: Run GREEN and commit**

Expected: non-capture suite exits 0 with `VFX_TESTS_OK`.

```powershell
git add -- godot-vfx/scripts/character_vfx_catalog.gd godot-vfx/scripts/skill_vfx_catalog.gd godot-vfx/tests/test_character_vfx_catalog.gd godot-vfx/tests/test_skill_vfx_catalog.gd godot-vfx/tests/test_premium_character_effect.gd godot-vfx/tests/test_png_exporter.gd
git commit -m "feat: catalog assassin and tao premium VFX"
```

---

### Task 2: Create the two authored alpha atlases

**Files:**

- Create: `godot-vfx/assets/premium_vfx/assassin-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/assassin-atlas_alpha.png`
- Create: `godot-vfx/assets/premium_vfx/tao-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/tao-atlas_alpha.png`
- Create: corresponding Godot `.import` metadata
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:**

- Consumes: 4×2 dynamic atlas cell convention used by existing choreography helpers.
- Produces: two imported `Texture2D` alpha atlases with independently hashed authored cells.

- [ ] **Step 1: Write failing atlas contracts**

For both alpha atlases assert: resource loads, RGBA is preserved, four corners have alpha 0, selected 4×2 cells remain in bounds, selected-cell alpha coverage exceeds 5%, and decoded RGBA SHA-256 differs from all five existing character atlases.

- [ ] **Step 2: Run focused test and record RED**

Expected: missing Assassin and Tao atlas resources.

- [ ] **Step 3: Generate Assassin authored source**

Use the image generation skill to create a square 4×2 contact sheet on pure black with no text, UI, borders, or dividers. Eight isolated cells: broken shadow body, narrow silver dash blade, three-direction execution slash, deep-red finishing fissure, cold-white footstep spark, displaced afterimage veil, fragmented void trail, and dissolving black-violet motes. Each cell must have generous black padding and must not resemble Sword brush arcs or Berserker blood flame.

- [ ] **Step 4: Generate Tao authored source**

Create a square 4×2 contact sheet on pure black with eight isolated cells: asymmetric yin-yang brush seal, jade-gold dual current, five distinct elemental talismans, converging ivory core, cleansing spiral wisps, balanced three-stat sigil, breathing jade aura, and reverse-folding exit glyph. Avoid perfect vector circles as the dominant form.

- [ ] **Step 5: Convert matte to alpha and import**

Use the installed non-destructive helper:

```powershell
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/assassin-atlas.png --out godot-vfx/assets/premium_vfx/assassin-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/tao-atlas.png --out godot-vfx/assets/premium_vfx/tao-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --editor --headless --import --quit-after 900
```

Inspect both alpha files at original detail. Reject black fringes, clipped cells, duplicated motifs, readable text, or flat geometric stand-ins.

- [ ] **Step 6: Run contracts GREEN and commit**

Stage only the two new atlas families and their generated import metadata.

```powershell
git add -- godot-vfx/assets/premium_vfx/assassin-atlas.png godot-vfx/assets/premium_vfx/assassin-atlas_alpha.png godot-vfx/assets/premium_vfx/tao-atlas.png godot-vfx/assets/premium_vfx/tao-atlas_alpha.png godot-vfx/assets/premium_vfx/assassin-atlas*.import godot-vfx/assets/premium_vfx/tao-atlas*.import godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: add assassin and tao VFX atlases"
```

---

### Task 3: Compose Assassin one-shots and preview phases

**Files:**

- Create: `godot-vfx/scripts/assassin_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:**

- Consumes: `PremiumCharacterEffect` host helpers for authored atlas sprites, layer groups, progress gates, direction mirroring, and loop output budget.
- Produces: `AssassinVfxChoreography.supports(effect_id)`, `build(host, atlas)`, and `seek(host, value)`.

- [ ] **Step 1: Write failing structure/seek tests**

At progress `[0.0, 0.15, 0.35, 0.5, 0.7, 0.9, 1.0]`, assert normal has at least 6 authored `Sprite2D` layers, execution has at least 9, every passive phase has at least 4, all fingerprints differ, normal/active mirror directionally, and all procedural nodes keep immutable `base_alpha <= 0.049` with ancestor-inclusive effective alpha `<= 0.05`.

- [ ] **Step 2: Capture RED**

Expected: missing `AssassinVfxChoreography` or unsupported Assassin effects.

- [ ] **Step 3: Add the narrow helper interface**

```gdscript
class_name AssassinVfxChoreography
extends RefCounted

static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"shadow_blade_dash", &"assassin_execution", &"assassin_step"]

static func build(host: Node, atlas: Texture2D) -> Dictionary:
    return {"kind": &"assassin", "loop": host.phase == &"loop"}

static func seek(host: Node, value: float) -> void:
    match host.effect_id:
        &"shadow_blade_dash": _seek_shadow_blade_dash(host, value)
        &"assassin_execution": _seek_assassin_execution(host, value)
        &"assassin_step": _seek_assassin_step(host, value)
```

- [ ] **Step 4: Implement approved choreography**

Normal uses displaced afterimage, narrow silver blade, hit spark, and fragmented retreat. Execution has three independently timed directional hits matching command hits 1/2/3, with the red fissure only on the third. Passive enter/loop/exit remain visually valid preview assets, but no code in this helper creates production persistence.

- [ ] **Step 5: Dispatch only Assassin IDs**

Extend `PremiumCharacterEffect.configure()` and `seek_normalized()` after existing character branches; do not change Sword, Guardian, or Berserker behavior.

- [ ] **Step 6: Run focused/full Godot GREEN, inspect five representative frames, and commit**

```powershell
git add -- godot-vfx/scripts/assassin_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose assassin premium VFX"
```

---

### Task 4: Compose Tao one-shots and persistent balance aura

**Files:**

- Create: `godot-vfx/scripts/tao_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

**Interfaces:**

- Consumes: the same host helper contract as Task 3.
- Produces: `TaoVfxChoreography.supports(effect_id)`, `build(host, atlas)`, and `seek(host, value)`.

- [ ] **Step 1: Write failing structure/seek tests**

At the same seven progress values, require at least 6 authored layers for normal, 10 for active, and 6 for each passive phase. Assert unique fingerprints against all four earlier character families, deterministic seek, runtime alpha cap, visible nonempty endpoints, and a non-identical but continuous loop seam.

- [ ] **Step 2: Capture RED and implement the helper**

Use the same three-method public interface with IDs `tao_duality_seal`, `tao_unity`, and `tao_balance`.

- [ ] **Step 3: Implement approved choreography**

Normal combines two asymmetric brush currents into a compressed spell impact. Active lights five authored talisman layers in order, converges them into an ivory duality core, then releases a jade-gold current. Passive enter unfolds talismans, loop breathes at the shared persistent output budget, and exit reverses/folds the authored glyphs without simply reverse-playing enter.

- [ ] **Step 4: Dispatch only Tao IDs and preserve all existing branches**

Do not introduce a generic animation-data abstraction; explicit per-character helpers keep visual grammar reviewable.

- [ ] **Step 5: Run tests GREEN, inspect five representative frames, and commit**

```powershell
git add -- godot-vfx/scripts/tao_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose tao premium VFX"
```

---

### Task 5: Export and audit all ten sequences

**Files:**

- Modify: `godot-vfx/scripts/png_sequence_exporter.gd` only if catalog discovery requires it
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`
- Modify: `godot-vfx/tests/run_tests.gd`
- Modify: `assets/battles/vfx/manifest.json`
- Create: `assets/battles/vfx/characters/assassin_true_lord/**`
- Create: `assets/battles/vfx/characters/tao_true_lord/**`

**Interfaces:**

- Consumes: the 25 validated catalog entries and `PremiumCharacterEffect` rendering contract.
- Produces: manifest entries and 296 new production PNG files.

- [ ] **Step 1: Expand per-PNG failing audit**

Add exact counts for all ten new paths. For every PNG assert load success, 512×512 RGBA, nonempty alpha, four transparent corners, and no opaque black matte. Assert loop endpoint hashes differ. Hash all existing 448 premium files before export and compare after export.

- [ ] **Step 2: Capture RED**

Expected: new export directories or expected manifest keys are missing.

- [ ] **Step 3: Export through catalog discovery**

Do not add another handwritten character list. Run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only
```

Expected: `VFX_EXPORT_OK 25`.

- [ ] **Step 4: Audit exact totals and inspect representatives**

Expected: Assassin 132, Tao 164, new 296, all premium 744. Inspect all ten midframes plus early/late boundary frames at original detail.

- [ ] **Step 5: Commit source, manifest, and generated files**

```powershell
git add -- godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd godot-vfx/tests/run_tests.gd assets/battles/vfx/manifest.json assets/battles/vfx/characters/assassin_true_lord assets/battles/vfx/characters/tao_true_lord
git commit -m "feat: export assassin and tao premium VFX"
```

Stage only paths that actually changed.

---

### Task 6: Route verified production combat events

**Files:**

- Modify: `js/combat-vfx-router.js`
- Modify: `js/game.js`
- Modify: `js/combat-vfx-player.js` only if manifest cache version changes
- Modify: `index.html`
- Modify: `tmp/test-premium-combat-vfx-router.js`
- Modify: `tmp/test-premium-combat-vfx-game-integration.js`
- Modify: `tmp/test-class-ultimate-game-wiring.js`

**Interfaces:**

- Consumes: `ClassUltimateSystem` catalog IDs and real `resolveClassEvent()` results.
- Produces: one-shot Assassin proc requests and keyed Tao lifecycle requests via existing `window.playCombatVfx`.

- [ ] **Step 1: Write router RED tests**

Assert all ten keys resolve to canonical manifest paths. Assert `assassin_step` production metadata is one-shot and never has `lifecycle: true`; assert `tao_balance/loop` uses `lifecycle: true` with a stable key derived from player side and effect ID.

- [ ] **Step 2: Write executable game-path RED tests**

Boot the existing VM harness and prove:

```javascript
// Assassin
firstCrit.result.gaugeGain === 8       // emits assassin_step once
secondCrit.result.gaugeGain === undefined // emits no second proc in same action
afterActionThenCrit.result.gaugeGain === 8 // emits again next action
executionCommands.map(c => c.hit) deepEquals [1, 2, 3]

// Tao
battleStart emits exactly one tao_balance lifecycle request
resumeActiveEncounter emits exactly one tao_balance lifecycle request
surrender, defeat, cancel, and enemy replacement leave zero lifecycle handles
```

Snapshot player JSON before/after VFX-only hooks to prove no combat/save mutation.

- [ ] **Step 3: Capture RED, then add explicit mappings**

Route every Assassin/Tao normal attack and successful class ultimate. Emit Assassin passive only inside the real branch where `applyClassCombatEvent('crit')` returns `gaugeGain: 8`. Start Tao balance in class-combat initialization and rehydrate from the real `tao_balance` catalog/runtime on resume. Reuse existing battle-boundary `clear()` paths.

- [ ] **Step 4: Preserve fallback and bump cache tokens**

Keep reason-deduped warnings and legacy fallback. Bump manifest/script query versions only for files that changed and preserve router → player → UI/game load order.

- [ ] **Step 5: Run focused gates GREEN and commit**

```powershell
node --check js/combat-vfx-router.js
node --check js/combat-vfx-player.js
node --check js/game.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
node tmp/test-premium-combat-vfx-game-integration.js
node tmp/test-class-ultimate-game-wiring.js
node tmp/test-combat-production-parity.js
```

Expected: all exit 0; parity still reports 6 checks.

```powershell
git add -- js/combat-vfx-router.js js/game.js js/combat-vfx-player.js index.html tmp/test-premium-combat-vfx-router.js tmp/test-premium-combat-vfx-game-integration.js tmp/test-class-ultimate-game-wiring.js
git commit -m "feat: route assassin and tao combat VFX"
```

---

### Task 7: Full browser QA and final independent review

**Files:**

- Modify: `tmp/qa-premium-combat-vfx-browser.js`
- Create: untracked screenshots/logs under `tmp/`
- Modify: `.superpowers/sdd/progress.md` for uncommitted evidence only

**Interfaces:**

- Consumes: public `window.playCombatVfx`, real game integration, and the 25-entry manifest.
- Produces: executable desktop/mobile release evidence without changing production behavior.

- [ ] **Step 1: Extend browser QA before visual fixes**

Cover Assassin/Tao normal, active, and all preview passive phases through the public API; additionally cover real Assassin proc and Tao lifecycle integration. At 1440×900, 390×844, and existing responsive sizes assert arena containment, HUD non-overlap, actor < VFX < HUD stacking, no overflow, loaded representative frame, and transparent corners.

- [ ] **Step 2: Add background, lifecycle, and performance gates**

Dark/light/checker backgrounds must produce different sampled pixels. Ten repeated Tao lifecycle start/stop cycles and ten Assassin proc plays must return node/RAF/timer counts to baseline. Live portrait → landscape → portrait must reflow or hide safely. Cold first display must complete within 5 seconds.

- [ ] **Step 3: Run full Godot/export verification**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --capture --quit-after 900
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only
```

Expected: `VFX_TESTS_OK` and `VFX_EXPORT_OK 25`.

- [ ] **Step 4: Run full Node/browser verification**

Run all Task 6 commands plus shared active/passive/wiring tests and:

```powershell
node tmp/qa-premium-combat-vfx-browser.js
git diff --check
```

Expected: browser QA reports zero page, console, request, HTTP, and VFX failures.

- [ ] **Step 5: Inspect final visual evidence**

View ten new Godot midframes and at least ten fresh browser screenshots at original detail. Reject authored layers that are not dominant, repeated character grammar, black matte, empty endpoints, simple geometry as the main effect, clipping, or HUD obstruction.

- [ ] **Step 6: Request independent code and visual review**

The reviewer must verify all design requirements, 25/744 exact totals, byte-identical prior 448 PNGs, Assassin first-crit-only behavior, Tao resume/cleanup, runtime procedural-alpha caps, cache versions, screenshots, and fail-fast test behavior. Fix every finding with focused RED/GREEN commits until the result is READY.

- [ ] **Step 7: Commit only the tracked QA script**

```powershell
git add -- tmp/qa-premium-combat-vfx-browser.js
git commit -m "test: verify assassin and tao premium VFX"
```

Keep screenshots, logs, `.superpowers/sdd/progress.md`, and unrelated brainstorm artifacts uncommitted.
