# FourAndSquare — Prompts : version Android + Défi du jour

À coller dans ton agent de code, à la racine du repo.
Ordre conseillé : **1 (Android) d'abord**, pour lancer le test fermé de 14 jours le plus tôt possible ;
**2 (Défi du jour) ensuite**, livré aux testeurs pendant le test fermé.

Avant de lancer le prompt 1, deux décisions à prendre (irréversibles une fois sur le Play Store) :

- l'identifiant de l'app (`appId`), par ex. `com.fourandsquare.game` ;
- le domaine des liens (invitation, restauration) : `four-and-square.vercel.app` ou un domaine à toi (une fois commandé en ligne on va le modifier avant de mettre sur le play store).
  Les liens qui ouvrent l'app (Android App Links) sont liés à ce domaine.

---

## Prompt 1 — Version Android (Capacitor) et tout ce qu'elle implique

```
Contexte : FourAndSquare (monorepo pnpm, apps/mobile = React 19 + Vite + HashRouter, packages/game-core, Supabase).
La PWA reste en production pour l'iPhone et le web. On ajoute une app Android publiée sur le Play Store
(d'abord en test fermé : 12 testeurs × 14 jours). Respecte les conventions du repo (ports & adapters, frontières
ESLint, i18n FR/EN, pas de `any`). `pnpm check` et `pnpm e2e` restent 100 % verts ; la PWA ne doit pas régresser.

Paramètres (à me demander s'ils ne sont pas fournis) : APP_ID = <ex. com.fourandsquare.game>,
APP_NAME = FourAndSquare, LINK_DOMAIN = <four-and-square.vercel.app ou domaine propre>.

## 1. Socle Capacitor
- Ajouter @capacitor/core, @capacitor/cli, @capacitor/android en v8 (alignés sur @capacitor/app, haptics,
  preferences déjà présents). capacitor.config.ts : appId, appName, webDir 'dist', server.androidScheme 'https'.
- `npx cap add android` ; versionCode/versionName dérivés de package.json (script de bump).
- targetSdk/compileSdk = niveau exigé actuellement par Google Play (vérifier la doc officielle au moment du build).
- Icône adaptative + splash (@capacitor/splash-screen) à partir du logo existant ; @capacitor/status-bar
  (couleurs de la charte) ; edge-to-edge : vérifier que --safe-area-* reste correct (encoche, barre de navigation).
- Signature : keystore hors du repo (variables d'env / gradle.properties local, .gitignore), Play App Signing.
  Script `pnpm android:bundle` → AAB release. Documenter dans docs/android.md.

## 2. Une seule source de vérité pour la plateforme
- shared/platform/platform.ts : getPlatform() → 'android_app' | 'pwa_ios' | 'pwa_android' | 'web'
  (Capacitor.isNativePlatform() + display-mode standalone + UA iOS). Réutiliser partout, testé unitairement.
- Analytics : ajouter `platform` à chaque événement (migration SQL : colonne nullable + index). Ne pas casser
  device_id / display_mode / acq_src existants.

## 3. Ce qui ne doit PAS tourner dans l'app native
- Pas d'enregistrement du service worker (main.tsx) quand isNativePlatform.
- usePwaInstall : jamais installable en natif → aucune modale, bannière, dialogue ni section Paramètres PWA.
- Remplacer toute mention « installer l'app » par rien en natif.

## 4. Notifications (Web Push indisponible dans la WebView Android)
- @capacitor/push-notifications + Firebase Cloud Messaging (google-services.json hors repo, documenté).
- Même parcours d'opt-in qu'aujourd'hui (après le niveau 1, cooldown 72 h, 2 refus max) ; demande de permission
  système Android 13+ uniquement après acceptation de notre modale.
- push_subscriptions : colonne `kind` ('webpush' | 'fcm') + token FCM ; synchro des préférences inchangée
  (usePushGameSync). Edge Function send-push : envoi FCM HTTP v1 (compte de service en secret Supabase) en plus
  du Web Push, même planification et même anti-spam. Tap sur la notification → ouvre la bonne route.

## 5. Liens profonds (invitation Amical, restauration de sauvegarde, src)
- Android App Links sur LINK_DOMAIN : public/.well-known/assetlinks.json (empreinte SHA-256 de la clé de
  signature Play) + intent-filter autoVerify. Les liens existants (?room=, ?src=, paramètre de restauration)
  ouvrent l'app si installée, sinon la PWA comme aujourd'hui.
- @capacitor/app `appUrlOpen` : parser les mêmes paramètres que le web (réutiliser pendingInviteRoom,
  acquisitionSource, transferUrlService — ne pas dupliquer la logique) puis router.
- Partage d'invitation : @capacitor/share en natif (navigator.share n'est pas fiable dans la WebView),
  fallback actuel conservé sur le web. Événement friend_invite_sent inchangé.

## 6. Comportements natifs
- Bouton retour Android (@capacitor/app backButton) : ferme d'abord la modale/feuille ouverte, sinon revient
  en arrière dans le HashRouter, sinon quitte depuis la carte (confirmation pendant une partie en cours).
- Mise en pause audio (Howler) et chrono quand l'app passe en arrière-plan (étendre useAppVisibility).
- Vérifier que les Edge Functions acceptent l'origine https://localhost (CORS actuellement '*', ok) et que la
  session Supabase persiste entre redémarrages.

## 7. Migration des joueurs PWA vers l'app
- Au premier lancement natif, si aucune progression locale : carte non bloquante « Tu jouais déjà sur le web ?
  Récupère ta progression » → flux de code de transfert existant (module save-transfer, TransferCodeRedeemSheet).
- Côté PWA Android (pwa_android) : bandeau discret « FourAndSquare est sur Google Play » avec génération du code de
  transfert, affiché une fois par semaine maximum, jamais pendant une partie. Rien sur iOS.

## 8. Conformité Play Store
- Page « Politique de confidentialité » accessible sans compte (route web + lien dans Paramètres) : données
  collectées (device_id, analytics, pseudo/avatar Arène, token push), finalités, suppression.
- docs/play-store.md : réponses préparées pour le formulaire « Sécurité des données », classification du
  contenu, public cible, déclaration « pas de publicité » pour l'instant.

## Critères de validation
- Le build AAB s'installe sur un appareil Android 10+ : aventure, Amical par lien, notifications FCM, bouton
  retour, reprise après arrière-plan, progression conservée après redémarrage.
- Aucun service worker ni invite PWA en natif ; la PWA web/iOS est identique à avant (e2e verts).
- Tests unitaires : getPlatform, parsing des liens appUrlOpen, garde PWA en natif, routage du bouton retour.
```

---

## Prompt 2 — Défi du jour

```
Contexte : identique (conventions repo, i18n FR/EN, tests, check + e2e verts, PWA et Android).
Objectif : donner une raison de revenir chaque jour et un format partageable.

## 1. Règle du défi
- Une grille puzzle par jour, la même pour tous, en mode solo sans IA : fermer N carrés en K coups maximum
  (mécanique des niveaux puzzle existants, `pure: true`, pas de bonus).
- Jour = date UTC (même défi partout) ; compte à rebours jusqu'au suivant.
- Étoiles : 3 = solution optimale (coups = optimum du solveur), 2 = optimum + 1, 1 = réussi.
- Essais illimités ; seul le premier succès du jour compte pour la série et les récompenses ; nombre d'essais
  conservé pour le partage. Ne consomme pas de vie.
- Débloqué après le niveau 3 de l'Aventure (avant : carte visible mais verrouillée « Après le niveau 3 »).

## 2. Contenu : un pool validé, pas de génération à la volée
- Script (packages/game-core/tools ou apps/mobile/scripts) qui génère un pool de 120 grilles avec
  searchPerceptionPuzzle (RNG à graine) et les valide avec validatePuzzle / solvePuzzle :
  solution unique ou optimum strictement inférieur au glouton, difficulté croissante sur la semaine
  (lundi facile → dimanche difficile, via taille de grille 5×5 / 6×6 et K).
- Sortie JSON versionnée (dailyPuzzles.v1.json), lazy-loadée. Index du jour = (jours depuis une date
  d'origine fixe) mod taille du pool. Test : chaque grille du pool est résoluble et respecte ses contraintes.

## 3. Accès depuis la carte : la carte « Défi du jour »
- Carte flottante à droite de l'écran de la carte, sous MapSidebar, au-dessus du FloatingPlayButton, sans
  chevaucher MapAnchorFab ni la bannière d'installation. Inclinée (rotate -6°) et surélevée façon bouton 3D
  de l'app : fond crème, bordure 2px divider, ombre basse `0 4px 0` + ombre douce, rayon 18, ~88×104 px.
- Contenu : mini-grille 3×3 dessinée (un point doré), libellé « Défi du jour », et un état :
  pastille « Nouveau » (coral) | « Réussi » + étoiles | « Dans 5 h » (compte à rebours) | cadenas.
- Animation légère : flottement 2 px en boucle, petit « pop » quand un nouveau défi est dispo ;
  désactivée si prefers-reduced-motion. Masquée quand une modale de niveau est ouverte.
- Uniquement les tokens, typos et composants existants de l'app : pas de dégradé ni d'effet « glossy ».
- Accessibilité : bouton avec aria-label explicite, cible ≥ 44 px.

## 4. Écran du défi (#/daily)
- Réutiliser l'écran de partie et le rendu Canvas existants : en-tête « Défi du jour · 8 déc. », rappel
  d'objectif « Ferme N carrés en K coups », compteur de coups, bouton Recommencer.
- La mascotte coach intervient seulement au premier défi (une bulle) puis se tait.
- Fin : bandeau existant (EndGameBanner) puis modale de résultat : étoiles, coups, essais, série en cours,
  récompense, boutons « Partager » et « Retour à la carte », compte à rebours du prochain défi.

## 5. Série et récompenses (économie existante)
- Pièces : 50 / 75 / 100 selon les étoiles. Série : bonus au 3e, 7e et 14e jour consécutif (coffre).
- Série cassée si un jour est manqué ; affichée sur la carte et dans la modale. Stockage versionné via
  createVersionedStorage (Preferences en natif).

## 6. Partage
- Texte court FR/EN : « FourAndSquare · Défi du 08/12 · 3 étoiles en 4 coups (2 essais) » + lien
  LINK_DOMAIN/?src=daily. @capacitor/share en natif, navigator.share / copie sur le web (réutiliser inviteShare).

## 7. Notifications et mesure
- Notification « Le défi du jour est disponible » intégrée à la planification existante de send-push
  (même plafond anti-spam : jamais plus d'une notification par jour au total).
- Analytics : daily_viewed, daily_started, daily_completed {date, moves, stars, attempts}, daily_shared,
  daily_streak {length}. Ajouter les requêtes correspondantes dans docs/analytics.md.
- Optionnel (table Supabase daily_results + RLS, insert seulement) : afficher « 62 % des joueurs ont trouvé »
  dans la modale de résultat. Sans réseau, la modale fonctionne sans ce chiffre.

## Critères de validation
- Deux appareils le même jour voient la même grille ; le lendemain (UTC) elle change.
- La carte de la carte suit les 4 états ; ne chevauche aucun élément existant en 360×800 et 430×932.
- Série et récompenses correctes sur plusieurs jours (tests avec horloge simulée).
- Tests unitaires (index du jour, étoiles, série, partage) + e2e (ouvrir le défi depuis la carte, le réussir,
  voir la modale et l'état « Réussi » sur la carte).
```
