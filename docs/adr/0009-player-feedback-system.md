# ADR 0009 — Système d'avis et de feedback joueur

- **Statut :** Accepté
- **Date :** 1er décembre 2026

## Contexte

FourAndSquare nécessite un dispositif de collecte d'avis joueur léger (1 à 2 taps), non intrusif et prêt pour le passage natif (P10), fonctionnant hors-ligne en PWA et sans jamais demander de donnée personnelle (ni nom, ni e-mail).

## Décisions d'architecture

1. **Séparation stricte entre Sentiment et Feedback exploitable :**
   - **Sentiment (`negative` / `neutral` / `positive`) :** recueilli après célébration d'une victoire boss (à partir du niveau 12). Un tap positif remercie le joueur et appelle `StoreReviewPort.request()` (adaptateur `NoopStoreReviewAdapter` en PWA, préparé pour l'API native en P10). Un tap neutre ou négatif ouvre le panneau `FeedbackSheet` avec le sentiment prérempli.
   - **Feedback structuré (`categories`, `message` ≤ 500 car., contexte automatique) :** collecté via `FeedbackSheet` (déclencheur `bossSurvey` ou `manual` dans Paramètres) ou en 1 tap via `DifficultyChip` (`kind: 'difficulty'`, catégorie `'tooHard'`) après ≥ 3 échecs consécutifs sur un niveau.

2. **Système piloté par la configuration et registre déclaratif :**
   - Tous les seuils, limites (`cooldownDays: 30`, `maxSurveyPrompts: 3`, `maxDismissals: 2`, `difficultyFailStreak: 3`, `messageMaxLength: 500`, `queueMaxSize: 20`), catégories et options de sentiment résident exclusivement dans `apps/mobile/src/modules/feedback/config/feedbackConfig.ts`.
   - Les points d'entrée sont enregistrés dans `feedbackTriggers.ts` (`{ id, surface, isEligible(context, state) }`) et évalués par des fonctions pures.

3. **Arbitre de sollicitations de session (`shared/lib/sessionPromptArbiter.ts`) :**
   - Un arbitre léger en mémoire garantit au plus **une seule sollicitation** par session entre l'opt-in Push, l'installation PWA, la visite guidée Boutique, la modale d'Arène et l'enquête de satisfaction boss (`bossSurvey`). Si une autre sollicitation a déjà eu lieu durant la session, `bossSurvey` s'efface silencieusement jusqu'à la prochaine occasion.

4. **Résilience hors-ligne et idempotence (`fourandsquare:feedback:v1`) :**
   - L'état et la file d'attente sont persistés via `createVersionedStorage` et validés par Zod à la lecture (repli sûr sur l'état par défaut en cas de corruption).
   - Chaque entrée porte un `clientId` (UUID) unique : en ligne, l'envoi passe immédiatement via `FeedbackTransportPort` (`supabaseFeedbackAdapter` en production, `createInMemoryFeedbackTransport` en tests/E2E) ; hors-ligne ou en cas d'erreur réseau, l'entrée est mise en file (plafond `20`, abandon des plus anciennes) et vidée au démarrage ainsi que sur l'événement `online`. Une violation d'unicité `23505` sur `client_id` est traitée comme un succès idempotent.

5. **Confidentialité et sécurité Supabase (`20261201000000_feedback_entries.sql`) :**
   - Table `feedback_entries` avec contraintes `CHECK` sur les énumérations et la longueur du message, RLS activée avec politique `insert_only` (aucune lecture cliente), et vue agrégée `feedback_difficulty_by_level` restreinte à `service_role`.
   - Aucun texte libre n'est transmis dans `analyticsService` (`feedback_prompted`, `feedback_submitted`, `feedback_dismissed` n'envoient que `trigger`, `levelId`, `sentiment`).

## Points à préciser (`TODO(spec)`)

- `TODO_SPEC_P10_STORE_REVIEW` (`apps/mobile/src/modules/feedback/services/storeReviewPort.ts`) : sélection et branchement du plugin natif In-App Review Android/iOS lors du jalon P10 Capacitor.
