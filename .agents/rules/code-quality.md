---
trigger: always_on
---

# Qualité de code

- Fichier : 150 lignes max (idéal < 100), appliqué par ESLint max-lines (blancs et commentaires exclus). Fonction : 40 lignes max, complexité 10, 4 paramètres max.
- Un fichier = une responsabilité. Si un fichier approche 120 lignes, le découper avant de continuer.
- TypeScript strict, pas de any, pas de non-null assertion. Exports nommés. Données immuables.
- Pas de nombre ou texte magique : constantes dans des fichiers config/ nommés (ex. MAX_LIVES, LIFE_REGEN_MINUTES, ONLINE_UNLOCK_XP).
- Fonctions pures dans game-core. Hasard et horloge toujours injectés (RandomPort, ClockPort).
- Données externes (stockage, réseau, JSON de niveaux) validées avec Zod à la frontière.
- Tests Vitest obligatoires pour game-core (couverture visée > 90 %) et pour chaque service métier. Pas de test = pas de merge.
- Pas de commentaire qui répète le code. Commenter le « pourquoi » uniquement.
- Chaque tâche se termine par `pnpm check` (lint + typecheck + test + build) au vert.
- Commits Conventional Commits, petits et atomiques. Décisions d'architecture notées dans docs/adr/.
