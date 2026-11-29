# FourAndSquare — Annexe Aventure R2 : niveaux 23 à 72

Plan de l'aventure, économie et prompts d'implémentation (R2-1 à R2-11)

## Bloc commun (à coller en tête de chaque prompt)

> Projet FourAndSquare : monorepo pnpm (apps/mobile en Ionic/React, packages/game-core). Release 2 : Aventure, niveaux 23 à 72.

## Règles de code

- Architecture modulaire, clean code, réutilisabilité, séparation des responsabilités.
- Aucun fichier de plus de 150 lignes (idéalement moins ; ESLint max-lines actif).
- Bonnes pratiques d'optimisation et de sécurité ; code maintenable, évolutif, pensé pour le travail en équipe.

## Règles UI

- Thèmes MUI existants, CSS en dur limité au strict nécessaire, composants et icônes uniformes (MUI).
- Rien de généré par IA (ni icône, ni image). Images, avatars et emojis animés : plateformes gratuites, légères, bien intégrées à l'UI.

## Règles de jeu déjà actées

- Aucun son, aucune animation ni bandeau quand c'est l'IA qui joue ; distinguer joueur 2 et IA.
- Indicateurs non bloquants (pas de bandeau qui masque la grille).
- Moteur pur dans game-core (ports ClockPort, RandomPort, SchedulerPort), aucune dépendance UI.
- Tous les textes passent par l'i18n (FR + EN).

## Méthode

- 1. Audit de l'existant : lis avant de coder, ne duplique rien. 2) Implémente. 3) Tests unitaires + e2e Playwright.
- 4. `pnpm check` et `pnpm e2e` verts. 5) Mets à jour session.md et ajoute un ADR si une décision d'architecture est prise.
- 6. Compte rendu : fichiers créés ou modifiés, résultats des commandes, écarts avec le prompt, points à valider.
- Ne cache aucun échec. Ne passe pas au prompt suivant sans validation.

---

# R2-1 : Schéma de niveau v2 et validateur

_Dépend de : Aucune. Ne modifie ni chapter-1.json, chapter-2.json ni chapter-3.json._

### Contexte

Les 22 niveaux de l'Aventure sont décrits par le schéma Zod levelConfig.ts (packages/game-core/src/config/) et validés par levelValidator.ts et adventureLevelValidation.test.ts. Les 50 niveaux suivants (23 à 72) ont besoin de modificateurs de plateau, d'une politique de bonus et de nouveaux types d'objectifs.

### Objectif

Étendre le schéma en version 2, 100 % rétro-compatible : les 22 niveaux existants doivent valider sans aucune modification. Aucune logique de jeu et aucune UI dans ce prompt.

### À faire

- 1. Audit de levelConfig.ts, levelValidator.ts et du test de validation. Liste les champs actuels dans session.md.
- 2. Ajoute `modifiers` : tableau discriminé par `type`. `gold` {dots}, `ice` {dots}, `tide` {everyTurns, warnTurns (défaut 1)}, `neutral` {dots}. Chaque modificateur accepte `startsAtTurn` (défaut 1).
- 3. Ajoute `bonusPolicy` : {allowed: liste de BonusId ou 'none', gifted?: {BonusId: nombre}, pure?: booléen, starsRequireNoBonus?: booléen}. BonusId = hint | undo | hourglass | lock | replay. Défaut pour les niveaux 1 à 22 : 'none'.
- 4. Ajoute les objectifs `capture` {goldCount}, `shape` {shape: 'tilted' | 'size3', count}, `doubleSquare` {count}, `survive` {turns}. Chacun expose une clé i18n et ses paramètres pour describeObjective (le texte final est généré, pas écrit en dur).
- 5. Règles croisées dans levelValidator : points dans la grille ; aucun recouvrement entre inactiveDots, gold, ice, neutral et preList ; `pure` interdit `gifted` ; `tide` ne doit pas éteindre le point visé par pointToHit ou capture avant qu'il soit atteignable ; tout puzzle exige optimum < greedyMoves.
- 6. ADR 0004 : décision « niveau v2 » et stratégie de rétro-compatibilité.

### Tests

- Les 22 niveaux existants passent. Cas valide et cas invalide pour chaque champ et chaque règle croisée.

### Critères d'acceptation

- `pnpm check` vert, couverture game-core ≥ 90 %, aucun fichier JSON de chapitre modifié (git diff vide sur ces fichiers).

---

# R2-2 : Économie v2 : inventaire, récompenses, déblocages

_Dépend de : R2-1 (BonusId et bonusPolicy)._

### Contexte

Le module économie (prompt 5) gère déjà pièces, vies, étoiles et chapitres achetés, avec un stockage local versionné (adventureStorage, pityStorage, statsStorage). La Release 2 ajoute les bonus consommables.

### Objectif

Étendre l'économie en logique pure et testée. Aucune UI dans ce prompt.

### À faire

- 1. Audit du module économie et du stockage. Localise-les, ne les duplique pas.
- 2. Inventaire : `bonusInventory: Record<BonusId, number>`, avec migration versionnée du stockage (version +1) sans perte de données et validation Zod à la lecture (donnée corrompue = repli sûr).
- 3. Table de récompenses en données (JSON, rien en dur) : victoire 20 / 30 / 45 pièces pour 1★ / 2★ / 3★ ; ×1,5 sur les niveaux peak, ×2 sur les boss ; rejouer un niveau déjà gagné = 25 % ; coffre de chapitre à 24 étoiles sur 30 = 150 pièces + 1 bonus du chapitre.
- 4. Fonctions pures : `computeLevelReward(level, stars, isFirstClear)`, `grantBonus`, `consumeBonus`, `purchase` (atomique, jamais de stock ni de solde négatif). Récompenses idempotentes via attemptId (un niveau ne paie pas deux fois la même tentative).
- 5. Dotations offertes : la dotation `gifted` d'un niveau est créditée une seule fois, au premier lancement du niveau.
- 6. Seuils de déblocage des chapitres, en config : chapitre 4 = 38 étoiles ou 1 100 pièces ; 5 = 56 ou 1 500 ; 6 = 74 ou 1 900 ; 7 = 92 ou 2 300 ; 8 = 110 ou 2 800.
- 7. Filet de sécurité : `pityBonusOffer(levelType)` appelé après 3 échecs consécutifs (branché sur pityStorage) renvoie 1 bonus adapté : hint pour puzzle ou noConcede, undo pour plafond de coups, hourglass pour chrono, replay pour FAT ou course, lock pour fourchette ou IA blocker.

### Tests

- Migration depuis la version précédente, idempotence, achat avec solde insuffisant, récompenses de chaque type de niveau, coffre, pity.

### Critères d'acceptation

- `pnpm check` vert ; aucune valeur d'économie en dur dans le code ; ancien stockage migré sans perte.

---

# R2-3 : Boutique (écran et achats)

_Dépend de : R2-2._

### Contexte

L'économie v2 existe en logique pure. Il faut l'écran Boutique, introduit comme « Le Comptoir » au niveau 23.

### Objectif

Un écran Boutique clair, sobre, cohérent avec le thème MUI et la Map existante.

### À faire

- 1. Catalogue en données (config) : Loupe 40, Retour 50, Sablier 50, Verrou 70, Rejeu 90 pièces ; pack ×3 de chaque bonus à −15 % ; 1 vie 80 pièces ; recharge complète des vies 200 pièces (valeurs initiales à valider).
- 2. Écran Boutique : solde de pièces visible, liste du catalogue, quantité possédée par bonus, bouton d'achat désactivé si solde insuffisant, confirmation d'achat légère (pas de modale lourde), retour visuel de succès.
- 3. Accès : icône Boutique sur la Map, qui apparaît à la première ouverture du niveau 23 puis reste permanente. Lien discret depuis la modale de défaite (« Il te manque un bonus ? »), non bloquant.
- 4. Le catalogue ne propose pas encore d'apparences (phase 2) : aucun emplacement vide ni « bientôt ».
- 5. Composants et icônes MUI uniquement ; aucune image générée ; i18n FR + EN.

### Tests

- Composants : états du bouton d'achat. e2e Playwright : achat d'un bonus, solde et inventaire mis à jour, achat refusé si solde insuffisant, persistance après rechargement.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; captures d'écran (mobile) fournies pour validation visuelle.

---

# R2-4 : Moteur de bonus dans game-core

_Dépend de : R2-1 (bonusPolicy), R2-2 (inventaire)._

### Contexte

Cinq bonus sont prévus : Loupe, Retour, Sablier, Verrou, Rejeu. La fonction getHint existe depuis le prompt 8a. Le moteur reste pur (ports ClockPort, RandomPort, SchedulerPort).

### Objectif

Implémenter les cinq bonus comme commandes pures de game-core, sans UI.

### Règles d'usage (à respecter strictement)

- 2 emplacements par niveau ; chaque emplacement contient 1 type de bonus et ne peut être utilisé qu'1 fois par niveau (donc 2 usages maximum par partie).
- Un bonus ne compte pas dans le plafond de coups. Les commandes sont refusées si le bonus n'est pas autorisé par bonusPolicy, si la partie est terminée ou si ce n'est pas le tour du joueur.
- Chaque usage est tracé dans `bonusUsed[]` du résultat de session. computeStars plafonne à 2★ si `starsRequireNoBonus` est vrai et qu'un bonus a été utilisé.

### À faire

- 1. hint : renvoie le meilleur coup via getHint, sans modifier l'état.
- 2. undo : annule le dernier coup du joueur et la réponse de l'IA s'il y en a eu une ; impossible sans coup joué. Ne restaure pas le temps. Compatible avec les rejeux de combo.
- 3. hourglass : en chrono global, +10 s ; en chronoTurn, le tour en cours n'a plus de limite jusqu'à la pose du point.
- 4. lock : rend un point libre définitivement inactif (ajout dynamique à inactiveDots, recalcul des alignements). Refusé sur un point occupé, inactif, gelé, neutre, doré ou visé par pointToHit.
- 5. replay : le joueur pose 2 points d'affilée ; les 2 coups comptent dans le plafond. Indépendant du tour bonus de combo.
- 6. Branche les commandes dans useGameSession via les ports existants, sans dépendance UI.

### Tests

- Unitaires pour chaque bonus et chaque refus ; propriété : undo après un coup restitue l'état exact ; scénarios combinant replay, combo et chrono.

### Critères d'acceptation

- `pnpm check` vert, couverture game-core ≥ 90 %, aucun fichier > 150 lignes.

---

# R2-5 : Bonus en jeu : équipement, barre, introduction, filet de sécurité

_Dépend de : R2-3 et R2-4._

### Contexte

Le moteur des bonus et la boutique existent. Il reste l'expérience joueur : équiper avant le niveau, utiliser pendant la partie, découvrir chaque bonus.

### Objectif

Intégrer les bonus à la boucle Aventure (AdventurePlayScreen, useAdventurePlayLoop) sans alourdir l'écran de jeu.

### À faire

- 1. Fiche de niveau (modale centrée existante) : section « Bonus » avec 2 emplacements à remplir depuis l'inventaire, limités par bonusPolicy. Sur un niveau `pure`, la section est grisée avec la mention « Épreuve pure ».
- 2. En partie : barre discrète de 2 boutons (icônes MUI) avec compteur, état « utilisé » grisé. Aucun bandeau bloquant.
- 3. Retours visuels : Loupe surligne le coup (réutilise l'anneau tactique) ; Retour fait une courte animation d'annulation ; Sablier affiche le temps ajouté près du chrono visible ; Verrou passe en mode sélection d'un point puis confirmation ; Rejeu affiche une pastille « 2 coups » non bloquante.
- 4. Rien de tout cela (son, animation, pastille) ne se déclenche quand c'est l'IA qui joue.
- 5. Introduction : au niveau d'intro (23, 25, 27, 35, 44), bulle de coach avec le système existant, dotation offerte créditée (R2-2) et bonus pré-équipé.
- 6. Filet de sécurité : après 3 échecs consécutifs, le bonus renvoyé par pityBonusOffer est offert et pré-équipé au lancement, avec un message discret.
- 7. Modale de victoire : ajoute les pièces gagnées et les éventuels bonus offerts ; elle garde ses 2 boutons (niveau suivant, rejouer).

### Tests

- e2e : équiper la Loupe, l'utiliser, vérifier la consommation ; niveau `pure` sans emplacement actif ; pity après 3 défaites ; dotation créditée une seule fois.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; captures mobile de la fiche de niveau et de la barre de bonus pour validation.

---

# R2-6 : Chapitre 4 : Point doré, objectif Capture, niveaux 23 à 32

_Dépend de : R2-1 à R2-5._

### Contexte

Le chapitre 4 (« Le Comptoir du Stratège ») introduit la boutique, les bonus Loupe, Retour et Sablier, et le point doré. Le point doré existe déjà comme cible (pointToHit, niveau 15).

### Objectif

Implémenter le modificateur `gold` et l'objectif `capture`, puis livrer les 10 niveaux. Exécute dans l'ordre ; si un test échoue, corrige avant de continuer ; un seul compte rendu final.

### Partie 1 : moteur

- Un carré qui contient au moins un point doré vaut 2 points (quel que soit le nombre de dorés qu'il contient).
- Objectif capture : un point doré est capturé quand un carré qui le contient est formé ; compteur par joueur, exposé au rappel d'objectif.
- L'IA valorise les dorés dans son évaluation à partir du palier 4. getHint suit la même règle.
- Rendu : point doré dans le style du point doré actuel (niveau 15), animation légère, lisible sur fond de thème clair et sombre.

### Partie 2 : bonus du chapitre

- bonusPolicy : tous les bonus déjà introduits ; puzzles : Loupe seule, sauf 25 (Retour + Loupe). Dotations offertes aux niveaux 23 (Loupe ×3), 25 (Retour ×2), 27 (Sablier ×2). Bulles de coach d'intro sur ces trois niveaux et sur le point doré (24).

### Données des niveaux (chapter-4.json, schéma v2)

Pour chaque niveau : id level-N, nom (clé i18n FR/EN), grille, mode, victoryCondition et objectifs, coups / totalTime / turnTimer, preList, modifiers, iaLevel + aiStyle (bal = balanced, rac = racer, blk = blocker), pacing, consumesLife: true, showAids: false, adaptiveStart: 1 sur les niveaux peak et boss, 2 ailleurs, bonusPolicy, métrique d'étoiles. Seul le seuil 3★ est imposé ci-dessous ; propose les seuils 2★ par la méthode du prompt 8i (solveur + simulations) et justifie-les dans le rapport. Puzzles : conçois les points pré-posés et valide-les au solveur (optimum < greedyMoves). Un « — » dans la colonne IA signifie un niveau solo (aucune IA).

- 23 · Bienvenue au Comptoir | 5x5 · Duel · rest | IA 4 bal | Objectif : Forme 3 carrés avant l'IA | Mécanique : Loupe offerte ×3, boutique débloquée | 3★ : ≤ 10 coups
- 24 · Le Point en Or | 6x6 · Duel · rise | IA 4 bal | Objectif : Atteins 4 points avant l'IA | Mécanique : 1 point doré (carré = 2 pts) | 3★ : ≤ 11 coups
- 25 · Retour en Arrière | 5x5 · Puzzle · puzzle | IA — | Objectif : Forme 2 carrés en 4 coups max | Mécanique : Le coup « évident » piège. Retour offert ×2 | 3★ : 3 coups
- 26 · Doublé | 6x6 · Duel · rise | IA 5 rac | Objectif : Atteins 6 points avant l'IA | Mécanique : 2 points dorés | 3★ : ≤ 14 coups
- 27 · Sablier d'Or | 6x6 · Duel chrono · peak | IA 5 bal | Objectif : Atteins 5 points en 70 s | Mécanique : Sablier offert ×2 | 3★ : ≤ 30 s
- 28 · Pause au Comptoir | 5x5 · Duel · rest | IA 4 bal | Objectif : Forme 3 carrés en 12 coups max | Mécanique : Avance de 1 point pour le joueur | 3★ : ≤ 8 coups
- 29 · Le Collectionneur | 7x7 · Duel · rise | IA 5 blk | Objectif : Capture 2 points dorés avant l'IA | Mécanique : 3 points dorés, objectif Capture | 3★ : ≤ 20 coups
- 30 · Équation Dorée | 6x6 · Puzzle · puzzle | IA — | Objectif : Forme 2 carrés dont le doré, en 4 coups | Mécanique : 12 points posés, Loupe conseillée | 3★ : 3 coups
- 31 · Course aux Éclats | 7x7 · FAT · peak | IA 5 rac | Objectif : Premier à 4 carrés en 16 coups | Mécanique : Aucun bonus offert | 3★ : ≤ 13 coups
- 32 · Le Grand Marchand (boss) | 7x7 · Duel · boss | IA 6 blk | Objectif : Atteins 6 points avant le Marchand | Mécanique : 2 points dorés, coffre de chapitre | 3★ : ≤ 18 coups

### Map et progression

- Ajoute le chapitre 4 à la Map : dégradé linéaire entre chapitres, fiche de niveau en modale centrée, boutons de niveau style Duolingo, un personnage ou emoji animé léger par page issu d'un site gratuit.
- Déblocage du chapitre : 38 étoiles ou 1100 pièces (lecture depuis la config du prompt R2-2). Coffre de chapitre à 24 étoiles sur 30.

### Calibration

- Rejoue la méthode du prompt 8i : tournoi de bots Novice / Occasionnel / Expert, sans bonus. Cibles du boss (niveau 32) : Occasionnel 15–30 %, Expert 40–60 %.
- Si une cible n'est pas atteinte, ajuste d'abord les paramètres du niveau (préposés, plafond, style d'IA), jamais le moteur d'IA. Rapport dans session.md.
- Courbe de difficulté du chapitre : doit respecter le cycle rest, rise, puzzle, rise, peak, rest, rise, puzzle, peak, boss.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; validateur OK sur les 10 niveaux ; rapport de calibration dans session.md.

---

# R2-7 : Chapitre 5 : Givre, bonus Verrou, niveaux 33 à 42

_Dépend de : R2-6._

### Contexte

Le chapitre 5 (« Les Terres de Givre ») introduit les points gelés et le bonus Verrou.

### Objectif

Implémenter le modificateur `ice`, puis livrer les 10 niveaux. Exécute dans l'ordre ; un seul compte rendu final.

### Partie 1 : moteur

- Un point gelé est injouable (comme un obstacle). Quand un carré est formé, son auteur fait fondre 1 point gelé de son choix ; un coup qui ferme 2 carrés en fait fondre 2. Un point fondu devient un point libre normal.
- Choix du gelé : sélection non bloquante par tap sur un gelé surligné ; sans choix en 3 s, fonte automatique du gelé le plus proche du carré (déterministe).
- IA : fait fondre le gelé qui maximise ses opportunités de carré à partir du palier 5, le plus proche en dessous. Aucun son ni animation quand l'IA choisit.
- Le Verrou ne peut pas cibler un point gelé. getHint tient compte des gelés.
- Rendu : point gelé distinct (givre, style MUI cohérent), animation de fonte courte.

### Partie 2 : bonus du chapitre

- bonusPolicy : tous les bonus introduits ; puzzles : Loupe seule, sauf 35 (Verrou + Loupe). Dotation offerte au niveau 35 (Verrou ×2). Le niveau 35 est un puzzle noConcede : 2 menaces, 1 coup plus 1 Verrou ; le Verrou ne compte pas comme coup.

### Données des niveaux (chapter-5.json, schéma v2)

Pour chaque niveau : id level-N, nom (clé i18n FR/EN), grille, mode, victoryCondition et objectifs, coups / totalTime / turnTimer, preList, modifiers, iaLevel + aiStyle (bal = balanced, rac = racer, blk = blocker), pacing, consumesLife: true, showAids: false, adaptiveStart: 1 sur les niveaux peak et boss, 2 ailleurs, bonusPolicy, métrique d'étoiles. Seul le seuil 3★ est imposé ci-dessous ; propose les seuils 2★ par la méthode du prompt 8i (solveur + simulations) et justifie-les dans le rapport. Puzzles : conçois les points pré-posés et valide-les au solveur (optimum < greedyMoves). Un « — » dans la colonne IA signifie un niveau solo (aucune IA).

- 33 · Premier Givre | 5x5 · Duel · rest | IA 4 bal | Objectif : Forme 3 carrés avant l'IA | Mécanique : 2 points gelés (tuto fonte) | 3★ : ≤ 9 coups
- 34 · Fonte Contrôlée | 6x6 · Duel · rise | IA 5 bal | Objectif : Forme 4 carrés avant l'IA | Mécanique : 4 gelés : choisir quel gelé fondre devient tactique | 3★ : ≤ 12 coups
- 35 · Double Menace | 5x5 · Puzzle (noConcede) · puzzle | IA 3 bal | Objectif : Bloque l'IA sans concéder de carré | Mécanique : 2 menaces, 1 coup + Verrou offert ×2 | 3★ : 1 coup + Verrou
- 36 · Anneau de Glace | 7x7 · Duel · rise | IA 5 rac | Objectif : Forme 5 carrés avant l'IA | Mécanique : 6 gelés en anneau central | 3★ : ≤ 17 coups
- 37 · Course au Givre | 6x6 · Duel chrono · peak | IA 5 blk | Objectif : Forme 5 carrés en 80 s | Mécanique : 3 gelés, Sablier utile | 3★ : ≤ 40 s
- 38 · Cristaux | 6x6 · Solo · rest | IA — | Objectif : Forme 3 carrés en 6 coups | Mécanique : 3 gelés, aucune IA | 3★ : ≤ 5 coups
- 39 · Fonte Éclair | 8x8 · Duel · rise | IA 6 bal | Objectif : Fais plus de carrés que l'IA | Mécanique : 6 gelés dispersés | 3★ : écart ≥ +30
- 40 · Brèche de Glace | 6x6 · Puzzle · puzzle | IA — | Objectif : Forme 3 carrés en 4 coups | Mécanique : Chaque fonte ouvre le point suivant | 3★ : 3 coups
- 41 · Tempête de Givre | 7x7 · FAT · peak | IA 6 rac | Objectif : Premier à 4 carrés en 14 coups | Mécanique : 5 gelés | 3★ : ≤ 11 coups
- 42 · La Reine du Givre (boss) | 8x8 · Duel · boss | IA 6 blk | Objectif : Atteins 7 carrés avant la Reine | Mécanique : 8 gelés, Verrou conseillé | 3★ : ≤ 24 coups

### Map et progression

- Ajoute le chapitre 5 à la Map : dégradé linéaire entre chapitres, fiche de niveau en modale centrée, boutons de niveau style Duolingo, un personnage ou emoji animé léger par page issu d'un site gratuit.
- Déblocage du chapitre : 56 étoiles ou 1500 pièces (lecture depuis la config du prompt R2-2). Coffre de chapitre à 24 étoiles sur 30.

### Calibration

- Rejoue la méthode du prompt 8i : tournoi de bots Novice / Occasionnel / Expert, sans bonus. Cibles du boss (niveau 42) : Occasionnel 12–25 %, Expert 35–55 %.
- Si une cible n'est pas atteinte, ajuste d'abord les paramètres du niveau (préposés, plafond, style d'IA), jamais le moteur d'IA. Rapport dans session.md.
- Courbe de difficulté du chapitre : doit respecter le cycle rest, rise, puzzle, rise, peak, rest, rise, puzzle, peak, boss.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; validateur OK ; rapport de calibration dans session.md.

---

# R2-8 : Chapitre 6 : Marée, objectif Survie, bonus Rejeu, niveaux 43 à 52

_Dépend de : R2-7._

### Contexte

Le chapitre 6 (« La Marée Montante ») introduit la marée qui rétrécit la grille, l'objectif Survie et le bonus Rejeu.

### Objectif

Implémenter le modificateur `tide` et l'objectif `survive`, puis livrer les 10 niveaux. Exécute dans l'ordre ; un seul compte rendu final.

### Partie 1 : moteur

- Un « tour » de marée = un coup posé qui passe la main (le rejeu de combo ne compte pas ; en solo, un coup du joueur). Tous les `everyTurns` tours, la couronne extérieure de la grille s'éteint (points inactifs, points déjà posés grisés, carrés déjà formés conservés). La marée s'arrête quand il reste une grille de 3x3.
- Avertissement 1 tour avant : la couronne concernée pulse et un compteur discret « marée dans N » s'affiche. Indicateur non bloquant.
- Fin de partie si plus aucun carré n'est possible : on compare selon victoryCondition (maxSquares : plus de carrés gagne ; targetScore : objectif non atteint = défaite en solo, plus de points gagne en duel).
- Objectif survive : victoire si l'IA n'a formé aucun carré après N tours du joueur ; défaite dès qu'elle en forme un.
- IA : à partir du palier 5, elle traite comme urgents les carrés qui dépendent de la couronne avant l'extinction. Valide par tournoi de bots.

### Partie 2 : bonus du chapitre

- bonusPolicy : tous les bonus introduits ; puzzles : Loupe seule, sauf 50 (Verrou + Loupe). Dotation offerte au niveau 44 (Rejeu ×2). Bulle d'intro de la marée au niveau 43 et du Rejeu au niveau 44.

### Données des niveaux (chapter-6.json, schéma v2)

Pour chaque niveau : id level-N, nom (clé i18n FR/EN), grille, mode, victoryCondition et objectifs, coups / totalTime / turnTimer, preList, modifiers, iaLevel + aiStyle (bal = balanced, rac = racer, blk = blocker), pacing, consumesLife: true, showAids: false, adaptiveStart: 1 sur les niveaux peak et boss, 2 ailleurs, bonusPolicy, métrique d'étoiles. Seul le seuil 3★ est imposé ci-dessous ; propose les seuils 2★ par la méthode du prompt 8i (solveur + simulations) et justifie-les dans le rapport. Puzzles : conçois les points pré-posés et valide-les au solveur (optimum < greedyMoves). Un « — » dans la colonne IA signifie un niveau solo (aucune IA).

- 43 · Premières Vagues | 7x7 · Duel · rest | IA 4 bal | Objectif : Forme 3 carrés avant l'IA | Mécanique : Marée tous les 8 tours | 3★ : ≤ 12 coups
- 44 · Contre le Courant | 7x7 · Duel · rise | IA 5 rac | Objectif : Forme 4 carrés avant l'IA | Mécanique : Marée tous les 6 tours, Rejeu offert ×2 | 3★ : ≤ 14 coups
- 45 · Îlot | 7x7 · Puzzle · puzzle | IA — | Objectif : Forme 3 carrés en 5 coups | Mécanique : Marée tous les 2 coups, sauver le bord d'abord | 3★ : 4 coups
- 46 · Mer de Verre | 8x8 · Duel · rise | IA 5 bal | Objectif : Fais plus de carrés que l'IA | Mécanique : Marée tous les 8 tours | 3★ : écart ≥ +12
- 47 · Haute Marée | 7x7 · Duel chrono tour 8 s · peak | IA 5 blk | Objectif : Fais plus de carrés que l'IA | Mécanique : Marée tous les 6 tours | 3★ : écart ≥ +8
- 48 · Plage Déserte | 6x6 · Solo · rest | IA — | Objectif : Forme 3 carrés en 8 coups | Mécanique : Marée tous les 4 coups (douce) | 3★ : ≤ 6 coups
- 49 · Le Courant Fort | 8x8 · Duel · rise | IA 6 bal | Objectif : Forme 5 carrés avant l'IA | Mécanique : Marée 6 tours, 2 points dorés sur les bords (appât éphémère) | 3★ : ≤ 20 coups
- 50 · Reflux | 7x7 · Puzzle (survie) · puzzle | IA 5 blk | Objectif : Survis 5 tours sans concéder de carré | Mécanique : Marée aide le joueur, Verrou autorisé | 3★ : survie + 1 carré formé
- 51 · Raz-de-Marée | 8x8 · Duel chrono · peak | IA 6 rac | Objectif : Forme 6 carrés en 90 s | Mécanique : Marée tous les 5 tours | 3★ : ≤ 45 s
- 52 · Le Kraken (boss) | 9x9 · Duel · boss | IA 7 bal | Objectif : Atteins 8 carrés avant le Kraken | Mécanique : Marée tous les 5 tours | 3★ : ≤ 26 coups

### Map et progression

- Ajoute le chapitre 6 à la Map : dégradé linéaire entre chapitres, fiche de niveau en modale centrée, boutons de niveau style Duolingo, un personnage ou emoji animé léger par page issu d'un site gratuit.
- Déblocage du chapitre : 74 étoiles ou 1900 pièces (lecture depuis la config du prompt R2-2). Coffre de chapitre à 24 étoiles sur 30.

### Calibration

- Rejoue la méthode du prompt 8i : tournoi de bots Novice / Occasionnel / Expert, sans bonus. Cibles du boss (niveau 52) : Occasionnel 10–22 %, Expert 30–50 %.
- Si une cible n'est pas atteinte, ajuste d'abord les paramètres du niveau (préposés, plafond, style d'IA), jamais le moteur d'IA. Rapport dans session.md.
- Courbe de difficulté du chapitre : doit respecter le cycle rest, rise, puzzle, rise, peak, rest, rise, puzzle, peak, boss.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; plateau 9x9 avec marée fluide (pas de chute de fps mesurable) ; rapport de calibration dans session.md.

---

# R2-9 : Chapitre 7 : Pierres communes, forme imposée, double carré, niveaux 53 à 62

_Dépend de : R2-8._

### Contexte

Le chapitre 7 (« Les Terres Partagées ») introduit les pierres communes (points neutres) et deux objectifs de géométrie.

### Objectif

Implémenter le propriétaire `neutral`, les objectifs `shape` et `doubleSquare`, puis livrer les 10 niveaux. Exécute dans l'ordre ; un seul compte rendu final.

### Partie 1 : moteur

- Pierre commune : point pré-posé neutre, utilisable par les deux joueurs pour former un carré. Le carré appartient à celui qui pose le dernier point. Rendu dans une couleur neutre du thème, clairement distincte du joueur 1 et du joueur 2.
- IA et getHint : pour détecter menaces et opportunités, une pierre commune compte comme un point du joueur évalué. À tester par tournoi (pas de biais en faveur du joueur ou de l'IA).
- Objectif shape : `tilted` = carré incliné ; `size3` = carré droit dont le côté mesure 3 pas de grille. Objectif doubleSquare : un seul coup qui ferme 2 carrés (le tour bonus de combo reste unique, chaque carré compte 1 point).

### Partie 2 : bonus du chapitre

- bonusPolicy : tous les bonus ; puzzles : Loupe seule. Aucune dotation offerte. Bulle d'intro des pierres communes (53), du carré incliné (54) et du double carré (60).

### Données des niveaux (chapter-7.json, schéma v2)

Pour chaque niveau : id level-N, nom (clé i18n FR/EN), grille, mode, victoryCondition et objectifs, coups / totalTime / turnTimer, preList, modifiers, iaLevel + aiStyle (bal = balanced, rac = racer, blk = blocker), pacing, consumesLife: true, showAids: false, adaptiveStart: 1 sur les niveaux peak et boss, 2 ailleurs, bonusPolicy, métrique d'étoiles. Seul le seuil 3★ est imposé ci-dessous ; propose les seuils 2★ par la méthode du prompt 8i (solveur + simulations) et justifie-les dans le rapport. Puzzles : conçois les points pré-posés et valide-les au solveur (optimum < greedyMoves). Un « — » dans la colonne IA signifie un niveau solo (aucune IA).

- 53 · Pierres Communes | 6x6 · Duel · rest | IA 5 bal | Objectif : Forme 3 carrés avant l'IA | Mécanique : 3 pierres communes (tuto) | 3★ : ≤ 11 coups
- 54 · Carré Penché | 6x6 · Duel · rise | IA 5 bal | Objectif : Forme 2 carrés dont 1 incliné | Mécanique : 4 pierres, objectif Forme imposée | 3★ : ≤ 9 coups
- 55 · Vois Large | 7x7 · Puzzle · puzzle | IA — | Objectif : Forme 1 grand carré (côté 3) en 4 coups | Mécanique : Les pierres rendent le carré possible | 3★ : 2 coups
- 56 · Partage Équitable | 7x7 · Duel · rise | IA 6 bal | Objectif : Forme 4 carrés avant l'IA | Mécanique : 6 pierres | 3★ : ≤ 15 coups
- 57 · Duel de Cartographes | 8x8 · Duel chrono tour 8 s · peak | IA 6 rac | Objectif : Fais plus de carrés que l'IA | Mécanique : 5 pierres | 3★ : écart ≥ +12
- 58 · Respiration | 6x6 · Duel · rest | IA 5 bal | Objectif : Forme 3 carrés en 12 coups max | Mécanique : 2 pierres, avance de 1 point | 3★ : ≤ 9 coups
- 59 · Avantage Adverse | 8x8 · Duel · rise | IA 6 blk | Objectif : Forme 5 carrés avant l'IA | Mécanique : L'IA démarre avec 2 points posés | 3★ : ≤ 22 coups
- 60 · Le Pont | 7x7 · Puzzle · puzzle | IA — | Objectif : Forme 2 carrés d'un seul coup | Mécanique : Objectif Double carré | 3★ : 2 coups
- 61 · Face à Face | 8x8 · FAT · peak | IA 7 rac | Objectif : Premier à 5 carrés en 18 coups | Mécanique : 4 pierres, Rejeu utile | 3★ : ≤ 15 coups
- 62 · Le Gardien des Pierres (boss) | 8x8 · Duel · boss | IA 7 blk | Objectif : Fais plus de carrés que le Gardien | Mécanique : 12 pierres communes, symétriques | 3★ : écart ≥ +18

### Map et progression

- Ajoute le chapitre 7 à la Map : dégradé linéaire entre chapitres, fiche de niveau en modale centrée, boutons de niveau style Duolingo, un personnage ou emoji animé léger par page issu d'un site gratuit.
- Déblocage du chapitre : 92 étoiles ou 2300 pièces (lecture depuis la config du prompt R2-2). Coffre de chapitre à 24 étoiles sur 30.

### Calibration

- Rejoue la méthode du prompt 8i : tournoi de bots Novice / Occasionnel / Expert, sans bonus. Cibles du boss (niveau 62) : Occasionnel 8–20 %, Expert 25–45 %.
- Si une cible n'est pas atteinte, ajuste d'abord les paramètres du niveau (préposés, plafond, style d'IA), jamais le moteur d'IA. Rapport dans session.md.
- Courbe de difficulté du chapitre : doit respecter le cycle rest, rise, puzzle, rise, peak, rest, rise, puzzle, peak, boss.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; rapport de calibration dans session.md avec la preuve d'absence de biais des pierres communes.

---

# R2-10 : Chapitre 8 : Boss à phases, épreuve pure, niveaux 63 à 72

_Dépend de : R2-9._

### Contexte

Le chapitre 8 (« Le Sommet des Maîtres ») ne crée aucun élément : il combine ceux des chapitres 4 à 7, propose une épreuve pure (niveau 70) et un boss final à phases (niveau 72).

### Objectif

Implémenter les phases par `startsAtTurn`, puis livrer les 10 niveaux et la fin d'Aventure. Exécute dans l'ordre ; un seul compte rendu final.

### Partie 1 : moteur

- Les modificateurs s'activent à `startsAtTurn`. Un modificateur `gold` à apparition prend, parmi une liste de positions candidates, les premières positions libres au moment de l'activation.
- Boss du niveau 72 : le joueur démarre avec 3 points posés et joue en premier. Pierres communes dès le tour 1 ; points dorés qui apparaissent à partir du tour 11 ; marée à partir du tour 21. Indicateur de phase non bloquant (« Phase 2 »), sans bandeau.
- IA du niveau 72 : palier 8 (hard). Bonus autorisés (2 emplacements) mais le 3★ exige 0 bonus (`starsRequireNoBonus`). Le niveau 70 est une épreuve pure : bonusPolicy `none` et `pure`.

### Partie 2 : bonus et fin d'Aventure

- bonusPolicy : tous les bonus ; puzzle 66 : Loupe seule ; puzzle 70 : aucun. La victoire au niveau 72 conserve le comportement actuel : bouton « Voir ma progression » dans VictoryModal et défilement jusqu'au ComingSoonBanner.

### Données des niveaux (chapter-8.json, schéma v2)

Pour chaque niveau : id level-N, nom (clé i18n FR/EN), grille, mode, victoryCondition et objectifs, coups / totalTime / turnTimer, preList, modifiers, iaLevel + aiStyle (bal = balanced, rac = racer, blk = blocker), pacing, consumesLife: true, showAids: false, adaptiveStart: 1 sur les niveaux peak et boss, 2 ailleurs, bonusPolicy, métrique d'étoiles. Seul le seuil 3★ est imposé ci-dessous ; propose les seuils 2★ par la méthode du prompt 8i (solveur + simulations) et justifie-les dans le rapport. Puzzles : conçois les points pré-posés et valide-les au solveur (optimum < greedyMoves). Un « — » dans la colonne IA signifie un niveau solo (aucune IA).

- 63 · Retour au Sommet | 7x7 · Duel · rest | IA 5 bal | Objectif : Forme 4 carrés avant l'IA | Mécanique : Points dorés | 3★ : ≤ 13 coups
- 64 · Givre et Or | 7x7 · Duel · rise | IA 6 blk | Objectif : Atteins 6 points avant l'IA | Mécanique : Gelés + dorés | 3★ : ≤ 17 coups
- 65 · Marée de Pierres | 8x8 · Duel · rise | IA 6 bal | Objectif : Forme 5 carrés avant l'IA | Mécanique : Marée + pierres communes | 3★ : ≤ 20 coups
- 66 · Épreuve du Génie | 7x7 · Puzzle · puzzle | IA — | Objectif : Forme 3 carrés en 4 coups | Mécanique : 1 gelé + 1 doré, Loupe seule autorisée | 3★ : 3 coups
- 67 · Sprint des Cimes | 7x7 · Duel chrono · peak | IA 6 rac | Objectif : Atteins 6 points en 90 s | Mécanique : Points dorés | 3★ : ≤ 48 s
- 68 · Plateau d'Altitude | 6x6 · Solo · rest | IA — | Objectif : Forme 4 carrés en 9 coups | Mécanique : 3 gelés | 3★ : ≤ 7 coups
- 69 · Les Grandes Cimes | 9x9 · Duel · rise | IA 7 bal | Objectif : Fais plus de carrés que l'IA | Mécanique : Pierres communes | 3★ : écart ≥ +25
- 70 · Casse-tête Final | 8x8 · Puzzle · puzzle | IA — | Objectif : Forme 4 carrés dont 1 incliné, en 5 coups | Mécanique : Épreuve pure (0 bonus) | 3★ : 4 coups
- 71 · L'Ultime Chrono | 8x8 · Duel chrono tour 6 s · peak | IA 7 rac | Objectif : Fais plus de carrés que l'IA | Mécanique : 4 obstacles (comme le niveau 19, en plus dur) | 3★ : écart ≥ +12
- 72 · Le Maître Absolu (boss final) | 9x9 · Duel · boss | IA 8 hard | Objectif : Premier à 10 carrés | Mécanique : Boss à phases (voir ci-dessous) | 3★ : 0 bonus utilisé

### Map et progression

- Ajoute le chapitre 8 à la Map : dégradé linéaire entre chapitres, fiche de niveau en modale centrée, boutons de niveau style Duolingo, un personnage ou emoji animé léger par page issu d'un site gratuit.
- Déblocage du chapitre : 110 étoiles ou 2800 pièces (lecture depuis la config du prompt R2-2). Coffre de chapitre à 24 étoiles sur 30.

### Calibration

- Rejoue la méthode du prompt 8i : tournoi de bots Novice / Occasionnel / Expert, sans bonus. Cibles du boss (niveau 72) : Occasionnel 5–15 %, Expert 15–35 %.
- Si une cible n'est pas atteinte, ajuste d'abord les paramètres du niveau (préposés, plafond, style d'IA), jamais le moteur d'IA. Rapport dans session.md.
- Courbe de difficulté du chapitre : doit respecter le cycle rest, rise, puzzle, rise, peak, rest, rise, puzzle, peak, boss.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; boss final battable en pratique (taux Expert dans la cible) ; rapport de calibration dans session.md.

---

# R2-11 : Recette et calibration globales (niveaux 1 à 72)

_Dépend de : R2-10._

### Contexte

Les 72 niveaux et l'économie sont en place. Il faut vérifier que l'ensemble tient : difficulté, économie, performance, robustesse.

### Objectif

Une recette complète, des corrections ciblées et un rapport chiffré. Ne modifie pas les niveaux 1 à 22 sans mon accord.

### À faire

- 1. Validateur sur les 72 niveaux ; tournoi de bots (Novice, Occasionnel, Expert, sans bonus) ; tableau par niveau : taux de victoire, coups moyens, répartition des étoiles.
- 2. Courbe de difficulté 1 à 72 (palier d'IA et taux Occasionnel par niveau) et vérification du cycle de chaque chapitre. Rends le test du cycle robuste au bruit de simulation : graines fixes et marges statistiques, pas de seuil rigide.
- 3. Simulation de l'économie : revenu de pièces par chapitre pour un joueur Occasionnel (environ 2★ de moyenne) face au prix des bonus, des vies et des déblocages. Le joueur ne doit être bloqué ni par la pénurie de pièces, ni par un excès qui rend la boutique inutile. Propose des ajustements chiffrés.
- 4. e2e du parcours complet : achat, équipement, usage de chaque bonus, un niveau par élément (doré, givre, marée, pierre commune), la fin d'Aventure. Un mode dev peut forcer une victoire, uniquement dans les tests.
- 5. Performance : plateau 9x9 avec marée, gelés et animations à 60 fps sur un appareil milieu de gamme (mesures fournies).
- 6. Robustesse : récompenses calculées uniquement dans game-core (jamais depuis l'UI), stockage validé à la lecture, reprise après fermeture brutale de l'app en pleine partie.
- 7. Mets à jour le cahier des charges : liste finale des éléments, bonus, valeurs de l'économie et seuils réellement retenus.

### Critères d'acceptation

- `pnpm check` et `pnpm e2e` verts ; rapport de recette dans session.md ; liste des écarts restants hiérarchisée.
