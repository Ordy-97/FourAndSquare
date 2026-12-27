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
- `doubleVictoryCoins` accepte désormais une propriété optionnelle `coinsEarned` afin de doubler exactement le montant affiché/gagné dans `VictoryModal` (tout en conservant le repli sur `computeLevelReward` si omis).

## Composant unique `RewardedAdButton` & placements (Prompt pub 3)

- **Composant** : `apps/mobile/src/modules/ads/components/RewardedAdButton.tsx` (hook `useRewardedAdButton.ts`, service `rewardedAdService.ts`, pont audio `adAudioBridge.ts`, styles `RewardedAdButton.module.scss`).
- **Props** : `kind` (`'life' | 'refundLife' | 'doubleCoins' | 'doubleChest'`), `placement`, `levelId`, `resultId`, `victoryContext`, `chapterNumber`, `onRewarded`, `disabled`, `fullWidth`, `borderRadius`, `variant`.
- **États** :
  - `hidden` (retourne `null`) si `!isAvailable || !isUnlocked` ou si déjà utilisé pour ce `resultId` / `chapterNumber`.
  - `ready` (bouton secondaire `outlined`, zone tactile ≥ 48 px, icône `OndemandVideoOutlined`, libellés FR/EN : `+1 vie`, `Récupère ta vie`, `Pièces ×2`, `Coffre ×2`).
  - `loading` (spinner, désactivé, verrou synchrone anti double-tap dans `adsRewardedActions.ts` + `useRewardedAdButton.ts`).
  - `unavailable` (`Vidéo indisponible`, désactivé).
  - `dailyCap` (`Reviens demain`, désactivé ; limite partagée `lives` entre `life` et `refundLife`).
- **Audio & retour** :
  - Pendant `showRewarded` : `pauseAudioForAd()` appelle `suspendForBackground()` et `setMuted(true)` sur Howler ; `resumeAudioAfterAd()` restaure systématiquement l’état dans un bloc `finally`.
  - Récompense créditée uniquement si `{ rewarded: true }`, suivie d’une vibration légère (`capacitorHapticsPort.impact('light')`) et du son `star` si l’audio n’est pas coupé.
  - Si la vidéo est fermée avant la fin (`{ rewarded: false }`) : aucun gain, quota inchangé, message court `Regarde jusqu’au bout pour gagner la récompense`.
- **Placements autorisés (nulle part ailleurs)** :
  1. `NoLivesView` (`LevelModalFooter`, `ObjectiveDialogFooter`) : bouton `+1 vie` au-dessus du bouton Salon libre.
  2. `ResultDialog` / `DefeatModal` (`DefeatLifeRefundSlot`) : bouton `Récupère ta vie` si une vie vient d’être perdue et que les vies ne sont pas pleines (`lives < MAX_LIVES`).
  3. `VictoryModal` / `VictoryRewards` (`VictoryRewardTiles`) : bouton `Pièces ×2` sous les tuiles de gain, affiché uniquement lorsque la séquence est terminée (`phase === 'ready'`). Anime le compteur de pièces vers le nouveau total et met à jour `resultSequenceStore` (`ADD_DOUBLED_COINS`).
  4. Coffre de chapitre (`ChapterStarChestCard` dans `RewardsScreen`, seul écran appelant `economyStore.claimChest`) : bouton `Coffre ×2` une fois le coffre réclamé. **Note** : `RewardsScreen` est actuellement derrière le drapeau `rewards` (`off` par défaut).
  5. Boutique (`ShopLivesSection` / `ShopLifeAdCard`) : carte `Vidéo : +1 vie` à côté des achats en pièces (masquée si `!isAvailable || !isUnlocked`).
  - Aucun bouton vidéo en Arène, Amical, Salon ni Défi du jour.
- **Analytics Supabase** (`analyticsService.track`) : `ad_rewarded_offered`, `ad_rewarded_started`, `ad_rewarded_completed`, `ad_rewarded_dismissed`, `ad_rewarded_unavailable` avec `{ placement, kind, levelId }`.
- **E2E Playwright** (`apps/mobile/e2e/adsRewarded.spec.ts`) :
  - `(a)` avant la fin du chapitre 1 : aucun bouton vidéo.
  - `(b)` après le chapitre 1, perte des vies → `+1 vie` dans `NoLivesView` → lancement du niveau.
  - `(c)` victoire → `Pièces ×2` → total `+200` et `1200` en stockage → bouton disparu.
  - `(d)` PWA (`NoopAdsAdapter`) : aucun bouton vidéo nulle part (carte, boutique, victoire).

## Interstitiels Aventure (Prompt pub 4)

- **Point de déclenchement unique** : [playResultInterstitial.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/components/playResultInterstitial.ts), appelé uniquement à la fermeture de `PlayResultDialog` (`onContinue`, `onNextLevel`, `onClose`, `onBackToMap`) **avant** la navigation, puis navigation exécutée quoi qu’il arrive (`finally`). `onReplay` ne déclenche jamais d’interstitiel.
- **Aucun appel ailleurs** : Arène, Amical, Salon, Défi du jour, Saison, Ligue et Boutique n’appellent jamais `maybeShowInterstitial`.
- **Comptage sérialisé** : à chaque fin de niveau d’Aventure non dupliquée (`commitPlayResult` → `recordAdventureLevelForAds`), `levelsPlayedSinceUnlock` et `levelsSinceLastInterstitial` sont incrémentés (victoire ou défaite, pub affichée ou non). La victoire qui débloque le chapitre 1 (`level-6`) appelle `syncUnlock(next, { countSessionLevel: true })` pour laisser `levelsPlayedSinceUnlock = 0`.
- **Règles & priorité** (`adsInterstitialActions.ts` + `canShowInterstitial`) :
  - Pubs disponibles, débloquées (`chapter-1/level-6`), consentement `canRequestAds()`, `mode === 'adventure'`, pas le 1er niveau de la session, ≥ 3 niveaux joués depuis le déblocage puis depuis la dernière pub, ≥ 4 min depuis la dernière interstitielle, ≥ 5 min depuis la dernière vidéo récompensée, ≤ 6 par jour.
  - Sautée si une autre fenêtre/cinématique est active ou en attente : `hasPromptShownInSession()`, `hasPendingOverlaySlots()` (`overlaySlot.ts`), déblocage de l’Arène (`showArenaUnlock`), rappel en ligne (`onlineSlot`), ou cinématique de sanctuaire (`useSanctuaryStore.getState().pendingBuilds.length > 0`).
  - Timeout de chargement strict de `2000 ms` (`ADS_CONFIG.interstitial.loadTimeoutMs`) : sautée sans attente visible.
  - Préchargement silencieux de la pub suivante via `useAds()` et après chaque affichage.
- **Expérience** :
  - Pause/reprise audio via `pauseAudioForAd()` / `resumeAudioAfterAd()` dans un bloc `finally`.
  - Bouton retour Android intercepté pendant la pub (`registerBackHandler('ads-interstitial-active', () => true)`) pour qu’aucune action du jeu ne se déclenche dessous.
  - Si l’application passe en arrière-plan (`visibilitychange` → `hidden`) pendant la pub, la fermeture renvoie proprement sur la carte (`backgrounded: true` → `sequence.reset(); onExit()`).
- **Analytics Supabase** :
  - `ad_interstitial_shown` : `{ levelId, levelsSinceLast }` (lu avant la remise à zéro).
  - `ad_interstitial_skipped` : `{ reason }` (aucun événement envoyé lorsque `reason === 'locked'`).
- **Pilotage `ClockPort` en E2E** : en `DEV`, `getAdsClock()` lit `window.__FAS_ADS_E2E__.nowMs` (lorsqu’aucune horloge custom n’est injectée via `setAdsClockPort`).
- **Tests** :
  - Unitaires : `apps/mobile/src/modules/ads/store/adsInterstitialActions.test.ts` (toutes les raisons de refus, `locked` silencieux, timeout 2 s, pause/reprise audio, back Android, arrière-plan, `ad_interstitial_shown`, préchargement suivant).
  - E2E Playwright : `apps/mobile/e2e/adsInterstitial.spec.ts` (3e niveau après ch. 1, `< 4 min`, après vidéo récompensée, priorité `ArenaUnlockDialog` au niveau 22).

## Attribution Meta SDK (Android natif, Prompt pub 5)

- **Dépendance** : `com.facebook.android:facebook-core:19.0.1` dans `apps/mobile/android/app/build.gradle`.
- **Identifiants hors dépôt** : `facebook_app_id` et `facebook_client_token` sont générés en ressources `resValue` depuis (par ordre de priorité) `META_APP_ID` / `META_CLIENT_TOKEN`, propriétés Gradle (`~/.gradle/gradle.properties` ou `apps/mobile/android/gradle.properties` local), ou `apps/mobile/android/meta.properties` (ignoré par git ; modèle : `apps/mobile/android/meta.properties.example`).
- **Manifest** : démarrage et collecte coupés par défaut (`com.facebook.sdk.AutoInitEnabled = false`, `AutoLogAppEventsEnabled = false`, `AdvertiserIDCollectionEnabled = false`).
- **Plugin Capacitor local Kotlin** : `MetaEvents` (`apps/mobile/android/app/src/main/java/com/fourandsquare/game/MetaEventsPlugin.kt`, enregistré dans `MainActivity.java`) :
  - `getTcfConsent()` : lit `IABTCF_gdprApplies` et `IABTCF_PurposeConsents` dans les `SharedPreferences` par défaut (`${packageName}_preferences`).
  - `enable()` : appelle `FacebookSdk.fullyInitialize()`, réactive `AutoInitEnabled`, `AutoLogAppEventsEnabled` et `AdvertiserIDCollectionEnabled`, puis déclenche `AppEventsLogger.activateApp` (`fb_mobile_activate_app`) une fois par lancement.
  - `disable()` : coupe la collecte automatique et l’identifiant publicitaire.
  - `logEvent(name, params)` / `logAdImpression(valueMicros, currency, format)` : ne font rien tant que `!isEnabled || !FacebookSdk.isInitialized()`.
- **Port TypeScript** : `AnalyticsAdsPort` (`services/metaAnalyticsAdapter.ts`), avec adaptateur natif uniquement sur `android_app` + drapeau `ads`, et `noopAnalyticsAdsAdapter` sur PWA, web et tests.
- **Règles de consentement (`services/metaConsent.ts`)** :
  - `analytics_opt_out` actif → bloqué.
  - `IABTCF_gdprApplies === 0` (ex. Philippines) → autorisé.
  - `IABTCF_gdprApplies === 1` → autorisé uniquement si les finalités TCF **1** (stockage/accès) et **7** (mesure de performance publicitaire) valent `'1'`.
  - Valeur absente/inconnue → bloqué (fail-closed).
  - Revérifié à chaque lancement (`useAdsStartupConsent`) et après chaque passage par « Confidentialité et publicités » (`adsStore.showPrivacyOptions` / `SettingsAdsPrivacySection`).
- **Événements envoyés à Meta (`services/metaEventsBridge.ts`)** :
  - `fb_mobile_activate_app` : automatique à l’activation du SDK.
  - `fb_mobile_tutorial_completion` : fin du tutoriel gamifié (niveau 1, une seule fois, stocké dans `fourandsquare:meta_events:v1`).
  - `fb_mobile_level_achieved` (`fb_level = 3, 5, 10`) : première victoire de ces niveaux d’Aventure uniquement (une seule fois chacun).
  - `AdImpression` (`AppEventsConstants.EVENT_NAME_AD_IMPRESSION`) : depuis `onPaidEvent` du module `ads`. `@capacitor-community/admob@8.5.1` expose `valueMicros` et `currencyCode` via `AdMobRevenueData`. **Si le plugin ne fournit pas de revenu (`valueMicros <= 0`, absent ou devise vide), aucune valeur inventée n’est envoyée** : `AdImpression` est envoyé sans valeur et `ad_paid` n’est pas émis vers Supabase.

### Vérification manuelle (Gestionnaire d’événements Meta)

1. Renseigner `facebook_app_id` et `facebook_client_token` dans `~/.gradle/gradle.properties` ou `apps/mobile/android/meta.properties` (jamais commité).
2. Compiler et installer un build Android (`pnpm android:sync` puis Android Studio / `gradlew assembleDebug`).
3. Ouvrir **Meta Events Manager** → sélectionner l’app → onglet **« Tester les événements »** (ajouter l’identifiant publicitaire Android / AAID de l’appareil de test si requis).
4. **Test refus RGPD (EEE)** : refuser les finalités TCF 1 ou 7 dans le message UMP → vérifier qu’aucun événement n’arrive dans « Tester les événements ».
5. **Test activation** : ouvrir **Paramètres → Confidentialité et publicités**, accepter les finalités TCF 1 et 7 (ou tester hors EEE avec `IABTCF_gdprApplies = 0`) → vérifier l’arrivée de `fb_mobile_activate_app`.
6. Terminer le niveau 1 puis gagner les niveaux 3, 5 et 10 → vérifier `fb_mobile_tutorial_completion` et `fb_mobile_level_achieved` (`fb_level`: 3, 5, 10), chacun émis une seule fois.
7. Visionner une vidéo récompensée ou une interstitielle → vérifier `AdImpression` (avec montant et devise si AdMob remonte l’ILRD, sans valeur sinon) et vérifier la ligne `ad_paid` correspondante dans Supabase (`analytics_events`).
