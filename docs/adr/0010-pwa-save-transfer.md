# ADR 0010 — Transfert de progression PWA (navigateur → application installée)

- **Statut :** Accepté
- **Date :** 1er décembre 2026

## Contexte

Lorsqu'un joueur commence FourAndSquare dans son navigateur mobile puis ajoute l'application à l'écran d'accueil, il peut repartir d'une sauvegarde vierge à l'ouverture de la PWA :

- **Sur iOS (Safari → Écran d'accueil) :** iOS attribue un conteneur de stockage isolé (`localStorage` / `CapacitorStorage`) aux web apps en mode `standalone`, séparé de Safari.
- **Sur Android (Chrome) :** l'origine et le stockage sont en principe partagés si le manifeste est stable (`id: './'`, `start_url: './'`, `scope: './'`), mais un changement de navigateur ou une installation depuis un navigateur tiers isole également les données.
- **Diagnostic complémentaire :** `useFirstLaunchRedirect` redirigeait tout état vierge vers `/first-launch`, entrant en course avec une restauration au démarrage ou masquant l'option de récupération en mode `standalone` ; `id` manquait dans le manifeste Web et `beforeinstallprompt` n'était pas capturé au chargement du module `shared/pwa/usePwaInstall.ts`.

## Décisions d'architecture

1. **Manifeste stable et guide d'installation allégé :**
   - Ajout de `id: './'` dans `apps/mobile/vite.config.ts` en complément de `start_url: './'` et `scope: './'`.
   - Simplification de `PwaInstallDialog` / `PwaInstallSteps` (FR/EN) pour des instructions directes mentionnant explicitement **Safari** (iOS) et **Chrome** (Android / Ordinateur).
   - Appel non bloquant à `navigator.storage.persist()` au premier lancement.

2. **Registre déclaratif des clés transférables (`saveTransferConfig.ts`) :**
   - Liste unique de **9 clés** (`fourandsquare_economy_v1`, `fas_adventure_v1`, `fourandsquare_adventure_stats_v1`, `fas_tutorial_v1`, `fourandsquare:tour:v1`, `fourandsquare:settings:v1`, `fourandsquare:salon:v1`, `fourandsquare:feedback:v1`, `fourandsquare_arena_v1`).
   - Exclusion stricte des clés locales à l'appareil/session (`fas_push_device_id`, `fas_push_prompt_v1`, `pwa_install_dismissed`, `analytics_opt_out`, `fas_analytics_session_id`, `fas_map_scroll_y`, etc.).

3. **Transfert éphémère à usage unique via Supabase (`save_transfers` + Edge Function `save-transfer`) :**
   - Table `public.save_transfers` (RLS activée sans politique cliente, purge horaire `pg_cron`), stockant le hash SHA-256 d'un code à 6 caractères sans ambiguïté (`ARENA_CODE_ALPHABET`, TTL 24 h) et le paquet JSON (≤ 64 Ko).
   - L'Edge Function `save-transfer` (`create` / `redeem`) applique un rate-limit horaire par empreinte d'appareil (`save_transfer_attempts`), consomme atomiquement `consumed_at` en une requête, et renvoie une réponse identique (`404 INVALID_OR_EXPIRED_CODE`) pour code inexistant, expiré ou déjà utilisé.

4. **Restauration migrée, règle de fusion explicite et repli Plan B :**
   - Chaque clé restaurée repasse par `createVersionedStorage` (migrations séquentielles, ex. Économie `v1 → v2`, + `safeParse` Zod) ; une clé corrompue est ignorée et journalisée sans bloquer les autres, puis les stores Zustand sont rechargés en mémoire sans rechargement brutal de la page.
   - **Règle de fusion :** restauration directe si la sauvegarde locale est neuve ; sinon choix explicite dans `SaveMergeChoiceSheet` avec résumé comparatif (`Niveau`, `Étoiles`, `Pièces`).
   - **Double parcours :** attachement automatique `?restore=CODE` via `history.replaceState` à l'ouverture du guide d'installation ou acceptation `beforeinstallprompt` + carte Plan B non bloquante en mode `standalone` + section Paramètres « Sauvegarde & Transfert ».

## Conséquences et évolution future

- Ce format de paquet versionné `{ formatVersion, createdAt, appVersion, entries }` et le port `SaveTransferPort` constituent le socle direct de la future sauvegarde cloud liée au compte utilisateur (R2+/authentifiée), en remplaçant le code temporaire par un coffre lié au `user_id`.
- Validation terrain iPhone Safari et Android Chrome à consigner après test sur appareil réel (passage automatique via URL vs Plan B).
