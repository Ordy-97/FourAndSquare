# 1. Architecture and Tech Stack Selection

Date: 2026-10-15

## Context

FourAndSquare is a turn-based mobile strategy game derived from the Dots and Boxes (Pipopipette) concept. Players aim to complete straight squares using 4 dots of their color, earning a bonus turn per completed square.

The project requires an offline-first architecture, strict separation of concerns, high testability, and adherence to strict design and code quality constraints.

## Decision

We chose a pnpm monorepo structure with the following stack:

1. **Monorepo Manager**:
   - `pnpm` workspaces for fast, disk-efficient package resolution and strict dependency isolation.

2. **Core Domain (`packages/game-core`)**:
   - Pure TypeScript with zero runtime UI, network, or storage dependencies.
   - Houses all rules, scoring logic, and AI algorithms as pure functions.
   - All side effects and external systems (clock, random, storage) are abstracted behind injected ports.

3. **Mobile Client (`apps/mobile`)**:
   - **Framework & Bundler**: React 19 with Vite for instant HMR and optimized builds.
   - **UI & Theme**: Material UI (MUI) v6 with `@mui/icons-material`, custom theme using CSS variables (`createTheme` with `cssVariables`), and `@fontsource` self-hosted typography (Outfit for headings, Inter for body).
   - **Styling**: SCSS CSS Modules constrained strictly to theme tokens (`var(--mui-*)`) and spacing tokens.
   - **State & Routing**: Zustand for lightweight reactive client state; React Router for screen navigation.
   - **Validation & Internationalization**: Zod for runtime boundary validation; i18next + react-i18next for localized strings (English / French).
   - **Canvas Rendering**: Dedicated canvas renderer for the game board, isolated from React component trees.

4. **Quality & Enforcement Tooling**:
   - **TypeScript**: Shared base configuration (`tsconfig.base.json`) in strict mode.
   - **ESLint (flat config)**: Enforces max 150 lines per file (excluding blanks/comments), max 40 lines per function, complexity <= 10, max 4 parameters, no explicit `any`, no non-null assertions, and architectural boundaries via `eslint-plugin-boundaries`.
   - **Stylelint**: Enforces SCSS modules and forbids hex/rgb/hsl and literal color names outside theme definition.
   - **Prettier & Git Hooks**: Husky and lint-staged on commit, commitlint enforcing Conventional Commits.
   - **Vitest**: Unit and integration test runner for both packages.

## Consequences

- Game rules and AI can be thoroughly tested in isolation with 90%+ coverage.
- UI components stay purely presentational without embedded business logic.
- Architectural boundaries are systematically enforced at compile/lint time, preventing architectural drift.
