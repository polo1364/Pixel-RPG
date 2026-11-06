# Godot Combat VFX Phase One Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an isolated Godot 4.7 VFX workshop that previews and exports the first common combat-feedback effects as transparent 512x512 PNG sequences, then plays those sequences from the existing browser battle event hooks without changing combat math.

**Architecture:** A self-contained `godot-vfx` project owns procedural effect composition, preview, catalog validation, and deterministic PNG export. Generated files are consumed by a small browser-side sequence player that wraps the existing `playCombatVfx` surface; the current CSS effects remain the fallback whenever a manifest entry or frame cannot load.

**Tech Stack:** Godot 4.7 stable, GDScript, Node.js assertion tests, plain HTML/CSS/JavaScript, existing GSAP/CSS battle motion.

## Global Constraints

- Do not move game logic, saves, balance values, or UI state into Godot.
- Output is transparent PNG sequence frames on a fixed `512x512` canvas in sRGB.
- The source orientation is player attacking right; directional effects must support horizontal mirroring for enemy attacks.
- Common feedback effects are `hit`, `heal`, `crit`, `dodge`, `guard`, `shield`, and `lifesteal`.
- Missing or broken PNG assets must fall back to the existing CSS effect and must never interrupt battle resolution.
- Damage values continue to come from `js/game.js`; the VFX layer only displays supplied event data.
- Existing user changes in the dirty worktree must not be reverted or folded into unrelated commits.

---

## File Structure

- `godot-vfx/project.godot`: isolated Godot 4.7 project and transparent rendering defaults.
- `godot-vfx/scenes/vfx_workshop.tscn`: preview UI, 512x512 preview viewport, background toggle, playback controls, and export button.
- `godot-vfx/scripts/vfx_catalog.gd`: stable IDs, frame counts, durations, colors, and validation.
- `godot-vfx/scripts/combat_feedback_effect.gd`: procedural composition for the seven common feedback effects.
- `godot-vfx/scripts/vfx_workshop.gd`: preview selection, play, pause, stepping, mirroring, and cleanup.
- `godot-vfx/scripts/png_sequence_exporter.gd`: deterministic transparent frame capture and manifest generation.
- `godot-vfx/scripts/export_cli.gd`: headless command-line export entry point.
- `godot-vfx/tests/run_tests.gd`: lightweight GDScript test runner.
- `godot-vfx/tests/test_vfx_catalog.gd`: catalog and naming contract checks.
- `godot-vfx/tests/test_png_exporter.gd`: export path and manifest checks.
- `assets/battles/vfx/manifest.json`: browser-facing sequence metadata.
- `assets/battles/vfx/common/<effect-id>/`: generated PNG frames.
- `js/combat-vfx-player.js`: manifest loader, preload cache, playback, mirroring, cleanup, and fallback result.
- `tmp/test-combat-vfx-player.js`: Node DOM-stub contract tests.
- `css/xuanyuan-theme.css`: image-sequence layer positioning and reduced-motion behavior.
- `index.html`: load `combat-vfx-player.js` before `ui-motion.js`.

---

### Task 1: Create the Isolated Godot VFX Project

**Files:**
- Create: `godot-vfx/project.godot`
- Create: `godot-vfx/scenes/vfx_workshop.tscn`
- Create: `godot-vfx/scripts/vfx_workshop.gd`
- Create: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Produces: a Godot project that opens independently from the web game and exposes a `SubViewport` named `PreviewViewport` at exactly `512x512`.
- Produces: `VfxWorkshop.clear_preview() -> void` for later exporters and tests.

- [ ] **Step 1: Write the failing project smoke test**

Create `godot-vfx/tests/run_tests.gd` with a first check that loads the workshop scene and validates the viewport:

```gdscript
extends SceneTree

func _init() -> void:
    var packed := load("res://scenes/vfx_workshop.tscn") as PackedScene
    assert(packed != null, "workshop scene must load")
    var workshop := packed.instantiate()
    root.add_child(workshop)
    var viewport := workshop.get_node("PreviewViewport") as SubViewport
    assert(viewport.size == Vector2i(512, 512), "preview must be 512x512")
    assert(viewport.transparent_bg, "preview background must be transparent")
    workshop.queue_free()
    print("VFX_TESTS_OK")
    quit(0)
```

- [ ] **Step 2: Run the smoke test and verify it fails**

Run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://tests/run_tests.gd
```

Expected: non-zero exit because `project.godot` or `vfx_workshop.tscn` does not exist.

- [ ] **Step 3: Add the minimal Godot project and workshop scene**

Set the main scene and renderer in `project.godot`:

```ini
[application]
config/name="Idle RPG VFX Workshop"
run/main_scene="res://scenes/vfx_workshop.tscn"

[display]
window/size/viewport_width=960
window/size/viewport_height=720
window/size/window_width_override=960
window/size/window_height_override=720

[rendering]
renderer/rendering_method="gl_compatibility"
renderer/rendering_method.mobile="gl_compatibility"
environment/defaults/default_clear_color=Color(0, 0, 0, 0)
```

Build `vfx_workshop.tscn` with a root `Control`, a `SubViewportContainer`, `PreviewViewport`, `EffectRoot`, effect selector, playback controls, mirror toggle, checkerboard preview toggle, and export button. Attach `vfx_workshop.gd` and implement cleanup:

```gdscript
func clear_preview() -> void:
    for child in %EffectRoot.get_children():
        child.queue_free()
    await get_tree().process_frame
```

- [ ] **Step 4: Run the smoke test and open the workshop**

Run the headless command from Step 2. Expected: `VFX_TESTS_OK` and exit code `0`.

Then run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64.exe' --editor --path godot-vfx
```

Expected: centered preview canvas and controls fit inside a `960x720` window without clipped labels.

- [ ] **Step 5: Commit the project shell**

```powershell
git add -- godot-vfx/project.godot godot-vfx/scenes/vfx_workshop.tscn godot-vfx/scripts/vfx_workshop.gd godot-vfx/tests/run_tests.gd
git commit --only -- godot-vfx/project.godot godot-vfx/scenes/vfx_workshop.tscn godot-vfx/scripts/vfx_workshop.gd godot-vfx/tests/run_tests.gd -m "feat: add Godot VFX workshop shell"
```

---

### Task 2: Define and Validate the Common VFX Catalog

**Files:**
- Create: `godot-vfx/scripts/vfx_catalog.gd`
- Create: `godot-vfx/tests/test_vfx_catalog.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Produces: `VfxCatalog.get_effect(effect_id: StringName) -> Dictionary`.
- Produces: `VfxCatalog.get_effect_ids() -> Array[StringName]`.
- Produces: dictionaries with `id`, `frames`, `duration`, `color`, `accent`, `shake`, and `directional`.

- [ ] **Step 1: Write catalog contract tests**

```gdscript
extends RefCounted

const REQUIRED_IDS: Array[StringName] = [
    &"hit", &"heal", &"crit", &"dodge", &"guard", &"shield", &"lifesteal"
]

func run() -> void:
    var catalog = load("res://scripts/vfx_catalog.gd")
    assert(catalog.get_effect_ids() == REQUIRED_IDS)
    for effect_id in REQUIRED_IDS:
        var item: Dictionary = catalog.get_effect(effect_id)
        assert(item.id == effect_id)
        assert(item.frames >= 12 and item.frames <= 18)
        assert(item.duration > 0.0)
        assert(item.color is Color and item.accent is Color)
```

Load and call this test from `run_tests.gd` before printing success.

- [ ] **Step 2: Run tests and verify the catalog test fails**

Run the Task 1 headless command.

Expected: failure loading `res://scripts/vfx_catalog.gd`.

- [ ] **Step 3: Implement the immutable catalog**

Use stable ASCII IDs and explicit values:

```gdscript
class_name VfxCatalog

const EFFECTS := {
    &"hit": {"id": &"hit", "frames": 14, "duration": 0.46, "color": Color("f05a45"), "accent": Color("ffd29a"), "shake": 5.0, "directional": true},
    &"heal": {"id": &"heal", "frames": 16, "duration": 0.72, "color": Color("55d890"), "accent": Color("d9ffe4"), "shake": 0.0, "directional": false},
    &"crit": {"id": &"crit", "frames": 18, "duration": 0.58, "color": Color("ffca4f"), "accent": Color("fff6cf"), "shake": 9.0, "directional": true},
    &"dodge": {"id": &"dodge", "frames": 14, "duration": 0.48, "color": Color("a7e7dc"), "accent": Color("f4ffff"), "shake": 0.0, "directional": true},
    &"guard": {"id": &"guard", "frames": 14, "duration": 0.54, "color": Color("d6b56f"), "accent": Color("fff0b7"), "shake": 3.0, "directional": false},
    &"shield": {"id": &"shield", "frames": 18, "duration": 0.74, "color": Color("65c9d4"), "accent": Color("e1ffff"), "shake": 2.0, "directional": false},
    &"lifesteal": {"id": &"lifesteal", "frames": 18, "duration": 0.76, "color": Color("c33466"), "accent": Color("ffd0df"), "shake": 1.0, "directional": true},
}
```

Return duplicated dictionaries so callers cannot mutate the constants.

- [ ] **Step 4: Run tests and verify success**

Expected: `VFX_TESTS_OK` and exit code `0`.

- [ ] **Step 5: Commit the catalog**

```powershell
git add -- godot-vfx/scripts/vfx_catalog.gd godot-vfx/tests/test_vfx_catalog.gd godot-vfx/tests/run_tests.gd
git commit --only -- godot-vfx/scripts/vfx_catalog.gd godot-vfx/tests/test_vfx_catalog.gd godot-vfx/tests/run_tests.gd -m "feat: define common combat VFX catalog"
```

---

### Task 3: Build the Seven Procedural Feedback Effects and Preview Controls

**Files:**
- Create: `godot-vfx/scripts/combat_feedback_effect.gd`
- Modify: `godot-vfx/scripts/vfx_workshop.gd`
- Modify: `godot-vfx/scenes/vfx_workshop.tscn`
- Create: `godot-vfx/tests/test_combat_feedback_effect.gd`
- Modify: `godot-vfx/tests/run_tests.gd`

**Interfaces:**
- Consumes: `VfxCatalog.get_effect(effect_id)`.
- Produces: `CombatFeedbackEffect.configure(effect_id: StringName, mirrored: bool) -> void`.
- Produces: `CombatFeedbackEffect.seek_normalized(progress: float) -> void`, where `progress` is clamped to `0.0...1.0` for deterministic preview and export.

- [ ] **Step 1: Write deterministic composition tests**

```gdscript
extends RefCounted

func run() -> void:
    var effect_script = load("res://scripts/combat_feedback_effect.gd")
    for effect_id in VfxCatalog.get_effect_ids():
        var effect = effect_script.new()
        effect.configure(effect_id, false)
        effect.seek_normalized(0.5)
        assert(effect.effect_id == effect_id)
        assert(effect.get_visual_node_count() > 0)
        effect.seek_normalized(-1.0)
        assert(effect.progress == 0.0)
        effect.seek_normalized(2.0)
        assert(effect.progress == 1.0)
```

- [ ] **Step 2: Run tests and verify failure**

Expected: failure loading `combat_feedback_effect.gd`.

- [ ] **Step 3: Implement one deterministic procedural node**

Use `Node2D`, `Line2D`, `Polygon2D`, `GPUParticles2D`, and generated `GradientTexture2D` resources. Do not use random values during `seek_normalized`; seed all decorative offsets from `effect_id.hash()` during `configure`.

Implement each visual signature:

- `hit`: diagonal red-gold slash plus short radial sparks.
- `crit`: thicker crossed slash, white center flash, and larger gold shock ring.
- `dodge`: two fading cyan ink silhouettes moving opposite the attack direction.
- `guard`: compact gold hexagonal guard plane and a shallow impact ripple.
- `shield`: cyan circular barrier with rotating seal marks and an inward ripple.
- `heal`: green-gold lotus arc and upward spirit motes.
- `lifesteal`: crimson target droplets curve inward, then finish with a green pulse.

The public seek contract must remain deterministic:

```gdscript
func seek_normalized(value: float) -> void:
    progress = clampf(value, 0.0, 1.0)
    _update_primary_shape(progress)
    _update_particles(progress)
    _update_opacity(progress)
```

- [ ] **Step 4: Connect workshop controls**

Populate the selector from `VfxCatalog.get_effect_ids()`. Implement play, pause, previous frame, next frame, restart, mirror, and background-preview toggle. Every selection change must call `await clear_preview()` before adding a new effect. Keep text outside the `PreviewViewport` so exported PNGs contain no editor UI.

- [ ] **Step 5: Run automated and visual checks**

Run the headless suite. Expected: `VFX_TESTS_OK`.

Open the editor and inspect all seven effects at 100%, 50%, and mirrored playback. Expected: no effect crosses the canvas bounds, no text is clipped, and enemy mirroring reverses directional movement.

- [ ] **Step 6: Commit procedural effects**

```powershell
git add -- godot-vfx/scripts/combat_feedback_effect.gd godot-vfx/scripts/vfx_workshop.gd godot-vfx/scenes/vfx_workshop.tscn godot-vfx/tests/test_combat_feedback_effect.gd godot-vfx/tests/run_tests.gd
git commit --only -- godot-vfx/scripts/combat_feedback_effect.gd godot-vfx/scripts/vfx_workshop.gd godot-vfx/scenes/vfx_workshop.tscn godot-vfx/tests/test_combat_feedback_effect.gd godot-vfx/tests/run_tests.gd -m "feat: add common combat feedback effects"
```

---

### Task 4: Export Transparent PNG Sequences and Manifest

**Files:**
- Create: `godot-vfx/scripts/png_sequence_exporter.gd`
- Create: `godot-vfx/scripts/export_cli.gd`
- Create: `godot-vfx/tests/test_png_exporter.gd`
- Modify: `godot-vfx/tests/run_tests.gd`
- Generate: `assets/battles/vfx/manifest.json`
- Generate: `assets/battles/vfx/common/<effect-id>/<effect-id>_001.png` through each catalog frame count.

**Interfaces:**
- Consumes: `CombatFeedbackEffect.configure` and `seek_normalized`.
- Produces: `PngSequenceExporter.export_effect(effect_id: StringName, output_root: String) -> Dictionary`.
- Produces: browser manifest entries `{path, frames, duration, directional}`.

- [ ] **Step 1: Write exporter path and manifest tests**

```gdscript
extends RefCounted

func run() -> void:
    var exporter = load("res://scripts/png_sequence_exporter.gd").new()
    assert(exporter.frame_name(&"hit", 0) == "hit_001.png")
    assert(exporter.frame_name(&"crit", 17) == "crit_018.png")
    var entry := exporter.manifest_entry(&"hit", "assets/battles/vfx/common/hit")
    assert(entry.frames == 14)
    assert(entry.duration == 0.46)
    assert(entry.directional == true)
```

- [ ] **Step 2: Run tests and verify failure**

Expected: failure loading `png_sequence_exporter.gd`.

- [ ] **Step 3: Implement deterministic viewport capture**

For each frame, set `progress = frame_index / float(frame_count - 1)`, wait for the viewport to render, retrieve `viewport.get_texture().get_image()`, verify `FORMAT_RGBA8`, and save to a temporary filename before renaming it into place. Delete only the target effect's stale numbered frames after the complete replacement sequence succeeds.

Manifest shape:

```json
{
  "version": 1,
  "canvas": [512, 512],
  "effects": {
    "hit": {
      "path": "assets/battles/vfx/common/hit/hit_{frame}.png",
      "frames": 14,
      "duration": 0.46,
      "directional": true
    }
  }
}
```

- [ ] **Step 4: Add a headless export entry point**

`export_cli.gd` accepts an optional effect ID after `--`; without one it exports all seven effects. It exits non-zero and prints `VFX_EXPORT_ERROR <effect-id>` on failure, otherwise prints `VFX_EXPORT_OK <count>`.

- [ ] **Step 5: Export and inspect the first asset batch**

Run:

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://scripts/export_cli.gd -- --output ../assets/battles/vfx
```

Expected: `VFX_EXPORT_OK 7`; every PNG reports `512x512`, has an alpha channel, and manifest frame counts match file counts.

- [ ] **Step 6: Commit exporter and generated assets**

```powershell
git add -- godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/scripts/export_cli.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/run_tests.gd assets/battles/vfx
git commit --only -- godot-vfx/scripts/png_sequence_exporter.gd godot-vfx/scripts/export_cli.gd godot-vfx/tests/test_png_exporter.gd godot-vfx/tests/run_tests.gd assets/battles/vfx -m "feat: export common combat VFX sequences"
```

---

### Task 5: Add the Browser PNG Sequence Player with CSS Fallback

**Files:**
- Create: `js/combat-vfx-player.js`
- Create: `tmp/test-combat-vfx-player.js`
- Modify: `index.html` near the closing script list.
- Modify: `css/xuanyuan-theme.css` after the existing `.vfx-burst` rules.
- Modify: `js/ui-enhance.js` inside `playCombatVfx(payload)`.

**Interfaces:**
- Consumes: existing payload `{side, kind, text, amount, color}` from `emitCombatVfx`.
- Produces: `window.CombatVfxPlayer.play(payload) -> Promise<boolean>`; returns `true` only when an image sequence started.
- Produces: `window.CombatVfxPlayer.clear() -> void` for battle end and interruption cleanup.

- [ ] **Step 1: Write Node contract tests**

Create a minimal DOM/Image/fetch stub and assert:

```javascript
assert.strictEqual(await player.play({ side: 'enemy', kind: 'unknown' }), false);
assert.strictEqual(await player.play({ side: 'enemy', kind: 'hit' }), true);
assert.strictEqual(layer.children.length, 1);
assert.strictEqual(layer.children[0].classList.contains('is-mirrored'), false);

player.clear();
assert.strictEqual(layer.children.length, 0);

await player.play({ side: 'player', kind: 'hit' });
assert.strictEqual(layer.children[0].classList.contains('is-mirrored'), true);
```

Also test a rejected frame load returns `false` and leaves no image node.

- [ ] **Step 2: Run the Node test and verify failure**

Run:

```powershell
node tmp/test-combat-vfx-player.js
```

Expected: failure because `js/combat-vfx-player.js` does not exist.

- [ ] **Step 3: Implement manifest loading and playback**

Expose a single frozen API. Load `assets/battles/vfx/manifest.json` once, preload the selected sequence, append one fixed-position image to `#vfx-layer`, and advance frames with `requestAnimationFrame` based on elapsed time rather than one timer per frame. Use a generation token so `clear()` prevents stale async loads from appending nodes.

Core fallback contract:

```javascript
async function play(payload) {
    var entry = await getEntry(payload.kind);
    if (!entry) return false;
    var frames = await preload(entry);
    if (frames.length !== entry.frames) return false;
    mountAndAnimate(payload, entry, frames);
    return true;
}
```

- [ ] **Step 4: Add positioning CSS and reduced-motion behavior**

Add a stable `512x512` visual layer centered on the current battle anchor, scaled with `clamp()` but never allowed to alter layout. Use `transform: translate(-50%, -50%) scaleX(-1)` for mirrored playback. Under `prefers-reduced-motion: reduce`, show only the middle frame for `180ms` and retain the existing damage text.

- [ ] **Step 5: Preserve the current CSS effect as fallback**

Load `js/combat-vfx-player.js` immediately before `js/ui-enhance.js`. In `playCombatVfx`, always keep combat text and anchor pulse, but request the PNG sequence before creating the old burst:

```javascript
var imagePlayback = window.CombatVfxPlayer
    ? window.CombatVfxPlayer.play(payload)
    : Promise.resolve(false);

imagePlayback.then(function (started) {
    if (!started) spawnCombatBurst(side, kind);
});
```

Do not move or alter damage calculation calls in `js/game.js`.

- [ ] **Step 6: Run unit tests and existing event-wiring checks**

Run:

```powershell
node tmp/test-combat-vfx-player.js
node tmp/test-screen-overlay-display.js
node tmp/test-class-ultimate-ui.js
node tmp/test-monster-skill-ui.js
```

Expected: all commands exit `0`; the new test prints `combat-vfx-player tests passed`.

- [ ] **Step 7: Commit browser integration**

```powershell
git add -- js/combat-vfx-player.js tmp/test-combat-vfx-player.js index.html css/xuanyuan-theme.css js/ui-enhance.js
git commit --only -- js/combat-vfx-player.js tmp/test-combat-vfx-player.js index.html css/xuanyuan-theme.css js/ui-enhance.js -m "feat: play exported combat VFX sequences"
```

---

### Task 6: Browser Visual QA and Cleanup Verification

**Files:**
- Modify if defects are found: `js/combat-vfx-player.js`
- Modify if defects are found: `css/xuanyuan-theme.css`
- Create: `tmp/qa-combat-vfx-browser.js`
- Create: `tmp/combat-vfx-desktop.png`
- Create: `tmp/combat-vfx-mobile.png`

**Interfaces:**
- Consumes: the finished workshop output and browser sequence player.
- Produces: repeatable desktop/mobile QA that confirms layout stability and cleanup.

- [ ] **Step 1: Write the browser QA script**

Use Playwright to open `http://localhost:8321/index.html`, wait for the game UI, call `playCombatVfx` for all seven kinds on both sides, and assert after each animation:

```javascript
await page.evaluate(() => window.playCombatVfx({ side: 'enemy', kind: 'crit', text: '-999' }));
await page.waitForTimeout(900);
assert.strictEqual(await page.locator('.combat-vfx-sequence').count(), 0);
assert.strictEqual(await page.locator('.vfx-dmg.vfx-crit').count(), 0);
```

Record the center panel bounding box before and during playback and assert width and height changes are less than `1px`.

- [ ] **Step 2: Start the existing local server and run desktop QA**

Run `start_server.bat`, then run the QA script at `1440x900`.

Expected: all effects remain inside the arena, damage text does not cover the enemy HP text, and no animation changes grid dimensions.

- [ ] **Step 3: Run mobile QA**

Run at `390x844`.

Expected: the `512x512` source scales down without horizontal overflow, labels remain readable, and mirrored player/enemy effects still point toward their target.

- [ ] **Step 4: Verify interruption and fallback manually**

Start an effect, stop battle before it finishes, and confirm no sequence remains. Temporarily request `kind: 'missing-test'` and confirm the existing CSS burst and damage text still display without a console error.

- [ ] **Step 5: Run the full phase-one verification set**

```powershell
& 'D:\Download\Godot_v4.7-stable_win64.exe\Godot_v4.7-stable_win64_console.exe' --headless --path godot-vfx --script res://tests/run_tests.gd
node tmp/test-combat-vfx-player.js
node tmp/test-screen-overlay-display.js
node tmp/test-class-ultimate-ui.js
node tmp/test-monster-skill-ui.js
node tmp/qa-combat-vfx-browser.js
```

Expected: Godot prints `VFX_TESTS_OK`; Node tests exit `0`; browser QA saves both screenshots and reports no overflow, clipping, stale nodes, or layout shift.

- [ ] **Step 6: Commit QA artifacts and any focused fixes**

```powershell
git add -- tmp/qa-combat-vfx-browser.js tmp/combat-vfx-desktop.png tmp/combat-vfx-mobile.png js/combat-vfx-player.js css/xuanyuan-theme.css
git commit --only -- tmp/qa-combat-vfx-browser.js tmp/combat-vfx-desktop.png tmp/combat-vfx-mobile.png js/combat-vfx-player.js css/xuanyuan-theme.css -m "test: verify combat VFX across viewports"
```

---

## Phase-One Completion Gate

Phase one is complete only when:

- Godot opens the workshop and all seven effects can be previewed, stepped, mirrored, and cleared.
- Headless export produces the exact catalog frame counts as transparent `512x512` PNGs.
- The browser plays exported frames for both combat sides without changing battle math.
- Missing assets fall back to existing CSS effects.
- Desktop and mobile QA show no clipping, overlap, stale nodes, or layout shift.
- Existing combat UI and monster/class skill tests continue to pass.

Later plans will cover player skill-specific compositions, then region-aware monster and dungeon skill compositions. Those plans consume this phase's catalog, exporter, manifest, and browser player without changing their public interfaces.
