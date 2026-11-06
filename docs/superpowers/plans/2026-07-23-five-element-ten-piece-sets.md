# Five-Element Ten-Piece Sets Implementation Plan

> Execute inline in small, test-backed steps.

**Goal:** Expand the five zodiac equipment sets to ten pieces and move their bonuses to 3 / 7 / 10.

**Architecture:** Keep the existing `ZODIAC_SETS` catalog and merchant flow. Add a small normalization step beside the catalog so existing eight-piece definitions remain readable, then verify the resulting runtime catalog and UI contract.

**Tech Stack:** Static HTML, JavaScript, Node assertion tests.

## Task 1: Lock the catalog contract with a test

- Add `tmp/test-five-element-ten-piece-sets.js`.
- Extract `ZODIAC_SETS` from `js/game.js`.
- Assert five sets, ten unique required slots, and only 3 / 7 / 10 thresholds.
- Assert the 7-piece tier preserves both former effect identifiers.
- Run the test and confirm it fails before implementation.

## Task 2: Expand and normalize the sets

- Add shield and earring definitions for every zodiac set.
- Convert 2 / 4 / 6 / 8 into 3 / 7 / 10 without changing existing effects.
- Keep the merchant and exchange paths data-driven.
- Bump the `game.js` cache token and its test expectation.
- Run the focused tests, full suite, and a desktop/mobile UI smoke check.
