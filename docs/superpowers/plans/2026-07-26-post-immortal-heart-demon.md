# Post-Immortal Realms and Heart Demons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend cultivation beyond True Immortal with nine realms and add a five-axis heart-demon system that affects daily play, cleansing, and breakthrough trials without breaking existing saves.

**Architecture:** Keep the existing static HTML/CSS/JavaScript application and add three focused global modules: a post-immortal realm catalog, a pure heart-demon state engine, and a heart-demon UI adapter. `game.js` remains the orchestration layer and calls these modules at existing save, battle, crafting, cultivation, and tribulation boundaries.

**Tech Stack:** Browser JavaScript (IIFE globals), static HTML/CSS, Node.js assertion tests, WebP assets, local HTTP server, in-app browser verification.

## Global Constraints

- Preserve all existing realm IDs and append nine new IDs after `true_immortal`.
- Each new realm has exactly nine layers.
- Heart-demon values are integers or finite numbers clamped to `0–100`.
- Offline time and merely enabling automatic battle never increase heart demons.
- Failure never drops a realm, permanently removes stats, or damages equipment.
- Heart-demon trial failure loses 5% of the current realm requirement, applies a 30-minute penalty, and caps breakthrough penalty stacks at two.
- Generate exactly 24 distinct A1 black-gold xianxia WebP assets: nine realm scenes and fifteen heart-demon stage images.
- UI text is Traditional Chinese; raw IDs and English effect keys must never be user-visible.
- Desktop uses a 65/35 realm/heart-demon layout; 390px mobile stacks vertically without horizontal overflow.
- Existing inline handlers, DOM IDs, save behavior, battle HP synchronization, surrender behavior, and cultivation contracts remain intact unless explicitly changed below.

---

## File Structure

**Create**

- `js/post-immortal-realms.js` — immutable catalog for the nine appended realms and their unlock metadata.
- `js/heart-demon-system.js` — pure normalization, accumulation, cleansing, effects, trial, and migration rules.
- `js/heart-demon-events.js` — immutable event choices, five cleansing pill definitions, and trial skill profiles.
- `js/heart-demon-ui.js` — realm-page panel rendering and user actions.
- `css/heart-demon-ui.css` — desktop/mobile layout, stages, meters, and detail panel.
- `tmp/test-post-immortal-realms.js` — realm order, layers, requirements, bonuses, and catalog contract.
- `tmp/test-heart-demon-system.js` — engine unit tests.
- `tmp/test-heart-demon-save-migration.js` — legacy, malformed, and round-trip save tests.
- `tmp/test-heart-demon-game-wiring.js` — source caps, offline exclusion, crafting, and breakthrough integration contract.
- `tmp/test-heart-demon-ui.js` — DOM and responsive contract.
- `tmp/test-heart-demon-assets.js` — existence, WebP decode, dimensions, uniqueness, and catalog mapping.
- `assets/cultivation/realms/*.webp` — nine new realm scenes.
- `assets/cultivation/heart-demons/*.webp` — fifteen heart-demon stage images.

**Modify**

- `index.html` — load the new CSS/scripts and add stable realm-page panel containers.
- `js/game.js` — append realm catalog, migrate state, call source hooks, add cleansing recipes, and route breakthrough through the heart-demon trial.
- `js/cultivation-content.js` — expose new realm ranks and five resistance enlightenment nodes without changing existing catalog IDs.
- `js/cultivation-expanded-ui.js` — render new heart-demon resistance nodes and refresh the heart-demon panel after cultivation actions.
- `tmp/test-cultivation-content-catalog.js` — cover added resistance nodes and new realm ranks.
- `tmp/test-cultivation-system-integrity.js` — ensure old and new realm gates remain compatible.

---

### Task 1: Post-Immortal Realm Catalog

**Files:**
- Create: `js/post-immortal-realms.js`
- Create: `tmp/test-post-immortal-realms.js`
- Modify: `index.html`
- Modify: `js/game.js:346-356`
- Modify: `js/cultivation-content.js:213`

**Interfaces:**
- Consumes: existing realm object shape `{id,name,icon,maxLayers,baseExp,expMultiplier,color,bonus}`.
- Produces: `window.PostImmortalRealms.realms`, `getById(id)`, `getNext(id)`, and `isFinal(id)`.

- [ ] **Step 1: Write the failing realm catalog test**

```js
const assert = require('assert');
global.window = global;
require('../js/post-immortal-realms.js');

const realms = PostImmortalRealms.realms;
assert.deepStrictEqual(realms.map(item => item.id), [
  'earth_immortal','heaven_immortal','golden_immortal','mystic_immortal',
  'taiyi_golden_immortal','daluo_golden_immortal',
  'nine_heavens_mystic_immortal','divine_lord','divine_king'
]);
assert(realms.every(item => item.maxLayers === 9));
assert(realms.every((item, index) => index === 0 || item.baseExp > realms[index - 1].baseExp));
assert.strictEqual(PostImmortalRealms.getNext('earth_immortal').id, 'heaven_immortal');
assert.strictEqual(PostImmortalRealms.isFinal('divine_king'), true);
console.log('PASS post-immortal realm catalog');
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-post-immortal-realms.js`  
Expected: FAIL with `Cannot find module '../js/post-immortal-realms.js'`.

- [ ] **Step 3: Implement the immutable realm catalog**

```js
(function initPostImmortalRealms(global){
  'use strict';
  const definitions = [
    ['earth_immortal','地仙境',52000,2.20,{atk:48,def:48,hp:240},'心魔抗性、仙階裝備'],
    ['heaven_immortal','天仙境',119600,2.25,{atk:62,def:58,hp:300},'新悟道層、天劫事件'],
    ['golden_immortal','金仙境',275080,2.30,{atk:78,def:76,hp:390},'永久減傷、仙丹'],
    ['mystic_immortal','玄仙境',660192,2.35,{atk:98,def:92,hp:500},'功法協同強化'],
    ['taiyi_golden_immortal','太乙金仙境',1584461,2.40,{atk:125,def:118,hp:650},'五行與心魔互制'],
    ['daluo_golden_immortal','大羅金仙境',3961153,2.45,{atk:160,def:150,hp:840},'離線收益與行動速度強化'],
    ['nine_heavens_mystic_immortal','九天玄仙境',9902883,2.50,{atk:205,def:192,hp:1080},'高階副本、神階裝備'],
    ['divine_lord','神君境',25747496,2.55,{atk:265,def:248,hp:1400},'個人神域被動效果'],
    ['divine_king','神王境',66943490,2.60,{atk:345,def:320,hp:1820},'終局心魔試煉與道藏']
  ];
  const realms = Object.freeze(definitions.map(([id,name,baseExp,expMultiplier,bonus,unlock]) =>
    Object.freeze({id,name,icon:'✦',maxLayers:9,baseExp,expMultiplier,color:'#e8c875',bonus:Object.freeze(bonus),unlock})
  ));
  const byId = new Map(realms.map(item => [item.id,item]));
  global.PostImmortalRealms = Object.freeze({
    realms,
    getById:id => byId.get(id) || null,
    getNext:id => realms[realms.findIndex(item => item.id === id) + 1] || null,
    isFinal:id => id === realms[realms.length - 1].id
  });
})(typeof window !== 'undefined' ? window :globalThis);
```

- [ ] **Step 4: Load and append the catalog**

Add before `game.js` in `index.html`:

```html
<script src="js/post-immortal-realms.js?v=20260726a"></script>
```

Change the final existing realm to nine layers and append without duplicating data:

```js
{id:'true_immortal',name:'真仙',icon:'👑',maxLayers:9,baseExp:25600,expMultiplier:2.0,color:'#00FFFF',bonus:{atk:35,def:35,hp:180}},
...((typeof PostImmortalRealms !== 'undefined' && PostImmortalRealms.realms) || [])
```

Extend `CultivationContent.realmRanks` with ranks 6–10, grouping each unlock tier deliberately:

```js
earth_immortal:6,heaven_immortal:6,golden_immortal:7,mystic_immortal:7,
taiyi_golden_immortal:8,daluo_golden_immortal:8,
nine_heavens_mystic_immortal:9,divine_lord:9,divine_king:10
```

- [ ] **Step 5: Remove the hard-coded True Immortal cap**

Replace `cult.realm === 'true_immortal'` in `tryBreakthroughLayer()` with:

```js
const currentRealmIndex = CULTIVATION_REALMS.findIndex(item => item.id === cult.realm);
if(currentRealmIndex === CULTIVATION_REALMS.length - 1){
  const stored = Math.max(0,Number(cult.daoReserve) || 0);
  cult.daoReserve = stored + Math.max(0,Number(cult.cultivationExp) || 0);
  addLog('境界',`🌟 已達目前最高境界：${realm.name}，多餘修為已存入道藏`);
  return false;
}
```

- [ ] **Step 6: Run focused tests**

Run:

```powershell
node tmp/test-post-immortal-realms.js
node tmp/test-cultivation-content-catalog.js
node tmp/test-cultivation-system-integrity.js
```

Expected: all PASS.

- [ ] **Step 7: Commit**

```powershell
git add js/post-immortal-realms.js js/game.js js/cultivation-content.js index.html tmp/test-post-immortal-realms.js tmp/test-cultivation-content-catalog.js tmp/test-cultivation-system-integrity.js
git commit -m "feat: extend cultivation beyond true immortal"
```

---

### Task 2: Heart-Demon State Engine

**Files:**
- Create: `js/heart-demon-system.js`
- Create: `tmp/test-heart-demon-system.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: plain persisted heart-demon state and context `{now,offline,autoBattle,sourceCount,resistance}`.
- Produces: `normalize`, `add`, `cleanse`, `getStage`, `getDominant`, `getEffects`, `getBreakthroughTrial`, `resolveTrial`.

- [ ] **Step 1: Write failing tests for normalization and dominance**

```js
const assert = require('assert');
global.window = global;
require('../js/heart-demon-system.js');

const clean = HeartDemonSystem.normalize();
assert.deepStrictEqual(clean.values,{greed:0,wrath:0,ignorance:0,pride:0,suspicion:0});
assert.strictEqual(clean.dominant,null);

const malformed = HeartDemonSystem.normalize({
  values:{greed:150,wrath:-2,ignorance:'bad',pride:50,suspicion:50},
  recentSources:[]
});
assert.deepStrictEqual(malformed.values,{greed:100,wrath:0,ignorance:0,pride:50,suspicion:50});

const first = HeartDemonSystem.add(clean,'pride',30,'overlevel_win',{now:100});
const second = HeartDemonSystem.add(first.state,'suspicion',30,'loadout_churn',{now:200});
assert.strictEqual(second.state.dominant,'suspicion');
assert.strictEqual(second.actual,30);
```

- [ ] **Step 2: Write failing tests for exclusions, caps, stages, and cleansing**

```js
assert.strictEqual(HeartDemonSystem.add(clean,'greed',10,'auto_battle',{autoBattle:true}).actual,0);
assert.strictEqual(HeartDemonSystem.add(clean,'wrath',10,'offline_loss',{offline:true}).actual,0);
assert.strictEqual(HeartDemonSystem.getStage(24),'clear');
assert.strictEqual(HeartDemonSystem.getStage(25),'disturbed');
assert.strictEqual(HeartDemonSystem.getStage(50),'growth');
assert.strictEqual(HeartDemonSystem.getStage(75),'corruption');
assert.strictEqual(HeartDemonSystem.getStage(100),'eruption');
const cleansed = HeartDemonSystem.cleanse(second.state,'suspicion',12,'meditation');
assert.strictEqual(cleansed.state.values.suspicion,18);
assert.strictEqual(cleansed.actual,-12);
assert(cleansed.state.recentSources.length <= 20);
```

- [ ] **Step 3: Run tests and verify RED**

Run: `node tmp/test-heart-demon-system.js`  
Expected: FAIL because `js/heart-demon-system.js` does not exist.

- [ ] **Step 4: Implement the state schema and safe mutation API**

Use these constants and return shape:

```js
const TYPES = Object.freeze(['greed','wrath','ignorance','pride','suspicion']);
const DEFAULT_STATE = Object.freeze({
  version:1,
  values:Object.freeze({greed:0,wrath:0,ignorance:0,pride:0,suspicion:0}),
  resistances:Object.freeze({}),
  dominant:null,
  dominantUpdatedAt:0,
  recentSources:Object.freeze([]),
  activePenalty:null,
  breakthroughPenaltyStacks:0
});

// add/cleanse return:
// {state, actual, events:[{type,heartDemon,amount,source}]}
```

Implement daily/source caps as a single table, not scattered conditionals:

```js
const SOURCE_RULES = Object.freeze({
  extra_reward:{type:'greed',amount:4,dailyCap:20},
  repeated_defeat:{type:'wrath',amount:3,dailyCap:18},
  unprepared_breakthrough:{type:'ignorance',amount:8,dailyCap:16},
  reckless_low_hp:{type:'pride',amount:4,dailyCap:20},
  loadout_churn:{type:'suspicion',amount:3,dailyCap:15}
});
```

Apply resistance before clamping:

```js
const resisted = amount * (1 - Math.min(0.8,Math.max(0,Number(state.resistances[type]) || 0)));
const actual = Math.max(0,Math.min(resisted,ruleRemaining,valueRemaining));
```

- [ ] **Step 5: Implement effects and trial calculation**

Return only named numeric modifiers:

```js
getEffects(state) => ({
  atkPct:0,defPct:0,accuracyPct:0,dodgePct:0,
  healingPct:0,craftSuccessPct:0,enlightenmentPct:0,
  bossDamageTakenPct:0,companionEffectPct:0,resonanceEffectPct:0,
  cultivationPaused:false,breakthroughPct:0
})
```

`getBreakthroughTrial(state, realm)` returns:

```js
{
  required:boolean,
  dominant:'wrath',
  dominantStage:'corruption',
  difficulty:1.0,
  modifiers:[{type:'greed',stage:'growth',effectId:'healing_down'}]
}
```

- [ ] **Step 6: Run focused tests and commit**

Run: `node tmp/test-heart-demon-system.js`  
Expected: PASS.

```powershell
git add js/heart-demon-system.js index.html tmp/test-heart-demon-system.js
git commit -m "feat: add heart demon state engine"
```

---

### Task 3: Save Migration and Runtime Safety

**Files:**
- Create: `tmp/test-heart-demon-save-migration.js`
- Modify: `js/game.js:5415`
- Modify: `js/heart-demon-system.js`

**Interfaces:**
- Consumes: `loadedState.player.heartDemon`.
- Produces: normalized `gameState.player.heartDemon` and preserved `cultivation.daoReserve`.

- [ ] **Step 1: Write the failing migration test**

Use a VM fixture matching existing save-migration tests:

```js
assert.deepStrictEqual(migrateHeartDemon(undefined).values,{
  greed:0,wrath:0,ignorance:0,pride:0,suspicion:0
});
assert.strictEqual(migrateHeartDemon({values:{greed:999}}).values.greed,100);
assert.strictEqual(migrateHeartDemon({version:99,values:{futureType:50}}).values.greed,0);
assert.strictEqual(migrateCultivation({realm:'true_immortal',daoReserve:123}).daoReserve,123);
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-heart-demon-save-migration.js`  
Expected: FAIL because the save loader does not normalize `heartDemon`.

- [ ] **Step 3: Add one migration boundary in the existing load path**

Immediately after cultivation normalization:

```js
if(typeof HeartDemonSystem !== 'undefined'){
  loadedState.player.heartDemon = HeartDemonSystem.normalize(loadedState.player.heartDemon);
}
loadedState.player.cultivation.daoReserve =
  Math.max(0,Number(loadedState.player.cultivation.daoReserve) || 0);
```

If the module is unavailable, use a safe empty object and log once; do not reject the save.

- [ ] **Step 4: Verify save migration**

Run:

```powershell
node tmp/test-heart-demon-save-migration.js
node tmp/test-cultivation-save-migration.js
```

Expected: both PASS.

- [ ] **Step 5: Commit**

```powershell
git add js/game.js js/heart-demon-system.js tmp/test-heart-demon-save-migration.js
git commit -m "feat: migrate heart demon save state"
```

---

### Task 4: Events, Cleansing, and Daily Source Wiring

**Files:**
- Create: `js/heart-demon-events.js`
- Create: `tmp/test-heart-demon-game-wiring.js`
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `js/cultivation-content.js`
- Modify: `js/cultivation-expanded-ui.js`

**Interfaces:**
- Consumes: `HeartDemonSystem.add/cleanse`, game action context, materials, AP, enlightenment points.
- Produces: `HeartDemonEvents.events`, `cleansingPills`, `trialProfiles`, and `recordHeartDemonSource(type,source,context)`.

- [ ] **Step 1: Write failing event and wiring contracts**

```js
assert.strictEqual(HeartDemonEvents.cleansingPills.length,5);
assert.deepStrictEqual(
  HeartDemonEvents.cleansingPills.map(item => item.target),
  ['greed','wrath','ignorance','pride','suspicion']
);
assert(HeartDemonEvents.events.every(event => event.choices.length >= 2));
assert(gameSource.includes("recordHeartDemonSource('wrath','repeated_defeat'"));
assert(gameSource.includes("recordHeartDemonSource('ignorance','unprepared_breakthrough'"));
assert(gameSource.includes("HeartDemonSystem.cleanse"));
assert(!gameSource.includes("recordHeartDemonSource('greed','auto_battle'"));
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-heart-demon-game-wiring.js`  
Expected: FAIL because the event catalog and hooks do not exist.

- [ ] **Step 3: Implement immutable event definitions**

Each choice uses this exact shape:

```js
{
  id:'greed_illusion',
  heartDemon:'greed',
  minStage:'growth',
  choices:[
    {id:'take',label:'取走寶物',requirements:null,rewards:{goldMultiplier:1.5},heartDemonDelta:12},
    {id:'leave',label:'克制離開',requirements:null,rewards:{clarityMinutes:20},heartDemonDelta:-8},
    {id:'see_through',label:'看破幻境',requirements:{enlightenmentNode:'ce_technique_single_thought'},rewards:{heartDemonDelta:-18},heartDemonDelta:0}
  ]
}
```

- [ ] **Step 4: Add five cleansing pills and five resistance nodes**

Pills target exactly one heart demon and reduce `12 + qualityMultiplier * 3`. Resistance nodes cap at 20% each and are appended with new IDs:

```js
ce_heart_greed_resistance
ce_heart_wrath_resistance
ce_heart_ignorance_resistance
ce_heart_pride_resistance
ce_heart_suspicion_resistance
```

Do not rename or reorder the existing 60 enlightenment nodes; expose the five new nodes as a separate `heartDemonNodes` catalog rendered after the existing grid.

- [ ] **Step 5: Wire only confirmed source boundaries**

Add a safe adapter:

```js
function recordHeartDemonSource(type,source,context={}){
  if(typeof HeartDemonSystem === 'undefined' || !gameState?.player) return;
  const result = HeartDemonSystem.add(
    gameState.player.heartDemon,type,context.amount ?? 0,source,
    {...context,now:Date.now(),autoBattle:Boolean(gameState.autoExplore)}
  );
  gameState.player.heartDemon = result.state;
  if(result.actual > 0) HeartDemonUI?.refresh?.();
}
```

Call it after repeated defeats, confirmed extra-reward event choices, unprepared breakthrough attempts, reckless low-HP continuation, and thresholded configuration churn. Do not infer mind states from a single normal action.

- [ ] **Step 6: Verify and commit**

Run:

```powershell
node tmp/test-heart-demon-game-wiring.js
node tmp/test-cultivation-content-catalog.js
node tmp/test-cultivation-expanded-ui.js
```

Expected: all PASS.

```powershell
git add js/heart-demon-events.js js/game.js js/cultivation-content.js js/cultivation-expanded-ui.js index.html tmp/test-heart-demon-game-wiring.js tmp/test-cultivation-content-catalog.js tmp/test-cultivation-expanded-ui.js
git commit -m "feat: add heart demon events and cleansing"
```

---

### Task 5: Breakthrough Trial Integration

**Files:**
- Modify: `js/game.js:2463-2485`
- Modify: `js/heart-demon-events.js`
- Modify: `js/heart-demon-system.js`
- Create: `tmp/test-heart-demon-breakthrough.js`

**Interfaces:**
- Consumes: `HeartDemonSystem.getBreakthroughTrial(state, realm)`.
- Produces: `pendingHeartDemonTrial`, trial enemy configuration, success/failure resolution, and original tribulation continuation.

- [ ] **Step 1: Write failing breakthrough tests**

```js
const growth = stateWith({wrath:60,greed:25});
const trial = HeartDemonSystem.getBreakthroughTrial(growth,'earth_immortal');
assert.strictEqual(trial.required,true);
assert.strictEqual(trial.dominant,'wrath');
assert(trial.modifiers.some(item => item.type === 'greed'));

const failed = HeartDemonSystem.resolveTrial(growth,{
  won:false,now:1000,currentRealmRequirement:100000
});
assert.strictEqual(failed.cultivationLoss,5000);
assert.strictEqual(failed.state.breakthroughPenaltyStacks,1);
assert.strictEqual(failed.state.activePenalty.expiresAt,1000 + 30 * 60 * 1000);

const capped = HeartDemonSystem.resolveTrial({...failed.state,breakthroughPenaltyStacks:2},{
  won:false,now:2000,currentRealmRequirement:100000
});
assert.strictEqual(capped.state.breakthroughPenaltyStacks,2);
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-heart-demon-breakthrough.js`  
Expected: FAIL on missing trial resolution.

- [ ] **Step 3: Split trial preparation from existing tribulation**

Add:

```js
function prepareCultivationBreakthrough(currentRealm,nextRealm){
  const heartTrial = HeartDemonSystem?.getBreakthroughTrial(
    gameState.player.heartDemon,currentRealm.id
  );
  if(heartTrial?.required){
    startHeartDemonTrial(currentRealm,nextRealm,heartTrial);
    return;
  }
  startTribulation(currentRealm.id,nextRealm);
}
```

Keep `startTribulation()` as the existing authoritative success-rate path. A won heart-demon trial calls it once; a lost trial never calls it.

- [ ] **Step 4: Apply success and failure exactly once**

On victory:

```js
dominant -= 35;
each other heart demon -= 10;
```

On failure:

```js
cultivationExp = Math.max(0,cultivationExp - Math.floor(currentRequirement * 0.05));
breakthroughPenaltyStacks = Math.min(2,breakthroughPenaltyStacks + 1);
activePenalty = {type:'heart_demon_trial',expiresAt:Date.now() + 1800000};
```

The existing breakthrough-rate calculation subtracts `5 * breakthroughPenaltyStacks`, then clears one stack only after a completed breakthrough attempt.

- [ ] **Step 5: Verify breakthrough and battle regressions**

Run:

```powershell
node tmp/test-heart-demon-breakthrough.js
node tmp/test-load-resumes-valid-active-battle.js
node tmp/test-battle-surrender.js
node tmp/test-hp-ui-sync.js
```

If exact filenames differ, use `rg --files tmp | rg "battle|surrender|hp.*sync|load"` and run the matching existing tests; do not invent replacements.

- [ ] **Step 6: Commit**

```powershell
git add js/game.js js/heart-demon-system.js js/heart-demon-events.js tmp/test-heart-demon-breakthrough.js
git commit -m "feat: integrate heart demons with breakthroughs"
```

---

### Task 6: Generate and Install 24 A1 Artworks

**Files:**
- Create: `assets/cultivation/realms/*.webp`
- Create: `assets/cultivation/heart-demons/*.webp`
- Create: `tmp/test-heart-demon-assets.js`
- Modify: `js/post-immortal-realms.js`
- Modify: `js/heart-demon-events.js`

**Interfaces:**
- Consumes: stable realm IDs and `{heartDemon,stage}` pairs.
- Produces: `image` paths on realm/trial definitions and 24 decodable WebP files.

- [ ] **Step 1: Write the failing asset manifest test**

```js
const expected = [
  ...PostImmortalRealms.realms.map(item => item.image),
  ...['greed','wrath','ignorance','pride','suspicion'].flatMap(type =>
    ['growth','corruption','eruption'].map(stage =>
      `assets/cultivation/heart-demons/heart-demon-${type}-${stage}.webp`
    )
  )
];
assert.strictEqual(expected.length,24);
assert(expected.every(file => fs.existsSync(path.join(root,file))));
assert.strictEqual(new Set(expected.map(hashFile)).size,24);
```

Also decode every file with bundled Pillow and assert width/height are 256.

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-heart-demon-assets.js`  
Expected: FAIL listing the 24 missing paths.

- [ ] **Step 3: Generate nine realm scenes**

Use the image generation skill. Generate distinct scenes, not recolored templates. Base prompt:

```text
Premium A1 xianxia RPG realm scene for {Chinese realm name}. Realistic hand-painted
black and antique-gold visual direction, a unique environment and celestial phenomenon
that communicates {realm unlock concept}, strong readable focal silhouette at 96px,
no people unless required for scale, no text, no English, no logo, no watermark, no frame.
```

Generate each realm separately or in strict non-overlapping 2×2 sheets only when speed is required. Visually inspect every crop before installation.

- [ ] **Step 4: Generate fifteen heart-demon stage scenes**

Use a different concrete motif per type:

- greed — treasure city, consuming gold river, endless empty vault;
- wrath — cracked battlefield, volcanic weapon storm, wrath avatar;
- ignorance — fog maze, sealed eye, collapsing false scripture world;
- pride — solitary throne, towering mirror palace, fallen crown colossus;
- suspicion — watching shadows, knotted black threads, many-faced void.

Stage strength changes composition and threat, not just color:

```text
growth: temptation is present but contained
corruption: environment and artifact are visibly overtaken
eruption: full boss-scale manifestation with a clear combat silhouette
```

- [ ] **Step 5: Convert and install WebP files**

Use bundled Python/Pillow:

```python
image = Image.open(source).convert('RGB')
image.thumbnail((256,256),Image.Resampling.LANCZOS)
canvas = Image.new('RGB',(256,256),(0,0,0))
canvas.paste(image,((256-image.width)//2,(256-image.height)//2))
canvas.save(destination,'WEBP',quality=90,method=6)
```

Add the exact resulting paths to realm and trial definitions.

- [ ] **Step 6: Verify asset quality and commit**

Run:

```powershell
node tmp/test-heart-demon-assets.js
node tmp/test-cultivation-generated-assets.js
```

Expected: 24/24 present, decoded at 256×256, 24 unique hashes, no regression in the existing 200 cultivation assets.

```powershell
git add assets/cultivation/realms assets/cultivation/heart-demons js/post-immortal-realms.js js/heart-demon-events.js tmp/test-heart-demon-assets.js
git commit -m "feat: add post-immortal and heart demon artwork"
```

---

### Task 7: Realm and Heart-Demon UI

**Files:**
- Create: `js/heart-demon-ui.js`
- Create: `css/heart-demon-ui.css`
- Create: `tmp/test-heart-demon-ui.js`
- Modify: `index.html:2082-2265`
- Modify: `js/game.js:2485`
- Modify: `js/cultivation-expanded-ui.js`

**Interfaces:**
- Consumes: player cultivation, `HeartDemonSystem.getEffects/getStage/getDominant`, realm catalog images.
- Produces: `HeartDemonUI.refresh()`, `openDetails(type)`, `meditate()`, `usePill(type)`, and `challenge()`.

- [ ] **Step 1: Write failing UI contract**

```js
for(const id of [
  'cultivation-realm-column','heart-demon-summary-column',
  'heart-demon-meters','heart-demon-active-effects',
  'heart-demon-meditate','heart-demon-pill','heart-demon-challenge'
]) assert(index.includes(`id="${id}"`),`missing ${id}`);

assert(css.includes('grid-template-columns: minmax(0, 65fr) minmax(280px, 35fr)'));
assert(css.includes('@media (max-width: 600px)'));
assert(css.includes('grid-template-columns: 1fr'));
assert(ui.includes("貪慾"));
assert(ui.includes("主心魔"));
assert(!ui.includes('innerHTML = state.dominant'));
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-heart-demon-ui.js`  
Expected: FAIL on missing containers/module.

- [ ] **Step 3: Add stable HTML containers and script order**

Inside `cult-realm-content`:

```html
<div id="cultivation-heart-demon-layout">
  <section id="cultivation-realm-column"></section>
  <aside id="heart-demon-summary-column" aria-labelledby="heart-demon-heading">
    <h3 id="heart-demon-heading">五心魔</h3>
    <div id="heart-demon-meters"></div>
    <div id="heart-demon-active-effects"></div>
    <div class="heart-demon-actions">
      <button id="heart-demon-meditate">打坐淨心</button>
      <button id="heart-demon-pill">服用清心丹</button>
      <button id="heart-demon-challenge">直面心魔</button>
    </div>
  </aside>
</div>
```

Preserve existing realm nodes by moving them into `cultivation-realm-column`; do not rename their IDs.

- [ ] **Step 4: Render localized meters and source details**

Each meter includes label, numeric value, stage text, and progress semantics:

```html
<button class="heart-demon-meter stage-corruption"
        aria-label="嗔怒 68，侵蝕"
        onclick="HeartDemonUI.openDetails('wrath')">
  <span>嗔怒</span><meter min="0" max="100" value="68">68</meter>
  <b>68・侵蝕</b>
</button>
```

Render recent sources with localized source labels. Unknown source IDs display `未知來源`, never the raw ID.

- [ ] **Step 5: Implement responsive CSS**

```css
#cultivation-heart-demon-layout{
  display:grid;
  grid-template-columns:minmax(0,65fr) minmax(280px,35fr);
  gap:16px;
  min-width:0;
}
#cultivation-realm-column,
#heart-demon-summary-column{min-width:0}
@media (max-width:600px){
  #cultivation-heart-demon-layout{grid-template-columns:1fr}
  .heart-demon-actions{
    position:sticky;
    bottom:0;
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
  }
}
```

- [ ] **Step 6: Verify UI contracts and commit**

Run:

```powershell
node tmp/test-heart-demon-ui.js
node tmp/test-cultivation-expanded-ui.js
node tmp/test-card-modal-compact-layout.js
```

Expected: all PASS.

```powershell
git add index.html js/heart-demon-ui.js js/game.js js/cultivation-expanded-ui.js css/heart-demon-ui.css tmp/test-heart-demon-ui.js
git commit -m "feat: add realm and heart demon dashboard"
```

---

### Task 8: Full Regression and Browser Acceptance

**Files:**
- Modify only if failures reveal a root cause in files already owned by Tasks 1–7.

**Interfaces:**
- Consumes: completed realm, heart-demon, asset, save, breakthrough, and UI work.
- Produces: evidence that the feature and existing game remain correct.

- [ ] **Step 1: Run focused feature tests**

```powershell
node tmp/test-post-immortal-realms.js
node tmp/test-heart-demon-system.js
node tmp/test-heart-demon-save-migration.js
node tmp/test-heart-demon-game-wiring.js
node tmp/test-heart-demon-breakthrough.js
node tmp/test-heart-demon-assets.js
node tmp/test-heart-demon-ui.js
```

Expected: all PASS.

- [ ] **Step 2: Run the complete test suite**

```powershell
$tests = Get-ChildItem -LiteralPath 'tmp' -Filter 'test-*.js' | Sort-Object Name
$failed = @()
foreach($test in $tests){
  & node $test.FullName
  if($LASTEXITCODE -ne 0){$failed += $test.Name}
}
if($failed.Count){$failed;exit 1}
```

Expected: zero failed tests.

- [ ] **Step 3: Run static integrity checks**

```powershell
git diff --check
rg -n "earth_immortal|heartDemon|heart-demon-" js index.html css
```

Expected: no whitespace errors; every new ID is localized at its UI boundary.

- [ ] **Step 4: Verify desktop in the browser**

Serve with `python -m http.server 8321 --bind 127.0.0.1`, open a cache-busted URL, create or load a fixture at True Immortal, and confirm:

- nine new realm cards appear in order;
- the 65/35 layout fits at 1280px;
- all five meters match engine state;
- source details are localized;
- all 24 images load with zero 404s;
- no console errors.

- [ ] **Step 5: Verify 390×844 mobile**

Set viewport to 390×844 and confirm:

- columns stack realm first, heart demons second;
- action controls remain reachable without covering meter details;
- `document.documentElement.scrollWidth === document.documentElement.clientWidth`;
- no cropped main artwork and no console errors.

- [ ] **Step 6: Verify end-to-end state transitions**

In a disposable fixture:

1. add wrath to 60 and confirm it becomes dominant/growth;
2. meditate and confirm the two highest values decline with AP cost;
3. use a wrath-cleansing pill and confirm only wrath declines;
4. trigger a breakthrough and confirm a wrath trial starts before tribulation;
5. lose once and confirm 5% cultivation loss, 30-minute penalty, one stack;
6. win next and confirm dominant `-35`, others `-10`, then original tribulation begins;
7. reload and confirm values, sources, penalties, and realm persist.

- [ ] **Step 7: Commit any verified acceptance-only fixes**

If no fixes were needed, do not create an empty commit. If fixes were needed:

```powershell
git add <only-files-changed-for-acceptance-fixes>
git commit -m "fix: complete heart demon acceptance checks"
```

