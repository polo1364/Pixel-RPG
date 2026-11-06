(function (root, factory) {
  const CombatBalance = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = CombatBalance;
  }

  if (root) {
    root.CombatBalance = CombatBalance;
  }
}(typeof window !== 'undefined' ? window : globalThis, function () {
  const constants = Object.freeze({
    ARMOR_PENETRATION_MIN: 0,
    ARMOR_PENETRATION_MAX: 100,
    VARIANCE_MIN: 0.9,
    VARIANCE_MAX: 1.1,
    REALM_STAT_STEP: 0.25,
    ITERATION_STAT_STEP: 0.15,
    NORMAL_BATTLE_HP_BUDGET: 0.1,
    IN_COMBAT_HP_REGEN_CAP_PERCENT: 2,
    ORDINARY_FULL_PROGRESSION_PRESSURE_FACTOR: 1.3,
    MIN_MONSTER_ATTACK: 8,
    MONSTER_DEFENSE_TO_BENCHMARK_ATTACK: 0.10,
    ORDINARY_BASE_ATTACK: 35,
    ORDINARY_ATTACK_PER_LEVEL: 2.7,
    ORDINARY_BASE_DEFENSE: 23,
    ORDINARY_DEFENSE_PER_LEVEL: 1.6,
    ORDINARY_BASE_HP: 240,
    ORDINARY_HP_PER_LEVEL: 13.7,
    ORDINARY_CRIT_CHANCE: 0.15,
    ORDINARY_CRIT_BONUS: 0.5,
    ORDINARY_COMBO_CHANCE: 0.06,
    ORDINARY_PET_BASE_ATTACK: 50,
    ORDINARY_PET_ATTACK_PER_LEVEL: 3,
    ORDINARY_PET_COMBAT_SCALE: 0.75,
    ORDINARY_PET_SKILL_CHANCE: 0.4,
    ORDINARY_PET_SKILL_MULTIPLIER: 1.2,
    ORDINARY_PET_BASIC_MULTIPLIER: 0.5
  });

  const monsterArchetypes = Object.freeze({
    normal: Object.freeze({ hp: 1, atk: 1, def: 1, crit: 5, targetActions: 5, actionScale: 1 }),
    elite: Object.freeze({ hp: 2, atk: 1.25, def: 1.15, crit: 8, targetActions: 10, actionScale: 1 }),
    boss: Object.freeze({ hp: 5, atk: 1.4, def: 1.25, crit: 10, targetActions: 25, actionScale: 1 }),
    specialBoss: Object.freeze({ hp: 7, atk: 1.5, def: 1.3, crit: 12, targetActions: 35, actionScale: Object.freeze([0.99, 0.99, 0.99, 1]) })
  });

  // Six durable roles replace nine class-specific pacing curves.
  const classArchetypes = Object.freeze({
    striker: Object.freeze({ outgoing: Object.freeze([0.73, 0.73, 0.76, 0.73]), incoming: Object.freeze([1.58, 0.913, 0.765, 0.89]), criticalTaken: Object.freeze([1.55, 1.37, 1, 1.02]) }),
    burst: Object.freeze({ outgoing: Object.freeze([0.73, 0.73, 0.77, 0.74]), incoming: Object.freeze([1.35, 0.90, 0.75, 0.86]), criticalTaken: Object.freeze([1.50, 1.30, 1, 1.03]) }),
    balanced: Object.freeze({ outgoing: 0.82, incoming: Object.freeze([1.52, 1.18, 0.78, 0.98]), criticalTaken: Object.freeze([1.50, 1, 1, 1]) }),
    guardian: Object.freeze({ outgoing: Object.freeze([0.91, 0.87, 0.87, 0.87]), incoming: Object.freeze([1.90, 1.28, 0.85, 0.98]), criticalTaken: Object.freeze([1.50, 1, 1, 1.15]) }),
    juggernaut: Object.freeze({ outgoing: Object.freeze([0.92, 0.88, 0.88, 0.88]), incoming: Object.freeze([3.14, 1.40, 0.85, 1.08]) }),
    barrier: Object.freeze({ outgoing: 0.88, incoming: Object.freeze([3.42, 1.76, 1.00, 1.28]), criticalTaken: Object.freeze([0.90, 0.77, 0.77, 0.77]) })
  });

  // These broad bands describe progression eras, not individual matrix cells.
  const levelBands = Object.freeze([
    Object.freeze({ maxLevel: 15, actionBase: 0.83, actionStep: 0.0055, survivalPressure: 0.80, criticalDamagePercent: 150, mitigation: Object.freeze({ dmgRedPercent: 0, hpRegenPercent: 1, lifeStealPercent: 0, blockChancePercent: 0, blockReductionPercent: 0 }) }),
    Object.freeze({ maxLevel: 45, actionBase: 1.02, actionStep: 0, survivalPressure: 2.55, criticalDamagePercent: 400, mitigation: Object.freeze({ dmgRedPercent: 11, hpRegenPercent: 1.1, lifeStealPercent: 11, blockChancePercent: 12, blockReductionPercent: 28 }) }),
    Object.freeze({ maxLevel: 100, actionBase: 1.11, actionStep: 0.002, survivalPressure: 2.00, criticalDamagePercent: 150, mitigation: Object.freeze({ dmgRedPercent: 14, hpRegenPercent: 3.9, lifeStealPercent: 24, blockChancePercent: 16, blockReductionPercent: 34 }) }),
    Object.freeze({ maxLevel: Number.MAX_SAFE_INTEGER, actionBase: 0.96, actionStep: 0.0045, survivalPressure: 1.75, criticalDamagePercent: 300, mitigation: Object.freeze({ dmgRedPercent: 31, hpRegenPercent: 0.15, lifeStealPercent: 26, blockChancePercent: 15, blockReductionPercent: 33 }) })
  ]);

  const specialEncounterMultipliers = Object.freeze({
    heartDemon: Object.freeze({ type: 'boss', hp: 0.85, atk: 0.95, def: 0.90 }),
    tribulation: Object.freeze({ type: 'specialBoss', hp: 1.00, atk: 1.00, def: 1.00 }),
    timeDungeon: Object.freeze({ type: 'elite', hp: 1.15, atk: 0.90, def: 0.90 })
  });

  function clampFinite(value, minimum, maximum, fallback) {
    let finiteValue = fallback;

    try {
      finiteValue = Number(value);
    } catch {
      finiteValue = fallback;
    }

    const safeValue = Number.isFinite(finiteValue) ? finiteValue : fallback;
    return Math.min(Math.max(safeValue, minimum), maximum);
  }

  function calculateDamage(atk, def, armorPen, variance) {
    const attack = clampFinite(atk, 0, Number.MAX_SAFE_INTEGER, 0);

    if (attack <= 0) {
      return 0;
    }

    const defense = clampFinite(def, 0, Number.MAX_SAFE_INTEGER, 0);
    const penetration = clampFinite(
      armorPen,
      constants.ARMOR_PENETRATION_MIN,
      constants.ARMOR_PENETRATION_MAX,
      0
    );
    const damageVariance = clampFinite(
      variance,
      constants.VARIANCE_MIN,
      constants.VARIANCE_MAX,
      1
    );
    const effectiveDefense = Math.max(0, defense * (1 - penetration / 100));
    const baseDamage = attack * attack / (attack + effectiveDefense);

    return Math.floor(baseDamage * damageVariance);
  }

  function normalizeNonNegativeInteger(value, maximum) {
    return Math.floor(clampFinite(value, 0, maximum, 0));
  }

  function normalizeMonsterType(type) {
    const normalizedType = String(type || 'normal').replace(/[-_](.)/g, (match, character) => (
      character.toUpperCase()
    ));
    return monsterArchetypes[normalizedType] ? normalizedType : 'normal';
  }

  function normalizeClassArchetype(value) {
    const key = typeof value === 'string' ? value : '';
    return classArchetypes[key] ? key : 'balanced';
  }

  function getLevelBandIndex(level) {
    const normalizedLevel = Math.max(1, normalizeNonNegativeInteger(level, 1_000_000));
    const index = levelBands.findIndex(band => normalizedLevel <= band.maxLevel);
    return index < 0 ? levelBands.length - 1 : index;
  }

  function getLevelBand(level) {
    return levelBands[getLevelBandIndex(level)];
  }

  function getClassCombatPacing(classArchetype, level) {
    const outgoing = classArchetypes[normalizeClassArchetype(classArchetype)].outgoing;
    return Array.isArray(outgoing) ? outgoing[getLevelBandIndex(level)] : outgoing;
  }

  function scaleOutgoingDamage(damage, classArchetype, level) {
    return Math.max(0, Math.floor(
      clampFinite(damage, 0, Number.MAX_SAFE_INTEGER, 0)
        * getClassCombatPacing(classArchetype, level)
    ));
  }

  function getClassSurvivalPacing(classArchetype, level) {
    const archetype = classArchetypes[normalizeClassArchetype(classArchetype)];
    return archetype.incoming[getLevelBandIndex(level)];
  }

  function getClassCriticalDamageTaken(classArchetype, level) {
    const value = classArchetypes[normalizeClassArchetype(classArchetype)].criticalTaken;
    if (Array.isArray(value)) return value[getLevelBandIndex(level)];
    return Number.isFinite(value) ? value : 1;
  }

  function scaleCriticalTaken(damage, classArchetype, level, criticalDamagePercent = 150) {
    const baseDamage = Math.max(0, Math.floor(
      clampFinite(damage, 0, Number.MAX_SAFE_INTEGER, 0)
    ));
    if (baseDamage <= 0) return 0;
    const criticalDamage = clampFinite(
      criticalDamagePercent,
      -Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
      150
    );
    const criticalMultiplier = Math.max(1, (criticalDamage || 150) / 100);
    return Math.max(1, Math.floor(
      baseDamage * criticalMultiplier * getClassCriticalDamageTaken(classArchetype, level)
    ));
  }

  function getInCombatHpRegenPercent(value) {
    return clampFinite(value, 0, constants.IN_COMBAT_HP_REGEN_CAP_PERCENT, 0);
  }

  function calculateIncomingDamage(options) {
    const input = options && typeof options === 'object' ? options : {};
    const baseDamage = input.alreadyDefended
      ? Math.max(0, Math.floor(clampFinite(input.damage, 0, Number.MAX_SAFE_INTEGER, 0)))
      : calculateDamage(input.atk, input.def, input.armorPen, input.variance);
    return Math.max(0, Math.floor(
      baseDamage * getClassSurvivalPacing(input.classArchetype, input.level)
    ));
  }

  function buildBenchmarkPlayerStats(anchorLevel) {
    const level = Math.max(1, normalizeNonNegativeInteger(anchorLevel, 1_000_000));
    const mitigation = getLevelBand(level).mitigation;
    // The opening regions must not assume equipment, talents or a hatched pet.
    const starter = level <= 15;
    return Object.freeze({
      profile: 'ordinary-full-progression',
      level,
      atk: Math.round((starter ? 15 : constants.ORDINARY_BASE_ATTACK) + (level - 1) * constants.ORDINARY_ATTACK_PER_LEVEL),
      def: Math.round((starter ? 5 : constants.ORDINARY_BASE_DEFENSE) + (level - 1) * constants.ORDINARY_DEFENSE_PER_LEVEL),
      maxHp: Math.round((starter ? 115 : constants.ORDINARY_BASE_HP) + (level - 1) * constants.ORDINARY_HP_PER_LEVEL),
      mitigation
    });
  }

  function calculateExpectedOrdinaryActionDamage(benchmark, monsterDefense, progressionFactor) {
    const playerDamage = calculateDamage(benchmark.atk, monsterDefense, 0, 1)
      * (1 + constants.ORDINARY_CRIT_CHANCE * constants.ORDINARY_CRIT_BONUS)
      * (1 + constants.ORDINARY_COMBO_CHANCE);
    const petLevel = Math.min(100, Math.max(1, benchmark.level));
    const petAttack = (
      constants.ORDINARY_PET_BASE_ATTACK
      + (petLevel - 1) * constants.ORDINARY_PET_ATTACK_PER_LEVEL
    ) * progressionFactor;
    const petSkillDamage = calculateDamage(
      petAttack * constants.ORDINARY_PET_SKILL_MULTIPLIER,
      monsterDefense,
      0,
      1
    );
    const petBasicDamage = calculateDamage(
      petAttack * constants.ORDINARY_PET_BASIC_MULTIPLIER,
      monsterDefense,
      0,
      1
    );
    const expectedPetDamage = constants.ORDINARY_PET_SKILL_CHANCE * petSkillDamage
      + (1 - constants.ORDINARY_PET_SKILL_CHANCE) * petBasicDamage;
    return Math.max(1, playerDamage + (benchmark.level <= 15 ? 0 : expectedPetDamage * constants.ORDINARY_PET_COMBAT_SCALE));
  }

  function solveAttackForDamage(targetDamage, defense) {
    const damage = clampFinite(targetDamage, 0, Number.MAX_SAFE_INTEGER, 0);
    const effectiveDefense = clampFinite(defense, 0, Number.MAX_SAFE_INTEGER, 0);
    return (damage + Math.sqrt(damage * damage + 4 * damage * effectiveDefense)) / 2;
  }

  function resolveStatVariance(variance, stat) {
    const rawVariance = variance && typeof variance === 'object' ? variance[stat] : variance;
    return clampFinite(rawVariance, constants.VARIANCE_MIN, constants.VARIANCE_MAX, 1);
  }

  function buildMonsterStats(options) {
    const input = options && typeof options === 'object' ? options : {};
    const type = normalizeMonsterType(input.type);
    const multipliers = monsterArchetypes[type];
    const anchorBenchmark = buildBenchmarkPlayerStats(input.anchorLevel);
    const levelBand = getLevelBand(anchorBenchmark.level);
    const realmIndex = normalizeNonNegativeInteger(input.realmIndex, 100);
    const iterationCount = normalizeNonNegativeInteger(input.iterationCount, 1_000);
    const realmFactor = 1 + realmIndex * constants.REALM_STAT_STEP;
    const iterationFactor = 1 + iterationCount * constants.ITERATION_STAT_STEP;
    const progressionFactor = realmFactor * iterationFactor;
    const benchmark = Object.freeze({
      profile: anchorBenchmark.profile,
      level: anchorBenchmark.level,
      atk: Math.max(1, Math.floor(anchorBenchmark.atk * progressionFactor)),
      def: Math.max(0, Math.floor(anchorBenchmark.def * progressionFactor)),
      maxHp: Math.max(1, Math.floor(anchorBenchmark.maxHp * progressionFactor)),
      mitigation: anchorBenchmark.mitigation
    });
    const baseDefense = benchmark.atk * constants.MONSTER_DEFENSE_TO_BENCHMARK_ATTACK;
    const def = Math.max(1, Math.floor(
      baseDefense * multipliers.def * resolveStatVariance(input.variance, 'def')
    ));
    const expectedPlayerDamage = calculateExpectedOrdinaryActionDamage(
      benchmark,
      def,
      progressionFactor
    );
    const expectedBlockFactor = 1 - benchmark.mitigation.blockChancePercent / 100
      * benchmark.mitigation.blockReductionPercent / 100;
    const expectedMitigationFactor = Math.max(
      0.05,
      (1 - benchmark.mitigation.dmgRedPercent / 100) * expectedBlockFactor
    );
    const targetPostMitigationDamage = benchmark.maxHp
      * constants.NORMAL_BATTLE_HP_BUDGET
      / monsterArchetypes.normal.targetActions
      + benchmark.maxHp * benchmark.mitigation.hpRegenPercent / 100
      + calculateDamage(benchmark.atk, baseDefense, 0, 1)
        * (1 + constants.ORDINARY_CRIT_CHANCE * constants.ORDINARY_CRIT_BONUS)
        * (1 + constants.ORDINARY_COMBO_CHANCE)
        * benchmark.mitigation.lifeStealPercent / 100;
    const targetDamagePerAction = targetPostMitigationDamage / expectedMitigationFactor;
    const baseAttack = Math.max(
      constants.MIN_MONSTER_ATTACK,
      solveAttackForDamage(targetDamagePerAction, benchmark.def)
    );
    const actionScale = levelBand.actionBase
      + levelBand.actionStep * Math.min(20, Math.max(0, multipliers.targetActions - 5));
    const archetypeActionScale = Array.isArray(multipliers.actionScale)
      ? multipliers.actionScale[getLevelBandIndex(anchorBenchmark.level)]
      : multipliers.actionScale;
    const hp = Math.max(1, Math.floor(
      expectedPlayerDamage
        * multipliers.targetActions
        * actionScale
        * archetypeActionScale
        * resolveStatVariance(input.variance, 'hp')
    ));
    const archetypeAttack = Math.max(1, Math.floor(
      baseAttack * multipliers.atk * resolveStatVariance(input.variance, 'atk')
    ));
    const atk = Math.max(1, Math.floor(
      archetypeAttack * levelBand.survivalPressure
    ));

    return Object.freeze({
      hp,
      maxHp: hp,
      atk,
      def,
      crit: multipliers.crit,
      critDmg: levelBand.criticalDamagePercent,
      type,
      targetActions: multipliers.targetActions,
      multipliers: Object.freeze({
        hp: multipliers.hp,
        atk: multipliers.atk,
        def: multipliers.def
      }),
      factors: Object.freeze({ realmFactor, iterationFactor, progressionFactor }),
      benchmark
    });
  }

  function buildSpecialEncounterStats(options) {
    const input = options && typeof options === 'object' ? options : {};
    const challenge = specialEncounterMultipliers[input.challenge]
      ? input.challenge
      : 'tribulation';
    const multipliers = specialEncounterMultipliers[challenge];
    const difficulty = clampFinite(input.difficulty, 0.5, 3, 1);
    const base = buildMonsterStats({
      regionIndex: input.regionIndex,
      anchorLevel: input.anchorLevel,
      realmIndex: input.realmIndex,
      iterationCount: input.iterationCount,
      type: multipliers.type,
      variance: input.variance
    });
    const hp = Math.max(1, Math.floor(base.hp * multipliers.hp * difficulty));
    return Object.freeze({
      hp,
      maxHp: hp,
      atk: Math.max(1, Math.floor(base.atk * multipliers.atk * difficulty)),
      def: Math.max(1, Math.floor(base.def * multipliers.def * difficulty)),
      crit: base.crit,
      critDmg: base.critDmg,
      level: base.benchmark.level,
      challenge
    });
  }

  return Object.freeze({
    constants,
    monsterArchetypes,
    classArchetypes,
    levelBands,
    specialEncounterMultipliers,
    clampFinite,
    calculateDamage,
    calculateIncomingDamage,
    normalizeClassArchetype,
    getClassCombatPacing,
    scaleOutgoingDamage,
    getClassSurvivalPacing,
    getClassCriticalDamageTaken,
    scaleCriticalTaken,
    getInCombatHpRegenPercent,
    buildBenchmarkPlayerStats,
    buildMonsterStats,
    buildSpecialEncounterStats
  });
}));
