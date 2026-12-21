# Publicité Android (AdMob) — FourAndSquare

Ce document décrit le socle publicitaire Android de FourAndSquare (`apps/mobile/src/modules/ads`).
Aucun emplacement publicitaire n’est encore affiché à l’écran dans ce lot. La PWA (iPhone/Android) et le web ne changent pas du tout : l’adaptateur `NoopAdsAdapter` y est systématiquement utilisé.

## Architecture (Ports & Adapters)

- **Port** : `AdsPort` (`apps/mobile/src/modules/ads/model/types.ts`)
  - `isAvailable(): boolean`
  - `prepareConsent(): Promise<ConsentState>` (flux UMP : `requestConsentInfo`, puis `showConsentForm` si requis et disponible)
  - `canRequestAds(): boolean` (vérifié avant chaque chargement)
  - `showPrivacyOptions(): Promise<void>` (depuis Paramètres)
  - `loadRewarded(): Promise<boolean>`
  - `showRewarded(placement: string): Promise<{ readonly rewarded: boolean }>`
  - `loadInterstitial(): Promise<boolean>`
  - `showInterstitial(): Promise<{ readonly shown: boolean }>`
  - `onPaidEvent(cb: (e: PaidAdEvent) => void): () => void`
- **Adaptateurs** :
  - `AdMobAdsAdapter` (`services/adMobAdsAdapter.ts`) : s’appuie sur `@capacitor-community/admob@^8.5.1` (compatible Capacitor 8 ; import dynamique pour ne pas alourdir le bundle web/PWA).
  - `NoopAdsAdapter` (`services/noopAdsAdapter.ts`) : `isAvailable() = false`, utilisé sur web, PWA et tests unitaires.
  - `FakeAdsAdapter` (`services/fakeAdsAdapter.ts`) : piloté par `window.__FAS_ADS_E2E__` en `DEV` pour Playwright.
- **Sélection unique** (`services/resolveAdsPort.ts`) :
  - `Fake` si `import.meta.env.DEV && globalThis.__FAS_ADS_E2E__ !== undefined`
  - `AdMob` seulement si `getPlatform() === 'android_app'` ET `isFeatureEnabled('ads')`
  - `Noop` sinon
- **Événements de revenu (« paid » / ILRD)** : vérifié dans les sources natives Kotlin de `@capacitor-community/admob@8.5.1` (`InterstitialAdCallbackAndListeners.kt`, `RewardedAdCallbackAndListeners.kt`, `AdMobRevenueData.kt`). Le plugin émet `RewardAdPluginEvents.AdImpression` (`onRewardedVideoAdImpression`) et `InterstitialAdPluginEvents.AdImpression` (`interstitialAdImpression`) avec `valueMicros` et `currencyCode`. `AdMobAdsAdapter` s’y abonne et les relaie via `onPaidEvent`.
- **Réglages d’initialisation AdMob** :
  - `maxAdContentRating: MaxAdContentRating.Teen`
  - `testingDevices` lus depuis `VITE_ADMOB_TEST_DEVICES`
  - `initializeForTesting: true` en `DEV` ou lorsque des appareils de test sont renseignés.

## Interrupteur & variables d’environnement

| Variable                     | Défaut         | Rôle                                                      |
| ---------------------------- | -------------- | --------------------------------------------------------- |
| `VITE_FEATURE_ADS`           | `false`        | Active le drapeau `ads` (`FEATURE_FLAGS.ads`).            |
| `VITE_ADMOB_REWARDED_ID`     | ID test Google | Unité récompensée (ignorée en `DEV` : ID test forcé).     |
| `VITE_ADMOB_INTERSTITIAL_ID` | ID test Google | Unité interstitielle (ignorée en `DEV` : ID test forcé).  |
| `VITE_ADMOB_TEST_DEVICES`    | vide           | Liste d’IDs d’appareils de test séparés par des virgules. |

### Identifiants de test publics Google (Android)

- App ID : `ca-app-pub-3940256099942544~3347511713`
- Rewarded : `ca-app-pub-3940256099942544/5224354917`
- Interstitial : `ca-app-pub-3940256099942544/1033173712`

## Configuration Android (Manifest & Gradle)

- `AndroidManifest.xml` déclare :
  ```xml
  <meta-data
      android:name="com.google.android.gms.ads.APPLICATION_ID"
      android:value="${admobAppId}" />
  ```
- `apps/mobile/android/app/build.gradle` résout `ADMOB_APP_ID` par ordre de priorité :
  1. Variable d’environnement `ADMOB_APP_ID`
  2. Propriété Gradle (`~/.gradle/gradle.properties` ou `-PADMOB_APP_ID=...`)
  3. Fichier local ignoré `apps/mobile/android/admob.properties` (modèle : `admob.properties.example`)
  4. ID de test public Google par défaut.
- Le `buildType debug` force systématiquement `manifestPlaceholders = [admobAppId: admobTestAppId]` afin de ne jamais charger de vraies pubs en debug.
- Synchronisation Capacitor : `pnpm android:sync` (à exécuter avant un build APK/AAB après ajout de `@capacitor-community/admob`).

## Règles pures & état persistant

Toutes les constantes vivent dans `apps/mobile/src/modules/ads/config/adsConfig.ts` (`ADS_CONFIG`) :

- **Déblocage** : fin du chapitre 1 (`chapter-1/level-6`, numéro `6` dans `economy.completedLevels`, `stars > 0`).
  - Un joueur existant ayant déjà terminé le chapitre 1 est débloqué dès la mise à jour (`unlockedAt = now`), avec `levelsPlayedSinceUnlock = 0` : sa première pub interstitielle attend donc bien 3 niveaux joués.
- **Rewarded** : `livesPerDay: 5`, `doubleCoinsPerDay: 6`, `totalPerDay: 12`.
- **Interstitial** : `firstAfterLevelsPlayed: 3`, `everyLevelsPlayed: 3`, `minIntervalMs: 4 min`, `graceAfterRewardedMs: 5 min`, `maxPerDay: 6`, `loadTimeoutMs: 2000`.
- **Stockage versionné** : clé `fourandsquare:ads:v1` (`version: 1`, validé Zod via `createVersionedStorage`). Les compteurs journaliers sont remis à zéro au changement de jour local (`YYYY-MM-DD`).
- **Raisons de refus** (`canShowInterstitial`) : `locked`, `notAdventure`, `firstLevelOfSession`, `tooSoon`, `afterRewarded`, `dailyCap`, `notEnoughLevels`, `otherPromptShown`, `notAvailable`.

## Consentement UMP & Paramètres

- `useAdsStartupConsent()` s’exécute dans `useAppLayoutEffects` (monté après `AppStartupSplashGate` / `shared/startup`) une seule fois par lancement, uniquement si `resolveAdsPort().isAvailable()`.
- Il passe par `overlaySlot` et `sessionPromptArbiter` (nouvel identifiant `'adsConsent'`) pour ne jamais se superposer à une autre fenêtre de démarrage.
- Dans `SettingsScreen`, `SettingsAdsPrivacySection` affiche la ligne **« Confidentialité et publicités »** (FR) / **« Privacy and ads »** (EN) uniquement si `isAvailable()`.

## Tester avec `FakeAdsAdapter` (Playwright)

En `DEV`, définir `window.__FAS_ADS_E2E__` avant le chargement de la page (voir `apps/mobile/e2e/adsFoundation.spec.ts`) :

```ts
window.__FAS_ADS_E2E__ = {
  consentStatus: 'obtained',
  canRequestAds: true,
  privacyOptionsRequired: true,
  formShown: false,
  rewardedOutcome: 'rewarded', // 'rewarded' | 'closed_early' | 'failed'
  interstitialOutcome: 'shown', // 'shown' | 'failed'
  rewardedDelayMs: 0,
  interstitialDelayMs: 0,
  calls: [],
};
```

Chaque appel (`prepareConsent`, `showPrivacyOptions`, `loadRewarded`, `showRewarded`, `loadInterstitial`, `showInterstitial`) est journalisé dans `window.__FAS_ADS_E2E__.calls`.
