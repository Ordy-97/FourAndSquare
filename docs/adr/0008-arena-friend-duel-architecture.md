# ADR 0008 — Mode Arène : Duel contre un ami (invitation par code et mises sécurisées)

- **Statut :** Accepté
- **Date :** 27 novembre 2026

## Contexte

La section 11 du cahier des charges V1.0 spécifie le mode **Arène en ligne** avec trois sous-modes (Matchmaking classé, Contre un ami, FAS TV). Pour cette livraison, nous implémentons le sous-mode **Contre un ami (11.2.B)** : création d'un salon privé avec code à 4 caractères et lien de partage direct, système de mises en pièces par paliers (11.3), chronomètre par tour synchronisé, tolérance 3 tours d'inactivité, grâce de reconnexion de 20 secondes (11.4), chat rapide bilingue fermé de 10 expressions avec anti-spam 3 s et bouton muet (11.5), et revanche instantanée.

## Décisions d'architecture

1. **Règles partagées dans `packages/game-core/src/arena/` :**
   - Les constantes de paliers (`friendly`, `discovery`, `classic`, `elite`), le générateur/validateur de codes à 4 caractères sans caractères ambigus (`0/O/1/I/L`), le calcul d'éligibilité (pièces + seuil `1000 XP` pour Élite), le calcul du règlement (`computeArenaSettlement`), la construction de `LevelConfig` et la règle des 3 timeouts consécutifs sont des fonctions pures testées dans `game-core`.

2. **Autorité serveur et escrow atomique (`supabase/migrations/20261127000000_create_arena_tables.sql` + Edge Function `arena-api`) :**
   - Toutes les tables (`arena_players`, `arena_rooms`, `arena_moves`, `arena_chat_messages`, `arena_ledger`) ont RLS activée dès leur création.
   - Aucune écriture client directe n'est autorisée : toute mutation de solde, création/annulation/jonction de salon, coup joué, timeout, heartbeat, abandon et revanche passe par l'Edge Function `arena-api` (`service_role`) et des transactions SQL `SECURITY DEFINER` avec verrouillage `FOR UPDATE` ordonné par `id` (anti-deadlock) et journalisation immuable dans `arena_ledger`.
   - Chaque coup est idempotent via `client_move_id` unique et verrouillé optimistiquement par `state_version`.
   - La parité entre le moteur pur de `arena-api/engine.ts` et `@fourandsquare/game-core` est vérifiée automatiquement par le test Vitest `engineParity.test.ts`.

3. **Synchronisation temps réel et résilience :**
   - Abonnement Supabase Realtime (`postgres_changes` sur `arena_rooms` et `arena_chat_messages`) complété par une resynchronisation automatique sur `visibilitychange` et `online`, un heartbeat toutes les 5 s détectant l'absence adverse après 12 s pour démarrer la fenêtre de grâce de 20 s, et un décompte côté client recalé sur `serverNow` (`serverOffsetMs`).

4. **Port de transport injectable (`ArenaTransportPort`) :**
   - L'UI et les hooks communiquent exclusivement via `ArenaTransportPort` (`supabaseArenaAdapter` en production, `createInMemoryArenaTransport` avec pont `BroadcastChannel` en tests unitaires et E2E Playwright 2 onglets sous garde `import.meta.env.DEV`).

5. **Avatars locaux hors-ligne :**
   - Utilisation de `@dicebear/core` + `@dicebear/collection` (`thumbs`, licence MIT) rendu en SVG encodé en data URI dans MUI `<Avatar>` (aucun `dangerouslySetInnerHTML`).

## Points à préciser (`TODO(spec)`)

- Duel amical sans mise (`stake = 0`) : facteurs d'XP provisoires fixés à `10 × score` (victoire) et `5 × score` (défaite/égalité).
- Paramètres disponibles pour l'hôte en salon privé : tailles de grille `5, 6, 8` (défaut `6`), chrono `10, 15, 20 s` (défaut `15 s`), objectif `0 (grille pleine), 3, 5, 10`.
- Reprise / fusion d'un solde hors-ligne vers un compte existant : le coffre de bienvenue (`+400 pièces`) est crédité à l'inscription Arène ; les ajustements ultérieurs de pièces hors-ligne ne s'additionnent pas au portefeuille serveur pour éviter toute duplication.
