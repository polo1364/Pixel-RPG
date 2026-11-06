(function (global) {
  'use strict';

  const ids = Object.freeze(['sword_crit', 'five_elements', 'beast_link', 'body_counter']);
  const elements = Object.freeze(['wood', 'fire', 'earth', 'metal', 'water']);
  const definitions = Object.freeze({
    sword_crit: Object.freeze({
      id: 'sword_crit',
      name: '暴擊劍修',
      icon: '⚔️',
      thresholds: Object.freeze([3, 6, 9]),
      effects: Object.freeze({ 3: '暴擊累積劍意', 6: '滿層追加攻擊', 9: '追加攻擊必定暴擊並保留劍意' }),
      balance: Object.freeze({ intentMax: 5, critDamagePerStackPercent: 8, followUpPercent: 60, retainedIntent: 2 })
    }),
    five_elements: Object.freeze({
      id: 'five_elements',
      name: '五行術修',
      icon: '☯️',
      thresholds: Object.freeze([3, 6, 9]),
      effects: Object.freeze({ 3: '附加目前五行傷害', 6: '相生流轉', 9: '五行歸一' }),
      balance: Object.freeze({ bonusDamagePercent: 15, unityAtkPercent: 90, skillBuffPercent: 15, skillBuffUses: 3 })
    }),
    beast_link: Object.freeze({
      id: 'beast_link',
      name: '御獸召喚',
      icon: '🐾',
      thresholds: Object.freeze([3, 6, 9]),
      effects: Object.freeze({ 3: '縮短靈獸技能冷卻', 6: '靈獸強化下一擊', 9: '人獸合擊' }),
      balance: Object.freeze({ cooldownChancePercent: 30, cooldownReduction: 1, nextAttackPercent: 25, linkPairs: 3, playerAtkPercent: 120, petAtkPercent: 120 })
    }),
    body_counter: Object.freeze({
      id: 'body_counter',
      name: '反傷體修',
      icon: '🛡️',
      thresholds: Object.freeze([3, 6, 9]),
      effects: Object.freeze({ 3: '受擊累積罡氣', 6: '滿層反擊', 9: '反擊護盾與破盾震波' }),
      balance: Object.freeze({ guardedDamagePercent: 10, qiMax: 5, reductionPerStackPercent: 3, reductionCapPercent: 15, counterDefPercent: 80, shieldMaxHpPercent: 12, totalShieldCapMaxHpPercent: 30, breakDefPercent: 80, breakEnemyMaxHpCapPercent: 5 })
    })
  });
  const sourceTags = Object.freeze({
    techniques: Object.freeze({
      'sword_intent': Object.freeze({ archetypeId: 'sword_crit', points: 2 }),
      'flame_art': Object.freeze({ archetypeId: 'five_elements', points: 2 }),
      'iron_body': Object.freeze({ archetypeId: 'body_counter', points: 2 }),
      'diamond_body': Object.freeze({ archetypeId: 'body_counter', points: 2 })
    }),
    skills: Object.freeze({
      'zhi-ming-zhi-jue': Object.freeze({ archetypeId: 'sword_crit', points: 1 }),
      'hui-xin-zhi-li': Object.freeze({ archetypeId: 'sword_crit', points: 2 }),
      'ning-shen-jue': Object.freeze({ archetypeId: 'sword_crit', points: 1 }),
      'wu-xing-lun-zhuan': Object.freeze({ archetypeId: 'five_elements', points: 2 }),
      'yuan-su-gong-ming': Object.freeze({ archetypeId: 'five_elements', points: 1 }),
      'lie-yan-jian-qi': Object.freeze({ archetypeId: 'five_elements', points: 1 }),
      'ling-li-hui-xiang': Object.freeze({ archetypeId: 'beast_link', points: 1 }),
      'jing-xin-tiao-xi': Object.freeze({ archetypeId: 'beast_link', points: 1 }),
      'jin-gang-hu-ti': Object.freeze({ archetypeId: 'body_counter', points: 1 }),
      'xuan-jia-fan-zhen': Object.freeze({ archetypeId: 'body_counter', points: 2 }),
      'hu-ti-gang-qi': Object.freeze({ archetypeId: 'body_counter', points: 1 })
    }),
    pets: Object.freeze({
      'drake_hatchling': Object.freeze({ archetypeId: 'five_elements', points: 2 }),
      'scout_drone': Object.freeze({ archetypeId: 'beast_link', points: 2 })
    }),
    companions: Object.freeze({
      'rat': Object.freeze({ archetypeId: 'beast_link', points: 2 })
    }),
    titles: Object.freeze({
      'sniper': Object.freeze({ archetypeId: 'sword_crit', points: 1 }),
      'crit_master': Object.freeze({ archetypeId: 'sword_crit', points: 1 }),
      'zodiac_master_rat': Object.freeze({ archetypeId: 'beast_link', points: 1 }),
      'zodiac_master_ox': Object.freeze({ archetypeId: 'beast_link', points: 1 }),
      'zodiac_master_tiger': Object.freeze({ archetypeId: 'beast_link', points: 1 })
    }),
    affixes: Object.freeze({
      'precise': Object.freeze({ archetypeId: 'sword_crit', points: 1 }),
      'fiery': Object.freeze({ archetypeId: 'five_elements', points: 1 }),
      'reflection': Object.freeze({ archetypeId: 'body_counter', points: 1 })
    }),
  });

  global.BuildArchetypeCatalog = Object.freeze({
    ids,
    elements,
    definitions,
    sourceTags,
    get: function (id) { return definitions[id] || null; },
    normalizePrimary: function (value) { return ids.includes(value) ? value : null; },
    normalizeElement: function (value) { return elements.includes(value) ? value : 'wood'; }
  });
})(window);
