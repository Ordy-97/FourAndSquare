# Mapping des Niveaux (1-7, 9-12) vers LevelConfig

Ce document établit la preuve formelle que les niveaux 1 à 7 et 9 à 12 du cahier des charges FourAndSquare sont directement et intégralement exprimables avec le schéma Zod `LevelConfig` de `packages/game-core`, sans ajout de champ ad-hoc.

## Schéma LevelConfig de référence

Tous les niveaux utilisent exclusivement les attributs suivants :

- `nbCol` (nombre de colonnes, obligatoire)
- `nbRow` (nombre de lignes, obligatoire)
- `only` (booléen, mode solo sans alternance)
- `iaLevel` (niveau IA de 0 à 7, minimum 3 en mode aventure)
- `mode` (`'normal' | 'chronoTurn' | 'fat' | 'targetScore'`)
- `victoryCondition` (`'targetScore' | 'maxSquares' | 'fat' | 'noConcede'`)
- `coups` (budget maximal de coups pour le joueur humain p1)
- `totalPoint` (nombre de carrés cible à former)
- `totalTime` (temps global maximal alloué, en secondes)
- `inactiveDots` (points inactifs de la grille)
- `pointToHit` (point cible obligatoire pour valider les carrés)
- `preList` (points déjà posés au démarrage avec leur couleur)
- `stars` (critères 2 et 3 étoiles : `{ metric: 'moves' | 'seconds' | 'margin', two, three }`)
- `aiStyle` (optionnel : `'balanced' | 'racer' | 'blocker'`)
- `coup2`, `coup3` (anciens seuils de coups conservés pour compatibilité descendante)

---

## Tableau de synthèse des niveaux

| Niveau | Description / Mécanique                    | Grille | Mode         | Victoire      | Coups (p1)   | Étoiles (2 / 3) | Paramètres clés                          |
| ------ | ------------------------------------------ | ------ | ------------ | ------------- | ------------ | --------------- | ---------------------------------------- |
| **1**  | Tutoriel Solo : former son premier carré   | 4x4    | `normal`     | `targetScore` | 4            | 4 / 4           | `only: true`, `totalPoint: 1`            |
| **2**  | Premier duel contre IA débutante           | 4x4    | `normal`     | `targetScore` | 0 (illimité) | 6 / 4           | `iaLevel: 1`, `totalPoint: 1`            |
| **3**  | Découverte des combos et grands carrés     | 5x5    | `normal`     | `targetScore` | 0            | 8 / 6           | `iaLevel: 1`, `totalPoint: 2`            |
| **4**  | Puzzle de blocage : contrer l'adversaire   | 3x3    | `normal`     | `noConcede`   | 1            | 1 / 1           | `preList`, `pointToHit: (1,1)`           |
| **5**  | Obstacles : points inactifs sur la grille  | 5x5    | `normal`     | `targetScore` | 0            | 10 / 8          | `inactiveDots: [(2,2)]`, `totalPoint: 2` |
| **6**  | Mode FAT : premier joueur à 3 carrés       | 6x6    | `fat`        | `fat`         | 0            | 12 / 8          | `iaLevel: 2`, `totalPoint: 3`            |
| **7**  | Défi d'endurance : limite de 25 coups      | 7x7    | `normal`     | `maxSquares`  | 25           | 20 / 15         | `iaLevel: 2`                             |
| **8**  | _(Hors périmètre R1 - boss)_               | -      | -            | -             | -            | -               | -                                        |
| **9**  | Course contre la montre (chrono global)    | 5x5    | `normal`     | `targetScore` | 0            | 8 / 6           | `totalTime: 60`, `totalPoint: 3`         |
| **10** | Puzzle d'efficacité : moins de 5 coups     | 5x5    | `normal`     | `targetScore` | 5            | 4 / 3           | `preList`, `totalPoint: 2`               |
| **11** | Duel chrono par tour (timeout = saut)      | 5x5    | `chronoTurn` | `targetScore` | 0            | 10 / 7          | `iaLevel: 3`, `totalPoint: 3`            |
| **12** | Maîtrise parfaite : sans concéder de point | 5x5    | `normal`     | `noConcede`   | 0            | 12 / 9          | `iaLevel: 4`, `totalPoint: 3`            |

---

## Configurations LevelConfig exactes

### Niveau 1 : Solo tutoriel (4x4, 1 carré en 4 coups)

```json
{
  "nbRow": 4,
  "nbCol": 4,
  "only": true,
  "totalPoint": 1,
  "coups": 4,
  "coup2": 4,
  "coup3": 4,
  "victoryCondition": "targetScore",
  "mode": "normal"
}
```

### Niveau 2 : Premier duel IA

```json
{
  "nbRow": 4,
  "nbCol": 4,
  "only": false,
  "iaLevel": 1,
  "totalPoint": 1,
  "coup2": 6,
  "coup3": 4,
  "victoryCondition": "targetScore",
  "mode": "normal"
}
```

### Niveau 3 : Combos et multi-carrés

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "iaLevel": 1,
  "totalPoint": 2,
  "coup2": 8,
  "coup3": 6,
  "victoryCondition": "targetScore",
  "mode": "normal"
}
```

### Niveau 4 : Puzzle de blocage

```json
{
  "nbRow": 3,
  "nbCol": 3,
  "only": false,
  "coups": 1,
  "coup2": 1,
  "coup3": 1,
  "victoryCondition": "noConcede",
  "mode": "normal",
  "pointToHit": { "row": 1, "col": 1 },
  "preList": [
    { "point": { "row": 0, "col": 0 }, "player": "player2" },
    { "point": { "row": 0, "col": 1 }, "player": "player2" },
    { "point": { "row": 1, "col": 0 }, "player": "player2" }
  ]
}
```

### Niveau 5 : Obstacles (inactiveDots)

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "iaLevel": 2,
  "totalPoint": 2,
  "inactiveDots": [{ "row": 2, "col": 2 }],
  "coup2": 10,
  "coup3": 8,
  "victoryCondition": "targetScore",
  "mode": "normal"
}
```

### Niveau 6 : Mode FAT

```json
{
  "nbRow": 6,
  "nbCol": 6,
  "only": false,
  "iaLevel": 2,
  "totalPoint": 3,
  "coup2": 12,
  "coup3": 8,
  "victoryCondition": "fat",
  "mode": "fat"
}
```

### Niveau 7 : Limite de 25 coups

```json
{
  "nbRow": 7,
  "nbCol": 7,
  "only": false,
  "iaLevel": 2,
  "coups": 25,
  "coup2": 20,
  "coup3": 15,
  "victoryCondition": "maxSquares",
  "mode": "normal"
}
```

### Niveau 9 : Chrono global (60 secondes)

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "iaLevel": 2,
  "totalTime": 60,
  "totalPoint": 3,
  "coup2": 8,
  "coup3": 6,
  "victoryCondition": "targetScore",
  "mode": "normal"
}
```

### Niveau 10 : Puzzle d'efficacité (< 5 coups)

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "coups": 5,
  "coup2": 4,
  "coup3": 3,
  "totalPoint": 2,
  "victoryCondition": "targetScore",
  "mode": "normal",
  "preList": [
    { "point": { "row": 0, "col": 0 }, "player": "player1" },
    { "point": { "row": 0, "col": 1 }, "player": "player1" },
    { "point": { "row": 1, "col": 0 }, "player": "player1" },
    { "point": { "row": 3, "col": 3 }, "player": "player1" },
    { "point": { "row": 3, "col": 4 }, "player": "player1" },
    { "point": { "row": 4, "col": 3 }, "player": "player1" }
  ]
}
```

### Niveau 11 : Duel chrono par tour

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "iaLevel": 3,
  "totalPoint": 3,
  "coup2": 10,
  "coup3": 7,
  "victoryCondition": "targetScore",
  "mode": "chronoTurn"
}
```

### Niveau 12 : Victoire parfaite (noConcede)

```json
{
  "nbRow": 5,
  "nbCol": 5,
  "only": false,
  "iaLevel": 4,
  "totalPoint": 3,
  "coup2": 12,
  "coup3": 9,
  "victoryCondition": "noConcede",
  "mode": "normal"
}
```
