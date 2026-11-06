# 3 / 6 / 9 Set Threshold and Weapon Path Design

## Goal

Unify all player equipment sets around `3 / 6 / 9` activation thresholds and make the 9-piece tier respond to the equipped main-weapon style.

## Scope

The change applies to:

- regional equipment sets;
- reincarnation equipment;
- all five elemental sets.

Equipment catalogs remain ten pieces. Only activation thresholds, completion checks, help text, progress display, and the 9-piece weapon-path bonus change.

## Threshold Migration

- Existing 3-piece effects remain at 3 pieces.
- Existing 7-piece effects move to 6 pieces without changing their values or special-effect identifiers.
- Existing 10-piece effects move to 9 pieces without changing their values or special-effect identifiers.
- No 7- or 10-piece activation remains.
- A complete equipment set is counted at 9 contributed slots.

Two-handed weapons continue contributing two set slots. Projected offhand state must not be counted twice.

## 9-Piece Weapon Path

At 9 or more contributed slots, apply the set's existing capstone and exactly one additional path:

- **One-hand guard path:** when the main weapon is not two-handed, add `blockChance +10` and `blockReduction +15`.
- **Two-hand assault path:** when the main weapon is two-handed, add `atkPercent +15` and `critDmg +25`.

The path is derived during set-effect recalculation from the equipped main weapon. It is not persisted separately, so changing weapons immediately replaces the active path without save migration or stale bonuses.

The one-hand path remains selected even if the shield slot is empty; the block stats become practically useful when a shield is equipped.

## Display

- Game help describes `3 / 6 / 9`.
- Active-set progress caps at `9 / 9` even when ten pieces are equipped.
- The active set panel states either `單手守勢` or `雙手攻勢` and lists its additional stats.
- Five-element merchant bonus descriptions use 3-, 6-, and 9-piece labels.

## Equipment Detail Set Checklist

Opening the existing detail view for any player set item adds a compact `套裝收集` section. Non-set items do not display this section.

The section:

- displays the set name and current equipped contribution, capped as `x / 9`;
- counts only equipment currently worn by the player;
- does not count matching items that remain in the inventory;
- renders equipped requirements as green `✓ 裝備名稱`;
- renders missing requirements as muted red-gray `○ 裝備名稱`;
- uses one compact column on mobile without horizontal scrolling.

The fixed checklist contains helmet, chest, gloves, legs, boots, ring, necklace, and earring. Its weapon requirements follow the current route:

- **One-hand route:** list the set's one-handed weapon and shield separately.
- **Two-hand route:** list the set's two-handed weapon once, labelled `主手＋副手`; do not list the shield as missing.

When no set weapon is equipped, use the one-hand route so the player can see both the one-handed weapon and shield requirements. Exact catalog names must be shown rather than generic slot labels whenever the set definition is available.

## Compatibility

- Existing equipment and saves remain valid.
- No equipment is granted, removed, or migrated.
- Existing capstone effects remain unchanged apart from their new 9-piece trigger.
- Companion three-piece equipment bonuses are outside this player-equipment threshold system and remain unchanged.

## Verification

Automated and browser checks must prove:

- global thresholds are exactly `3 / 6 / 9`;
- every set-effect definition exposes only 3-, 6-, and 9-piece tiers;
- five-element sets expose only 3-, 6-, and 9-piece tiers;
- one-handed and two-handed 9-piece loadouts receive only their respective path;
- changing weapon type replaces the path;
- help and active-set UI show the new thresholds and path;
- a set-item detail view shows the correct one-hand or two-hand equipped checklist;
- inventory-only pieces remain marked missing;
- the checklist remains readable without horizontal overflow on mobile;
- the full regression suite remains green.
