# Préparation Google Play Store — FourAndSquare

## Informations de fiche

- **Package / Application ID :** `com.fourandsquare.game`
- **Titre :** FourAndSquare
- **Catégorie :** Jeux > Stratégie / Réflexion (Puzzle)
- **Politique de confidentialité (URL publique sans compte) :** `https://fourandsquare.fr/privacy.html` (accessible directement hors Service Worker et depuis _Paramètres > Politique de confidentialité_ ; route interne `#/privacy` conservée).

## Formulaire « Sécurité des données » (Data Safety)

### Vue d'ensemble

- **L'application collecte-t-elle ou partage-t-elle des données utilisateur requises ?** **Oui** (données techniques / pseudonymes uniquement si l'utilisateur joue en ligne ou active les notifications).
- **Toutes les données collectées par votre application sont-elles chiffrées en transit ?** **Oui** (HTTPS / TLS vers Supabase et Firebase Cloud Messaging).
- **Proposez-vous un moyen permettant aux utilisateurs de demander la suppression de leurs données ?** **Oui**, via l'e-mail indiqué dans la politique de confidentialité (`don6ordy@gmail.com`, centralisé via `SUPPORT_EMAIL` dans `appConfig.ts` / `VITE_SUPPORT_EMAIL`) et la désactivation locale (notifications & opt-out analytics) dans les Paramètres.
- **Aucune création de compte obligatoire.**

### Types de données à déclarer

| Catégorie Play Console                      | Donnée concrète                                                                   | Collectée | Partagée               | Obligatoire / Facultative                                    | Finalités                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------- | --------- | ---------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ |
| **Identifiants d'appareil ou autres**       | `device_id` aléatoire (`fas_push_device_id`)                                      | Oui       | Non                    | Collectée automatiquement (désactivable pour analytics)      | Fonctionnement de l'app (transfert de sauvegarde, avis), Analytics |
| **Interactions avec l'application**         | Événements de jeu (`analytics_events` : progression, mode, `platform`, `acq_src`) | Oui       | Non                    | Facultative (opt-out dans Paramètres)                        | Analytics (équilibrage et rétention)                               |
| **Informations personnelles > Nom / Autre** | Pseudonyme et avatar Arène (`arena_players`)                                      | Oui       | Non                    | Facultative (uniquement si le joueur ouvre le mode En ligne) | Fonctionnement de l'app (duels multijoueurs)                       |
| **Notifications / Identifiants push**       | Jeton FCM (`push_subscriptions`)                                                  | Oui       | Non (acheminé via FCM) | Facultative (opt-in explicite après niveau 1)                | Fonctionnement de l'app (rappels demandés par le joueur)           |

> **Aucune collecte :** localisation, contacts, photos/fichiers, historique financier, données de santé, SDK publicitaire.

## Déclarations de conformité

- **Publicités :** **Non**, l'application ne contient actuellement aucune publicité (pas d'AdMob ni de SDK tiers publicitaire).
- **Achats intégrés (IAP) :** **Non** (l'économie interne pièces/étoiles est 100 % gratuite et gagnée en jeu).
- **Public cible :** **13 ans et plus** (ou _Tout public sans ciblage spécifique enfants_ — à cocher « Non principalement destiné aux enfants de moins de 13 ans » afin d'éviter les contraintes Families Policy si des liens externes Google Play/WhatsApp sont présents).
- **Classification du contenu (IARC) :**
  - Jeu de stratégie abstrait sans violence, sang, langage grossier, nudité, drogue ni jeu d'argent réel.
  - Interaction entre utilisateurs : duels en ligne par code avec salon et réactions/messages prédéfinis.
  - Classification attendue : **PEGI 3 / Everyone (E)**.

## Test fermé (12 testeurs × 14 jours)

1. Créer un groupe de test fermé sur Google Play Console (minimum **12 testeurs inscrits et actifs pendant 14 jours consécutifs**).
2. Vérifier avant upload du premier AAB :
   - [x] `google-services.json` présent lors du build (`apps/mobile/android/app/google-services.json`).
   - [x] Secret Supabase `FIREBASE_SERVICE_ACCOUNT_JSON` et `VAPID_SUBJECT` configurés.
   - [x] Keystore d’upload configuré (`keystore.properties`) et empreinte SHA-256 d’upload ajoutée à `public/.well-known/assetlinks.json` (ajouter ensuite celle de Play App Signing après 1er upload sur Play Console et déployer sur `fourandsquare.fr`).
   - [x] Adresse e-mail provisoire `don6ordy@gmail.com` renseignée et centralisée dans `appConfig.ts` (`VITE_SUPPORT_EMAIL`).
3. Tester la migration PWA → App avec au moins un testeur utilisant le bandeau sur `pwa_android` et la carte de récupération au premier lancement natif.
