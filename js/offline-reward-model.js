(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.OfflineRewardModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const constants = Object.freeze({
    MIN_OFFLINE_MINUTES: 30,
    MAX_OFFLINE_HOURS: 8,
    FIRST_PHASE_HOURS: 4,
    FIRST_PHASE_LEVELS_PER_HOUR: 0.25,
    SECOND_PHASE_LEVELS_PER_HOUR: 0.15,
    GOLD_RECOVERY_RATE: 0.65,
    GOLD_BONUS_CAP: 200,
    ENCOUNTER_SECONDS: 2,
    MIN_BATTLE_SECONDS: 4,
    EQUIPMENT_CHECK_HOURS: Object.freeze([2.5, 5, 7.5]),
    CONSUMABLE_CHECK_INTERVAL_HOURS: 2,
    CARD_CHECK_HOURS: 8,
    MIN_WIN_SAFETY_RATIO: 1,
    NORMAL_WIN_SAFETY_RATIO: 1.5,
    DOMINANT_WIN_SAFETY_RATIO: 3,
  });

  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, finite(value, min)));

  function getCommonJsDependency(path) {
    if (typeof module === 'object' && module.exports && typeof require === 'function') {
      return require(path);
    }
    return null;
  }

  function getCombatBalance() {
    const api = globalThis.CombatBalance || getCommonJsDependency('./combat-balance.js');
    if (!api || typeof api.calculateIncomingDamage !== 'function'
      || typeof api.scaleOutgoingDamage !== 'function'
      || typeof api.buildMonsterStats !== 'function') {
      throw new Error('CombatBalance is required for offline combat estimation');
    }
    return api;
  }

  function getRegionWorldSystem() {
    if (!globalThis.CombatBalance) globalThis.CombatBalance = getCombatBalance();
    if (!globalThis.RegionWorldSystem) getCommonJsDependency('./region-world-system.js');
    const api = globalThis.RegionWorldSystem;
    if (!api || typeof api.getRegionBalanceAnchor !== 'function') {
      throw new Error('RegionWorldSystem is required for offline combat estimation');
    }
    return api;
  }

  function normalizeSnapshot(input = {}) {
    const iterationCount = Math.max(0, Math.floor(finite(input.iterationCount)));
    const targetLevel = getRegionWorldSystem().getIterationLevelTarget(iterationCount);
    const combatBalance = getCombatBalance();
    return {
      classId: typeof input.classId === 'string' ? input.classId : '',
      classArchetype: combatBalance.normalizeClassArchetype(input.classArchetype),
      level: Math.round(clamp(input.level, 1, targetLevel)),
      exp: Math.max(0, finite(input.exp)),
      expToNext: Math.max(1, finite(input.expToNext, 100)),
      atk: Math.max(0, finite(input.atk)), def: Math.max(0, finite(input.def)),
      maxHp: Math.max(1, finite(input.maxHp, 1)), speed: clamp(input.speed, 40, 300),
      crit: clamp(input.crit, 0, 50), critDmg: clamp(input.critDmg, 100, 300),
      comboRate: clamp(input.comboRate, 0, 35), armorPen: clamp(input.armorPen, 0, 40),
      accuracy: clamp(input.accuracy, 0, 100), dodge: clamp(input.dodge, 0, 75),
      dmgRed: clamp(input.dmgRed, 0, 75), blockChance: clamp(input.blockChance, 0, 75),
      blockReduction: clamp(input.blockReduction, 0, 90),
      regionDifficulty: Math.max(1, finite(input.regionDifficulty, 1)),
      realmMonsterMultiplier: Math.max(1, finite(input.realmMonsterMultiplier, 1)),
      realmRewardMultiplier: Math.max(1, finite(input.realmRewardMultiplier, 1)),
      regionReward: Math.max(1, finite(input.regionReward, 1)),
      regionIndex: Math.max(0, Math.floor(finite(input.regionIndex))),
      realmIndex: Math.max(0, Math.floor(finite(input.realmIndex))),
      iterationCount,
      realmDifficulty: typeof input.realmDifficulty === 'string' ? input.realmDifficulty : 'qi_refining',
      fieldGrowth: {
        hp: Math.max(1, finite(input.fieldGrowth?.hp, 1)), atk: Math.max(1, finite(input.fieldGrowth?.atk, 1)),
        def: Math.max(1, finite(input.fieldGrowth?.def, 1)),
      },
      capturedAt: Math.max(0, finite(input.capturedAt)),
      expBonus: clamp(input.expBonus, 0, 100), goldBonus: clamp(input.goldBonus, 0, constants.GOLD_BONUS_CAP),
    };
  }

  function getNextExpGrowth(level) {
    if (level < 25) return 1.15;
    if (level < 50) return 1.10;
    if (level < 75) return 1.08;
    return 1.06;
  }

  function getExperienceForProgress(player, progress) {
    const snapshot = normalizeSnapshot(player);
    let remaining = Math.max(0, finite(progress));
    let level = snapshot.level;
    let exp = snapshot.exp;
    let next = snapshot.expToNext;
    let reward = 0;
    const targetLevel = getRegionWorldSystem().getIterationLevelTarget(snapshot.iterationCount);
    const maximumSteps = Math.max(0, targetLevel - level);
    let steps = 0;
    while (remaining > 0 && level < targetLevel && steps < maximumSteps) {
      const fraction = Math.min(1, remaining);
      const available = Math.max(0, next - exp);
      reward += fraction < 1 ? Math.floor(available * fraction) : available;
      remaining -= fraction;
      if (fraction < 1) break;
      level += 1; exp = 0; next = Math.floor(next * getNextExpGrowth(level - 1)); steps += 1;
    }
    return Math.max(0, reward);
  }

  function getTwoLevelExperienceCap(player) {
    return getExperienceForProgress(player, 2);
  }

  function getLevelProgress(hours) {
    const effective = clamp(hours, 0, constants.MAX_OFFLINE_HOURS);
    if (effective < constants.MIN_OFFLINE_MINUTES / 60) return 0;
    const first = Math.min(effective, constants.FIRST_PHASE_HOURS) * constants.FIRST_PHASE_LEVELS_PER_HOUR;
    const second = Math.max(0, effective - constants.FIRST_PHASE_HOURS) * constants.SECOND_PHASE_LEVELS_PER_HOUR;
    return first + second;
  }

  function buildRepresentativeMonster(input) {
    const s = normalizeSnapshot(input);
    const anchorLevel = getRegionWorldSystem().getRegionBalanceAnchor(s.regionIndex, s.iterationCount);
    return getCombatBalance().buildMonsterStats({
      regionIndex: s.regionIndex,
      anchorLevel,
      realmIndex: s.realmIndex,
      iterationCount: s.iterationCount,
      type: 'normal',
      variance: 1,
    });
  }

  function classifyEfficiency(safetyRatio) {
    if (safetyRatio >= constants.DOMINANT_WIN_SAFETY_RATIO) return 1;
    if (safetyRatio >= constants.NORMAL_WIN_SAFETY_RATIO) return 0.8;
    if (safetyRatio >= constants.MIN_WIN_SAFETY_RATIO) return 0.5;
    return 0.25;
  }

  function estimateCombat(input, monster = buildRepresentativeMonster(input)) {
    const s = normalizeSnapshot(input);
    const combatBalance = getCombatBalance();
    const outgoingDamage = combatBalance.scaleOutgoingDamage(
      combatBalance.calculateDamage(s.atk, monster.def, s.armorPen, 1),
      s.classArchetype,
      s.level
    );
    const critFactor = 1 + (s.crit / 100) * Math.max(0, s.critDmg / 100 - 1);
    const hitFactor = clamp(1 - Math.max(0, finite(monster.dodge) - s.accuracy) / 100, 0, 1);
    const outgoingDps = outgoingDamage * critFactor * (1 + s.comboRate / 100) * (s.speed / 100) * hitFactor;
    const incomingBase = getCombatBalance().calculateIncomingDamage({
      atk: monster.atk,
      def: s.def,
      armorPen: monster.armorPen || 0,
      variance: 1,
      classArchetype: s.classArchetype,
      level: s.level,
    });
    const blockFactor = 1 - (s.blockChance / 100) * (s.blockReduction / 100);
    const incomingDps = incomingBase * (1 - s.dodge / 100) * (1 - s.dmgRed / 100) * blockFactor;
    const killSeconds = monster.hp / Math.max(0.01, outgoingDps);
    const defeatSeconds = incomingDps <= 0 ? Infinity : s.maxHp / incomingDps;
    const safetyRatio = defeatSeconds / Math.max(0.01, killSeconds);
    return { outgoingDamage, outgoingDps, incomingDps, killSeconds, defeatSeconds, safetyRatio, efficiency: classifyEfficiency(safetyRatio) };
  }

  // Share a standard eight-hour gold budget with paid victories. No offline
  // receipt is required to earn the battle share, and XP and drops stay intact.
  function offlineGoldPercent(level) {
    return 50 - Math.round(15 * clamp((level - 1) / 99, 0, 1));
  }

  function calculateBudget(input, offlineTimeMs, options = {}) {
    const snapshot = normalizeSnapshot(input);
    const rawHours = Math.max(0, finite(offlineTimeMs)) / 3600000;
    const effectiveHours = Math.min(rawHours, constants.MAX_OFFLINE_HOURS);
    const eligible = effectiveHours >= constants.MIN_OFFLINE_MINUTES / 60;
    if (!eligible) return { eligible: false, effectiveHours, efficiency: 0, expReward: 0, goldReward: 0, equipmentChecks: 0, consumableChecks: 0, cardChecks: 0, estimatedKills: 0, twoLevelExpCap: getTwoLevelExperienceCap(snapshot) };
    const combat = estimateCombat(snapshot);
    const forcedEfficiency = Number.isFinite(Number(options.forcedEfficiency))
      ? clamp(options.forcedEfficiency, 0, 1)
      : null;
    const efficiency = forcedEfficiency === null ? combat.efficiency : forcedEfficiency;
    const progress = getLevelProgress(effectiveHours) * efficiency;
    const progressBudget = getExperienceForProgress(snapshot, progress);
    const twoLevelExpCap = getTwoLevelExperienceCap(snapshot);
    const expReward = Math.min(twoLevelExpCap, Math.floor(progressBudget * (1 + snapshot.expBonus / 100)));
    // At the iteration cap the player earns no XP. Keep training the active
    // companions against the last level's XP budget, ignoring the full XP bar.
    const trainingExp = snapshot.level >= getRegionWorldSystem().getIterationLevelTarget(snapshot.iterationCount)
      ? Math.floor(snapshot.expToNext * Math.min(2, progress * (1 + snapshot.expBonus / 100)))
      : null;
    const battleSeconds = Math.max(constants.MIN_BATTLE_SECONDS, combat.killSeconds + constants.ENCOUNTER_SECONDS);
    const estimatedKills = Math.floor(effectiveHours * 3600 / battleSeconds * efficiency);
    // The realm bonus only counts when the character can beat the monsters actually met there,
    // including the last region's growth. The kill estimate itself keeps using the base monster.
    const met = buildRepresentativeMonster(snapshot);
    const grown = { ...met, hp: met.hp * snapshot.fieldGrowth.hp, atk: met.atk * snapshot.fieldGrowth.atk, def: met.def * snapshot.fieldGrowth.def };
    const realmGold = estimateCombat(snapshot, grown).safetyRatio >= constants.MIN_WIN_SAFETY_RATIO ? snapshot.realmRewardMultiplier : 1;
    const goldPerKill = (10 + snapshot.level * 1.2) * snapshot.regionReward * realmGold;
    // A full night can represent 7,200 kills even in the starting region.
    // Kill value and region rewards already scale with progression.
    // Enhancement and shop prices are fixed, so the budget must stop following kill value past level 60.
    const growth = (clamp(snapshot.level / 100, 0.05, 0.10) - clamp(snapshot.level - 35, 0, 25) / 1000) * Math.pow(60 / Math.max(60, snapshot.level), 1.8);
    const standardGold = Math.floor(estimatedKills * goldPerKill * constants.GOLD_RECOVERY_RATE * (1 + snapshot.goldBonus / 100) * growth);
    const percent = offlineGoldPercent(snapshot.level);
    const goldReward = Math.floor(standardGold * percent / 100);
    return {
      eligible, effectiveHours, efficiency, combat, estimatedKills,
      progress, progressBudget, twoLevelExpCap, expReward, trainingExp, goldReward, standardGold, offlineGoldPercent: percent,
      equipmentChecks: constants.EQUIPMENT_CHECK_HOURS.filter(hour => effectiveHours >= hour).length,
      consumableChecks: Math.min(4, Math.floor(effectiveHours / constants.CONSUMABLE_CHECK_INTERVAL_HOURS)),
      cardChecks: effectiveHours >= constants.CARD_CHECK_HOURS ? 1 : 0,
    };
  }

  function calculateFallbackBudget(input, offlineTimeMs) {
    return calculateBudget(input, offlineTimeMs, { forcedEfficiency: 0.25 });
  }

  function awardBattleGold(state, day, kind, snapshot) {
    const battle = state.pixelBattle;
    if (battle?.phase !== 'result' || battle.outcome !== 'victory' || battle.dailyGold !== undefined) return 0;
    const cost = battle.paidAp;
    const challenge = battle.challenge;
    if ((challenge?.kind || 'field') !== kind || !['field','dungeon','timeDungeon','fiveElement'].includes(kind)
      || !Number.isInteger(cost) || cost < 1 || cost > 100 || cost !== (challenge ? challenge.apCost : 1)) return 0;
    battle.dailyGold = 0;
    if (!Number.isInteger(state.player.level) || state.player.level < 1) return 0;
    let ledger = state.dailyBattleGold;
    if (ledger && (!Number.isInteger(ledger.day) || day < ledger.day)) return 0;
    if (!ledger || day > ledger.day) {
      const base = calculateBudget(snapshot(), constants.MAX_OFFLINE_HOURS * 3600000);
      ledger = state.dailyBattleGold = { day, budget: base.standardGold - base.goldReward, usedAp: 0 };
    }
    if (!Number.isSafeInteger(ledger.budget) || ledger.budget < 0
      || !Number.isInteger(ledger.usedAp) || ledger.usedAp < 0 || ledger.usedAp >= 100) return 0;
    // Cumulative rounding keeps one 10-AP win equivalent to ten 1-AP wins.
    const earned = ap => Math.floor(ledger.budget * ap / 100);
    const prior = earned(ledger.usedAp);
    ledger.usedAp = Math.min(100, ledger.usedAp + cost);
    battle.dailyGold = earned(ledger.usedAp) - prior;
    return battle.dailyGold;
  }

  return Object.freeze({ constants, normalizeSnapshot, buildRepresentativeMonster, classifyEfficiency, estimateCombat, getLevelProgress, getExperienceForProgress, getTwoLevelExperienceCap, calculateBudget, calculateFallbackBudget, awardBattleGold });
});
