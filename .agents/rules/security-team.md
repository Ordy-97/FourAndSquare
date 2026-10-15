---
trigger: always_on
---

# Sécurité et travail en équipe

- Aucun secret dans le dépôt. Variables dans .env.local (ignoré), modèle dans .env.example. La clé service_role Supabase n'existe jamais côté client.
- Toute table Supabase (R2+) a RLS activée dès sa création. Toute logique touchant pièces/mises/achats est côté serveur.
- Pas de dangerouslySetInnerHTML, pas d'eval. Entrées validées par Zod. Dépendances épinglées, `pnpm audit` en CI.
- Données locales : stockage versionné avec migrations, jamais de logique qui fait confiance au contenu sans validation.
- Équipe : branches courtes (feat/, fix/), PR petites, CI obligatoire (GitHub Actions), README et docs/ à jour avec chaque module.
- Quand une information manque dans le cahier des charges, ne rien inventer : le signaler dans la réponse et placer une constante TODO(spec) clairement nommée.
