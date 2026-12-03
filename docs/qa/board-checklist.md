# Checklist QA Manuelle — Plateau de jeu (Mobile / Écran tactile)

Cette checklist regroupe les vérifications manuelles à réaliser sur téléphone (navigateur mobile ou Capacitor natif) pour valider l'expérience joueur, les retours sensoriels et l'ergonomie du plateau.

## 1. Rendu et dimensions de la grille (9x9)

- [ ] **Affichage 9x9** : Sélectionner la taille 9x9. La grille s'adapte à l'écran sans déborder horizontalement ni verticalement.
- [ ] **Taille uniforme des points** : Basculer entre les différentes tailles de grille (4x4 à 9x9). La taille des points (vides et joueurs) reste strictement identique à celle d'une grille 9x9 sur le même écran.
- [ ] **Points Joueur 2 / IA en cercle plein** : Les points du Joueur 2 et de l'IA sont dessinés sous forme de cercle plein (couleur corail), identique à la forme du Joueur 1.
- [ ] **Cibles tactiles** : Toucher les points aux coins et au centre de la grille 9x9. Chaque tap est détecté avec précision sans zoom ni défilement de page.
- [ ] **Ratio de pixels (DPR)** : Vérifier la netteté du Canvas sur écran Retina / haute densité (pas de flou).

## 2. Effets sonores

- [ ] **Déblocage audio** : Au premier tap sur la grille, le son `place.mp3` retentit sans latence ni avertissement bloquant.
- [ ] **Distinction Humain vs IA** :
  - Le coup humain joue `place.mp3` à volume 100 %, avec vibration légère et animation.
  - Le coup de l'IA ne joue **aucun son**, **aucune vibration**, et affiche uniquement une apparition courte du point (`150 ms`, mise à l'échelle 0 → 1 sur Canvas, respectant `prefers-reduced-motion`) plus l'anneau du dernier coup IA — sans bandeau, combo, libellé tactique ni confettis.
- [ ] **Carré et combos** :
  - Former un premier carré : son `square.mp3` net et court.
  - Former plusieurs carrés (combo) : son `combo.mp3` avec hauteur de note (pitch) progressive.
- [ ] **Fin de partie** : Son `win.mp3` en cas de victoire humaine, `lose.mp3` en cas de défaite.
- [ ] **Toggle Son** : Désactiver le switch « Son » : aucun son ne doit retentir lors des poses et des carrés.

## 3. Retours haptiques (Vibrations)

- [ ] **Vibrations joueur humain** :
  - Pose d'un point : vibration légère (`light`).
  - Carré formé : vibration moyenne (`medium`).
  - Fin de partie : vibration lourde (`heavy`).
- [ ] **Absence de vibration pour l'IA** : Pendant le tour de l'IA (pose de point ou carré formé par l'IA), le téléphone ne vibre **jamais**.
- [ ] **Toggle Vibrations** : Désactiver le switch « Vibrations » : aucune vibration ne doit être émise.

## 4. Mode Chrono (10 secondes)

- [ ] **Barre de progression** :
  - Située juste au-dessus du plateau, de la couleur du joueur actif.
  - Défilement fluide (10 actualisations/seconde) sans saccade de la grille.
- [ ] **Décompte dans la carte** : Le nombre de secondes restantes s'égrène seconde par seconde dans la carte du joueur actif.
- [ ] **Seuil d'alerte (3 dernières secondes)** :
  - À 3 secondes de la fin, la barre et le décompte passent à la couleur d'alerte (rouge / error).
- [ ] **Expiration du tour** : À 0 s, le tour passe automatiquement au joueur suivant (skip) sans blocage.

## 5. Tour bonus / Rejeu

- [ ] **Absence de bandeau bloquant** : Aucun pop-up ni bandeau « REJOUE ! » ne masque le centre de la grille.
- [ ] **Indicateurs non bloquants** :
  - Pastille « Rejoue » affichée uniquement dans la carte du joueur qui rejoue.
  - En partie à 2 joueurs, la seconde carte n'affiche aucune pastille.
  - Libellé d'état : « Joueur X rejoue ».
  - Liseré fin de la couleur du joueur autour du plateau (hors zone de jeu, sans halo flou).
- [ ] **Réactivité de saisie** : Taper immédiatement sur un autre point pendant l'animation de carré : le coup est pris en compte instantanément.

## 6. Réflexion de l'IA

- [ ] **Indicateur discret** : Pendant le délai de réflexion (600–1200 ms), le statut affiche « L'IA réfléchit… ».
- [ ] **Absence de halo agressif** : Aucun halo flou ni pulsation agressive autour de la carte IA.
- [ ] **Délai respecté** : L'IA joue son coup en moins de 1,6 seconde.
- [ ] **Coup de l'IA visible et silencieux** : Dès que l'IA joue, son point apparaît en 150 ms (sans son ni vibration ni bandeau ni combo ni libellé tactique).
- [ ] **Repère du dernier coup de l'IA** : Un fin anneau statique couleur corail entoure le dernier disque posé par l'IA jusqu'au prochain coup du joueur humain (actif sur les grilles 4x4 et plus ; omis sur les grilles 2x2 et 3x3 car la taille réduite rend le coup immédiatement évident).
