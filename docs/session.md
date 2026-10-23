# Journal de session : FourAndSquare

> Ce fichier est la mémoire du projet. Lire en premier au début de chaque tâche, mettre à jour à la fin. Ne jamais effacer l'historique : on ajoute.

## État actuel

- Release en cours : Release 1 (cœur jouable, solo et local)
- Prompt en cours : Cadrage écran de jeu terminé et validé, prêt pour P8c (séquence de fin de partie animée)
- Dernier commit validé : 906d3d1
- Dernier `pnpm check` : vert (23 octobre 2026)
- Dernier `pnpm e2e` : vert (23 octobre 2026)
- Mis à jour le : 23 octobre 2026

## Reprise rapide

1. `git status` et `git log --oneline -5`
2. `pnpm check` puis `pnpm e2e`
3. Lire « Prochaines étapes » et « Questions ouvertes » ci-dessous

## Prochaines étapes

1. P8c : séquence de fin de partie animée en 3 temps
2. P9 : Salon libre (local 2 joueurs et solo contre l'IA)
3. P10 : Capacitor (Android puis iOS) et validation de la Release 1 sur téléphone
4. Release 2 : Supabase (comptes, synchronisation), bonus, boutique, quêtes, coffre d'étoiles, publicités récompensées

## Historique des prompts

| ID                     | Contenu                                                                                                                                                                                        | Statut      | Commit  | Notes                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------- | -------------------------------------------------------------------------------------- |
| P1                     | Socle monorepo et outillage                                                                                                                                                                    | Validé      | —       | ESLint (150 lignes, frontières), Stylelint, Husky, CI                                  |
| P2, P2b                | Moteur de règles game-core                                                                                                                                                                     | Validé      | —       | Un seul tour bonus par coup (ADR 0002)                                                 |
| P3, P3b                | IA 8 paliers, tournoi, perf                                                                                                                                                                    | Validé      | —       | Ordre des paliers vérifié sur 10 500 parties (ADR 0003)                                |
| P4, P4b                | Thème MUI, navigation, i18n, polices                                                                                                                                                           | Validé      | —       | Polices limitées au latin, woff2                                                       |
| P5                     | Stockage local et économie                                                                                                                                                                     | Validé      | —       | ADR 0004 (horloge locale modifiable en R1)                                             |
| P6a à ter              | Plateau Canvas, saisie, taille                                                                                                                                                                 | Validé      | —       | Pas 8x8 et 9x9 à confirmer à 360 px CSS                                                |
| P6b, P6c               | Session, effets, audio, Playwright                                                                                                                                                             | Validé      | —       | Cause des sons muets : chemins hors Vite (index.html servi à la place)                 |
| P6d                    | Acteur humain/IA, chrono visible                                                                                                                                                               | Validé      | —       | Modification : aucun son ni animation quand l'IA joue                                  |
| Correctif assets       | Licences des sons dans docs/ASSETS.md                                                                                                                                                          | À confirmer | —       | Test de garde prévu                                                                    |
| P7, P7b                | Mode Aventure, Map, fiche de niveau                                                                                                                                                            | Validé      | —       | Dégradé entre chapitres, décor Noto Animated Emoji                                     |
| P8a                    | Tutoriel gamifié, getHint                                                                                                                                                                      | Validé      | —       | Délais ajustés (1,5 s et 3,5 s) ; `coups: 0` aux niveaux 1 et 4 à corriger             |
| P8b                    | Boucle Aventure                                                                                                                                                                                | Validé      | 9b8c4ce | Résultats, gains, vies, abandons, pity timer, Arène (210 XP), portail, coups optionnel |
| Retours tests Aventure | Correctifs boucle & UI (modale abandon 1-5, sticky header, replay lvl 1, arène XP param, anti ghost-click, puces contraintes coups/chrono, étoiles maxSquares, persistance scroll map & ancre) | Validé      | 2368bc1 | 9 points utilisateurs traités et validés                                               |
| Refonte barre d'état   | Réorganisation moderne en capsules : Profil/XP à gauche, Vies, Étoiles, Pièces au centre/droite (nowrap, sans logo en doublon), icône compacte Hors-ligne                                      | Validé      | 6732374 | Respect strict des formats d'écran mobile (360px+), aucun retour à la ligne anarchique |
| Cadrage écran de jeu   | Correction overflow et scroll page de jeu : scroll reset à 0, verrouillage 100dvh, conteneur sans padding-bottom parasite, zéro défilement nécessaire                                          | Validé      | 906d3d1 | Plateau et header 100% visibles immédiatement sans défilement                          |
| P8c                    | Séquence de fin de partie animée                                                                                                                                                               | À faire     | —       |                                                                                        |
| P9                     | Salon libre                                                                                                                                                                                    | À faire     | —       |                                                                                        |
| P10                    | Capacitor et validation R1                                                                                                                                                                     | À faire     | —       |                                                                                        |

## Décisions de conception

- **Règles :** carrés droits uniquement ; 1 point par carré ; un seul tour bonus par coup, même si le coup ferme plusieurs carrés ; l'enchaînement continue tant qu'un coup ferme un carré. Un « combo bonus » pour les doubles carrés pourra être ajouté plus tard (un seul fichier : `turn/bonusTurnPolicy.ts`).
- **IA :** 8 paliers pilotés par des données. Pity timer : baisse de 15 points de pourcentage de la défense à la 4e tentative après 3 échecs.
- **IA et effets :** l'IA joue sans son, sans vibration, sans animation ni bandeau.
- **Stack :** monorepo pnpm : `packages/game-core` (TypeScript pur), `apps/mobile` (React, Vite, Capacitor, MUI), Supabase à partir de la Release 2. Pas d'Ionic, pas de serveur Node.
- **Règles de code :** fichiers de 150 lignes maximum, fonctions de 40 lignes maximum, aucune couleur en dur hors `app/theme`, composants et icônes MUI uniquement.
- **Couleurs :** primaire `#2E3192` (logo), fond `#FDFDF8`, adversaire corail `#F2594B`. Polices Outfit (titres) et Inter (texte).
- **Daltonisme natif :** joueur 1 = point plein, joueur 2 = anneau.
- **Audio :** sons chargés par imports Vite, jamais par chemin en dur. Audio débloqué au premier geste.
- **Décor de la Map :** Noto Animated Emoji (CC BY 4.0), attribution à afficher dans un futur écran Crédits (`docs/credits.md`).
- **Tutoriel :** indices progressifs (anneau puis bulle de 6 mots maximum), sans pénalité, scripts en données, `getHint` dans game-core (resservira pour le bonus Radar).
- **Chapitres :** chapitre 1 = niveaux 1 à 6 ; chapitre 2 = niveaux 7 à 12 ; portail du chapitre 2 : 9 étoiles ou 500 pièces (provisoire).
- **Boucle Aventure (P8b) :** `applyLevelResult` pur et idempotent (garde par `attemptId`) ; XP (10 * niveau) et 100 pièces à la 1re victoire ; `winStreak` incrémenté en victoire et reset à 0 en défaite ; `consumesLife` conditionne la perte de vie et la boîte de confirmation d'abandon ; pity timer de 3 défaites consécutives activant 0.15 malus de défense IA à la 4e tentative ; déblocage d'Arène à 210 XP avec dialogue unique chaîné après le résultat ; portail de chapitre listant les niveaux avec 1-2 étoiles des chapitres précédents pour combler les étoiles manquantes ; champ `coups` optionnel (>=1 si présent, illimité si omis).
- **Aventure (retours d'usage) :**
  - Modale d'abandon sur niveaux sans perte de vie (1-5) : modale de confirmation affichée avec titre et message simplifiés sans mention de perte de vie (`titleFree`, `messageFree`).
  - Anti ghost-click / fermeture prématurée de modale : `e.preventDefault()` sur pointer handlers du canvas, délai 500 ms avant activation de `playResult`, et interaction cooldown de 350 ms sur les actions de dialogue.
  - Header sticky : barre supérieure d'économie fixe en haut (`position: sticky, top: 0, zIndex: appBar`) laissant glisser la carte d'aventure en dessous.
  - Affichage des contraintes en jeu : `PlayConstraintBar` intégrant les puces MUI des coups restants et du décompte chronométrique live (si `totalTime > 0`).
  - Étoiles pour `maxSquares` : seuils 2 et 3 étoiles basés sur le nombre de carrés formés par le joueur lorsque `victoryCondition === 'maxSquares'` (`coup3 > coup2`), 1 étoile conservée pour la victoire.
  - Persistance du scroll Map et ancre FAB : position de scroll mémorisée en `localStorage` (`fas_map_scroll_y`) et restaurée à chaque navigation ; bouton flottant ancre (MUI Fab + AnchorIcon) affiché quand l'écran est éloigné du niveau courant pour un recentrage fluide.
  - Refonte barre d'état (TopStatusBar / EconomyBar) : suppression du logo en doublon dans le header global, passage sur un format capsules/pilules arrondies thémées (`borderColor: 'divider'`, `bgcolor: 'background.paper'`) avec `whiteSpace: 'nowrap'` pour chaque indicateur (Profil/XP à gauche, Vies ❤️ avec timer compact, Étoiles ⭐, Pièces 💰 à droite, et puce compacte avec infobulle pour l'état Hors-ligne).
  - Cadrage de l'écran de jeu (AdventurePlayScreen) : verrouillage de la hauteur à `100dvh` avec `overflow: hidden` sur l'écran de jeu (versus défilement libre sur la carte), suppression du composant `AppScreen` (qui imposait un `pb: 10` de 80px) au profit d'un `Container` flex sans débordement, et reset automatique du scroll fenêtre (`window.scrollTo({ top: 0, behavior: 'instant' })`) dès la navigation vers un niveau.

## Questions ouvertes

- Niveau 4 : option A validée (`coups = 1`, échec = réessai immédiat avec anneau visible sans perte de vie).
- Niveaux 3 et 8 : configurations provisoires (`TODO(spec)`).
- Seuils d'étoiles `coup2` et `coup3` du niveau 1 : provisoires.
- Licences et sources des 6 sons : à renseigner dans `docs/ASSETS.md`.
- Noms des chapitres : à écrire par moi (actuellement provisoires, dans les fichiers de traduction).
- Phrases du tutoriel : à relire (naturelles ou « générées » ?).
- Repère statique du dernier coup de l'IA (puisqu'elle est silencieuse) : non vérifié.
- Pas entre intersections à 360 px CSS réels en 8x8 et 9x9 : valeurs à noter.
- Tutoriel : ressenti du moment d'apparition de l'anneau et de la bulle.

## Incidents

- 22 octobre 2026 : coupure de courant pendant P8b, conversation Antigravity perdue. Reprise par audit du dépôt.

## Commandes utiles

```
pnpm --filter mobile dev          # lancer l'app
pnpm check                        # lint, stylelint, typecheck, tests, build
pnpm e2e                          # tests Playwright (Chromium, 360x800)
pnpm --filter game-core sim       # simulation de tournoi des paliers d'IA
```
