# Module Récompenses (`rewards`)

## But

Ajouter une boucle de rétention et de récompenses hors-ligne complète autour de trois mécaniques complémentaires :

1. **Coffres temporisés** (bois, argent, or) + intégration du **coffre étoilé** de chapitre existant.
2. **Cadeau du jour** (`dailyGift`) sur un calendrier de 7 jours (distinct de la série du Défi du jour `modules/daily`).
3. **Quêtes du jour** (3 quêtes déterministes par jour local + coffre d'argent à la complétion des 3).
4. **Victoire enrichie** (tuile pièces animée, carte coffre gagné / emplacements pleins, toast quête terminée) et **Boutique réorganisée** (Offre du jour, Coffres, Bonus unité/pack, Vies).

## Feature flag

- Nom : `rewards`
- Variable d'environnement : `VITE_FEATURE_REWARDS` (éteint par défaut : `false`).
- Déclaration : `apps/mobile/src/shared/config/featureFlags.ts` et `apps/mobile/src/vite-env.d.ts`.
- En DEV : surcharge possible via `localStorage['fas_dev_feature_flags']` (`{ "rewards": true }`).

## Architecture

- Module : `apps/mobile/src/modules/rewards/`
  - `config/rewardsConfig.ts` : **seule source des chiffres** (durées, tirages, calendrier 7j, quêtes).
  - `model/` : schémas Zod (`RewardsData = { chests, dailyGift, quests, lastSeenDayKey }`).
  - `storage/` : persistance versionnée `fourandsquare:rewards:v1` (`createVersionedStorage` + `createCapacitorStorage()`) + ports injectables (`ClockPort`, `RandomPort`, `StoragePort`).
  - `services/` : fonctions pures (`dayKey`, minuteur de coffres, file & réserve, tirage avec `RandomPort`, `dailyGiftService`, tirage et événements de quêtes).
  - `store/` : store Zustand (`useRewardsStore`) persistant après chaque mutation (`chestActions`, `chestOpenAction`, `dailyGiftAction`, `questActions`).
  - `hooks/` : `useRewardsStartupSequence`.
  - `components/` : `ChestArt`, `MapRewardsSidebarItem`, `MapQuestsWidget`, `RewardsScreen`, `QuestsScreen`, `DailyGiftModal`, `ChestReadyModal`, `ChestOpenScreen`, `RewardsStartupOverlays`, `VictoryChestCard`, `VictoryQuestToast`.
- Frontières & absence de cycle :
  - `modules/economy` expose `creditReward` (action atomique, 1 seule écriture stockage, vies plafonnées à `MAX_LIVES`, validation stricte entiers >= 0) et le pont `registerBonusConsumedListener` pour remonter l'usage d'un bonus sans importer `rewards`.
  - Les routes `/rewards` et `/quests` sont encapsulées dans `apps/mobile/src/app/router/` (`RewardsRoute`, `QuestsRoute`) pour fournir le contexte du chapitre actif et du niveau conseillé depuis `adventure` sans cycle avec `rewards`.
- Cadres rares des coffres d'or :
  - `modules/cosmetics` expose `grantCosmetic(id, source)` et le catalogue filtrable par `type === 'frame' && rarity === 'rare'`. Si un joueur possède déjà tous les cadres rares (ou si le flag `cosmetics` est éteint), le tirage attribue **+150 pièces** en compensation.
- Boutique (`modules/shop`) :
  - Conserve strictement les prix de `shopCatalog.json` (40 / 50 / 50 / 70 / 90 ; packs ×3 : 102 / 127 / 127 / 178 / 229 ; vies : 80 / 200).
  - Ajoute `dailyOfferConfig.ts` (3 lots déterministes par `dayKey`, achat 1×/jour persisté dans `fourandsquare:shop:v1`) et `SHOP_CHEST_OFFERS` (Argent 150, Or 400).

## Chiffres (`rewardsConfig.ts`)

| Coffre            | Attente | Contenu                                                             |
| ----------------- | ------- | ------------------------------------------------------------------- |
| Bois (`bois`)     | 15 min  | 20–40 pièces ; 30 % de chance d'un bonus                            |
| Argent (`argent`) | 1 h     | 80–150 pièces ; 1–2 bonus ; 1/3 de chance d'1 vie                   |
| Or (`or`)         | 3 h     | 200–300 pièces ; 2 bonus ; 10 % d'un cadre rare (sinon +150 pièces) |
| Étoilé (`etoile`) | Aucune  | Coffre de chapitre existant (`REWARDS_CONFIG.chapterChest`)         |

- Emplacements : 3 actifs + 1 réserve. Un seul coffre s'ouvre à la fois.
- Plein (3 + réserve) : aucun nouveau coffre (`{ earned: false, reason: 'full' }`). Exception : coffre d'or du jour 7 → **250 pièces**.
- Accélération pièces : 1 pièce par minute restante arrondie au supérieur.

## Comment tester avec une horloge simulée

- En tests unitaires : `setRewardsClock({ now: () => fixedMs })` + `setRewardsRandom({ next: () => seeded })` + `setRewardsStoragePort(createMemoryStorage())`.
- En E2E : activer `{ "rewards": true, "cosmetics": true }` dans `localStorage['fas_dev_feature_flags']` et pré-remplir `fourandsquare:rewards:v1` (avec `readyAt`, `lastClaimDayKey`, `quests`) dans `page.addInitScript`.
- Specs E2E : `rewardsQuests.spec.ts`, `rewardsScreen.spec.ts`, `rewardsStartupAndOpen.spec.ts`, `shop.spec.ts`.

## Prompt 9 (en attente)

Les trois placements vidéo (`-30 min` sur coffre, `cadeau du jour ×2`, `coffre de bois gratuit` en boutique) restent masqués tant que `RewardedAdButton` (Prompt pub 3) n'est pas implémenté dans `modules/ads`. Les actions store (`reduceTime`, `claimDailyGift({ doubled })`, `earnChest('bois', 'shopVideo', ...)`) et les slots UI (`pendingChestVideoSlot`, `dailyGiftDoubleVideoSlot`) sont déjà prêts.
