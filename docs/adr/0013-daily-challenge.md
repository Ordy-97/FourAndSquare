# ADR 0013 — Défi du jour (Daily Challenge)

- **Statut** : Accepté
- **Date** : 2026-12-08
- **Branche** : `feat/daily-challenge`

## Contexte

FourAndSquare avait besoin d'un rituel quotidien hors-ligne, léger et fédérateur : un puzzle solo pur identique pour tous les joueurs à la date UTC, avec série quotidienne, coffres d'étape et partage social, sans jamais consommer de vies ni dépendre du réseau.

## Décisions

1. **Pool déterministe pré-validé de 120 puzzles (`dailyPuzzles.v1.json`)**
   - Générateur et ordonnancement centralisés dans `packages/game-core/src/tools/daily/` (`DAILY_EPOCH_UTC = '2026-12-07'`, `getDailyPuzzleIndex`, `computeDailyStars`, `toDailyLevelConfig`).
   - Progression hebdomadaire Lundi → Dimanche (tiers `0..6`, grilles 5×5 puis 6×6, optimum 2 à 4 coups).
   - Chaque puzzle est vérifié à la génération et en CI (`apps/mobile/src/modules/daily/dailyPool.test.ts`) via `solvePuzzle` (`isPlayable`, `optimum <= coups`, `optimalCount === 1 || optimum < greedyMoves`) et chargé dynamiquement (`import('../data/dailyPuzzles.v1.json')`) pour ne pas alourdir le bundle de la carte.

2. **Règles pures & essais illimités**
   - Aucun adversaire (`only: true`, `iaLevel: 0`) et aucun bonus actif (`bonusPolicy: { allowed: 'none', pure: true, starsRequireNoBonus: true }`).
   - Étoiles basées sur l'écart à l'optimum (`3` = optimum, `2` = optimum + 1, `1` = résolu dans la limite de coups `coups`).
   - Tentatives gratuites et illimitées ; seule la première victoire du jour UTC accorde pièces (`50` / `75` / `100`), incrémente la série (`currentStreak` / `bestStreak`) et débloque les coffres d'étape (3, 7, 14 jours via `creditDailyReward`).

3. **Surface Carte & Écran dédié `#/daily`**
   - `DailyChallengeMapCard` flottante à droite sous `MapSidebar` (`top: safe-area-top + 236px`, ~88×104px, `rotate(-6deg)`), masquée quand une modale de niveau est ouverte et vérifiée sans chevauchement à `360×800` et `430×932`.
   - États : verrouillée (avant niveau 3), Nouveau (`pop` discret), Résolu (étoiles + compte à rebours UTC), avec support `prefers-reduced-motion` et cibles tactiles ≥ 44 px.
   - `#/daily` réutilise `useGameSession`, `BoardCanvas`, `CoachStrip` (1 bulle intro au premier défi uniquement), `EndGameBanner` et `GameModal` / `StarRating` / `StreakBadge`.

4. **Backend optionnel hors-ligne & Rappel Push**
   - Table `public.daily_results` (`supabase/migrations/20261208020000_daily_results.sql`) avec RLS `insert-only` et fonction `SECURITY DEFINER` `get_daily_solve_rate(p_date)` (renvoie `null` sous 5 soumissions) ; ignorée sans erreur hors-ligne.
   - Scénario `'daily_challenge'` ajouté à `send-push` et aux préviews client, partageant strictement le plafond anti-spam d'une notification/jour (`isSubscriptionEligible`).

## Conséquences

- Zéro dépendance réseau requise pour jouer, scorer, maintenir sa série et transférer la sauvegarde (`fourandsquare:daily:v1` enregistré dans `save-transfer`).
- Rotation automatique pendant 120 jours sans mise à jour applicative ; extensible par simple régénération de `dailyPuzzles.v1.json` dans `packages/game-core`.
