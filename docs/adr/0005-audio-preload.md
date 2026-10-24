# 5. Eager Audio Preloading and Browser Autoplay Warning

Date: 2026-10-23

## Context

In early test sessions, web and hybrid mobile users reported that audio playback did not trigger immediately upon the first user interaction, often requiring 2 or 3 clicks before the web audio pipeline initialized and sounds started playing.
In HTML5/Web Audio standards, modern browsers require an initial user interaction (gesture) before unmuting or transitioning an `AudioContext` to the `running` state.
When `Howler` (or native `AudioContext`) initializes before that first gesture, Chromium-based browsers log a non-fatal warning to the console:
`The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture on the page.`

## Decision

1. **Eager Preloading at Startup**:
   - `WebAudioPort` proactively instantiates `Howl` instances for the entire manifest at app launch and attaches global capture event listeners (`pointerdown`, `keydown`, `touchstart`) to immediately resume the audio context on the very first touch/click.
   - All audio files are decoded into memory ahead of time so sound playback has near-zero latency once gameplay starts.

2. **Accepted Trade-off**:
   - **Advantage**: Instant, responsive sound effects from the first user tap (level selection, button click, move placement) with zero audible lag or missed cues.
   - **Drawback**: In headless test environments and during initial page load, Chromium emits the informational console warning: `The AudioContext was not allowed to start. It must be resumed (or created) after a user gesture on the page.`
   - We explicitly accept this warning in exchange for flawless audio responsiveness on mobile and desktop web.

3. **E2E Test Guard**:
   - The E2E test `(a) no console warning or error on page load` strictly fails on any unexpected error or warning, while explicitly filtering this exact browser autoplay warning since it is an intentional consequence of early preloading.

## Consequences

- First-click latency is eliminated for all game sound effects.
- Strict E2E console health check remains intact for regressions, while formally documenting the browser warning exception.
