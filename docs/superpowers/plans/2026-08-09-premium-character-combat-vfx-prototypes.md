# Premium Character Combat VFX Prototypes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three production-quality Godot combat VFX prototypes—character normal attack, active lightning skill, and persistent jade-shield buff—and play their exported transparent sequences from the existing browser battle hooks without changing combat math.

**Architecture:** Extend the isolated `godot-vfx` workshop with deterministic character signatures, skill-phase catalogs, a premium shader/material library, and one focused composer for the three approved prototypes. Export 1024×1024 working renders downsampled to 512×512 PNG sequences and a phase-aware manifest; a browser router maps `characterId + skillId + phase` to the sequence player, while the existing common effects remain the non-blocking fallback.

**Tech Stack:** Godot 4.7 stable, GDScript, `CanvasItem` shaders, `GPUParticles2D`, `Line2D`, `Polygon2D`, transparent PNG sequences, plain JavaScript, Node.js assertion tests, Playwright browser QA.

## Global Constraints

- Do not change damage, cooldown, buff duration, combat pacing, save schema, or combat RNG.
- Work at 1024×1024 in Godot and export final web assets at 512×512 in sRGB with alpha.
- Normal attack uses 18–24 frames; active skill uses 30–48 frames; buff has separate `enter`, seamless `loop`, and `exit` sequences.
- Character identity must use silhouette, motif, material, and motion—not color swapping alone.
- Existing common VFX remain only as load/error/reduced-motion fallback.
- Mobile degradation may remove secondary particles, distortion, and oversized bloom, but must retain the signature trail, motif, and buff silhouette.
- All decorative variation must be deterministic from stable IDs.
- The first phase contains only `qingfeng_sweep`, `nine_heavens_tribulation`, and `mystic_jade_guard`.

---

## File Structure

- `godot-vfx/scripts/character_vfx_catalog.gd`: immutable character signatures and validation.
- `godot-vfx/scripts/skill_vfx_catalog.gd`: prototype IDs, phases, frame counts, durations, loop metadata, and export paths.
- `godot-vfx/scripts/premium_shader_library.gd`: shader source and deterministic gradient/noise texture factories.
- `godot-vfx/scripts/premium_character_effect.gd`: composes and seeks the three prototype effects.
- `godot-vfx/scripts/vfx_workshop.gd`: selects, previews, steps, mirrors, and background-checks premium effects.
- `godot-vfx/scripts/png_sequence_exporter.gd`: captures 1024 renders, downsamples, validates alpha, and writes PNG sequences.
- `godot-vfx/scripts/export_cli.gd`: exports selected premium IDs/phases and writes the combined manifest.
- `godot-vfx/tests/test_character_vfx_catalog.gd`: signature uniqueness and validation.
- `godot-vfx/tests/test_skill_vfx_catalog.gd`: phase and loop contract tests.
- `godot-vfx/tests/test_premium_shader_library.gd`: shader/material determinism tests.
- `godot-vfx/tests/test_premium_character_effect.gd`: layer, choreography, and deterministic seek tests.
- `godot-vfx/tests/test_png_exporter.gd`: output size, alpha, naming, and manifest tests.
- `js/combat-vfx-player.js`: phase-aware sequence playback and persistent loop handles.
- `js/combat-vfx-router.js`: pure event-to-manifest resolution and fallback decisions.
- `js/game.js`: minimal event metadata at existing attack, active-skill, buff-start, buff-refresh, buff-expire, and battle-cleanup sites.
- `index.html`: load the router before game code and cache-bust modified scripts.
- `tmp/test-premium-combat-vfx-router.js`: Node contract tests.
- `tmp/test-combat-vfx-player.js`: extend existing player tests for phase loops and cleanup.
- `tmp/qa-premium-combat-vfx-browser.js`: desktop/mobile rendered verification.

---

### Task 1: Define Stable Character and Skill VFX Contracts

**Files:**
- Create: `godot-vfx/scripts/character_vfx_catalog.gd`
- Create: `godot-vfx/scripts/skill_vfx_catalog.gd`
- Create: `godot-vfx/tests/test_character_vfx_catalog.gd`
- Create: `godot-vfx/tests/test_skill_vfx_catalog.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Produces: `CharacterVfxCatalog.get_signature(character_id: StringName) -> Dictionary`
- Produces: `CharacterVfxCatalog.validate() -> PackedStringArray`
- Produces: `SkillVfxCatalog.get_effect(effect_id: StringName, phase: StringName = &"main") -> Dictionary`
- Produces: `SkillVfxCatalog.get_export_entries() -> Array[Dictionary]`
- Produces: `SkillVfxCatalog.validate() -> PackedStringArray`

- [ ] **Step 1: Write failing catalog tests**

```gdscript
func run() -> void:
    var signature := CharacterVfxCatalog.get_signature(&"sword_immortal")
    assert(signature["motif"] == &"broken_jade_sword_seal")
    assert(signature["trail_profile"] == &"three_stroke_ink_gold")
    assert(CharacterVfxCatalog.validate().is_empty())

    var attack := SkillVfxCatalog.get_effect(&"qingfeng_sweep")
    assert(attack["frames"] == 24)
    assert(attack["working_size"] == Vector2i(1024, 1024))
    assert(attack["output_size"] == Vector2i(512, 512))
    var loop := SkillVfxCatalog.get_effect(&"mystic_jade_guard", &"loop")
    assert(loop["loop"] == true)
    assert(SkillVfxCatalog.validate().is_empty())
```

- [ ] **Step 2: Run tests and confirm the missing-script failure**

Run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://tests/run_tests.gd
```

Expected: non-zero exit with preload/identifier errors for the two new catalogs.

- [ ] **Step 3: Implement the minimal immutable catalogs**

```gdscript
class_name CharacterVfxCatalog
extends RefCounted

const SIGNATURES := {
    &"sword_immortal": {
        "id": &"sword_immortal",
        "motif": &"broken_jade_sword_seal",
        "trail_profile": &"three_stroke_ink_gold",
        "primary": Color("d7b45b"),
        "secondary": Color("77d9c1"),
        "highlight": Color("fff1bd"),
        "seed": 91357,
    },
}

static func get_signature(character_id: StringName) -> Dictionary:
    return SIGNATURES.get(character_id, {}).duplicate(true)

static func validate() -> PackedStringArray:
    var errors := PackedStringArray()
    for id in SIGNATURES:
        var entry: Dictionary = SIGNATURES[id]
        for key in ["motif", "trail_profile", "primary", "secondary", "highlight", "seed"]:
            if not entry.has(key): errors.append("%s missing %s" % [id, key])
    return errors
```

`SkillVfxCatalog` must define exactly these entries: `qingfeng_sweep/main` (24 frames, 0.72 s), `nine_heavens_tribulation/main` (42 frames, 1.40 s), and `mystic_jade_guard/enter` (24 frames, 0.80 s), `/loop` (36 frames, 1.20 s, loop), `/exit` (20 frames, 0.66 s).

- [ ] **Step 4: Run the Godot tests**

Expected: `VFX_TESTS_OK` and exit code `0`.

- [ ] **Step 5: Commit the contract slice**

```powershell
git add -- godot-vfx/scripts/character_vfx_catalog.gd godot-vfx/scripts/skill_vfx_catalog.gd godot-vfx/tests/test_character_vfx_catalog.gd godot-vfx/tests/test_skill_vfx_catalog.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: define premium character VFX contracts"
```

---

### Task 2: Add the Premium Shader and Material Library

**Files:**
- Create: `godot-vfx/scripts/premium_shader_library.gd`
- Create: `godot-vfx/tests/test_premium_shader_library.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Consumes: `CharacterVfxCatalog` colors and seed.
- Produces: `PremiumShaderLibrary.make_ink_material(primary: Color, accent: Color, seed: int) -> ShaderMaterial`
- Produces: `PremiumShaderLibrary.make_jade_material(color: Color, highlight: Color, seed: int) -> ShaderMaterial`
- Produces: `PremiumShaderLibrary.make_lightning_material(core: Color, glow: Color, seed: int) -> ShaderMaterial`
- Produces: `PremiumShaderLibrary.make_particle_texture(primary: Color, highlight: Color, size: int = 128) -> GradientTexture2D`

- [ ] **Step 1: Write failing deterministic-material tests**

```gdscript
func run() -> void:
    var a := PremiumShaderLibrary.make_ink_material(Color("d7b45b"), Color("77d9c1"), 91357)
    var b := PremiumShaderLibrary.make_ink_material(Color("d7b45b"), Color("77d9c1"), 91357)
    assert(a.shader.code == b.shader.code)
    assert(a.get_shader_parameter("seed") == b.get_shader_parameter("seed"))
    assert(a.shader.code.contains("noise_2d"))
    assert(a.shader.code.contains("edge_glow"))
```

- [ ] **Step 2: Run tests and confirm `PremiumShaderLibrary` is missing**

Use the Task 1 Godot command. Expected: non-zero exit naming `premium_shader_library.gd`.

- [ ] **Step 3: Implement focused shader factories**

Use one `canvas_item` shader per material family. Each shader must expose `progress`, `seed`, `primary_color`, `accent_color`, and `intensity`; ink adds erosion/noise, jade adds internal caustic/refraction bands, and lightning adds branching masks with a white-hot core. Do not add post-processing or viewport-wide effects in this task.

```gdscript
static func make_ink_material(primary: Color, accent: Color, seed: int) -> ShaderMaterial:
    var material := ShaderMaterial.new()
    material.shader = _ink_shader()
    material.set_shader_parameter("primary_color", primary)
    material.set_shader_parameter("accent_color", accent)
    material.set_shader_parameter("seed", float(posmod(seed, 10000)) / 10000.0)
    material.set_shader_parameter("progress", 0.0)
    material.set_shader_parameter("intensity", 1.0)
    return material
```

- [ ] **Step 4: Run the Godot tests twice**

Expected: both runs print `VFX_TESTS_OK`; material parameters and shader source remain identical.

- [ ] **Step 5: Commit the shader library**

```powershell
git add -- godot-vfx/scripts/premium_shader_library.gd godot-vfx/tests/test_premium_shader_library.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: add premium combat VFX shaders"
```

---

### Task 3: Compose the Three Premium Prototype Effects

**Files:**
- Create: `godot-vfx/scripts/premium_character_effect.gd`
- Create: `godot-vfx/tests/test_premium_character_effect.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Consumes: `CharacterVfxCatalog.get_signature()` and `SkillVfxCatalog.get_effect()`.
- Produces: `PremiumCharacterEffect.configure(character_id: StringName, effect_id: StringName, phase: StringName = &"main", mirrored: bool = false) -> void`
- Produces: `PremiumCharacterEffect.seek_normalized(value: float) -> void`
- Produces: `PremiumCharacterEffect.get_layer_names() -> PackedStringArray`
- Produces: `PremiumCharacterEffect.get_visual_fingerprint() -> String`

- [ ] **Step 1: Write failing composition tests**

```gdscript
func run() -> void:
    var effect := PremiumCharacterEffect.new()
    effect.configure(&"sword_immortal", &"qingfeng_sweep")
    var layers := effect.get_layer_names()
    for required in ["Atmosphere", "BackTrail", "CoreTrail", "Impact", "Sparks", "InkResidue", "Foreground"]:
        assert(layers.has(required))
    effect.seek_normalized(0.5)
    var first := effect.get_visual_fingerprint()
    effect.seek_normalized(0.5)
    assert(first == effect.get_visual_fingerprint())
```

Also assert that the lightning active has `ChargeSeal`, `LightningCore`, `BranchArcs`, `GroundImpact`, and `Aftershock`, while jade buff phases all share `JadeFragments`, `RuneBand`, and `BreathingAura`.

- [ ] **Step 2: Run tests and confirm the missing composer failure**

Expected: non-zero exit naming `premium_character_effect.gd`.

- [ ] **Step 3: Implement `qingfeng_sweep` choreography**

Build seven named layers. Use `Curve2D`-driven tapered trails with ink material, three staggered strokes, metallic sparks, a jade impact ring with irregular mask, and a low-opacity ink residue. Time gates: anticipation `0.00–0.18`, primary cut `0.18–0.42`, second/third strokes `0.34–0.58`, impact `0.48–0.70`, decay `0.68–1.00`.

- [ ] **Step 4: Implement `nine_heavens_tribulation` choreography**

Use a rotating broken seal, cloud-charge noise, white-hot main bolt, deterministic branch arcs, ground impact bloom, delayed secondary shockwave, embers, and after-light. Time gates: charge `0.00–0.30`, seal lock `0.20–0.38`, main strike `0.34–0.54`, aftershock `0.50–0.74`, decay `0.70–1.00`.

- [ ] **Step 5: Implement `mystic_jade_guard` phases**

`enter` assembles twelve non-uniform jade fragments and writes the rune band; `loop` moves fragments on offset elliptical paths and keeps luminance below 45% of the active-skill peak; `exit` contracts the rune band and dissolves fragments inward. Ensure loop progress `0.0` and `1.0` produce the same fingerprint.

- [ ] **Step 6: Run tests and inspect deterministic midframes**

Expected: `VFX_TESTS_OK`; every effect has the required layer names; two seeks at the same progress have identical fingerprints; buff loop endpoints match.

- [ ] **Step 7: Commit the prototype composer**

```powershell
git add -- godot-vfx/scripts/premium_character_effect.gd godot-vfx/tests/test_premium_character_effect.gd godot-vfx/tests/run_tests.gd
git commit -m "feat: compose premium character VFX prototypes"
```

---

### Task 4: Upgrade Workshop Preview and Export Pipeline

**Files:**
- Modify: `godot-vfx/project.godot`
- Modify: `godot-vfx/scenes/vfx_workshop.tscn`
- Modify: `godot-vfx/scripts/vfx_workshop.gd`
- Modify: `godot-vfx/scripts/png_sequence_exporter.gd`
- Modify: `godot-vfx/scripts/export_cli.gd`
- Modify: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/test_export_cli.gd`

**Interfaces:**
- Consumes: `SkillVfxCatalog.get_export_entries()` and `PremiumCharacterEffect`.
- Produces: 512×512 alpha PNG sequences under `assets/battles/vfx/characters/<character-id>/<effect-id>/<phase>/`.
- Produces: `assets/battles/vfx/manifest.json` entries with `characterId`, `skillId`, `phase`, `frames`, `duration`, `loop`, `directional`, `workingSize`, `outputSize`, and `path`.

- [ ] **Step 1: Extend exporter tests first**

```gdscript
assert(exported_image.get_size() == Vector2i(512, 512))
assert(exported_image.detect_alpha() != Image.ALPHA_NONE)
assert(manifest_entry["workingSize"] == [1024, 1024])
assert(manifest_entry["outputSize"] == [512, 512])
assert(manifest_entry["phase"] == "loop")
assert(manifest_entry["loop"] == true)
```

- [ ] **Step 2: Run tests and confirm old 512-only assumptions fail**

Expected: non-zero exit at working size, phase, or loop assertions.

- [ ] **Step 3: Upgrade the workshop**

Set `PreviewViewport.size = Vector2i(1024, 1024)`, keep the UI preview at 512 CSS pixels, add a phase selector, add dark/light/checkerboard preview backgrounds outside the export viewport, and instantiate `PremiumCharacterEffect` for premium catalog entries while retaining `CombatFeedbackEffect` for legacy entries.

- [ ] **Step 4: Upgrade deterministic export**

Capture at 1024, call `Image.resize(512, 512, Image.INTERPOLATE_LANCZOS)`, validate transparent corners, then write stable zero-padded frames. Export loop endpoints without duplicating the final frame so browser looping does not pause.

- [ ] **Step 5: Export the three prototypes**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://scripts/export_cli.gd -- --output ../assets/battles/vfx --premium-only
```

Expected: `VFX_EXPORT_OK 5` for attack, active, and three buff phases; file counts are 24, 42, 24, 36, and 20.

- [ ] **Step 6: Run all Godot tests**

Expected: `VFX_TESTS_OK`, no parser errors, no alpha/dimension/manifest failures.

- [ ] **Step 7: Commit workshop and generated prototype assets**

```powershell
git add -- godot-vfx/project.godot godot-vfx/scenes/vfx_workshop.tscn godot-vfx/scripts/vfx_workshop.gd godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/scripts/export_cli.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/test_export_cli.gd assets/battles/vfx
git commit -m "feat: export premium character VFX prototypes"
```

---

### Task 5: Add Phase-Aware Browser Playback and Buff Lifecycles

**Files:**
- Create: `js/combat-vfx-router.js`
- Modify: `js/combat-vfx-player.js`
- Modify: `js/game.js`
- Modify: `index.html`
- Create: `tmp/test-premium-combat-vfx-router.js`
- Modify: `tmp/test-combat-vfx-player.js`

**Interfaces:**
- Produces: `CombatVfxRouter.resolve({characterId, skillId, phase, side}) -> {kind, manifestKey, persistent, fallbackKind}`
- Produces: `CombatVfxPlayer.play(payload) -> Promise<boolean>` for one-shot sequences.
- Produces: `CombatVfxPlayer.startPersistent(payload) -> Promise<string|null>`.
- Produces: `CombatVfxPlayer.stopPersistent(handle, options = {playExit: true}) -> Promise<boolean>`.
- Produces: `CombatVfxPlayer.clear() -> void`, clearing one-shot and persistent nodes/timers.

- [ ] **Step 1: Write failing router and lifecycle tests**

```javascript
assert.deepStrictEqual(
  router.resolve({ characterId: 'sword_immortal', skillId: 'mystic_jade_guard', phase: 'loop', side: 'player' }),
  {
    kind: 'characterSkill',
    manifestKey: 'sword_immortal/mystic_jade_guard/loop',
    persistent: true,
    fallbackKind: 'shield'
  }
);
```

Extend the fake DOM player test to assert that `startPersistent()` loops without replacing the active one-shot image, refresh reuses the same handle, `stopPersistent()` removes the loop after playing exit, and `clear()` removes all nodes and timers.

- [ ] **Step 2: Run Node tests and confirm missing APIs**

```powershell
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
```

Expected: first command fails because the router does not exist; second fails because persistent APIs do not exist.

- [ ] **Step 3: Implement the pure router and multi-layer player**

Keep manifest resolution independent from DOM code. The player must maintain one replaceable one-shot layer plus a `Map` of persistent handles. Use separate generations per handle so starting a normal attack never cancels a buff loop.

- [ ] **Step 4: Add minimal battle metadata**

At existing `emitCombatVfx` call sites, pass `characterId` for player normal attacks and `characterId + skillId` for active skills. Add a small buff snapshot synchronizer that compares stable buff keys before/after existing buff updates and emits `enter`, refresh, or `exit`; do not move or duplicate buff duration calculations.

```javascript
emitCombatVfx('enemy', isCrit ? 'crit' : 'hit', isCrit ? '暴擊' : '', {
  characterId: getPlayerVfxCharacterId(gameState.player.class),
  skillId: 'qingfeng_sweep',
  phase: 'main'
});
```

- [ ] **Step 5: Load and cache-bust scripts**

Load `js/combat-vfx-router.js` before `js/combat-vfx-player.js`, bump both query strings, and bump the service-worker cache version if these resources are precached.

- [ ] **Step 6: Run syntax and focused tests**

```powershell
node --check js/combat-vfx-router.js
node --check js/combat-vfx-player.js
node --check js/game.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
node tmp/test-shared-skill-active-combat.js
node tmp/test-shared-skill-passives.js
node tmp/test-combat-production-parity.js
```

Expected: every command exits `0`; combat parity fixtures are unchanged.

- [ ] **Step 7: Commit browser integration**

```powershell
git add -- js/combat-vfx-router.js js/combat-vfx-player.js js/game.js index.html tmp/test-premium-combat-vfx-router.js tmp/test-combat-vfx-player.js
git commit -m "feat: route premium character combat VFX"
```

---

### Task 6: Verify Premium Quality in Godot and the Real Browser

**Files:**
- Create: `tmp/qa-premium-combat-vfx-browser.js`
- Create: `tmp/premium-vfx-qingfeng-desktop.png`
- Create: `tmp/premium-vfx-lightning-desktop.png`
- Create: `tmp/premium-vfx-jade-buff-desktop.png`
- Create: `tmp/premium-vfx-mobile.png`

**Interfaces:**
- Consumes: exported assets, manifest, router, player, and existing local HTTP workflow.
- Produces: screenshot evidence and console/network assertions; no production API.

- [ ] **Step 1: Write the browser QA script**

The script must serve/open `http://localhost:8321/index.html`, test 1440×900 and 390×844, trigger each prototype through the public VFX APIs, capture its impact or steady-state frame, and assert: no page errors, no failed VFX requests, no horizontal overflow, no more than three persistent aura nodes, and all VFX nodes are removed after `clear()`.

- [ ] **Step 2: Run the full automated gate**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://tests/run_tests.gd
node tmp/test-premium-combat-vfx-router.js
node tmp/test-combat-vfx-player.js
node tmp/test-combat-production-parity.js
```

Expected: `VFX_TESTS_OK`; all Node scripts exit `0`.

- [ ] **Step 3: Run browser QA through normal HTTP**

```powershell
python -m http.server 8321
node tmp/qa-premium-combat-vfx-browser.js
```

Expected: screenshots are written; browser QA reports zero console errors, zero failed VFX requests, zero overflow, and zero stale VFX nodes.

- [ ] **Step 4: Inspect screenshots against the approved quality bar**

Reject the slice if any effect reads as flat geometry, an equal-width light bar, a regular circle as the main subject, a single-scale animation, or a color-swapped legacy effect. Confirm active skill scale is visibly above normal attack and jade loop remains legible without covering HP, enemy skills, or damage text.

- [ ] **Step 5: Present the three prototypes for user approval**

Show all four screenshots and, when practical, the Godot workshop playback. Do not begin the remaining nine-character batch until the user explicitly accepts the prototype quality.

- [ ] **Step 6: Commit QA automation only**

Keep screenshots under `tmp/` untracked unless the repository already tracks QA evidence.

```powershell
git add -- tmp/qa-premium-combat-vfx-browser.js
git commit -m "test: verify premium combat VFX rendering"
```
