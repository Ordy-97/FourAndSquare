# État Actuel des Niveaux de l'Aventure FourAndSquare

Ce document présente l'état complet, exhaustif et à jour des **22 niveaux de l'Aventure** (Release 1), incluant leur description, leur profil de difficulté IA, leurs contraintes géométriques et leur implémentation technique dans l'architecture monorepo.

---

## 1. Vue d'Ensemble & Structure de l'Aventure

L'Aventure est organisée en **3 chapitres progressifs** totalisant 22 niveaux :

| Chapitre       | Titre                       | Niveaux | Thématique & Paliers IA                                                                                                                               | Déverrouillage                                                                     |
| :------------- | :-------------------------- | :------ | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **Chapitre 1** | _L'Éveil des Carrés_        | 1 à 6   | Découverte des règles, tutoriels interactifs, premier duel, mini-boss FAT. IA palier 3 (`easy-beginner`).                                             | Accessible dès le départ.                                                          |
| **Chapitre 2** | _L'Épreuve du Stratège_     | 7 à 12  | Diversification tactique : grands plateaux, chrono sprint, chronoTurn, puzzle, boss du Chapitre 2. IA paliers 3 à 5 (`easy-beginner` à `easy-moyen`). | 9 étoiles ou 500 pièces. Débloque l'Arène compétitive au niveau 12.                |
| **Chapitre 3** | _La Traversée des Éléments_ | 13 à 22 | Haute stratégie : fourchette, point doré, chrono tour 8s avec 4 obstacles, boss ultime 9x9. IA paliers 4 à 6 (`easy` à `moyen` racer).                | 20 étoiles ou 800 pièces. Aboutit au bandeau de fin d'aventure _ComingSoonBanner_. |

### Règles transversales de gameplay :

- **Consommation de vies (`consumesLife`) :** Les niveaux 1 à 5 sont gratuits (`consumesLife: false`) pour permettre l'apprentissage sans frustration. À partir du niveau 6 (mini-boss) et pour tous les niveaux suivants, chaque défaite ou abandon décompte 1 vie (`consumesLife: true`).
- **Aides visuelles du Coach (`showAids`) :** Actives sur les niveaux 1 à 5 (`showAids: true`), puis masquées à partir du niveau 6 (`showAids: false`) où le joueur vole de ses propres ailes.
- **Régulation adaptative silencieuse (`adaptiveStart`) :**
  - Standard : démarre à partir du 2e échec consécutif sur un niveau (`adaptiveStart: 2`).
  - Précoce : fixée sur les niveaux de tension clé (Niveau 6 et Niveau 9) où l'aide s'enclenche dès le 1er échec (`adaptiveStart: 1`).
  - Applique un malus progressif sur les taux d'attaque et de défense de l'IA sans casser l'immersion, et affiche un anneau tactique discret après 6 secondes d'inactivité.

---

## 2. Tableau Synthétique des 22 Niveaux

|   N°   | Nom FR                  | Grille | Type        |  Pacing  | IA (Palier / Profil / Style)         | Objectif Principal                              | Coups / Temps                 | Étoiles (2★ / 3★)     |
| :----: | :---------------------- | :----: | :---------- | :------: | :----------------------------------- | :---------------------------------------------- | :---------------------------- | :-------------------- |
| **1**  | Premier Carré           |  4x4   | Solo        |  `rest`  | _Aucune (Solo)_                      | Former 1 carré                                  | Sans limite                   | 6 coups / 4 coups     |
| **2**  | Premier Duel            |  5x5   | Duel        |  `rise`  | Lvl 3 (`easy-beginner`) · _balanced_ | Former 1 carré avant l'IA                       | Sans limite (P1 a 2 pts)      | 6 coups / 4 coups     |
| **3**  | Combos en Série         |  5x5   | Duel        |  `rise`  | Lvl 3 (`easy-beginner`) · _balanced_ | Former 2 carrés avant l'IA                      | Sans limite (P1 a 2 pts)      | 8 coups / 6 coups     |
| **4**  | Blocage Décisif         |  4x4   | Puzzle      | `puzzle` | Lvl 3 (`easy-beginner`) · _balanced_ | Bloquer l'IA en 1 coup sans concéder            | 1 coup max (point en 1,1)     | 2 coups / 1 coup      |
| **5**  | Zone d'Obstacles        |  5x5   | Duel        |  `rise`  | Lvl 3 (`easy-beginner`) · _balanced_ | Former 2 carrés avec 1 obstacle central         | Sans limite (obstacle en 2,2) | 7 coups / 5 coups     |
| **6**  | Mode FAT                |  6x6   | Duel FAT    |  `peak`  | Lvl 3 (`easy-beginner`) · _blocker_  | Premier à 3 carrés en $\le 12$ coups            | 12 coups max                  | 12 coups / 10 coups   |
| **7**  | Endurance 25 Coups      |  5x5   | Duel        |  `rest`  | Lvl 3 (`easy-beginner`) · _balanced_ | Former 1 carré en $\le 10$ coups                | 10 coups max (P1 a 2 pts)     | 4 coups / 2 coups     |
| **8**  | Face aux Rouges         |  7x7   | Duel        |  `rise`  | Lvl 4 (`easy`) · _blocker_           | Former 3 carrés sur grand plateau               | Sans limite                   | 16 coups / 13 coups   |
| **9**  | Course Contre la Montre |  5x5   | Duel        |  `peak`  | Lvl 5 (`easy-moyen`) · _racer_       | Former 2 carrés avant 60 s et en $\le 11$ coups | 60 s chrono · 11 coups max    | 24 s / 15 s           |
| **10** | Précision Éclair        |  5x5   | Puzzle      | `puzzle` | _Aucune (Solo)_                      | Former 3 carrés à partir de 9 points posés      | 5 coups max                   | 4 coups / 3 coups     |
| **11** | Duel sous Pression      |  6x6   | Duel Chrono |  `rise`  | Lvl 5 (`easy-moyen`) · _balanced_    | Duel chrono (10s/tour) : max de carrés          | 10 s par tour                 | Écart +4 / Écart +7   |
| **12** | Victoire Parfaite       |  5x5   | Duel Boss   |  `boss`  | Lvl 5 (`easy-moyen`) · _blocker_     | Former 3 carrés en $\le 10$ coups (Boss Ch. 2)  | 10 coups max                  | 10 coups / 8 coups    |
| **13** | Duel Tactique           |  6x6   | Duel        |  `rest`  | Lvl 4 (`easy`) · _balanced_          | Former 3 carrés avant l'IA                      | Sans limite (P1 a 1 pt)       | 12 coups / 10 coups   |
| **14** | Zone Bloquée            |  7x7   | Duel        |  `rise`  | Lvl 5 (`easy-moyen`) · _blocker_     | Former 4 carrés (Tuto Fourchette)               | Sans limite                   | 16 coups / 13 coups   |
| **15** | Le Point Doré           |  6x6   | Solo        |  `rest`  | _Aucune (Solo)_                      | Former 2 carrés incluant le point doré (2,2)    | 8 coups max                   | 7 coups / 6 coups     |
| **16** | Sprint du Maître        |  6x6   | Duel Chrono |  `peak`  | Lvl 5 (`easy-moyen`) · _blocker_     | Former 4 carrés en $\le 75$ s face à l'IA       | 75 s chrono                   | 36 s / 23 s           |
| **17** | Labyrinthe Fermé        |  5x5   | Puzzle      |  `rest`  | _Aucune (Solo)_                      | Former 3 carrés avec 1 obstacle en (3,0)        | 5 coups max (7 pts posés)     | 4 coups / 3 coups     |
| **18** | Choc des Vétérans       |  8x8   | Duel        |  `rise`  | Lvl 5 (`easy-moyen`) · _racer_       | Max de carrés (l'IA part avec 2 pts)            | Sans limite (IA a 2 pts)      | Écart +25 / Écart +37 |
| **19** | Chrono Périlleux        |  8x8   | Duel Chrono |  `peak`  | Lvl 5 (`easy-moyen`) · _blocker_     | Duel chrono (8s/tour) avec 4 obstacles          | 8 s par tour (4 inactifs)     | Écart +10 / Écart +19 |
| **20** | Précision Absolue       |  7x7   | Duel        |  `rest`  | Lvl 5 (`easy-moyen`) · _balanced_    | Former 3 carrés en $\le 18$ coups               | 18 coups max                  | 13 coups / 10 coups   |
| **21** | Vois Grand              |  6x6   | Puzzle      |  `peak`  | _Aucune (Solo)_                      | Former 2 grands carrés / inclinés               | 4 coups max (10 pts posés)    | 3 coups / 2 coups     |
| **22** | Le Maître des Carrés    |  9x9   | Duel Boss   |  `boss`  | Lvl 6 (`moyen`) · _racer_            | Boss ultime 9x9 : max de carrés (IA a (4,4))    | Sans limite (IA a le centre)  | Écart +35 / Écart +50 |

---

## 3. Matrice des Profils et Paliers d'IA

Dans FourAndSquare, le niveau de l'IA (`iaLevel` entier de 0 à 8) est résolu par la fonction pure `resolveAiProfile` de `packages/game-core/src/ai/profiles.ts` :

| Palier (`iaLevel`)          | Profil Clé      | Attaque de Base | Défense de Base | Stratégie de Construction         | Gestion Fourchettes  | Combos |
| :-------------------------- | :-------------- | :-------------: | :-------------: | :-------------------------------- | :------------------- | :----- |
| **0 / 1**                   | `beginner`      |      20 %       |       0 %       | Aléatoire pure                    | Non                  | Non    |
| **2**                       | `beginner-easy` |      50 %       |      25 %       | Alignement simple                 | Non                  | Non    |
| **3** _(Plancher Aventure)_ | `easy-beginner` |      70 %       |      40 %       | Alignement simple                 | Non                  | Non    |
| **4**                       | `easy`          |      85 %       |      60 %       | Petit adjacent + biais perception | Non                  | Non    |
| **5**                       | `easy-moyen`    |      95 %       |      75 %       | Actif & sabotage                  | Non                  | Non    |
| **6**                       | `moyen`         |      100 %      |      85 %       | Actif & sabotage                  | Oui (petits carrés)  | Non    |
| **7**                       | `moyen-hard`    |      100 %      |      95 %       | Actif & sabotage                  | Oui (toutes tailles) | Oui    |
| **8**                       | `hard`          |      100 %      |      100 %      | Actif & sabotage parfait          | Oui (toutes tailles) | Oui    |

### Styles de jeu d'IA (`aiStyle`) :

Modulation appliquée par `applyAiStyle` :

- **`balanced` (défaut) :** Conserve les taux d'attaque et de défense du profil de base.
- **`racer` :** Attaque agressive (+10 % Attaque, -10 % Défense, borné à 100 %).
- **`blocker` :** Verrouillage défensif (-10 % Attaque, +15 % Défense, borné à 100 %).

---

## 4. Fiches Détaillées par Niveau

### Chapitre 1 : L'Éveil des Carrés

#### Niveau 1 — Premier Carré (`level-1`)

- **Archétype :** Solo / Tutoriel Découverte (`pacing: rest`).
- **Description & Objectif :** Formez 1 carré pour terminer le niveau.
- **Grille :** 4x4.
- **Paramètres :** `only: true`, `totalPoint: 1`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Aucune (mode solo).
- **Vies :** Gratuite (`consumesLife: false`).
- **Aides & Tutoriel :** `showAids: true`, bulle interactive _« Relie 4 points en carré »_ (déclenchée après 1,5 s d'inactivité, intent `build`).
- **Étoiles :** Métrique `moves` : 1★ = Victoire, 2★ = $\le 6$ coups, 3★ = $\le 4$ coups (perfection géométrique).

#### Niveau 2 — Premier Duel (`level-2`)

- **Archétype :** Duel d'initiation (`pacing: rise`).
- **Description & Objectif :** Formez 1 carré avant votre adversaire.
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `totalPoint: 1`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé joueur :** 2 points en (2,2) et (2,3) pour donner l'initiative au joueur.
- **IA :** Palier 3 (`easy-beginner`), style `balanced` (Attaque 70 %, Défense 40 %).
- **Calibration :** Novice 60–85 %, Occasionnel 90–100 %, Expert 95–100 %.
- **Vies :** Gratuite (`consumesLife: false`).
- **Aides & Tutoriel :** `showAids: true`, bulle _« Fais plus de carrés que lui »_ (intent `build`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 6$ coups, 3★ = $\le 4$ coups.

#### Niveau 3 — Combos en Série (`level-3`)

- **Archétype :** Duel Combos & Multi-carrés (`pacing: rise`).
- **Description & Objectif :** Formez 2 carrés avant votre adversaire.
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `totalPoint: 2`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé joueur :** 2 points en (0,0) et (0,1).
- **IA :** Palier 3 (`easy-beginner`), style `balanced` (Attaque 70 %, Défense 40 %).
- **Calibration :** Novice 60–75 %, Occasionnel 85–95 %, Expert 95–100 %.
- **Vies :** Gratuite (`consumesLife: false`).
- **Aides & Tutoriel :** `showAids: true`, tutoriel en 2 étapes _« Forme deux carrés »_ (intent `build`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 8$ coups, 3★ = $\le 6$ coups.

#### Niveau 4 — Blocage Décisif (`level-4`)

- **Archétype :** Puzzle de Blocage sous contrainte (`pacing: puzzle`).
- **Description & Objectif :** Bloquez l'adversaire et gagnez sans concéder de carré !
- **Grille :** 4x4.
- **Paramètres :** `only: false`, `coups: 1`, `pointToHit: (1,1)`, `victoryCondition: noConcede`, `mode: normal`.
- **Pré-posé :** 9 points (5 points rouges IA prêts à fermer un carré, 4 points bleus joueur). Le joueur doit identifier la menace immédiate et poser son unique point en (1,1) pour bloquer l'IA.
- **IA :** Palier 3 (`easy-beginner`), style `balanced`.
- **Vies :** Gratuite (`consumesLife: false`).
- **Aides & Tutoriel :** `showAids: true`, bulle _« Bloque son carré ! »_ (intent `block`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 2$ coups, 3★ = 1 coup (coup parfait).

#### Niveau 5 — Zone d'Obstacles (`level-5`)

- **Archétype :** Duel avec Obstacle géométrique (`pacing: rise`).
- **Description & Objectif :** Contournez les points bloqués et formez 2 carrés.
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `totalPoint: 2`, `inactiveDots: [(2,2)]`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé :** 2 points joueur en (1,1) et (1,2). Point central (2,2) inactif (obstacle non jouable).
- **IA :** Palier 3 (`easy-beginner`), style `balanced`.
- **Calibration :** Novice 60–75 %, Occasionnel 85–95 %, Expert 95–100 %.
- **Vies :** Gratuite (`consumesLife: false`).
- **Aides & Tutoriel :** `showAids: true`, bulles _« Carré fermé : tu rejoues »_ (intents `complete` et `chain`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 7$ coups, 3★ = $\le 5$ coups.

#### Niveau 6 — Mode FAT (Mini-Boss) (`level-6`)

- **Archétype :** Mini-Boss Chapitre 1 / Course FAT (`pacing: peak`).
- **Description & Objectif :** Mode FAT : soyez le premier à former 3 carrés dans la limite des 12 coups !
- **Grille :** 6x6.
- **Paramètres :** `only: false`, `coups: 12`, `totalPoint: 3`, `mode: fat`, `victoryCondition: fat`.
- **IA :** Palier 3 (`easy-beginner`), style `blocker` (Attaque 60 %, Défense 55 %).
- **Calibration :** Novice 25–45 %, Occasionnel 65–80 %, Expert 80–95 %.
- **Vies :** Payante (`consumesLife: true`).
- **Régulation adaptative précoce :** `adaptiveStart: 1` (s'active dès le 1er échec consécutif).
- **Aides :** Coupées (`showAids: false`), bulle d'introduction _« Plus d'aide : à toi ! »_.
- **Étoiles :** Métrique `moves` : 2★ = $\le 12$ coups, 3★ = $\le 10$ coups.

---

### Chapitre 2 : L'Épreuve du Stratège

#### Niveau 7 — Endurance 25 Coups (`level-7`)

- **Archétype :** Respiration / Défi tactique sous contrainte (`pacing: rest`).
- **Description & Objectif :** Formez 1 carré en 10 coups maximum face à l'adversaire.
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `coups: 10`, `totalPoint: 1`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé :** 2 points joueur en (2,1) et (2,2).
- **IA :** Palier 3 (`easy-beginner`), style `balanced` (Attaque 70 %, Défense 40 %).
- **Calibration :** Novice 75–90 %, Occasionnel 90–100 %, Expert 95–100 %.
- **Étoiles :** Métrique `moves` : 2★ = $\le 4$ coups, 3★ = $\le 2$ coups.

#### Niveau 8 — Face aux Rouges (`level-8`)

- **Archétype :** Duel sur Grand Plateau (`pacing: rise`).
- **Description & Objectif :** Formez 3 carrés avant votre adversaire.
- **Grille :** 7x7.
- **Paramètres :** `only: false`, `totalPoint: 3`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 4 (`easy`), style `blocker` (Attaque 75 %, Défense 75 %).
- **Étoiles :** Métrique `moves` : 2★ = $\le 16$ coups, 3★ = $\le 13$ coups.

#### Niveau 9 — Course Contre la Montre (`level-9`)

- **Archétype :** Sprint Chrono sous plafond de coups (`pacing: peak`).
- **Description & Objectif :** Formez 2 carrés avant la fin du chrono de 60 s et en $\le 11$ coups !
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `totalTime: 60`, `coups: 11`, `totalPoint: 2`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 5 (`easy-moyen`), style `racer` (Attaque 100 %, Défense 65 %).
- **Calibration :** Novice 10–25 %, Occasionnel 45–60 %, Expert 70–85 %.
- **Régulation adaptative précoce :** `adaptiveStart: 1`.
- **Étoiles :** Métrique `seconds` : 2★ = $\le 24$ s, 3★ = $\le 15$ s.

#### Niveau 10 — Précision Éclair (`level-10`)

- **Archétype :** Puzzle d'Efficacité Solitaire (`pacing: puzzle`).
- **Description & Objectif :** Complétez le puzzle en formant 3 carrés en 5 coups max.
- **Grille :** 5x5.
- **Paramètres :** `only: true`, `coups: 5`, `totalPoint: 3`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé :** 9 points joueur pré-posés. Validé par le solveur mathématique (`optimum = 3 coups < greedyMoves = 4 coups`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 4$ coups, 3★ = 3 coups (solution optimale).

#### Niveau 11 — Duel sous Pression (`level-11`)

- **Archétype :** Duel Chrono par Tour (`pacing: rise`).
- **Description & Objectif :** Duel chrono (10 s par tour) : faites plus de carrés que l'adversaire.
- **Grille :** 6x6.
- **Paramètres :** `only: false`, `mode: chronoTurn`, `turnTimer: 10`, `victoryCondition: maxSquares`.
- **IA :** Palier 5 (`easy-moyen`), style `balanced` (Attaque 95 %, Défense 75 %).
- **Étoiles :** Métrique `margin` (écart de carrés) : 2★ = écart $\ge +4$, 3★ = écart $\ge +7$.

#### Niveau 12 — Victoire Parfaite (Boss Chapitre 2) (`level-12`)

- **Archétype :** Duel Boss Chapitre 2 (`pacing: boss`).
- **Description & Objectif :** Formez 3 carrés avant l'adversaire en 10 coups max.
- **Grille :** 5x5.
- **Paramètres :** `only: false`, `coups: 10`, `totalPoint: 3`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 5 (`easy-moyen`), style `blocker` (Attaque 85 %, Défense 90 %).
- **Calibration :** Novice 5–20 %, Occasionnel 25–45 %, Expert 45–65 %.
- **Récompense Méta :** Débloque l'Arène multijoueur (`ArenaUnlockModal`).
- **Étoiles :** Métrique `moves` : 2★ = $\le 10$ coups, 3★ = $\le 8$ coups.

---

### Chapitre 3 : La Traversée des Éléments

#### Niveau 13 — Duel Tactique (`level-13`)

- **Archétype :** Respiration de début de chapitre (`pacing: rest`).
- **Description & Objectif :** Formez 3 carrés avant votre adversaire.
- **Grille :** 6x6.
- **Paramètres :** `only: false`, `totalPoint: 3`, `preList: [(1,1) P1]`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 4 (`easy`), style `balanced` (Attaque 85 %, Défense 60 %).
- **Calibration :** Occasionnel 75–90 %, Expert 85–100 %.
- **Étoiles :** Métrique `moves` : 2★ = $\le 12$ coups, 3★ = $\le 10$ coups.

#### Niveau 14 — Zone Bloquée (`level-14`)

- **Archétype :** Enseignement de la Menace Double / Fourchette (`pacing: rise`).
- **Description & Objectif :** Formez 4 carrés avant votre adversaire.
- **Grille :** 7x7.
- **Paramètres :** `only: false`, `totalPoint: 4`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 5 (`easy-moyen`), style `blocker` (Attaque 85 %, Défense 90 %).
- **Calibration :** Occasionnel 40–55 %, Expert 65–80 %.
- **Coach & Didacticiel :** Détection d'inactivité de 10 s déclenchant l'intent `fork` avec bulle pédagogique _« Deux menaces à la fois »_.
- **Étoiles :** Métrique `moves` : 2★ = $\le 16$ coups, 3★ = $\le 13$ coups.

#### Niveau 15 — Le Point Doré (`level-15`)

- **Archétype :** Solo / Maîtrise du Point Cible (`pacing: rest`).
- **Description & Objectif :** Formez 2 carrés contenant le point doré en 8 coups max.
- **Grille :** 6x6.
- **Paramètres :** `only: true`, `coups: 8`, `totalPoint: 2`, `pointToHit: (2,2)`, `victoryCondition: targetScore`, `mode: normal`.
- **Bulle d'intro :** _« Utilise le point doré »_.
- **Étoiles :** Métrique `moves` : 2★ = $\le 7$ coups, 3★ = $\le 6$ coups.

#### Niveau 16 — Sprint du Maître (`level-16`)

- **Archétype :** Grand Sprint Chrono (`pacing: peak`).
- **Description & Objectif :** Formez 4 carrés avant la fin du chrono de 75 s !
- **Grille :** 6x6.
- **Paramètres :** `only: false`, `totalTime: 75`, `totalPoint: 4`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 5 (`easy-moyen`), style `blocker` (Attaque 85 %, Défense 90 %).
- **Calibration :** Occasionnel 35–50 %, Expert 55–75 %.
- **Étoiles :** Métrique `seconds` : 2★ = $\le 36$ s, 3★ = $\le 23$ s.

#### Niveau 17 — Labyrinthe Fermé (`level-17`)

- **Archétype :** Puzzle Solo avec Obstacle (`pacing: rest`).
- **Description & Objectif :** Complétez le puzzle en formant 3 carrés en 5 coups max avec un point bloqué.
- **Grille :** 5x5.
- **Paramètres :** `only: true`, `coups: 5`, `totalPoint: 3`, `inactiveDots: [(3,0)]`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé :** 7 points joueur pré-posés.
- **Étoiles :** Métrique `moves` : 2★ = $\le 4$ coups, 3★ = 3 coups.

#### Niveau 18 — Choc des Vétérans (`level-18`)

- **Archétype :** Duel de Remontée Tactique (`pacing: rise`).
- **Description & Objectif :** Faites plus de carrés que l'adversaire (l'IA part avec 2 points d'avance).
- **Grille :** 8x8.
- **Paramètres :** `only: false`, `victoryCondition: maxSquares`, `preList: [(1,1) P2, (6,6) P2]`.
- **IA :** Palier 5 (`easy-moyen`), style `racer` (Attaque 100 %, Défense 65 %).
- **Calibration :** Occasionnel 25–45 %, Expert 55–75 %.
- **Étoiles :** Métrique `margin` (écart de carrés) : 2★ = écart $\ge +25$, 3★ = écart $\ge +37$.

#### Niveau 19 — Chrono Périlleux (`level-19`)

- **Archétype :** Duel Chrono Tour sous Multi-Obstacles (`pacing: peak`).
- **Description & Objectif :** Duel chrono (8 s par tour) avec 4 obstacles : faites plus de carrés que l'adversaire.
- **Grille :** 8x8.
- **Paramètres :** `only: false`, `mode: chronoTurn`, `turnTimer: 8`, `victoryCondition: maxSquares`, `inactiveDots: [(2,2), (2,5), (5,2), (5,5)]`.
- **IA :** Palier 5 (`easy-moyen`), style `blocker` (Attaque 85 %, Défense 90 %).
- **Calibration :** Occasionnel 25–40 %, Expert 50–65 %.
- **Étoiles :** Métrique `margin` : 2★ = écart $\ge +10$, 3★ = écart $\ge +19$.

#### Niveau 20 — Précision Absolue (`level-20`)

- **Archétype :** Duel Grand Plateau sous Plafond Strict (`pacing: rest`).
- **Description & Objectif :** Formez 3 carrés avant l'adversaire en 18 coups max.
- **Grille :** 7x7.
- **Paramètres :** `only: false`, `coups: 18`, `totalPoint: 3`, `victoryCondition: targetScore`, `mode: normal`.
- **IA :** Palier 5 (`easy-moyen`), style `balanced` (Attaque 95 %, Défense 75 %).
- **Calibration :** Occasionnel 45–65 %, Expert 70–90 %.
- **Étoiles :** Métrique `moves` : 2★ = $\le 13$ coups, 3★ = $\le 10$ coups.

#### Niveau 21 — Vois Grand (`level-21`)

- **Archétype :** Puzzle Géométrique Avancé (`pacing: peak`).
- **Description & Objectif :** Complétez le puzzle en formant 2 carrés en 4 coups max.
- **Grille :** 6x6.
- **Paramètres :** `only: true`, `coups: 4`, `totalPoint: 2`, `victoryCondition: targetScore`, `mode: normal`.
- **Pré-posé :** 10 points joueur pré-posés orientés grands carrés et carrés penchés.
- **Étoiles :** Métrique `moves` : 2★ = $\le 3$ coups, 3★ = 2 coups (optimum).

#### Niveau 22 — Le Maître des Carrés (Grand Boss Final) (`level-22`)

- **Archétype :** Boss Ultime de l'Aventure R1 (`pacing: boss`).
- **Description & Objectif :** Faites plus de carrés que l'adversaire sur grille géante 9x9 (l'IA possède d'entrée le centre).
- **Grille :** 9x9 (81 intersections, grille maximale).
- **Paramètres :** `only: false`, `victoryCondition: maxSquares`, `preList: [(4,4) P2]`.
- **IA :** Palier 6 (`moyen`), style `racer` (Attaque 100 %, Défense 75 %, détection active des fourchettes).
- **Calibration :** Occasionnel 10–25 %, Expert 35–55 %.
- **Étoiles :** Métrique `margin` (écart de carrés) : 2★ = écart $\ge +35$, 3★ = écart $\ge +50$.
- **Conclusion :** La victoire au niveau 22 termine l'Aventure R1, affiche dans `VictoryModal` le bouton _« Voir ma progression »_ et fait défiler la carte jusqu'au composant d'engagement final [ComingSoonBanner](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/components/ComingSoonBanner/ComingSoonBanner.tsx).

---

## 5. Architecture & Implémentation Technique

L'implémentation repose sur une séparation stricte entre logique pure, orchestration d'état et rendu visuel :

```
┌─────────────────────────────────────────────────────────────┐
│                    DONNÉES & VALIDATION                     │
│  apps/mobile/src/modules/adventure/data/chapter-X.json      │
│  packages/game-core/src/tools/validator/levelValidator.ts   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   REPOSITORY & PROJECTION                   │
│  LocalLevelRepository (levelRepository.ts)                  │
│  describeObjective & describeObjectiveShort (objective.ts)  │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                BOUCLE D'ORCHESTRATION REACT                 │
│  AdventurePlayScreen.tsx ──► useAdventurePlayLoop.ts        │
│       │                              │                      │
│       ▼                              ▼                      │
│  ActiveGameBoard.tsx        useGameSession.ts (session)     │
│  (Canvas BoardCanvas)       adaptiveTuning (pityStorage)    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   MOTEUR PUR GAME-CORE                      │
│  applyMove() · checkVictory() · computeStars()              │
│  createAi() · resolveAiProfile() · applyAiStyle()           │
└─────────────────────────────────────────────────────────────┘
```

### 1. Fichiers sources et validation Zod

- Les niveaux sont déclarés dans trois fichiers JSON :
  - [chapter-1.json](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/data/chapter-1.json)
  - [chapter-2.json](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/data/chapter-2.json)
  - [chapter-3.json](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/data/chapter-3.json)
- La conformité est garantie par le schéma Zod [levelConfig.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/packages/game-core/src/config/levelConfig.ts) et vérifiée à chaque build par les tests automatiques [levelValidator.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/packages/game-core/src/tools/validator/levelValidator.ts) et [adventureLevelValidation.test.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/adventureLevelValidation.test.ts).

### 2. Chargement et Modèle

- [LocalLevelRepository](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/services/levelRepository.ts) lit, valide via `chapterSchema` et met en cache les données en mémoire.
- Les descriptions d'objectifs sont générées dynamiquement par les services [objective.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/services/objective.ts) et [objectiveShort.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/services/objectiveShort.ts), traduits via les clés [adventureObjectives.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/shared/i18n/locales/fr/adventureObjectives.ts) et [adventureLevels.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/shared/i18n/locales/fr/adventureLevels.ts).

### 3. Boucle de jeu et Session React

- **[AdventurePlayScreen.tsx](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/components/AdventurePlayScreen.tsx) :** Résout le niveau via le paramètre d'URL `levelId` et monte la scène de jeu.
- **[useAdventurePlayLoop.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/hooks/useAdventurePlayLoop.ts) :**
  - Gère l'ID unique de tentative (`attemptId`).
  - Calcule la régulation adaptative via `usePlayLoopPity` et `pityStorage.ts`.
  - Orchestre l'abandon (`usePlayLoopAbandon`), la défaite/victoire (`usePlayLoopGameOver`), l'illumination du plateau et l'enchaînement des modales [VictoryModal](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/components/VictoryModal/VictoryModal.tsx) et [DefeatModal](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/components/DefeatModal/DefeatModal.tsx).
- **[useGameSession.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/board/session/useGameSession.ts) :**
  - Fait le pont entre React et `game-core`.
  - Injecte les ports abstraits (`ClockPort`, `RandomPort`, `SchedulerPort`).
  - Gère le tour joueur / tour IA, le chronomètre global ou par tour, et applique les deltas d'attaque/défense issus de la régulation adaptative.

### 4. Moteur Logique Pure `@fourandsquare/game-core`

- Aucune dépendance externe ni UI.
- `createAi()` crée le joueur virtuel en fusionnant le profil de base résolu par `resolveAiProfile()` et le style sélectionné par `applyAiStyle()`.
- `applyMove()` évalue la pose de point, met à jour le graphe d'alignements, détecte tous les carrés formés (horizontaux et inclinés), accorde les rejeux de combo et vérifie les conditions de victoire via `checkVictory()`.
- `computeStars()` calcule l'attribution des 0, 1, 2 ou 3 étoiles en fonction de la métrique configurée (`moves`, `seconds` ou `margin`).

### 5. Persistance locale

- **[adventureStorage.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/storage/adventureStorage.ts) :** Persiste la progression (niveaux débloqués, étoiles obtenues, chapitres achetés).
- **[statsStorage.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/storage/statsStorage.ts) :** Mémorise pour chaque niveau le nombre de tentatives, de victoires, les coups totaux et la durée cumulée.
- **[pityStorage.ts](file:///c:/Users/John%20Doe/Desktop/FourAndSquare/apps/mobile/src/modules/adventure/storage/pityStorage.ts) :** Trace le compteur d'échecs consécutifs pour alimenter la régulation adaptative.

---

## 6. Release 2 : Extension Complète (72 Niveaux, 8 Chapitres)

### 6.1 Structure des 8 Chapitres

| Chapitre | Titre            | Niveaux | Nouveauté & Archétype                       |         Boss          |  Seuil d'accès   |
| :------- | :--------------- | :-----: | :------------------------------------------ | :-------------------: | :--------------: |
| **Ch 1** | Plaine Paisible  |   1–6   | Tutos, bases, carré inclinés                |      Lvl 6 (FAT)      | Départ (0★ / 0p) |
| **Ch 2** | Colline Venteuse |  7–12   | Sprint chronomètre, perception              |   Lvl 12 (Blocker)    |    10★ / 500p    |
| **Ch 3** | Marais Mystique  |  13–22  | InactiveDots, Point doré (pointToHit)       |  Lvl 22 (Racer 9x9)   |    20★ / 800p    |
| **Ch 4** | Forêt Sombre     |  23–32  | Rythme soutenu, chronos par tour            | Lvl 32 (Blocker 7x7)  |   34★ / 1100p    |
| **Ch 5** | Canyon Gelé      |  33–42  | Points de givre (iceDots) dégelables        | Lvl 42 (Blocker 8x8)  |   52★ / 1500p    |
| **Ch 6** | Côte Océane      |  43–52  | Marée dynamique (tide) tous les 6 à 8 tours | Lvl 52 (Balanced 9x9) |   74★ / 1900p    |
| **Ch 7** | Volcan Actif     |  53–62  | Pierres communes (neutral dots) partagées   | Lvl 62 (Blocker 8x8)  |   98★ / 2300p    |
| **Ch 8** | Citadelle Finale |  63–72  | Synthèse de tous les modificateurs          |  Lvl 72 (Ultime 9x9)  |   122★ / 2800p   |

### 6.2 Bonus & Boutique (5 types)

1. **Loupe (`hint`) :** Détecte et suggère le coup optimal / fourchette. (40 pièces / pack 3 à 102p)
2. **Annuler (`undo`) :** Annule le dernier coup joué. (50 pièces / pack 3 à 127p)
3. **Sablier (`hourglass`) :** Ajoute +15 s de réflexion au chronomètre. (50 pièces / pack 3 à 127p)
4. **Verrou (`lock`) :** Bloque un point clé contre l'IA pendant 1 tour. (70 pièces / pack 3 à 178p)
5. **Rejouer (`replay`) :** Accorde immédiatement un tour supplémentaire. (90 pièces / pack 3 à 229p)

### 6.3 Économie Validée

- **Table de récompense de niveau (`BASE_REWARDS_TABLE`) :** 1★ = 20p, 2★ = 30p, 3★ = 45p.
  - Multiplicateurs de pacing : `peak` = x1.5, `boss` = x2.0.
  - Ratio de replay : 25 %.
- **Coffre de chapitre (`chapterChest`) :** 24★ requises par chapitre $\rightarrow$ 150 pièces + 1 bonus gratuit.
- **Bilan joueur Occasionnel (simulateEconomy) :** +144★ gagnées sur le parcours (seuil final 122★ atteint naturellement). Solde de pièces toujours positif (> 500p à partir du Ch 3, ~1704p en fin d'aventure), garantissant zéro blocage par pénurie et un pouvoir d'achat stimulant en boutique sans inflation.

### 6.4 Calibration & Vérification Zuma

- 72/72 niveaux conformes au validateur statique (0 erreur).
- Courbe Zuma vérifiée sans aucune violation :
  - Chaque boss est le niveau le plus difficile de son chapitre.
  - La transition entre chapitres assure que le premier niveau duel du chapitre $N+1$ est plus accessible que le boss du chapitre $N$.
- Performance 60 fps validée sous Playwright avec bridage CPU x6 sur grille 9x9 (0 tâche longue > 50 ms).
- Suite e2e Playwright : 66/66 tests au vert.
