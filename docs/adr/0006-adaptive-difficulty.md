# 6. Adaptive Difficulty Regulation andFrustration Management

Date: 2026-10-24
Status: Accepted (Supersedes Pity Timer section of [ADR 0003](0003-ai-balancing.md))

## Context

The legacy pity timer implemented in ADR 0003 triggered only at the 4th consecutive attempt after 3 failures, applying a sharp 15-point drop in AI defense rate (`defenseMalus: 0.15`).
Playtesting revealed two major limitations:

1. **Too late**: players hitting a wall had to endure 3 full defeats without any assistance, causing drop-offs.
2. **Too abrupt**: the sudden -15 drop caused an abrupt change in AI competence that felt artificial and unearned.

Furthermore, we needed an adaptive system that remains silent, strictly bounded so the AI never degenerates into senseless play, and integrated with tactical assistance (inactivity hints) rather than intrusive dialogs.

## Decision

We replaced the discrete pity timer with a gradual, bounded adaptive difficulty engine implemented as a pure function:
`computeAdaptiveTuning(profile: AiProfile, failStreak: number): AdaptiveTuning` in `packages/game-core/src/ai/adaptive.ts`.

### 1. Graduated Tuning Scale

Based on the player's consecutive failure count on a specific level (`failStreak`):

- **0–1 consecutive failures**: No change (`attackDelta: 0`, `defenseDelta: 0`, `hintAfterMs: null`).
- **2 consecutive failures**: `attackDelta: -0.03` (-3 pts), `defenseDelta: -0.05` (-5 pts), `hintAfterMs: null`.
- **3 consecutive failures**: `attackDelta: -0.05` (-5 pts), `defenseDelta: -0.10` (-10 pts), `hintAfterMs: null`.
- **4 consecutive failures**: `attackDelta: -0.08` (-8 pts), `defenseDelta: -0.15` (-15 pts), `hintAfterMs: 6000` (tactical hint after 6 seconds of player inactivity).
- **5+ consecutive failures**: `attackDelta: -0.10` (-10 pts), `defenseDelta: -0.20` (-20 pts), `hintAfterMs: 6000`.

### 2. Bounded Floor Invariant

The AI's effective attack and defense rates are strictly bounded:

- Effective rates cannot fall below the base rates of the immediate lower AI tier in `AI_PROFILE_KEYS`.
- At the lowest tier (`beginner`), effective rates never fall below 0.0.

This guarantees that an AI on tier $N$ can never become softer or more erratic than tier $N-1$, preserving the identity and pacing of the level.

### 3. Reset and Scope

- **Reset**: The failure streak resets to 0 immediately upon victory on that level.
- **Scope**: Applied to all AI encounter levels (including boss levels).
- **Exclusions**: Never applied to solo puzzle levels (`only: true`) or dedicated tutorial levels (`tutorial.length > 0`).

### 4. Silent Assistance

- No UI banner, message, or icon exposes the difficulty adjustment.
- The 6-second inactivity hint reuses the existing coach ring renderer (`intent: 'best'`), seamlessly guiding the player without interrupting flow.

### 5. Legacy Migration

Existing failure counters stored under `fourandsquare_pity_timer_v1` are automatically migrated into the new versioned statistics schema `fourandsquare_adventure_stats_v1` under `consecutiveFailures`.

## Consequences

- Smooth, continuous assistance for struggling players without perceptible discontinuities.
- Preserves AI dignity by enforcing lower-tier floors.
- Full testability and determinism in `game-core`.
