(function (global) {
  'use strict';

  const catalog = global.BuildArchetypeCatalog;

  function isActive(runtime, id, threshold) {
    return runtime.snapshot?.active?.[id]?.[threshold] === true;
  }

  function finiteNonNegative(value) {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }

  function isFiniteNonNegative(value) {
    return Number.isFinite(value) && value >= 0;
  }

  function isFinitePositive(value) {
    return Number.isFinite(value) && value > 0;
  }

  function damage(source, amount, extra = {}) {
    return {
      type: 'damage',
      source,
      amount: Math.floor(finiteNonNegative(amount)),
      derived: true,
      ...extra
    };
  }

  function log(source, text) {
    return { type: 'log', source, text };
  }

  function cooldown(source, skillIndex, amount) {
    return {
      type: 'cooldown',
      source,
      skillIndex,
      amount: Math.max(0, Math.floor(finiteNonNegative(amount)))
    };
  }

  function shield(source, amount) {
    return {
      type: 'shield',
      source,
      amount: Math.max(0, Math.floor(finiteNonNegative(amount)))
    };
  }

  function createRuntime(snapshot) {
    return {
      snapshot,
      sword: { intent: 0, consumeThisAction: false },
      elements: { current: snapshot.fiveElementStart, completed: 0, buffUses: 0 },
      beast: { nextAttack: false, linkPairs: 0 },
      body: { qi: 0, counterArmed: false, enemyActionIds: new Set() },
      finished: false
    };
  }

  function beginPlayerAction(runtime) {
    if (!runtime || runtime.finished) {
      return {
        beastMultiplier: 1,
        bodyDamageMultiplier: 1,
        swordFollowUpArmed: false,
        skillDamageMultiplier: 1,
        swordCritDamageBonusPercent: 0
      };
    }
    runtime.sword.consumeThisAction = runtime.sword.intent >= 5;
    const beast = catalog.get('beast_link').balance;
    const elements = catalog.get('five_elements').balance;
    const sword = catalog.get('sword_crit').balance;
    const intent = Math.min(sword.intentMax, Math.floor(finiteNonNegative(runtime.sword.intent)));
    return {
      beastMultiplier: runtime.beast.nextAttack
        ? 1 + beast.nextAttackPercent / 100
        : 1,
      bodyDamageMultiplier: isActive(runtime, 'body_counter', 3)
        ? 1 + catalog.get('body_counter').balance.guardedDamagePercent / 100
        : 1,
      swordFollowUpArmed: runtime.sword.consumeThisAction,
      skillDamageMultiplier: runtime.elements.buffUses > 0
        ? 1 + elements.skillBuffPercent / 100
        : 1,
      swordCritDamageBonusPercent: isActive(runtime, 'sword_crit', 6)
        ? intent * sword.critDamagePerStackPercent
        : 0
    };
  }

  function getIncomingModifiers(runtime) {
    if (!runtime || runtime.finished || !isActive(runtime, 'body_counter', 6)) {
      return { damageReductionPercent: 0 };
    }
    const body = catalog.get('body_counter').balance;
    const qi = Math.min(body.qiMax, Math.floor(finiteNonNegative(runtime.body.qi)));
    return {
      damageReductionPercent: Math.min(
        body.reductionCapPercent,
        qi * body.reductionPerStackPercent
      )
    };
  }

  function resolvePlayerHit(runtime, input, rng) {
    if (!runtime || runtime.finished || !input || input.derived === true) return [];
    if (input.hit !== true || finiteNonNegative(input.finalDirectDamage) < 1) return [];

    const commands = [];
    const logs = [];
    const sword = catalog.get('sword_crit').balance;
    const elements = catalog.get('five_elements').balance;
    const beast = catalog.get('beast_link').balance;
    const followUpArmed = runtime.sword.consumeThisAction && isActive(runtime, 'sword_crit', 6);
    const consumesElementBuff = input.isSkill === true && runtime.elements.buffUses > 0;
    const consumesBeastAttack = runtime.beast.nextAttack && isActive(runtime, 'beast_link', 6);
    const combinationWillResolve = consumesBeastAttack
      && isActive(runtime, 'beast_link', 9)
      && runtime.beast.linkPairs >= beast.linkPairs - 1;
    const beastCombinationIsValid = !combinationWillResolve
      || (isFiniteNonNegative(input.playerAtk) && isFiniteNonNegative(input.petAtk));

    if (followUpArmed && !isFiniteNonNegative(input.preCritDirectDamage)) return [];
    if (followUpArmed
      && isActive(runtime, 'sword_crit', 9)
      && !isFinitePositive(input.critMultiplier)) return [];

    if (followUpArmed) {
      runtime.sword.intent = 0;
      runtime.sword.consumeThisAction = false;
      const critMultiplier = isActive(runtime, 'sword_crit', 9)
        ? input.critMultiplier
        : 1;
      commands.push(damage(
        'sword_follow_up',
        finiteNonNegative(input.preCritDirectDamage) * sword.followUpPercent / 100 * critMultiplier
      ));
      logs.push(log('sword_follow_up', isActive(runtime, 'sword_crit', 9) ? '劍意追擊（必定暴擊）' : '劍意追擊'));
    }

    if (input.isCrit === true && isActive(runtime, 'sword_crit', 3)) {
      runtime.sword.intent = Math.min(sword.intentMax, runtime.sword.intent + 1);
      logs.push(log('sword_crit_intent', `劍意 ${runtime.sword.intent}/${sword.intentMax}`));
    }

    if (isActive(runtime, 'five_elements', 3)) {
      const element = runtime.elements.current;
      commands.push(damage(
        'five_elements_bonus',
        finiteNonNegative(input.finalDirectDamage) * elements.bonusDamagePercent / 100,
        { element }
      ));
      logs.push(log('five_elements_bonus', `${element}行附加傷害`));

      const elementIndex = catalog.elements.indexOf(element);
      runtime.elements.current = catalog.elements[(elementIndex + 1) % catalog.elements.length];
      if (isActive(runtime, 'five_elements', 6)) {
        runtime.elements.completed = Math.min(catalog.elements.length, runtime.elements.completed + 1);
        logs.push(log('five_elements_cycle', `五行流轉 ${runtime.elements.completed}/${catalog.elements.length}`));
      }
    }

    if (consumesElementBuff) {
      runtime.elements.buffUses = Math.max(0, runtime.elements.buffUses - 1);
    }

    if (runtime.elements.completed >= catalog.elements.length) {
      if (isActive(runtime, 'five_elements', 9)) {
        if (isFiniteNonNegative(input.playerAtk)) {
          runtime.elements.completed = 0;
          commands.push(damage(
            'five_elements_unity',
            input.playerAtk * elements.unityAtkPercent / 100,
            { element: 'unity' }
          ));
          runtime.elements.buffUses = elements.skillBuffUses;
          logs.push(log('five_elements_unity', `五行歸一，接下來 ${elements.skillBuffUses} 次技能傷害提高`));
        }
      } else {
        runtime.elements.completed = 0;
      }
    }

    if (consumesBeastAttack && beastCombinationIsValid) {
      runtime.beast.nextAttack = false;
      logs.push(log('beast_link_enhanced', '靈獸聯動強化攻擊'));
      if (isActive(runtime, 'beast_link', 9)) {
        runtime.beast.linkPairs = Math.min(beast.linkPairs, runtime.beast.linkPairs + 1);
        if (runtime.beast.linkPairs >= beast.linkPairs) {
          commands.push(damage(
            'beast_link_combined',
            finiteNonNegative(input.playerAtk) * beast.playerAtkPercent / 100
              + finiteNonNegative(input.petAtk) * beast.petAtkPercent / 100
          ));
          runtime.beast.linkPairs = 0;
          logs.push(log('beast_link_combined', '人獸合擊'));
        }
      }
    }

    if (isActive(runtime, 'beast_link', 3) && Array.isArray(input.petSkillCooldowns)) {
      let skillIndex = -1;
      let highestCooldown = 0;
      input.petSkillCooldowns.forEach((value, index) => {
        const remaining = finiteNonNegative(value);
        if (remaining > highestCooldown) {
          highestCooldown = remaining;
          skillIndex = index;
        }
      });
      if (skillIndex >= 0 && typeof rng === 'function') {
        const roll = rng();
        const chance = Math.min(100, Math.max(0, beast.cooldownChancePercent)) / 100;
        if (Number.isFinite(roll) && roll >= 0 && roll < chance) {
          commands.push(cooldown('beast_link_cooldown', skillIndex, beast.cooldownReduction));
          logs.push(log('beast_link_cooldown', `靈獸技能 ${skillIndex + 1} 冷卻縮短`));
        }
      }
    }

    return commands.concat(logs);
  }

  function resolvePetSkill(runtime, input) {
    if (!runtime || runtime.finished || !input || input.derived === true) return [];
    if (!isActive(runtime, 'beast_link', 6)) return [];
    runtime.beast.nextAttack = true;
    return [log('beast_link_ready', '靈獸施技，下一次有效攻擊獲得強化')];
  }

  function resolveIncomingHit(runtime, input) {
    if (!runtime || runtime.finished || !input || input.derived === true) return [];
    if (input.enemyActionId == null || runtime.body.enemyActionIds.has(input.enemyActionId)) return [];

    const effectiveHit = input.hit === true && finiteNonNegative(input.preMitigationDamage) > 0;
    const successfulBlock = input.blocked === true;
    if (!effectiveHit && !successfulBlock) return [];
    if (!isActive(runtime, 'body_counter', 3)) return [];

    const counterWillResolve = runtime.body.counterArmed
      && effectiveHit
      && isActive(runtime, 'body_counter', 6);
    const counterInputsAreValid = isFiniteNonNegative(input.playerDef)
      && isFiniteNonNegative(input.playerMaxHp)
      && (!isActive(runtime, 'body_counter', 9) || isFiniteNonNegative(input.currentShield));
    if (counterWillResolve
      && !counterInputsAreValid) return [];

    runtime.body.enemyActionIds.add(input.enemyActionId);
    const body = catalog.get('body_counter').balance;
    const commands = [];
    const logs = [];

    if (counterWillResolve) {
      runtime.body.qi = 0;
      runtime.body.counterArmed = false;
      commands.push(damage(
        'body_counter_counter',
        finiteNonNegative(input.playerDef) * body.counterDefPercent / 100
      ));
      logs.push(log('body_counter_counter', '罡氣反擊'));

      if (isActive(runtime, 'body_counter', 9)) {
        const maxHp = finiteNonNegative(input.playerMaxHp);
        const requested = Math.floor(maxHp * body.shieldMaxHpPercent / 100);
        const cap = Math.floor(maxHp * body.totalShieldCapMaxHpPercent / 100);
        const available = Math.max(0, cap - Math.floor(finiteNonNegative(input.currentShield)));
        commands.push(shield('body_counter_shield', Math.min(requested, available)));
        logs.push(log('body_counter_shield', '反擊形成護盾'));
      }
      return commands.concat(logs);
    }

    runtime.body.qi = Math.min(body.qiMax, runtime.body.qi + 1);
    if (runtime.body.qi >= body.qiMax && isActive(runtime, 'body_counter', 6)) {
      runtime.body.counterArmed = true;
    }
    logs.push(log('body_counter_qi', `罡氣 ${runtime.body.qi}/${body.qiMax}`));
    return logs;
  }

  function resolveShieldBroken(runtime, input) {
    if (!runtime || runtime.finished || !input || input.derived === true) return [];
    if (!isActive(runtime, 'body_counter', 9)) return [];
    if (!Number.isFinite(input.playerDef) || !Number.isFinite(input.enemyMaxHp)) return [];
    const body = catalog.get('body_counter').balance;
    const defAmount = Math.floor(finiteNonNegative(input.playerDef) * body.breakDefPercent / 100);
    const hpCap = Math.floor(finiteNonNegative(input.enemyMaxHp) * body.breakEnemyMaxHpCapPercent / 100);
    return [
      damage('body_counter_break', Math.min(defAmount, hpCap)),
      log('body_counter_break', '護盾破裂震波')
    ];
  }

  function resolveKill(runtime, input) {
    if (!runtime || runtime.finished || !input) return [];
    if (!isActive(runtime, 'sword_crit', 9)) return [];
    if (input.source !== 'player_direct' && input.source !== 'sword_follow_up') return [];
    const sword = catalog.get('sword_crit').balance;
    runtime.sword.intent = sword.retainedIntent;
    return [log('sword_crit_retained', `擊殺保留 ${sword.retainedIntent} 層劍意`)];
  }

  function finishBattle(runtime) {
    if (!runtime) return;
    runtime.sword.intent = 0;
    runtime.sword.consumeThisAction = false;
    runtime.elements.current = runtime.snapshot.fiveElementStart;
    runtime.elements.completed = 0;
    runtime.elements.buffUses = 0;
    runtime.beast.nextAttack = false;
    runtime.beast.linkPairs = 0;
    runtime.body.qi = 0;
    runtime.body.counterArmed = false;
    runtime.body.enemyActionIds.clear();
    runtime.finished = true;
  }

  global.BuildRuntimeSystem = Object.freeze({
    createRuntime,
    beginPlayerAction,
    getIncomingModifiers,
    resolvePlayerHit,
    resolvePetSkill,
    resolveIncomingHit,
    resolveShieldBroken,
    resolveKill,
    finishBattle
  });
})(window);
