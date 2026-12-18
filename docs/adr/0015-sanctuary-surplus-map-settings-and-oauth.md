# ADR 0015 : Isolation et surplus des pierres de sanctuaires, refonte Carte/Paramètres et Custom Tab OAuth Android

- **Statut** : Accepté
- **Date** : 2026-12-17
- **Contexte** : Préparation de la mise en ligne Play Store (Lots L0–L7)

---

## 1. Sanctuaires : isolation par chapitre, surplus stockés et Défi du jour (1 pierre)

### Ce qui était prévu initialement (Lot 2 / Lot 4)

- `distributeStones` (`sanctuaryCreditsHelpers.ts`) versait les pierres excédentaires d'un sanctuaire terminé vers le chapitre suivant débloqué (`findFirstUnfinishedUnlocked`) puis dans une `reserve` globale.
- `dailyVictoryProcessor.ts` attribuait `2` pierres pour 3★ et `1` pierre pour 1–2★.

### Ce qui a été décidé et implémenté

1. **Zéro transfert inter-chapitres** : les pierres gagnées dans un chapitre `C` (y compris les pierres de coups optimaux en Aventure, Carnet ou Défi du jour sur le chapitre courant) ne construisent **jamais** le sanctuaire `C + 1`.
2. **Stockage en surplus par sanctuaire** : lorsqu'un sanctuaire a déjà ses `4` paliers bâtis (`builtTiers >= 4`), toute pierre supplémentaire attribuée à ce sanctuaire est conservée dans `progress[chapterId].stones` comme **surplus stocké**. L'historique `reserve` hérité d'anciennes sauvegardes est absorbé sans déversement inter-chapitres.
3. **Défi du jour** : rapporte désormais **1 seule pierre uniquement sur 3 étoiles** (`stars === 3 ? 1 : 0`), et `0` pierre pour 1★ ou 2★.
4. **Affichage** : les surplus sont visibles sur la carte (`ChapterSanctuaryGauge` → `+N en surplus`) et sur la page du monument (`SanctuaryScreen` → puce `sanctuary-surplus-notice` et `VictorySanctuaryCard`).

### Reprise ultérieure possible

- La donnée `progress[chapterId].stones` (lorsque `builtTiers === 4`) sert de compteur persistant prêt pour une future mécanique de réutilisation (paliers prestige, boutique de sanctuaire ou allocation manuelle décidée en `TODO(spec)`).

---

## 2. Carte Aventure, Header, Paramètres et Tours guidés

### Ce qui était prévu initialement vs état précédent

- `MapSidebar.tsx` exposait 3 icônes factices « Disponible bientôt » (`starChest`, `missions`, `dailyGift`).
- `SettingsScreen.tsx` empilait 13 cartes distinctes (incluant `LeagueAccessCard`).

### Ce qui a été décidé et implémenté

1. **Retrait des boutons factices** : suppression de `starChest`, `missions` et `dailyGift` (et de `SidebarSoonChip`) en attendant une vraie implémentation complète de Quêtes + Lot 9 (`cosmetics` / `#/profile`).
2. **Cartes latérales en pavés sur la carte (`MapScreen`)** :
   - **Rail gauche (`MapLeftWidgets`)** : empile deux pavés autonomes verticaux (`70 px` de large, zone icône/badge en haut et bandeau libellé en bas) — **Défi du jour** (`DailyChallengeMapCard`) et **Ligue** (`LeagueMapCard`) — sans chevauchement du chemin de niveaux.
   - **Rail droit (`MapSidebar`)** : regroupe uniquement les accès réels débloqués — **Sanctuaire actif** (`MapSanctuarySidebarItem`, avec badge `tier/4` ou `+surplus`), **Carnet des motifs** et **Boutique**.
3. **Padding du header augmenté** : `TopStatusBar`, `StickyTopBar` et `SettingsHeader` reçoivent davantage d'espace vertical/latéral, avec décalage cohérent des rails latéraux (`top + 82px`).
4. **Tours guidés (`useMapWidgetTours`)** : présentation automatique non intrusive des nouveaux widgets actifs sur carte au repos (`map-sanctuary-v1`, `map-daily-v1`, `map-league-v1`, `map-carnet-v1`, `map-shop-v1`) arbitrée par `sessionPromptArbiter` (`mapWidgetTour`).
5. **Refonte épurée des Paramètres** : retrait de `LeagueAccessCard` (déplacé sur la carte), suppression des sous-titres redondants sur les interrupteurs et sections, fusion des guides (`Coach` + réinitialisation discrète) et de l'invitation/feedback/RGPD dans un pied de page épuré, ne conservant que des blocs thématiques aérés.

### Reprise ultérieure possible

- **Lot 9 (`cosmetics`, `#/profile`)** : à brancher sur la capsule XP et/ou le rail droit de la carte.
- **Lot 8 (`expeditions`)** : drapeau `expeditions` toujours isolé et prêt à être implémenté sans dette sur la carte.
- **Quêtes & Cadeau quotidien + Notifications de quêtes** : à créer de bout en bout (modèle, stockage transférable, UI carte, scénario dans `send-push`) si souhaité après lancement.

---

## 3. Authentification Lot 6 : Custom Tab Android & hCaptcha

### Ce qui a été décidé et implémenté

- **Android OAuth (`@capacitor/browser`)** : `supabaseAccountAdapter.ts` utilise `skipBrowserRedirect: true` et `Browser.open` en natif Android, puis `useNativeDeepLinks.ts` ferme le Custom Tab via `Browser.close()` dès réception du callback `/auth/callback?code=...`.
- **`runLinkGoogle` résilient** : tente d'initialiser la session anonyme si elle manque avant d'appeler `linkIdentity`, et plafonne les retries de bootstrap pour éviter les boucles de `400`.
- **hCaptcha** : choix retenu de désactiver hCaptcha dans Supabase Auth pour le lancement Play Store (le client ne fournit pas `captchaToken`) ; le branchement ultérieur d'un widget invisible (`@hcaptcha/react-hcaptcha` + autorisation de `localhost` pour Android) reste documenté dans `docs/playstore-readiness.md`.
