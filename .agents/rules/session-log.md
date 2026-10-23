---
trigger: always_on
---

# Journal de session

- Au début de chaque tâche, lire docs/session.md (état actuel, prochaines étapes, questions ouvertes).
- À la fin de chaque tâche, mettre à jour docs/session.md : état actuel (dernier pnpm check et pnpm e2e : vert ou rouge, avec la date), ligne du prompt dans l'historique, nouvelles décisions, nouvelles questions ouvertes.
- Ne jamais effacer l'historique : ajouter. Ne rien inventer : écrire « à renseigner » si une information manque.
- Après chaque commit, noter son hash dans l'historique.
