# État de préparation Play Store & Web — FourAndSquare

> Mis à jour le 18 décembre 2026 (`feat/l7-league`, voir aussi [ADR 0015](adr/0015-sanctuary-surplus-map-settings-and-oauth.md) et [ADR 0016](adr/0016-daily-leaderboard-google-auth-and-league-ux.md)) et vérifié sur le projet Supabase lié (`qsponkntqcoiaofgupfo`).

---

## 1. Ce qui est implémenté et fonctionnel aujourd'hui

### Cœur de jeu & Release 1 / Release 2

- **Moteur & IA (`@fourandsquare/game-core`)** : règles complètes, détection de carrés droits/penchés, points dorés ×2, grilles carrées et rectangulaires (jusqu'à `10×9`, points inactifs), tailles de carrés (`squareSizes`), IA multi-niveaux, solveur optimal et validateur.
- **Aventure (72 niveaux / 8 chapitres)** : progression locale hors ligne, économie (XP, pièces, vies régénérées, boutique 5 bonus), bande-son Howler, haptics Capacitor, thème clair/sombre (`system`/`light`/`dark`), i18n `fr`/`en`, tours guidés (`driver.js`).
- **Salon (jeu hors ligne)** : partie rapide contre IA ou à 2 sur le même écran avec presets et terrains personnalisés.
- **Arène & Amical en ligne (`arena-api`)** : duels en temps réel, invitations par code/lien (`?room=...`), mises, chat, mise à jour pseudo/avatar et propagation des terrains (`onlineTerrains`).
- **Défi du jour (`#/daily`)** : 120 puzzles quotidiens, série, taux de résolution communautaire (`daily_results`), coffres de série 3j/7j/14j et gel de série (`dailyPlus`).
- **Transfert de sauvegarde (`save-transfer`)** : export/import par code chiffré temporaire (`save-transfer` Edge Function), compatible PWA et Android.
- **Android Capacitor 8 (`com.fourandsquare.game`)** : `compileSdk = 36` / `targetSdk = 36`, App Links `fourandsquare.fr`, safe areas, bouton retour Android, Push FCM HTTP v1, OAuth Google via Chrome Custom Tab (`@capacitor/browser`).

### Chantier Récent — Lots L0 à L7

| Lot                           | Drapeau (`VITE_FEATURE_*`)      | État                                   | Détails clés                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------- | ------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 — Socle**                | Toujours actif / `cosmetics`    | Implémenté                             | Catalogue 47 cosmétiques (`modules/cosmetics`), `persistBeforeAnimate`, analytics `device_id` + `platform`.                                                                                                                                                                                                                                                                                                                              |
| **L1 — Motifs & Carnet**      | `motifs`                        | Implémenté                             | 3 slots d'étoiles cumulatifs, 8 motifs `game-core`, Carnet `#/carnet` et tampons.                                                                                                                                                                                                                                                                                                                                                        |
| **L2 — Sanctuaires**          | `sanctuaries`                   | Implémenté _(corrigé par ADR 0015)_    | 8 monuments, pierres d'angle, 6 paliers/4 visuels (palier 1 étoffé), rattrapage idempotent joueurs existants (`sanctuaryCatchup_v1` : réserve par chapitre, `applyReserveCatchup` chapitre par chapitre avec animation unique passable sur le chapitre actif, chapitres précédents silencieux et cosmétiques débloqués). Zéro déversement inter-chapitres, surplus stockés (`progress[chapterId].stones`), Défi du jour = 1 pierre à 3★. |
| **L3 — Découverte**           | `discovery`                     | Implémenté                             | Parcours d'apparition progressif (`firstMotif`, `sanctuaryGhost`, `firstStone`, `firstTier`, `streakFreeze`, `league`).                                                                                                                                                                                                                                                                                                                  |
| **L4 — Défi du jour +**       | `dailyPlus`                     | Implémenté _(enrichi par ADR 0016)_    | Gel de série (7j, max 2), pastille flamme dans la barre du haut et dropdown série ; carte flottante sur la carte + tour guidé ; temps total cumulé et classement mondial quotidien (`daily_get_leaderboard` ouvert à tous).                                                                                                                                                                                                              |
| **L5 — Tailles & Terrains**   | `squareSizes`, `onlineTerrains` | Implémenté                             | Tailles min/max de carrés, grilles portrait, `TerrainCarousel` sur Salon/Arène/Amical.                                                                                                                                                                                                                                                                                                                                                   |
| **L6 — Compte & Cloud**       | `account`                       | Implémenté _(Google OAuth uniquement)_ | Connexion Google directe (`ACCOUNT_ANONYMOUS_ENABLED = false`, sans comptes anonymes ni hCaptcha), `player_saves` ≤ 256 Ko, Custom Tab `@capacitor/browser` Android + App Links `/auth/callback`, résolution de conflits et jointure pseudo via `player_identity`.                                                                                                                                                                       |
| **L7 — Ligue hebdomadaire**   | `league`                        | Implémenté _(corrigé par ADR 0016)_    | Divisions `Point → Maître`, groupes de 20, `league_get_dashboard` corrigé, CORS `league-submit` corrigé, écran **Classements** à 2 onglets (`Ligue hebdo` + `Défi du jour`), pavé ambré espacé sur la carte et fallback neutre sans mention d'effectif.                                                                                                                                                                                  |
| **L9 — Profil & Cosmétiques** | `cosmetics`                     | Implémenté _(ADR 0016)_                | Écran `#/profile` (`ProfileScreen`) listant les 47 récompenses SVG (Sanctuaires + Ligue), équipement/déséquipement (cadres, titres, badges ≤ 3, thèmes, mascotte) + synchro cloud `players.equipped_cosmetics`, accès via barre XP & carte (`MapSidebar`).                                                                                                                                                                               |

---

## 2. Diagnostic des alertes, erreurs Auth & audit sécurité

### A. Erreurs Auth constatées (Image 1 + Liaison Google)

- **Symptôme résolu (`POST /auth/v1/signup 400` + hCaptcha)** : `Allow anonymous sign-ins` et hCaptcha ont été désactivés côté Supabase Auth et `ACCOUNT_ANONYMOUS_ENABLED` est fixé à `false` dans l'application (`ADR 0016`). Le client ne lance plus `signInAnonymously()` et ne provoque plus d'erreurs `400`.
- **Authentification active** : connexion Google directe (`signInWithGoogle` PKCE) sur Web et Android (Chrome Custom Tab `@capacitor/browser` + App Links `fourandsquare.fr/auth/callback`, validée sur téléphone Android).
- **Liaison pseudo En ligne** : la vue SQL `public.player_identity` (réutilisée par `player_public`) unifie le compte connecté et le profil `arena_players` afin d'afficher le même pseudo en Ligue et au classement du Défi du jour.
- **Warnings console (Image 2)** : `WARNING! Self-XSS` et `The powerPreference option is currently ignored...` proviennent du navigateur Chrome et de la page Google externe ; ils ne viennent pas de l'application.

### B. Audit RLS & sécurité comptes anonymes (Image 3)

Vérification effectuée en direct sur le schéma `public` de `qsponkntqcoiaofgupfo` (`pg_class`, `pg_policies`, `pg_proc`) :

- **Toutes les 17 tables publiques ont RLS activé (`relrowsecurity = true`)**.
- **`players` & `player_saves`** : lecture/écriture/suppression strictement limitées à `auth.uid() = id` / `auth.uid() = player_id` (isolation inter-joueurs vérifiée).
- **`league_events`** : lecture seule (`auth.uid() = player_id`), aucune écriture client.
- **`league_groups` & `league_members`** : lecture seule filtrée par `is_in_league_group(...)`.
- **`arena_players`, `arena_ledger`, `push_subscriptions`, `save_transfers`, `save_transfer_attempts`** : zéro politique client (accès exclusivement via Edge Functions `service_role`).
- **`arena_rooms`, `arena_moves`, `arena_chat_messages`, `league_weeks`** : lecture seule publique/authentifiée nécessaire au jeu en ligne ; aucune donnée privée exposée.
- **`analytics_events`, `feedback_entries`, `daily_results`** : insertion seule, aucune lecture client.
- **Fonctions `SECURITY DEFINER` mutantes** (`arena_*_tx`, `close_expired_league_weeks`, `delete_player_data`, `league_apply_event_tx`) : exécution restreinte à `{postgres, service_role}` uniquement.
- **Conclusion sécurité** : aucune faille RLS ouverte aux utilisateurs anonymes.

### C. Audit des notifications existantes vs quêtes

- **Canal Web Push** : VAPID configuré (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` dans les secrets Supabase), Service Worker push actif sur PWA.
- **Canal Android FCM** : `@capacitor/push-notifications` + secret `FIREBASE_SERVICE_ACCOUNT_JSON` présent côté Supabase (`google-services.json` requis dans `apps/mobile/android/app/` lors du build Android).
- **Planification serveur** : job `pg_cron` `fourandsquare_hourly_push_reminders` (`0 * * * *`) appelle `send-push` (`{"mode":"scheduled"}`), anti-spam max 1 notification/jour.
- **Scénarios actifs (8 + 1)** : `streak_at_risk`, `lives_full`, `arena_unlocked`, `level_progress`, `comeback_3d`, `comeback_7d`, `daily_challenge`, `daily_general`, + alerte Ligue du dimanche 18h `Europe/Paris` (`leagueAlert.ts`).
- **Notifications de quêtes** : **aucune n'existe**, car le module Quêtes/Missions n'est pas implémenté. Les 3 icônes factices de l'ancienne barre latérale (`starChest`, `missions`, `dailyGift`) ont été retirées pour éviter toute demi-implémentation en production.

---

## 3. Ce qu'il faut exactement pour rendre l'existant 100 % fonctionnel après déploiement (Web & Android)

### Côté Supabase & Services externes

1. **Authentification Supabase (`Google uniquement`)** _(CONFIGURÉ)_ :
   - Connexion anonyme et hCaptcha désactivés dans **Supabase Dashboard → Authentication → Bot and Abuse Protection** (`ACCOUNT_ANONYMOUS_ENABLED = false` côté client, **ADR 0016**).
   - _(Reprise ultérieure possible : si des comptes anonymes sont réactivés plus tard, intégrer `@hcaptcha/react-hcaptcha` invisible en autorisant `fourandsquare.fr`, `www.fourandsquare.fr` et `localhost` pour Android)._
2. **Auth Google & URLs de redirection** :
   - Autoriser `http://localhost:5173/auth/callback`, `https://fourandsquare.fr/auth/callback` et `https://www.fourandsquare.fr/auth/callback`.
3. **Google OAuth Android via Custom Tab (`@capacitor/browser`)** _(VALIDÉ SUR TÉLÉPHONE ANDROID)_ :
   - `supabaseAccountAdapter.ts` ouvre Google OAuth dans un Chrome Custom Tab (`skipBrowserRedirect: true` + `Browser.open`), puis `useNativeDeepLinks.ts` ferme ce Custom Tab au retour de l'App Link `https://fourandsquare.fr/auth/callback?code=...`.

### Côté Android & Play Store (`com.fourandsquare.game`)

1. **Variables d'environnement de build** : vérifier les `VITE_FEATURE_*` et clés `VITE_SUPABASE_*` dans `apps/mobile/.env` / `.env.local`, puis exécuter `pnpm --filter @fourandsquare/mobile android:sync`.
2. **Firebase FCM** : placer `google-services.json` (non versionné) dans `apps/mobile/android/app/google-services.json` avant `pnpm android:bundle`.
3. **Signature & App Links** :
   - Renseigner `keystore.properties` / `ANDROID_KEYSTORE_*` avec le keystore d'upload.
   - Après activation de **Play App Signing** dans Google Play Console, ajouter l'empreinte SHA-256 de signature Play App dans `apps/mobile/public/.well-known/assetlinks.json` et redéployer `https://fourandsquare.fr/.well-known/assetlinks.json`.

---

## 4. Liste des éléments restants — Criticité & Dépendances

| Élément                                                                     | Statut                                                        | Crucial avant Play Store ?           | Dépendances / Impact                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Auth Google uniquement & suppression hCaptcha/anonyme (`ADR 0016`)**   | Implémenté et validé (Web + Android)                          | **Fait**                             | `ACCOUNT_ANONYMOUS_ENABLED = false`, bouton Google unique, aucun spam `400`.                                                                                                                                                                                                                                        |
| **2. Custom Tab Android (`@capacitor/browser`) pour Google OAuth**          | Validé sur téléphone Android                                  | **Fait**                             | Chrome Custom Tab + fermeture automatique au callback App Link `fourandsquare.fr/auth/callback`.                                                                                                                                                                                                                    |
| **3. Classement Défi du jour, fix Ligue (`500`/CORS) & Carte (`ADR 0016`)** | Déployé sur Supabase & implémenté                             | **Fait**                             | `daily_get_leaderboard`, `player_identity`, fix `league_get_dashboard`, fix CORS `league-submit`, écran 2 onglets + pavé ambré espacé + icône sanctuaire colorée.                                                                                                                                                   |
| **4. Sanctuaires isolés, rattrapage & UX Carte/Victoire (`ADR 0015`)**      | Implémenté et testé                                           | **Fait**                             | Zéro déversement inter-chapitres + surplus stockés ; migration `sanctuaryCatchup_v1` pour joueurs existants ; Défi = 1 pierre à 3★ ; rails gauche/droite dégagés (marges niveaux, bouton Passer décalé, suppression bulle Sanctuaire) ; PWA install après 1re victoire ; modale Victoire allégée & palier 1 étoffé. |
| **5. Lot 9 — Récompenses & Profil (`cosmetics`, `#/profile`)**              | Implémenté et testé (`ADR 0016`)                              | **Fait**                             | Écran `#/profile`, aperçu & équipement des 47 cosmétiques SVG, synchro `equipped_cosmetics`, accès depuis carte & barre XP.                                                                                                                                                                                         |
| **6. Quêtes / Missions & Cadeau quotidien (+ notifs quêtes)**               | Hors Lots 0–9 (icônes factices retirées)                      | **Non (après lancement)**            | Plus de faux boutons en production ; aucune notification de quête tant que le module n'est pas créé.                                                                                                                                                                                                                |
| **7. Lot 8 — Expéditions (`expeditions`)**                                  | Non implémenté (`false`)                                      | **Non**                              | Masqué proprement par `expeditions = false`. Aucune dépendance sur R1/R2/L0–L7.                                                                                                                                                                                                                                     |
| **8. Checklist physique Android 10+ & licences audio (`docs/ASSETS.md`)**   | À finaliser (`google-services.json`, Play App Signing, 4 MP3) | **OUI (Conformité Store & runtime)** | Garantit notifications FCM, retour App Links, bouton retour et conformité droits d'auteur audio.                                                                                                                                                                                                                    |
| **9. P10 iOS**                                                              | À faire                                                       | **Non (Play Store uniquement)**      | Requis uniquement pour l'App Store iOS.                                                                                                                                                                                                                                                                             |
