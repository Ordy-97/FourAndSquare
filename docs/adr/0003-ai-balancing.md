# 3. AI Balancing and Frustration Prevention Specification

Date: 2026-10-16

## Context

FourAndSquare's offline-first AI module runs without neural networks, using a deterministic 6-priority heuristic engine across 8 tiers (`beginner` to `hard`).
Without specific balancing rules, probabilistic AI can produce jarring player experiences:

1. Low-level AI chaining multiple bonus turns and crushing a novice player.
2. AI missing small obvious squares right in front of the player while unnaturally defending huge, distant squares.
3. Players getting permanently stuck on difficult puzzle levels without dynamic assistance.

## Decision

We formalized the following balancing mechanics in `packages/game-core/src/ai/`:

### 1. Pity Timer (`defenseMalus: 0.15`) — _Superseded by [ADR 0006](0006-adaptive-difficulty.md)_

> [!NOTE]
> Replaced in October 2026 by the graduated adaptive difficulty regulation engine (`computeAdaptiveTuning` in ADR 0006).

- When a human player fails a level 3 consecutive times, the caller supplies `defenseMalus: 0.15` on the 4th attempt.
- The malus is an **absolute reduction of 15 percentage points** from the AI's base defense rate:
  `effectiveDefense = Math.max(0, profile.defenseRate - malus)`
  _(Not a 15% relative decrease)_.
- Example: for `easy` (`defenseRate = 0.60`), effective defense becomes `0.45` (45% instead of 60%), granting a noticeable window for the player to complete squares.

### 2. Anti-Frustration Rule (`isAntiFrustrationActive`)

- Active on tiers from `beginner` up to `easy`.
- During an extra turn (`isExtraTurn: true`), the attack rate is strictly halved:
  `effectiveAttack = profile.attackRate / 2`
- Prevents early-stage AI from stringing long, frustrating multi-square combos against novice players.

### 3. Perception Bias (`hasPerceptionBias`)

- Active on intermediate tiers (`easy`, `easy-moyen`, `moyen`).
- Candidate defensive counters are sorted in ascending order of square size (`size = 1, 2, ...`).
- When the AI fails its defense roll, it drops threats on large, distant squares first and defends compact, local squares. This mirrors human visual attention.

### 4. Attack over Defense Arbitrage

- When an AI has both an immediate square completion (Priority 2) and an opponent threat counter (Priority 3) available, it always closes its own square first.

### 5. Exclusion of Missed Targets from Fallback Pools

- When a probabilistic roll fails for an available attack or defense move, those specific coordinates are excluded from subsequent random or construction fallback pools for that turn. This guarantees empirical win rates strictly match configured probabilities.

## Consequences

- Smooth, human-like progression from novice to master levels.
- Pity timer provides dynamic level accessibility without changing core game rules.
- Fully deterministic and testable via injected `RandomPort`.
