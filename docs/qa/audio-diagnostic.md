# Diagnostic Audio et Résolution des Sons FourAndSquare

Date : 2026-10-18  
Statut : Résolu

---

## 1. Contexte et Symptômes

Après la phase P6b, aucun son ne se jouait dans le playground (`/#/dev/board`), malgré un état `Howler.ctx.state = "running"`, un volume à 1 et aucun mute actif.

Les investigations ont mis en lumière trois anomalies majeures :

1. **Howls bloqués en état `loading`** : Les 6 instances Howl demeuraient indéfiniment à l'état `"loading"`, sans jamais passer à `"loaded"`.
2. **Échec du décodage audio (`EncodingError`)** : L'URL demandée pour les sons était une chaîne en dur `'assets/audio/place.mp3'`. La requête réseau retournait un code HTTP 200 avec un `Content-Type: text/html` (608 octets). La méthode `AudioContext.decodeAudioData` échouait avec une erreur `EncodingError`.
3. **Avertissements d'autoplay au chargement** : 3 avertissements `The AudioContext was not allowed to start` apparaissaient dès le chargement de la page, car `Howler` créait un `AudioContext` avant tout geste utilisateur.

---

## 2. Cause Racine

### 2.1 Résolution hors du graphe Vite et SPA Fallback

Dans `apps/mobile/src/modules/board/audio/manifest.ts`, les URLs audio étaient définies sous forme de chaînes littérales de chemin (`'assets/audio/place.mp3'`).

Vite ne peut pas analyser ni hacher les chaînes dynamiques non importées. Lors de l'exécution :

- En développement (`vite dev`), toute URL non reconnue comme ressource statique est interceptée par le middleware SPA de Vite, qui sert la page `index.html` avec un code 200 OK. Howler tentait donc de décoder du code HTML comme s'il s'agissait de trames audio MPEG.
- En production (`vite build`), Rollup n'avait aucune référence d'import vers ces fichiers MP3 et ne les copiait pas dans `dist/assets/`.

### 2.2 Création prématurée de l'AudioContext

L'instanciation de `HowlerAudioAdapter` au montage de l'application créait immédiatement des instances `Howl`. Le constructeur de Howler initialise un `AudioContext` global lors de l'instanciation du premier Howl Web Audio, violant la politique d'autoplay des navigateurs modernes (Chromium, WebKit/iOS Safari).

---

## 3. Correctif Appliqué

### 3.1 Résolution native par imports Vite

- **Import explicite des fichiers audio** dans `apps/mobile/src/modules/board/audio/manifest.ts` :
  ```ts
  import placeUrl from '../../../assets/audio/place.mp3';
  // ...
  export const AUDIO_MANIFEST: Record<AudioSoundKey, string> = {
    place: placeUrl,
    // ...
  };
  ```
- **Configuration Vite (`vite.config.ts`)** :
  - `base: './'` pour garantir des chemins relatifs compatibles avec les déploiements Capacitor.
  - `build.assetsInlineLimit: 0` afin d'éviter l'inlining base64 des sons légers (< 4 Ko) et garantir la présence des 6 fichiers MP3 hachés dans `dist/assets/`.

### 3.2 Déverrouillage Audio à la Première Interaction (`unlock`)

- `HowlerAudioAdapter` ne crée aucun `Howl` ni `AudioContext` à l'initialisation.
- Un écouteur en phase de capture (`pointerdown` et `touchstart`) est placé sur `document`.
- Au tout premier tap, la méthode `unlock()` est exécutée :
  1. Reprise synchrone de l'AudioContext (`Howler.ctx.resume()`), compatible avec les contraintes iOS Safari.
  2. Préchargement de tous les sons du manifeste.
  3. Dépilage et lecture des sons mis en file d'attente avant le geste.
  4. Suppression immédiate des écouteurs de capture.

### 3.3 Surveillance du cycle de vie et timeout 3 secondes

- Écoute active de `onload` et `onloaderror` sur chaque Howl.
- Mise en place d'un timer de 3000 ms : si un son reste dans l'état `"loading"`, une erreur explicite est consignée dans la console et son état passe à `"error"`.
- Tout fichier manquant ou corrompu est ignoré gracieusement sans bloquer le moteur de jeu.

### 3.4 Hook de diagnostic (`window.__FAS_DEBUG__`) et vérification de build

- Hook exposé uniquement en développement (`import.meta.env.DEV`), fournissant l'état du contexte audio, l'état de chaque son, l'historique des sons joués, les vibrations et les coordonnées des intersections.
- Élimination totale (Dead Code Elimination) lors du build de production, vérifiée par test automatisé scannant `dist/`.

### 3.5 Suite de tests E2E Playwright

- Script dédié `pnpm e2e` avec navigateur Chromium sous viewport 360x800 (sans bypass d'autoplay).
- Couverture complète des 6 scénarios :
  - (a) Aucun avertissement ni erreur console au chargement.
  - (b) Validation du type MIME `audio/*` et succès de `decodeAudioData` pour les 6 sons.
  - (c) Démarrage et incrément de `currentTime` de l'AudioContext après le premier tap.
  - (d) Transition des 6 sons vers `"loaded"` en moins de 3 secondes (`Howler._howls.map(h => h.state())`).
  - (e) Ajout de `'place'` au journal des sons lors d'un coup humain.
  - (f) Vérification qu'aucun son n'est émis lorsque l'option sonore est désactivée.

---

## 4. Règle pour tout futur Asset

> [!IMPORTANT]
> **Règle absolue d'intégration des assets dans l'application :**
>
> - **Toujours importer les assets via Vite** : `import assetUrl from './path/to/asset.ext'` ou `new URL('./path/to/asset.ext', import.meta.url).href`.
> - **Ne jamais utiliser de chaîne littérale de chemin statique** (ex. `'assets/img/...'`), car elle contourne le pipeline Rollup, génère des 200 HTML parasites en dev, et provoque des fichiers manquants en production.
