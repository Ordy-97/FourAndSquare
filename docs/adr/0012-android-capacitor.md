# ADR 0012 — Version Android Capacitor 8 et cohabitation avec la PWA

- **Statut :** Accepté
- **Date :** 8 décembre 2026
- **Contexte connexe :** P10 (`docs/session.md`), `docs/android.md`, `docs/play-store.md`, ADR 0010 (`save-transfer`).

## Contexte

FourAndSquare tourne en production comme PWA (web et iOS). Pour distribuer l'application sur le Google Play Store (test fermé de 12 testeurs × 14 jours, puis production) sans dupliquer l'UI ni la logique de `game-core`, nous encapsulons `apps/mobile` avec Capacitor 8 tout en garantissant zéro régression sur la PWA et iOS.

## Décisions d'architecture

1. **Capacitor v8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli` + plugins officiels v8) :**
   - `appId = 'com.fourandsquare.game'`, `webDir = 'dist'`, `server.androidScheme = 'https'`, `minSdkVersion = 24`, `compileSdkVersion = 36`, `targetSdkVersion = 36`.
   - `SystemBars` configuré avec `insetsHandling: 'css'` et `initialViewportFitValueHint: 'cover'` ; `global.css` lit `var(--safe-area-inset-*, env(safe-area-inset-*, 0px))` pour supporter l'edge-to-edge d'Android 15/16 sans chevauchement.
   - Le projet `apps/mobile/android/` est versionné (sources/Gradle/manifest/ressources) tandis que les artefacts compilés, `local.properties`, `keystore.properties` et `google-services.json` sont ignorés.

2. **Source de vérité plateforme (`shared/platform/platform.ts`) :**
   - `getPlatform()` retourne `'android_app' | 'pwa_ios' | 'pwa_android' | 'web'` via `Capacitor.isNativePlatform()`, `checkIsStandalone()` et détection OS injectable.
   - `analyticsService` envoie `platform` sur chaque événement (colonne nullable + index `20261208000000_analytics_platform.sql`).
   - En natif (`isNativePlatform()`), le Service Worker n'est pas enregistré (`injectRegister: false` dans VitePWA + garde dans `main.tsx`), et toutes les invitations/bannières/sections PWA sont désactivées.

3. **Notifications FCM HTTP v1 en parallèle du Web Push :**
   - Migration `20261208010000_push_subscriptions_fcm.sql` ajoutant `kind` (`'webpush' | 'fcm'`) et `fcm_token` (nullable `p256dh`/`auth`).
   - Le client natif utilise `@capacitor/push-notifications` (`fcmPushAdapter.ts`) avec le même parcours d'opt-in après niveau 1, cooldown 72 h, 2 refus max ; la permission système Android 13+ n'est demandée qu'après acceptation de la modale applicative.
   - L'Edge Function `send-push` dispatche vers `fcm.ts` (JWT RS256 + OAuth2 + FCM HTTP v1 via secret `FIREBASE_SERVICE_ACCOUNT_JSON`) tout en conservant la même planification et limite d'1 notification par jour.

4. **Liens profonds, partage et cycle de vie natif :**
   - App Links via `public/.well-known/assetlinks.json` et `<intent-filter android:autoVerify="true">` sur `LINK_DOMAIN` (`four-and-square.vercel.app`, centralisé dans `shared/config/appConfig.ts`).
   - `appUrlOpen` / `getLaunchUrl` réutilisent directement `parseInviteQueryParams`, `capturePendingInviteRoom`, `captureAcquisitionSource` et `readRestoreCodeFromUrl`.
   - Partage natif via `@capacitor/share` (`inviteShare.ts`), bouton retour Android LIFO via `backHandlerRegistry.ts` (modale/dialogue -> confirmation d'abandon en partie -> routeur -> `App.exitApp()`), pause audio Howler & chrono via `useAppVisibility`, session Supabase persistée via `@capacitor/preferences`.

5. **Migration PWA → Android & conformité Store :**
   - Carte `StandaloneRecoveryCard` active au premier lancement natif sans progression locale ; bandeau hebdomadaire `PlayStoreMigrationBanner` affiché uniquement sur `pwa_android`.
   - Route publique `#/privacy` (FR/EN) accessible sans compte.

## Conséquences

- La PWA web et iOS conservent exactement le même comportement, avec la sécurité supplémentaire de la colonne `platform` en analytics et d'une politique de confidentialité intégrée.
- Les secrets (`google-services.json`, keystore, `FIREBASE_SERVICE_ACCOUNT_JSON`) restent strictement hors du dépôt.
