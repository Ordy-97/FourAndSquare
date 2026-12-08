# Guide Android (Capacitor 8) — FourAndSquare

## Identifiants et configuration

- **Application ID (`appId`) :** `com.fourandsquare.game`
- **Nom (`appName`) :** `FourAndSquare`
- **Domaine des liens (`LINK_DOMAIN`) :** `www.fourandsquare.fr` (centralisé et surchargeable par `VITE_LINK_DOMAIN` dans [`apps/mobile/src/shared/config/appConfig.ts`](../apps/mobile/src/shared/config/appConfig.ts) ; version et e-mail de support `don6ordy@gmail.com` centralisés au même endroit)
- **Schéma WebView :** `https` (`server.androidScheme: 'https'`, origine `https://localhost`)
- **SDK Android :** `minSdkVersion = 24` (Android 7.0+), `compileSdkVersion = 36`, `targetSdkVersion = 36` (exigence Google Play 2026)

## Prérequis locaux (hors dépôt)

1. **JDK 21** (Temurin 21 recommandé — Gradle / Capacitor 8 ne supportent pas JDK 25+)
2. **Android SDK 36** (`platforms;android-36`, `build-tools;36.0.0`, `platform-tools`)
3. Variables d'environnement si non installées aux chemins standards :
   - `JAVA_HOME` → dossier du JDK 21
   - `ANDROID_HOME` → dossier du SDK Android (par défaut `%LOCALAPPDATA%\Android\Sdk` sous Windows)
   - Sous Windows derrière proxy d'entreprise / certificat racine local : `GRADLE_OPTS=-Djavax.net.ssl.trustStoreType=WINDOWS-ROOT` (déjà injecté automatiquement par `apps/mobile/scripts/buildAndroidBundle.ts`).

## Commandes de build et versioning

La version Android (`versionCode` et `versionName`) est dérivée automatiquement de `apps/mobile/package.json` via [`apps/mobile/scripts/syncAndroidVersion.ts`](../apps/mobile/scripts/syncAndroidVersion.ts) (`versionCode = major * 10000 + minor * 100 + patch`).

- `pnpm android:sync` : build Vite (`dist/`), synchronise `apps/mobile/android/version.properties`, exécute `cap sync android`.
- `pnpm android:bump` : incrémente `patch` dans `apps/mobile/package.json` et met à jour `version.properties`.
- `pnpm --filter @fourandsquare/mobile run android:debug` : génère l'APK debug dans `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`.
- `pnpm android:bundle` : génère l'AAB release dans `apps/mobile/android/app/build/outputs/bundle/release/app-release.aab`.

## Signature Release & Play App Signing

Aucune clé de signature ne doit être commitée dans le dépôt (`.keystore`, `*.jks` et `keystore.properties` sont dans `.gitignore`).

1. Générer un keystore d'upload **en dehors du dépôt** :
   ```bash
   keytool -genkey -v -keystore ~/keys/fourandsquare-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias fourandsquare
   ```
2. Renseigner les identifiants via **variables d'environnement** ou un fichier local ignoré `apps/mobile/android/keystore.properties` :
   - `ANDROID_KEYSTORE_PATH` (ou `storeFile=...`)
   - `ANDROID_KEYSTORE_PASSWORD` (ou `storePassword=...`)
   - `ANDROID_KEY_ALIAS` (ou `keyAlias=...`)
   - `ANDROID_KEY_PASSWORD` (ou `keyPassword=...`)
3. Activer **Play App Signing** dans la Google Play Console lors de la première mise en ligne de l'AAB.

## Firebase Cloud Messaging (FCM)

La WebView Android ne supporte pas Web Push (`PushManager` / Service Worker) : l'app utilise `@capacitor/push-notifications` et FCM HTTP v1.

1. Créer un projet Firebase (ou réutiliser le projet existant) et enregistrer l'app Android `com.fourandsquare.game`.
2. Télécharger `google-services.json` et le placer dans `apps/mobile/android/app/google-services.json` (**ignoré par git**). Le build Gradle applique automatiquement le plugin `com.google.gms.google-services` dès que ce fichier est présent.
3. Générer une clé privée de compte de service Firebase (JSON) et l'enregistrer en secret Supabase :
   ```bash
   supabase secrets set FIREBASE_SERVICE_ACCOUNT_JSON="$(cat service-account.json)"
   ```
4. La migration [`20261208010000_push_subscriptions_fcm.sql`](../supabase/migrations/20261208010000_push_subscriptions_fcm.sql) ajoute `kind = 'fcm'` et `fcm_token` à `push_subscriptions` ; l'Edge Function `send-push` route automatiquement chaque envoi vers Web Push ou FCM HTTP v1 avec le même anti-spam (1 notif/jour max).

## Android App Links (`assetlinks.json`)

- Le fichier [`apps/mobile/public/.well-known/assetlinks.json`](../apps/mobile/public/.well-known/assetlinks.json) doit être servi à `https://www.fourandsquare.fr/.well-known/assetlinks.json`.
- L’empreinte SHA-256 du certificat d’upload (`fourandsquare-upload.jks`) est déjà renseignée ; une fois **Play App Signing** activé dans Google Play Console (_Configuration > Signature de l’application_), ajouter également l’empreinte **SHA-256 de signature d’application** dans `sha256_cert_fingerprints` (et redéployer `www.fourandsquare.fr`).

## Liste de contrôle de recette (appareil Android 10+)

- [ ] Aventure (niveaux, sons Howler, vibrations Haptics, progression conservée après redémarrage)
- [ ] Aucun Service Worker enregistré ni modale/bannière/section PWA visible
- [ ] Invitation Amical par lien (`?src=invite_friendly&room=XXXX`) ouvrant directement la salle
- [ ] Lien de restauration (`?restore=...`) et carte « Tu as déjà joué dans le navigateur ? » au premier lancement vierge
- [ ] Notifications FCM : opt-in après niveau 1, permission Android 13+ demandée uniquement après acceptation de la modale, tap sur notif ouvrant la bonne route
- [ ] Bouton retour Android : ferme modales/tiroirs → confirmation d'abandon en partie → historique routeur → quitte sur la carte
- [ ] Mise en arrière-plan : pause audio Howler et chrono, reprise propre au retour
- [ ] Safe areas (`--safe-area-top` / `--safe-area-bottom`) : zéro chevauchement avec l'encoche et la barre de navigation gestuelle
