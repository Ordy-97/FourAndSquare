# 4. Local Economy and Offline Life Regeneration

Date: 2026-10-17

## Context

FourAndSquare is built with an offline-first architecture for Release 1. Players earn XP, coins, and stars, and consume lives upon defeat in Adventure mode.
Lives regenerate passively at a rate of 1 life every 5 minutes (reduced from 30 minutes for better player flow), capped at a maximum of 5 lives.
Because Release 1 runs entirely on device without backend or network dependencies, economy state is persisted locally using `@capacitor/preferences` behind a `StoragePort` interface.

## Decision

1. **Timestamp-Based Regeneration Calculation**:
   - Life regeneration is computed mathematically from a stored timestamp (`lastLifeLostTimestamp`) and the current time supplied via an injected `ClockPort`, never via an active timer or background polling process.
   - The number of gained lives is `Math.floor(elapsedMs / (5 * 60 * 1000))` and the result is capped at `MAX_LIVES = 5`.
   - When at maximum lives, `lastLifeLostTimestamp` and `remainingCooldownMs` are set to `null`.

2. **Accepted Trade-off: Local Clock Manipulation in Release 1**:
   - Because time is read from the device clock (`SystemClock`) in Release 1 offline mode, a player can modify their device clock in OS settings to speed up life regeneration.
   - We deliberately accept this trade-off for Release 1 to preserve strict offline gameplay and avoid blocking players with network connectivity checks.

3. **Release 2 Roadmap: Server-Side Validation**:
   - In Release 2, online features will connect to Supabase.
   - Economy mutations (XP, coins, lives, store transactions) will be validated using trusted server timestamps and PostgreSQL functions with Row Level Security (RLS).
   - Client clocks will synchronize against network time protocols (NTP) or server timestamps upon reconnecting.

## Consequences

- Business logic is completely deterministic, pure, and testable using mocked `ClockPort` implementations.
- Players enjoy a seamless offline mobile experience in Release 1.
- Clear transition path established for authoritative server verification in Release 2.
