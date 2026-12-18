# Journal de session : FourAndSquare

> Règle : session.md reste sous 150 lignes ; tout détail va dans docs/history/.

## État actuel

- Branche en cours : `feat/l7-league`
- Dernier commit : `8c1c8b5` (`feat/l7-league` ; précédent `e79639e`)
- Dernier `pnpm check` : vert (`eslint`, `stylelint`, `typecheck`, `312` game-core + `10` ui + `833` mobile sur `243` fichiers, build PWA `249` entrées / `7308.36 KiB`, 18 décembre 2026)
- Dernier `pnpm e2e` : `14/14` ciblés verts (`profileCosmetics`, `dailyLeaderboard`, `league`, `dailyChallenge`, `dailyPlus`, `onlineTerrains`, `E2E_WORKERS=1`, 18 décembre 2026)
- Mis à jour le : 18 décembre 2026

## Reprise rapide

`git status` & `git log --oneline -5`, puis `pnpm check` et `pnpm e2e` ; voir « Prochaines étapes » ci-dessous.

## Prochaines étapes

1. Finaliser la checklist physique Android (`google-services.json`, Play App Signing SHA-256 dans `assetlinks.json`, licences audio dans `docs/ASSETS.md`), puis build Play Store (`android:bundle`)
2. Après lancement : Lot 8 (`expeditions`), éventuel système de quêtes/notifications de quêtes, et P10 iOS (`docs/playstore-readiness.md`)

## Historique condensé

Index complet dans [history/README.md](history/README.md) et décisions détaillées dans [history/decisions.md](history/decisions.md).

| ID                 | Titre                                                                                                                                                  | Statut  | Détail                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------- |
| P1 à P90           | Release 1 complète : core, IA, UI, Aventure, Salon, PWA, Analytics/Push                                                                                | Validé  | [r1.md](history/r1.md)                                                          |
| 91                 | P10 : Capacitor iOS et validation finale Android 10+                                                                                                   | À faire | [r1.md](history/r1.md)                                                          |
| R2-1 à R2-15       | Release 2 complète : Boutique, Bonus, Chapitres 4–8 (niveaux 23–72)                                                                                    | Validé  | [r2.md](history/r2.md)                                                          |
| Arène-1 à Arène-4  | Mode Arène « Contre un ami » & déblocage fin Ch. 3                                                                                                     | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| Notifs-1           | Refonte notifications Web Push Duolingo                                                                                                                | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| DarkMode-1         | Dark mode complet (`system`/`light`/`dark`)                                                                                                            | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| Doc-CdC-1          | Cahier des charges complet v2.0 (MD + PDF)                                                                                                             | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| HYG-1              | Hygiène dépôt, E2E Arène x3 et session.md                                                                                                              | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| FB-1               | Avis et feedback joueur (PWA prête natif, ADR 0009)                                                                                                    | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| PWA-SAVE-1         | Transfert de progression PWA (ADR 0010)                                                                                                                | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| AN-RET-1           | Analytics rétention/acquisition, Invite & UI compacte                                                                                                  | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| FIX-LIVES          | CTA actif Salon libre quand vies = 0                                                                                                                   | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| ONB-1              | Onboarding par l'action, IA visible & stratégie                                                                                                        | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| FIX-TRANSFER-PUSH  | Déploiement save-transfer & fiabilisation Push                                                                                                         | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| RET1-P1 à RET1-P4  | Rétention online, guides tactiques, visuels 17 règles & cohérence 35–72                                                                                | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| ENDGAME-SPLASH-3S  | Délais/illumination fin de partie & splash 3 s                                                                                                         | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| ARENA-EDIT-PSEUDO  | Modification & mise à jour du pseudo/avatar en ligne                                                                                                   | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| ANDROID-CAP8       | Version Android Capacitor 8, FCM HTTP v1, App Links & Store (ADR 0012)                                                                                 | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| DAILY-CHALLENGE-1  | Défi du jour (`#/daily`), 120 puzzles, série, push & E2E (ADR 0013)                                                                                    | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| PLAYSTORE-PREP-OPT | Config centralisée (`www.fourandsquare.fr`), AAB signé & checks rapides                                                                                | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| PRIVACY-PUSH-DOM   | `/privacy.html`, RGPD SQL, Edge `push-subscribe`, `fourandsquare.fr` & splash                                                                          | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| FIX-GLOBAL-12      | Niv. 30/35 & 30–72, scroll/modales carte, UI/fontes, `/privacy-en.html`, Android bar & Vitest                                                          | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| FIX-GOLD-X2        | Info & décompte visuel ×2 des carrés sur point doré (NewRule, LevelModal, plateau, jauge HUD)                                                          | Validé  | [r2-plus.md](history/r2-plus.md)                                                |
| L0-SOCLE           | Socle technique : drapeaux, module `cosmetics`, `persistBeforeAnimate`, palette fête, 7 i18n, 19 events                                                | Validé  | [lots.md](history/lots.md)                                                      |
| L1-MOTIFS          | Étoiles redéfinies (3 slots cumulatifs), 8 motifs `game-core`, économie v3, module `motifs` & `#/carnet`                                               | Validé  | [lots.md](history/lots.md)                                                      |
| L2-SANCTUAIRES     | Pierres d'angle, 8 monuments (48 SVG, 40 cosmétiques, 6 MP3), carte, `#/sanctuary/:id` & séquence `build`                                              | Validé  | [lots.md](history/lots.md)                                                      |
| L3-DECOUVERTE      | Parcours de découverte (`fourandsquare:discovery:v1`), 3 poses mascotte, carillon MP3, carte/niveaux                                                   | Validé  | [lots.md](history/lots.md)                                                      |
| L4-DEFI-PLUS       | Défi du jour enrichi (`dailyPlus`, schéma v2, +1/+2 pierres, gel de série 7j/max 2, flamme header & page série)                                        | Validé  | [lots.md](history/lots.md)                                                      |
| L5-TERRAINS        | Tailles de carrés (`squareSizes`), grilles rectangulaires (≤ 10×9), ch. 3/6/8, Salon v2, `TerrainCarousel` & Arène                                     | Validé  | [lots.md](history/lots.md)                                                      |
| TOOL-GRAPHIFY-TEST | Installation CLI Graphify (règle update post-commit) + optimisations tests/tokens (`check:fast`, `e2e:smoke`, caches)                                  | Validé  | `904ac72`                                                                       |
| L5-TERRAINS-POLISH | TerrainCarousel gaming compact, retrait presets 5×5/6×6, migration SQL `grid_size=9` et propagation Amical/Arène/Salon                                 | Validé  | `dba3ad3`                                                                       |
| UX-PERF-POLISH     | Fluidité routage/transitions, skip build tooltip + stopPropagation, apparition simultanée pièces/pierres, Défi du jour compact                         | Validé  | `837e3e9`                                                                       |
| L6-COMPTE          | Compte invisible (`signInAnonymously`), sauvegarde en ligne (`player_saves`), liaison Google (`linkIdentity`), rappels & ADR 0014                      | Validé  | `21f2ed6`, `05afa84`                                                            |
| L7-LIGUE           | Ligue hebdomadaire en divisions (SQL + RLS + `pg_cron`, Edge `league-submit` & `send-push`, `game-core`, `modules/league`, UI)                         | Validé  | [lots.md](history/lots.md)                                                      |
| PRE-STORE-POLISH   | Sanctuaires sans débordement + surplus, Défi 1 pierre (3★), pavés Carte + Tours, Paramètres épurés, Custom Tab OAuth & ADR 0015                        | Validé  | `22259f2` · [playstore-readiness.md](playstore-readiness.md)                    |
| DAILY-LB-OAUTH     | Auth Google uniquement (`ACCOUNT_ANONYMOUS_ENABLED=false`), classement mondial Défi du jour (`player_identity`), fix Ligue (`500`/CORS) & design Carte | Validé  | `07b51e1` · [ADR 0016](adr/0016-daily-leaderboard-google-auth-and-league-ux.md) |
| L9-COSMETICS-UX    | Classement Défi ouvert + backfill, messages Ligue neutres, scroll début de page hors Carte et Profil/Cosmétiques Lot 9 (`#/profile`)                   | Validé  | `e79639e` · [ADR 0016](adr/0016-daily-leaderboard-google-auth-and-league-ux.md) |
| L9-GAMING-VISUALS  | Refonte gaming `#/profile` + `DailyResultStats`, et rendu global des cosmétiques (Ligue, Défi, Arène, Header XP, `BoardCanvas` & `MascotAvatar`)       | Validé  | [ADR 0016](adr/0016-daily-leaderboard-google-auth-and-league-ux.md)             |

## Questions ouvertes

- Lot 7 `TODO(spec)` : `TODO_SPEC_LEAGUE_SCORING_SCALE` (barème après 2 semaines de mesure), `TODO_SPEC_LEAGUE_SMALL_GROUP_PROMOTION_POINTS = 100` (seuil petits groupes `< 8`), `TODO_SPEC_LEAGUE_TOP3_COINS = [150, 100, 60]` et `TODO_SPEC_LEAGUE_HOURLY_CAPS` (`150 pts / 30 events/h`).

- Lot 6 `TODO(spec)` : `TODO_SPEC_ANON_CAPTCHA_PROVIDER` (fournisseur de captcha invisible Turnstile/hCaptcha si les comptes anonymes sont réactivés ; actuellement `ACCOUNT_ANONYMOUS_ENABLED = false`, Google uniquement, ADR 0016).
- Lot 5 `TODO(spec)` : `TODO_SPEC_TILTED_SQUARE_SIZES` (carrés penchés avec `min > 1`), `TODO_SPEC_LOT5_REPLACED_LEVELS` (`[14, 20, 44, 51, 63, 67]` sur ch. 3/6/8) et `TODO_SPEC_TERRAIN_DURATION_MINUTES` (durées indicatives des terrains en ligne).
- Seuil de faisabilité en simulation pour l'attribution des motifs (`TODO_SPEC_MOTIF_SIM_MIN_RATE = 0.6` dans `game-core/src/config/constants.ts`) : à confirmer.
- Coffres série Défi du jour (`TODO(spec)` dans `dailyConfig.ts`) : valider le contenu exact 3j / 7j / 14j (`150 + 1 hint`, `300 + 2 undo`, `600 + 2 lock`).
- Portails Chapitres 2 (`9 étoiles` / `500 pièces`) et 3 (`20 étoiles` / `800 pièces`) : seuils provisoires (`TODO(spec)`).
- Noms des chapitres et des niveaux 13 à 22 : textes provisoires i18n fr/en à relire par l'utilisateur.
- Licences, sources et modifications des 4 sons (`dialog-open.mp3`, `level-click.mp3`, `victory-modal.mp3`, `star.mp3`) : à renseigner dans `docs/ASSETS.md`.
- Mode Arène `TODO(spec)` (`arena/config.ts`, ADR 0008) & Feedback In-App Review (`TODO_SPEC_P10_STORE_REVIEW`, ADR 0009).

## Incidents

- 22 octobre 2026 : coupure de courant pendant P8b, conversation Antigravity perdue. Reprise par audit du dépôt.

## Commandes utiles

```
pnpm --filter mobile dev | pnpm check | pnpm e2e | pnpm --filter game-core sim | pnpm --filter game-core levels:report
```
