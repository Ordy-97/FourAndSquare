# Journal de session : FourAndSquare

> Règle : session.md reste sous 150 lignes ; tout détail va dans docs/history/.

## État actuel

- Branche en cours : `feat/android-capacitor`
- Dernier commit : `en cours` (Capacitor 8 Android, FCM, App Links, conformité Store)
- Dernier `pnpm check` : vert (`exit 0`, `10m14s` — `eslint .`, `stylelint`, `typecheck`, Vitest 959 tests, build PWA, 8 décembre 2026)
- Dernier `pnpm e2e` : vert (`23/23` ciblés PWA/web : `adventure`, `analyticsAndInvite`, `friendlyInviteFlow`, `navigationAndI18n`, `pushNotifications`, `saveTransfer`, `settings`, `startupSplash`, 8 décembre 2026)
- Mis à jour le : 8 décembre 2026

## Reprise rapide

`git status` & `git log --oneline -5`, puis `pnpm check` et `pnpm e2e` ; voir « Prochaines étapes » ci-dessous.

## Prochaines étapes

1. Défi du jour (`#/daily`)
2. P10 iOS
3. Validation finale sur téléphone Android 10+ (avec `google-services.json` & Play App Signing)

## Historique condensé

Index complet dans [history/README.md](history/README.md) et décisions détaillées dans [history/decisions.md](history/decisions.md).

| ID                                                               | Titre                                                                      | Statut      | Détail                           |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------- | -------------------------------- |
| P1                                                               | Socle monorepo et outillage                                                | Validé      | [r1.md](history/r1.md)           |
| P2, P2b                                                          | Moteur de règles game-core                                                 | Validé      | [r1.md](history/r1.md)           |
| P3, P3b                                                          | IA 8 paliers, tournoi et perf                                              | Validé      | [r1.md](history/r1.md)           |
| P4, P4b                                                          | Thème MUI, navigation, i18n et polices                                     | Validé      | [r1.md](history/r1.md)           |
| P5                                                               | Stockage local et économie                                                 | Validé      | [r1.md](history/r1.md)           |
| P6a à ter                                                        | Plateau Canvas, saisie et dimensionnement                                  | Validé      | [r1.md](history/r1.md)           |
| P6b, P6c                                                         | Session, effets, audio et Playwright                                       | Validé      | [r1.md](history/r1.md)           |
| P6d                                                              | Acteur humain/IA et chrono visible                                         | Validé      | [r1.md](history/r1.md)           |
| Correctif assets                                                 | Licences des sons dans docs/ASSETS.md                                      | À confirmer | [r1.md](history/r1.md)           |
| P7, P7b                                                          | Mode Aventure, Map et fiche de niveau                                      | Validé      | [r1.md](history/r1.md)           |
| P8a                                                              | Tutoriel gamifié et getHint                                                | Validé      | [r1.md](history/r1.md)           |
| P8b                                                              | Boucle Aventure et progression                                             | Validé      | [r1.md](history/r1.md)           |
| Retours tests Aventure                                           | 9 correctifs boucle, UI et scroll carte                                    | Validé      | [r1.md](history/r1.md)           |
| Refonte barre d'état                                             | Barre d'état en capsules responsive                                        | Validé      | [r1.md](history/r1.md)           |
| P8c                                                              | Séquence de fin de partie animée                                           | Validé      | [r1.md](history/r1.md)           |
| Améliorations animations & audio                                 | Transitions modales, entrées grille et 4 sons                              | Validé      | [r1.md](history/r1.md)           |
| Correctifs audio (superposition & 1er clic)                      | Déverrouillage 1er clic et séquencement audio                              | Validé      | [r1.md](history/r1.md)           |
| Durcissement post-P8c                                            | Entrées 450 ms, sons kebab-case et perfs 9x9                               | Validé      | [r1.md](history/r1.md)           |
| Peaufinage Aventure                                              | Indicateur combo canvas et finitions                                       | Validé      | [r1.md](history/r1.md)           |
| Garde-fous Level Design                                          | Étoiles généralisées et validations                                        | Validé      | [r1.md](history/r1.md)           |
| Refonte Chapitre 2 & Chapitre 3                                  | Refonte niveaux et calibration Ch. 2–3                                     | Validé      | [r1.md](history/r1.md)           |
| Régulation adaptative, stats locales, fourchette & calibration   | Régulation adaptative et télémétrie locale                                 | Validé      | [r1.md](history/r1.md)           |
| Recalibration Chapitre 3                                         | Recalibration des niveaux du Chapitre 3                                    | Validé      | [r1.md](history/r1.md)           |
| Calibration 3 profils, pacing 1-12, régulation précoce & étoiles | Profil novice et calibration pacing 1–12                                   | Validé      | [r1.md](history/r1.md)           |
| Correctif i18n & Navigation                                      | Correction interpolations et navigation                                    | Validé      | [r1.md](history/r1.md)           |
| Correctif objectif '0 carré' (Niveau 11)                         | Correction libellé objectif Niveau 11                                      | Validé      | [r1.md](history/r1.md)           |
| Lisibilité des carrés empilés & propriété des cases unitaires    | Propriété des cases unitaires et rendu                                     | Validé      | [r1.md](history/r1.md)           |
| Refonte difficulté IA Aventure (iaLevel >= 3)                    | Plancher IA Aventure iaLevel >= 3                                          | Validé      | [r1.md](history/r1.md)           |
| Enchaînement fin de partie & Fiche d'objectif                    | Enchaînement résultat et fiche d'objectif                                  | Validé      | [r1.md](history/r1.md)           |
| Correctifs Map scroll & Rejeu ancien niveau                      | Résolution conflit scroll carte et rejeu                                   | Validé      | [r1.md](history/r1.md)           |
| Rythme modale & Scroll depuis l'état précédent                   | Rythme ouverture et restauration scroll                                    | Validé      | [r1.md](history/r1.md)           |
| Propagation iaLevel & aiStyle en mode Aventure                   | Transmission iaLevel/aiStyle en session                                    | Validé      | [r1.md](history/r1.md)           |
| Ajustements Aventure (6 points)                                  | 6 ajustements de progression Aventure                                      | Validé      | [r1.md](history/r1.md)           |
| P9                                                               | Salon libre (modules/salon)                                                | Validé      | [r1.md](history/r1.md)           |
| Product Tour interactif                                          | Walkthrough Driver.js découplé                                             | Validé      | [r1.md](history/r1.md)           |
| Page Paramètres (`modules/settings`)                             | Écran Paramètres complet                                                   | Validé      | [r1.md](history/r1.md)           |
| Correctifs Settings & Aventure (5 retours)                       | Persistance réglages et 5 retours Aventure                                 | Validé      | [r1.md](history/r1.md)           |
| Correctif audio & vibrations (pipeline & réactivité)             | Pipeline Web Audio et réactivité haptique                                  | Validé      | [r1.md](history/r1.md)           |
| Décors de courbes, dégradé N-1 & flèches d'ancre                 | 8 décors Lottie et flèches d'ancre carte                                   | Validé      | [r1.md](history/r1.md)           |
| 68                                                               | Refonte HUD scores joueurs salon                                           | Validé      | [r1.md](history/r1.md)           |
| 69                                                               | Ajustements HUD scores salon et compacité                                  | Validé      | [r1.md](history/r1.md)           |
| 70                                                               | Régénération vie 5 min et seuil Arène Ch. 2                                | Validé      | [r1.md](history/r1.md)           |
| 71                                                               | Masquage Saison et Boutique en R1                                          | Validé      | [r1.md](history/r1.md)           |
| 72                                                               | Rendu niveaux Vercel, dev toggle Arène et logo                             | Validé      | [r1.md](history/r1.md)           |
| 73                                                               | OpenGraph, PWA Service Worker et tactile                                   | Validé      | [r1.md](history/r1.md)           |
| 74                                                               | Safe area iOS, sidebar et bannière PWA                                     | Validé      | [r1.md](history/r1.md)           |
| 75                                                               | Décollement CTA et tokens safe-area                                        | Validé      | [r1.md](history/r1.md)           |
| 76                                                               | Socle modales gaming (@fourandsquare/ui)                                   | Validé      | [r1.md](history/r1.md)           |
| 77                                                               | Refonte gaming LevelModal et VictoryModal                                  | Validé      | [r1.md](history/r1.md)           |
| 78                                                               | Refonte DefeatModal, ArenaUnlockModal et étoiles                           | Validé      | [r1.md](history/r1.md)           |
| 79                                                               | Scroll auto niveau suivant et navigation Arène                             | Validé      | [r1.md](history/r1.md)           |
| 80                                                               | Bandeau fin d'aventure ComingSoonBanner                                    | Validé      | [r1.md](history/r1.md)           |
| 81                                                               | Invitation PWA au 1er lancement                                            | Validé      | [r1.md](history/r1.md)           |
| 82                                                               | Mesure dynamique BottomNavBar pour CTA                                     | Validé      | [r1.md](history/r1.md)           |
| 83                                                               | Analytics maison Supabase                                                  | Validé      | [r1.md](history/r1.md)           |
| 84                                                               | Migrations analytics Supabase et RLS                                       | Validé      | [r1.md](history/r1.md)           |
| 85                                                               | Callback Ref BottomNavBar et variables CSS                                 | Validé      | [r1.md](history/r1.md)           |
| 86                                                               | Anti-rebond et micro-batch requêtes Supabase                               | Validé      | [r1.md](history/r1.md)           |
| 87                                                               | Système notifications Web Push bout en bout                                | Validé      | [r1.md](history/r1.md)           |
| 88                                                               | Bouton test Push, sync souscriptions et RLS                                | Validé      | [r1.md](history/r1.md)           |
| 89                                                               | Modale PWA 1er lancement et wording fluidité                               | Validé      | [r1.md](history/r1.md)           |
| 90                                                               | Documentation état des 22 niveaux Aventure                                 | Validé      | [r1.md](history/r1.md)           |
| 91                                                               | P10 : Capacitor Android/iOS et validation                                  | À faire     | [r1.md](history/r1.md)           |
| R2-1                                                             | Schéma niveau v2 et validateur                                             | Validé      | [r2.md](history/r2.md)           |
| R2-2                                                             | Économie v2 et inventaire consommables                                     | Validé      | [r2.md](history/r2.md)           |
| R2-3                                                             | Boutique « Le Comptoir » et catalogue                                      | Validé      | [r2.md](history/r2.md)           |
| R2-4                                                             | Moteur bonus game-core (5 commandes)                                       | Validé      | [r2.md](history/r2.md)           |
| R2-5                                                             | Bonus en jeu : équipement, barre et filet                                  | Validé      | [r2.md](history/r2.md)           |
| R2-6                                                             | Chapitre 4 : Point doré, Capture (23–32)                                   | Validé      | [r2.md](history/r2.md)           |
| R2-7                                                             | Chapitre 5 : Givre, Verrou (33–42)                                         | Validé      | [r2.md](history/r2.md)           |
| R2-8                                                             | Chapitre 6 : Marée, Survie, Rejeu (43–52)                                  | Validé      | [r2.md](history/r2.md)           |
| R2-9                                                             | Chapitre 7 : Pierres communes, forme (53–62)                               | Validé      | [r2.md](history/r2.md)           |
| R2-10                                                            | Chapitre 8 : Boss à phases, épreuve pure (63–72)                           | Validé      | [r2.md](history/r2.md)           |
| R2-11                                                            | Recette et calibration globales (1–72)                                     | Validé      | [r2.md](history/r2.md)           |
| R2-12                                                            | Décors Lottie Ch. 4–8 et accès continu carte                               | Validé      | [r2.md](history/r2.md)           |
| R2-13                                                            | Correctifs UI carte, portail et barre d'état                               | Validé      | [r2.md](history/r2.md)           |
| R2-14                                                            | Affichage progressif chapitres et nuages                                   | Validé      | [r2.md](history/r2.md)           |
| R2-15                                                            | Déverrouillage Boutique au niveau 18                                       | Validé      | [r2.md](history/r2.md)           |
| Arène-1                                                          | Mode Arène « Contre un ami » bout en bout                                  | Validé      | [r2-plus.md](history/r2-plus.md) |
| Arène-2                                                          | Gamification parcours Arène et HUD                                         | Validé      | [r2-plus.md](history/r2-plus.md) |
| Arène-3                                                          | 7 améliorations UX/UI Mode Arène                                           | Validé      | [r2-plus.md](history/r2-plus.md) |
| Arène-4                                                          | Déblocage Arène fin Chapitre 3                                             | Validé      | [r2-plus.md](history/r2-plus.md) |
| Notifs-1                                                         | Refonte notifications Web Push Duolingo                                    | Validé      | [r2-plus.md](history/r2-plus.md) |
| DarkMode-1                                                       | Dark mode complet (`system`/`light`/`dark`)                                | Validé      | [r2-plus.md](history/r2-plus.md) |
| Doc-CdC-1                                                        | Cahier des charges complet v2.0 (MD + PDF)                                 | Validé      | [r2-plus.md](history/r2-plus.md) |
| HYG-1                                                            | Hygiène dépôt, E2E Arène x3 et session.md                                  | Validé      | [r2-plus.md](history/r2-plus.md) |
| FB-1                                                             | Avis et feedback joueur (PWA prête natif, ADR 0009)                        | Validé      | [r2-plus.md](history/r2-plus.md) |
| PWA-SAVE-1                                                       | Transfert de progression PWA (ADR 0010)                                    | Validé      | [r2-plus.md](history/r2-plus.md) |
| AN-RET-1                                                         | Analytics rétention/acquisition, Invite & UI compacte                      | Validé      | [r2-plus.md](history/r2-plus.md) |
| FIX-LIVES                                                        | CTA actif Salon libre quand vies = 0                                       | Validé      | [r2-plus.md](history/r2-plus.md) |
| ONB-1                                                            | Onboarding par l'action, IA visible & stratégie                            | Validé      | [r2-plus.md](history/r2-plus.md) |
| FIX-TRANSFER-PUSH                                                | Déploiement save-transfer & fiabilisation Push                             | Validé      | [r2-plus.md](history/r2-plus.md) |
| RET1-P1                                                          | Latence mode en ligne (optimiste + broadcast)                              | Validé      | [r2-plus.md](history/r2-plus.md) |
| RET1-P2                                                          | En ligne : Amical ouvert, nav, paliers, invitation & UI gaming             | Validé      | [r2-plus.md](history/r2-plus.md) |
| RET1-P3                                                          | Compréhension du jeu : mascotte coach, niv. 1/5, NewRuleSheet & libellés   | Validé      | [r2-plus.md](history/r2-plus.md) |
| RET1-P4                                                          | Game feel, visuels 17 règles, pause timers, seuil niv. 2 & cohérence 35–72 | Validé      | [r2-plus.md](history/r2-plus.md) |
| ENDGAME-SPLASH-3S                                                | Délais/illumination fin de partie (Aventure, Salon, Arène) & splash 3 s    | Validé      | [r2-plus.md](history/r2-plus.md) |
| ARENA-EDIT-PSEUDO                                                | Modification & mise à jour du pseudo/avatar en ligne                       | Validé      | [r2-plus.md](history/r2-plus.md) |
| ANDROID-CAP8                                                     | Version Android Capacitor 8, FCM HTTP v1, App Links & Store (ADR 0012)     | Validé      | [r2-plus.md](history/r2-plus.md) |

## Questions ouvertes

- Portails Chapitres 2 (`9 étoiles` ou `500 pièces`) et 3 (`20 étoiles` ou `800 pièces`) : seuils provisoires (`TODO(spec)` dans `adventureConfig.ts`).
- Noms des chapitres et des niveaux 13 à 22 : textes provisoires i18n fr/en à relire par l'utilisateur.
- Licences, sources et modifications des 4 sons (`dialog-open.mp3`, `level-click.mp3`, `victory-modal.mp3`, `star.mp3`) : à renseigner dans `docs/ASSETS.md`.
- Pas entre intersections à 360 px CSS réels en 8x8 et 9x9 : valeurs à noter.
- Mode Arène `TODO(spec)` (`arena/config.ts`, ADR 0008) : facteurs XP duel amical (`10 × score` / `5 × score`), options de salon privé (`gridSize`, `turnSeconds`, `targetScore`), et règle du coffre de bienvenue `+400` pièces.
- Feedback joueur `TODO_SPEC_P10_STORE_REVIEW` (`feedback/services/storeReviewPort.ts`, ADR 0009) : choix et branchement du plugin natif In-App Review lors de P10 Capacitor (migration `20261201000000_feedback_entries.sql` appliquée sur Supabase).
- Transfert PWA (ADR 0010) : migration `20261202000000_save_transfers.sql` appliquée et Edge Function `save-transfer` déployée (`--no-verify-jwt`, `ACTIVE`, smoke-test `create`/`redeem` OK) sur Supabase ; validation terrain iPhone / Android à effectuer.
- Analytics rétention (`docs/analytics.md`) : migration `20261202010000_analytics_device_id.sql` appliquée sur Supabase (prête pour déploiement frontend).
- Onboarding (`ONB-1`, ADR 0011) : migration `20261202020000_onboarding_funnel_view.sql` (vue `onboarding_funnel`, `service_role`) appliquée sur Supabase.

## Incidents

- 22 octobre 2026 : coupure de courant pendant P8b, conversation Antigravity perdue. Reprise par audit du dépôt.

## Commandes utiles

```
pnpm --filter mobile dev | pnpm check | pnpm e2e | pnpm --filter game-core sim | pnpm --filter game-core levels:report
```
