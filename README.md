# FourAndSquare

FourAndSquare is a turn-based mobile strategy game (variant of Dots and Boxes / La Pipopipette). Players claim dots to form straight squares of 4 dots in their color, earning a bonus turn for each completed square.

## Monorepo Architecture

- `packages/game-core`: Pure TypeScript domain logic (rules, board, scoring, AI). Zero UI/network/storage dependencies.
- `apps/mobile`: Mobile application built with React, Vite, MUI, and CSS Modules.

## Prerequisites

- Node.js >= 22.0.0
- pnpm >= 9.0.0

## Quick Start

```bash
# Install dependencies
pnpm install

# Run all quality checks (lint, stylelint, typecheck, test, build)
pnpm check

# Start mobile dev server
pnpm --filter @fourandsquare/mobile dev
```

## Quality and Architecture Rules

All contributions must strictly adhere to the rules in `.agents/rules`:

- Max 150 lines per file (excluding blanks and comments).
- Max 40 lines per function, complexity <= 10, max 4 parameters.
- No `any` and no non-null assertions.
- Architectural boundaries enforced via ESLint: modules only import other modules through their `index.ts`, `shared` never imports any module.
- Hardcoded colors (hex, rgb, hsl, color names) are strictly forbidden outside `app/theme`.
