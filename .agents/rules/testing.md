---
trigger: always_on
description: Bonnes pratiques d'exécution des tests et vérifications pour réduire la durée et la consommation de tokens.
---

# Stratégie de tests (économie de temps et de tokens)

1. **En cours de développement (boucle courte)** :
   - Localiser d'abord les tests liés au symbole modifié via `graphify tests <Symbole>`, puis n'exécuter que les fichiers ciblés (`pnpm --filter @fourandsquare/game-core exec vitest run <fichier>` ou `pnpm --filter @fourandsquare/mobile exec vitest run <fichier>`).
   - Pour une passe globale rapide sur les fichiers modifiés : exécuter `pnpm check:fast` (`lint` + `stylelint --cache` + `typecheck` incrémental parallèle + `vitest run --changed`).
   - Ne pas lancer `pnpm check` complet ni les 46 specs E2E après chaque petite modification intermédiaire.
2. **Sortie compacte et arrêt rapide** :
   - Vitest utilise par défaut `reporters: ['dot']` et `silent: 'passed-only'` (surchargeable avec `VITEST_REPORTER=default`) pour éviter le bruit `stderr` dans le contexte. En debug local ciblé, ajouter `--bail=1`.
   - Playwright utilise par défaut `dot` (`E2E_REPORTER=list` pour le détail) et `workers=2` (`E2E_WORKERS=1` si besoin de sérialiser).
3. **Playwright E2E** :
   - Les specs E2E utilisent `__FAS_DEBUG__` et `fas_dev_feature_flags` (`import.meta.env.DEV`) : ils tournent via `vite dev` (`port: 5173`, `reuseExistingServer: true`). Si un serveur dev tourne déjà dans un terminal, Playwright le réutilise sans redémarrage.
   - Pour valider une feature : cibler uniquement le spec concerné (`pnpm e2e -- e2e/<nom>.spec.ts`).
   - Pour une passe de non-régression rapide : utiliser `pnpm e2e:smoke` (8 specs critiques / 19 tests sur 2 workers) au lieu des 46 specs complets.
   - Lorsqu'une commande longue est lancée en tâche de fond, fixer un `NotificationTimeoutSeconds` généreux (ex. `300`) pour éviter les réveils intermédiaires coûteux en tokens.
4. **Validation finale de tâche** :
   - Conformément à `code-quality.md`, terminer chaque tâche par un unique `pnpm check` complet au vert (et un `pnpm e2e:smoke` si du code UI/E2E a été modifié).
   - Mettre à jour `graphify update .` après modification/commit.
