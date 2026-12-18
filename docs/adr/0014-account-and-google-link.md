# ADR 0014 : Compte invisible, sauvegarde en ligne et liaison Google (Lot 6)

- **Statut** : Accepté
- **Date** : 2026-12-16
- **Lot** : Lot 6 (`FEATURE_FLAGS.account`)

## Contexte

FourAndSquare est offline-first : un joueur doit pouvoir jouer immédiatement sans écran de connexion ni perte de progression. Pour préparer la Ligue hebdomadaire (Lot 7) et la synchronisation multi-appareils, chaque joueur reçoit un compte invisible dès qu'il dispose du réseau, sa progression est sauvegardée en ligne, et il peut lier son compte à Google à tout moment (ou via des rappels ciblés).

Sur Android 10+, les flux OAuth externes et natifs ont des contraintes distinctes :

1. **Voie A — `supabase.auth.linkIdentity({ provider: 'google' })` (PKCE + App Links / `/auth/callback`)** :
   - Préserve nativement l'`auth.uid()` anonyme existant lors de la première liaison.
   - S'appuie sur les App Links déjà configurés sur `fourandsquare.fr` (ADR 0012) pour le retour dans l'application Android, et sur `/auth/callback` en PWA.
   - Zéro dépendance native supplémentaire (pas de couplage à Google Play Services / Credential Manager ni de divergence de version entre Android 10 et 15).
2. **Voie B — Connexion Google native (`@capawesome/capacitor-google-sign-in` / Credential Manager + `signInWithIdToken`)** :
   - Nécessite une configuration SHA-1/SHA-256 dédiée, un plugin natif tiers supplémentaire et ne permet pas une liaison directe d'un compte anonyme sans passer par une fusion manuelle ou des appels Edge dédiés lorsque le compte Google est nouveau vs déjà existant.
   - Comportement différent entre PWA et Android, augmentant la surface de maintenance et de test.

## Décision

1. **Voie retenue pour la liaison Google** : `supabase.auth.linkIdentity({ provider: 'google' })` avec flux PKCE (`detectSessionInUrl: true`), retour via App Links `https://fourandsquare.fr/auth/callback` sur Android 10+ et route `/auth/callback` en PWA. C'est la voie la plus fiable et homogène sur Android 10+ et PWA.
2. **Compte invisible** :
   - Au premier lancement avec réseau (drapeau `account` actif), `supabase.auth.signInAnonymously()` crée une session persistée via `Capacitor Preferences` sur Android et `localStorage` en PWA.
   - Hors ligne : le jeu reste 100 % jouable ; la création est retentée avec un délai croissant au retour du réseau.
   - Protection anti-abus : `TODO(spec)` sur le fournisseur de captcha invisible (Turnstile / hCaptcha) à activer dans Supabase Auth pour les connexions anonymes.
3. **Sauvegarde en ligne (`player_saves`)** :
   - Même format `SaveTransferPacket` que le transfert par code (`TRANSFERABLE_STORAGE_KEYS`), plafonné à 256 Ko côté base et client.
   - Déclenchement : 30 s après modification d'une clé transférable ou à la mise en arrière-plan, au plus toutes les 2 minutes. Hors ligne, seul le dernier instantané attend.
4. **Conflits et multi-appareils** :
   - Si le compte Google appartient déjà à un autre joueur ou si la sauvegarde en ligne est plus récente et plus avancée, `SaveMergeChoiceSheet` affiche les deux résumés (`XP / niveau / étoiles / pièces`) et laisse le joueur choisir l'une ou l'autre progression — jamais de mélange de pièces.
   - Les comptes anonymes abandonnés après liaison sur un autre compte sont marqués pour purge après 30 jours.
5. **RGPD** : `delete_player_data` est étendue à `players` et `player_saves` (et ultérieurement aux tables de la ligue).

## Conséquences

- Les anciens clients continuent de fonctionner via le `sessionToken` Arène existant ; les nouveaux clients remplissent `arena_players.auth_user_id` et envoient aussi `auth_user_id` dans `analytics_events` (sans modifier `device_id`).
- L'application Android doit conserver l'App Link vérifié sur `fourandsquare.fr/auth/callback` (Asset Links déjà en place, ADR 0012).
