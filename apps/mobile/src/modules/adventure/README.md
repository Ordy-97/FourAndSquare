# Module Adventure

Campagne par chapitres affichée sur une Map verticale, fiches d'objectifs de niveau et écran de partie minimal.

## Architecture

- **Offline-first & Data-driven** : Les niveaux sont des fichiers JSON validés (`chapter-1.json`, `chapter-2.json`), jamais du code.
- **Réutilisation sans duplication** :
  - `packages/game-core` : Schémas `LevelConfig`, règles de plateau, calcul des étoiles.
  - `modules/economy` : Persistance des étoiles par niveau, pièces et vies.
  - `modules/board` : Rendu du plateau Canvas (`BoardCanvas`) et moteur de session (`useGameSession`).
- **Persistance locale** : Seuls les chapitres débloqués par achat (`boughtChapters`) sont persistés dans ce module via `StoragePort`.
- **Remplacement distant (R2)** : `LevelRepository` est conçu sous forme d'interface pour être branché à une API distante en Release 2.

## Contrat Public (`index.ts`)

```typescript
// Modèle & Validation Zod
export { adventureLevelSchema, chapterSchema };
export type { AdventureLevel, Chapter, ObjectiveDescription };

// Services & Fonctions pures
export {
  LocalLevelRepository,
  getLevelRepository,
  setLevelRepository,
  computeNodePositions,
  isChapterUnlocked,
  isLevelUnlocked,
  getActiveLevel,
  describeObjective,
};

// Hooks & Composants
export { useAdventure };
export { MapScreen, AdventurePlayScreen, ObjectiveDrawer, ChapterPortal };
```
