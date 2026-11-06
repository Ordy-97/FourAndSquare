# Guide de Level Design & Garde-fous Automatiques

Ce document définit les normes de conception des niveaux de FourAndSquare, les archétypes de jeu, le système d'étoiles généralisé, les garde-fous automatiques (solveur et validateur), les bandes de calibration de l'IA et la procédure pas-à-pas pour intégrer un niveau dans l'Aventure.

---

## 1. Archétypes de Niveaux

Chaque niveau de l'Aventure s'inscrit dans un archétype précis défini par ses paramètres de configuration :

| Archétype                   | Objectif / Mécanique                                      | Configuration clé                                 | Métrique d'étoiles recommandée |
| :-------------------------- | :-------------------------------------------------------- | :------------------------------------------------ | :----------------------------- |
| **Solo / Découverte**       | Former un ou plusieurs carrés sans adversaire.            | `only: true`, `victoryCondition: 'targetScore'`   | `moves`                        |
| **Duel Classique**          | Battre l'IA en atteignant le premier le score cible.      | `only: false`, `victoryCondition: 'targetScore'`  | `moves` ou `margin`            |
| **Puzzle d'efficacité**     | Résoudre une situation pré-posée sous contrainte stricte. | `preList`, `coups` contraint, `only: true`        | `moves` (optimal = 3★)         |
| **FAT (First Across Tape)** | Course au premier à $N$ carrés sur grande grille.         | `mode: 'fat'`, `victoryCondition: 'fat'`          | `moves` ou `margin`            |
| **Endurance**               | Former le maximum de carrés sous plafond de coups.        | `coups: N`, `victoryCondition: 'maxSquares'`      | `margin` ou `moves`            |
| **Sprint Chrono**           | Atteindre l'objectif avant la fin du temps global.        | `totalTime: T`, `victoryCondition: 'targetScore'` | `seconds`                      |
| **ChronoTurn**              | Tour à durée limitée (10s), timeout = coup sauté.         | `mode: 'chronoTurn'`                              | `moves` ou `seconds`           |
| **Sans Concéder**           | Gagner sans que l'adversaire ne marque de point.          | `victoryCondition: 'noConcede'`                   | `moves` ou `margin`            |
| **Obstacles**               | Contourner des points inactifs de la grille.              | `inactiveDots: Point[]`                           | `moves`                        |

---

## 2. Mesures d'Étoiles Généralisées (`stars`)

Chaque niveau définit ses critères de 2 et 3 étoiles via l'objet `stars` :

```json
"stars": {
  "metric": "moves" | "seconds" | "margin",
  "two": number,
  "three": number
}
```

_Note : 1 étoile est toujours accordée automatiquement dès la victoire (0 étoile sur défaite)._

### Métriques disponibles

1. **`moves` (par défaut)** :
   - Basé sur le nombre de coups joués par le **joueur humain uniquement**.
   - Règle de cohérence : `three < two` (faire moins de coups pour avoir plus d'étoiles).
2. **`seconds`** :
   - Basé sur le temps consommé par le **joueur humain uniquement**.
   - L'horloge est **en pause** pendant le tour de l'IA et ses délais de réflexion.
   - `totalTime` est lui aussi mesuré exclusivement en temps joueur.
   - Règle de cohérence : `three < two` et `two <= totalTime`.
3. **`margin`** :
   - Écart de score en faveur du joueur (`scoreJoueur - scoreAdversaire`).
   - Règle de cohérence : `three > two` (obtenir un plus grand écart pour 3 étoiles).

---

## 3. Garde-fous Automatiques : Le Validateur de Niveaux

Le validateur (`packages/game-core/src/tools/validator/levelValidator.ts`) est exécuté automatiquement à chaque `pnpm check` sur tous les fichiers JSON de niveaux (`apps/mobile/src/modules/adventure/data/`).

### Règles formelles vérifiées

1. **Minimum théorique de points (`minPoints`)** :
   - Pour former $N$ carrés, il existe un nombre géométrique minimal absolu de points nécessaires sur la grille (indépendamment de l'adversaire) :
     - 1 carré : 4 points
     - 2 carrés : 6 points (partage d'un côté)
     - 3 carrés : 8 points
     - 4 carrés : 9 points (bloc 2x2)
   - Tout seuil de coups `stars.three` ou `coups` strictement inférieur à ce minimum est **rejeté**.
2. **Plafond de coups (`movesCeiling`)** :
   - Le paramètre `coups` doit être strictement inférieur au nombre maximal de coups théoriques que le joueur humain peut poser sur la grille :
     - Solo : `coups < nbTotalPoints - pointsInactifs - pointsPreposes`
     - Duel : `coups < ceil((nbTotalPoints - pointsInactifs - pointsPreposes) / 2)`
   - Un plafond supérieur ou égal n'impose aucune contrainte et est **rejeté**.
3. **Spécification et règles de l'IA (`iaLevel` & `aiStyle`)** :
   - Tout niveau avec `only: false` (duel contre l'IA) doit obligatoirement définir un `iaLevel` explicite.
   - **Plancher universel Mode Aventure** : le niveau le plus bas utilisé en Aventure est désormais `iaLevel: 3` (`easy-beginner`). Les paliers 0, 1 et 2 (`beginner`, `beginner-easy`) ne sont plus jamais utilisés en Aventure.
   - **Chapitre 2** : les niveaux varient de `iaLevel: 3` (`easy-beginner`) à `iaLevel: 6` (`moyen`), en alternant les styles de jeu (`balanced`, `blocker`, `racer`).
   - **Chapitre 3** : les niveaux varient de `iaLevel: 4` (`easy`) à `iaLevel: 7` (`moyen-hard`), en alternant les styles de jeu (`balanced`, `blocker`, `racer`). Le boss final (Niveau 22) culmine à `iaLevel: 7`.
4. **Cohérence des chronos (`secondsCoherence`)** :
   - Si `totalTime` est présent, la métrique d'étoiles doit être `'seconds'` (et non `'moves'`).
   - Les seuils `stars.two` et `stars.three` doivent être $\le$ `totalTime`.
5. **Ordonnancement des étoiles (`starOrdering`)** :
   - `moves` et `seconds` : `three < two`.
   - `margin` : `three > two`.

---

## 4. Solveur de Puzzles (`solvePuzzle`)

Pour tout niveau solo avec situation pré-posée (`preList`), le solveur (`packages/game-core/src/tools/solver/solvePuzzle.ts`) analyse la grille pour garantir l'intérêt ludique du puzzle :

### Critères de validation d'un puzzle

- **Résoluble** : l'objectif `totalPoint` peut être atteint.
- **Seuil 3★ exact** : `stars.three === optimum` (3 étoiles exige la perfection absolue).
- **Résistance à la stratégie gloutonne** : `optimum < greedyMoves`. Le puzzle ne doit pas se résoudre en jouant bêtement le coup immédiat qui ferme le plus de carrés ; il doit exiger de la planification.
- **Unicité relative** : `optimalCount <= 6` solutions optimales différentes pour éviter les puzzles triviaux à solutions multiples partout.

### Puzzle de référence (test de conformité)

- Grille 5x5, solo, P1 pré-posé en (0,0), (0,3), (1,0), (2,1), (2,2), (2,4), (3,0), (4,1), (4,2).
- Objectif 3 carrés : optimum attendu = 3 coups, gloutonne = 4 coups, solutions optimales = 6.

---

## 5. Styles d'IA (`aiStyle`)

Un niveau peut moduler le comportement de l'IA via le champ optionnel `aiStyle` :

- `'balanced'` (défaut) : profil d'IA standard issu de sa matrice de compétences.
- `'racer'` : orienté attaque (+10% attaque, -10% défense).
- `'blocker'` : orienté défense (+15% défense, -10% attaque).

Les valeurs résultantes sont strictement bornées entre 0% et 100% par `applyAiStyle`.

---

## 6. Bandes de Calibration & Taux de Victoire

La difficulté d'un niveau contre l'IA est mesurée par le script de simulation :

```bash
pnpm --filter game-core levels:report
```

Le script simule des parties contre trois profils automatisés de référence :

- **Profil « novice »** (`beginner-easy` joué comme joueur) : taux de victoire mesuré dans `calibrationBand.novice: [min, max]`.
- **Profil « occasionnel »** (`easy-moyen` joué comme joueur) : taux de victoire mesuré dans `calibrationBand.casual: [min, max]`.
- **Profil « expert »** (`moyen` joué comme joueur) : taux de victoire mesuré dans `calibrationBand.expert: [min, max]`.

### Bandes visées par archétype de rythme (Novice / Occasionnel / Expert)

| Rythme (`pacing`) | Novice | Occasionnel | Expert |
| :---------------- | :----- | :---------- | :----- |
| **`rest`**        | 75–90% | 90%+        | 95%+   |
| **`rise`**        | 60–75% | 80–92%      | 90%+   |
| **`peak`**        | 45–60% | 70–85%      | 85–95% |
| **`boss`**        | 25–40% | 55–70%      | 80–90% |

Le niveau 6 (mini-boss du chapitre 1) reste accessible en 2 ou 3 tentatives pour un novice grâce à sa bande 45–60% et sa régulation précoce (`adaptiveStart: 1`). L'accès à l'Arène se déverrouille désormais à la conclusion du Chapitre 2 (victoire sur le niveau 12, boss du Chapitre 2, ou 780 XP cumulés).

---

## 7. Pacing et Détection d'Anomalies de Courbe

Chaque niveau d'un chapitre est étiqueté par une balise `pacing` :

- `'rise'` : montée en tension standard.
- `'peak'` : sommet de difficulté ou niveau d'épreuve tactique.
- `'rest'` : niveau de respiration ou de récompense (plus accessible).
- `'boss'` : duel de fin de chapitre.
- `'puzzle'` : niveau puzzle / défi sous contrainte stricte.

Tags de rythme assignés pour les chapitres 1 et 2 (niveaux 1 à 12) :
`1 rest, 2 rise, 3 rise, 4 puzzle, 5 rise, 6 peak, 7 rest, 8 rise, 9 peak, 10 puzzle, 11 rise, 12 boss`.

Le rapport de calibration affiche la courbe visuelle de difficulté du chapitre et détecte automatiquement trois anomalies de rythme :

1. **Deux pics consécutifs** : deux niveaux consécutifs avec `pacing === 'peak'`.
2. **Pic précoce** : un niveau `'peak'` avant le niveau 6.
3. **Respiration non respectée** : un niveau `'rest'` moins facile ou égal au niveau précédent (`casualRate <= previous.casualRate`).

---

## 8. Régulation Adaptative & Enseignement Tactique

### Régulation Adaptative (`computeAdaptiveTuning`)

Lorsqu'un joueur subit des échecs consécutifs sur un niveau, le système ajuste silencieusement les compétences de l'IA sans casser l'immersion :

- **Régulation standard (`adaptiveStart = 2`)** : démarre au 2e échec consécutif.
- **Régulation précoce (`adaptiveStart = 1`)** : fixée sur les niveaux clés 6 et 9 (l'échelle démarre dès le 1er échec).

| Échecs (standard / précoce) | Malus Attaque | Malus Défense | Indice d'inactivité (6 s) |
| :-------------------------- | :------------ | :------------ | :------------------------ |
| **0 / —**                   | Aucun         | Aucun         | Aucun                     |
| **1 / —**                   | Aucun         | Aucun         | Aucun                     |
| **2 / 1**                   | -3 points     | -5 points     | Aucun                     |
| **3 / 2**                   | -5 points     | -10 points    | Aucun                     |
| **4 / 3**                   | -8 points     | -15 points    | Actif (anneau tactique)   |
| **5+ / 4+**                 | -10 points    | -20 points    | Actif (anneau tactique)   |

- **Plancher de sécurité** : les taux effectifs d'attaque et de défense de l'IA ne peuvent jamais descendre sous ceux du palier d'IA immédiatement inférieur (et jamais sous 0 au palier le plus bas).
- **Remise à zéro** : le compteur d'échecs est remis à 0 dès la victoire.
- **Portée** : duels contre l'IA (boss inclus). Exclus : tutoriels et puzzles solo.
- **Indice silencieux** : réutilise l'anneau du coach (`intent: 'best'`) sans message textuel ni alerte intrusive.

### Enseignement de la Fourchette (`fork`)

- La menace double (créer deux opportunités de carré en un seul coup) est formalisée comme l'intent `'fork'` dans le moteur d'indices.
- Le niveau 14 initie explicitement le joueur à cette mécanique : après 10 secondes d'inactivité, un anneau cible le coup de fourchette et affiche une bulle pédagogique concise : _« Deux menaces à la fois »_ (_"Two threats at once"_).

### Métriques Statistiques Locales (`statsSchema`)

- **`attempts`** : nombre total de parties lancées ayant abouti (victoire, défaite ou abandon).
- **`victories`** : nombre total de victoires remportées.
- **`totalMoves`** : cumul de tous les points posés par le joueur sur l'ensemble des tentatives.
- **`averageMoves`** : nombre moyen de coups **par tentative terminée** (`totalMoves / attempts`), reflétant l'effort global engagé par tentative.
- **`totalDurationMs`** : cumul du temps de réflexion et de jeu joueur (en ms) sur l'ensemble des tentatives.
- **`averageDurationMs`** : durée moyenne **par tentative terminée** (`totalDurationMs / attempts`), en millisecondes.

### Calibrations des Chapitres 1 & 2

#### Chapitre 1

- **Niveau 1** : `rest` (solo, tutoriel construction).
- **Niveau 2** : `rise` (5x5, IA 3 `balanced`, cible 1 carré, pré-posé joueur 2 pts) — 3★ à $\le$ 5 coups.
- **Niveau 3** : `rise` (5x5, IA 3 `balanced`, cible 2 carrés) — 3★ à $\le$ 8 coups.
- **Niveau 4** : `puzzle` (3x3, 1 coup, puzzle de blocage, IA 3).
- **Niveau 5** : `rise` (5x5, IA 3 `balanced`, cible 2 carrés) — 3★ à $\le$ 8 coups.
- **Niveau 6 (Mini-Boss)** : `peak` (6x6, IA 3 `blocker`, mode fat, 12 coups, adaptiveStart 1) — Novice ~33%, Occasionnel ~70%, Expert ~88%.

#### Chapitre 2

- **Niveau 7** : `rest` (8x8, IA 3 `balanced`, maxSquares, 25 coups, pré-posé joueur 2 pts).
- **Niveau 8** : `rise` (8x8, IA 4 `blocker`, cible 1 carré).
- **Niveau 9** : `peak` (5x5, IA 5 `racer`, cible 2 carrés, 10 coups, adaptiveStart 1).
- **Niveau 10** : `puzzle` (5x5 solo pré-posé, 5 coups).
- **Niveau 11** : `rise` (6x6, IA 5 `balanced`, maxSquares, chronoTurn 10 s).
- **Niveau 12 (Boss)** : `boss` (5x5, IA 6 `balanced`, cible 3 carrés, 11 coups) — Novice ~12%, Occasionnel ~29%, Expert ~53%.

### Calibration & Pacing du Chapitre 3 (Table Finale)

Recalibrage appliqué suite aux tests réels pour assurer un équilibre précis et progressif :

| Niveau | Rythme | Palier (`iaLevel`) | Style      | Avance IA (`preList`) | Contraintes clés                               | Bande Expert | Bande Occasionnel | Seuil 2★ | Seuil 3★ |
| :----- | :----- | :----------------- | :--------- | :-------------------- | :--------------------------------------------- | :----------- | :---------------- | :------- | :------- |
| **13** | `rest` | 4 (`easy`)         | `balanced` | —                     | 6x6, cible 3 carrés                            | 85–100%      | 75–90%            | 12 coups | 10 coups |
| **14** | `rise` | 5 (`easy-moyen`)   | `blocker`  | —                     | 7x7, cible 4 carrés, tuto fourchette           | 65–80%       | 40–55%            | 16 coups | 13 coups |
| **15** | `rest` | — (solo)           | —          | —                     | 6x6, cible 2 carrés, 8 coups, point doré (2,2) | —            | —                 | 7 coups  | 6 coups  |
| **16** | `peak` | 5 (`easy-moyen`)   | `blocker`  | —                     | 6x6, cible 4 carrés, chrono 75 s               | 55–75%       | 35–50%            | 40 s     | 33 s     |
| **17** | `rest` | — (solo)           | —          | —                     | 5x5, cible 3 carrés, 5 coups, obstacle (3,0)   | —            | —                 | 4 coups  | 3 coups  |
| **18** | `rise` | 5 (`easy-moyen`)   | `racer`    | 2 pts : (1,1), (6,6)  | 8x8, maxSquares                                | 55–75%       | 25–45%            | +25 éct  | +36 éct  |
| **19** | `peak` | 6 (`moyen`)        | `balanced` | —                     | 8x8, maxSquares, chronoTurn 8 s, 4 inactifs    | 50–65%       | 25–40%            | +10 éct  | +19 éct  |
| **20** | `rest` | 5 (`easy-moyen`)   | `balanced` | —                     | 7x7, cible 3 carrés, 18 coups                  | 70–90%       | 45–65%            | 13 coups | 10 coups |
| **21** | `peak` | — (solo)           | —          | —                     | 6x6, cible 2 carrés, 4 coups, pré-posé         | —            | —                 | 3 coups  | 2 coups  |
| **22** | `boss` | 7 (`moyen-hard`)   | `racer`    | —                     | 9x9, maxSquares                                | 25–45%       | 5–20%             | +50 éct  | +62 éct  |

---

## 9. Procédure pour Ajouter ou Modifier un Niveau

1. **Définir la fiche de niveau** dans le fichier JSON du chapitre (`apps/mobile/src/modules/adventure/data/chapter-X.json`), incluant `pacing` et éventuellement `calibrationBand`.
2. **Choisir l'archétype et la métrique d'étoiles** (`moves`, `seconds` ou `margin`).
3. **Si le niveau est un puzzle** :
   - Écrire un test de validation avec `validatePuzzle` dans `packages/game-core/src/tools/solver/solvePuzzle.test.ts`.
   - Vérifier que `optimum < greedyMoves` et `optimalCount <= 6`.
4. **Vérifier les garde-fous automatiques** :
   - Lancer `pnpm check`. Le test de validation `adventureLevelValidation.test.ts` doit passer sans erreur.
5. **Évaluer la calibration et le pacing** (si duel contre l'IA) :
   - Lancer `pnpm --filter game-core levels:report` et vérifier les courbes et anomalies.
6. **Tester manuellement sur simulateur/navigateur** et mettre à jour `docs/session.md`.
