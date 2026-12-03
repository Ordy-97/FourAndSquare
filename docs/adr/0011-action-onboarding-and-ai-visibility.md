# ADR 0011 — Onboarding par l'action, visibilité du coup IA, détecteurs tactiques et entonnoir analytique

- **Statut :** Accepté
- **Date :** 2 décembre 2026
- **Contexte connexe :** Amende la règle IA de l'ADR 0003 / P6d ; complète `docs/tutorial-design.md` et `docs/analytics.md`.

## Contexte

Les playtests de novices ont mis en évidence cinq frictions majeures dans les six premiers niveaux de l'Aventure :

1. **Niveau 1 gagnable par hasard :** sur une grille 4×4 solo avec 1 carré à former, un joueur qui tape au hasard finit par fermer un carré sans avoir compris l'objectif, et ne voit jamais le coach basé sur l'inactivité (1,5 s / 3,5 s).
2. **Adversaire invisible dès le niveau 2 :** les débutants ne réalisent pas qu'ils affrontent une IA ni à quel camp appartient le tour courant.
3. **Objectif non compris en jeu :** la ligne de texte seule en haut de l'écran est ignorée ou oubliée après la fermeture de la fiche de niveau.
4. **Taps sans progrès non détectés :** tant qu'un joueur interagit fréquemment, le minuteur d'inactivité est réinitialisé.
5. **Profondeur tactique invisible :** bloquer une menace adverse à 3 coins ou créer une fourchette (double menace) reste silencieux visuellement pour le joueur.

## Décisions d'architecture

### 1. Onboarding par l'action au niveau 1 (données déclaratives + UI guidée)

- Extension du schéma `tutorialStepSchema` (Zod) avec deux champs optionnels : `preList` (points pré-posés pour l'étape) et `allowedCells` (intersections autorisées pour l'étape), validés en bornes et sans recouvrement par `checkTutorialSteps` (`game-core/tools/validator/rulesTutorial.ts`) et `validateTutorialStepsRefine`.
- **Niveau 1 découpé en 3 étapes progressives** sur le même plateau (`stageKey` réinitialise l'état de session sans remonter le Canvas, transition ≤ 400 ms, 0 ms sous `prefers-reduced-motion`) :
  1. 3 coins déjà posés, 1 seule case jouable (`(2,2)`).
  2. 2 coins posés, 2 cases jouables (`(2,1)`, `(2,2)`).
  3. Grille libre 4×4 (« Forme 1 carré ») avec aides visuelles actives ; les 3★ (≤ 4 coups) restent atteignables.
- **Saisie guidée côté UI uniquement (`useGuidedStages`) :** le moteur `@fourandsquare/game-core` reste inchangé. Tout tap hors `allowedCells` est refusé sans poser de pion, déclenche un léger tremblement (`point_shake`, 180 ms) sur l'intersection tapée, fait pulser les emplacements autorisés et ouvre immédiatement la bulle du coach au bout de 2 refus consécutifs.
- **Tours Driver.js niveau 1 :** le déclenchement automatique de `level1-*` est désactivé (`LEVEL1_AUTO_TOUR_ENABLED = false`), tout en conservant le code, la réinitialisation depuis Paramètres et le tour `shop-unlock-v1`.

### 2. Règle IA amendée : coup de l'IA visible mais silencieux

- **Ancienne règle (P6d) :** aucun son, aucune vibration, aucune animation quand l'IA joue.
- **Nouvelle règle (ONB-1) :** le coup de l'IA doit être **visuellement perceptible** sur le plateau. `EFFECTS_POLICY.stonePlaced.ai.animation` passe à `true` avec une apparition courte du point (`AI_POINT_APPEAR_DURATION_MS = 150 ms`, mise à l'échelle 0 → 1 sur Canvas, respectant `prefers-reduced-motion`) en plus de l'anneau statique `drawLastAiMove`.
- **Toujours strictement interdits côté IA :** son (`sound: null`), vibration (`haptics: null`), bandeau, indicateur de combo, libellés tactiques et confettis/éclats de score.

### 3. Adversaire présenté, pastilles de tour et objectif visuel

- **Carte « Toi contre Rouge » (niveau 2, 1re ouverture uniquement) :** `OpponentIntroCard` affichée 1,5 s maximum (tap = passer), mémorisée dans `fas_tutorial_v1.seenIntroKeys`, utilisant les avatars DiceBear locaux partagés (`shared/ui/avatar/avatarService.ts`, seeds fixes `cobalt` / `coral`). Saisie et chronomètres suspendus pendant l'affichage.
- **Pastilles de tour mutualisées :** `PlayerScorePill` est déplacé et généralisé dans `apps/mobile/src/shared/ui/player-pill/` (avatar optionnel, état actif avec contour/légère élévation, état « L'IA réfléchit… » intégré à la pastille IA) et réutilisé dans `TurnPillsBar` (Aventure) et `SalonScoreHud` (Salon libre).
- **`ObjectiveProgress` piloté par registre :** `OBJECTIVE_PROGRESS_REGISTRY` mappe chaque `VisualObjectiveType` (`targetScore`, `fat`, `maxSquares`, `capture`, `shape`, `doubleSquare`, `survive`, `noConcede`) vers un rendu compact (`SquaresRowProgress`, `MaxSquaresProgress`, icône+compteur) complété par des jauges courtes coups/temps (`ConstraintGauges`) et `aria-label` fourni par `describeObjectiveShort`.

### 4. Détecteurs purs dans `@fourandsquare/game-core`

- Ajout de `packages/game-core/src/tactics/` :
  - `isProgressMove(stateBefore, move, player)` : vrai si le coup ferme un carré, porte un carré potentiel encore formable du joueur à ≥ 2 coins (grands carrés, pierres neutres et inclinés inclus si autorisés), ou bloque une menace adverse à 3 coins.
  - `classifyTacticalMove(stateBefore, move, player)` → `'block' | 'fork' | null` réutilisant directement `findForkMoves` et `findDefenseThreats` sans duplication.
- **Repérage des taps sans progrès (`useAimlessCoach`) :** actif sur les niveaux 1 à 5 (`aimlessMovesThreshold: 3`), uniquement pendant le tour humain, affiche immédiatement l'anneau `getHint` et la bulle d'aide ; remis à zéro à chaque coup en progrès.
- **Libellés tactiques humains (`drawTacticalIndicator`) :** même rendu Canvas que l'indicateur de combo (800 ms, élévation 28 px, fondu, `prefers-reduced-motion`), sans XP. Activé à partir du niveau 4 (`block`), du niveau 14 (`fork`), et en Salon libre (`local` pour les deux humains, `ai` pour l'humain uniquement ; désactivé en Arène). Priorité stricte à l'affichage : `combo > fork > block` (1 seul libellé à la fois). Bulle explicative de première occurrence mémorisée dans `seenIntroKeys`.

### 5. Mesures d'onboarding et vue SQL `onboarding_funnel`

- Nouveaux événements dans `analyticsService` : `tutorial_step_completed`, `first_square`, `aimless_detected`, `opponent_intro_seen`, `tactical_feedback_shown`, plus `aimlessMoves` et `refusedTaps` sur `level_completed` / `level_failed` (niveaux 1 à 6).
- Migration `20261202020000_onboarding_funnel_view.sql` créant la vue `public.onboarding_funnel` (`security_invoker = true`, lecture restreinte au rôle `service_role`).

## Conséquences

- Les niveaux 3 à 72 ne sont pas modifiés ; la calibration `levels:report` des niveaux 2 à 6 reste inchangée.
- L'architecture reste strictement modulaire : logique pure et déterministe dans `game-core`, état et guidage dans `modules/adventure` / `modules/board`, UI partagée dans `shared/ui`.
