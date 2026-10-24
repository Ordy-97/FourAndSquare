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
3. **Spécification de l'IA (`iaLevel`)** :
   - Tout niveau avec `only: false` (duel contre l'IA) doit obligatoirement définir un `iaLevel` explicite (de 0 à 7).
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

Le script simule 300 parties contre deux joueurs de test automatisés :

- **Joueur de référence** (niveau moyen / standard) : taux de victoire visé **70% à 90%**.
- **Joueur faible de référence** (débutant / enfant) : taux de victoire visé **40% à 70%**.

Tout niveau dont les taux sortent de ces bandes est signalé `[HORS BANDE]` et nécessite un réajustement (taille de grille, style d'IA, niveau d'IA ou budget de coups).

---

## 7. Procédure pour Ajouter ou Modifier un Niveau

1. **Définir la fiche de niveau** dans le fichier JSON du chapitre (`apps/mobile/src/modules/adventure/data/chapter-X.json`).
2. **Choisir l'archétype et la métrique d'étoiles** (`moves`, `seconds` ou `margin`).
3. **Si le niveau est un puzzle** :
   - Écrire un test de validation avec `validatePuzzle` dans `packages/game-core/src/tools/solver/solvePuzzle.test.ts`.
   - Vérifier que `optimum < greedyMoves` et `optimalCount <= 6`.
4. **Vérifier les garde-fous automatiques** :
   - Lancer `pnpm check`. Le test de validation `adventureLevelValidation.test.ts` doit passer sans erreur.
5. **Évaluer la calibration** (si duel contre l'IA) :
   - Lancer `pnpm --filter game-core levels:report` et vérifier les taux de victoire.
6. **Tester manuellement sur simulateur/navigateur** et mettre à jour `docs/session.md`.
