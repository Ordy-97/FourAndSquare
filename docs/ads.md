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

## Économie et publicité

### Durée de recharge variable des vies

- Constantes dans `apps/mobile/src/modules/economy/config/constants.ts` :
  - `LIFE_REGEN_MINUTES_DEFAULT = 5` (web, PWA, tests et chapitre 1)
  - `LIFE_REGEN_MINUTES_WITH_ADS = 15` (application Android avec drapeau `ads` actif et chapitre 1 terminé)
- Fonction pure `getLifeRegenIntervalMs({ adsEnabled })` (`services/livesService.ts`) : retourne `15 * 60 * 1000` si `adsEnabled` est vrai, `5 * 60 * 1000` sinon.
- `adsEnabled = isAvailable && isUnlocked` (centralisé via `isAdsActiveForProgress` côté `ads`, injecté dans `modules/economy` au démarrage via `registerAdsEconomyBridge()` / `setAdsEnabledResolver` pour garder un graphe strict `app → ads → economy` sans dépendance circulaire). Sur PWA, web et durant le chapitre 1, la recharge reste à 5 min ; `useAds()` ne déclenche aucun chargement de stockage lorsque `isAvailable === false`.
- `calculateRegeneratedLives(currentLives, lastLostTimestamp, nowMs, intervalMs)` reçoit systématiquement l’intervalle en paramètre et retourne aussi `remainingFullRechargeMs`. `formatCooldown` reste exact jusqu’à `15:00` (et au-delà) ; `formatFullRecharge` affiche `MM:SS` sous 60 min et `Hh MMm` à partir d’une heure (ex. `1h 15m` pour 0/5 vies à 15 min/vie).
- Tous les appelants (`useLives`, `EconomyBar`, `NoLivesView`, `ShopScreen`, `economyActions`/`economyCoreActions`, `applyEconomyRegen`, `applyVictory`, `useGamePushSnapshot` → `usePushGameSync`) passent par ce calcul unique.
- **Transition 5 min → 15 min sans perte** : au déblocage du chapitre 1, `lastLifeLostTimestamp` est conservé tel quel ; seul l’intervalle change. La victoire qui débloque le chapitre 1 évalue la régénération avec l’intervalle précédent afin de ne jamais annuler une vie déjà acquise avant la victoire.

### Vérification Push & textes FR/EN

- **`supabase/functions/send-push` (scénario `lives_full`)** : aucune durée de 5 min n’y est codée en dur. La règle (`messages.ts`) exige `c.lives >= 5 && c.daysInactive >= 1`. Après 1 jour d’inactivité, les vies sont déjà pleines dans les deux modes (max 25 min à 5 min/vie, max 75 min à 15 min/vie).
- **`useGamePushSnapshot` / `usePushGameSync`** : consomme désormais `lives` depuis `useLives()` pour rester strictement aligné avec `EconomyBar` et `NoLivesView`.
- **Audit i18n FR/EN** : aucune mention en dur de « 5 minutes » n’est présente dans les fichiers de locales (tutoriel, tour, aide, boutique, paramètres, aventure). Tous les compteurs utilisent `{{time}}` ou une formulation neutre.

### Services purs de récompenses vidéo (sans UI)

Implémentés dans `apps/mobile/src/modules/economy/services/adRewardsService.ts` et exposés par `useEconomyStore` (`store/adRewardActions.ts`) :

- `grantAdLife(nowMs?)` : ajoute `+1` vie sans dépasser `MAX_LIVES` (5) ; met `lastLifeLostTimestamp = null` si la jauge devient pleine.
- `refundDefeatLife(resultId, nowMs?)` : rend la vie perdue à la défaite identifiée par `resultId`, une seule fois. Ne consomme pas l’identifiant si la jauge est déjà pleine.
- `doubleVictoryCoins(resultId, { level, stars, isFirstClear })` : crédite une seconde fois exactement le montant calculé par `computeLevelReward` (`rewardService` : étoiles, multiplicateurs `peak`/`boss`, ratio de rejeu), une seule fois par `resultId`.
- `doubleChestCoins(chapterNumber)` : crédite une seconde fois `REWARDS_CONFIG.chapterChest.coins` (150), une seule fois par chapitre.

### Idempotence persistante (schéma économie v4)

- `ECONOMY_SCHEMA_VERSION` passe à `4` avec un champ `adRewardsClaimed` validé par Zod :
  - `defeatLifeRefundIds: string[]` (borné via `recordClaimedAttempt` à 200 entrées)
  - `doubledVictoryIds: string[]` (borné via `recordClaimedAttempt` à 200 entrées)
  - `doubledChestChapters: number[]`
- Migration `v3 → v4` testée (ainsi que `v1 → v4` / `v2 → v4` via les tests existants) : un double appel avant ou après rechargement ne crédite jamais deux fois.
- Prix de la boutique inchangés dans `apps/mobile/src/modules/shop/data/shopCatalog.json` (`80` pièces pour +1 vie, `200` pièces pour la recharge complète).
