(function (window) {
  'use strict';

  var routes = Object.freeze({
    'monsters/azure_foothills/azure-ancient-pine-spirit/azure-ancient-sap-renewal/main': 'heal',
    'monsters/azure_foothills/azure-ancient-pine-spirit/azure-pineroot-prison/main': 'hit',
    'monsters/azure_foothills/azure-ancient-pine-spirit/normal/main': 'hit',
    'monsters/azure_foothills/azure-bandit-archer/azure-cloudpiercer-arrow/main': 'hit',
    'monsters/azure_foothills/azure-bandit-archer/normal/main': 'hit',
    'monsters/azure_foothills/azure-bandit-scout/azure-ambush-cleave/main': 'hit',
    'monsters/azure_foothills/azure-bandit-scout/normal/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-chief/azure-bandit-volley/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-chief/azure-blackwind-rally/enter': 'guard',
    'monsters/azure_foothills/azure-blackwind-chief/azure-blackwind-rally/exit': 'guard',
    'monsters/azure_foothills/azure-blackwind-chief/azure-blackwind-rally/loop': 'guard',
    'monsters/azure_foothills/azure-blackwind-chief/azure-chief-blade-raid/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-chief/normal/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-swordsman/azure-blackwind-flash/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-swordsman/azure-gale-cleave/main': 'hit',
    'monsters/azure_foothills/azure-blackwind-swordsman/normal/main': 'hit',
    'monsters/azure_foothills/azure-cliff-guard/azure-cliff-bulwark/enter': 'guard',
    'monsters/azure_foothills/azure-cliff-guard/azure-cliff-bulwark/exit': 'guard',
    'monsters/azure_foothills/azure-cliff-guard/azure-cliff-bulwark/loop': 'guard',
    'monsters/azure_foothills/azure-cliff-guard/azure-clifffall-crush/main': 'hit',
    'monsters/azure_foothills/azure-cliff-guard/normal/main': 'hit',
    'monsters/azure_foothills/azure-greenhorn-king/azure-earthpulse-renewal/main': 'heal',
    'monsters/azure_foothills/azure-greenhorn-king/azure-greenhorn-charge/main': 'hit',
    'monsters/azure_foothills/azure-greenhorn-king/azure-mountain-roar/main': 'hit',
    'monsters/azure_foothills/azure-greenhorn-king/azure-ridge-barrier/enter': 'guard',
    'monsters/azure_foothills/azure-greenhorn-king/azure-ridge-barrier/exit': 'guard',
    'monsters/azure_foothills/azure-greenhorn-king/azure-ridge-barrier/loop': 'guard',
    'monsters/azure_foothills/azure-greenhorn-king/azure-rockfall-barrage/main': 'hit',
    'monsters/azure_foothills/azure-greenhorn-king/normal/main': 'hit',
    'monsters/azure_foothills/azure-herb-hare/azure-herb-kick/main': 'hit',
    'monsters/azure_foothills/azure-herb-hare/normal/main': 'hit',
    'monsters/azure_foothills/azure-iron-wolf/azure-ironmane-rend/main': 'hit',
    'monsters/azure_foothills/azure-iron-wolf/normal/main': 'hit',
    'monsters/azure_foothills/azure-moss-ape/azure-mossstone-smash/main': 'hit',
    'monsters/azure_foothills/azure-moss-ape/normal/main': 'hit',
    'monsters/azure_foothills/azure-spirit-borer/azure-vein-spit/main': 'hit',
    'monsters/azure_foothills/azure-spirit-borer/normal/main': 'hit',
    'monsters/azure_foothills/azure-treasure-rat/azure-shadow-pounce/main': 'hit',
    'monsters/azure_foothills/azure-treasure-rat/normal/main': 'hit',
    'monsters/azure_foothills/azure-vine-sprite/azure-vine-snare/main': 'hit',
    'monsters/azure_foothills/azure-vine-sprite/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-cavern-warden/blackstone-rune-thunder/main': 'hit',
    'monsters/blackstone_cavern/blackstone-cavern-warden/blackstone-seal-prison/main': 'hit',
    'monsters/blackstone_cavern/blackstone-cavern-warden/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-crystal-spider/blackstone-crystal-thread/main': 'hit',
    'monsters/blackstone_cavern/blackstone-crystal-spider/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-echo-bat/blackstone-resonance-shock/main': 'hit',
    'monsters/blackstone_cavern/blackstone-echo-bat/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-fault-lizard/blackstone-fault-tail/main': 'hit',
    'monsters/blackstone_cavern/blackstone-fault-lizard/blackstone-rift-armor/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-fault-lizard/blackstone-rift-armor/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-fault-lizard/blackstone-rift-armor/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-fault-lizard/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-iron-beetle/blackstone-iron-counter/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-iron-beetle/blackstone-iron-counter/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-iron-beetle/blackstone-iron-counter/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-iron-beetle/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-magnet-golem/blackstone-magnetic-crush/main': 'hit',
    'monsters/blackstone_cavern/blackstone-magnet-golem/blackstone-weapon-pull/main': 'hit',
    'monsters/blackstone_cavern/blackstone-magnet-golem/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-obsidian-slime/blackstone-obsidian-splash/main': 'hit',
    'monsters/blackstone_cavern/blackstone-obsidian-slime/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-ore-golem/blackstone-oreplate-fortification/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-ore-golem/blackstone-oreplate-fortification/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-ore-golem/blackstone-oreplate-fortification/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-ore-golem/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-rune-construct/blackstone-rune-bolt/main': 'hit',
    'monsters/blackstone_cavern/blackstone-rune-construct/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-obsidian-rebound/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-obsidian-rebound/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-obsidian-rebound/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-shell-ram/main': 'hit',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-strata-ward/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-strata-ward/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/blackstone-strata-ward/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-shell-king/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-shell-scorpion/blackstone-earthfire-sting/main': 'hit',
    'monsters/blackstone_cavern/blackstone-shell-scorpion/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-stone-wolf/blackstone-stonefang-rush/main': 'hit',
    'monsters/blackstone_cavern/blackstone-stone-wolf/normal/main': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-core-regeneration/main': 'heal',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-crystal-dragon-charge/enter': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-crystal-dragon-charge/exit': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-crystal-dragon-charge/loop': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-crystal-dragon-charge/main': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-deepvein-armor/enter': 'guard',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-deepvein-armor/exit': 'guard',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-deepvein-armor/loop': 'guard',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-geomagnetic-prison/main': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/blackstone-vein-roar/main': 'hit',
    'monsters/blackstone_cavern/blackstone-vein-dragon/normal/main': 'hit'
  });
  var commonFallbackKinds = Object.freeze({ crit: true, dodge: true, guard: true, heal: true, hit: true, lifesteal: true, shield: true });

  function safeFallback(kind) {
    return Object.prototype.hasOwnProperty.call(commonFallbackKinds, kind) ? kind : 'hit';
  }

  function stableKey(input) {
    input = input || {};
    return ['monster', input.monsterId || 'unknown', input.skillId || 'normal'].join(':');
  }

  function resolve(input) {
    input = input || {};
    var phase = input.phase === 'refresh' ? 'loop' : (input.phase || 'main');
    var effectId = input.skillId || 'normal';
    var manifestKey = ['monsters', input.regionId, input.monsterId, effectId, phase].join('/');
    if (!Object.prototype.hasOwnProperty.call(routes, manifestKey)) {
      return { kind: 'fallback', manifestKey: null, persistent: false, fallbackKind: safeFallback(input.kind) };
    }
    return {
      kind: 'monsterSkill',
      manifestKey: manifestKey,
      persistent: phase === 'loop',
      fallbackKind: routes[manifestKey]
    };
  }

  window.MonsterCombatVfxRouter = Object.freeze({ resolve: resolve, stableKey: stableKey });
}(window));
