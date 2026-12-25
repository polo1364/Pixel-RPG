'use strict';

// Independent acceptance probes: production functions and real ATB ticks in a disposable VM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {create} = require('./pixel-combat-audit-helpers.cjs');
const output = path.resolve(__dirname, '../tmp/full-simulation/affix-integration-review');
const results = [];
let diagnostics = [];
const copy = value => JSON.parse(JSON.stringify(value));

function fixture(ids = [], cls = '靈智真君') {
    const t = create(), h = t.h;
    vm.runInContext('globalThis.reviewApi = {applyKillSpecialEffects, applyPlayerSpecialEffects, applyPlayerDefenseSpecialEffects, victory, findBattlePotion, drinkBattlePotion, persistGameSnapshot, getPassiveBonuses};', h.context);
    const api = h.context.reviewApi;
    const s = t.state(cls, 50, 'normal', []);
    
    
    s.player.shopHpBonus = 100000;
    s.player.expToNext = 1e12;
    for (const key of Object.keys(s.player.equipment)) s.player.equipment[key] = null;
    for (const id of ids) {
        let found;
        for (const [kind, entries] of Object.entries(h.api.equipmentAffixes)) {
            const definition = entries.find(entry => entry.id === id);
            if (definition) found = {kind, definition};
        }
        assert.ok(found, 'existing production affix ' + id);
        const {kind, definition} = found;
        let slot = kind === 'prefix' ? 'weapon' : kind === 'suffix' ? 'chest' : 'ring';
        if (s.player.equipment[slot]) slot = kind === 'special' ? 'necklace' : 'head';
        s.player.equipment[slot] = {
            id: 'review-' + id, name: definition.name, type: slot, rarity: 'mythic',
            atk: 0, def: 0, hp: 0, enhance: 0,
            equipmentAffix: kind === 'special' ? {type: 'special', data: copy(definition)} : {[kind]: copy(definition)},
        };
    }
    h.api.recalculateStats();
    s.player.hp = s.player.maxHp;
    s.player.crit = 0;
    s.player.dodge = 0;
    s.player.comboRate = 0;
    s.player.lifeSteal = 0;
    const logs = [];
    let elapsed = 0;
    const OriginalDate = h.context.Date;
    h.context.Date = class extends OriginalDate {static now() { return 100000 + elapsed; }};
    h.context.Math = Object.create(Math);
    h.context.Math.random = () => 0;
    h.api.setLogSink((type, message) => logs.push({type, message, elapsed}));
    return {t, h, api, s, logs, setTime: value => {elapsed = value;}};
}

function enemy(f, options = {}) {
    const catalogEntry = f.h.context.audit.MONSTERS[f.h.context.audit.REGIONS[0].id][0];
    const e = {name: '獨立詞綴整合目標', hp: 1e9, maxHp: 1e9, atk: 800, def: 100,
        speed: 150, crit: 0, level: 50, buffs: [], debuffs: [], catalogId: catalogEntry.catalogId, ...options};
    e.skillLoadout = {monsterName: e.name, skillIds: []};
    e.skillRuntime = f.h.context.MonsterSkillSystem.createRuntime(e.skillLoadout);
    return e;
}

function runBattle(f, options = {}) {
    const {h, s, logs} = f;
    const e = options.enemyInstance || enemy(f, options.enemy);
    let tick, now = 0, terminal = null, victories = 0;
    const startHp = s.player.hp, startLog = logs.length, hp = [];
    const originalInterval = h.context.setInterval;
    h.context.setInterval = (callback, ...args) => {tick = callback; return originalInterval(callback, ...args);};
    h.context.performance.now = () => now;
    const cancel = h.api.battle(e, () => {terminal = 'victory'; victories++; options.onVictory?.(e);}, () => {terminal = 'defeat';}, {rng: () => options.rng ?? 0.5, resumeActiveEncounter: options.resume === true});
    Object.assign(s.player, {crit: 0, dodge: 0, comboRate: 0, lifeSteal: 0}, options.player);
    assert.equal(typeof tick, 'function', 'production battle must install ATB timer');
    try {
        for (let i = 0; i < (options.seconds ?? 8) * 20; i++) {
            now += 50;
            f.setTime(now);
            options.beforeTick?.({now, s, e});
            tick();
            hp.push({ms: now, hp: s.player.hp, enemyHp: e.hp, enemyDef: e.def, shield: s.player.shield || 0,
                classShield: Object.values(s.player.classShields || {}).reduce((sum, value) => sum + value, 0)});
            if (options.stop?.({now, s, e, logs: logs.slice(startLog)})) break;
        }
        const report = {startHp, endHp: s.player.hp, damage: startHp - s.player.hp, enemyDamage: e.maxHp - e.hp,
            hp, terminal, victories, logs: copy(logs.slice(startLog)), enemy: copy(e)};
        diagnostics.push({...compact(report), firstLogs: report.logs.slice(0, 15), finalLogs: report.logs.slice(-15),
            increases: hp.filter((row, index) => index && row.hp > hp[index - 1].hp)});
        return report;
    } finally {cancel?.(); h.context.setInterval = originalInterval;}
}

function record(id, action) {
    diagnostics = [];
    try {results.push({id, ok: true, evidence: action()});}
    catch (error) {results.push({id, ok: false, error: error.stack, diagnostics});}
}
const normalHits = report => report.logs.filter(row => /玩家 發動攻擊/.test(row.message));
const compact = report => ({damage: report.damage, enemyDamage: report.enemyDamage,
    terminal: report.terminal, victories: report.victories,
    logs: report.logs.filter(row => /詞綴|特殊|再生|護盾|閃避|暗影|星辰/.test(row.type + row.message)).slice(0, 18)});

record('armorbreak-recalculation-equip-unequip', () => {
    const f = fixture(), baseline = f.s.player.armorPen;
    const armed = fixture(['armorbreak']), p = armed.s.player;
    assert.equal(p.armorPen - baseline, 15);
    const once = p.armorPen;
    for (let i = 0; i < 3; i++) armed.h.api.recalculateStats();
    assert.equal(p.armorPen, once, 'recalculation must not accumulate armor penetration');
    runBattle(armed);
    armed.h.api.recalculateStats();
    assert.equal(p.armorPen, once, 'many attacks must not accumulate penetration');
    p.equipment.weapon = null;
    armed.h.api.recalculateStats();
    assert.equal(p.armorPen, baseline, 'unequip removes penetration');
    return {baseline, equipped: once, afterUnequip: p.armorPen};
});

for (const id of ['venomous', 'void']) record(id + '-atb-positive-negative', () => {
    const baseline = runBattle(fixture());
    const enabled = runBattle(fixture([id]));
    const noProc = fixture([id]); noProc.h.context.Math.random = () => 0.999999;
    const disabled = runBattle(noProc);
    const sameRandom = fixture(); sameRandom.h.context.Math.random = () => 0.999999;
    const noProcBaseline = runBattle(sameRandom);
    assert.ok(enabled.enemyDamage > baseline.enemyDamage, id + ' must change actual enemy HP');
    assert.equal(disabled.enemyDamage, noProcBaseline.enemyDamage, 'failed proc has no effect at identical RNG');
    return {baseline: compact(baseline), enabled: compact(enabled), noProc: compact(disabled)};
});

record('venomous-three-actions-expiry-without-reapplication', () => {
    const f = fixture(['venomous']), e = enemy(f);
    f.api.applyPlayerSpecialEffects(100, false, e);
    const expectedTickDamage = e.equipmentAffixPoison.damage;
    f.s.player.equipment.weapon = null;
    const battle = runBattle(f, {seconds: 14, enemyInstance: e});
    const ticks = battle.logs.filter(row => /劇毒造成/.test(row.message));
    assert.equal(ticks.length, 3, 'authored poison duration is three enemy actions');
    assert.ok(ticks.every(row => row.message.includes(String(expectedTickDamage))), 'fixed poison damage each tick');
    assert.equal(battle.enemy.equipmentAffixPoison, undefined, 'expired status removed');
    return {ticks, finalEnemyHp: battle.enemy.hp};
});

record('void-refresh-no-compounding-and-expiry-restores-defense', () => {
    const f = fixture(['void']), e = enemy(f), originalDefense = e.def;
    // Opening stats are the baseline of a fresh battle, so break armor during the fight as real hits do.
    const breakArmor = ({now}) => {
        if (now !== 50) return;
        f.api.applyPlayerSpecialEffects(100, false, e);
        assert.equal(e.def, originalDefense / 2);
        f.api.applyPlayerSpecialEffects(100, false, e);
        assert.equal(e.def, originalDefense / 2, 'refresh must not halve defense a second time');
        f.s.player.equipment.weapon = null;
    };
    const battle = runBattle(f, {seconds: 8, enemyInstance: e, beforeTick: breakArmor});
    assert.ok(battle.hp.filter(row => row.enemyDef === originalDefense / 2).length > 1, 'debuff persists through battle stat refresh');
    assert.equal(battle.enemy.equipmentAffixDefenseBreak, undefined);
    assert.equal(battle.enemy.def, originalDefense, 'expiry restores exactly original defense');
    assert.ok(battle.hp.every(row => row.enemyDef <= originalDefense), 'expiry must not overshoot base defense');
    return {defense: [originalDefense, originalDefense / 2, battle.enemy.def]};
});

record('void-break-survives-resume-and-still-expires-to-original-defense', () => {
    const f = fixture(['void']), e = enemy(f), originalDefense = e.def;
    e.skillLoadout = {monsterName: e.name, skillIds: ['spirit-slime-spit']};
    e.skillRuntime = f.h.context.MonsterSkillSystem.createRuntime(e.skillLoadout);
    let snapshot;
    runBattle(f, {seconds: 1, enemyInstance: e, beforeTick: ({now}) => {
        if (now === 50) {f.api.applyPlayerSpecialEffects(100, false, e); f.s.player.equipment.weapon = null;}
        if (now === 100) snapshot = copy(f.h.context.audit.createActiveEncounterSnapshot(e, {player: 17, enemy: 23}));
    }});
    assert.equal(snapshot.enemySnapshot.def, originalDefense / 2, 'saved in the middle of the break');
    const resumedEnemy = copy(snapshot.enemySnapshot);
    resumedEnemy.skillRuntime = f.h.context.MonsterSkillSystem.createRuntime({monsterName: e.name, skillIds: []});
    const battle = runBattle(f, {seconds: 10, resume: true, enemyInstance: resumedEnemy});
    assert.equal(battle.hp[0].enemyDef, originalDefense / 2, 'break is neither lost nor applied twice on resume');
    assert.equal(battle.enemy.equipmentAffixDefenseBreak, undefined);
    assert.equal(battle.enemy.def, originalDefense, 'resumed break expires to the original defense');
    return {defense: [originalDefense, battle.hp[0].enemyDef, battle.enemy.def]};
});

record('shadow-additional-atb-action', () => {
    const baseline = fixture(), equipped = fixture(['shadow']);
    baseline.s.player.crit = equipped.s.player.crit = 100;
    const a = runBattle(baseline, {seconds: 6, rng: 0, player: {crit: 100}}), b = runBattle(equipped, {seconds: 6, rng: 0, player: {crit: 100}});
    assert.ok(b.enemyDamage > a.enemyDamage, 'extra action must damage enemy, not just log');
    return {baseline: compact(a), equipped: compact(b), baselineHits: normalHits(a).length, equippedHits: normalHits(b).length};
});

for (const id of ['swift', 'blessed']) record(id + '-multi-hit-atb', () => {
    const a = runBattle(fixture(), {enemy: {speed: 300, atk: 8000}});
    const b = runBattle(fixture([id]), {enemy: {speed: 300, atk: 8000}});
    assert.ok(b.damage < a.damage, id + ' must protect real player HP');
    if (id === 'swift') assert.ok(b.logs.some(row => /閃避/.test(row.message)), 'next hit must dodge');
    if (id === 'blessed') assert.ok(b.logs.some(row => /護盾吸收/.test(row.message)), 'shield must enter production absorber');
    return {baseline: compact(a), equipped: compact(b)};
});

record('ironwill-only-critical-incoming', () => {
    const a = runBattle(fixture(), {enemy: {crit: 100, critDmg: 200}});
    const b = runBattle(fixture(['ironwill']), {enemy: {crit: 100, critDmg: 200}});
    const c = runBattle(fixture());
    const d = runBattle(fixture(['ironwill']));
    assert.ok(b.damage < a.damage, 'critical incoming damage reduced');
    assert.equal(c.damage, d.damage, 'ordinary damage unchanged');
    return {critical: [a.damage, b.damage], ordinary: [c.damage, d.damage]};
});

for (const id of ['regeneration', 'eternal_suffix']) record(id + '-scheduled-healing-closure', () => {
    const f = fixture([id]); f.s.player.hp = Math.floor(f.s.player.maxHp / 3);
    const baseline = fixture(); baseline.s.player.hp = f.s.player.hp;
    const a = runBattle(baseline, {seconds: 12, enemy: {atk: 10}});
    const b = runBattle(f, {seconds: 12, enemy: {atk: 10}});
    assert.ok(b.endHp > a.endHp, 'real ATB ticks retain regenerated HP');
    const regenTimes = b.logs.filter(row => row.type === '再生').map(row => row.elapsed);
    const increases = b.hp.filter((row, index) => index && regenTimes.includes(row.ms) && row.hp > b.hp[index - 1].hp);
    assert.ok(increases.length >= 2, 'multiple scheduled healing intervals');
    for (let i = 1; i < increases.length; i++) assert.ok(increases[i].ms - increases[i - 1].ms >= 5000, 'no per-tick or double healing');
    assert.ok(increases.every(row => row.hp <= f.s.player.maxHp));
    return {baselineHp: a.endHp, regeneratedHp: b.endHp, increases};
});

record('stellar-stacks-recalculate-serialize-unequip', () => {
    const f = fixture(['stellar']), p = f.s.player;
    const stats = () => ({atk: p.atk, def: p.def, hp: p.maxHp});
    const initial = stats();
    for (let i = 0; i < 9; i++) f.api.applyKillSpecialEffects();
    assert.deepEqual(stats(), initial, 'nine kills below threshold');
    f.api.applyKillSpecialEffects();
    f.h.api.recalculateStats();
    const once = stats();
    diagnostics.push({initial, once, stacks: p.stellarStacks});
    assert.ok(once.atk > initial.atk && once.def > initial.def && once.hp > initial.hp, 'all three core stats increase');
    for (let i = 0; i < 3; i++) f.h.api.recalculateStats();
    assert.deepEqual(stats(), once, 'recalculate must not multiply stacks');
    const item = p.equipment.ring; p.equipment.ring = null; f.h.api.recalculateStats();
    assert.deepEqual(stats(), initial, 'unequipped item grants no stats');
    p.equipment.ring = item; f.h.api.recalculateStats(); assert.deepEqual(stats(), once);
    for (let i = 0; i < 150; i++) f.api.applyKillSpecialEffects();
    f.h.api.recalculateStats(); const capped = stats();
    for (let i = 0; i < 20; i++) f.api.applyKillSpecialEffects();
    f.h.api.recalculateStats(); assert.deepEqual(stats(), capped, 'ten-stack cap');
    const loaded = copy(f.s); f.h.api.setState(loaded); f.h.api.recalculateStats();
    assert.deepEqual({atk: loaded.player.atk, def: loaded.player.def, hp: loaded.player.maxHp}, capped, 'serialization retains stacks');
    return {initial, once, capped, stacks: p.stellarStacks};
});

record('doomsday-cross-battle-single-consumption', () => {
    const f = fixture(['doomsday']);
    f.api.applyKillSpecialEffects();
    // No player action during this short encounter; cancellation must not consume a pending next attack.
    runBattle(f, {seconds: 0.05});
    const e = enemy(f);
    const first = f.api.applyPlayerSpecialEffects(100, false, e);
    const second = f.api.applyPlayerSpecialEffects(100, false, e);
    assert.equal(first.extraDamage, 50, '150% total means 50% extra');
    assert.equal(second.extraDamage, 0, 'bonus consumed once');
    f.api.applyKillSpecialEffects(); f.s.player.equipment.weapon = null;
    assert.equal(f.api.applyPlayerSpecialEffects(100, false, e).extraDamage, 0, 'unequip disables queued bonus');
    return {first, second};
});

record('unyielding-cooldown-boundary', () => {
    const f = fixture(['unyielding']); f.s.player.hp = 100;
    const definition = f.s.player.equipment.chest.equipmentAffix.suffix;
    const first = f.api.applyPlayerDefenseSpecialEffects(1000, enemy(f));
    const second = f.api.applyPlayerDefenseSpecialEffects(1000, enemy(f));
    assert.equal(first.damageReduction, 500, 'one 50% reduction, no generic lethal double counting');
    assert.equal(second.damageReduction, 0, 'cooldown applies to subsequent hits');
    f.setTime(definition.effect.cooldown);
    const expired = f.api.applyPlayerDefenseSpecialEffects(1000, enemy(f));
    assert.equal(expired.damageReduction, 500, 'cooldown exact boundary');
    return {first: first.damageReduction, second: second.damageReduction, expired: expired.damageReduction};
});

record('holylight-new-battle-refresh', () => {
    const f = fixture(['holylight']);
    const run = () => {f.s.player.hp = 10; return runBattle(f, {seconds: 4, enemy: {atk: 1, speed: 300}});};
    const first = run(), second = run();
    const count = result => result.logs.filter(row => /聖癒庇佑/.test(row.message)).length;
    assert.equal(count(first), 1, 'first encounter heals once');
    assert.equal(count(second), 1, 'fresh encounter must refresh once-per-battle heal');
    return {first: compact(first), second: compact(second)};
});

record('new-battle-shield-reset-versus-snapshot-resume', () => {
    const f = fixture(['venomous', 'magicshield']);
    // Leaving a battle clears its shield, so read the shield while the battle is running.
    const firstShield = runBattle(f, {seconds: 0.05}).hp.at(-1).shield;
    assert.equal(f.s.player.shield, 0, 'shield does not leak out of a finished battle');
    assert.equal(runBattle(f, {seconds: 0.05}).hp.at(-1).shield, firstShield, 'fresh encounters must not accumulate initial shields');
    assert.ok(firstShield > 0);
    f.s.player.shield = Math.floor(firstShield / 2);
    const e = enemy(f);
    e.skillLoadout = {monsterName: e.name, skillIds: ['spirit-slime-spit']};
    e.skillRuntime = f.h.context.MonsterSkillSystem.createRuntime(e.skillLoadout);
    f.api.applyPlayerSpecialEffects(100, false, e);
    assert.ok(e.equipmentAffixPoison, 'real affix creates serializable poison');
    f.s.player.equipment.weapon = copy(fixture(['doomsday']).s.player.equipment.weapon);
    f.api.applyKillSpecialEffects();
    f.s.player.cooldowns = {...f.s.player.cooldowns, autoHeal_chest: true, lethal_chest: 100000};
    const snapshot = copy(f.h.context.audit.createActiveEncounterSnapshot(e, {player: 17, enemy: 23}));
    assert.ok(snapshot?.enemySnapshot?.equipmentAffixPoison, 'formal encounter snapshot includes active affix');
    const playerSnapshot = copy(f.s.player);
    f.s.activeEncounter = snapshot;
    assert.equal(f.api.persistGameSnapshot({recordOfflineTime: false, silent: true}), true, 'production saves to isolated memory storage');
    const stored = JSON.parse(f.h.context.localStorage.getItem('pixel_rpg_game_save'));
    assert.ok(stored?.activeEncounter?.enemySnapshot?.equipmentAffixPoison, 'saved encounter includes poison');
    f.s = stored;
    f.h.api.setState(stored);
    f.h.api.recalculateStats();
    const resumedEnemy = copy(stored.activeEncounter.enemySnapshot);
    resumedEnemy.skillRuntime = f.h.context.MonsterSkillSystem.createRuntime(e.skillLoadout);
    let live;
    const resumed = runBattle(f, {seconds: 0.05, resume: true, enemyInstance: resumedEnemy, stop: ({s}) => {live = copy(s.player); return false;}});
    assert.equal(resumed.hp.at(-1).shield, playerSnapshot.shield, 'resume neither clears nor grants initial shield');
    assert.equal(live.cooldowns.autoHeal_chest, true, 'once-per-battle flag survives resume');
    assert.equal(live.cooldowns.lethal_chest, playerSnapshot.cooldowns.lethal_chest, 'timed cooldown survives resume');
    assert.deepEqual(resumed.enemy.equipmentAffixPoison, snapshot.enemySnapshot.equipmentAffixPoison, 'poison survives resume before next action');
    assert.equal(f.api.applyPlayerSpecialEffects(100, false, resumedEnemy).extraDamage, 50, 'queued next-attack bonus survives resume');
    return {freshShield: firstShield, resumedShield: resumed.hp.at(-1).shield, poison: resumed.enemy.equipmentAffixPoison};
});

for (const cls of ['護法真君', '雲霄真君']) record('initial-class-and-equipment-shields-' + cls, () => {
    const f = fixture(['magicshield'], cls);
    const battle = runBattle(f, {seconds: cls === '護法真君' ? 22 : 4, enemy: {atk: 8000, speed: 300}});
    const initial = battle.hp[0];
    if (cls === '雲霄真君') assert.ok(initial.classShield > 0, 'cloud class starts with authored shield');
    else assert.ok(battle.hp.some(row => row.classShield > 0), 'guardian gains shield after four completed actions');
    const equipmentShield = Math.floor(f.s.player.maxHp * 0.2);
    assert.equal(initial.shield, initial.classShield + equipmentShield, 'initial total contains class plus equipment shields');
    assert.ok(battle.hp.every(row => row.shield >= row.classShield), 'total shield never falls below tracked class component');
    return {initial, equipmentShield, afterHits: battle.hp[battle.hp.length - 1]};
});

for (const [id, key] of [['greedy', 'gold'], ['experience', 'exp']]) record(id + '-native-victory-once', () => {
    function settle(ids) {
        const f = fixture(ids);
        f.s.player.expToNext = 1e12;
        // Prevent loot auto-equipping from changing the reward fixture after the first settlement.
        f.s.autoEquip = false;
        const before = f.s.player[key];
        f.h.context.Math.random = () => 0.5;
        const battle = runBattle(f, {seconds: 8, enemy: {hp: 1, maxHp: 1, atk: 1, speed: 40},
            onVictory: e => f.api.victory(e)});
        assert.equal(battle.victories, 1, 'ATB terminal callback exactly once despite further ticks');
        assert.equal(f.s.stats.kills, 1, 'native victory counted once');
        return {amount: f.s.player[key] - before, battles: battle.victories};
    }
    const base = settle([]), enabled = settle([id]);
    assert.equal(enabled.amount, Math.floor(base.amount * 1.2), 'native reward receives exactly one 20% bonus');
    return {base, enabled};
});

record('alchemy-auto-potion-consumes-once-and-caps-hp', () => {
    function heal(ids, nearCap = false) {
        const f = fixture(ids), p = f.s.player;
        p.hp = nearCap ? p.maxHp - 10 : 100;
        f.s.autoPotionConfig = {enabled: true, threshold: 100};
        f.s.inventory = [{id: 'review-hp', type: 'consumable', subtype: 'hp_fixed', name: '測試回血丹', recovery: 100, quantity: 2}];
        const before = p.hp;
        assert.equal(f.api.drinkBattlePotion(f.api.findBattlePotion()), true);
        const amount = p.hp - before;
        assert.equal(f.s.inventory[0].quantity, 1, 'one dose consumed');
        assert.equal(typeof f.api.autoUsePotion, 'undefined');
        return {amount, hp: p.hp, maxHp: p.maxHp};
    }
    const base = heal([]), enabled = heal(['alchemy']), capped = heal(['alchemy'], true);
    assert.equal(base.amount, 100);
    assert.equal(enabled.amount, 120);
    assert.equal(capped.amount, 10);
    assert.equal(capped.hp, capped.maxHp);
    return {base, enabled, capped};
});

record('lucky-native-drop-probability', () => {
    function observe(ids) {
        const f = fixture(ids);
        const calls = [];
        f.h.context.recordDropProbability = (base, bonus, affix, result) => calls.push({base, bonus, affix, result});
        vm.runInContext(`const reviewOriginalDropChance = calculateEquipmentDropChance;
            calculateEquipmentDropChance = (...args) => {const result = reviewOriginalDropChance(...args); recordDropProbability(...args, result); return result;};`, f.h.context);
        f.h.context.Math.random = () => 0.5;
        f.api.victory(enemy(f));
        assert.equal(calls.length, 1, 'native reward pipeline computes one equipment drop chance');
        return calls[0];
    }
    const base = observe([]), enabled = observe(['lucky']);
    assert.ok(enabled.result > base.result, 'native loot pipeline consumes equipped affix bonus');
    assert.ok(Math.abs(enabled.result - base.result - base.base * 0.1) < 1e-9, 'exact authored 10% drop multiplier');
    return {base, enabled};
});

fs.mkdirSync(output, {recursive: true});
const report = {method: 'Independent production VM/real ATB probes; resource, equipment and RNG fixtures. Not browser or natural-balance acceptance.',
    productionSha256: crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname, '../js/game.js'))).digest('hex'),
    results, passed: results.filter(row => row.ok).length, failed: results.filter(row => !row.ok).length};
fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({passed: report.passed, failed: report.failed, failures: results.filter(row => !row.ok).map(row => ({id: row.id, error: row.error.split('\n')[0]}))}, null, 2));
assert.equal(report.failed, 0, 'independent affix integration probes; inspect receipt');
