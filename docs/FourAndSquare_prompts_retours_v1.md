# FourAndSquare — Prompts de corrections (retours testeurs v1)

À coller un par un dans ton agent de code, à la racine du repo, dans cet ordre.
Chaque prompt est autonome. Ordre conseillé : 1 → 2 → 3 → 4.

---

## Prompt 1 — Latence du mode en ligne

```
Contexte : FourAndSquare (monorepo pnpm, apps/mobile, packages/game-core, Supabase). Respecte les conventions
du repo (frontières ESLint, ports & adapters, i18n FR/EN, pas de `any`). `pnpm check` et `pnpm e2e` 100 % verts.

Problème : en partie en ligne, 1 à 2 s entre le tap sur la grille et l'apparition du pion.
Cause identifiée : dans modules/arena/hooks/useArenaMatchActions.ts (usePlayMoveAction), le coup n'est affiché
qu'après la réponse de l'Edge Function `arena-api` (submit_move via supabase.functions.invoke), et l'adversaire
ne le reçoit qu'après l'écriture en base (postgres_changes dans services/arenaRealtimeChannel.ts).

À faire :
1. Affichage optimiste : au tap, valider le coup localement avec game-core (même règles que le serveur), l'afficher
   immédiatement (son + haptique compris) avec un état "pending". À la réponse serveur : réconcilier avec
   res.room. Si refus : rollback visuel discret + resync (onSyncFallback existant). Garder le verrou anti double tap.
2. Diffusion instantanée : après validation locale, envoyer le coup en `broadcast` sur le canal realtime de la
   salle (même clientMoveId). L'adversaire l'affiche en pending dès réception ; postgres_changes reste la source
   de vérité et réconcilie (dédoublonnage par clientMoveId / stateVersion). Le serveur reste seul arbitre
   (scores, mises, fin de partie).
3. Chrono de tour : ne pas pénaliser le joueur pendant l'aller-retour (se baser sur l'heure serveur déjà fournie).
4. Mesure : log dev du temps tap → affichage et tap → confirmation serveur. Vérifie que la région de l'Edge
   Function est la même que celle de la base, et signale-le si ce n'est pas le cas.

Tests : unitaires (coup optimiste accepté, refusé → rollback, doublon broadcast + postgres ignoré) et e2e
(deux clients : le pion apparaît chez le joueur sans attendre le serveur).
```

---

## Prompt 2 — Mode en ligne : Amical ouvert, navigation, paliers, invitation

```
Contexte : identique (conventions repo, i18n FR/EN, tests, check + e2e verts).

Décisions produit :
- Le palier `friendly` (ARENA_STAKE_TIERS dans packages/game-core/src/arena/config.ts, mise 0) devient le mode
  "Amical", ouvert dès le niveau 1, sans aucune condition de déblocage. Il garde ses facteurs d'XP actuels
  (petite récompense). Ajoute un plafond anti-abus : XP Amical comptée sur 5 parties max par jour (constante).
- L'"Arène" = paliers Découverte / Classique / Élite, toujours débloquée au chapitre 4 comme aujourd'hui.
- Côté serveur (Edge Function arena-api + fonctions SQL) : autoriser la création/le join d'une salle friendly
  sans is_arena_unlocked ; les paliers à mise restent vérifiés côté serveur.

1. Navigation (app/router/BottomNavBar.tsx) — 4 onglets :
   Carte (MapOutlined) | En ligne (GroupsOutlined, l'icône actuelle du Salon) | Partie libre (SportsEsportsOutlined,
   l'actuel /lounge, libellé "Partie libre") | Boutique (StorefrontOutlined).
   "En ligne" ouvre un écran avec deux onglets internes : Amical (ouvert) et Arène (ShieldOutlined, cadenas +
   condition "Chapitre 4" tant que verrouillée). Garder les redirections des anciennes routes (/arena, /salon).
   L'onglet actif doit suivre la route (y compris /arena/play/:code → En ligne).

2. Présentation des paliers (Arène) : cartes défilant horizontalement (scroll-snap), une par palier,
   couleur + emblème distincts par palier, mise et gain (pot) en grand, condition de déblocage visible avec
   cadenas. Réutilise palette/typo existantes, pas de nouveau style.

3. Lien d'invitation Amical :
   - Dans le lobby Amical, bouton "Inviter un ami" (navigator.share → sinon wa.me → sinon copie + snackbar) avec
     message FR/EN prérempli et lien : https://four-and-square.vercel.app/?src=invite_friendly&room=<CODE>
     (paramètres AVANT le #, l'app est en HashRouter). Émet `friend_invite_sent`.
   - Au chargement, si `room` est présent et valide : le stocker, puis router directement vers le join Amical de
     cette salle, Y COMPRIS pour un nouveau joueur : court-circuiter FirstLaunchSplashScreen / la redirection
     forcée vers le niveau 1 et la PwaInstallModal. Seule étape avant le match : la saisie du pseudo
     (ArenaProfileGate existant), réduite au minimum.
   - Après le match, proposer au nouveau joueur "Découvre l'Aventure" → niveau 1 (onboarding normal à ce moment-là).
   - Salle expirée/pleine : message clair + bouton "Jouer l'Aventure".
   - Joueur existant qui ouvre le lien : join direct, sans perte de progression.

Tests : unitaires (parsing room/src, contournement du first-launch uniquement avec room valide, plafond XP)
et e2e (nouveau visiteur via lien → pseudo → partie Amical ; nav active correcte sur chaque route).
```

---

## Prompt 3 — Compréhension : mascotte coach, niveau 1 guidé, grands carrés, fiches "Nouvelle règle"

```
Contexte : identique. Règle d'or : le joueur ne lit pas. On montre, on n'explique pas. Max 8 mots par message.

1. Mascotte coach (remplace CoachStrip, modules/adventure/components/CoachStrip.tsx) :
   - Personnage né du jeu : un pion (point de la grille) avec deux yeux, en SVG, couleurs de la palette
     (primary #2E3192, coral #F2594B, gold #EAB308). 4 expressions : neutre, content, surpris, encourageant.
     Pas d'image générée, pas de dégradés ni d'effets "glossy". Animation légère en CSS transform uniquement
     (respiration, saut, clignement). Taille ~44 px, ancrée au bord de la grille, jamais sur les points jouables.
   - Bulle courte à côté, + aide visuelle sur la grille (point qui pulse, flèche, carré en pointillés).
   - Déclencheurs : inactivité 8 s, carré fermable raté, combo disponible, première utilisation d'un bonus,
     nouvelle règle. Une bulle à la fois, 1 toutes les 20 s max hors tutoriel, se tait si le joueur enchaîne
     les bons coups. Désactivable dans Paramètres. Réduit si prefers-reduced-motion.
2. Niveau 1 guidé : écran court "Bienvenue dans FourAndSquare" (mascotte + 1 bouton "Jouer"), puis 3 étapes
   en partie, la mascotte désignant le point à jouer : pose 1 pion → encore 1 → ferme le carré. Fin :
   "Premier carré !" + confettis + récompense existante. Tout en esprit jeu, zéro pavé de texte.
   Les joueurs ayant déjà passé le niveau 1 ne revoient rien.
3. Grands carrés et carrés imbriqués : dans les 5 premiers niveaux (choisis le plus adapté, sans casser la
   validation des niveaux), une séquence scriptée : l'IA ferme un grand carré, la mascotte montre qu'un petit
   carré reste possible à l'intérieur et le joueur le ferme. En jeu, à la fermeture d'un carré ≥ 2×2, afficher
   brièvement sa taille ("3×3"). Si un carré imbriqué est fermable et ignoré, la mascotte le signale.
4. Fiche "Nouvelle règle" : à la première rencontre de chaque variante (objectif, mode comme FAT, bonus,
   modificateur doré/givre/marée, contrainte de coups/temps), avant le lancement de la partie : mini-grille
   animée 3 s + 1 phrase + bouton "Compris". Vue une seule fois (flag par variante), consultable ensuite via
   le ⓘ du rappel d'objectif. Ne pas afficher aux joueurs ayant déjà joué un niveau de cette variante.
5. Libellés : supprimer le jargon "Mode FAT" côté joueur → objectif formulé comme une action
   ("Ferme 3 carrés avant l'IA"). Revoir de même les autres énoncés d'objectif (adventureObjectives, rappels).

Tests : unitaires (déclencheurs et plafonds de la mascotte, flags vus une fois) + e2e (niveau 1 guidé complet,
fiche nouvelle règle affichée puis plus jamais).
```

---

## Prompt 4 — Ressenti en partie : fins de partie, réactions, bonus Verrou, Boutique & Arène

```
Contexte : identique.

1. Fins de partie (Aventure) : plus d'ouverture automatique de la modale de fin.
   - Victoire : plateau figé, illumination existante, compteur d'objectif animé jusqu'à "3/3 ✓", bandeau
     "Objectif atteint" + bouton "Continuer" → modale de victoire.
   - Défaite : mettre en évidence le coup/carré décisif de l'adversaire, compteur en rouge, bandeau qui dit
     simplement pourquoi ("L'IA a fermé son 3e carré", "Plus de coups", "Temps écoulé"…) + bouton "Continuer"
     OBLIGATOIRE → modale de défaite. Aucun passage automatique.
2. Réactions en partie : conserver les réactions courtes existantes (ex. "Double menace", "Bloqué"…) et leur
   style. Corriger l'affichage : zone dédiée au-dessus de la grille (pas par-dessus), jamais tronquée ni sous la
   safe-area, file avec priorité, 1 réaction à la fois, ≥ 2 s d'écart, plafond par partie.
   En ajouter, toujours courtes (1 à 3 mots) et personnalisées au contexte du joueur : "Carré dans le carré !",
   "Premier 3×3 !", "Retour au score !", "Il était à 1 coup…", "Record battu !", "Série de 3", "Sans faute".
   Personnalisation : basée sur son historique local (première fois, record perso, série en cours).
3. Bonus Verrou (modules/adventure/components/useActiveGameBoardBonuses.ts) : supprimer la modale de
   confirmation. Au tap sur Verrou, éclairer les points dangereux (là où l'adversaire fermerait un carré au coup
   suivant, via game-core) ; un seul tap sur un point libre verrouille. Snackbar "Annuler" 3 s (rembourse le
   bonus). Appliquer le même principe de simplification aux autres bonus si pertinent.
4. Déblocage = présentation :
   - Boutique : au déblocage, parcours guidé court avec la mascotte : un bonus offert à "acheter" (0 pièce),
     puis équipement dans la LevelModal du niveau suivant.
   - Arène : présenter le déblocage comme une étape franchie (ArenaUnlockModal existant) avec la mascotte.
     Rappels contextuels de l'Amical / de l'Arène (ex. après un niveau 3 étoiles : "Défie un ami sur ce
     niveau"), 1 max par session, arrêt dès la première partie en ligne jouée.

Tests : unitaires (file de réactions, plafonds, verrou en 1 tap + annulation) + e2e (fin de défaite bloquée
jusqu'au tap "Continuer", parcours de déblocage Boutique).
```
