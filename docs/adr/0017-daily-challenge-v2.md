# ADR 0017 — Défi du jour v2 (familles, difficulté constante, paliers et coup de pouce)

- **Statut** : Accepté
- **Date** : 2026-12-28
- **Branche** : `feat/daily-v2`
- **Remplace partiellement** : [ADR 0013](0013-daily-challenge.md)

## Contexte

Les retours joueurs sur le Défi du jour v1 (`dailyPuzzles.v1.json`, 120 grilles) signalaient un défi trop facile :

- optimum de 2 ou 3 coups dans 114 grilles sur 120 ;
- coup évident (glouton) déjà optimal dans 51 % des grilles ;
- 82 grilles résolubles en fermant uniquement des carrés à 3 coins déjà posés ;
- marge de 2 coups dans 69 grilles ;
- mécanique unique (carrés droits sur 5×5 / 6×6).

De plus, le Défi du jour est débloqué dès le niveau 3 de l'Aventure alors que les mécaniques avancées (or, glace, neutres, carrés inclinés) n'arrivent qu'à partir du niveau 23.

## Décisions

1. **Difficulté constante (aucun jour facile)**
   - Paramètres centralisés dans `DAILY_DIFFICULTY_CONFIG` (`packages/game-core/src/tools/daily/dailyConfig.ts`) :
     - grilles `6×6` ou `7×7` ;
     - optimum de `4` à `5` coups ;
     - marge `coups − optimum = 1` ;
     - au plus `2` solutions optimales ;
     - échec garanti du glouton (`greedyMoves > optimum` ou `greedyMoves > coups`) ;
     - au moins `2` leurres (carrés à 3 coins absents de toute solution optimale) ;
     - au moins un coup de préparation (ne fermant aucun carré), sauf en `doubleStrike` ;
     - solution d'exemple rejouée jusqu'à la victoire avec le moteur réel (`createGame` + `applyMove`).
   - Suppression de l'indicateur de difficulté dans l'UI (elle est identique chaque jour).

2. **10 familles de défis & calendrier par paliers (182 jours)**
   - Registre `DAILY_FAMILIES` (`classicTight`, `wideVision`, `maze`, `anchor`, `doubleStrike`, `goldRush`, `aimBig`, `thaw`, `sharedStones`, `diagonal`), sans marée (`tide`, non couverte par le solveur).
   - Calendrier par paliers (`DAILY_FAMILY_TIERS`) :
     - Palier 1 (j. 1–28) : `classicTight`, `wideVision`, `maze`, `anchor`, `doubleStrike`
     - Palier 2 (j. 29–56) : palier 1 + `goldRush`, `aimBig`
     - Palier 3 (j. 57–84) : palier 2 + `thaw`
     - Palier 4 (j. 85–112) : palier 3 + `sharedStones`, `diagonal`
     - Palier 5 (j. 113–182) : toutes les familles + 1 défi combiné compatible par semaine (`DAILY_COMBINABLE_PAIRS`).
   - Contraintes d'ordonnancement : jamais la même famille deux jours consécutifs, présence garantie de chaque famille disponible tous les 10 jours au plus.
   - Rebouclage après le jour 182 strictement sur le palier 5 (jours 113 à 182), jamais sur le palier 1.

3. **Score de difficulté et bot de référence**
   - `computeDailyDifficulty` combine optimum, écart glouton, nombre de solutions optimales, marge, nombre de leurres, taux de réussite du bot et poids de la famille.
   - Bot « joueur appliqué » (`evaluateReferenceBot`, glouton bruité avec `RandomPort` injecté, `N = 200` essais par grille) : bande cible unique `botSolveRate ∈ [10 %, 25 %]`.
   - Écart des médianes de `difficulty` par famille borné à `±10 %` de la médiane globale.

4. **Nouveau pool v2, epoch et migration sans perte**
   - `dailyPuzzles.v2.json` : `version: 2`, `epochUtc: '2026-12-28'`, 182 entrées (`d2-001` à `d2-182`, zéro collision avec `daily-xxx`).
   - Suppression de `dailyPuzzles.v1.json`, `dailyPerceptionSeed.ts` et des `TIER_SPECS` v1.
   - Script de contrôle lent dédié : `pnpm --filter @fourandsquare/game-core daily:verify`.
   - Stockage local `fourandsquare:daily:v1` migré en version 3 avec l'ajout unique `seenFamilies: string[]` (défaut `[]`) et le champ optionnel `hintUsed` dans l'historique ; série, record, gels, jalons et victoires passées (y compris le jour même sur l'ancien pool) sont conservés.

5. **Pédagogie intégrée & coup de pouce après échecs**
   - `DailyPlayHeader` remplace le texte en dur par `describeObjective(levelConfig)` + ligne de règle de la famille.
   - Première rencontre d'une famille absente de `seenFamilies` : carte de règle illustrée par un mini-plateau Canvas 3×3 (`DailyFamilyMiniCanvas`, thème clair/sombre) suivie d'une bulle coach jusqu'au premier coup.
   - Pastille « Nouvelle règle » sur la carte du défi les jours de découverte.
   - Bouton discret « Coup de pouce » après `hintAfterFailedAttempts = 4` échecs dans la journée : révèle le premier coup optimal via l'anneau d'indice existant, plafonne le résultat à 1★, conserve la série et est consigné dans l'historique et le texte de partage.

6. **Télémétrie & calibration production**
   - Migration `supabase/migrations/20261228000000_daily_v2_telemetry.sql` : colonnes nullables `puzzle_id`, `family`, `hint_used` sur `daily_results`, RPC `daily_submit_result` étendue avec paramètres optionnels, et vue `daily_difficulty_report` en lecture `service_role` uniquement.
   - **Cible indicative de suivi en production** : taux de réussite quotidien entre **35 % et 60 %**, sans aucune famille durablement au-dessus ou en dessous (sert à recalibrer `DAILY_DIFFICULTY_CONFIG` et la bande du bot).

## Conséquences

- Les solveurs (`greedySolver`, `targetEvaluator`, `incidenceSearch`, `solvePuzzle`) sont alignés avec le moteur réel pour l'or, `squareSizes.points`, `neutral`, `doubleSquare` et l'ordre de fonte de `ice`.
- Toute régénération du pool v2 reste entièrement déterministe, testable et vérifiable hors-ligne via `daily:generate` et `daily:verify`.
