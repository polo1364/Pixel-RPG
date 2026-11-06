# Five-Element Ten-Piece Sets Design

## Goal

Expand all five `ZODIAC_SETS` equipment sets from eight pieces to ten pieces while aligning their set-bonus thresholds with the game's current `3 / 7 / 10` standard.

## Scope

Affected sets:

- 烈焰套裝
- 大地套裝
- 銳金套裝
- 水晶套裝
- 青木套裝

Each set keeps its existing eight pieces and gains:

- one shield using slot `shield`;
- one earring using slot `earring`.

Each set therefore contains exactly ten unique slots:

`weapon, shield, helmet, chest, gloves, legs, boots, ring, necklace, earring`

## New Piece Direction

The two new pieces preserve each set's existing identity:

| Set | Shield direction | Earring direction |
|---|---|---|
| 烈焰 | attack, defense, HP | attack, critical damage, critical chance |
| 大地 | high defense, HP, block | defense, HP, regeneration |
| 銳金 | attack, defense, armor penetration | attack, armor penetration, critical chance |
| 水晶 | defense, HP, regeneration | HP, lifesteal, regeneration |
| 青木 | defense, high HP, regeneration | high HP, regeneration, lifesteal |

Values must remain between comparable existing pieces in the same set. Shield data may include `blockChance` and `blockReduction`; earrings may include existing supported stats such as `speed`, `accuracy`, and `luck` only when consistent with the set identity.

## Set Thresholds

Replace the current `2 / 4 / 6 / 8` bonus keys with:

- 3 pieces: existing 2-piece effect;
- 7 pieces: combine the existing 4-piece and 6-piece effects without changing their effect identifiers;
- 10 pieces: existing 8-piece capstone effect.

Runtime set-effect evaluation and merchant display must read the new keys directly. No hidden 2-, 4-, 6-, or 8-piece activation remains.

## Acquisition and Compatibility

- The zodiac merchant displays and exchanges the two new pieces like existing pieces.
- Existing obtained-set keys remain valid.
- Existing eight pieces, shard types, prices, names, and stats remain unchanged.
- Existing saves gain no free equipment and require no destructive migration.
- Equipment slot labels use the existing shared `shield` and `earring` UI.

## Verification

Automated checks must prove:

- exactly five five-element sets exist;
- every set has exactly ten unique pieces including `shield` and `earring`;
- every set uses only `3 / 7 / 10` bonus thresholds;
- merchant rendering and exchange support both new slots;
- set-effect activation occurs at 3, 7, and 10 pieces;
- existing equipment, inventory, and full-suite regressions remain green.

