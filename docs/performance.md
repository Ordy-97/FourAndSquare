# Performance et Optimisation des Polices

Date : 2026-10-17

## Contexte

Dans le cadre du packaging mobile de l'application FourAndSquare avec Capacitor (cibles Android / iOS), la taille du bundle embarqué dans l'APK / IPA doit être optimisée au strict nécessaire.
Initialement, les imports génériques de `@fontsource/inter` et `@fontsource/outfit` intégraient l'ensemble des sous-ensembles (cyrillique, grec, vietnamien) ainsi que les fichiers au format `.woff` (devenu obsolète pour les webviews mobiles modernes).

## Mesures Avant / Après dans `dist/assets/`

| Métrique                       | Avant optimisation          | Après optimisation          | Réduction             |
| :----------------------------- | :-------------------------- | :-------------------------- | :-------------------- |
| **Fichiers de polices totaux** | **36 fichiers**             | **8 fichiers**              | **-77,8 %**           |
| **Poids total des polices**    | **539 008 octets (526 Ko)** | **160 172 octets (156 Ko)** | **-70,3 % (-370 Ko)** |
| Poids format `.woff`           | 306 088 octets (299 Ko)     | 0 octet (0 Ko)              | -100 % (éliminé)      |
| Poids format `.woff2`          | 232 920 octets (227 Ko)     | 160 172 octets (156 Ko)     | -31,2 %               |

### Répartition détaillée des 8 fichiers finaux (.woff2 uniquement)

- `outfit-latin-600-normal-*.woff2` (14,1 Ko)
- `outfit-latin-ext-600-normal-*.woff2` (6,5 Ko)
- `outfit-latin-700-normal-*.woff2` (14,1 Ko)
- `outfit-latin-ext-700-normal-*.woff2` (6,5 Ko)
- `inter-latin-400-normal-*.woff2` (23,7 Ko)
- `inter-latin-ext-400-normal-*.woff2` (35,0 Ko)
- `inter-latin-500-normal-*.woff2` (24,3 Ko)
- `inter-latin-ext-500-normal-*.woff2` (36,0 Ko)

## Justification technique

1. **Sous-ensembles conservés (`latin` + `latin-ext`)** :
   - `latin` couvre l'anglais et les accents courants du français (`é`, `è`, `à`, `ç`, `ù`, etc.).
   - `latin-ext` est strictement indispensable pour la langue française afin de restituer les caractères spécifiques et ligatures officielles, notamment `œ` (U+0153), `Œ` (U+0152) et `Ÿ` (U+0178).
   - Les sous-ensembles cyrillique, grec et vietnamien ont été totalement retirés.

2. **Format `.woff2` exclusif** :
   - Les WebViews Android (Chromium) et iOS (WebKit) supportent nativement le format `.woff2` avec un taux de compression supérieur (Brotli).
   - La suppression des fallbacks `.woff` allège le binaire sans aucun impact sur la compatibilité.

3. **Implémentation** :
   - Imports ciblés dans `apps/mobile/src/main.tsx`.
   - Plugin Vite `woff2OnlyPlugin` (`enforce: 'pre'`) dans `apps/mobile/vite.config.ts` retirant les références `.woff` avant résolution des assets.
