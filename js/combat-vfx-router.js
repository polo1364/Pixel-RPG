(function (window) {
  'use strict';

  var premiumEffects = Object.freeze({
    'sword_immortal/qingfeng_sweep/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'sword_immortal/nine_heavens_tribulation/main': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'sword_immortal/mystic_jade_guard/enter': Object.freeze({ persistent: false, fallbackKind: 'shield' }),
    'sword_immortal/mystic_jade_guard/loop': Object.freeze({ persistent: true, fallbackKind: 'shield' }),
    'sword_immortal/mystic_jade_guard/exit': Object.freeze({ persistent: false, fallbackKind: 'shield' }),
    'guardian_true_lord/black_tortoise_bash/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'guardian_true_lord/guardian_domain/main': Object.freeze({ persistent: false, fallbackKind: 'shield' }),
    'guardian_true_lord/guardian_aegis/enter': Object.freeze({ persistent: false, fallbackKind: 'shield' }),
    'guardian_true_lord/guardian_aegis/loop': Object.freeze({ persistent: true, fallbackKind: 'shield' }),
    'guardian_true_lord/guardian_aegis/exit': Object.freeze({ persistent: false, fallbackKind: 'shield' }),
    'berserker_true_lord/blood_cross_slash/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'berserker_true_lord/berserker_cleave/main': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'berserker_true_lord/berserker_blood_rage/enter': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'berserker_true_lord/berserker_blood_rage/loop': Object.freeze({ persistent: true, fallbackKind: 'crit' }),
    'berserker_true_lord/berserker_blood_rage/exit': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'assassin_true_lord/shadow_blade_dash/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'assassin_true_lord/assassin_execution/main': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'assassin_true_lord/assassin_step/enter': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'assassin_true_lord/assassin_step/loop': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'assassin_true_lord/assassin_step/exit': Object.freeze({ persistent: false, fallbackKind: 'crit' }),
    'tao_true_lord/tao_duality_seal/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'tao_true_lord/tao_unity/main': Object.freeze({ persistent: false, fallbackKind: 'heal' }),
    'tao_true_lord/tao_balance/enter': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'tao_true_lord/tao_balance/loop': Object.freeze({ persistent: true, fallbackKind: 'guard' }),
    'tao_true_lord/tao_balance/exit': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'bulwark_true_lord/iron_rampart_crush/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'bulwark_true_lord/bulwark_immortal/main': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'bulwark_true_lord/bulwark_stillness/enter': Object.freeze({ persistent: false, fallbackKind: 'heal' }),
    'bulwark_true_lord/bulwark_stillness/loop': Object.freeze({ persistent: true, fallbackKind: 'guard' }),
    'bulwark_true_lord/bulwark_stillness/exit': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'chain_true_lord/chain_hook_reversal/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'chain_true_lord/chain_array/main': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'chain_true_lord/chain_guard/enter': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'chain_true_lord/chain_guard/loop': Object.freeze({ persistent: true, fallbackKind: 'guard' }),
    'chain_true_lord/chain_guard/exit': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'sage_true_lord/sage_star_calculation/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'sage_true_lord/sage_revelation/main': Object.freeze({ persistent: false, fallbackKind: 'heal' }),
    'sage_true_lord/sage_deduction/enter': Object.freeze({ persistent: false, fallbackKind: 'heal' }),
    'sage_true_lord/sage_deduction/loop': Object.freeze({ persistent: true, fallbackKind: 'heal' }),
    'sage_true_lord/sage_deduction/exit': Object.freeze({ persistent: false, fallbackKind: 'heal' }),
    'cloud_true_lord/cloud_edge_descent/main': Object.freeze({ persistent: false, fallbackKind: 'hit' }),
    'cloud_true_lord/cloud_canopy/main': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'cloud_true_lord/cloud_aegis/enter': Object.freeze({ persistent: false, fallbackKind: 'guard' }),
    'cloud_true_lord/cloud_aegis/loop': Object.freeze({ persistent: true, fallbackKind: 'guard' }),
    'cloud_true_lord/cloud_aegis/exit': Object.freeze({ persistent: false, fallbackKind: 'guard' })
  });

  var characterDefaults = Object.freeze({
    bulwark_true_lord: Object.freeze({ normal: 'iron_rampart_crush', activeSkill: 'bulwark_immortal', passive: 'bulwark_stillness' }),
    chain_true_lord: Object.freeze({ normal: 'chain_hook_reversal', activeSkill: 'chain_array', passive: 'chain_guard' }),
    sage_true_lord: Object.freeze({ normal: 'sage_star_calculation', activeSkill: 'sage_revelation', passive: 'sage_deduction' }),
    cloud_true_lord: Object.freeze({ normal: 'cloud_edge_descent', activeSkill: 'cloud_canopy', passive: 'cloud_aegis' })
  });
  var commonFallbackKinds = Object.freeze({ crit: true, dodge: true, guard: true, heal: true, hit: true, lifesteal: true, shield: true });

  function resolve(input) {
    input = input || {};
    var effectId = input.effectId || input.skillId;
    if (!effectId && characterDefaults[input.characterId]) effectId = characterDefaults[input.characterId][input.kind];
    var manifestKey = [input.characterId, effectId, input.phase || 'main'].join('/');
    var effect = premiumEffects[manifestKey];
    if (!effect) return { kind: 'fallback', manifestKey: null, persistent: false, fallbackKind: Object.prototype.hasOwnProperty.call(commonFallbackKinds, input.kind) ? input.kind : 'hit' };
    var fallbackKind = manifestKey === 'sage_true_lord/sage_revelation/main' && input.kind === 'hit'
      ? 'hit'
      : effect.fallbackKind;
    return { kind: 'characterSkill', manifestKey: manifestKey, persistent: effect.persistent, fallbackKind: fallbackKind };
  }

  window.CombatVfxRouter = Object.freeze({ resolve: resolve });
}(window));
