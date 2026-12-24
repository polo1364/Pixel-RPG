(function () {
  'use strict';

  const skills = Object.create(null);
  const finishers = Object.create(null);
  const definitions = Object.create(null);
  const definitionsById = Object.create(null);
  const registrationErrors = [];
  const catalogs = {
    region: { normal: [], elite: [], boss: [], specialBoss: [] },
    dungeon: [],
    fiveElement: []
  };

  function addSkill(skill, registry = skills) {
    if (getSkill(skill.id)) {
      registrationErrors.push('duplicate skill id: ' + skill.id);
      return;
    }
    registry[skill.id] = Object.freeze({
      id: skill.id,
      name: skill.name,
      description: skill.description,
      icon: skill.icon,
      template: skill.template,
      power: skill.power,
      cooldown: skill.cooldown,
      weight: skill.weight,
      tags: Object.freeze(skill.tags.slice()),
      conditions: Object.freeze(skill.conditions.slice()),
      maxUsesPerBattle: Number.isInteger(skill.maxUsesPerBattle) ? skill.maxUsesPerBattle : null,
      percentageHealth: Boolean(skill.percentageHealth),
      hardControl: Boolean(skill.hardControl),
      interruptible: Boolean(skill.interruptible),
      debuffStat: skill.debuffStat || null,
      dotType: skill.dotType || null,
      gaugeAmount: Number.isFinite(skill.gaugeAmount) ? skill.gaugeAmount : 0,
      vfx: Object.freeze(Object.assign({
        regionId: '', monsterId: '', fallbackKind: 'hit', lifecycle: false
      }, skill.vfx || {}))
    });
  }

  function addMonster(definition, catalog) {
    const monsterId = definition.monsterId || definition.name;
    if (definitionsById[monsterId]) {
      registrationErrors.push('duplicate monster id: ' + monsterId);
      return;
    }
    if (definitions[definition.name] && !definition.allowLegacyNameCollision) {
      registrationErrors.push('duplicate monster name: ' + definition.name);
      return;
    }
    const stored = Object.freeze({
      name: definition.name,
      monsterId: monsterId,
      regionId: definition.regionId || '',
      fixedSkillId: definition.fixedSkillId || null,
      skillPool: Object.freeze((definition.skillPool || []).slice()),
      selection: Object.freeze(Object.assign({}, definition.selection || {}))
    });
    definitionsById[stored.monsterId] = stored;
    if (!definitions[stored.name]) definitions[stored.name] = stored;
    if (catalog) catalog.push(stored);
  }

  function classifyTags(name) {
    if (/回復|再生|復生|回春|汲取|吸生|生命/.test(name)) return ['healing'];
    if (/威壓|鎖鏈|禁錮|凝視|封鎖|封脈|封印|鎮壓|斷裂|牽引|纏繞/.test(name)) return ['control'];
    if (/護|壁壘|屏障|護體|法陣|反光|反射|領域|硬化|甲|壁/.test(name)) return ['defense'];
    return ['attack'];
  }

  const skillEffectOverrides = Object.freeze({
    'boss-mountain-01': { template: 'damage', power: 135, gaugeAmount: -20 },
    'boss-mountain-02': { template: 'damage', power: 125 },
    'boss-mountain-03': { template: 'enemyShield', power: 20, tags: ['defense'] },
    'boss-mountain-04': { template: 'playerDebuff', power: 16, debuffStat: 'atk', tags: ['control'] },
    'boss-mountain-05': { template: 'damage', power: 115 },
    'boss-mountain-06': { template: 'enemyBuff', power: 20, tags: ['defense'] },
    'boss-mountain-07': { template: 'healEnemy', power: 8, maxUsesPerBattle: 1, tags: ['healing'] },
    'boss-mountain-08': { template: 'playerDebuff', power: 18, debuffStat: 'speed', tags: ['control'] },
    'boss-cavern-01': { template: 'damage', power: 140 },
    'boss-cavern-02': { template: 'damage', power: 130 },
    'boss-cavern-03': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] },
    'boss-cavern-04': { template: 'enemyShield', power: 22, tags: ['defense'] },
    'boss-cavern-05': { template: 'damage', power: 150 },
    'boss-cavern-06': { template: 'playerDebuff', power: 20, debuffStat: 'def', cooldown: 3, tags: ['control'] },
    'boss-cavern-07': { template: 'healEnemy', power: 10, maxUsesPerBattle: 1, tags: ['healing'] },
    'boss-cavern-08': { template: 'counterStance', power: 70, cooldown: 4 },
    'boss-realm-01': { template: 'damage', power: 145 },
    'boss-realm-02': { template: 'damage', power: 155 },
    'boss-realm-03': { template: 'playerDebuff', power: 18, debuffStat: 'speed', tags: ['control'] },
    'boss-realm-04': { template: 'dispelPlayer', power: 0, cooldown: 4, tags: ['control'] },
    'boss-realm-05': { template: 'dotPlayer', power: 10, dotType: '丹火', cooldown: 3 },
    'boss-realm-06': { template: 'enemyShield', power: 20, tags: ['defense'] },
    'boss-realm-07': { template: 'gaugeModifier', power: -18, tags: ['control'] },
    'boss-realm-08': { template: 'damage', power: 165 },
    'boss-abyss-01': { template: 'damage', power: 150 },
    'boss-abyss-02': { template: 'damage', power: 125 },
    'boss-abyss-03': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] },
    'boss-abyss-04': { template: 'healEnemy', power: 10, maxUsesPerBattle: 1, tags: ['healing'] },
    'boss-abyss-05': { template: 'playerDebuff', power: 20, debuffStat: 'speed', tags: ['control'] },
    'boss-abyss-06': { template: 'enemyShield', power: 22, tags: ['defense'] },
    'boss-abyss-07': { template: 'enemyBuff', power: 25, tags: ['defense'] },
    'boss-abyss-08': { template: 'damage', power: 175 },
    'special-rage-05': { template: 'playerDebuff', power: 20, debuffStat: 'atk', cooldown: 3, tags: ['control'] },
    'special-rage-06': { template: 'dotPlayer', power: 12, dotType: '魔火', cooldown: 3 },
    'special-rage-12': { template: 'charge', power: 190, cooldown: 5, interruptible: true },
    'special-void-06': { template: 'dispelPlayer', power: 0, cooldown: 4, tags: ['control'] },
    'special-void-07': { template: 'playerDebuff', power: 25, debuffStat: 'speed', cooldown: 4, tags: ['control'] },
    'special-eternal-05': { template: 'counterStance', power: 85, cooldown: 4 },
    'special-eternal-11': { template: 'revive', power: 25, cooldown: 6, maxUsesPerBattle: 1, tags: ['healing'] },
    'special-immortal-05': { template: 'revive', power: 30, cooldown: 6, maxUsesPerBattle: 1, tags: ['healing'] },
    'dungeon-12-03': { template: 'playerDebuff', power: 18, debuffStat: 'atk', cooldown: 3, tags: ['control'] },
    'dungeon-14-03': { template: 'counterStance', power: 65, cooldown: 4 },
    'dungeon-16-02': { template: 'dotPlayer', power: 9, dotType: '灼燒', cooldown: 3 },
    'dungeon-17-02': { template: 'playerDebuff', power: 18, debuffStat: 'speed', cooldown: 3, tags: ['control'] },
    'dungeon-23-03': { template: 'dispelPlayer', power: 0, cooldown: 4, tags: ['control'] },
    'dungeon-24-03': { template: 'charge', power: 175, cooldown: 5, interruptible: true },
    'element-1-1-03': { template: 'charge', power: 160, cooldown: 5, interruptible: true },
    'element-1-2-02': { template: 'playerDebuff', power: 20, debuffStat: 'def', cooldown: 3, tags: ['control'] },
    'element-1-2-03': { template: 'counterStance', power: 65, cooldown: 4 },
    'element-2-4-02': { template: 'revive', power: 25, cooldown: 6, maxUsesPerBattle: 1, tags: ['healing'] },
    'element-3-1-02': { template: 'playerDebuff', power: 18, debuffStat: 'speed', cooldown: 3, tags: ['control'] },
    'element-4-1-02': { template: 'dotPlayer', power: 9, dotType: '火星', cooldown: 3 }
  });

  const fixedSkillEffectOverrides = Object.freeze({
    'spirit-slime-spit': { template: 'damage', power: 95 },
    'region-normal-02-skill': { template: 'damage', power: 100 },
    'region-normal-03-skill': { template: 'playerDebuff', power: 12, debuffStat: 'speed', tags: ['control'] },
    'region-normal-04-skill': { template: 'damage', power: 98 },
    'region-normal-05-skill': { template: 'damage', power: 105 },
    'region-normal-06-skill': { template: 'damage', power: 105 },
    'region-normal-07-skill': { template: 'dotPlayer', power: 7, dotType: '撕裂', tags: ['attack'] },
    'region-normal-08-skill': { template: 'damage', power: 100 },
    'region-normal-09-skill': { template: 'counterStance', power: 55, tags: ['defense'] },
    'region-normal-10-skill': { template: 'damage', power: 110 },
    'region-normal-11-skill': { template: 'damage', power: 112 },
    'region-normal-12-skill': { template: 'damage', power: 105 },
    'region-normal-13-skill': { template: 'enemyShield', power: 18, tags: ['defense'] },
    'region-normal-14-skill': { template: 'damage', power: 105 },
    'region-normal-15-skill': { template: 'playerDebuff', power: 14, debuffStat: 'speed', tags: ['control'] },
    'region-normal-16-skill': { template: 'dotPlayer', power: 8, dotType: '中毒', tags: ['attack'] },
    'region-normal-17-skill': { template: 'damage', power: 108 },
    'region-normal-18-skill': { template: 'damage', power: 112 },
    'region-normal-19-skill': { template: 'playerDebuff', power: 15, debuffStat: 'atk', tags: ['control'] },
    'region-normal-20-skill': { template: 'damage', power: 110 },
    'region-normal-21-skill': { template: 'counterStance', power: 60, tags: ['defense'] },
    'region-normal-22-skill': { template: 'damage', power: 115, gaugeAmount: -8 },
    'region-normal-23-skill': { template: 'damage', power: 110 },
    'region-normal-24-skill': { template: 'dotPlayer', power: 8, dotType: '冥火', tags: ['attack'] },
    'region-normal-25-skill': { template: 'damage', power: 115 },
    'region-normal-26-skill': { template: 'damage', power: 115 },
    'region-normal-27-skill': { template: 'revive', power: 20, maxUsesPerBattle: 1, tags: ['healing'] },
    'region-normal-28-skill': { template: 'damage', power: 115 },
    'region-normal-29-skill': { template: 'playerDebuff', power: 15, debuffStat: 'speed', tags: ['control'] },
    'region-normal-30-skill': { template: 'damage', power: 110 },
    'region-normal-31-skill': { template: 'dotPlayer', power: 10, dotType: '黑暗侵蝕', tags: ['attack'] },
    'region-normal-32-skill': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] },
    'region-elite-01-skill': { template: 'playerDebuff', power: 18, debuffStat: 'speed', tags: ['control'] },
    'region-elite-02-skill': { template: 'enemyShield', power: 22, tags: ['defense'] },
    'region-elite-03-skill': { template: 'damage', power: 140 },
    'region-elite-04-skill': { template: 'damage', power: 130 },
    'region-elite-05-skill': { template: 'damage', power: 135 },
    'region-elite-06-skill': { template: 'enemyBuff', power: 25, tags: ['defense'] },
    'region-elite-07-skill': { template: 'counterStance', power: 90, tags: ['defense'] },
    'region-elite-08-skill': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] },
    'region-elite-09-skill': { template: 'damage', power: 160 },
    'region-elite-10-skill': { template: 'damage', power: 145 },
    'region-elite-11-skill': { template: 'healEnemy', power: 12, maxUsesPerBattle: 1, tags: ['healing'] },
    'region-elite-12-skill': { template: 'enemyBuff', power: 25, tags: ['defense'] },
    'region-elite-13-skill': { template: 'dotPlayer', power: 14, dotType: '煉獄火', tags: ['attack'] },
    'region-elite-14-skill': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] },
    'region-elite-15-skill': { template: 'playerDebuff', power: 22, debuffStat: 'def', tags: ['control'] },
    'region-elite-16-skill': { template: 'playerDebuff', power: 1, hardControl: true, tags: ['control'] }
  });

  function iconForTemplate(template) {
    return ({
      attack: '⚔', damage: '⚔', charge: '✦', dotPlayer: '◆',
      defense: '盾', enemyShield: '盾', counterStance: '反', enemyBuff: '強',
      control: '封', playerDebuff: '弱', dispelPlayer: '破',
      healing: '癒', healEnemy: '癒', revive: '生'
    })[template] || '式';
  }

  function addNamedSkills(prefix, names) {
    return names.map(function (name, index) {
      const id = prefix + '-' + String(index + 1).padStart(2, '0');
      const tags = classifyTags(name);
      // Shield strength is a share of max HP, not the attack coefficient.
      const elementShield = prefix.startsWith('element-') && tags.includes('defense') && !skillEffectOverrides[id];
      addSkill(Object.assign({
        id: id,
        name: name,
        description: name + '：怪物專屬技能效果。',
        icon: iconForTemplate((skillEffectOverrides[id] || {}).template || tags[0]),
        template: tags[0],
        power: elementShield ? 8 : tags.includes('healing') ? 10 : 100,
        cooldown: 3,
        weight: 1,
        tags: tags,
        conditions: [],
        maxUsesPerBattle: elementShield ? 2 : tags.includes('healing') ? (prefix.startsWith('special-') ? 2 : 1) : null
      }, skillEffectOverrides[id] || {}));
      return id;
    });
  }

  function addFixedGroup(entries, prefix, catalog) {
    entries.forEach(function (entry, index) {
      const id = entry[0] === '小靈蟲'
        ? 'spirit-slime-spit'
        : prefix + '-' + String(index + 1).padStart(2, '0') + '-skill';
      addSkill(Object.assign({
        id: id,
        name: entry[1],
        description: entry[1] + '：' + entry[0] + '的固定技能。',
        icon: iconForTemplate((fixedSkillEffectOverrides[id] || {}).template || classifyTags(entry[1])[0]),
        template: classifyTags(entry[1])[0],
        power: 100,
        cooldown: 3,
        weight: 1,
        tags: classifyTags(entry[1]),
        conditions: []
      }, fixedSkillEffectOverrides[id] || {}));
      addMonster({ name: entry[0], fixedSkillId: id, skillPool: [id] }, catalog);
    });
  }

  function addPoolMonster(name, prefix, names, selection, catalog) {
    const skillPool = addNamedSkills(prefix, names);
    addMonster({ name: name, skillPool: skillPool, selection: selection }, catalog);
  }

  const regionNormals = [
    ['小靈蟲', '靈液噴吐'], ['尋寶鼠', '迅影撲咬'], ['洞中蝙蝠', '回音擾亂'], ['山野小妖', '妖氣飛石'],
    ['山賊嘍囉', '兇狠劈砍'], ['流寇箭手', '穿雲箭'], ['野狼', '撕裂爪擊'], ['鐵甲蟲', '硬殼衝撞'],
    ['玄鐵甲蟲', '玄鐵反震'], ['妖狼', '妖風連爪'], ['影殺刺客', '暗影突襲'], ['火靈學徒', '聚火術'],
    ['石傀儡', '岩甲護體'], ['骷髏兵', '亡骨斬'], ['重甲妖兵', '盾擊'], ['迷霧箭手', '霧隱毒箭'],
    ['黑風妖狼', '黑風獵殺'], ['暗影殺手', '影蝕刃'], ['骨靈法師', '亡骨詛咒'], ['深淵巨蝠', '深淵吸髓'],
    ['岩甲魔蟹', '鉗甲反擊'], ['強弩盜匪', '破城弩矢'], ['土石巨人', '巨岩震擊'], ['亡靈射手', '冥火箭'],
    ['地獄魔犬', '煉獄撕咬'], ['鬼影刺客', '鬼影絕殺'], ['幽冥骷髏', '冥骨復起'], ['熔岩巨魔', '熔核重擊'],
    ['雷電魔蜥', '雷尾掃蕩'], ['幻影弓手', '幻矢散射'], ['暗黑法師', '黑暗侵蝕'], ['寒冰魔靈', '冰魂禁錮']
  ];
  const regionElites = [
    ['雷電追蹤者', '追魂雷鏈'], ['靈石守護者', '靈晶壁壘'], ['烈焰狂徒', '狂焰斬'], ['星光劍客', '星芒破'],
    ['風暴行者', '疾風迴刃'], ['火靈君主', '火靈召來'], ['暗影劍仙', '無影反劍'], ['石靈守衛', '磐石鎮壓'],
    ['虛空行刑者', '虛空處決'], ['雷霆執法者', '天律雷罰'], ['星界法師', '星界轉化'], ['暗夜妖王', '夜幕獵場'],
    ['煉獄魔君', '煉獄焚城'], ['雷電魔王', '九霄雷獄'], ['死神使者', '死亡刻印'], ['寒冰魔君', '永凍領域']
  ];

  addFixedGroup(regionNormals, 'region-normal', catalogs.region.normal);
  addFixedGroup(regionElites, 'region-elite', catalogs.region.elite);

  const bossSelection = { min: 2, max: 3, requireAttack: true, maxControl: 1 };
  const specialBossSelection = { min: 3, max: 5, requireAttack: true, maxControl: 2, maxHealing: 1 };
  addPoolMonster('守山靈獸', 'boss-mountain', ['山靈震地', '靈角衝鋒', '護山靈障', '大地咆哮', '碎岩飛射', '山脈回響', '地脈復甦', '守山威壓'], bossSelection, catalogs.region.boss);
  addPoolMonster('洞府守護者', 'boss-cavern', ['洞府天雷', '靈眼射線', '禁制鎖鏈', '護府法陣', '五雷連環', '洞察破綻', '靈脈汲取', '禁制反噬'], bossSelection, catalogs.region.boss);
  addPoolMonster('秘境之主', 'boss-realm', ['秘境星落', '金丹震爆', '靈脈封鎖', '秘法剝離', '丹火侵蝕', '星界屏障', '秘境置換', '金丹裂變'], bossSelection, catalogs.region.boss);
  addPoolMonster('深淵魔尊', 'boss-abyss', ['深淵魔斬', '幽冥連襲', '深淵凝視', '魔魂吞噬', '幽界封脈', '深淵護體', '魔氣爆發', '終末黑潮'], bossSelection, catalogs.region.boss);

  addPoolMonster('狂暴魔尊', 'special-rage', ['魔焰重斬', '煉獄連斬', '血焰爆發', '嗜血魔刃', '狂怒戰吼', '魔火纏身', '破魂威壓', '暴虐踐踏', '焚盡護體', '魔血再生', '末路狂暴', '毀滅蓄勢'], specialBossSelection, catalogs.region.specialBoss);
  addPoolMonster('虛空魔靈', 'special-void', ['虛空穿刺', '裂空連閃', '蝕甲幽光', '靈魂汲取', '虛化', '空間錯位', '時序斷裂', '虛空禁錮', '幽界回響', '魔靈分身', '虛空坍縮', '無相遁界'], specialBossSelection, catalogs.region.specialBoss);
  addPoolMonster('永恆石靈', 'special-eternal', ['永恆重拳', '晶岩連擊', '地晶突刺', '永恆壁壘', '水晶反射', '石靈再生', '潮汐硬化', '晶化封印', '大地引力', '碎晶風暴', '不滅核心', '永恆崩解'], specialBossSelection, catalogs.region.specialBoss);
  addPoolMonster('不滅魔尊', 'special-immortal', ['不滅魔刃', '死滅連斬', '奪魂一擊', '魔魂吸噬', '不滅復生', '星界魔威', '致命魔眼', '鋼鐵魔軀', '靈魂封鎖', '時空追擊', '終焉魔域', '不滅終式'], specialBossSelection, catalogs.region.specialBoss);

  const dungeonSelection = { kind: 'dungeon', requireAttack: true, maxControl: 1, maxHealing: 1 };
  [
    ['靈魂殘影', ['靈體衝擊', '殘念干擾', '虛影閃避']], ['怨念殘影', ['怨氣侵蝕', '怨魂纏身', '怨念回流']], ['憤怒殘影', ['怒魂重擊', '怒意累積', '暴怒衝擊']], ['恐懼殘影', ['恐懼凝視', '驚魂尖嘯', '噩夢侵襲']], ['絕望殘影', ['絕望降臨', '靈魂崩解', '無盡哀嚎']],
    ['貪婪的寶箱怪', ['金幣噴射', '吞金護體', '貪婪撕咬']], ['黃金寶箱怪王', ['黃金重壓', '金甲護身', '財寶誘惑']], ['白金寶箱巨獸', ['白金衝撞', '貴金反射', '巨箱吞噬']], ['鑽石寶箱主宰', ['鑽晶風暴', '鑽石壁壘', '折射光束']], ['神話寶箱神', ['神藏鎮壓', '萬寶神光', '神箱再生']],
    ['遠古魔像', ['石拳', '古甲', '震地']], ['符文魔像', ['火符爆破', '護體符文', '衰弱符文']], ['泰坦魔像', ['泰坦重拳', '巨神踐踏', '泰坦壁壘']], ['聖殿守護神', ['聖殿裁決', '神聖屏障', '守護反擊']], ['創世泰坦', ['創世之拳', '大地重構', '滅世震波']],
    ['烈焰精靈', ['火花飛射', '灼熱附體', '火焰躍動']], ['洪流精靈', ['水流衝擊', '潮濕侵蝕', '水幕']], ['颶風精靈', ['風刃連射', '疾風加速', '旋風牽引']], ['大地精靈王', ['地脈重擊', '岩層護甲', '地脈回春']], ['乙太元素神', ['元素輪轉', '乙太爆裂', '元素歸一']],
    ['暗影魔尊', ['暗影斬', '影遁', '暗蝕']], ['死亡魔尊', ['死亡鐮斬', '死氣侵蝕', '亡魂索命']], ['墮天魔尊', ['墮天之翼', '黑羽護體', '墮落聖光']], ['毀滅魔尊', ['毀滅重擊', '破滅波動', '末日蓄能']], ['終焉魔尊', ['終焉斬', '虛無領域', '末世降臨']]
  ].forEach(function (entry, index) {
    addPoolMonster(entry[0], 'dungeon-' + String(index + 1).padStart(2, '0'), entry[1], dungeonSelection, catalogs.dungeon);
  });

  const fiveElementSelection = { kind: 'five-element', requireAttack: true, maxControl: 1, maxHealing: 1 };
  [
    ['金', [['妖獸', ['金刃爪', '銳金穿刺', '金光蓄勢']], ['妖王', ['萬刃斬', '破甲金印', '金甲反光']], ['魔尊', ['天金裁決', '金煞入體', '金行領域']], ['守護者', ['萬劍歸宗', '不破金身', '庚金神罰']]]],
    ['木', [['妖獸', ['藤蔓抽擊', '毒刺', '吸生藤']], ['妖王', ['荊棘纏繞', '生機回流', '毒花綻放']], ['魔尊', ['萬木噬心', '古木護體', '生命汲取']], ['守護者', ['世界樹根', '青木重生', '萬葉風暴']]]],
    ['水', [['妖獸', ['水箭', '寒流', '水膜']], ['妖王', ['巨浪衝擊', '潮汐護體', '水靈回復']], ['魔尊', ['深海重壓', '怒濤連擊', '海潮吞噬']], ['守護者', ['滄海領域', '玄水天幕', '海嘯天災']]]],
    ['火', [['妖獸', ['火爪', '火星附著', '燃血']], ['妖王', ['烈焰連爪', '爆炎', '火焰護身']], ['魔尊', ['煉獄魔火', '焚天斬', '浴火狂暴']], ['守護者', ['火神降臨', '天火流星', '焚世炎爆']]]],
    ['土', [['妖獸', ['岩爪', '厚土皮甲', '碎石衝撞']], ['妖王', ['地裂擊', '岩甲反震', '山嶽鎮壓']], ['魔尊', ['大地崩裂', '玄岩壁壘', '地脈吸收']], ['守護者', ['五嶽鎮魂', '不動神山', '天崩地裂']]]]
  ].forEach(function (elementEntry, elementIndex) {
    elementEntry[1].forEach(function (rankEntry, rankIndex) {
      const rank = rankEntry[0];
      addPoolMonster(elementEntry[0] + '行' + rank, 'element-' + String(elementIndex + 1) + '-' + String(rankIndex + 1), rankEntry[1], fiveElementSelection, catalogs.fiveElement);
    });
  });

  const FIRST_TWO_REGION_SKILLS = Object.freeze({
    azure_foothills: Object.freeze({
      'azure-herb-hare': [['azure-herb-kick', '靈草蹬擊', 'damage', 85]],
      'azure-moss-ape': [['azure-mossstone-smash', '苔岩重砸', 'damage', 110]],
      'azure-treasure-rat': [['azure-shadow-pounce', '迅影撲咬', 'damage', 90]],
      'azure-vine-sprite': [['azure-vine-snare', '青藤纏足', 'playerDebuff', 12]],
      'azure-bandit-scout': [['azure-ambush-cleave', '伏徑斬', 'damage', 110]],
      'azure-bandit-archer': [['azure-cloudpiercer-arrow', '穿雲箭', 'damage', 105]],
      'azure-iron-wolf': [['azure-ironmane-rend', '鐵鬃撕裂', 'dotPlayer', 7]],
      'azure-spirit-borer': [['azure-vein-spit', '靈脈蝕液', 'playerDebuff', 8]],
      'azure-cliff-guard': [['azure-clifffall-crush', '斷崖墜擊', 'damage', 135], ['azure-cliff-bulwark', '崖壁護陣', 'enemyShield', 16]],
      'azure-blackwind-swordsman': [['azure-blackwind-flash', '黑風瞬斬', 'damage', 140], ['azure-gale-cleave', '罡風橫斬', 'damage', 130]],
      'azure-ancient-pine-spirit': [['azure-pineroot-prison', '古根盤鎖', 'playerDebuff', 16], ['azure-ancient-sap-renewal', '松髓回生', 'healEnemy', 10]],
      'azure-blackwind-chief': [['azure-chief-blade-raid', '寨主奔襲', 'damage', 145], ['azure-bandit-volley', '黑風箭雨', 'damage', 125], ['azure-blackwind-rally', '聚眾戰吼', 'enemyBuff', 20]],
      'azure-greenhorn-king': [['azure-mountain-roar', '山君震嘯', 'playerDebuff', 16], ['azure-greenhorn-charge', '青角崩山', 'damage', 165], ['azure-ridge-barrier', '山脊靈障', 'enemyShield', 22], ['azure-rockfall-barrage', '亂岩傾落', 'damage', 150], ['azure-earthpulse-renewal', '地脈復甦', 'healEnemy', 10]]
    }),
    blackstone_cavern: Object.freeze({
      'blackstone-iron-beetle': [['blackstone-iron-counter', '玄鐵反震', 'counterStance', 55]],
      'blackstone-crystal-spider': [['blackstone-crystal-thread', '晶絲縛足', 'playerDebuff', 15]],
      'blackstone-shell-scorpion': [['blackstone-earthfire-sting', '地火尾針', 'dotPlayer', 8]],
      'blackstone-stone-wolf': [['blackstone-stonefang-rush', '玄牙奔襲', 'damage', 110]],
      'blackstone-ore-golem': [['blackstone-oreplate-fortification', '礦甲固化', 'enemyBuff', 20]],
      'blackstone-echo-bat': [['blackstone-resonance-shock', '岩窟震音', 'playerDebuff', 10]],
      'blackstone-obsidian-slime': [['blackstone-obsidian-splash', '黑曜濺射', 'damage', 100]],
      'blackstone-rune-construct': [['blackstone-rune-bolt', '符紋岩矢', 'damage', 115]],
      'blackstone-fault-lizard': [['blackstone-fault-tail', '斷層尾擊', 'damage', 145], ['blackstone-rift-armor', '裂隙岩甲', 'enemyShield', 18]],
      'blackstone-magnet-golem': [['blackstone-magnetic-crush', '磁岩壓碎', 'damage', 140], ['blackstone-weapon-pull', '磁極牽引', 'gaugeModifier', 18]],
      'blackstone-cavern-warden': [['blackstone-rune-thunder', '洞府符雷', 'damage', 150], ['blackstone-seal-prison', '禁制石牢', 'playerDebuff', 1]],
      'blackstone-shell-king': [['blackstone-shell-ram', '玄甲衝城', 'damage', 155], ['blackstone-obsidian-rebound', '黑曜反擊', 'counterStance', 70], ['blackstone-strata-ward', '地層護壁', 'enemyShield', 20]],
      'blackstone-vein-dragon': [['blackstone-vein-roar', '地脈龍嘯', 'damage', 165], ['blackstone-crystal-dragon-charge', '晶龍蓄崩', 'charge', 190], ['blackstone-deepvein-armor', '深脈晶甲', 'enemyShield', 24], ['blackstone-geomagnetic-prison', '地磁禁域', 'playerDebuff', 20], ['blackstone-core-regeneration', '龍核再生', 'healEnemy', 12]]
    })
  });

  const FIRST_TWO_REGION_OVERRIDES = Object.freeze({
    'azure-vine-snare': { debuffStat: 'speed', cooldown: 4 },
    'azure-ironmane-rend': { dotType: '撕裂', cooldown: 4 },
    'azure-vein-spit': { debuffStat: 'def', cooldown: 4 },
    'azure-cliff-bulwark': { cooldown: 5 },
    'azure-pineroot-prison': { debuffStat: 'speed', cooldown: 5 },
    'azure-ancient-sap-renewal': { maxUsesPerBattle: 1, cooldown: 5 },
    'azure-blackwind-rally': { cooldown: 5 },
    'azure-mountain-roar': { debuffStat: 'atk', cooldown: 4 },
    'azure-ridge-barrier': { cooldown: 5 },
    'azure-earthpulse-renewal': { maxUsesPerBattle: 1, cooldown: 6 },
    'blackstone-crystal-thread': { debuffStat: 'speed', cooldown: 4 },
    'blackstone-earthfire-sting': { dotType: '地火', cooldown: 4 },
    'blackstone-resonance-shock': { debuffStat: 'atk', cooldown: 4 },
    'blackstone-weapon-pull': { gaugeAmount: -18, cooldown: 4 },
    'blackstone-seal-prison': { hardControl: true, cooldown: 5 },
    'blackstone-crystal-dragon-charge': { interruptible: true, cooldown: 6 },
    'blackstone-geomagnetic-prison': { debuffStat: 'speed', cooldown: 5 },
    'blackstone-core-regeneration': { maxUsesPerBattle: 1, cooldown: 6 }
  });

  const SCARLET_NETHER_REGION_SKILLS = Object.freeze({
    scarlet_forest: Object.freeze({
      'scarlet-flame-fox': [['scarlet-flame-fox-pounce', '赤焰撲殺', 'damage', 95]],
      'scarlet-vine-serpent': [['scarlet-vine-serpent-coil', '毒藤絞纏', 'damage', 95]],
      'scarlet-forest-fire-spirit': [['scarlet-forest-fire-spirit-bolt', '霞火飛矢', 'damage', 95]],
      'scarlet-striped-spider': [['scarlet-striped-spider-venom', '赤紋毒絲', 'damage', 95]],
      'scarlet-ember-bird': [['scarlet-ember-bird-dive', '燼羽俯衝', 'damage', 95]],
      'scarlet-tree-parasite': [['scarlet-tree-parasite-sap', '寄生蝕液', 'damage', 95]],
      'scarlet-fireleaf-sprite': [['scarlet-fireleaf-sprite-pollen', '火葉花粉', 'damage', 95]],
      'scarlet-lava-lizard': [['scarlet-lava-lizard-breath', '炎甲吐息', 'damage', 95]],
      'scarlet-burning-python': [['scarlet-burning-python-strike', '焚林噬咬', 'damage', 135], ['scarlet-burning-python-coil', '焦木盤鎖', 'damage', 135]],
      'scarlet-redmist-treant': [['scarlet-redmist-treant-smash', '赤霞重枝', 'damage', 135], ['scarlet-redmist-treant-bark', '焦木護皮', 'damage', 135]],
      'scarlet-venomfire-priest': [['scarlet-venomfire-priest-bolt', '毒焰咒矢', 'damage', 135], ['scarlet-venomfire-priest-hex', '毒火咒印', 'damage', 135]],
      'scarlet-crimson-feather-marquis': [['scarlet-crimson-feather-marquis-lance', '赤羽穿雲', 'damage', 135], ['scarlet-crimson-feather-marquis-storm', '焰翎風暴', 'damage', 125], ['scarlet-crimson-feather-marquis-rally', '羽族戰吼', 'enemyShield', 20]],
      'scarlet-burning-sky-vermilion': [['scarlet-burning-sky-vermilion-plunge', '朱雀焚空', 'damage', 135], ['scarlet-burning-sky-vermilion-charge', '焚天蓄墜', 'damage', 125], ['scarlet-burning-sky-vermilion-shield', '不滅翎盾', 'enemyShield', 20], ['scarlet-burning-sky-vermilion-prison', '天火禁域', 'playerDebuff', 16], ['scarlet-burning-sky-vermilion-renewal', '浴火回生', 'healEnemy', 8]]
    }),
    nether_abyss: Object.freeze({
      'nether-ghostflame-wisp': [['nether-ghostflame-wisp-bolt', '幽火飛襲', 'damage', 95]],
      'nether-rotted-skeleton': [['nether-rotted-skeleton-slash', '腐骨斬', 'damage', 105]],
      'nether-river-crow': [['nether-river-crow-peck', '冥河啄擊', 'damage', 95]],
      'nether-soul-eater-flame': [['nether-soul-eater-flame-burn', '噬魂冥焰', 'damage', 95]],
      'nether-chain-bone-hound': [['nether-chain-bone-hound-rend', '鎖魂撕咬', 'damage', 95]],
      'nether-yinsha-yaksha': [['nether-yinsha-yaksha-strike', '陰煞夜叉戟', 'damage', 95]],
      'nether-tomb-beetle': [['nether-tomb-beetle-bite', '墓穴噬咬', 'damage', 95]],
      'nether-earth-corpse-general': [['nether-earth-corpse-general-cleave', '冥土斷斬', 'damage', 95]],
      'nether-soul-reaper': [['nether-soul-reaper-scythe', '斷魂鐮斬', 'damage', 135], ['nether-soul-reaper-seal', '無常封魂', 'damage', 135]],
      'nether-bone-mage': [['nether-bone-mage-bolt', '骨粉冥矢', 'damage', 135], ['nether-bone-mage-ward', '亡骨護壁', 'damage', 135]],
      'nether-underworld-judge': [['nether-underworld-judge-gavel', '幽冥判槌', 'damage', 135], ['nether-underworld-judge-sentence', '冥律判決', 'damage', 135]],
      'nether-soul-stealing-general': [['nether-soul-stealing-general-lance', '奪魂鬼槍', 'damage', 135], ['nether-soul-stealing-general-chain', '鎖魂連擊', 'damage', 125], ['nether-soul-stealing-general-command', '鬼將軍令', 'enemyShield', 20]],
      'nether-emperor-wraith': [['nether-emperor-wraith-edict', '帝魄冥詔', 'damage', 135], ['nether-emperor-wraith-charge', '幽冥帝臨', 'damage', 125], ['nether-emperor-wraith-barrier', '帝意冥障', 'enemyShield', 20], ['nether-emperor-wraith-judgment', '冥皇裁決', 'playerDebuff', 16], ['nether-emperor-wraith-revive', '帝魄復生', 'revive', 30]]
    })
  });

  const SCARLET_NETHER_REGION_OVERRIDES = Object.freeze({
    'scarlet-crimson-feather-marquis-lance': { gaugeAmount: -20 },
    'scarlet-burning-sky-vermilion-plunge': { gaugeAmount: -20 },
    'scarlet-burning-sky-vermilion-prison': { debuffStat: 'atk' },
    'scarlet-burning-sky-vermilion-renewal': { maxUsesPerBattle: 1 },
    'nether-soul-stealing-general-lance': { gaugeAmount: -20 },
    'nether-emperor-wraith-edict': { gaugeAmount: -20 },
    'nether-emperor-wraith-judgment': { debuffStat: 'atk' },
    'nether-emperor-wraith-revive': { maxUsesPerBattle: 1, cooldown: 6 }
  });

  const SCARLET_NETHER_REGION_SELECTIONS = Object.freeze({
    'scarlet-burning-python': { min: 1, max: 1, requireAttack: true },
    'scarlet-redmist-treant': { min: 1, max: 1, requireAttack: true },
    'scarlet-venomfire-priest': { min: 1, max: 1, requireAttack: true },
    'nether-soul-reaper': { min: 1, max: 1, requireAttack: true },
    'nether-bone-mage': { min: 1, max: 1, requireAttack: true },
    'nether-underworld-judge': { min: 1, max: 1, requireAttack: true },
    'scarlet-crimson-feather-marquis': { min: 2, max: 3, requireAttack: true, maxControl: 1 },
    'scarlet-burning-sky-vermilion': { min: 2, max: 3, requireAttack: true, maxControl: 1 },
    'nether-soul-stealing-general': { min: 2, max: 3, requireAttack: true, maxControl: 1 },
    'nether-emperor-wraith': { min: 2, max: 3, requireAttack: true, maxControl: 1 }
  });

  function tagsForTemplate(template) {
    if (template === 'healEnemy' || template === 'revive') return ['healing'];
    if (template === 'enemyShield' || template === 'enemyBuff' || template === 'counterStance') return ['defense'];
    if (template === 'playerDebuff' || template === 'gaugeModifier') return ['control'];
    return ['attack'];
  }

  function fallbackKindForTemplate(template) {
    if (template === 'healEnemy' || template === 'revive') return 'heal';
    if (template === 'enemyShield' || template === 'enemyBuff' || template === 'counterStance') return 'guard';
    return 'hit';
  }

  function registerRegionSkills(skillTable, overrides, regionCatalog, selectionByMonsterId) {
    if (!regionCatalog || typeof regionCatalog.getByRegion !== 'function') return;
    Object.keys(skillTable).forEach(function (regionId) {
      const monstersById = Object.create(null);
      regionCatalog.getByRegion(regionId).forEach(function (monster) { monstersById[monster.id] = monster; });
      Object.keys(skillTable[regionId]).forEach(function (monsterId) {
        const monster = monstersById[monsterId];
        if (!monster) {
          registrationErrors.push('missing region monster: ' + monsterId);
          return;
        }
        const entries = skillTable[regionId][monsterId];
        entries.forEach(function (entry) {
          const skillId = entry[0];
          const template = entry[2];
          const tags = tagsForTemplate(template);
          addSkill(Object.assign({
            id: skillId,
            name: entry[1],
            description: entry[1] + '：' + monster.name + '的區域專屬技能。',
            icon: iconForTemplate(template),
            template: template,
            power: entry[3],
            cooldown: 3,
            weight: 1,
            tags: tags,
            conditions: [],
            vfx: {
              regionId: regionId,
              monsterId: monsterId,
              fallbackKind: fallbackKindForTemplate(template),
              lifecycle: ['scarlet_forest', 'nether_abyss'].includes(regionId)
                ? ({ enemyShield: 'shield', enemyBuff: 'buff', counterStance: 'counter', playerDebuff: 'debuff', dotPlayer: 'dot', revive: 'revive', charge: 'telegraph' }[template] || false)
                : template === 'charge' ? 'telegraph' : ['enemyShield', 'enemyBuff', 'counterStance'].includes(template)
            }
          }, overrides[skillId] || {}));
        });
        addMonster({
          name: monster.name,
          monsterId: monsterId,
          regionId: regionId,
          allowLegacyNameCollision: true,
          fixedSkillId: entries.length === 1 ? entries[0][0] : null,
          skillPool: entries.map(function (entry) { return entry[0]; }),
          selection: entries.length === 1 ? {} : Object.assign({}, selectionByMonsterId && selectionByMonsterId[monsterId] || {
            min: entries.length,
            max: entries.length,
            requireAttack: entries.some(function (entry) { return entry[2] === 'damage'; })
          })
        });
      });
    });
  }

  registerRegionSkills(FIRST_TWO_REGION_SKILLS, FIRST_TWO_REGION_OVERRIDES, window.RegionMonsterCatalog);
  registerRegionSkills(SCARLET_NETHER_REGION_SKILLS, SCARLET_NETHER_REGION_OVERRIDES, window.RegionMonsterCatalog, SCARLET_NETHER_REGION_SELECTIONS);

  function randomIndex(items, rng) {
    const roll = Number(rng());
    const bounded = Number.isFinite(roll) ? Math.max(0, Math.min(0.999999999, roll)) : 0;
    return Math.floor(bounded * items.length);
  }

  function selectCount(selection, context, rng) {
    let min = selection.min;
    let max = selection.max;
    const value = selection.kind === 'five-element'
      ? context && (context.rank || context.tier)
      : context && (context.difficulty || context.rank || context.tier);
    if (selection.kind === 'dungeon') {
      if (value === '普通' || value === 'normal') { min = 1; max = 2; }
      else if (value === '困難' || value === 'hard') { min = max = 2; }
      else if (value === '地獄' || value === 'hell') { min = 2; max = 3; }
      else if (value === '深淵' || value === 'abyss') { min = max = 3; }
      else { min = max = 1; }
    } else if (selection.kind === 'five-element') {
      if (value === '妖王' || value === 'king') { min = 1; max = 2; }
      else if (value === '魔尊' || value === 'demon') { min = max = 2; }
      else if (value === '守護者' || value === 'guardian') { min = 2; max = 3; }
      else { min = max = 1; }
    }
    return min + Math.floor(Math.max(0, Math.min(0.999999999, Number(rng()) || 0)) * (max - min + 1));
  }

  function hasTag(id, tag) {
    return getSkill(id).tags.includes(tag);
  }

  function selectConstrainedSkills(pool, count, selection, rng) {
    const selected = [];
    let remaining = pool.slice();

    function pick(candidates) {
      const id = candidates[randomIndex(candidates, rng)];
      selected.push(id);
      remaining = remaining.filter(function (candidate) { return candidate !== id; });
    }

    if (selection.requireAttack) {
      const attacks = remaining.filter(function (id) { return hasTag(id, 'attack'); });
      if (attacks.length) pick(attacks);
    }
    while (selected.length < count && remaining.length) {
      const candidates = remaining.filter(function (id) {
        const controlCount = selected.filter(function (selectedId) { return hasTag(selectedId, 'control'); }).length;
        const healingCount = selected.filter(function (selectedId) { return hasTag(selectedId, 'healing'); }).length;
        return (!hasTag(id, 'control') || selection.maxControl === undefined || controlCount < selection.maxControl)
          && (!hasTag(id, 'healing') || selection.maxHealing === undefined || healingCount < selection.maxHealing);
      });
      if (!candidates.length) break;
      pick(candidates);
    }
    return selected;
  }

  function getSkill(id) {
    return skills[id] || finishers[id] || null;
  }

  function getMonsterDefinition(value) {
    return definitionsById[value] || definitions[value] || null;
  }

  function getByMonsterId(monsterId) {
    const definition = definitionsById[monsterId] || null;
    return definition && definition.regionId ? definition : null;
  }

  const fiveElementPrefixes = Object.freeze({ fire: '火行', earth: '土行', metal: '金行', water: '水行', wood: '木行' });
  const endlessCatalogAliases = Object.freeze({
    '劍士': '影殺刺客',
    '騎士': '重甲妖兵',
    '刺客': '暗影殺手',
    '法師': '暗黑法師',
    '狂戰士': '熔岩巨魔'
  });

  function normalizeMonsterName(name) {
    return String(name || '')
      .replace(/[\uFE0F\u200D]/g, '')
      .replace(/^[\s\p{Extended_Pictographic}]+/u, '')
      .trim();
  }

  function resolveCatalogContext(enemy, context) {
    const resolved = Object.assign({}, context || {});
    if (resolved.source !== 'fiveElement') return resolved;
    const name = normalizeMonsterName((enemy || {}).baseName || (enemy || {}).name);
    if (/守護者$/.test(name)) resolved.rank = 'guardian';
    else if (/魔尊$/.test(name)) resolved.rank = 'demon';
    else if (/妖王$/.test(name)) resolved.rank = 'king';
    else resolved.rank = 'beast';
    return resolved;
  }

  function resolveCatalogMonsterName(enemy, context) {
    const source = enemy || {};
    const state = context || {};
    const candidates = [source.catalogId, source.catalogMonsterName, source.baseName, source.name].filter(Boolean);
    for (const candidate of candidates) {
      if (getMonsterDefinition(candidate)) return candidate;
    }

    const normalizedNames = candidates.map(normalizeMonsterName).filter(Boolean);
    for (const name of normalizedNames) {
      const matchingDefinition = Object.keys(definitions).find(function (definitionName) {
        return normalizeMonsterName(definitionName) === name;
      });
      if (matchingDefinition) return matchingDefinition;
    }

    if (state.source === 'fiveElement') {
      const prefix = fiveElementPrefixes[state.fiveElement];
      const name = normalizedNames[0] || '';
      const suffix = /守護者$/.test(name) ? '守護者'
        : /魔尊$/.test(name) ? '魔尊'
          : /妖王$/.test(name) ? '妖王'
            : /妖獸$/.test(name) ? '妖獸'
              : '';
      const catalogName = prefix && suffix ? prefix + suffix : '';
      if (getMonsterDefinition(catalogName)) return catalogName;
    }

    if (state.source === 'endless') {
      if (state.isBoss || source.isBoss) return '秘境之主';
      const baseName = (normalizedNames[0] || '').replace(/^妖王[\s\p{Extended_Pictographic}]*/u, '');
      return endlessCatalogAliases[baseName] || '';
    }

    return '';
  }

  function createLoadout(enemy, context, rng) {
    const source = enemy || {};
    const selectionContext = resolveCatalogContext(source, context);
    const catalogMonsterName = resolveCatalogMonsterName(source, selectionContext);
    const definition = getMonsterDefinition(catalogMonsterName);
    const random = rng || Math.random;
    if (!definition) return { monsterName: source.name, skillIds: [], revealedSkillIds: [], selectedAt: Date.now() };
    if (definition.fixedSkillId) return { monsterName: definition.name, skillIds: [definition.fixedSkillId], revealedSkillIds: [], selectedAt: Date.now() };
    const count = selectCount(definition.selection, selectionContext, random);
    return {
      monsterName: definition.name,
      skillIds: selectConstrainedSkills(definition.skillPool, count, definition.selection, random),
      revealedSkillIds: [],
      selectedAt: Date.now()
    };
  }

  function createRuntime(loadout) {
    const source = loadout || {};
    const skillIds = Array.isArray(source.skillIds) ? source.skillIds.slice() : [];
    return {
      monsterName: source.monsterName || '',
      skillIds: skillIds,
      revealedSkillIds: Array.isArray(source.revealedSkillIds) ? source.revealedSkillIds.slice() : [],
      cooldowns: Object.fromEntries(skillIds.map(function (id) { return [id, 0]; })),
      uses: Object.create(null),
      lastSkillId: null,
      controlResistance: 0,
      charging: null,
      passives: Object.create(null),
      dotStacks: Object.create(null)
    };
  }

  function boundedRandom(rng) {
    const value = Number(rng());
    return Number.isFinite(value) ? Math.max(0, Math.min(0.999999999, value)) : 0;
  }

  function matchesConditions(skill, context) {
    return skill.conditions.every(function (condition) {
      if (condition === 'enemyHpBelow50') return context.enemyHp < context.enemyMaxHp * 0.5;
      if (condition === 'playerHasBuff') return Array.isArray(context.playerBuffs) && context.playerBuffs.length > 0;
      return true;
    });
  }

  function runtimeEffectFor(skill) {
    return skill;
  }

  function maxUses(skill) {
    const effect = runtimeEffectFor(skill);
    return effect.maxUsesPerBattle === null && effect.template === 'revive'
      ? 1
      : effect.maxUsesPerBattle;
  }

  function hasUsesRemaining(skill, runtime) {
    const limit = maxUses(skill);
    return limit === null || (runtime.uses[skill.id] || 0) < limit;
  }

  function isHardControl(skill) {
    return skill.hardControl || (skill.template === 'control' && skill.tags.includes('control'));
  }

  function resolveDebuffStat(skill) {
    if (skill && ['atk', 'def', 'speed'].includes(skill.debuffStat)) return skill.debuffStat;
    const name = String(skill && skill.name || '');
    if (/甲|防|破綻|脆弱/.test(name)) return 'def';
    if (/時序|遲|緩|牽引|鎖鏈|禁錮|封鎖/.test(name)) return 'speed';
    return 'atk';
  }

  function isSkillAvailable(skill, runtime, context) {
    if (skill.template === 'dispelPlayer' && (!Array.isArray(context.playerBuffs) || !context.playerBuffs.length)) return false;
    return runtime.cooldowns[skill.id] <= 0
      && hasUsesRemaining(skill, runtime)
      && matchesConditions(skill, context)
      && (!isHardControl(skill) || runtime.controlResistance === 0);
  }

  function effectiveWeight(skill, context) {
    const effect = runtimeEffectFor(skill);
    let weight = effect.weight;
    const missingHealth = context.enemyMaxHp > 0 && context.enemyHp < context.enemyMaxHp;
    if (missingHealth && (effect.template === 'healing' || effect.template === 'healEnemy' || effect.template === 'defense' || effect.template === 'enemyShield')) {
      weight *= context.enemyHp <= context.enemyMaxHp * 0.5 ? 5 : 2;
    }
    if (effect.template === 'dispelPlayer' && Array.isArray(context.playerBuffs) && context.playerBuffs.length) weight *= 4;
    return weight;
  }

  function weightedPick(items, getWeight, rng) {
    const total = items.reduce(function (sum, item) { return sum + Math.max(0, getWeight(item)); }, 0);
    if (total <= 0) return items[0];
    let cursor = boundedRandom(rng) * total;
    for (let index = 0; index < items.length; index += 1) {
      cursor -= Math.max(0, getWeight(items[index]));
      if (cursor < 0) return items[index];
    }
    return items[items.length - 1];
  }

  // Phase skills are appended to a live ATB opponent only. The saved skill list
  // also records that the boss has transformed, even after healing above half.
  const phaseSkills = new Map();
  const phaseEffects = new Map();
  [
    ['azure-greenhorn-king', '裂峰三爪', 165, '破甲 12%', { type: 'playerDebuff', stat: 'def', amount: 12 }],
    ['blackstone-vein-dragon', '龍脈晶獄', 170, '獲得 8% 氣血護盾', { type: 'enemyShield', amount: 8 }],
    ['scarlet-burning-sky-vermilion', '焚天浴火', 160, '回復 6% 氣血', { type: 'healEnemy', amount: 6 }],
    ['nether-emperor-wraith', '冥鎖封魂', 165, '降低速度 15%', { type: 'playerDebuff', stat: 'speed', amount: 15 }],
    ['celestial-sky-kunpeng', '鯤鵬裂空', 170, '自身行動條增加 25%', { type: 'gaugeModifier', target: 'enemy', amount: 25 }],
    ['tribulation-ancient-venerable', '三劫天雷', 215, '高威力雷擊'],
    ['stellar-star-devourer', '星淵吞噬', 175, '削減行動條 25%', { type: 'gaugeModifier', target: 'player', amount: -25 }],
    ['void-court-relic-emperor', '帝印鎮天', 175, '降低攻擊 12%', { type: 'playerDebuff', stat: 'atk', amount: 12 }],
    ['nine-heavens-responsive-dragon', '應龍雷返', 165, '下一次受擊反擊', { type: 'counterStance', amount: 45, amountMode: 'attackPercent' }],
    ['chaos-progenitor-dragon', '界海歸墟', 195, '額外削減行動條 15%', { type: 'gaugeModifier', target: 'player', amount: -15 }]
  ].forEach(function ([monsterId, name, power, detail, effect]) {
    const id = monsterId + '-awakened';
    addSkill({
      id, name, power, template: 'charge', icon: '✦', interruptible: true,
      description: '蓄力後造成 ' + power + '% 攻擊傷害，' + detail + '。命中並造成傷害可打斷。',
      cooldown: 3, weight: 1, tags: ['attack'], conditions: [],
      vfx: { monsterId, lifecycle: 'telegraph', fallbackKind: 'charge' }
    }, finishers);
    phaseSkills.set(monsterId, getSkill(id));
    if (effect) phaseEffects.set(id, effect);
  });

  function awakenBoss(enemy) {
    const skill = phaseSkills.get(enemy.catalogId);
    const runtime = enemy.skillRuntime;
    if (!skill || !enemy.isBoss || enemy.isSpecialBoss || !runtime || !(enemy.hp > 0)) return null;
    if (!runtime.skillIds.includes(skill.id)) {
      if (!(enemy.hp <= enemy.maxHp * 0.5)) return null;
      runtime.skillIds.push(skill.id);
      runtime.cooldowns[skill.id] = 0;
    }
    return skill;
  }

  function chooseAction(runtime, context, rng) {
    const state = context || {};
    const random = rng || Math.random;
    const candidates = runtime.skillIds
      .map(getSkill)
      .filter(Boolean)
      .filter(function (skill) { return isSkillAvailable(skill, runtime, state); });
    const finisher = candidates.find(skill => finishers[skill.id]);
    if (finisher) return { type: 'skill', skillId: finisher.id };
    const withoutRepeat = candidates.filter(function (skill) { return skill.id !== runtime.lastSkillId; });
    const pool = withoutRepeat.length ? withoutRepeat : candidates;
    if (!pool.length) return { type: 'normalAttack', skillId: null };
    return { type: 'skill', skillId: weightedPick(pool, function (skill) { return effectiveWeight(skill, state); }, random).id };
  }

  function resolveSkill(runtime, skillId, context) {
    const skill = getSkill(skillId);
    const state = context || {};
    const result = { skillId: skillId, skillName: skill ? skill.name : '', logParts: [], commands: [] };
    if (!skill || !hasUsesRemaining(skill, runtime) || (isHardControl(skill) && runtime.controlResistance > 0)) return result;
    const effect = runtimeEffectFor(skill);

    const amount = effect.percentageHealth
      ? Math.min((state.playerMaxHp || 0) * effect.power / 100, (state.playerMaxHp || 0) * 0.22, (state.enemyAtk || 0) * 6)
      : effect.power;
    const template = effect.template === 'attack' ? 'damage'
      : effect.template === 'healing' ? 'healEnemy'
        : effect.template === 'defense' ? 'enemyShield'
          : effect.template === 'control' ? 'playerDebuff'
            : effect.template;

    function addCommand(type, values) {
      result.commands.push(Object.assign({ type: type }, values || {}));
    }

    const damageMode = effect.percentageHealth ? 'flatCapped' : 'attackPercent';
    if (template === 'damage') {
      addCommand('damage', { amount: amount, amountMode: damageMode });
      if (effect.gaugeAmount) addCommand('gaugeModifier', { target: 'player', amount: effect.gaugeAmount });
    } else if (template === 'healEnemy') addCommand('healEnemy', { amount: amount });
    else if (template === 'enemyShield') addCommand('enemyShield', { amount: amount });
    else if (template === 'playerDebuff') addCommand('playerDebuff', { amount: amount, stat: resolveDebuffStat(skill), hardControl: isHardControl(skill) });
    else if (template === 'enemyBuff') addCommand('enemyBuff', { amount: amount });
    else if (template === 'gaugeModifier') addCommand('gaugeModifier', { target: 'player', amount: effect.gaugeAmount || amount });
    else if (template === 'dispelPlayer') addCommand('dispelPlayer');
    else if (template === 'cleanseEnemy') addCommand('cleanseEnemy');
    else if (template === 'dotPlayer') {
      const dotType = skill.dotType || skill.id;
      const stacks = runtime.dotStacks[dotType] || 0;
      if (stacks >= 2) return result;
      runtime.dotStacks[dotType] = stacks + 1;
      addCommand('dotPlayer', { dotType: dotType, amount: amount, amountMode: damageMode, stacks: stacks + 1 });
    } else if (template === 'counterStance') addCommand('counterStance', { amount: amount, amountMode: damageMode });
    else if (template === 'revive') addCommand('revive', { amount: amount });
    else if (template === 'charge') {
      if (state.chargeComplete) {
        const chargedDamage = effect.percentageHealth
          ? amount
          : Math.min((state.enemyAtk || 0) * effect.power / 100, (state.enemyAtk || 0) * 6);
        addCommand('damage', { amount: Math.max(0, Math.floor(chargedDamage)), amountMode: 'flatCapped', charged: true });
        const bonus = phaseEffects.get(skill.id);
        if (bonus) result.commands.push({ ...bonus });
      } else {
        runtime.charging = skill.id;
        addCommand('charge', { skillId: skill.id, interruptible: effect.interruptible });
      }
    } else if (template === 'summonDecoy') addCommand('summonDecoy', { amount: amount });
    else if (template === 'copyPreviousSkill') addCommand('copyPreviousSkill', { skillId: runtime.lastSkillId });
    else return result;

    if (!runtime.revealedSkillIds.includes(skill.id)) runtime.revealedSkillIds.push(skill.id);
    result.logParts.push(skill.name);
    return result;
  }

  function finishEnemyAction(runtime, skillId) {
    Object.keys(runtime.cooldowns).forEach(function (id) {
      runtime.cooldowns[id] = Math.max(0, runtime.cooldowns[id] - 1);
    });
    const skill = getSkill(skillId);
    if (!skill) {
      runtime.lastSkillId = null;
      runtime.controlResistance = 0;
      return runtime;
    }
    runtime.cooldowns[skill.id] = skill.cooldown;
    runtime.uses[skill.id] = (runtime.uses[skill.id] || 0) + 1;
    runtime.lastSkillId = skill.id;
    runtime.controlResistance = isHardControl(skill) ? 1 : 0;
    return runtime;
  }

  function jsonSafeObject(value) {
    try {
      const cloned = JSON.parse(JSON.stringify(value || {}));
      return cloned && typeof cloned === 'object' && !Array.isArray(cloned) ? cloned : {};
    } catch (error) {
      return {};
    }
  }

  function serializeRuntime(runtime) {
    const source = runtime && typeof runtime === 'object' ? runtime : {};
    const skillIds = Array.from(new Set(Array.isArray(source.skillIds) ? source.skillIds.filter(function (id) {
      return typeof id === 'string' && Boolean(getSkill(id));
    }) : []));
    const allowed = new Set(skillIds);
    const cooldowns = {};
    const uses = {};
    skillIds.forEach(function (id) {
      cooldowns[id] = Math.max(0, Math.floor(Number(source.cooldowns && source.cooldowns[id]) || 0));
      const used = Math.max(0, Math.floor(Number(source.uses && source.uses[id]) || 0));
      if (used > 0) uses[id] = used;
    });
    const charge = jsonSafeObject(source.charging);
    const charging = typeof source.charging === 'string'
      ? (allowed.has(source.charging) ? source.charging : null)
      : (allowed.has(charge.skillId) ? charge : null);
    const dotStacks = jsonSafeObject(source.dotStacks);
    Object.keys(dotStacks).forEach(function (key) {
      dotStacks[key] = Math.max(0, Math.floor(Number(dotStacks[key]) || 0));
    });
    return {
      monsterName: String(source.monsterName || ''),
      skillIds: skillIds,
      revealedSkillIds: Array.from(new Set(Array.isArray(source.revealedSkillIds) ? source.revealedSkillIds.filter(function (id) {
        return allowed.has(id);
      }) : [])),
      cooldowns: cooldowns,
      uses: uses,
      lastSkillId: allowed.has(source.lastSkillId) ? source.lastSkillId : null,
      controlResistance: Math.max(0, Math.floor(Number(source.controlResistance) || 0)),
      charging: charging,
      passives: jsonSafeObject(source.passives),
      dotStacks: dotStacks
    };
  }

  function restoreRuntime(savedRuntime) {
    const serialized = serializeRuntime(savedRuntime);
    const runtime = createRuntime(serialized);
    runtime.revealedSkillIds = Array.from(new Set(serialized.revealedSkillIds.concat(serialized.skillIds.filter(function (id) {
      return serialized.cooldowns[id] > 0 || serialized.uses[id] > 0 || serialized.lastSkillId === id || serialized.charging?.skillId === id || serialized.charging === id;
    }))));
    runtime.cooldowns = serialized.cooldowns;
    runtime.uses = serialized.uses;
    runtime.lastSkillId = serialized.lastSkillId;
    runtime.controlResistance = serialized.controlResistance;
    runtime.charging = serialized.charging;
    runtime.passives = serialized.passives;
    runtime.dotStacks = serialized.dotStacks;
    return runtime;
  }

  function clearRuntime(enemy) {
    if (enemy && typeof enemy === 'object') delete enemy.skillRuntime;
    return null;
  }

  function validateCatalogs() {
    const errors = registrationErrors.slice();
    const expected = [
      { label: 'region.normal', definitions: catalogs.region.normal, count: 32, fixedSkill: true, poolSize: 1 },
      { label: 'region.elite', definitions: catalogs.region.elite, count: 16, fixedSkill: true, poolSize: 1 },
      {
        label: 'region.boss', definitions: catalogs.region.boss, count: 4, poolSize: 8,
        selection: { min: 2, max: 3, requireAttack: true, maxControl: 1 },
        ranges: [[{}, 2, 3]]
      },
      {
        label: 'region.specialBoss', definitions: catalogs.region.specialBoss, count: 4, poolSize: 12,
        selection: { min: 3, max: 5, requireAttack: true, maxControl: 2, maxHealing: 1 },
        ranges: [[{}, 3, 5]]
      },
      {
        label: 'dungeon', definitions: catalogs.dungeon, count: 25, poolSize: 3,
        selection: { kind: 'dungeon', requireAttack: true, maxControl: 1, maxHealing: 1 },
        ranges: [[{}, 1, 1], [{ difficulty: 'normal' }, 1, 2], [{ difficulty: 'hard' }, 2, 2], [{ difficulty: 'hell' }, 2, 3], [{ difficulty: 'abyss' }, 3, 3]]
      },
      {
        label: 'fiveElement', definitions: catalogs.fiveElement, count: 20, poolSize: 3,
        selection: { kind: 'five-element', requireAttack: true, maxControl: 1, maxHealing: 1 },
        ranges: [[{}, 1, 1], [{ rank: 'king' }, 1, 2], [{ rank: 'demon' }, 2, 2], [{ difficulty: 'normal', rank: 'guardian' }, 2, 3]]
      }
    ];

    expected.forEach(function (entry) {
      if (entry.definitions.length !== entry.count) errors.push(entry.label + ' must contain ' + entry.count + ' monsters');
      entry.definitions.forEach(function (definition) {
        if (definitions[definition.name] !== definition) errors.push('duplicate monster: ' + definition.name);
        if (Boolean(definition.fixedSkillId) !== Boolean(entry.fixedSkill)) errors.push('invalid fixed skill: ' + definition.name);
        if (definition.skillPool.length !== entry.poolSize) errors.push('invalid skill pool size: ' + definition.name);
        if (entry.fixedSkill && definition.skillPool[0] !== definition.fixedSkillId) errors.push('fixed skill mismatch: ' + definition.name);
        if (entry.selection) {
          Object.keys(entry.selection).forEach(function (key) {
            if (definition.selection[key] !== entry.selection[key]) errors.push('invalid selection range: ' + definition.name);
          });
          entry.ranges.forEach(function (range) {
            const minimum = selectCount(definition.selection, range[0], function () { return 0; });
            const maximum = selectCount(definition.selection, range[0], function () { return 0.999; });
            if (minimum !== range[1] || maximum !== range[2]) errors.push('invalid selection range: ' + definition.name);
          });
        }
        const ids = definition.skillPool;
        ids.forEach(function (id) { if (!getSkill(id)) errors.push('unknown skill: ' + id); });
        if (new Set(ids).size !== ids.length) errors.push('duplicate skill in pool: ' + definition.name);
        if (definition.selection.requireAttack && !ids.some(function (id) {
          const skill = getSkill(id);
          return skill && skill.tags.includes('attack');
        })) errors.push('skill pool missing attack: ' + definition.name);
      });
    });
    Object.keys(skills).forEach(function (id) {
      const skill = skills[id];
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.id)) errors.push('invalid skill id: ' + skill.id);
      if (!skill.name || !skill.description || !skill.icon || !skill.template) errors.push('incomplete skill: ' + skill.id);
      if (!(Number.isInteger(skill.cooldown) && skill.cooldown > 0)) errors.push('invalid cooldown: ' + skill.id);
      if (!(skill.weight > 0) || !Array.isArray(skill.tags) || !Array.isArray(skill.conditions)) errors.push('invalid skill data: ' + skill.id);
    });
    return { valid: errors.length === 0, errors: errors };
  }

  Object.freeze(catalogs.region.normal);
  Object.freeze(catalogs.region.elite);
  Object.freeze(catalogs.region.boss);
  Object.freeze(catalogs.region.specialBoss);
  Object.freeze(catalogs.region);
  Object.freeze(catalogs.dungeon);
  Object.freeze(catalogs.fiveElement);
  Object.freeze(catalogs);

  window.MonsterSkillSystem = Object.freeze({
    catalogs: catalogs,
    getSkill: getSkill,
    getMonsterDefinition: getMonsterDefinition,
    getByMonsterId: getByMonsterId,
    resolveCatalogContext: resolveCatalogContext,
    resolveCatalogMonsterName: resolveCatalogMonsterName,
    createLoadout: createLoadout,
    createRuntime: createRuntime,
    awakenBoss: awakenBoss,
    chooseAction: chooseAction,
    resolveSkill: resolveSkill,
    finishEnemyAction: finishEnemyAction,
    serializeRuntime: serializeRuntime,
    restoreRuntime: restoreRuntime,
    clearRuntime: clearRuntime,
    validateCatalogs: validateCatalogs
  });
})();
