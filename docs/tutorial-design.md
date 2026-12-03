# Conception des Scripts de Tutoriel FourAndSquare

Ce document définit la spécification et le format des scripts de tutoriel gamifiés dans FourAndSquare. Il permet d'ajouter des étapes d'apprentissage ou des défis guidés (niveaux hebdomadaires, chapitres futurs) sans modifier une seule ligne de code.

---

## 1. Principes de Design

- **Gamifié et non intrusif** : Le joueur reste totalement maître de son coup. La saisie n'est jamais bloquée.
- **Progression subtile** :
  1. _0 s à 4 s_ (`idleMs`) : Aucune aide visuelle superflue.
  2. _Après 4 s sans interaction_ : Un anneau d'indice fin pulse doucement sur l'intersection suggérée.
  3. _Après 8 s au total_ (`bubbleMs`) : Une bulle concise apparaît dans la bande de coach au-dessus du plateau.
- **Micro-apprentissage** : Tout texte de bulle contient **au maximum 6 mots**.
- **Sans punition** : Un coup qui ne valide pas l'étape fait trembler doucement le point posé (animation courte) et affiche immédiatement l'anneau d'indice, sans pénalité.
- **Mémorisation persistante** : Chaque étape validée est enregistrée via `StoragePort` (`fas_tutorial_v1`) et n'est jamais redéclenchée lors des futures sessions du niveau.

---

## 2. Structure dans le JSON de Niveau

Chaque niveau peut définir un tableau optionnel `tutorial` contenant une liste ordonnée d'étapes, ainsi que les options `showAids`, `consumesLife` et `introBubbleKey`.

```json
{
  "id": "level-1",
  "number": 1,
  "chapterId": "chapter-1",
  "nameKey": "adventure.levels.1.name",
  "showAids": true,
  "consumesLife": false,
  "tutorial": [
    {
      "id": "lvl1-build",
      "intent": "build",
      "idleMs": 4000,
      "bubbleMs": 8000,
      "bubbleKey": "adventure.tutorial.level1",
      "completeWhen": "squareFormed"
    }
  ],
  "config": {
    "nbRow": 4,
    "nbCol": 4,
    "only": true,
    "totalPoint": 1,
    "coups": 4,
    "coup2": 6,
    "coup3": 4,
    "victoryCondition": "targetScore",
    "mode": "normal"
  }
}
```

---

## 3. Référence des Champs

### `tutorial` (Array d'étapes)

| Champ          | Type     | Défaut   | Description                                                                    |
| -------------- | -------- | -------- | ------------------------------------------------------------------------------ |
| `id`           | `string` | _requis_ | Identifiant unique de l'étape pour la persistance locale (`completedStepIds`). |
| `intent`       | `enum`   | _requis_ | Objectif stratégique résolu par `getHint(state, player, intent)`.              |
| `idleMs`       | `number` | `4000`   | Délai sans interaction avant affichage de l'anneau d'indice (en ms).           |
| `bubbleMs`     | `number` | `8000`   | Délai total sans interaction avant affichage de la bulle d'aide (en ms).       |
| `bubbleKey`    | `string` | _requis_ | Clé i18n de la phrase de coaching (contrainte : ≤ 6 mots par langue).          |
| `completeWhen` | `enum`   | _requis_ | Événement déclenchant la complétion de l'étape.                                |
| `preList`      | `array`  | _aucun_  | Points pré-posés spécifiques à l'étape (niveaux guidés multi-étapes).          |
| `allowedCells` | `array`  | _aucun_  | Intersections jouables pour l'étape ; tout tap ailleurs tremble sans poser.    |

### Intents supportés (`intent`)

- `'build'` : Identifie le carré constructible ayant le plus de points du joueur ; propose le premier coin libre.
- `'complete'` : Coup fermant immédiatement un carré.
- `'block'` : 4e coin libre d'un carré adverse à 3 points pour contrer une menace imminente.
- `'chain'` : Coup créant un combo / réaction en chaîne (priorité 1 de l'IA).
- `'best'` : Meilleur coup calculé selon le profil difficile (IA niveau hard).

### Conditions de complétion (`completeWhen`)

- `'pointPlaced'` : N'importe quel point posé par le joueur.
- `'squareFormed'` : Fermeture réussie d'au moins un carré.
- `'blocked'` : Placement sur l'intersection bloquant la menace adverse.
- `'chained'` : Réalisation d'au moins 2 carrés d'affilée ou d'un combo lors d'un tour bonus.

### Options au niveau du `level`

- `showAids` (`boolean`, défaut `false`) : Active les traits visuels entre points pouvant former un carré. Actif aux niveaux 1 à 5, retiré à partir du niveau 6.
- `consumesLife` (`boolean`, défaut `true`) : Définit si l'échec consomme une vie joueur (`false` pour les niveaux tutoriels 1 à 5).
- `introBubbleKey` (`string`, optionnel) : Message affiché immédiatement à la première ouverture du niveau (ex. niveau 6 : _"Plus d'aide : à toi ! "_).
- `opponentIntroKey` (`string`, optionnel) : Clé `seenIntroKeys` déclenchant la carte de présentation « Toi contre Rouge » (niveau 2, première ouverture uniquement, ≤ 1,5 s).

### Détection de taps sans progrès (niveaux 1 à 5)

- `isProgressMove(stateBefore, move, player)` (`game-core/tactics`) détecte si le coup ferme un carré, porte un carré potentiel du joueur à ≥ 2 coins ou bloque une menace adverse.
- Après `aimlessMovesThreshold = 3` coups consécutifs sans progrès pendant le tour humain, l'anneau d'indice (`getHint`) et la bulle d'aide (`adventure.tutorial.aimlessHint`) s'affichent immédiatement (remis à zéro à chaque coup en progrès).

---

## 4. Ajout d'un Niveau Tutoriel Hebdomadaire (sans code)

Pour ajouter un niveau hebdomadaire guidé :

1. Ajouter la définition du niveau dans le JSON de données du chapitre ou de l'événement avec les étapes `tutorial`.
2. Définir les clés de traduction associées dans `src/shared/i18n/locales/{fr,en}/adventure.ts` (respecter la règle des 6 mots maximum).
3. Le moteur `useCoach`, le renderer `drawHintRing` et le composant `CoachStrip` prennent automatiquement en charge le guidage.
