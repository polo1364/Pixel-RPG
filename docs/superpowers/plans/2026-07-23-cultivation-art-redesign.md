# Cultivation Art Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all 200 cultivation catalog images with individually generated black-and-gold realistic xianxia item artwork.

**Architecture:** Keep every existing catalog ID and WebP path unchanged so the image replacement has no gameplay or save-data impact. Generate eight representative production images first, validate them at the real 96px card size, then replace the remaining images in four bounded batches.

**Tech Stack:** Built-in image generation, WebP asset conversion, static HTML/CSS/JavaScript application, Node.js asset tests, browser visual verification.

## Global Constraints

- Use the approved A direction: dark black-and-gold background, realistic materials, classical xianxia objects, mystical formation lighting.
- Every image has one clear primary subject and remains readable at 96px.
- Do not include text, watermarks, people, modern objects, or abstract geometric placeholders.
- Images must not differ only by color, rotation, or reuse of one object template.
- Preserve all existing IDs, filenames, WebP paths, gameplay data, and save compatibility.

---

### Task 1: Eight-image quality gate

**Files:**
- Replace: `assets/cultivation/techniques/ct_azure_edge.webp`
- Replace: `assets/cultivation/techniques/ct_dragon_body.webp`
- Replace: `assets/cultivation/alchemy/ca_dew_qi.webp`
- Replace: `assets/cultivation/alchemy/ca_minor_gate.webp`
- Replace: `assets/cultivation/forging/cf_pine_sword.webp`
- Replace: `assets/cultivation/forging/cf_spirit_buckler.webp`
- Replace: `assets/cultivation/enlightenment/ce_combat_qi_rainbow.webp`
- Replace: `assets/cultivation/enlightenment/ce_alchemy_flame_control.webp`
- Test: `tmp/test-cultivation-generated-assets.js`

**Interfaces:**
- Consumes: exact asset paths from `window.CultivationContent.assetEntries`.
- Produces: eight production-quality WebP files using unchanged catalog paths.

- [ ] **Step 1: Record the current failing visual quality**

Inspect the eight target files and confirm that any programmatic geometric image fails the approved A-direction visual requirements.

- [ ] **Step 2: Generate eight independent source images**

Issue one built-in image-generation request for each target. Every prompt must specify the exact item name, item type, unique object silhouette, approved A direction, square framing, no text, no people, no watermark, and strong 96px readability.

- [ ] **Step 3: Convert and install each source**

Convert each selected source to a 256×256 WebP at quality 88 or higher and write it to the exact target path without changing catalog data.

- [ ] **Step 4: Run asset verification**

Run:

```powershell
node tmp/test-cultivation-generated-assets.js
```

Expected: `PASS 200 unique cultivation artworks`.

- [ ] **Step 5: Verify the eight images in the game**

Open the cultivation modal and inspect 功法、煉丹、煉器、悟道 at desktop and 390px mobile widths. Confirm no broken images, no horizontal overflow, readable subjects, and visual consistency with existing equipment artwork.

- [ ] **Step 6: Obtain user quality approval**

Present one contact sheet containing the eight installed images. Do not begin the remaining 192 replacements until the user approves this gate.

### Task 2: Replace the remaining 192 assets

**Files:**
- Replace: remaining files under `assets/cultivation/techniques/`
- Replace: remaining files under `assets/cultivation/alchemy/`
- Replace: remaining files under `assets/cultivation/forging/`
- Replace: remaining files under `assets/cultivation/enlightenment/`
- Test: `tmp/test-cultivation-generated-assets.js`

**Interfaces:**
- Consumes: the approved prompt structure and quality bar from Task 1.
- Produces: 200 total individually generated cultivation WebP assets.

- [ ] **Step 1: Generate the remaining 38 technique images**

Generate each image independently from its catalog name, category, tier, and source description. Use books, scrolls, jade slips, sword manuals, beast tomes, and soul scriptures with distinct silhouettes.

- [ ] **Step 2: Generate the remaining 48 alchemy images**

Generate each image independently using pills, furnaces, bottles, herbs, and breakthrough elixirs with function-specific material and lighting cues.

- [ ] **Step 3: Generate the remaining 48 forging images**

Generate each image independently using the exact weapon, armor, accessory, artifact, or catalyst identity from the catalog.

- [ ] **Step 4: Generate the remaining 58 enlightenment images**

Generate each image independently as a concrete combat, technique, alchemy, or forging revelation. Use recognizable objects and phenomena rather than empty geometric symbols.

- [ ] **Step 5: Convert and install every accepted source**

Convert accepted outputs to 256×256 WebP, quality 88 or higher, preserving every existing asset path.

- [ ] **Step 6: Run asset verification after each category**

Run:

```powershell
node tmp/test-cultivation-generated-assets.js
```

Expected after the final category: `PASS 200 unique cultivation artworks`.

### Task 3: Full regression and browser acceptance

**Files:**
- Test: `tmp/test-cultivation-content-catalog.js`
- Test: `tmp/test-cultivation-expanded-ui.js`
- Test: `tmp/test-cultivation-generated-assets.js`

**Interfaces:**
- Consumes: all 200 installed WebP assets.
- Produces: verified desktop/mobile catalog rendering with no missing images.

- [ ] **Step 1: Run cultivation tests**

Run:

```powershell
node tmp/test-cultivation-content-catalog.js
node tmp/test-cultivation-expanded-ui.js
node tmp/test-cultivation-generated-assets.js
```

Expected: all three commands exit 0.

- [ ] **Step 2: Run the complete test suite**

Run every `tmp/test-*.js` file and require zero failures.

- [ ] **Step 3: Verify desktop rendering**

Open all four cultivation tabs. Confirm 40/50/50/60 cards, zero broken images, no console errors, and no image 404 responses.

- [ ] **Step 4: Verify mobile rendering**

Set viewport to 390×844. Confirm single-column cards, no horizontal overflow, and recognizable image subjects.

- [ ] **Step 5: Review the final diff**

Confirm no cultivation data, gameplay logic, IDs, or save migration code changed as part of the art-only replacement.
