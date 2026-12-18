# Sons de jeu et de construction des sanctuaires

Conformément à la spécification (Lot 2 — Sanctuaires) et à l'[ADR 0015](adr/0015-sanctuaries-ai-assets.md), les bruitages de construction sont encodés en MP3 mono (`44,1 kHz`, `96 kbit/s`, `< 40 Ko`, crête `-1 dBFS`, fondus d'attaque et de fin pour éviter tout clic). Ils sont lus via `AudioPort` en respectant le réglage sonore du joueur.

## Sons du Lot 2 (Sanctuaires)

| Fichier                  | Clé `AudioPort`     | Déclencheur         | Calage animation                            | Caractère                               | Durée      | Production & Licence                                                                              |
| ------------------------ | ------------------- | ------------------- | ------------------------------------------- | --------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `stone-fly.mp3`          | `stoneFly`          | Départ des pierres  | Début du vol (`600 ms`)                     | Souffle court qui monte                 | `450 ms`   | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `stone-land.mp3`         | `stoneLand`         | Chaque pierre posée | Fin du vol (`rate` +2 demi-tons par pierre) | Choc de pierre mat et sec               | `120 ms`   | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `tier-rise.mp3`          | `tierRise`          | L'étage monte       | Début montée (`750 ms`), choc sur rebond    | Grondement grave + impact final         | `800 ms`   | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `tier-reward.mp3`        | `tierReward`        | Fenêtre de palier   | Ouverture de la fenêtre                     | Deux notes majeures (`Do5 → Sol5`)      | `700 ms`   | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `sanctuary-complete.mp3` | `sanctuaryComplete` | 4e palier bâti      | Allumage flamme / lanterne                  | Phrase majeure 4 notes plus ample       | `1 800 ms` | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `build-skip.mp3`         | `buildSkip`         | Bouton « Passer »   | Au tap                                      | Choc unique plus grave que `stone-land` | `150 ms`   | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |

## Sons du Lot 3 (Découverte)

| Fichier                  | Clé `AudioPort`   | Déclencheur             | Calage animation        | Caractère                                  | Durée    | Production & Licence                                                                              |
| ------------------------ | ----------------- | ----------------------- | ----------------------- | ------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------- |
| `discovery-reveal.mp3`   | `discoveryReveal` | Une première fois (L3+) | Apparition              | Carillon discret, 1 note                   | `400 ms` | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -1 dBFS), Propriétaire (2026-12-13) |
| `objective-complete.mp3` | `win`             | Objectif atteint (fin)  | Illumination du plateau | Carillon ascendant doux (Do5 → Sol5 → Do6) | `520 ms` | Synthèse Python (`numpy` + `lameenc` 96 kbit/s mono 44,1 kHz, -2 dBFS), Propriétaire (2026-12-14) |

> Version courte (à partir de la 3e construction observée hors palier 4) : `stoneLand` + `tierRise` accéléré (`rate ≈ 1.85` soit ~430 ms). En mode `prefers-reduced-motion`, les sons restent joués si le son est activé.

## Sons existants du socle

Les sons historiques (`place.mp3`, `square.mp3`, `combo.mp3`, `lose.mp3`, `tap.mp3`, ainsi que `dialog-open.mp3`, `level-click.mp3`, `victory-modal.mp3`, `star.mp3`) sont référencés dans [ASSETS.md](ASSETS.md) et chargés par [manifest.ts](../apps/mobile/src/modules/board/audio/manifest.ts). Les 4 sons historiques en attente de source (`dialog-open.mp3`, `level-click.mp3`, `victory-modal.mp3`, `star.mp3`) restent à compléter dans `docs/ASSETS.md` par l'équipe.
