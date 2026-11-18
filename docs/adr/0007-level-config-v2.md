# 7. Level Configuration Schema v2 and Cross-Cutting Validation

Date: 2026-11-18

## Context

FourAndSquare is expanding from Release 1 (22 adventure levels across 3 chapters) to Release 2 (72 adventure levels across 9 chapters).
New gameplay archetypes are introduced in Release 2:

- Board modifiers: dynamic tide extinction, ice/frozen dots, gold capture dots, neutral blocker dots.
- New objective types: point capture, specific geometric shapes (tilted squares, size-3 squares), double squares in a single turn, survival for N turns.
- Bonus policy: restrictions per level (e.g. pure/no bonuses allowed, gifted bonuses, stars requiring no bonus).
- Expanded pacing and level metadata.

To ensure stability, the schema must be 100% backward-compatible: all 22 existing levels in chapters 1-3 must remain valid without touching their JSON files.

## Decision

1. **Extensible Schema via Discriminated Unions**:
   - Board modifiers (`modifiers`) use a discriminated union on `type` (`'gold' | 'ice' | 'tide' | 'neutral'`).
   - Objectives (`objective`) use a discriminated union on `type` (`'capture' | 'shape' | 'doubleSquare' | 'survive'`).
   - Bonus policies (`bonusPolicy`) define allowed bonuses (`BonusId[] | 'none'`), gifted bonuses, and pure restrictions.
   - Legacy fields (`pointToHit`, `inactiveDots`, `preList`, `stars`, etc.) remain fully supported.

2. **Cross-Cutting Validation Rules**:
   - `pointsInGrid`: All dot coordinates (inactive, pre-placed, point to hit, modifiers) must be within $[0, \text{nbRow}-1] \times [0, \text{nbCol}-1]$.
   - `dotsOverlap`: Dots cannot overlap between inactive, pre-placed, or modifiers.
   - `pureForbidsGifted`: Levels marked `pure: true` in `bonusPolicy` cannot have `gifted` bonuses.
   - `tideReachability`: Tide expansion must not extinguish target points before they are reachable.
   - `puzzleGreedy`: All puzzle levels must satisfy `optimum < greedyMoves`.

3. **Pure Logic in `game-core`**:
   - All validation and schema definition remain strictly within `@fourandsquare/game-core` with zero UI/network dependencies.

## Consequences

- All 22 existing levels pass validation without modification.
- Design errors in new levels (levels 23 to 72) are caught at build and validation time.
- UI layer consumes rich typed objectives with localized strings and fallback keys.
