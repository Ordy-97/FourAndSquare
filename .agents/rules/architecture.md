---
trigger: always_on
---

# Architecture FourAndSquare

Monorepo pnpm : packages/game-core (TypeScript pur, zéro dépendance UI/réseau/stockage), apps/mobile (React + Vite + Capacitor + MUI), supabase/ (Release 2+).

- Offline-first : rien dans la Release 1 ne dépend du réseau.
- game-core = unique source de vérité des règles et de l'IA. Interdit de dupliquer une règle de jeu dans apps/mobile.
- apps/mobile/src : app/ (providers, router, thème), modules/<feature>/ (components, hooks, services, model, index.ts), shared/ (ui, hooks, lib, storage, i18n).
- Un module n'importe un autre module que via son index.ts. shared n'importe jamais un module. Frontières vérifiées par eslint-plugin-boundaries.
- Dépendances externes derrière des interfaces injectées (StoragePort, AudioPort, HapticsPort, ClockPort, RandomPort) : testabilité, web/natif, Supabase en R2.
- Séparation stricte : logique pure (model, services) / état (hooks, store) / rendu (components). Aucune règle métier dans un composant.
- Le plateau est rendu en Canvas via un renderer séparé de la logique. Le reste de l'UI est en React + MUI.
- Code, identifiants, commits en anglais. Textes visibles uniquement via clés i18n (fr/en). Les clés du cahier des charges (nbCol, iaLevel, coup2...) sont conservées telles quelles.
