# Modules Layer

Contains domain features (e.g., `game`, `profile`, `settings`).

Rules:

- Each module is isolated within its own folder: `components/`, `hooks/`, `services/`, `model/`, and `index.ts`.
- Cross-module imports MUST only go through the target module's `index.ts`.
- Deep imports into another module's internal folders are strictly forbidden by ESLint boundaries.
