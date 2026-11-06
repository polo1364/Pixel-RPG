# Guardian and Berserker Premium Combat VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add market-quality, character-unique normal attack, active skill, and persistent passive VFX for Guardian True Lord and Berserker True Lord, exported from Godot and routed through the existing browser lifecycle without changing combat mechanics.

**Architecture:** Keep the current catalog, exporter, manifest, router, and player contracts. Add one focused choreography helper per character and let `PremiumCharacterEffect` dispatch to it. Each helper owns its authored atlas composition and deterministic seek logic; the shared effect node retains mirroring, metadata, alpha caps, and export behavior. Browser integration reuses the existing keyed `enter -> loop -> exit` lifecycle.

**Tech Stack:** Godot 4 GDScript, authored RGBA atlas PNGs, HTML/CSS/JavaScript, Node.js contract tests, Playwright browser QA.

## Global Constraints

- Preserve all existing Sword Immortal behavior and its 5 manifest entries / 146 PNGs.
- Add exactly 10 entries / 302 PNGs: Guardian 162 and Berserker 140. The combined premium manifest must contain exactly 15 entries / 448 PNGs.
- Render at 1024x1024 and downsample with Lanczos to 512x512 RGBA.
- Use canonical paths: `characters/<character-id>/<effect-id>/<phase>`.
- Keep authored atlas sprites visually dominant. Every procedural `Line2D` and `Polygon2D` must retain ancestor-inclusive effective alpha `<= 0.05` at every tested progress.
- Normal and active effects are one-shot. Passive effects use keyed `enter -> loop -> exit`; the loop remains until the real buff expires or battle cleanup runs.
- Do not modify damage, defense, critical chance, buff duration, cooldown, RNG, save data, or class balance.
- Preserve unrelated user files and existing dirty `.superpowers` / `tmp` artifacts.

---

## Task 1: Lock the two character and ten sequence contracts

**Files:**

- Modify: `godot-vfx/scripts/character_vfx_catalog.gd`
- Modify: `godot-vfx/scripts/skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_character_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

- [ ] **Step 1: Write failing character-signature tests**

Add assertions for these exact signatures:

```gdscript
var guardian := CharacterVfxCatalog.get_signature(&"guardian_true_lord")
assert_eq(guardian["motif"], &"black_tortoise_fourfold_domain")
assert_eq(guardian["trail_profile"], &"jade_gold_weighted_guard")
assert_eq(guardian["seed"], 41729)

var berserker := CharacterVfxCatalog.get_signature(&"berserker_true_lord")
assert_eq(berserker["motif"], &"blood_flame_fractured_war_glyph")
assert_eq(berserker["trail_profile"], &"cross_slash_rift_scar")
assert_eq(berserker["seed"], 68243)
assert_ne(guardian["seed"], berserker["seed"])
```

- [ ] **Step 2: Write failing export-contract tests**

Assert exact timing and phase pairs:

```gdscript
const EXPECTED_NEW := {
    "black_tortoise_bash/main": [26, 0.78, false, true, "hit"],
    "guardian_domain/main": [48, 1.60, false, false, "shield"],
    "guardian_aegis/enter": [26, 0.86, false, false, "shield"],
    "guardian_aegis/loop": [40, 1.32, true, false, "shield"],
    "guardian_aegis/exit": [22, 0.72, false, false, "shield"],
    "blood_cross_slash/main": [22, 0.64, false, true, "hit"],
    "berserker_cleave/main": [44, 1.46, false, true, "crit"],
    "berserker_blood_rage/enter": [22, 0.72, false, false, "crit"],
    "berserker_blood_rage/loop": [32, 1.06, true, false, "crit"],
    "berserker_blood_rage/exit": [20, 0.66, false, false, "crit"],
}
```

Also assert 15 total entries, unique `effect_id/phase`, unique export paths, and canonical character paths.

- [ ] **Step 3: Run the tests and capture RED**

Run the existing Godot test command documented by `godot-vfx/tests/run_tests.gd`, using the repository's detected Godot executable and `--quit-after 900` if bounded execution is needed.

Expected: failure because both signatures and all 10 sequence entries are missing.

- [ ] **Step 4: Add the minimal catalog data**

Add two `SIGNATURES` dictionaries with distinct palette colors and the exact IDs above. Extend `APPROVED_TIMING_BY_PAIR` and `EFFECTS` with the ten approved records. Use:

```gdscript
"export_path": "characters/guardian_true_lord/guardian_aegis/loop"
```

and the equivalent canonical path for every phase. Do not loosen the existing validator to accept arbitrary entries.

- [ ] **Step 5: Run tests GREEN and commit**

Expected: catalog tests pass with exactly 15 entries.

```powershell
git add -- godot-vfx/scripts/character_vfx_catalog.gd godot-vfx/scripts/skill_vfx_catalog.gd godot-vfx/tests/test_character_vfx_catalog.gd godot-vfx/tests/test_skill_vfx_catalog.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: catalog guardian and berserker premium VFX"
```

---

## Task 2: Create and import the two authored alpha atlases

**Files:**

- Create: `godot-vfx/assets/premium_vfx/guardian-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/guardian-atlas_alpha.png`
- Create: `godot-vfx/assets/premium_vfx/berserker-atlas.png`
- Create: `godot-vfx/assets/premium_vfx/berserker-atlas_alpha.png`
- Create: corresponding Godot `.import` / `.uid` files generated by a verified import
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

- [ ] **Step 1: Add failing atlas contracts**

For both alpha atlases assert:

- Texture loads as `Texture2D`.
- Image format preserves alpha.
- All four image corners have alpha 0.
- The dynamic 4x2 cell size is derived from `texture.get_size() / Vector2(4, 2)`.
- Every cell selected by choreography stays within bounds and has alpha coverage above 5%.
- The two atlas content hashes differ.

- [ ] **Step 2: Generate the Guardian atlas with the image generation skill**

Use one square 4x2 contact sheet on pure black, no text, no UI, no frame dividers. Prompt for eight isolated, market-quality Chinese fantasy VFX elements: black-tortoise shield impact, four-direction tortoise domain seal, asymmetric jade armor shards, heavy jade pressure wave, rock-and-antique-gold debris, assembling protective fragments, breathing pearl-jade aura, and cracked dissolving shield. Keep each cell centered with generous black padding; use deep jade, antique gold, black tortoise, and pearl highlights.

- [ ] **Step 3: Generate the Berserker atlas with the image generation skill**

Use one square 4x2 contact sheet on pure black, no text, no UI, no frame dividers. Prompt for eight isolated elements: paired blood cross slashes, giant white-hot rift cleave, turbulent blood flame, fractured war glyph, molten black-red debris, reverse-flow blood streaks, pulsing rage aura, and ember-ash dissolve. Keep cells centered and visually distinct from all Guardian and Sword assets.

- [ ] **Step 4: Convert black matte to transparent siblings non-destructively**

Run the installed helper for each source:

```powershell
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/guardian-atlas.png --out godot-vfx/assets/premium_vfx/guardian-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
python C:\Users\User\.codex\skills\.system\imagegen\scripts\remove_chroma_key.py --input godot-vfx/assets/premium_vfx/berserker-atlas.png --out godot-vfx/assets/premium_vfx/berserker-atlas_alpha.png --key-color "#000000" --soft-matte --transparent-threshold 6 --opaque-threshold 80 --edge-feather 0.25 --force
```

Visually inspect both alpha files at original detail. Reject muddy matte fringes, clipped cells, repeated motifs, readable text, or flat geometric stand-ins.

- [ ] **Step 5: Import, run contracts GREEN, and commit**

Run Godot `--import`, then the focused atlas test. Expected: both atlases load and every selected cell passes bounds and coverage.

```powershell
git add -- godot-vfx/assets/premium_vfx/guardian-atlas.png godot-vfx/assets/premium_vfx/guardian-atlas_alpha.png godot-vfx/assets/premium_vfx/berserker-atlas.png godot-vfx/assets/premium_vfx/berserker-atlas_alpha.png godot-vfx/assets/premium_vfx/*.import godot-vfx/assets/premium_vfx/*.uid godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: add guardian and berserker VFX atlases"
```

Before committing, stage only the new atlas-related import metadata; do not sweep unrelated existing assets.

---

## Task 3: Compose Guardian one-shots and persistent Aegis

**Files:**

- Create: `godot-vfx/scripts/guardian_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

- [ ] **Step 1: Write failing Guardian structure and seek tests**

Cover all five Guardian catalog entries at progress `[0.0, 0.15, 0.35, 0.5, 0.7, 0.9, 1.0]`. Assert:

- `black_tortoise_bash` has at least 5 authored `Sprite2D` layers and is directionally mirrored.
- `guardian_domain` has at least 7 authored `Sprite2D` layers and is not mirrored.
- `guardian_aegis` has at least 5 authored layers in enter, loop, and exit.
- Fingerprints differ between normal, active, and passive; enter, loop, and exit differ from each other.
- All procedural nodes expose immutable `base_alpha <= 0.049`, and ancestor-inclusive effective alpha stays `<= 0.05` at every progress.
- Loop first and last samples are not byte-identical but have no visible snap in position, scale, or alpha.

- [ ] **Step 2: Capture RED**

Expected: unsupported Guardian effects / missing choreography helper.

- [ ] **Step 3: Add the helper with a narrow interface**

Use this exact public surface:

```gdscript
class_name GuardianVfxChoreography
extends RefCounted

static func supports(effect_id: StringName) -> bool:
    return effect_id in [&"black_tortoise_bash", &"guardian_domain", &"guardian_aegis"]

static func build(host: Node, atlas: Texture2D) -> Dictionary:
    # Host supplies existing _add_layer/_add_atlas_sprite helpers.
    return {"kind": &"guardian", "loop": host.phase == &"loop"}

static func seek(host: Node, value: float) -> void:
    match host.effect_id:
        &"black_tortoise_bash": _seek_black_tortoise_bash(host, value)
        &"guardian_domain": _seek_guardian_domain(host, value)
        &"guardian_aegis": _seek_guardian_aegis(host, value)
```

If GDScript access rules make underscore helper calls invalid, expose only the smallest shared host methods needed; do not duplicate exporter or lifecycle logic.

- [ ] **Step 4: Build the approved choreography**

- Normal: shield/tortoise impact, weighted jade wake, irregular gold-rock debris, fast 0.78s read.
- Active: four-direction pressure buildup, black-tortoise domain seal, center compression, shock ring, controlled 1.60s decay.
- Passive enter: fragments assemble around the actor.
- Passive loop: authored shell/rune/breathing aura stays readable at the 42% output budget and seeks deterministically.
- Passive exit: shell cracks inward and dissolves; no reverse-play shortcut.

Use dynamic atlas cell regions. Never hard-code source pixel cell dimensions.

- [ ] **Step 5: Dispatch without changing Sword behavior**

In `PremiumCharacterEffect.configure()` and `seek_normalized()`, keep existing Sword branches intact, then delegate only Guardian IDs to `GuardianVfxChoreography`.

- [ ] **Step 6: Run focused and full Godot tests GREEN, inspect representatives, and commit**

Inspect Guardian normal midpoint, active impact, Aegis enter midpoint, loop midpoint, and exit midpoint.

```powershell
git add -- godot-vfx/scripts/guardian_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose guardian premium VFX"
```

---

## Task 4: Compose Berserker one-shots and persistent Blood Rage

**Files:**

- Create: `godot-vfx/scripts/berserker_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_character_effect.gd`
- Modify: `godot-vfx/tests/test_premium_character_effect.gd`

- [ ] **Step 1: Write failing Berserker structure and seek tests**

Use the same seven progress samples. Assert:

- `blood_cross_slash` has at least 6 authored `Sprite2D` layers and mirrors directionally.
- `berserker_cleave` has at least 8 authored `Sprite2D` layers and mirrors directionally.
- `berserker_blood_rage` has at least 5 authored layers in every phase.
- Fingerprints are unique across all new Guardian, Berserker, and existing Sword effects.
- Procedural effective-alpha cap and loop seam contracts remain satisfied.

- [ ] **Step 2: Capture RED, then implement the helper**

Use the same `supports/build/seek` interface as Guardian, with these approved beats:

- Normal: two unequal crossing slashes, white-hot intersection, reverse blood streaks, ember release.
- Active: heavy windup, giant rift cleave, fractured ground scar, molten debris, delayed blood-flame collapse.
- Passive enter: blood-black force rises and the authored war glyph fractures into view.
- Passive loop: irregular flame/rage pulse at the shared 42% loop budget; no perfect circular pulse.
- Passive exit: energy collapses inward, glyph breaks, embers and ash expire.

- [ ] **Step 3: Dispatch only Berserker IDs and preserve existing branches**

Do not fold Guardian and Berserker into a generic data-driven animation abstraction. Two explicit helpers are easier to review and guarantee distinct visual grammar.

- [ ] **Step 4: Run tests GREEN, inspect five representative frames, and commit**

```powershell
git add -- godot-vfx/scripts/berserker_vfx_choreography.gd godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd
git commit -m "feat: compose berserker premium VFX"
```

---

## Task 5: Export all ten sequences and audit every PNG

**Files:**

- Modify: `godot-vfx/scripts/png_sequence_exporter.gd`
- Modify: `godot-vfx/scripts/export_cli.gd`
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`
- Modify: `godot-vfx/tests/run_tests.gd`
- Modify: `assets/battles/vfx/manifest.json`
- Create: `assets/battles/vfx/characters/guardian_true_lord/**`
- Create: `assets/battles/vfx/characters/berserker_true_lord/**`

- [ ] **Step 1: Expand failing exporter assertions**

Assert exact new counts:

```gdscript
const EXPECTED_COUNTS := {
    "guardian_true_lord/black_tortoise_bash/main": 26,
    "guardian_true_lord/guardian_domain/main": 48,
    "guardian_true_lord/guardian_aegis/enter": 26,
    "guardian_true_lord/guardian_aegis/loop": 40,
    "guardian_true_lord/guardian_aegis/exit": 22,
    "berserker_true_lord/blood_cross_slash/main": 22,
    "berserker_true_lord/berserker_cleave/main": 44,
    "berserker_true_lord/berserker_blood_rage/enter": 22,
    "berserker_true_lord/berserker_blood_rage/loop": 32,
    "berserker_true_lord/berserker_blood_rage/exit": 20,
}
```

For every PNG assert load success, 512x512, RGBA, nonempty alpha, four transparent corners, and no opaque black matte. Assert each loop's first/last data hashes differ and its phase metadata has `loop: true`.

- [ ] **Step 2: Capture RED, then make exporter/CLI discover all catalog entries**

The exporter must iterate `SkillVfxCatalog.get_export_entries()` rather than carry another handwritten character list. Preserve transaction/recovery behavior.

- [ ] **Step 3: Export using OpenGL3**

Use the verified executable and repository command shape:

```powershell
<godot> --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only
```

Expected: `VFX_EXPORT_OK 15`.

- [ ] **Step 4: Run the exhaustive audit**

Expected totals: Guardian 162, Berserker 140, new 302, overall premium 448 PNGs. View all ten midframes at original detail before accepting.

- [ ] **Step 5: Commit source, manifest, and generated sequences**

```powershell
git add -- godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/scripts/export_cli.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd godot-vfx/tests/run_tests.gd assets/battles/vfx/manifest.json assets/battles/vfx/characters/guardian_true_lord assets/battles/vfx/characters/berserker_true_lord
git commit -m "feat: export guardian and berserker premium VFX"
```

---

## Task 6: Route real Guardian and Berserker combat events

**Files:**

- Modify: `js/combat-vfx-router.js`
- Modify: `js/game.js`
- Modify: `js/ui-enhance.js` only if existing metadata forwarding is insufficient
- Modify: `index.html`
- Modify: `tmp/test-premium-combat-vfx-router.js`
- Modify: `tmp/test-premium-combat-vfx-game-integration.js`
- Modify: `tmp/test-combat-vfx-player.js` only for lifecycle regressions exposed by the new keys

- [ ] **Step 1: Write router RED tests for all ten keys**

Expected routes:

```javascript
'guardian_true_lord/black_tortoise_bash/main'          // hit, one-shot
'guardian_true_lord/guardian_domain/main'              // shield, one-shot
'guardian_true_lord/guardian_aegis/enter'              // shield
'guardian_true_lord/guardian_aegis/loop'               // shield, persistent
'guardian_true_lord/guardian_aegis/exit'               // shield
'berserker_true_lord/blood_cross_slash/main'           // hit, one-shot
'berserker_true_lord/berserker_cleave/main'             // crit, one-shot
'berserker_true_lord/berserker_blood_rage/enter'        // crit fallback
'berserker_true_lord/berserker_blood_rage/loop'         // crit fallback, persistent
'berserker_true_lord/berserker_blood_rage/exit'         // crit fallback
```

- [ ] **Step 2: Add executable production-path RED probes**

Boot the existing game harness and prove:

- Every Guardian normal attack emits `black_tortoise_bash/main`.
- Every Berserker normal attack emits `blood_cross_slash/main`.
- `guardian_domain / 玄武鎮界` emits Guardian active metadata only on the real successful ultimate path.
- `berserker_cleave / 破天狂斬` emits Berserker active metadata only on the real successful ultimate path.
- `guardian_aegis / 護體真訣` and `berserker_blood / 浴血狂意` emit one `lifecycle: true` loop request when the real buff is added or refreshed.
- Buff expiry, surrender/cancel, defeat, and enemy replacement clear or exit the matching stable key.
- No probe changes buff duration or combat values.

- [ ] **Step 3: Capture RED, then add explicit mappings**

Extend `premiumEffects` in the router and add the smallest class/skill mapping beside the existing Sword mapping in `game.js`. Reuse `startPersistentLifecycle()` / `stopPersistentLifecycle()` through `window.playCombatVfx`; do not emit enter and loop in the same tick manually.

- [ ] **Step 4: Bump static cache versions**

Update the manifest URL version in `js/combat-vfx-player.js` only if the manifest changed without a query bump, and update the relevant `<script src="...?v=...">` values in `index.html`. Preserve load order: router before player before UI integration.

- [ ] **Step 5: Run focused Node tests GREEN and commit**

```powershell
node --check js/combat-vfx-router.js
node --check js/combat-vfx-player.js
node --check js/ui-enhance.js
node --check js/game.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
node tmp/test-premium-combat-vfx-game-integration.js
node tmp/test-combat-production-parity.js
```

Expected: all commands exit 0 and production parity still reports 6 checks.

```powershell
git add -- js/combat-vfx-router.js js/game.js js/ui-enhance.js js/combat-vfx-player.js index.html tmp/test-premium-combat-vfx-router.js tmp/test-premium-combat-vfx-game-integration.js tmp/test-combat-vfx-player.js
git commit -m "feat: route guardian and berserker combat VFX"
```

Stage only files that actually changed.

---

## Task 7: Full desktop/mobile visual QA and release evidence

**Files:**

- Modify: `tmp/qa-premium-combat-vfx-browser.js`
- Create: untracked QA screenshots under `tmp/`
- Modify: `.superpowers/sdd/progress.md` for uncommitted evidence only

- [ ] **Step 1: Extend browser QA before production changes**

Exercise all six effect families through the public `window.playCombatVfx` API and real game integration:

- Guardian normal, active, passive enter/loop/exit.
- Berserker normal, active, passive enter/loop/exit.
- Existing Sword normal, active, passive remain visible.

At 1440x900 and 390x844 assert:

- Representative midframe path and natural size loaded.
- VFX is inside the battle arena, not clipped, and actors remain below VFX while HP/skill HUD remains above it.
- No horizontal overflow.
- No page errors, console errors, failed VFX requests, or 4xx/5xx VFX responses.
- `clear()` leaves zero VFX nodes, RAFs, and timers.
- Ten repeated lifecycle start/stop cycles do not grow nodes, RAFs, or timers above baseline.
- Cold first display completes within 5 seconds on the local static server.
- Dark, light, and checker backgrounds produce genuinely different screenshot pixels with the region background layer disabled.

- [ ] **Step 2: Run complete Godot verification**

```powershell
<godot> --path godot-vfx --rendering-driver opengl3 --script res://tests/run_tests.gd -- --capture --quit-after 900
<godot> --path godot-vfx --rendering-driver opengl3 --script res://scripts/export_cli.gd -- --premium-only
```

Expected: `VFX_TESTS_OK` and `VFX_EXPORT_OK 15`.

- [ ] **Step 3: Run complete Node and browser verification**

Run the Task 6 commands plus:

```powershell
node tmp/test-shared-active-skills.js
node tmp/test-shared-passive-skills.js
node tmp/qa-premium-combat-vfx-browser.js
git diff --check
```

Expected: all exit 0. Treat any old log file as stale; use only fresh command output and screenshots.

- [ ] **Step 4: Visually inspect representative evidence**

Inspect at least 10 Godot midframes and these fresh browser views:

- Desktop Guardian normal, active, passive loop.
- Desktop Berserker normal, active, passive loop.
- Mobile Guardian normal and passive checker.
- Mobile Berserker active and passive light background.

Reject if authored elements are not dominant, effects look like basic circles/polygons, two characters feel interchangeable, black matte appears, or HUD readability is compromised.

- [ ] **Step 5: Request final independent code and visual review**

Require the reviewer to verify every approved design point, lifecycle races, exact export counts, procedural alpha at runtime, cache versions, and screenshots. Fix findings with focused RED/GREEN commits until the reviewer returns READY.

- [ ] **Step 6: Commit only the tracked QA script**

```powershell
git add -- tmp/qa-premium-combat-vfx-browser.js
git commit -m "test: verify guardian and berserker premium VFX"
```

Keep screenshots, logs, `.superpowers/sdd/progress.md`, and unrelated brainstorm artifacts uncommitted unless explicitly requested.
