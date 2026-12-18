# ADR 0016 : Connexion Google uniquement, classement mondial Défi du jour, correctifs Ligue et design Carte

- **Statut** : Accepté
- **Date** : 2026-12-18
- **Contexte** : Suite des tests pré-Play Store (Web & Android) sur `feat/l7-league`

---

## 1. Connexion Google uniquement (retrait de l'auth anonyme & hCaptcha côté Supabase)

### Décision

- Les connexions anonymes (`Allow anonymous sign-ins`) et hCaptcha ayant été désactivés dans Supabase Dashboard, l'application fonctionne désormais en **authentification Google uniquement** (`ACCOUNT_ANONYMOUS_ENABLED = false` dans `accountConfig.ts`).
- `ensureAccountSession` n'appelle plus `signInAnonymously()` (plus d'appels `/auth/v1/signup 400` ni de retries automatiques) ; le jeu hors ligne et local reste 100 % accessible sans compte.
- Le bouton **Se connecter avec Google** dans les Paramètres et dans `AccountReminderSheet` lance directement `signInWithGoogle` (OAuth PKCE, Chrome Custom Tab `@capacitor/browser` + App Links `https://fourandsquare.fr/auth/callback` sur Android).

---

## 2. Correctifs Ligue (`league_get_dashboard`, CORS `league-submit`) & fallback UX

### Causes racines corrigées

1. **HTTP 500 sur `league_get_dashboard()`** : lorsqu'un joueur n'appartenait pas encore à un groupe de la semaine, `v_group_row` (type `record`) n'était jamais assigné et déclenchait `record "v_group_row" is not assigned yet`. Remplacé par des variables scalaires (`v_group_id`, `v_group_number`, `v_group_division`, `v_group_member_count`) dans `20261218000000_daily_leaderboard_and_league_fix.sql`.
2. **Rejet CORS sur `league-submit`** : `@supabase/supabase-js` envoie `x-region` (région `eu-west-1`) et `x-supabase-api-version`. Ajoutés à `Access-Control-Allow-Headers` dans `supabase/functions/league-submit/index.ts`.
3. **Cas sans compte ou effectif insuffisant** : l'écran `/league` (renommé **Classements**) affiche désormais un message clair expliquant que la ligue sera bientôt disponible dès que davantage de joueurs participeront, avec un accès direct vers le classement du **Défi du jour**.

---

## 3. Classement mondial du Défi du jour & identité unifiée (`player_identity`)

### Modèle & classement SQL

- `public.daily_results` enregistre `total_time_ms` (temps cumulé sur toutes les tentatives de la journée avant la victoire, `1..86400000`) et `auth_user_id`.
- Les RPC `daily_submit_result` et `daily_get_leaderboard` (`SECURITY DEFINER`, accessibles aux rôles `anon` et `authenticated`) calculent le classement mondial du jour par ordre `attempts ASC, total_time_ms ASC, created_at ASC`, tout en préservant la confidentialité de `device_id`.
- La vue privée `public.player_identity` (révoquée des rôles publics) effectue une jointure unique entre `public.players` et le profil `public.arena_players` le plus récent sur `auth_user_id`, exposée via `public.player_public` pour alimenter à la fois la Ligue et le Défi du jour. `useArenaProfileOps.ts` rattache aussi automatiquement `auth_user_id` lors d'un passage en Arène après connexion Google.
- Si le joueur n'est pas encore connecté ou n'a pas encore de pseudo En ligne, un rappel non bloquant l'invite à se connecter ou à définir son pseudo en Arène.

---

## 4. Améliorations visuelles de la Carte

- **Icône Sanctuaire (`MapSanctuarySidebarItem`)** : couleur dynamique accordée au chapitre actif (`--mui-palette-chapters-${colorKey}-accent`).
- **Rail gauche (`MapLeftWidgets`)** : espacement vertical élargi (`gap: 2.5`) entre le pavé Défi du jour et le pavé Classements.
- **Pavé Classements (`LeagueMapCard`)** : design doré/ambré distinct (`--fas-league-pave-*` clair/sombre dans `arenaTokens.scss`), libellé court (`Podium` / `Ranks` ou points de la semaine), visible en permanence dès que le drapeau `league` est actif.
- **Début de page automatique (`useScrollToTopExceptMap`)** : réinitialisation de la position de défilement à `(0, 0)` dans `AppLayout` lors de tout changement de route hors carte Aventure (`/`).

---

## 5. Correctifs classement Défi du jour & Profil Cosmétiques (Lot 9 — `#/profile`)

- **Visibilité universelle du classement Défi du jour (`20261218010000_daily_leaderboard_open_visibility.sql`)** : `daily_get_leaderboard(p_date, p_limit, p_device_id)` inclut toutes les victoires du jour (`solved = true`), même sans compte Google ou sans chrono legacy, reconnaît `isMe` via `auth_user_id` ou `p_device_id`, et expose `equippedCosmetics`. Côté client, `syncReplayDailyResult` et `syncTodayLocalDailyResult` synchronisent automatiquement un score local déjà validé au rejeu ou à l'ouverture de l'onglet.
- **Message Ligue neutre** : suppression de toute mention du nombre ou du manque de joueurs dans les messages d'attente de la ligue.
- **Lot 9 — Profil & Récompenses (`#/profile`)** : `ProfileScreen`, `ProfileHeaderCard` (bannière gaming façon Arène, grille stats à 3 colonnes et socle `ProfileLoadoutTray` à 3 emplacements de badges + thème/mascotte) et `CosmeticCollectionGrid` (tuiles 3D par rareté) permettent de consulter les 47 récompenses SVG (`Sanctuaire` + `Ligue`) et d'équiper cadres, titres, badges (≤ 3), thèmes de grille et accessoires mascotte via `useCosmeticsStore`. Les cosmétiques équipés sont visibles partout : `CosmeticAvatarFrame` & `EquippedTitleAndBadges` dans `Ligue`, `Défi du jour` et `Arène`, anneau/icône sur la capsule XP du header, teinte de grille sur `BoardCanvas` (`useBoardPalette` / `drawGrid`) et insigne sur `MascotAvatar` (`mascotAccessoryBridge`).
