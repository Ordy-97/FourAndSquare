# Shared Layer

Provides reusable, domain-agnostic building blocks:

- `ui/`: Design system primitives and UI wrappers based on MUI.
- `hooks/`: Generic React utility hooks.
- `lib/`: Pure utilities, math helpers, and formatters.
- `storage/`: Storage port interfaces and local persistence drivers.
- `i18n/`: Internationalization configuration, translations (fr/en), and helpers.

Important:

- `shared` NEVER imports anything from `modules` or `app`.
