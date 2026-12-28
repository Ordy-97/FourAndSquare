# Cahier des Charges Complet — FourAndSquare

**Version du document :** 2.0 (État consolidé Releases 1, 2 & 2+)  
**Date de rédaction :** 30 novembre 2026  
**Statut :** Document de référence — Produit, Fonctionnel, Architecture & Implémentation  
**Portée :** Monorepo `@fourandsquare` (`game-core`, `ui`, `mobile`, `supabase`)

---

## 1. Présentation Générale, Vision & Périmètre Produit

### 1.1 Concept et proposition de valeur

**FourAndSquare** est un jeu de stratégie abstrait au tour par tour sur grille de points, dérivé du concept classique des points et carrés (_Dots and Boxes_ / _Pipopipette_), revisité autour d'une mécanique directe de **capture de sommets** : chaque joueur place à son tour un pion sur une intersection libre de la grille afin de compléter les **4 sommets d'un carré** (orthogonal de toute taille, ou incliné selon la configuration du niveau) et marquer des points.

La proposition produit repose sur quatre piliers :

1. **Accessibilité immédiate, profondeur tactique :** Règles compréhensibles en 10 secondes dès le niveau 1, enrichies progressivement par les tailles de carrés, les combos en chaîne, les contraintes de coups/temps, les modificateurs de plateau (doré, givre, marée, pierres communes) et les puzzles à solution optimale.
2. **Offline-first strict sur le cœur solo :** L'intégralité du Mode Aventure (72 niveaux), du Mode Salon Libre (local 2 joueurs et solo vs IA), de l'économie locale, des bonus, de la Boutique, de l'audio et des avatars fonctionne 100 % hors-ligne.
3. **Expérience mobile-first :** Interface conçue pour écrans mobiles à partir de 360 px de large (`360×800` de référence), cibles tactiles ≥ 44 px, gestion des `safe-area-inset-*`, PWA installable avec Service Worker et packaging natif Capacitor (Android / iOS).
4. **Extensions connectées sécurisées :** Mode Arène « Contre un ami » temps réel avec mises atomiques côté serveur, rétention par notifications Web Push contextuelles et télémétrie légère respectueuse de la vie privée.

### 1.2 Public cible et cas d'usage

- **Joueurs occasionnels mobiles :** Sessions courtes (1 à 3 minutes), guidage progressif sans tutoriel intrusif, régulation adaptative silencieuse évitant les blocages.
- **Joueurs tacticiens / amateurs de casse-têtes :** Puzzles à nombre de coups contraints vérifiés par solveur (`optimum < greedyMoves`), carrés inclinés, épreuves pures sans bonus (`pure: true`), boss multi-phases.
- **Jeu social local et à distance :** Mode Salon Libre sur un même appareil (2 joueurs ou solo paramétrable) et Mode Arène privé en ligne par code court à 4 caractères.

### 1.3 Périmètre fonctionnel par jalon

| Jalon                  | Statut     | Périmètre livré                                                                                                                                                                                                                                                                                                                                                                                 |
| :--------------------- | :--------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Release 1 (R1)**     | Implémenté | Socle monorepo, moteur pur `game-core`, IA 8 paliers, Aventure Chapitres 1–3 (niveaux 1–22), économie locale (vies, pièces, étoiles, XP), tutoriel gamifié + Product Tours, Salon Libre (`/lounge`), Paramètres (`/settings`), audio Howler, haptics, PWA, i18n FR/EN.                                                                                                                          |
| **Release 2 (R2)**     | Implémenté | Schéma de niveau v2 & validateur croisé, Aventure Chapitres 4–8 (niveaux 23–72), 4 modificateurs (`gold`, `ice`, `tide`, `neutral`), 4 objectifs avancés (`capture`, `shape`, `doubleSquare`, `survive`), 5 bonus tactiques (`hint`, `undo`, `hourglass`, `lock`, `replay`), Boutique « Le Comptoir » (`/shop`), coffres de chapitre, affichage progressif + voile nuageux, analytics Supabase. |
| **Release 2+ (R2+)**   | Implémenté | Mode Arène « Contre un ami » (`/arena`, `/arena/play/:code`) avec Supabase Realtime + Edge Function `arena-api` + escrow SQL + avatars DiceBear ; refonte Web Push contextuel style Duolingo (`send-push`, `pg_cron`, modale d'opt-in, labo DEV).                                                                                                                                               |
| **Roadmap ultérieure** | Prévu      | Packaging natif Capacitor Android/iOS (P10), Mode Saison compétitif (`/season`), Matchmaking classé Arène, FAS TV, Missions, Cadeau du jour, publicités récompensées et achats in-app serveur.                                                                                                                                                                                                  |

---

## 2. Architecture Technique & Logicielle Globale

### 2.1 Structure du Monorepo `pnpm`

Le dépôt est un monorepo `pnpm` (`package.json` racine + `pnpm-workspace.yaml`) découpé en packages et applications strictement cloisonnés :

```text
FourAndSquare/
├── packages/
│   ├── game-core/          # Moteur pur TypeScript (règles, IA, indices, solveur, validateur, arène)
│   └── ui/                 # Composants UI transversaux réutilisables (GameModal, StarRating, StreakBadge)
├── apps/
│   └── mobile/             # Application React 19 + Vite + MUI v6 + Capacitor + PWA + Playwright E2E
├── supabase/
│   ├── migrations/         # 6 migrations SQL idempotentes (tables, index, RLS, RPC, pg_cron)
│   └── functions/          # Edge Functions Deno (arena-api, send-push)
├── docs/                   # ADRs (0001–0008), level design, performance, assets, session, cahier des charges
└── .github/workflows/      # CI (ci.yml) et déclencheur horaire push (push-reminders.yml)
```

### 2.2 Stack technologique exacte

| Couche                   | Technologie                                                                                                  | Version / Référence                                         | Rôle                                                                            |
| :----------------------- | :----------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **Langage**              | TypeScript (strict)                                                                                          | `^5.8.2`                                                    | Typage strict (`no-explicit-any`, `no-non-null-assertion`).                     |
| **Runtime & Build**      | Node.js / Vite / `vite-plugin-pwa`                                                                           | Node `22`, Vite `^6.2.0`, PWA `^2.0.0`                      | Build SPA, génération Service Worker Workbox (`sw.js`).                         |
| **Framework UI**         | React / React Router                                                                                         | React `^19.0.0`, `react-router ^7.2.0`                      | Rendu déclaratif, `HashRouter` compatible Web & Capacitor.                      |
| **Bibliothèque UI**      | Material UI (`@mui/material`, `@mui/icons-material`)                                                         | `^6.4.5` (`@emotion/react ^11.14.0`)                        | Composants et icônes exclusifs hors plateau Canvas.                             |
| **État réactif**         | Zustand                                                                                                      | `^5.0.3`                                                    | Stores modulaires découplés par domaine métier.                                 |
| **Validation**           | Zod                                                                                                          | `^4.6.7` (`game-core`), `^3.24.2` (`mobile`)                | Validation des frontières (JSON niveaux, stockage, réseau).                     |
| **Internationalisation** | `i18next` / `react-i18next`                                                                                  | `^24.2.2` / `^15.4.1`                                       | Localisation intégrale FR / EN, clés structurées par module.                    |
| **Audio & Visuels**      | `howler`, `lottie-web`, `canvas-confetti`, `driver.js`, `@dicebear/core` + `@dicebear/thumbs`                | `2.2.4`, `5.13.0`, `1.9.4`, `1.10.2`, `9.4.x`               | Audio préchargé, décors Lottie, confettis, visites guidées, avatars SVG locaux. |
| **Natifs / Hybride**     | `@capacitor/app`, `@capacitor/haptics`, `@capacitor/preferences`                                             | `^8.1.2`, `^8.0.2`, `^8.0.1`                                | Cycle de vie natif, retour haptique, stockage clé/valeur persistant.            |
| **Backend & Temps réel** | `@supabase/supabase-js`, Postgres 17, Deno Edge Functions, `web-push`                                        | `^2.119.0`, `npm:web-push@3.6.7`                            | Arène temps réel, RPC atomiques, analytics, Web Push VAPID.                     |
| **Qualité & Tests**      | ESLint, `eslint-plugin-boundaries`, Stylelint, Prettier, Husky, Commitlint, Vitest, `fast-check`, Playwright | ESLint `9.21`, Vitest `3.0.7`/`3.2.7`, Playwright `^1.64.1` | Garde-fous architecturaux, tests unitaires, propriété et E2E.                   |

### 2.3 Architecture interne de `apps/mobile/src/` et frontières ESLint

L'application suit une architecture modulaire orientée fonctionnalités (`modules/<feature>/`) avec séparation stricte entre logique pure (`model/`, `services/`, `storage/`), gestion d'état (`store/`, `hooks/`) et présentation (`components/`).

```text
apps/mobile/src/
├── app/          # Bootstrap applicatif : providers/, router/ (AppLayout, BottomNavBar, TopBarContent)
├── modules/      # 13 modules métier isolés (export public obligatoire via index.ts)
│   ├── adventure, arena, board, campaign, economy, game,
│   │   lounge, notifications, salon, season, settings, shop, theme-dev
├── shared/       # Utilitaires transverses (ui/, hooks/, lib/ports/, storage/, i18n/, pwa/, tour/, tutorial/)
├── services/     # Clients transverses Supabase (supabaseClient.ts, analyticsService.ts)
├── hooks/        # Hooks transverses applicatifs (useAnalytics.ts, usePwaInstall.ts)
└── features/     # Façades transverses (onboarding/SplashScreen, PwaInstallModal)
```

Les règles d'importation sont vérifiées automatiquement à chaque `pnpm lint` par `eslint-plugin-boundaries` (`eslint.config.mjs`) :

| Origine     | Cibles autorisées                                      | Règle de point d'entrée                                                  |
| :---------- | :----------------------------------------------------- | :----------------------------------------------------------------------- |
| `app`       | `app`, `module`, `shared`, `game-core`, `ui`           | Modules importés uniquement via `index.ts`                               |
| `module`    | Soi-même, autres `module`, `shared`, `game-core`, `ui` | Inter-modules strictement via `index.ts` (interdiction d'import interne) |
| `shared`    | `shared`, `game-core`, `ui`                            | Jamais d'import vers `module` ou `app`                                   |
| `game-core` | `game-core` uniquement                                 | Zéro dépendance UI, réseau, DOM ou stockage                              |
| `ui`        | `ui` uniquement                                        | Composants purement présentationnels                                     |

### 2.4 Architecture Ports & Adapters et stockage versionné

Toutes les dépendances système non déterministes ou liées à la plateforme sont abstraites derrière des interfaces injectables :

- **Dans `packages/game-core/src/types.ts` :** `RandomPort` (`next(): number`) et `ClockPort` (`now(): number`) garantissent un déterminisme total de l'IA, des animations aléatoires et des tests.
- **Dans `apps/mobile/src/shared/lib/ports/` :** `AudioPort` (`HowlerAudioAdapter` en production, `NoopAudioAdapter` en test), `HapticsPort` (`CapacitorHapticsAdapter`), `ClockPort`, `RandomPort`, `SchedulerPort`.
- **Dans `apps/mobile/src/shared/storage/` :** `StoragePort` implémenté par `createCapacitorStorage()` (Capacitor Preferences sur natif, fallback `localStorage` préfixé `CapacitorStorage.` sur Web) et `createMemoryStorage()` en tests.
- **Dans `apps/mobile/src/modules/arena/services/` :** `ArenaTransportPort` implémenté par `supabaseArenaAdapter` en production et `createInMemoryArenaTransport` (pont `BroadcastChannel`) en E2E/tests.

**Stockage versionné (`createVersionedStorage<T>`) :** Chaque enveloppe persistée suit le format `{ version: number, data: T }`. Au chargement (`load()`), `versionedStorage.ts` applique la chaîne de migrations séquentielles `toVersion = currentVersion` (ex. économie v1 → v2), puis valide `data` via `schema.safeParse()`. En cas de corruption ou de version future inconnue, l'état retombe proprement sur `defaultData`.

### 2.5 Synthèse des Architecture Decision Records (ADR)

| ADR      | Titre                        | Décision structurante                                                                                                                                                                                                                                                       |
| :------- | :--------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0001** | Architecture & Stack         | Monorepo pnpm, `game-core` TypeScript pur, React 19 + MUI v6 + Canvas isolé, ESLint boundaries & limites 150/40.                                                                                                                                                            |
| **0002** | Règles Combo & Tour Bonus    | +1 pt par carré (hors doré), **1 seul tour bonus** par coup fermant ≥ 1 carré, enchaînement illimité tant que des carrés sont fermés.                                                                                                                                       |
| **0003** | Équilibrage IA               | Attaque prioritaire sur défense, division par 2 du taux d'attaque en tour bonus (`isAntiFrustrationActive`), biais de perception par taille, exclusion des cibles ratées.                                                                                                   |
| **0004** | Économie locale & Vies       | Régénération mathématique par timestamp (`ClockPort`), 1 vie / 5 min, max 5 ; tolérance assumée de l'horloge locale en R1 avant validation serveur en R2.                                                                                                                   |
| **0005** | Préchargement Audio          | Préchargement `Howl` au boot + déverrouillage synchrone en phase de capture sur le 1er geste utilisateur ; avertissement autoplay navigateur documenté et toléré.                                                                                                           |
| **0006** | Difficulté Adaptative        | Remplacement du pity timer binaire par une échelle graduée (échecs 2 à 5+ : -3/-5 % à -10/-20 %) bornée au palier inférieur, + hint à 6 s dès le 4e échec.                                                                                                                  |
| **0007** | Schéma de Niveau v2          | Unions discriminées `modifiers` et `objective`, `bonusPolicy`, 5 règles de validation croisée, rétrocompatibilité 100 % avec les 22 niveaux R1.                                                                                                                             |
| **0008** | Arène Duel contre un Ami     | Règles partagées `game-core/arena`, autorité serveur via `arena-api` + 6 RPC SQL `SECURITY DEFINER`, ledger immuable, parité vérifiée par test automatique.                                                                                                                 |
| **0009** | Système d'avis et feedback   | Séparation Sentiment / Feedback, registre déclaratif `feedbackTriggers.ts`, arbitre de sollicitations par session, file hors-ligne idempotente, `StoreReviewPort` (P10).                                                                                                    |
| **0010** | Transfert de progression PWA | Diagnostic manifeste/`standalone`, paquet versionné à code 6 caractères (TTL 24 h), restauration sans écrasement silencieux (`SaveMergeChoiceSheet`), Plan B `standalone`.                                                                                                  |
| **0011** | Onboarding par l'action & IA | Étapes guidées niveau 1 (`preList`, `allowedCells`), règle IA amendée (apparition 150 ms), pastilles de tour, `ObjectiveProgress`, taps sans progrès & tactiques pures.                                                                                                     |
| **0017** | Défi du jour v2              | 10 familles de défis, difficulté constante (6×6/7×7, optimum 4–5, marge 1, ≤ 2 sol., glouton en échec, bot 10–25 %), calendrier par paliers (182 j., rebouclage palier 5), epoch `2026-12-28`, coup de pouce après 4 échecs (max 1★), télémétrie `daily_difficulty_report`. |

---

## 3. Règles Complètes du Jeu & Moteur Pur (`@fourandsquare/game-core`)

### 3.1 Modèle de la grille et entités de base

Le plateau est une matrice d'intersections de dimensions `nbRow × nbCol` (de `3×3` à `9×9` selon les modes/niveaux). Chaque point $P = (\text{row}, \text{col})$ avec $0 \le \text{row} < \text{nbRow}$ et $0 \le \text{col} < \text{nbCol}$ possède un état `CellState` :

- `'empty'` : intersection libre, jouable légalement (`legalMoves(state)`).
- `'player1'` : pion du Joueur 1 (humain en solo/Aventure, hôte en Arène).
- `'player2'` : pion du Joueur 2 (adversaire humain local, IA ou invité en Arène).
- `'inactive'` : intersection désactivée (obstacle statique `inactiveDots`, point gelé `ice` avant dégel, ou point submergé par la marée `tide`).
- `'neutral'` : pierre commune utilisable indifféremment par `player1` et `player2` pour fermer des carrés (`areCornersCompleted` accepte `cell === player || cell === 'neutral'`).

À l'initialisation (`createGame(config)`), la grille place d'abord les `inactiveDots`, puis les `iceDots`, puis les `neutralDots`, puis les `preList` (`{ row, col, player }`), et détermine les `activeGoldDots` initiaux (`resolveInitialGoldDots`).

### 3.2 Détection des carrés et propriété des cases

#### Carrés orthogonaux (`detectNewSquares`)

Lorsqu'un joueur pose un pion en $P = (r, c)$, le moteur teste pour chaque taille $s \in [1, \max(\text{nbRow}, \text{nbCol}) - 1]$ les 4 positions candidates du coin haut-gauche `topLeft` pour lesquelles $P$ est l'un des 4 sommets :
$$(r, c),\quad (r, c - s),\quad (r - s, c),\quad (r - s, c - s)$$

Si les 4 sommets sont dans les bornes et appartiennent au joueur actif ou sont `'neutral'`, et que la clé canonique `topLeft.row,topLeft.col-size` n'a pas déjà été validée, un carré est formé.  
Si `config.pointToHit` est défini, le carré n'est retenu que s'il contient `pointToHit` parmi ses 4 sommets (`squareContainsCorner`).

#### Carrés inclinés (`detectTiltedSquares`)

Lorsque `isTiltedAllowed(config)` est vrai (`allowTilted: true` ou `shape === 'tilted'`), le moteur détecte également les carrés pivotés définis par un vecteur de côté $(\Delta r, \Delta c)$ avec $\Delta r \ge 1$, $\Delta c \ge 1$ et $\Delta r + \Delta c < \max(\text{nbRow}, \text{nbCol})$. À partir d'un sommet de référence $C_0 = (r_0, c_0)$, les 4 sommets ordonnés sont :
$$C_0 = (r_0, c_0),\quad C_1 = (r_0 + \Delta r, c_0 + \Delta c),\quad C_2 = (r_0 + \Delta r + \Delta c, c_0 + \Delta c - \Delta r),\quad C_3 = (r_0 + \Delta c, c_0 - \Delta r)$$

Les 4 candidats $C_0$ associés au point posé $P$ sont $(P.r, P.c)$, $(P.r - \Delta r, P.c - \Delta c)$, $(P.r - \Delta r - \Delta c, P.c - \Delta c + \Delta r)$ et $(P.r - \Delta c, P.c + \Delta r)$. Leur clé canonique est `tilted:r0,c0:dr,dc`.

#### Propriété unitaire des cases (`computeCellOwnership`)

Pour le rendu visuel du plateau sans empilement opaque illisible, la fonction pure `computeCellOwnership` projette l'ensemble `completedSquares` sur une grille de cases `(nbRow - 1) × (nbCol - 1)`. Chaque case élémentaire reçoit un propriétaire unique `CellOwner`: `'none'`, `'player1'`, `'player2'` ou `'both'` (case contestée ayant été recouverte par au moins un carré de chaque joueur, rendue en diagonale bicolore).

### 3.3 Règle du tour bonus et enchaînement (`computeExtraTurn`)

Formalisée par l'**ADR 0002** (`packages/game-core/src/turn/bonusTurnPolicy.ts`) :

- Chaque carré complété octroie +1 point (ou +2 points s'il couvre un point doré, voir § 3.4).
- **Un coup fermant ≥ 1 carré octroie exactement 1 tour supplémentaire** (`comboExtraTurn = newSquares.length > 0`). Fermer 2 carrés en un seul coup donne +2 points mais **1 seul tour bonus**, jamais 2 tours accumulés.
- Si le bonus tactique `replay` est actif pour `player1`, un tour bonus est également accordé (`replayConsumed`).
- En mode solo (`only: true`), `computeNextPlayer` maintient toujours `'player1'` actif.

### 3.4 Modificateurs de plateau v2 (`modifiers`)

Les modificateurs sont déclarés dans `config.modifiers[]` sous forme d'union discriminée sur `type`, chacun acceptant un seuil optionnel `startsAtTurn` (défaut `1`) permettant les niveaux multi-phases :

1. **Point doré (`type: 'gold'`) :**
   - `dots[]` (fixes) ou `candidates[]` + `count` (apparition dynamique à `startsAtTurn` sur les intersections encore libres).
   - Un carré formé contenant au moins un point doré actif dans ses bornes (`isPointInSquare`) vaut **2 points** au lieu de 1 (`computeSquareScore`), et marque ce point doré comme capturé par le joueur pour l'objectif `capture`.
2. **Givre (`type: 'ice'`) :**
   - Les `dots[]` de givre sont initialisés à `'inactive'` et stockés dans `state.iceDots`.
   - Chaque fois qu'un carré est fermé et qu'il reste des points gelés, `pendingThawCount` est incrémenté (avec sélection manuelle possible par le joueur via `applyThaw`, ou dégel automatique après délai côté UI).
   - Pour l'IA (`chooseIceDotToThaw`) : si `iaLevel < 5`, dégel du point gelé le plus proche du centre du carré (`findClosestIceDot`) ; si `iaLevel >= 5`, évaluation stratégique (`scoreIceDotForPlayer`) pondérant les carrés potentiels autour de chaque point gelé.
   - Le dégel (`thawIceDot`) passe la cellule de `'inactive'` à `'empty'` et la retire de `iceDots`.
3. **Marée (`type: 'tide'`) :**
   - Paramètres : `everyTurns` (période de montée en tours), `warnTurns` (nombre de tours d'alerte avant submersion, défaut `1`), `startsAtTurn`.
   - Profondeur maximale : `getMaxTideLevel(nbRow, nbCol) = Math.max(0, Math.floor((Math.min(nbRow, nbCol) - 3) / 2))` (la marée s'arrête toujours en préservant un îlot central d'au moins 3×3).
   - Avancée (`resolveTideStep`) : la marée n'avance **pas** pendant un tour bonus (`!extraTurn`), et démarre lorsque le compteur atteint `startsAtTurn`. Pendant la fenêtre d'alerte (`turnsUntilNext <= warnTurns`), les points de la couronne courante `getCrownDots(nbRow, nbCol, tideLevel)` sont signalés en `warningDots`.
   - Lors de la submersion (`extinguishCrown`), chaque intersection de la couronne devient `'inactive'`, est ajoutée à `submergedDots`, et les pions joueurs déjà posés sur cette couronne sont mémorisés dans `submergedPlayerDots` tout en conservant les carrés déjà fermés.
4. **Pierres communes (`type: 'neutral'`) :**
   - Les `dots[]` sont placés à `'neutral'` dès le début (ou à `startsAtTurn`). Tout joueur peut les utiliser pour compléter ses carrés, garantissant une symétrie stricte (vérifiée par tournoi 30 parties bot vs bot à 50 % / 50 %).

### 3.5 Pipeline `applyMove` et déclencheurs de fin de partie

À chaque coup légal, `applyMove(state, move, elapsedMs, options)` exécute la séquence pure immuable suivante :

1. `assertLegalMove(state, move)` : vérifie que la partie n'est pas finie, que le point est dans les bornes et vaut `'empty'`.
2. Pose du pion (`setCell`) et détection des nouveaux carrés (`detectNewSquares`).
3. Calcul du tour suivant (`resolveTurnState`), du dégel éventuel (`determineGridAndIce`), de l'étape de marée (`resolveTideStep`), des nouveaux points dorés (`updateGoldDotsAtTurn`) et du compteur de double-carrés (`updateDoubleMoves`).
4. Mise à jour des scores, incrémentation de `movesCount` (comptant exclusivement les coups de `player1` pour les contraintes de coups) et évaluation de fin de partie (`evaluateGameOver`).

L'ordre de priorité d'évaluation dans `evaluateGameOver` (`evaluator.ts` + `triggers.ts`) est strict :

1. **`fatReached` :** En mode `'fat'` (`mode === 'fat' || victoryCondition === 'fat'`), premier joueur atteignant `FAT_SQUARES_TO_WIN = 3` (ou le seuil configuré si `totalPoint` spécifique).
2. **`capture` :** Premier joueur capturant `goldCount` points dorés (`checkCaptureTrigger`).
3. **`shape` :** Premier joueur atteignant `count` carrés de forme imposée (`'tilted'` ou `'size3'`) ET `scores >= totalPointReq`.
4. **`doubleSquare` :** Premier joueur réalisant `count` coups ayant formé ≥ 2 carrés simultanés.
5. **`survive` :** Si `scores.player2 > 0`, défaite immédiate (`opponentScored`) ; si `movesCount >= survive.turns` sans concéder de carré, victoire (`targetScoreReached`).
6. **`noConcede` :** Défaite immédiate si `scores.player2 > 0` (`opponentScored`).
7. **`totalPoint` :** Premier joueur atteignant `scores >= config.totalPoint` (`targetScoreReached`).
8. **`movesExhausted` / `timeExhausted` :** Si `movesCount >= config.coups` ou `elapsedMs >= config.totalTime * 1000`, arbitrage par `resolveWinner`.
9. **`gridFull` / `noPotentialSquares` :** Plus aucune case `'empty'`, ou aucun joueur ne peut plus mathématiquement fermer un nouveau carré (`canAnyPlayerFormSquare`), suivi de `resolveWinner` (comparaison des scores, égalité = défaite en Aventure ou nul en Arène/Salon).

### 3.6 Calcul des étoiles (`computeStars`)

Si `!result.isVictory`, retourne `0`. Sinon, en l'absence de `config.stars`, retourne `1`. Avec `config.stars = { metric, two, three }` :

- **`metric: 'moves'` ou `'seconds'`** (ordre décroissant, `three < two`) : `val <= three` → **3★** ; `val <= two` → **2★** ; sinon **1★**.
- **`metric: 'margin'`** (écart `player1 - player2`, ordre croissant, `three > two`) : `val >= three` → **3★** ; `val >= two` → **2★** ; sinon **1★**.
- **Plafonnement bonus (`starsRequireNoBonus`) :** Si le niveau impose `bonusPolicy.starsRequireNoBonus === true` et qu'au moins un bonus a été consommé (`bonusUsed.length > 0`), le score final est plafonné via `Math.min(rawStars, 2)`.

---

## 4. Intelligence Artificielle, Indices, Solveur & Validation de Niveaux

### 4.1 Matrice des 8 paliers d'IA (`resolveAiProfile`)

Le niveau `iaLevel` (entier `0..8`) est résolu dans `packages/game-core/src/ai/profiles.ts` vers 8 profils figés (`0` et `1` pointent tous deux vers `beginner`) :

| `iaLevel` | Profil (`AiProfileKey`) | Attaque (`attackRate`) | Défense (`defenseRate`) | Stratégie de construction | Poids aléatoire | Fourchettes (`allowForks`) | Combos (`allowCombos`) | Anti-frustration (`isExtraTurn` ÷ 2) | Biais perception |
| :-------: | :---------------------- | :--------------------: | :---------------------: | :------------------------ | :-------------: | :------------------------: | :--------------------: | :----------------------------------: | :--------------: |
| **0 / 1** | `beginner`              |          20 %          |           0 %           | `random`                  |      100 %      |            Non             |          Non           |                 Oui                  |       Non        |
|   **2**   | `beginner-easy`         |          50 %          |          25 %           | `simple-alignment`        |      70 %       |            Non             |          Non           |                 Oui                  |       Non        |
|   **3**   | `easy-beginner`         |          70 %          |          40 %           | `simple-alignment`        |      50 %       |            Non             |          Non           |                 Oui                  |       Non        |
|   **4**   | `easy`                  |          85 %          |          60 %           | `small-adjacent`          |      30 %       |            Non             |          Non           |                 Oui                  |       Oui        |
|   **5**   | `easy-moyen`            |          95 %          |          75 %           | `active-and-sabotage`     |      25 %       |            Non             |          Non           |                 Non                  |       Oui        |
|   **6**   | `moyen`                 |         100 %          |          85 %           | `active-and-sabotage`     |      20 %       |    Oui (petits carrés)     |          Non           |                 Non                  |       Oui        |
|   **7**   | `moyen-hard`            |         100 %          |          95 %           | `active-and-sabotage`     |      15 %       |    Oui (toutes tailles)    |          Oui           |                 Non                  |       Non        |
|   **8**   | `hard`                  |         100 %          |          100 %          | `active-and-sabotage`     |       0 %       |    Oui (toutes tailles)    |          Oui           |                 Non                  |       Non        |

### 4.2 Styles de jeu (`applyAiStyle`)

Chaque niveau peut moduler le profil de base par un style (`aiStyle` dans `LevelConfig`) borné à $[0, 1]$ :

- **`balanced` (défaut) :** Taux inchangés.
- **`racer` :** $+10\text{ pts}$ d'attaque, $-10\text{ pts}$ de défense.
- **`blocker` :** $-10\text{ pts}$ d'attaque, $+15\text{ pts}$ de défense.

### 4.3 Chaîne décisionnelle de `chooseMove`

À chaque tour de l'IA, `createMoveContext` scanne tous les carrés potentiels (`scanGridSquares`, incluant les carrés inclinés si autorisés), identifie les points dorés actifs et les points menacés par la marée (`warningDots`). Puis `searchTacticalMove` exécute la cascade suivante :

1. **Attaque (`tryAttack`) :** Cherche les coups fermant un carré immédiatement (`findWinningMoves`). Si `isAntiFrustrationActive` et `isExtraTurn`, le taux d'attaque effectif est divisé par 2. En cas de succès du jet aléatoire (`RandomPort`), joue en priorité les combos/doubles ou les points dorés (si `shouldAiPrioritizeGold`). En cas d'échec du jet, exclut ces coups gagnants du pool de repli (`filterOutMissedMoves`) pour garantir la fidélité statistique des taux.
2. **Défense (`tryDefense`) :** Cherche les menaces adverses à 3 sommets sur 4 (`findDefenseThreats`). Si `hasPerceptionBias`, trie les menaces par taille croissante de carré (les petits carrés sont défendus en premier). En cas d'échec du jet de défense, exclut les cases de défense du repli.
3. **Fourchette (`tryFork`) :** Si `allowForks`, identifie les coups créant simultanément deux menaces sur le tour suivant (`findForkMoves`, restreints aux petits carrés si `forksSmallSquaresOnly`).
4. **Construction (`tryConstruction`) :** Applique la stratégie du profil (`simple-alignment`, `small-adjacent` ou `active-and-sabotage`), avec priorité éventuelle sur les zones hors marée imminente (`shouldAiPrioritizeTide`).
5. **Repli sûr :** Sélectionne un coup parmi `safeLegal` (coups légaux ne concédant ni ne ratant les cibles exclues).

Côté interface, l'IA respecte un délai simulé de réflexion (`AI_THINKING_MIN_DELAY_MS = 600 ms` à `AI_THINKING_MAX_DELAY_MS = 1200 ms`, ou `500 ms` en tour bonus) et rend son coup lisible via une brève apparition du point (mise à l'échelle `0 → 1`, `AI_POINT_APPEAR_DURATION_MS = 150 ms`) en plus de l'anneau du dernier coup IA (`drawLastAiMove`). Restent **strictement interdits** côté IA : son, vibration, bandeau, indicateur de combo, libellés tactiques et confettis.

### 4.4 Régulation adaptative silencieuse (`computeAdaptiveTuning` — ADR 0006)

Pour prévenir les abandons sans briser l'immersion, `packages/game-core/src/ai/adaptive.ts` calcule un ajustement gradué en fonction du nombre d'échecs consécutifs sur le niveau (`failStreak`, stocké dans `fourandsquare_adventure_stats_v1`) et du seuil `adaptiveStart` (défaut `2` ; abaissé à `1` sur les pics de tension Lvl 6 et Lvl 9) :

| Échecs consécutifs (avec `adaptiveStart = 2`) |   `attackDelta`   |  `defenseDelta`   | `hintAfterMs` |
| :-------------------------------------------: | :---------------: | :---------------: | :-----------: |
|                  **0 ou 1**                   |        `0`        |        `0`        |    `null`     |
|               **2 (palier 1)**                | `-0.03` (−3 pts)  | `-0.05` (−5 pts)  |    `null`     |
|               **3 (palier 2)**                | `-0.05` (−5 pts)  | `-0.10` (−10 pts) |    `null`     |
|               **4 (palier 3)**                | `-0.08` (−8 pts)  | `-0.15` (−15 pts) |   `6000 ms`   |
|               **5+ (palier 4)**               | `-0.10` (−10 pts) | `-0.20` (−20 pts) |   `6000 ms`   |

**Invariant de plancher :** Les taux effectifs de l'IA ne peuvent jamais descendre en dessous des taux de base du palier immédiatement inférieur (`getFloorRates`). La régulation est totalement désactivée sur les niveaux solo (`only: true`) et les niveaux tutoriels. Aucune bannière n'avertit le joueur ; au palier 3+, un anneau discret (`intent: 'best'`) apparaît après 6 s d'inactivité.

### 4.5 Indices (`getHint`) et aides visuelles (`getVisualAids`)

`getHint(state, player, intent)` résout 6 intentions tactiques : `'complete'` (fermer un carré), `'block'` (contrer l'adversaire), `'fork'` (créer une fourchette), `'chain'` (enchaîner un combo), `'build'` (meilleur carré en construction près du centre) et `'best'` (appel déterministe à `chooseMove` avec `AI_PROFILE_HARD`).  
`getVisualAids` calcule les segments/carrés d'aide affichés sur le plateau pour les niveaux d'initiation (1 à 5).

### 4.6 Solveur, validateur v2 et calibration des niveaux

- **Solveur de puzzles (`packages/game-core/src/tools/solver/`) :** Combine `optimalSolver` (recherche exacte de la séquence minimale de coups `optimum` et décompte des solutions optimales `optimalCount`), `greedySolver` (stratégie gloutonne `greedyMoves`), `blockingSolver` (puzzles `noConcede`) et `targetEvaluator`.
- **Validateur formel (`packages/game-core/src/tools/validator/`) :** Exécuté automatiquement dans `pnpm test` sur l'ensemble des 72 niveaux JSON. Vérifie :
  - Règles de base (`rulesBasic.ts`) : `minPoints` théorique minimal pour former $N$ carrés, `movesCeiling`, présence explicite d'un `iaLevel >= 3` si `!only`, cohérence des seuils `stars` avec `totalTime`, `coups` et `margin`.
  - Règles v2 (`rulesV2.ts`, `rulesV2Dots.ts`, `rulesV2Advanced.ts`) : `pointsInGrid`, absence de chevauchement (`dotsOverlap`), `pureForbidsGifted`, `tideReachability`, et `optimum < greedyMoves` sur les puzzles.
- **Calibration 3 profils & courbe de Zuma :** Les scripts `sim`, `sim:adaptive` et `levels:report` simulent des centaines de parties contre 3 profils humains synthétiques (`beginner-easy` novice, `easy-moyen` occasionnel, `moyen-hard` expert) afin de vérifier l'alternance rythmique (`rest`, `rise`, `peak`, `puzzle`, `boss`) et que chaque Boss soit bien le pic de difficulté de son chapitre.

---

## 5. Mode Aventure (72 Niveaux, 8 Chapitres)

### 5.1 Organisation des 8 chapitres et portails

L'Aventure s'étend sur **8 chapitres** totalisant **72 niveaux** (`chapter-1.json` à `chapter-8.json`). Les chapitres 1 à 3 constituent le socle historique R1 (22 niveaux) et les chapitres 4 à 8 introduisent les mécaniques avancées R2 (10 niveaux par chapitre, numérotés 23 à 72).

| Chapitre | Titre FR                    | Niveaux | Thématique & Mécaniques                                                         |  Paliers IA   | Déverrouillage Portail       | Coffre Chapitre                |
| :------: | :-------------------------- | :-----: | :------------------------------------------------------------------------------ | :-----------: | :--------------------------- | :----------------------------- |
|  **1**   | _L'Éveil des Carrés_        |   1–6   | Découverte, tutoriels, 1er duel, obstacle, mini-boss FAT                        |  Solo / IA 3  | Débloqué dès le départ       | 24★ → 150 pièces + `hint`      |
|  **2**   | _L'Épreuve du Stratège_     |  7–12   | Coups contraints, chrono 60 s, chrono 10 s/tour, puzzle                         | Solo / IA 3–5 | **9★** ou **500 pièces**     | 24★ → 150 pièces + `undo`      |
|  **3**   | _La Traversée des Éléments_ |  13–22  | Fourchette, point doré, chrono 8 s/tour, grands carrés, Boss 9×9                | Solo / IA 4–6 | **20★** ou **800 pièces**    | 24★ → 150 pièces + `hourglass` |
|  **4**   | _Le Comptoir du Stratège_   |  23–32  | Boutique, bonus (`hint`, `undo`, `hourglass`), points dorés, objectif `capture` | Solo / IA 4–6 | **38★** ou **1 100 pièces**  | 24★ → 150 pièces + `lock`      |
|  **5**   | _Les Terres de Givre_       |  33–42  | Modificateur `ice` (dégel stratégique), bonus `lock`, puzzle double menace      | Solo / IA 3–6 | **56★** ou **1 500 pièces**  | 24★ → 150 pièces + `replay`    |
|  **6**   | _La Marée Montante_         |  43–52  | Modificateur `tide` (couronnes submergées), objectif `survive`, bonus `replay`  | Solo / IA 4–7 | **74★** ou **1 900 pièces**  | 24★ → 150 pièces + `hint`      |
|  **7**   | _Les Terres Partagées_      |  53–62  | Pierres communes `neutral`, carrés inclinés (`tilted`), `size3`, `doubleSquare` | Solo / IA 5–7 | **92★** ou **2 300 pièces**  | 24★ → 150 pièces + `undo`      |
|  **8**   | _Le Sommet des Maîtres_     |  63–72  | Combinaisons multi-modificateurs, épreuve pure L70, Boss phasé 3 phases L72     | Solo / IA 5–8 | **110★** ou **2 800 pièces** | 24★ → 150 pièces + `hourglass` |

_(Un seuil provisoire pour un Chapitre 9 éventuel est défini à `128★` / `3 400 pièces` dans `chapterUnlockConfig.ts`.)_

### 5.2 Navigation carte, affichage progressif et décors

- **Tracé sinusoïdal (`nodePositions.ts`) :** Les nœuds de niveaux sont espacés verticalement de `MAP_NODE_STEP_Y = 88 px` avec une oscillation horizontale d'amplitude `MAP_AMPLITUDE_PERCENT = 26 %` sur un cycle de `MAP_CYCLE_LENGTH = 5` nœuds.
- **Visibilité progressive (`computeVisibleChapters`) :** Seuls les chapitres `1 .. highestActiveIndex + 1` sont rendus sur la carte afin de préserver la lisibilité et la surprise. Lorsque des chapitres restent masqués, **`MapCloudHorizon`** affiche un voile nuageux animé indiquant `+N chapitres à découvrir` et le numéro du prochain palier.
- **Décors Lottie (`decorSlotsData.ts`, `ChapterDecorPlayer`) :** Chaque chapitre embarque des animations JSON issues de _Noto Animated Emoji_ (4 slots par chapitre sur les chapitres 3 à 8, 2 sur les chapitres 1 et 2), chargées paresseusement uniquement sur la carte (`adventure.spec.ts` vérifie qu'aucun chunk Lottie n'est téléchargé hors carte).
- **Persistance du scroll & FAB d'ancrage :** La position verticale de la carte est sauvegardée dans `fas_map_scroll_y`. Un bouton flottant (`MapAnchorFab`) apparaît dès que le niveau actif sort du viewport pour recentrer la carte en un tap.

### 5.3 Règles transversales de partie, tutoriels et premier lancement

- **Premier lancement (`FirstLaunchSplashScreen`) :** Au premier démarrage (`!firstLaunchDone` dans `fas_tutorial_v1`), écran splash de 2,5 s (ou tap immédiat) enchaînant vers l'invite PWA éventuelle ou le niveau 1.
- **Consommation de vies (`consumesLife`) :** Niveaux 1 à 5 gratuits (`consumesLife: false`) ; à partir du niveau 6, toute défaite ou abandon consomme 1 vie (avec boîte de confirmation « Abandonner ? -1 vie »).
- **Aides visuelles (`showAids`) :** Activées sur les niveaux 1 à 5 (`showAids: true`), puis désactivées à partir du niveau 6.
- **Onboarding par l'action, Coach & Product Tours :**
  - **Niveau 1 guidé (`useGuidedStages` / `chapter-1.json`) :** 3 étapes sur le même plateau (`transition ≤ 400 ms`) avec `preList` et `allowedCells` (3 coins puis 1 case jouable, 2 coins puis 2 cases jouables, grille libre 4×4). Un tap hors cible déclenche un tremblement court (`GUIDED_REFUSED_SHAKE_MS = 180 ms`) et fait pulser les cases valides (`pulsingCells`); après `GUIDED_REFUSED_BUBBLE_THRESHOLD = 2` refus consécutifs, la bulle du coach apparaît immédiatement.
  - **Adversaire visible & objectif en jeu :** au niveau 2 (1re ouverture, mémorisé dans `seenIntroKeys`), carte « Toi contre Rouge » (`OPPONENT_INTRO_DURATION_MS = 1500 ms`, tap = passer, chronos/saisie suspendus) avec avatars DiceBear locaux (`cobalt`/`coral`), pastilles de tour actives (`TurnPillsBar` basé sur `PlayerScorePill`) et bulles « À lui de jouer » / « À toi ! ». Composant `ObjectiveProgress` piloté par registre (rangée de carrés ≤ 6, écart `maxSquares`, jauge de contrainte, icône + compteur) avec `aria-label` issu de `describeObjectiveShort`.
  - **Coach & Détecteurs tactiques (`game-core` / `adventureConfig.ts`) :** anneau d'indice après `COACH_IDLE_DEFAULT_MS = 1500 ms` et bulle après `COACH_BUBBLE_DEFAULT_MS = 3500 ms`. Détection pure des coups sans progrès (`isProgressMove`, seuil `aimlessMovesThreshold = 3` sur les niveaux `1..5`) déclenchant immédiatement anneau + bulle, et libellés tactiques humains (`classifyTacticalMove` → « Bloqué ! » dès niveau 4, « Double menace ! » dès niveau 14, priorité `combo > fork > block`, plus Salon local/solo) avec bulle pédagogique à la 1re occurrence (`seenIntroKeys`).
  - Visites guidées Driver.js (`toursConfig.ts`, stockage `fourandsquare:tour:v1`) : le déclenchement automatique de `level1-onboarding-v1` est désactivé (apprentissage par l'action ; le code et la réinitialisation depuis Paramètres restent intacts). Le tour `shop-unlock-v1` (après victoire niveau 17) reste inchangé.

### 5.4 Entrée de grille, séquence de fin de partie et fin d'aventure

- **Animations d'entrée de grille (`pickEntrance`) :** 6 animations CSS GPU pures (`zoom`, `bounce`, `swirl`, `pop`, `slideUp`, `flip`) sélectionnées aléatoirement via `RandomPort` sans répétition consécutive, durée maximale `ENTRANCE_MAX_DURATION_MS = 450 ms`. La saisie tactile et les chronomètres sont suspendus jusqu'à la fin de l'animation.
- **Séquence de fin de partie 3 temps (`useResultSequence`, `sequenceConfig.ts`) :**
  1. `illuminate` (`700 ms`) : remplissage progressif des carrés gagnants sur le Canvas (`shadowBlur = 0`).
  2. `celebrate` (`2900 ms`) : ouverture de la modale résultat (`victoryModal` puis étoiles révélées à `1500 ms`, espacées de `400 ms` avec pitch ascendant), compteurs XP/pièces animés sur `900 ms`, confettis sur victoire.
  3. `flight` & `pawn` (`600 ms` vol des jetons par Web Animations API vers la barre supérieure + `700 ms` déplacement interpolé du pion sur la carte lors d'une première victoire, suivi après `750 ms` de l'ouverture automatique du niveau suivant).
  - Un tap utilisateur court-circuite immédiatement la phase en cours ; sous `prefers-reduced-motion: reduce`, toutes les durées tombent à `0 ms`.
- **Fin de l'aventure :** Après complétion du niveau 72 (`isLastLevelCompleted`), affichage de `ComingSoonBanner` (« Tu es allé au bout ! ») avec action pour rejouer un chapitre.

---

## 6. Économie, Bonus Tactiques & Boutique « Le Comptoir »

### 6.1 Économie locale (`modules/economy`)

L'état économique est persisté dans `fourandsquare_economy_v1` (schéma v2 avec migration automatique depuis v1).

- **Vies (`MAX_LIVES = 5`, `INITIAL_LIVES = 5`) :** Régénération mathématique passive de 1 vie toutes les `LIFE_REGEN_MINUTES = 5` minutes (`300 000 ms`) calculée via `lastLifeLostTimestamp` et `ClockPort` (ADR 0004).
- **XP :** Sur victoire (1re complétion ou amélioration), gain de `XP_PER_LEVEL_FACTOR × numéroNiveau` (`10 × niveau`, soit de 10 XP au N1 jusqu'à 720 XP au N72).
- **Pièces (`rewardsConfig.json`, `rewardService.ts`) :**
  - Base par étoiles obtenues : **1★ = 20 pièces**, **2★ = 30 pièces**, **3★ = 45 pièces**.
  - Multiplicateur selon le `pacing` du niveau : `rest`/`rise`/`puzzle` = `×1.0`, **`peak` = `×1.5`**, **`boss` = `×2.0`**.
  - En cas de rejeu d'un niveau déjà validé avec un score d'étoiles ≤ au meilleur score déjà acquis, les gains sont pondérés par **`replayRatio = 0.25`** (et seules les étoiles supplémentaires éventuelles donnent la différence).
  - **Idempotence :** Chaque récompense de tentative est enregistrée avec son `attemptId` dans `claimedAttemptIds` afin d'empêcher tout double crédit.
- **Coffres de chapitre (`chapterChest`) :** Débloqués à **`24★` sur 30★** par chapitre (`claimedChests`), octroyant **+150 pièces** et **1 bonus gratuit** (selon table `chapterBonuses` : Ch1 `hint`, Ch2 `undo`, Ch3 `hourglass`, Ch4 `lock`, Ch5 `replay`, Ch6 `hint`, Ch7 `undo`, Ch8 `hourglass`).
- **Série de victoires (`winStreak`) :** Incrémentée sur chaque victoire, remise à zéro sur défaite/abandon.

### 6.2 Moteur des 5 bonus tactiques (`game-core/bonuses` + UI Aventure)

| Bonus (`BonusId`)           | Icône       | Effet exact dans `executeBonus`                                                                                                                                   | Conditions / Restrictions                                               |
| :-------------------------- | :---------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| **`hint`** _(Loupe)_        | `Search`    | Calcule le meilleur coup via `getHint(gameState, 'player1', 'best')` et affiche un anneau clignotant sur le Canvas. Ne consomme pas le tour.                      | Tour du joueur actif, partie non terminée.                              |
| **`undo`** _(Retour)_       | `Undo`      | Dépile `bonusState.history` jusqu'au dernier état où `activePlayer === 'player1'`, en préservant `elapsedMs` courant.                                             | `history.length > 0`, partie non terminée.                              |
| **`hourglass`** _(Sablier)_ | `Hourglass` | Ajoute **+10 secondes** (`addedTimeSeconds + 10`) sur les niveaux à chrono global (`totalTime > 0`) ou désactive le chrono par tour (`turnTimerDisabled = true`). | Partie non terminée.                                                    |
| **`lock`** _(Verrou)_       | `Lock`      | Pose un obstacle `'inactive'` sur une intersection `'empty'` choisie par le joueur (confirmation en 2 temps) et réévalue `evaluateGameOver`.                      | Cible `'empty'` valide, ne ferme pas immédiatement la partie en erreur. |
| **`replay`** _(Rejeu)_      | `Replay`    | Active `replayActive = true` : le prochain coup du joueur 1 lui octroie automatiquement un tour supplémentaire même sans carré fermé.                             | `replayActive` non déjà actif, tour de `player1`.                       |

**Règles d'équipement et de progression :**

- **Déverrouillage :** Avant le niveau 18 (`!isShopUnlocked && level.number < 18`), les bonus sont masqués sur la modale d'objectif et en partie.
- **2 slots par partie (`slots: [slot0, slot1]`) :** Configurés avant lancement dans `LevelModal` via `BonusPickerModal`, filtrés par `config.bonusPolicy.allowed`.
- **Épreuves pures :** Un niveau avec `bonusPolicy: { allowed: 'none', pure: true }` (ex. Niveau 70) interdit tout bonus.
- **Dotations d'introduction (`gifted`) :** Créditées une seule fois (`giftedLevelsCredited`) et pré-équipées lors des niveaux d'introduction : N23 (`hint ×3`), N25 (`undo ×2`), N27 (`hourglass ×2`), N35 (`lock ×2`), N44 (`replay ×2`).
- **Filet de sécurité :** Offre d'un bonus de soutien après 3 défaites consécutives lorsque l'inventaire est éligible (`pityBonusOffer`).

### 6.3 Boutique « Le Comptoir » (`/shop`)

- **Déverrouillage :** Dès la victoire du **niveau 17** (`SHOP_UNLOCK_PREVIOUS_LEVEL = 17`) ou l'accès au **niveau 18** (`SHOP_UNLOCK_LEVEL = 18`). Avant ce seuil, `/shop` affiche `ShopLockedView` ; après, l'accès se fait par l'onglet Boutique de la navigation inférieure, la carte ou la modale de défaite (« Il te manque un bonus ? »).
- **Catalogue déclaratif (`shopCatalog.json`, 12 articles) :**

| ID article         | Type              | Contenu                                   | Coût (pièces) | Remise |
| :----------------- | :---------------- | :---------------------------------------- | :-----------: | :----: |
| `bonus_hint`       | Unitaire          | 1 × Loupe (`hint`)                        |      40       |   —    |
| `bonus_undo`       | Unitaire          | 1 × Retour (`undo`)                       |      50       |   —    |
| `bonus_hourglass`  | Unitaire          | 1 × Sablier (`hourglass`)                 |      50       |   —    |
| `bonus_lock`       | Unitaire          | 1 × Verrou (`lock`)                       |      70       |   —    |
| `bonus_replay`     | Unitaire          | 1 × Rejeu (`replay`)                      |      90       |   —    |
| `pack_hint_3`      | Pack Stratège ×3  | 3 × Loupe (`hint`)                        |      102      | −15 %  |
| `pack_undo_3`      | Pack Stratège ×3  | 3 × Retour (`undo`)                       |      127      | −15 %  |
| `pack_hourglass_3` | Pack Stratège ×3  | 3 × Sablier (`hourglass`)                 |      127      | −15 %  |
| `pack_lock_3`      | Pack Stratège ×3  | 3 × Verrou (`lock`)                       |      178      | −15 %  |
| `pack_replay_3`    | Pack Stratège ×3  | 3 × Rejeu (`replay`)                      |      229      | −15 %  |
| `life_single`      | Vie               | +1 Vie (bloqué si vies = 5)               |      80       |   —    |
| `life_full`        | Recharge complète | Remplissage à 5 Vies (bloqué si vies = 5) |      200      |   —    |

- **Ergonomie d'achat :** Bandeau « Mon Sac » (`ShopInventoryStrip`), bascule `×1` / `Pack Stratège ×3 (−15 %)`, boutons tactiles avec **confirmation inline en 2 clics** dotés d'une barre de progression décroissante de `3,5 s` (`useInlineConfirm`), feedback sonore `star` et particules flottantes.

---

## 7. Mode Arène « Contre un Ami »

### 7.1 Déblocage et profil Arène

- **Condition d'accès :** Fin du Chapitre 3 (**Niveau 22** complété, `ONLINE_UNLOCK_LEVEL = 22`) ou atteinte de **`ONLINE_UNLOCK_XP = 2530 XP`**.
- **Enregistrement & Coffre de bienvenue :** À la première visite sur `/arena`, le joueur saisit un pseudo (`2..20` caractères) et choisit un avatar DiceBear `thumbs` généré localement en SVG (`avatarSeed`). L'inscription crée son profil serveur dans `arena_players`, synchronise de manière unique son solde de pièces/XP hors-ligne et crédite le **coffre de bienvenue (`ARENA_WELCOME_CHEST_COINS = +400 pièces`)**.

### 7.2 Paliers de mise et règlement (`game-core/arena/config.ts`, `settlement.ts`)

| Palier (`ArenaStakeTierId`)    | Mise (`stake`) | Pot total (`pot`) | Prérequis XP (`minXp`) | Facteur XP Victoire | Facteur XP Défaite | Facteur XP Nul |
| :----------------------------- | :------------: | :---------------: | :--------------------: | :-----------------: | :----------------: | :------------: |
| **`friendly`** _(Amical)_      |       0        |         0         |           0            |    `10 × score`     |    `5 × score`     |  `5 × score`   |
| **`discovery`** _(Découverte)_ |       25       |        50         |           0            |    `50 × score`     |    `10 × score`    |  `25 × score`  |
| **`classic`** _(Classique)_    |      200       |        400        |           0            |    `50 × score`     |    `10 × score`    |  `25 × score`  |
| **`elite`** _(Élite)_          |     1 000      |       2 000       |        1 000 XP        |    `75 × score`     |    `15 × score`    |  `25 × score`  |

_(En cas d'égalité avec mise, chaque joueur reçoit le remboursement de sa mise `stake`.)_

### 7.3 Cycle de vie d'un salon privé et règles de partie

1. **Création en 2 étapes (`create_room`) :**
   - Étape 1 (Règles) : taille de grille `5 | 6 | 8` (défaut `6`), chrono par tour `10 | 15 | 20 s` (défaut `15 s`), score cible `0 (grille pleine) | 3 | 5 | 10` (défaut `0`).
   - Étape 2 (Mise) : sélection du palier, verrouillage atomique de la mise de l'hôte en escrow (`stake_lock`).
   - Génération d'un code à **4 caractères** sans ambiguïté visuelle (`ARENA_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'`, excluant `0, O, 1, I, L`) et partage de lien direct `?join=CODE`.
   - Annulation possible avant arrivée d'un invité (`cancel_room`), avec remboursement intégral immédiat (`stake_refund`).
2. **Jonction & Phase Pré-Match « Prêt » (`join_room`, `set_ready`) :**
   - L'invité prévisualise la salle (`preview_room` : hôte, règles, mise requise), rejoint (`join_room`) en verrouillant sa propre mise, et le salon passe en statut `'ready'`.
   - Écran Face-à-face (`ArenaReadyDuelView`) : les deux joueurs confirment « Prêt » (`arena_set_ready_tx`) avant le démarrage du premier chronomètre (`status = 'playing'`).
3. **Partie en temps réel & tolérances (`ADR 0008`) :**
   - **HUD « Vous » en premier :** `ArenaScoreHud` et `ArenaResultDialog` affichent toujours le joueur local (`myRole`) à gauche tout en conservant la couleur attribuée à chaque camp (`player1` / `player2`).
   - **Chrono synchronisé :** Le client calcule un décalage `serverOffsetMs` à partir de `serverNow` renvoyé par l'API pour afficher un décompte fidèle à `turn_deadline_at`.
   - **Timeouts consécutifs (`ARENA_MAX_CONSECUTIVE_TIMEOUTS = 3`) :** Si un joueur laisse expirer son tour (`claim_timeout`), un coup par défaut / passage de tour incrémente son compteur ; au **3e timeout consécutif**, il est déclaré forfait (`forfeitTimeout`) et le pot est versé à l'adversaire. Un coup joué à temps remet son compteur de timeouts à `0`.
   - **Présence & reconnexion :** Heartbeat toutes les `5 s` ; absence détectée après `12 s` déclenchant une fenêtre de grâce de **`ARENA_RECONNECT_GRACE_SECONDS = 20 s`** (`disconnected_player`, `disconnect_deadline_at`) avant forfait `forfeitDisconnect`. Resynchronisation automatique sur `visibilitychange` et événement réseau `online`.
   - **Idempotence & Concurrence :** Chaque coup porte un `clientMoveId` unique et vérifie `state_version` en transaction SQL.
4. **Chat rapide fermé :**
   - Liste fermée de **10 messages bilingues** (`hello`, `good_luck`, `thanks`, `well_played`, `oops`, `good_game`, `bye`, `play_again`, `yes`, `faster`).
   - Anti-spam : cooldown de `ARENA_CHAT_COOLDOWN_MS = 3000 ms`, durée d'affichage de bulle `ARENA_CHAT_BUBBLE_MS = 2500 ms` sous la pilule du joueur (ou directement dans la modale de fin de partie), et bouton muet persisté localement (`mutedOpponent`).
5. **Revanche instantanée (`request_rematch`) :**
   - Les deux joueurs peuvent demander la revanche depuis `ArenaResultDialog` (`rematch_host_ready` / `rematch_guest_ready`) ; dès accord mutuel, un nouveau salon identique est créé atomiquement (`rematch_room_code`) si les soldes couvrent la mise.

---

## 8. Mode Salon Libre & Mode Saison

### 8.1 Mode Salon Libre (`/lounge`)

Module autonome (`modules/salon`) sans aucun coût en vies ni en pièces, conçu pour le jeu libre hors-ligne :

- **Types de rencontre (`SALON_MATCH_TYPES`) :**
  - **Local 2 joueurs (`local`) :** 3 variantes (`normal`, `chronoTurn` avec chrono configurable `5 / 10 / 15 / 20 / 30 s`, défaut `10 s` ; `fat` premier à `3` carrés).
  - **Solo vs IA (`ai`) :** 4 paliers sélectionnables (`beginner`, `easy`, `moyen`, `hard`) avec chrono optionnel.
- **Paramètres :** Taille de grille `4×4`, `5×5` (défaut), `6×6` ou `7×7` ; score cible libre (`null`) ou `3 / 5 / 8 / 10` ; personnalisation des noms J1/J2 (max `16` caractères, persistés dans `fourandsquare:salon:v1`).
- **Interface en partie :** Tiroir de configuration à chaud (`SalonConfigDrawer` via `SwipeableDrawer`), confirmation avant réinitialisation (`SalonResetConfirmDialog`), HUD dédié (`SalonScoreHud`, `PlayerScorePill`, `ScoreBurstParticles`) et boîte de fin de partie avec revanche rapide.

### 8.2 Mode Saison (`/season`) et Roadmap

- **Statut R1/R2 :** L'écran `SeasonScreen` est implémenté à titre préparatoire (accessible uniquement sous `/dev/season` en mode `DEV`) ; en production, la route `/season` redirige vers `/`.
- **Éléments différés à la roadmap ultérieure :** Matchmaking classé et classements Saison (`rank_points` déjà prévu en base dans `arena_players`), FAS TV (replays/spectateur), Missions, Cadeau du jour, Coffre d'étoiles quotidien et publicités récompensées.

### 8.3 Défi du jour v2 (`#/daily` — ADR 0017)

- **Pool déterministe v2 (`dailyPuzzles.v2.json`) :** `version: 2`, `epochUtc: '2026-12-28'`, 182 grilles (`d2-001` à `d2-182`), zéro collision avec les anciens identifiants `daily-xxx`. Rebouclage après le jour 182 strictement sur le palier 5 (jours 113–182).
- **10 familles de défis (`DAILY_FAMILIES`) :** `classicTight`, `wideVision` (`squareSizes.min = 2`), `maze` (`inactiveDots`), `anchor` (`pointToHit`), `doubleStrike` (`doubleSquare`), `goldRush` (`gold`), `aimBig` (`squareSizes.points`), `thaw` (`ice`), `sharedStones` (`neutral`), `diagonal` (`allowTilted` + `shape: tilted`).
- **Calendrier par paliers (`DAILY_FAMILY_TIERS`) :** palier 1 (j. 1–28), palier 2 (j. 29–56 : +`goldRush`, `aimBig`), palier 3 (j. 57–84 : +`thaw`), palier 4 (j. 85–112 : +`sharedStones`, `diagonal`), palier 5 (j. 113–182 : toutes familles + 1 défi combiné compatible/semaine). Aucune répétition sur 2 jours consécutifs ; chaque famille disponible au moins une fois tous les 10 jours.
- **Difficulté constante (`DAILY_DIFFICULTY_CONFIG`) :** grilles `6×6`/`7×7`, optimum `4–5`, marge `1`, `≤ 2` solutions optimales, échec du glouton garanti, `≥ 2` leurres, coup de préparation requis (hors `doubleStrike`), solution d'exemple rejouée au moteur réel, `botSolveRate ∈ [10 %, 25 %]` (bot bruité, `N = 200`), médianes de difficulté par famille à `±10 %` de la médiane globale.
- **Pédagogie & coup de pouce :** `DailyPlayHeader` via `describeObjective` + ligne de règle ; carte de règle illustrée en Canvas 3×3 (`DailyFamilyMiniCanvas`, thème clair/sombre) à la première rencontre (`seenFamilies`) puis bulle coach ; pastille « Nouvelle règle » le jour de découverte ; bouton discret « Coup de pouce » après `4` échecs (révèle le 1er coup optimal, plafonne la victoire à `1★`, série maintenue, enregistré dans l'historique et le texte de partage).
- **Télémétrie production :** colonnes nullables `puzzle_id`, `family`, `hint_used` sur `daily_results` et vue `daily_difficulty_report` (`service_role` seul). Cible indicative : taux de réussite quotidien `35–60 %`, sans famille durablement hors bande.

---

## 9. Interface Applicative, Rendu Canvas 2D, Audio, Haptics & Performances

### 9.1 Plan de routage (`AppRouter` — `HashRouter`)

| Route                                                  | Composant / Redirection                       | Rôle                                                                                         |
| :----------------------------------------------------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------- |
| `/first-launch`                                        | `FirstLaunchSplashScreen`                     | Écran de lancement initial (2,5 s + invite PWA éventuelle).                                  |
| `/` (alias `/map`, `/adventure`, `*`)                  | `MapScreen`                                   | Carte d'Aventure (8 chapitres progressifs, portails, coffres, pion).                         |
| `/adventure/play/:levelId`                             | `AdventurePlayScreen`                         | Écran de jeu d'un niveau d'Aventure (verrouillé à `100dvh`).                                 |
| `/arena`                                               | `ArenaScreen`                                 | Hub Arène (profil, création 2 étapes, jonction par code / `?join=`).                         |
| `/arena/play/:code`                                    | `ArenaPlayScreen`                             | Salle d'attente / Face-à-face « Prêt » / Duel temps réel.                                    |
| `/lounge` (alias `/salon`)                             | `SalonScreen`                                 | Configuration et partie libre 2 joueurs ou Solo vs IA.                                       |
| `/shop`                                                | `ShopScreen` ou `ShopLockedView`              | Boutique « Le Comptoir » (conditionnée par `isShopUnlocked`).                                |
| `/settings` (alias `/parametres`)                      | `SettingsScreen`                              | Paramètres utilisateur (audio, haptics, langue, accessibilité, guides, PWA, push, à propos). |
| `/season`                                              | Redirection `/`                               | Masqué en R1 (prévu Release 2+).                                                             |
| `/dev/shop`, `/dev/board`, `/dev/stats`, `/dev/season` | Écrans DEV (`import.meta.env.DEV` uniquement) | Bancs de test Boutique, Plateau, Stats adaptatives et Saison.                                |

### 9.2 Gabarit applicatif, barres de navigation et responsivité

- **`AppLayout` :** Enveloppe la vue avec `StickyTopBar` en haut (`EconomyBar` : capsules XP, Vies + décompte, Étoiles, Pièces ; `OfflineChip` ; accès Paramètres) et `BottomNavBar` fixe en bas (4 onglets : `Carte`, `Arène` [cadenas si verrouillé], `Salon`, `Boutique` [cadenas si verrouillé]).
- **Masquage contextuel :** `BottomNavBar` est masquée sur `/adventure/play/*`, `/arena/play/*` et `/settings` pour maximiser l'espace de jeu (la grille occupe ~70 % de l'écran en jeu).
- **Mesure dynamique WebKit (`useBottomNavHeight`) :** Un `ResizeObserver` mesure la hauteur réelle de `BottomNavBar` et expose 5 variables CSS (`--bottom-nav-actual-height`, `--bottom-nav-total-height`, `--floating-cta-bottom`, `--map-anchor-bottom`, `--map-content-padding-bottom`) sur `document.documentElement`, garantissant qu'aucun bouton flottant n'est masqué sur iOS Safari / PWA avec `env(safe-area-inset-bottom)`.

### 9.3 Pipeline de rendu Canvas 2D (`modules/board/draw/`)

Le plateau de jeu est entièrement dessiné sur `<canvas>` haute densité (`window.devicePixelRatio`), strictement découplé de l'arbre React et piloté par `useBoardScheduler` (`requestAnimationFrame`).

- **Géométrie (`calculateLayout`, `boardConfig.ts`) :**
  - Marges proportionnelles (`DEFAULT_MARGIN_RATIO = 0.35`, clearance `4 px`).
  - Les rayons de points et largeurs de trait sont bornés et indexés sur le pas de référence 9×9 (`REFERENCE_GRID_SIZE = 9`) afin que les points gardent une taille visuelle constante entre une grille 4×4 et une grille 9×9 :
    - Point libre : `EMPTY_DOT_RATIO = 0.09` borné `[3, 7]` px.
    - Pion joueur : `PLAYER_DOT_RATIO = 0.20` borné `[8, 18]` px.
    - Anneau d'indice/cible : `RING_WIDTH_RATIO = 0.05` borné `[2, 4]` px.
  - Pas minimum garanti : `MIN_STEP_8X8 = 40 px`, `MIN_STEP_9X9 = 35 px`.
- **Ordre strict des 6 couches de dessin (`renderBoard.ts`) :**
  1. **Quadrillage (`drawGrid`) :** Lignes fines `1 px`.
  2. **Remplissage des cases (`drawCellFills`) :** Propriété unitaire non cumulée (`CELL_FILL_OPACITY = 0.12` pour J1, `0.08` pour J2, plafond `MAX_CELL_FILL_OPACITY = 0.14`) ; cases `'both'` coupées en deux triangles en diagonale.
  3. **Contours des carrés (`drawSquares`) :** Trait fin `1.5 px` (opacité `0.55`, réduite à `0.35` au-delà de `DENSE_SQUARES_THRESHOLD = 8` carrés), + `drawWinnerIllumination` (remplissage vertical sans aucun `shadowBlur`).
  4. **Aides visuelles (`drawAids`) :** Affichées uniquement lorsque `showAids` est actif.
  5. **Points libres, spéciaux et joueurs (`drawDots`) :** Points libres opaques avec liseré d'isolation, points inactifs (croix), points glacés (`drawIceDot` flocon), points submergés (`drawSubmergedDot`), points dorés (`drawPointToHitEmpty`/`Ring`), puis pions des joueurs (J1/J2 pleins sans trou blanc par défaut, pierres neutres cerclées, et anneau pressé sur appui).
  6. **Indicateurs supérieurs :** `drawLastAiMove` (anneau statique sur le dernier coup IA si grille ≥ 4×4), apparition du coup IA (`AI_POINT_APPEAR_DURATION_MS = 150 ms`), `drawHintRing` / `drawPulsingRings` (anneau pulsant), et 1 seul libellé flottant (`combo > fork > block`, élévation de `28 px` sur `800 ms` à opacité max `0.75`, humain uniquement).

### 9.4 Accessibilité, i18n, Audio & Haptics

- **Accessibilité :**
  - Cibles tactiles ≥ `44 px` sur tous les contrôles interactifs.
  - **Mode daltonien (`data-color-blind`) :** Option activable dans Paramètres renforçant la différenciation structurelle des pions (ex. anneau/point central distinct pour le joueur 2 sur le plateau Canvas, `PLAYER2_INNER_DOT_RADIUS_RATIO = 0.28`).
  - **Réduction des mouvements (`data-reduce-motion` + `prefers-reduced-motion`) :** Désactive les animations d'entrée de grille, les nuages dérivants, la pulsation des boutons actifs et court-circuite les temporisations de séquence de fin de partie.
- **Internationalisation (`fr` / `en`) :** Découpée en namespaces modulaires (`adventure`, `adventureChapters`, `adventureLevels`, `adventureObjectives`, `adventureBonuses`, `adventureTutorial`, `arena`, `board`, `common`, `economy`, `lounge`, `map`, `nav`, `pwa`, `season`, `settings`, `shop`, `tour`). Aucune chaîne visible codée en dur ; un test automatique (`i18nAudit.test.ts`) vérifie la parité FR/EN et l'absence d'interpolations cassées (`{{...}}`, `'0 carrés'`).
- **Audio (`HowlerAudioAdapter`) :** 10 clés logiques (`place`, `square`, `combo`, `win`, `lose`, `tap`, `levelClick`, `dialogOpen`, `victoryModal`, `star`) mappées sur 9 fichiers MP3 (`win` partage `victory-modal.mp3`). Préchargement dès le boot et déverrouillage synchrone du contexte audio sur le 1er geste (`pointerdown`/`touchstart`/`mousedown`/`click`/`keydown` en capture — ADR 0005). Orchestration séquentielle fin de partie évitant toute superposition sonore (`victoryModal` arrêté à `1500 ms` avant le tintement en pitch ascendant des étoiles `1.0`, `1.25`, `1.5`).
- **Haptics (`CapacitorHapticsAdapter`) :** Retours tactiles légers/moyens sur pose de point, formation de carré, victoire et actions boutique, activables/désactivables dans Paramètres (`fourandsquare:settings:v1`).

### 9.5 Budget de performances et optimisation assets

- **Polices auto-hébergées (`@fontsource/outfit` 600/700, `@fontsource/inter` 400/500) :** Un plugin Vite (`woff2OnlyPlugin`) supprime les variantes `.woff` et limite les sous-ensembles à `latin` + `latin-ext`, réduisant le poids des polices de **526 Ko (36 fichiers) à 156 Ko (8 fichiers `.woff2`)**, soit **−70,3 %**.
- **Lazy loading :** Chaque écran et chaque fichier de décor Lottie est découpé en chunk séparé.
- **Benchmark CPU ralenti ×6 sur grille 9×9 (`docs/performance.md`) :**
  - `applyMove` + détection : `1,08 ms` (seuil 50 ms).
  - IA `hard` (`chooseMove` 9×9) : `27,60 ms` (seuil 50 ms).
  - `renderBoard` Canvas : `2,52 ms` (seuil 16,6 ms / 60 fps).
  - Animations d'entrée GPU (`transform`/`opacity`), illumination 9×9 et vol de jetons : **0 tâche longue (> 50 ms)** mesurée sous Playwright CDP.

---

## 10. PWA, Notifications Web Push & Analytics

### 10.1 Progressive Web App (`vite.config.ts`, `shared/pwa/`)

- **Manifeste & Workbox :** Généré par `vite-plugin-pwa` en mode `generateSW` avec `registerType: 'autoUpdate'`, pré-cachant tous les assets `{js,css,html,ico,png,svg,json,woff2,mp3}` et important `sw-push.js`. Mode `standalone`, orientation `portrait`.
- **Parcours d'installation (`usePwaInstall`) :** Intercepte `beforeinstallprompt` dès le chargement de `window`, propose `PwaInstallModal` au 1er lancement si installable, puis une bannière compacte sur la carte ou un guide manuel multi-plateforme (`PwaInstallDialog`, notamment pour iOS « Partager → Sur l'écran d'accueil ») et une section dédiée dans `/settings`.

### 10.2 Système de notifications Web Push contextuelles (`modules/notifications` + `send-push`)

Conçu pour la rétention quotidienne sans spam :

- **Enregistrement & synchronisation (`usePushNotifications`, `usePushGameSync`) :**
  - Utilise l'API Push standard avec clé publique VAPID (`VITE_VAPID_PUBLIC_KEY`), identifiant d'appareil persistant (`fas_push_device_id`), fuseau IANA (`Intl.DateTimeFormat`) et décalage `utc_offset_minutes`.
  - Synchronise à chaque évolution de session : `locale` (`fr`/`en`), `preferred_hour` (défaut **`17`** = 17h00, choix `9 / 12 / 17 / 19 / 21`), `current_level`, `win_streak`, `lives`, `is_arena_unlocked`, `last_played_at`.
  - Événement interne `PUSH_PREFS_EVENT` maintenant la cohérence instantanée entre la modale d'opt-in et l'écran Paramètres.
- **Modale d'opt-in non-intrusive (`PushNotificationPromptModal`) :**
  - Déclenchée uniquement après le 1er niveau complété ou après installation PWA.
  - Cooldown de **`72 heures`** (`PUSH_PROMPT_COOLDOWN_MS`) après refus temporaire (« Plus tard »), et suppression définitive après **`2 refus`** (`PUSH_PROMPT_MAX_DISMISSALS = 2`).
- **Planification & anti-spam serveur (`supabase/functions/send-push/schedule.ts`) :**
  - Exécution horaire à `:00` via **`pg_cron`** (migration `20261129000000`) et workflow de secours GitHub Actions `.github/workflows/push-reminders.yml`.
  - Critères d'éligibilité (`isSubscriptionEligible`) :
    1. `is_enabled === true`.
    2. Heure locale du joueur (`getLocalDateParts`) égale à `preferred_hour`.
    3. Le joueur **n'a pas encore joué aujourd'hui** (dans son fuseau local).
    4. Le joueur **n'a pas déjà été notifié aujourd'hui**.
    5. Si inactif depuis **`>= 14 jours`**, intervalle minimum porté à **1 rappel tous les 3 jours**.
- **7 scénarios contextuels × 3 variantes bilingues (`messages.ts`) :** `streak_at_risk`, `lives_full`, `arena_unlocked`, `level_progress`, `comeback_3d`, `comeback_7d`, `daily_general` (avec rotation anti-répétition via `last_message_key`).
- **Résilience & hygiène :** Purge automatique en base des abonnements expirés répondant HTTP `404` ou `410` lors de l'envoi `web-push` ; laboratoire de test accessible en `DEV` dans Paramètres (`DevPushTestButton`).

### 10.3 Analytics maison (`apps/mobile/src/services/analyticsService.ts`)

- **23 événements typés :** `level_started`, `level_completed`, `level_failed`, `level_replayed`, `arena_unlocked`, `arena_match_started`, `friend_invite_sent`, `pwa_install_prompted`, `pwa_installed`, `screen_viewed`, `modal_opened`, `lounge_match_started`, `feedback_prompted`, `feedback_submitted`, `feedback_dismissed`, `save_transfer_created`, `save_transfer_redeemed`, `save_transfer_failed`, `tutorial_step_completed`, `first_square`, `aimless_detected`, `opponent_intro_seen`, `tactical_feedback_shown` (avec `aimlessMoves` et `refusedTaps` ajoutés à `level_completed`/`level_failed` pour les niveaux 1 à 6).
- **Optimisation réseau :** Déduplication en mémoire par empreinte sur fenêtre de **`600 ms`** (`DEDUP_MS`), file d'attente micro-batch de **`25 ms`** (`BATCH_DELAY_MS`) regroupant les insertions en un seul appel Supabase non bloquant (`fire-and-forget`).
- **Vie privée :** Identifiant de session éphémère en `sessionStorage` (`fas_analytics_session_id`) et mécanisme complet d'opt-out (`analytics_opt_out`). Aucun texte libre de feedback n'est transmis en analytics.

### 10.4 Feedback joueur (`apps/mobile/src/modules/feedback/`)

- **Séparation Sentiment / Feedback :** Le sentiment (`negative`, `neutral`, `positive`) oriente un tap positif vers `StoreReviewPort.request()` (`NoopStoreReviewAdapter` en PWA, branchement natif prévu en P10) et un tap neutre/négatif vers `FeedbackSheet` (`SwipeableDrawer`, catégories configurables + message facultatif ≤ 500 car., sans aucune donnée personnelle).
- **Pilotage par configuration & registre de déclencheurs :** Tous les seuils (`surveyMinLevel = 12`, `surveyPacing = ['boss']`, `cooldownDays = 30`, `maxSurveyPrompts = 3`, `maxDismissals = 2`, `difficultyFailStreak = 3`, `messageMaxLength = 500`, `queueMaxSize = 20`) vivent dans `feedbackConfig.ts`. Trois points d'entrée sont enregistrés dans `feedbackTriggers.ts` : `manual` (Paramètres), `bossSurvey` (`VictoryModal` après la phase `celebrate`, suspend l'enchaînement post-victoire tant que le panneau est ouvert) et `difficulty` (`DefeatModal`, puce 1-tap `DifficultyChip`).
- **Arbitre de session (`shared/lib/sessionPromptArbiter.ts`) :** Garantit qu'au plus une sollicitation (`push`, `pwaInstall`, `shopTour`, `arenaUnlock`, `bossSurvey`) s'affiche au cours d'une même session.
- **File hors-ligne & contexte automatique :** Chaque soumission embarque le contexte jeu/appareil (`levelId`, chapitre, écran, `iaLevel`, `aiStyle`, échecs consécutifs, étoiles, version, plateforme, langue, thème) et un `clientId` UUID idempotent ; hors-ligne, l'entrée est stockée dans `fourandsquare:feedback:v1` (plafond 20) et vidée au démarrage ainsi que sur l'événement `online`.

### 10.5 Transfert de progression PWA (`apps/mobile/src/modules/save-transfer/`)

- **Finalité :** Préserver la progression du joueur lors de l'ajout à l'écran d'accueil sur iOS Safari (stockage isolé en mode `standalone`) et fournir un repli sur Android Chrome / desktop.
- **Mécanisme :** Construction d'un paquet JSON versionné (`{ formatVersion: 1, createdAt, appVersion, entries }`) couvrant les **9 clés transférables** listées dans `saveTransferConfig.ts`, échangé contre un code à **6 caractères** sans ambiguïté (`ARENA_CODE_ALPHABET`, TTL **24 h**, taille max **64 Ko**, usage unique).
- **Entrées & fusion :** Injection automatique de `?restore=CODE` via `history.replaceState` dans le guide d'installation simplifié (mentionnant Safari / Chrome) et `beforeinstallprompt`, restauration automatique au démarrage si `?restore=` est présent, carte Plan B non bloquante en `standalone` sur sauvegarde neuve, et section dédiée dans Paramètres. Si la sauvegarde locale contient déjà une progression, `SaveMergeChoiceSheet` impose un choix explicite sans écrasement silencieux.

---

## 11. Backend Supabase, Modèle de Données SQL & Sécurité

### 11.1 Schéma SQL et Politiques RLS (10 migrations)

Toutes les tables résident dans le schéma `public` avec **Row Level Security (RLS) activée dès leur création**.

| Table                        | Rôle                                     | Colonnes clés                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Politiques RLS                                                                                                                               |
| :--------------------------- | :--------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **`analytics_events`**       | Télémétrie applicative                   | `id`, `session_id`, `user_id`, `device_id`, `event_name`, `properties` (jsonb), `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `insert_only` (`for insert with check (true)`) ; aucune lecture cliente. Vue `onboarding_funnel` (niveaux 1..6) restreinte à `service_role`. |
| **`push_subscriptions`**     | Abonnements Web Push & état rétention    | `id`, `user_id`, `device_id` (unique), `endpoint` (unique), `p256dh`, `auth`, `locale`, `timezone`, `utc_offset_minutes`, `preferred_hour` (0..23, défaut 17), `is_enabled`, `last_played_at`, `last_notified_at`, `last_message_key`, `current_level`, `win_streak`, `lives`, `is_arena_unlocked`                                                                                                                                                                                                                                                   | `insert_own`, `update_own`, `delete_own`, `select_own` ; dispatch massif opéré par `send-push` avec `service_role`.                          |
| **`arena_players`**          | Profils & portefeuille Arène serveur     | `id`, `auth_user_id`, `session_token_hash` (unique), `pseudo` (2..20 car.), `avatar_seed`, `coins` (>=0), `xp` (>=0), `rank_points` (>=0), `welcome_chest_claimed`                                                                                                                                                                                                                                                                                                                                                                                   | RLS activée sans politique cliente directe : lecture/écriture **exclusivement** via `arena-api` (`service_role`).                            |
| **`arena_rooms`**            | Salons de duel privé & état de partie    | `id`, `code` (`^[A-Z2-9]{4}$`), `status` (`waiting`, `ready`, `playing`, `finished`, `cancelled`), `stake_tier`, `stake_amount`, `pot_amount`, `grid_size` (`5,6,8`), `turn_seconds` (`10,15,20`), `target_score` (`0,3,5,10`), `host_id`, `guest_id`, `ready_host`, `ready_guest`, `state_version`, `game_state` (jsonb), `active_player`, `moves_count`, `turn_deadline_at`, `consecutive_timeouts`, `host_last_seen_at`, `guest_last_seen_at`, `disconnected_player`, `disconnect_deadline_at`, `end_reason`, `winner`, `settlement`, `rematch_*` | `select_arena_rooms` (`for select using (true)`) pour Realtime ; écritures exclusivement via RPC `SECURITY DEFINER` / `service_role`.        |
| **`arena_moves`**            | Journal ordonné & idempotent des coups   | `id`, `room_id`, `move_index`, `client_move_id`, `player_role`, `row_idx`, `col_idx`, `new_squares_count` + `unique(room_id, move_index)`, `unique(room_id, client_move_id)`                                                                                                                                                                                                                                                                                                                                                                         | `select_arena_moves` (`for select using (true)`) ; écritures serveur uniquement.                                                             |
| **`arena_chat_messages`**    | Chat rapide des duels Arène              | `id`, `room_id`, `sender_id`, `sender_role`, `message_id`, `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `select_arena_chat_messages` (`for select using (true)`) pour Realtime ; écritures serveur uniquement.                                       |
| **`arena_ledger`**           | Grand livre immuable des pièces/XP Arène | `id`, `room_id`, `player_id`, `entry_type` (`bootstrap_sync`, `offline_sync`, `welcome_chest`, `stake_lock`, `stake_refund`, `win_payout`, `draw_refund`), `coins_delta`, `xp_delta`, `balance_after` + `unique(room_id, player_id, entry_type)`                                                                                                                                                                                                                                                                                                     | RLS activée sans politique cliente : auditabilité et anti-double-paiement garantis par contrainte unique.                                    |
| **`feedback_entries`**       | Avis et retours structurés des joueurs   | `id`, `client_id` (unique), `device_id`, `kind` (`survey`, `difficulty`, `manual`), `sentiment` (`negative`, `neutral`, `positive`, nullable), `categories` (`text[]`, ≤ 5), `message` (≤ 500 car.), `context` (jsonb), `app_version`, `created_at`                                                                                                                                                                                                                                                                                                  | `insert_only` (`for insert with check (true)`) ; aucune lecture cliente. Vue `feedback_difficulty_by_level` restreinte à `service_role`.     |
| **`save_transfers`**         | Paquets temporaires de transfert PWA     | `id`, `code_hash` (unique), `device_hash`, `payload` (jsonb), `payload_size`, `expires_at`, `consumed_at`, `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                              | RLS activée sans aucune politique cliente (accès exclusif via Edge Function `service_role`). Purge horaire par `pg_cron`.                    |
| **`save_transfer_attempts`** | Journal d'anti-abus horaire transfert    | `id`, `device_hash`, `action` (`create`, `redeem`), `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | RLS activée sans aucune politique cliente ; indexé pour limiter les créations (`10/h`) et échanges (`20/h`) par appareil.                    |

_Publication Realtime :_ `supabase_realtime` inclut `arena_rooms` et `arena_chat_messages`.

### 11.2 Fonctions SQL transactionnelles (`SECURITY DEFINER`)

Exclusivement exécutables par `service_role` (`revoke all ... from public, anon, authenticated`) :

1. **`arena_create_room_tx` :** Vérifie le profil, le seuil `minXp`, verrouille le joueur `FOR UPDATE`, débite `stake_amount`, crée le salon `'waiting'` et journalise `stake_lock`.
2. **`arena_cancel_room_tx` :** Annule un salon `'waiting'` appartenant à l'hôte, rembourse sa mise et journalise `stake_refund`.
3. **`arena_join_room_tx` :** Verrouille le salon puis les joueurs **dans l'ordre croissant de leurs UUID (`least`/`greatest`) pour prévenir tout deadlock**, vérifie `minXp` et solde de l'invité, débite `stake_amount`, passe le salon en `'ready'` et journalise `stake_lock`.
4. **`arena_set_ready_tx` :** Met à jour `ready_host` / `ready_guest` ; dès que les deux joueurs sont prêts, passe `status = 'playing'` et initialise `turn_deadline_at` et `*_last_seen_at`.
5. **`arena_settle_room_tx` :** Clôture la partie, verrouille les deux joueurs sans deadlock, crédite le pot (`win_payout` ou `draw_refund` + XP) et inscrit le `settlement`.
6. **`arena_request_rematch_tx` :** Enregistre la volonté de revanche et, si les deux joueurs sont prêts et solvables, crée atomiquement le nouveau salon et verrouille les mises.

### 11.3 Edge Functions Deno

- **`supabase/functions/arena-api` :** Point d'entrée HTTP `POST` unique exposant **15 actions** (`register_profile`, `get_profile`, `sync_wallet`, `preview_room`, `create_room`, `cancel_room`, `join_room`, `set_ready`, `get_room`, `submit_move`, `claim_timeout`, `heartbeat`, `abandon_match`, `request_rematch`, `send_chat`). Les jetons de session sont hachés avant stockage (`session_token_hash`). Le moteur pur `engine.ts` réplique les règles de `game-core` et fait l'objet d'un test de parité continu.
- **`supabase/functions/send-push` :** Expose le mode planifié (`mode: "scheduled"`) appelé chaque heure par `pg_cron` / GitHub Actions et le mode test ciblé (`mode: "test"`).
- **`supabase/functions/save-transfer` :** Expose les actions `create` (validation taille ≤ 64 Ko et format, hachage SHA-256 du code et de l'appareil, limite `10/h`) et `redeem` (vérification expiration et usage unique atomique via `consumed_at`, réponse `404` uniforme, limite `20/h`).

### 11.4 Règles de sécurité applicatives

- Aucun secret ou clé `service_role` dans le code client ni dans le dépôt Git (`.env.local` ignoré).
- Interdiction formelle de `dangerouslySetInnerHTML` et `eval` (avatars générés en Data URI SVG).
- Validation stricte par Zod de toute donnée lue depuis le stockage local ou reçue du réseau.
- Audit des dépendances de production exécuté en CI (`pnpm audit --prod`).

---

## 12. Qualité Logicielle, Stratégie de Tests & CI/CD

### 12.1 Contraintes statiques et conventions de code

| Outil                                  | Règles appliquées                                                                                                                                                                                                      |
| :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESLint (`eslint.config.mjs`)**       | `max-lines: 150` (hors blancs/commentaires), `max-lines-per-function: 40`, `complexity: 10`, `max-params: 4`, `@typescript-eslint/no-explicit-any: error`, `no-non-null-assertion: error`, `eslint-plugin-boundaries`. |
| **Stylelint (`stylelint.config.mjs`)** | `stylelint-config-standard-scss`, CSS Modules typés uniquement avec tokens autorisés.                                                                                                                                  |
| **TypeScript (`tsconfig.base.json`)**  | Mode `strict` activé sur l'ensemble des workspaces (`tsc --noEmit`).                                                                                                                                                   |
| **Git Hooks & Commits**                | Husky + `lint-staged` + Commitlint (Conventional Commits obligatoires : `feat`, `fix`, `test`, `docs`, `refactor`, etc.).                                                                                              |

### 12.2 Pyramide de tests et vérification continue (`pnpm check` & `pnpm e2e`)

1. **Tests unitaires & intégration (`Vitest` — 810 tests au 01/12/2026) :**
   - `packages/game-core` (**255 tests**, couverture v8 visée **> 90 %**, mesurée > 98 % sur le moteur et > 90 % sur les branches) : règles, détection orthogonale/inclinée, modificateurs, bonus, solveurs, validateur de niveaux, tournois statistiques IA, property-based testing `fast-check` sur 500 parties aléatoires.
   - `packages/ui` (**10 tests**) : `GameModal`, `StarRating`, `StreakBadge`.
   - `apps/mobile` (**545 tests**) : stores, migrations de stockage, services économie/boutique/arène/notifications/feedback/save-transfer, parité `arena-api/engine.ts` (`engineParity.test.ts`), logique `save-transfer` Edge Function (`edgeFunctionLogic.test.ts`), audit i18n (`i18nAudit.test.ts`), garde de nommage assets (`assets.guard.test.ts`), composants React Testing Library.
2. **Tests End-to-End (`Playwright` sur Chromium mobile `360×800` — 86 tests) :**
   - Couverture complète des parcours : Aventure (boucle de jeu, combos, rappels, séquence de fin, animations d'entrée, bonus, pity timer, recette R2 72 niveaux), Tutoriel gamifié, Product Tour, Boutique & déblocage Lvl 18, Salon Libre, Paramètres, Notifications Push, Avis & Feedback joueur, Transfert de progression PWA multi-contextes, Mode Arène multi-onglets (`BroadcastChannel`), Audio (chargement & lecture au 1er clic), Performance CPU ×6 (`perfHardening.spec.ts`), Contraste et densité visuelle (`stackedScenario.spec.ts`).
3. **Intégration Continue (`.github/workflows/ci.yml`) :**
   - Job `validate` (Node 22, pnpm) : `pnpm install --frozen-lockfile`, `pnpm audit --prod`, `pnpm check` (`lint`, `stylelint`, `typecheck`, `test`, `build`).
   - Job `e2e` : installation Chromium Playwright et exécution complète de `pnpm e2e`.

---

## 13. Annexes Techniques

### Annexe A — Inventaire complet des clés de stockage local & session

| Clé (`localStorage` / `CapacitorStorage.*`)   | Version | Schéma / Module                           | Contenu                                                                                                                                                                                             |
| :-------------------------------------------- | :-----: | :---------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fourandsquare_economy_v1`                    |   `2`   | `economyDataSchema` (`economy`)           | `xp`, `coins`, `lives`, `lastLifeLostTimestamp`, `completedLevels`, `winStreak`, `arenaUnlockSeen`, `bonusInventory`, `giftedLevelsCredited`, `claimedAttemptIds`, `claimedChests`, `shopUnlocked`. |
| `fas_adventure_v1`                            |   `1`   | `adventureStorage` (`adventure`)          | Chapitres achetés (`boughtChapters`), niveau sélectionné.                                                                                                                                           |
| `fas_tutorial_v1`                             |   `1`   | `tutorial` (`shared/tutorial`)            | `completedStepIds`, `seenIntroKeys`, `firstLaunchDone`.                                                                                                                                             |
| `fourandsquare_adventure_stats_v1`            |   `1`   | `statsSchema` (`adventure`)               | Statistiques locales et `consecutiveFailures` par niveau (régulation adaptative).                                                                                                                   |
| `fourandsquare_pity_timer_v1`                 |    —    | Legacy migré (`pityStorage`)              | Anciens compteurs d'échecs migrés automatiquement vers `fourandsquare_adventure_stats_v1`.                                                                                                          |
| `fourandsquare:tour:v1`                       |   `1`   | `tourStorage` (`shared/tour`)             | `completedTourIds`, `skippedTourIds`, `completedStepIds`.                                                                                                                                           |
| `fourandsquare_arena_v1`                      |   `1`   | `arenaLocalSessionSchema` (`arena`)       | `sessionToken`, `playerId`, `pseudo`, `avatarSeed`, `activeRoomCode`, `mutedOpponent`.                                                                                                              |
| `fourandsquare:salon:v1`                      |   `1`   | `salonConfigSchema` (`salon`)             | Préférences Salon Libre (type, mode, chrono, score cible, palier IA, grille, noms J1/J2).                                                                                                           |
| `fourandsquare:daily:v1`                      |   `3`   | `dailyStorageDataSchema` (`daily`)        | Série, record, gels de série (`freezes`, `lastFreezeDate`), jalons réclamés, `seenFamilies`, historique quotidien (`puzzleId`, `stars`, `moves`, `attemptsToWin`, `totalTimeMs`, `hintUsed`).       |
| `fourandsquare:settings:v1`                   |   `1`   | `settingsSchema` (`settings`)             | `soundEnabled`, `hapticsEnabled`, `language`, `colorBlindMode`, `reduceMotion` (+ préférences d'affichage).                                                                                         |
| `fourandsquare:feedback:v1`                   |   `1`   | `feedbackStateSchema` (`feedback`)        | `surveyPromptCount`, `dismissCount`, `lastPromptedAt`, `submitted`, `difficultyLevelsReported`, `queue`.                                                                                            |
| `fas_push_prompt_v1`                          |    —    | `pushPromptStateSchema` (`notifications`) | `dismissedPermanently`, `dismissCount`, `lastPromptedAt`, `accepted`, `preferredHour`.                                                                                                              |
| `fas_push_device_id`                          |    —    | `pushStorage` (`notifications`)           | UUID unique de l'appareil pour upsert d'abonnement push.                                                                                                                                            |
| `fas_map_scroll_y`                            |    —    | `mapScrollUtils` (`adventure`)            | Dernière position de défilement verticale sur la carte.                                                                                                                                             |
| `pwa_install_dismissed`                       |    —    | `usePwaInstall`                           | Flag `'1'` de masquage de l'invitation d'installation PWA (non transféré).                                                                                                                          |
| `fas_save_transfer_plan_b_dismissed`          |    —    | `saveTransferStore` (`save-transfer`)     | Flag `'1'` de masquage de la carte de récupération Plan B en mode `standalone` (non transféré).                                                                                                     |
| `analytics_opt_out`                           |    —    | `analyticsService`                        | Flag `'1'` de désactivation de la télémétrie.                                                                                                                                                       |
| `fas_analytics_session_id` _(sessionStorage)_ |    —    | `analyticsService`                        | UUID de session navigateur courant.                                                                                                                                                                 |

### Annexe B — Tableau exhaustif des 72 niveaux de l'Aventure

| N°  | Ch.  | Nom (FR)                | Grille |  Pacing  | Adversaire / IA   | Objectif (`totalPoint`) | Modificateurs                       | Limites   | Bonus / Spécial       |
| :-: | :--: | :---------------------- | :----: | :------: | :---------------- | :---------------------- | :---------------------------------- | :-------- | :-------------------- |
|  1  | Ch.1 | Premier Carré           |  4×4   |  `rest`  | Solo              | `targetScore` (1)       | —                                   | —         | —                     |
|  2  | Ch.1 | Premier Duel            |  5×5   |  `rise`  | IA 3 (`balanced`) | `targetScore` (1)       | —                                   | —         | —                     |
|  3  | Ch.1 | Combos en Série         |  5×5   |  `rise`  | IA 3 (`balanced`) | `targetScore` (2)       | —                                   | —         | —                     |
|  4  | Ch.1 | Blocage Décisif         |  4×4   | `puzzle` | IA 3 (`balanced`) | `noConcede`             | —                                   | 1c        | `pointToHit` (1,1)    |
|  5  | Ch.1 | Zone d'Obstacles        |  5×5   |  `rise`  | IA 3 (`balanced`) | `targetScore` (2)       | —                                   | —         | 1 inactif             |
|  6  | Ch.1 | Mode FAT                |  6×6   |  `peak`  | IA 3 (`blocker`)  | `fat` (3)               | —                                   | 12c       | —                     |
|  7  | Ch.2 | Endurance 25 Coups      |  5×5   |  `rest`  | IA 3 (`balanced`) | `targetScore` (1)       | —                                   | 10c       | —                     |
|  8  | Ch.2 | Face aux Rouges         |  7×7   |  `rise`  | IA 4 (`blocker`)  | `targetScore` (3)       | —                                   | —         | —                     |
|  9  | Ch.2 | Course Contre la Montre |  5×5   |  `peak`  | IA 5 (`racer`)    | `targetScore` (2)       | —                                   | 11c, 60s  | —                     |
| 10  | Ch.2 | Précision Éclair        |  5×5   | `puzzle` | Solo              | `targetScore` (3)       | —                                   | 5c        | —                     |
| 11  | Ch.2 | Duel sous Pression      |  6×6   |  `rise`  | IA 5 (`balanced`) | `maxSquares`            | —                                   | 10s/t     | —                     |
| 12  | Ch.2 | Victoire Parfaite       |  5×5   |  `boss`  | IA 5 (`blocker`)  | `targetScore` (3)       | —                                   | 10c       | —                     |
| 13  | Ch.3 | Duel Tactique           |  6×6   |  `rest`  | IA 4 (`balanced`) | `targetScore` (3)       | —                                   | —         | —                     |
| 14  | Ch.3 | Zone Bloquée            |  7×7   |  `rise`  | IA 5 (`blocker`)  | `targetScore` (4)       | —                                   | —         | —                     |
| 15  | Ch.3 | Le Point Doré           |  6×6   |  `rest`  | Solo              | `targetScore` (2)       | —                                   | 8c        | `pointToHit` (2,2)    |
| 16  | Ch.3 | Sprint du Maître        |  6×6   |  `peak`  | IA 5 (`blocker`)  | `targetScore` (4)       | —                                   | 75s       | —                     |
| 17  | Ch.3 | Labyrinthe Fermé        |  5×5   |  `rest`  | Solo              | `targetScore` (3)       | —                                   | 5c        | 1 inactif             |
| 18  | Ch.3 | Choc des Vétérans       |  8×8   |  `rise`  | IA 5 (`racer`)    | `maxSquares`            | —                                   | —         | —                     |
| 19  | Ch.3 | Chrono Périlleux        |  8×8   |  `peak`  | IA 5 (`blocker`)  | `maxSquares`            | —                                   | 8s/t      | 4 inactifs            |
| 20  | Ch.3 | Précision Absolue       |  7×7   |  `rest`  | IA 5 (`balanced`) | `targetScore` (3)       | —                                   | 18c       | —                     |
| 21  | Ch.3 | Vois Grand              |  6×6   |  `peak`  | Solo              | `targetScore` (2)       | —                                   | 4c        | —                     |
| 22  | Ch.3 | Le Maître des Carrés    |  9×9   |  `boss`  | IA 6 (`racer`)    | `maxSquares`            | —                                   | —         | —                     |
| 23  | Ch.4 | Bienvenue au Comptoir   |  5×5   |  `rest`  | IA 4 (`balanced`) | `targetScore` (3)       | —                                   | —         | Offert `hint×3`       |
| 24  | Ch.4 | Le Point en Or          |  6×6   |  `rise`  | IA 4 (`balanced`) | `targetScore` (4)       | `gold`                              | —         | —                     |
| 25  | Ch.4 | Retour en Arrière       |  5×5   | `puzzle` | Solo              | `targetScore` (2)       | —                                   | 4c        | Offert `undo×2`       |
| 26  | Ch.4 | Doublé                  |  6×6   |  `rise`  | IA 5 (`racer`)    | `targetScore` (6)       | `gold`                              | —         | —                     |
| 27  | Ch.4 | Sablier d'Or            |  6×6   |  `peak`  | IA 5 (`balanced`) | `targetScore` (5)       | `gold`                              | 70s       | Offert `hourglass×2`  |
| 28  | Ch.4 | Pause au Comptoir       |  5×5   |  `rest`  | IA 4 (`balanced`) | `targetScore` (3)       | —                                   | 11c       | —                     |
| 29  | Ch.4 | Le Collectionneur       |  7×7   |  `rise`  | IA 5 (`blocker`)  | `capture:2` (2)         | `gold`                              | —         | —                     |
| 30  | Ch.4 | Équation Dorée          |  6×6   | `puzzle` | Solo              | `targetScore` (2)       | `gold`                              | 4c        | `hint` seul           |
| 31  | Ch.4 | Course aux Éclats       |  7×7   |  `peak`  | IA 5 (`racer`)    | `fat` (4)               | —                                   | 16c       | —                     |
| 32  | Ch.4 | Le Grand Marchand       |  7×7   |  `boss`  | IA 6 (`blocker`)  | `targetScore` (6)       | `gold`                              | —         | —                     |
| 33  | Ch.5 | Premier Givre           |  5×5   |  `rest`  | IA 4 (`balanced`) | `targetScore` (3)       | `ice`                               | —         | —                     |
| 34  | Ch.5 | Fonte Contrôlée         |  6×6   |  `rise`  | IA 5 (`balanced`) | `targetScore` (4)       | `ice`                               | —         | —                     |
| 35  | Ch.5 | Double Menace           |  5×5   | `puzzle` | IA 3 (`balanced`) | `noConcede`             | —                                   | 1c        | Offert `lock×2`       |
| 36  | Ch.5 | Anneau de Glace         |  7×7   |  `rise`  | IA 5 (`racer`)    | `targetScore` (5)       | `ice`                               | —         | —                     |
| 37  | Ch.5 | Course au Givre         |  6×6   |  `peak`  | IA 5 (`blocker`)  | `targetScore` (5)       | `ice`                               | 80s       | —                     |
| 38  | Ch.5 | Cristaux                |  6×6   |  `rest`  | Solo              | `targetScore` (3)       | `ice`                               | 6c        | —                     |
| 39  | Ch.5 | Fonte Éclair            |  8×8   |  `rise`  | IA 6 (`balanced`) | `maxSquares`            | `ice`                               | —         | —                     |
| 40  | Ch.5 | Brèche de Glace         |  6×6   | `puzzle` | Solo              | `targetScore` (2)       | `ice`                               | 3c        | `hint` seul           |
| 41  | Ch.5 | Tempête de Givre        |  7×7   |  `peak`  | IA 6 (`racer`)    | `targetScore` (4)       | `ice`                               | 14c       | —                     |
| 42  | Ch.5 | La Reine du Givre       |  8×8   |  `boss`  | IA 6 (`blocker`)  | `targetScore` (7)       | `ice`                               | —         | —                     |
| 43  | Ch.6 | Premières Vagues        |  7×7   |  `rest`  | IA 4 (`balanced`) | `targetScore` (3)       | `tide`                              | —         | —                     |
| 44  | Ch.6 | Contre le Courant       |  7×7   |  `rise`  | IA 5 (`racer`)    | `targetScore` (4)       | `tide`                              | —         | Offert `replay×2`     |
| 45  | Ch.6 | Îlot                    |  7×7   | `puzzle` | Solo              | `targetScore` (3)       | `tide`                              | 5c        | `hint` seul           |
| 46  | Ch.6 | Mer de Verre            |  8×8   |  `rise`  | IA 5 (`balanced`) | `maxSquares`            | `tide`                              | 30c       | —                     |
| 47  | Ch.6 | Haute Marée             |  7×7   |  `peak`  | IA 4 (`racer`)    | `maxSquares`            | `tide`                              | 24c, 8s/t | —                     |
| 48  | Ch.6 | Plage Déserte           |  6×6   |  `rest`  | Solo              | `targetScore` (3)       | `tide`                              | 8c        | —                     |
| 49  | Ch.6 | Le Courant Fort         |  8×8   |  `rise`  | IA 6 (`balanced`) | `targetScore` (5)       | `tide+gold`                         | 26c       | —                     |
| 50  | Ch.6 | Reflux                  |  7×7   | `puzzle` | IA 5 (`blocker`)  | `survive`               | `tide`                              | 5c        | `lock,hint`           |
| 51  | Ch.6 | Raz-de-Marée            |  8×8   |  `peak`  | IA 6 (`racer`)    | `targetScore` (6)       | `tide`                              | 90s       | —                     |
| 52  | Ch.6 | Le Kraken               |  9×9   |  `boss`  | IA 7 (`balanced`) | `targetScore` (8)       | `tide`                              | 34c       | —                     |
| 53  | Ch.7 | Pierres Communes        |  6×6   |  `rest`  | IA 5 (`balanced`) | `targetScore` (3)       | —                                   | —         | —                     |
| 54  | Ch.7 | Carré Penché            |  6×6   |  `rise`  | IA 5 (`balanced`) | `shape:tilted` (2)      | —                                   | —         | `allowTilted`         |
| 55  | Ch.7 | Vois Large              |  7×7   | `puzzle` | Solo              | `shape:size3` (1)       | —                                   | 4c        | `hint` seul           |
| 56  | Ch.7 | Partage Équitable       |  7×7   |  `rise`  | IA 5 (`balanced`) | `targetScore` (4)       | —                                   | —         | —                     |
| 57  | Ch.7 | Duel de Cartographes    |  8×8   |  `peak`  | IA 6 (`racer`)    | `targetScore` (3)       | —                                   | 8s/t      | —                     |
| 58  | Ch.7 | Respiration             |  6×6   |  `rest`  | IA 5 (`balanced`) | `targetScore` (3)       | —                                   | 12c       | —                     |
| 59  | Ch.7 | Avantage Adverse        |  8×8   |  `rise`  | IA 5 (`balanced`) | `targetScore` (4)       | —                                   | —         | —                     |
| 60  | Ch.7 | Le Pont                 |  7×7   | `puzzle` | Solo              | `doubleSquare` (2)      | —                                   | 4c        | `hint` seul           |
| 61  | Ch.7 | Face à Face             |  8×8   |  `peak`  | IA 6 (`racer`)    | `targetScore` (3)       | —                                   | 24c       | —                     |
| 62  | Ch.7 | Le Gardien des Pierres  |  8×8   |  `boss`  | IA 7 (`blocker`)  | `targetScore` (5)       | —                                   | —         | —                     |
| 63  | Ch.8 | Retour au Sommet        |  7×7   |  `rest`  | IA 5 (`balanced`) | `targetScore` (4)       | `gold`                              | —         | —                     |
| 64  | Ch.8 | Givre et Or             |  7×7   |  `rise`  | IA 6 (`blocker`)  | `targetScore` (6)       | `ice+gold`                          | —         | —                     |
| 65  | Ch.8 | Marée de Pierres        |  8×8   |  `rise`  | IA 6 (`balanced`) | `targetScore` (5)       | `tide`                              | —         | —                     |
| 66  | Ch.8 | Épreuve du Génie        |  7×7   | `puzzle` | Solo              | `targetScore` (3)       | `ice+gold`                          | 4c        | `hint` seul           |
| 67  | Ch.8 | Sprint des Cimes        |  7×7   |  `peak`  | IA 6 (`racer`)    | `targetScore` (6)       | `gold`                              | 90s       | —                     |
| 68  | Ch.8 | Plateau d'Altitude      |  6×6   |  `rest`  | Solo              | `targetScore` (4)       | `ice`                               | 9c        | —                     |
| 69  | Ch.8 | Les Grandes Cimes       |  9×9   |  `rise`  | IA 7 (`balanced`) | `maxSquares`            | —                                   | —         | —                     |
| 70  | Ch.8 | Casse-tête Final        |  8×8   | `puzzle` | Solo              | `shape:tilted` (4)      | —                                   | 5c        | `Pure` (0 bonus)      |
| 71  | Ch.8 | L'Ultime Chrono         |  8×8   |  `peak`  | IA 7 (`racer`)    | `maxSquares`            | —                                   | 6s/t      | 4 inactifs            |
| 72  | Ch.8 | Le Maître Absolu        |  9×9   |  `boss`  | IA 8 (`racer`)    | `targetScore` (10)      | `neutral` + `gold@T11` + `tide@T21` | —         | `starsRequireNoBonus` |

### Annexe C — Répertoire des constantes critiques

- **`game-core` :** `FAT_SQUARES_TO_WIN = 3`, `MIN_IA_LEVEL = 0`, `MAX_IA_LEVEL = 8`, `MIN_SQUARE_SIZE = 1`, `ARENA_WELCOME_CHEST_COINS = 400`, `ARENA_CODE_LENGTH = 4`, `ARENA_MAX_CONSECUTIVE_TIMEOUTS = 3`, `ARENA_RECONNECT_GRACE_SECONDS = 20`, `ARENA_CHAT_BUBBLE_MS = 2500`, `ARENA_CHAT_COOLDOWN_MS = 3000`.
- **`economy` :** `MAX_LIVES = 5`, `INITIAL_LIVES = 5`, `LIFE_REGEN_MINUTES = 5`, `COINS_PER_FIRST_WIN = 100`, `XP_PER_LEVEL_FACTOR = 10`, `SHOP_UNLOCK_PREVIOUS_LEVEL = 17`, `SHOP_UNLOCK_LEVEL = 18`, `ONLINE_UNLOCK_LEVEL = 22`, `ONLINE_UNLOCK_XP = 2530`.
- **`adventure` & `board` :** `MAP_NODE_STEP_Y = 88`, `MAP_AMPLITUDE_PERCENT = 26`, `MAP_CYCLE_LENGTH = 5`, `COACH_IDLE_DEFAULT_MS = 1500`, `COACH_BUBBLE_DEFAULT_MS = 3500`, `ENTRANCE_MAX_DURATION_MS = 450`, `COMBO_INDICATOR_DURATION_MS = 800`, `AI_THINKING_MIN_DELAY_MS = 600`, `AI_THINKING_MAX_DELAY_MS = 1200`.
- **`notifications` :** `DEFAULT_REMINDER_HOUR = 17`, `REMINDER_HOUR_OPTIONS = [9, 12, 17, 19, 21]`, `PUSH_PROMPT_COOLDOWN_MS = 72h`, `PUSH_PROMPT_MAX_DISMISSALS = 2`.
- **`feedback` :** `surveyMinLevel = 12`, `surveyPacing = ['boss']`, `cooldownDays = 30`, `maxSurveyPrompts = 3`, `maxDismissals = 2`, `difficultyFailStreak = 3`, `messageMaxLength = 500`, `queueMaxSize = 20`.
- **`save-transfer` :** `codeLength = 6`, `ttlHours = 24`, `maxPayloadBytes = 65536`, `createRateLimitPerHour = 10`, `redeemRateLimitPerHour = 20` (alphabet `ARENA_CODE_ALPHABET`, **9** clés transférables).

### Annexe D — Points ouverts et constantes `TODO(spec)` recensées

Conformément aux règles de sécurité et de spécification, les arbitrages provisoires présents dans le code sont marqués par `TODO(spec)` et devront être confirmés ou figés lors de la recette produit finale :

| Fichier                                                         | Constante / Objet                                              | Arbitrage provisoire actuel                                                               |
| :-------------------------------------------------------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `packages/game-core/src/config/constants.ts`                    | `TODO_SPEC_POINT_TO_HIT`                                       | Avec `pointToHit`, seuls les carrés incluant ce point parmi leurs 4 sommets sont comptés. |
| `packages/game-core/src/arena/config.ts`                        | `ARENA_STAKE_TIERS.friendly`                                   | Facteurs XP duel amical (`stake = 0`) fixés à `10 / 5 / 5`.                               |
| `packages/game-core/src/arena/config.ts`                        | `ARENA_TURN_TIMER_OPTIONS`                                     | Options chrono privé fixées à `[10, 15, 20]` s (défaut `15` s).                           |
| `packages/game-core/src/arena/config.ts`                        | `ARENA_GRID_SIZE_OPTIONS`                                      | Tailles de grille autorisées en duel privé fixées à `[5, 6, 8]` (défaut `6`).             |
| `apps/mobile/src/modules/economy/config/constants.ts`           | `INITIAL_LIVES`                                                | Vies initiales fixées à `5` (`MAX_LIVES`).                                                |
| `apps/mobile/src/modules/adventure/config/adventureConfig.ts`   | Portails Ch. 2 & Ch. 3                                         | Seuils provisoires `9★ / 500 pièces` (Ch. 2) et `20★ / 800 pièces` (Ch. 3).               |
| `apps/mobile/src/modules/economy/config/chapterUnlockConfig.ts` | Portail Ch. 9                                                  | Seuil pré-renseigné à `128★ / 3400 pièces` pour un futur Chapitre 9.                      |
| `apps/mobile/src/shared/i18n/locales/{fr,en}/adventure.ts`      | `chapters`                                                     | Noms de chapitres provisoires à valider éditorialement.                                   |
| `docs/ASSETS.md`                                                | 4 sons (`dialog-open`, `level-click`, `victory-modal`, `star`) | Sources, URL et licences exactes marquées `À RENSEIGNER`.                                 |
| `apps/mobile/src/modules/feedback/services/storeReviewPort.ts`  | `TODO_SPEC_P10_STORE_REVIEW`                                   | Adaptateur no-op en PWA ; branchement natif In-App Review prévu en P10 Capacitor.         |
