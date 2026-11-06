'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {create, rng} = require('./pixel-combat-audit-helpers.cjs');

// This is a durability simulation, not an estimate of natural player progression.
// Each class retains one state for 400 dated sessions; only explicit equipment,
// skill, level, recovery, and encounter fixtures change between battles.
const output = path.resolve(__dirname, '../tmp/year-simulation/combat');
fs.mkdirSync(output, {recursive: true});
const days = Number(process.env.YEAR_COMBAT_DAYS || 400);
assert.ok(Number.isInteger(days) && days >= 1 && days <= 400);
const start = Date.UTC(2027, 1, 1, 4);
const report = {method: 'Production game.js ATB closure, resolver, lifecycle cleanup and migration in isolated VM; seeded encounter targets and periodic generated gear/level fixtures, not natural progression or browser rendering.', start: new Date(start).toISOString(), daysPerClass: days, classes: [], errors: [], checks: 0};
const sourceHash = () => crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname, '../js/game.js'))).digest('hex');
report.gameSourceSha256 = sourceHash();
function check(condition, message) {report.checks++; assert.ok(condition, message);}
function finite(value, label, seen = new Set()) {
    if(typeof value === 'number') check(Number.isFinite(value), label + ' must be finite');
    if(!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    for(const [key, item] of Object.entries(value)) finite(item, label + '.' + key, seen);
}
const clone = value => JSON.parse(JSON.stringify(value));
const bootstrap = create();
const classes = Object.keys(bootstrap.h.api.classes);
check(classes.length === 9, 'nine production classes');
for(const [classIndex, cls] of classes.entries()) {
    const t = classIndex === 0 ? bootstrap : create(), h = t.h;
    h.context.Math = Object.create(Math); h.context.Math.random = rng(2027 + classIndex);
    const active = h.context.SharedSkillSystem.catalog.filter(s => s.type === 'active');
    const passive = h.context.SharedSkillSystem.catalog.filter(s => s.type === 'passive');
    const M = h.context.MonsterSkillSystem;
    const monsterDefinitions = [...Object.values(M.catalogs.region).flat(), ...M.catalogs.dungeon, ...M.catalogs.fiveElement, ...h.context.RegionMonsterCatalog.monsters.map(m => M.getByMonsterId(m.id)).filter(Boolean)];
    const monsterIds = [...new Set(monsterDefinitions.flatMap(d => [d.fixedSkillId, ...d.skillPool]).filter(Boolean))];
    const monsterExecutions = new Set(), activeExecutions = new Set();
    let ultimates = 0;
    h.context.MonsterSkillSystem = {...M, resolveSkill(...args) {const result = M.resolveSkill(...args); if(result.commands?.length) monsterExecutions.add(result.skillId); return result;}};
    const S = h.context.SharedSkillSystem, C = h.context.ClassUltimateSystem;
    h.context.SharedSkillSystem = {...S, resolveActiveSkill(...args) {const result = S.resolveActiveSkill(...args); if(result.effects?.length) activeExecutions.add(result.skillId); return result;}};
    h.context.ClassUltimateSystem = {...C, resolveUltimate(...args) {const result = C.resolveUltimate(...args); if(result.length) ultimates++; return result;}};
    let now = start, timerId = 0;
    const intervals = new Map();
    h.context.Date = class extends Date {
        constructor(...args) {super(...(args.length ? args : [now]));}
        static now() {return now;}
    };
    h.context.performance.now = () => now - start;
    h.context.setInterval = callback => {const id = ++timerId; intervals.set(id, callback); return id;};
    h.context.clearInterval = id => intervals.delete(id);
    vm.runInContext('globalThis.yearCombatState = () => ({inProgress:isBattleInProgress,activeCancel:typeof activeBattleCancel,healingHook:typeof activeBattlePlayerHealingHook});', h.context);
    let state = t.state(cls, 50, 'normal', []);
    state.autoPotion = false;
    state.autoPotionConfig.enabled = false;
    const row = {class: cls, dates: [], battles: 0, victories: 0, defeats: 0, cancelled: 0, ticks: 0, reloads: 0, generatedEquipmentLoadouts: 0, activeSkillIds: [], passiveSkillIds: [], loggedSkills: 0, initialStateBytes: JSON.stringify(state).length, checkpoints: []};
    report.classes.push(row);
    const usedActive = new Set(), usedPassive = new Set();
    let logCount = 0;
    h.api.setLogSink((type) => {logCount++; if(type === '技能') row.loggedSkills++;});
    try {
        for(let day = 0; day < days; day++) {
            now = start + day * 86400000;
            const date = new Date(now).toISOString().slice(0, 10);
            row.dates.push(date);
            if(day % 30 === 0) {
                state.player.level = Math.min(150, 50 + Math.floor(day / 30) * 8);
                for(const slot of Object.keys(state.player.equipment)) state.player.equipment[slot] = null;
                check(t.equip(state, 'Fine', 193 + day + classIndex * 1000).length === 0, cls + ' complete generated legal gear');
                // Generated items receive canonical nullable element fields on first migration.
                h.context.audit.migrateGameData(state); h.api.recalculateStats();
                row.generatedEquipmentLoadouts++;
            }
            const activeIds = [active[day % active.length].id, active[(day + 1) % active.length].id];
            const passiveIds = [passive[day % passive.length].id];
            activeIds.forEach(id => usedActive.add(id)); passiveIds.forEach(id => usedPassive.add(id));
            state.player.skills = [...activeIds, ...passiveIds];
            state.player.skill = activeIds[0];
            h.api.setState(state); h.api.recalculateStats();
            for(const mode of ['victory', 'cancelled', day % 7 === 0 ? 'defeat' : 'victory']) {
                state.player.hp = state.player.maxHp; // explicit between-encounter recovery fixture
                const e = {name: '年度耐久目標', level: state.player.level, hp: mode === 'victory' ? 1 : 1000000000, maxHp: mode === 'victory' ? 1 : 1000000000, atk: mode === 'defeat' ? 1000000000 : 1, def: 1, speed: 100, crit: 0, accuracy: 100, buffs: [], debuffs: [], exp: 0, gold: 0};
                if(mode === 'cancelled') {
                    const id = monsterIds[day % monsterIds.length];
                    e.skillRuntime = M.createRuntime({monsterName: e.name, skillIds: [id]});
                    e.skillLoadout = {monsterName: e.name, skillIds: [id], revealedSkillIds: []};
                }
                row.lastScenario = {date, mode, monsterSkillId: e.skillLoadout?.skillIds[0] || null};
                let outcome = 'ongoing', callbacks = 0;
                const cancel = h.api.battle(e, () => {outcome = 'victory'; callbacks++;}, () => {outcome = 'defeat'; callbacks++;}, {rng: rng(71 + day * 101 + classIndex * 997 + row.battles), initialAtbState: mode === 'defeat' ? {player: 0, enemy: 100} : {player: 100, enemy: 0}});
                check(state.player.battleReviveUsed === false, cls + ' revive allowance resets at battle start');
                check(intervals.size === 1, cls + ' exactly one battle timer');
                const limit = mode === 'cancelled' ? (day % 28 === 0 ? 1800 : 120) : 1200;
                let ticks = 0;
                for(; ticks < limit && outcome === 'ongoing'; ticks++) {
                    now += 50;
                    [...intervals.values()][0]();
                }
                row.ticks += ticks;
                if(mode === 'cancelled') check(outcome === 'ongoing', cls + ' endurance target remains alive');
                else check(outcome === mode, cls + ' reaches expected ' + mode + ', got ' + outcome);
                cancel(); cancel(); h.api.cancelActiveBattle();
                check(callbacks === (mode === 'cancelled' ? 0 : 1), cls + ' no duplicated callback');
                check(intervals.size === 0, cls + ' no leaked battle timers');
                const runtime = h.context.yearCombatState();
                check(runtime.inProgress === false && runtime.activeCancel === 'object' && runtime.healingHook === 'object', cls + ' battle hooks cleared');
                check(!state.activeEncounter && !state.cards.combat, cls + ' encounter/card runtime cleared');
                check(!state.player.sharedActiveCombat && !state.player.sharedPassiveCombat && !state.player.classCombat, cls + ' skill runtime cleared');
                check(!Object.keys(state.player.monsterSkillDots || {}).length && !(state.player.monsterSkillDebuffs || []).length, cls + ' monster status cleared');
                check(state.player.hp >= 0 && state.player.hp <= state.player.maxHp, cls + ' bounded HP after ' + mode);
                finite(state.player, cls + '/' + date + '/' + mode);
                row.battles++; row[mode === 'victory' ? 'victories' : mode === 'defeat' ? 'defeats' : 'cancelled']++;
            }
            if(day % 30 === 29 || day === days - 1) {
                const before = clone(state);
                state = clone(state); h.context.audit.migrateGameData(state); h.api.setState(state); h.api.recalculateStats();
                check(state.player.class === cls && state.player.level === before.player.level, cls + ' reload identity/level');
                check(JSON.stringify(state.player.equipment) === JSON.stringify(before.player.equipment), cls + ' reload gear stable');
                check(JSON.stringify(state.player.skills) === JSON.stringify(before.player.skills), cls + ' reload skill stable');
                finite(state, cls + '/reload'); row.reloads++;
                row.checkpoints.push({date, battles: row.battles, level: state.player.level, hp: state.player.hp, maxHp: state.player.maxHp, stateBytes: JSON.stringify(state).length});
            }
        }
        row.activeSkillIds = [...usedActive]; row.passiveSkillIds = [...usedPassive]; row.logs = logCount;
        row.monsterSkillIdsSelected = monsterIds; row.monsterSkillIdsExecuted = [...monsterExecutions]; row.activeSkillIdsExecuted = [...activeExecutions]; row.ultimateExecutions = ultimates;
        check(row.battles === days * 3, cls + ' all dated battles executed');
        if(days === 400) {
            check(row.dates.includes('2028-02-29'), cls + ' includes leap day');
            check(usedActive.size === active.length && usedPassive.size === passive.length, cls + ' all skill selections exercised');
            check(monsterExecutions.size > 0 && ultimates > 0, cls + ' actual monster skill and class ultimate executions');
        }
        check(row.loggedSkills > 0, cls + ' production skill execution observed');
        console.log(JSON.stringify({class: cls, days: row.dates.length, battles: row.battles, victories: row.victories, defeats: row.defeats, cancelled: row.cancelled, reloads: row.reloads}));
    } catch(error) {
        report.errors.push({class: cls, day: row.dates.at(-1), battles: row.battles, error: error.stack, state: clone(state)});
        console.error(cls + ': ' + error.message);
    } finally {h.api.cancelActiveBattle();}
    fs.writeFileSync(path.join(output, days === 400 ? 'results.json' : 'probe-results.json'), JSON.stringify(report, null, 2));
}
report.finished = true;
report.totalBattles = report.classes.reduce((sum, row) => sum + row.battles, 0);
report.totalSchedulerSeconds = report.classes.reduce((sum, row) => sum + row.ticks / 20, 0);
if(sourceHash() !== report.gameSourceSha256) report.errors.push({error: 'game.js changed during this run; rerun against one stable version'});
fs.writeFileSync(path.join(output, days === 400 ? 'results.json' : 'probe-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({daysPerClass: days, classes: report.classes.length, battles: report.totalBattles, checks: report.checks, errors: report.errors.length}));
assert.equal(report.errors.length, 0, 'annual production combat failures; inspect tmp/year-simulation/combat');
