# ADR 0015 — Exception temporaire assets vectoriels et audio (Sanctuaires)

- Date : 2026-12-13
- Statut : Accepté (périmètre Lots 2, 3 et 9)

## Contexte

La règle `.agents/rules/ui-design.md` interdit les illustrations et sons générés par IA afin d'éviter un rendu hétérogène ou artificiel. Pour les chantiers Sanctuaires (Lot 2), Découverte (Lot 3) et Récompenses (Lot 9), 48 états de monuments SVG (8 chapitres × 6 états : ruine, 4 paliers, tracé fantôme), des vignettes d'objets cosmétiques et 6 sons calés sur les timings de construction doivent être livrés en phase avec les maquettes.

## Décision

Une exception contrôlée est accordée pour la production assistée des illustrations vectorielles SVG et des bruitages MP3 de ces chantiers, sous contraintes strictes :

1. **Géométrie vectorielle pure** : dessin SVG écrit manuellement/paramétriquement à partir de la géométrie des maquettes (`viewBox="0 0 240 200"`, épaisseur `2 px` / `1,2 px`, bouts arrondis, palette stricte du chapitre + `#EAB308` or + gris pierre `#E7E5E4`/`#A8A29E`, fond transparent, sans dégradé ni flou, < 60 Ko), jamais de bitmap vectorisé.
2. **Contrôle visuel** : vérification planche côte à côte en mode clair et sombre à 120 px et 250 px.
3. **Audio calibré** : MP3 mono 44,1 kHz, 96 kbit/s, < 40 Ko, crête -1 dBFS, documentés dans `docs/sounds.md`.
4. **Traçabilité** : chaque fichier embarqué dans `apps/mobile/src/assets/` est consigné dans `docs/ASSETS.md` (outil, date, licence propre au projet).
