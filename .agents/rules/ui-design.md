---
trigger: always_on
---

# UI / Design : règles non négociables

- Composants : MUI uniquement. Icônes : @mui/icons-material uniquement. Interdit : composant, icône ou illustration générés par IA, emoji comme icône d'interface.
- Thème unique dans app/theme (createTheme, cssVariables activé). Palette issue du bleu exact du logo (primaire) et d'un corail (adversaire), générée avec Material Theme Builder. Typographie : 1 police titre + 1 police texte, via @fontsource (auto-hébergées).
- Personnaliser réellement le thème MUI (typographie, shape, ombres, composants) : le bleu MUI par défaut ne doit pas rester visible.
- SCSS : CSS Modules (_.module.scss), uniquement des variables du thème (var(--mui-_)) et des tokens d'espacement. Stylelint interdit les couleurs hex/rgb/hsl et noms de couleurs hors du fichier de thème.
- Styles en dur limités au strict minimum et justifiés. Pas de style inline sauf valeur dynamique.
- Images : SVG ou WebP, légères. Avatars : DiceBear (génération locale, SVG, hors-ligne), un seul style, licence vérifiée. Illustrations/sons/UI de jeu : Kenney.nl (CC0), unDraw. Chaque asset externe est consigné dans docs/ASSETS.md (source, licence, URL).
- Accessibilité : mode daltonien natif (point plein vs anneau), cibles tactiles >= 44 px, contraste vérifié.
- À éviter pour ne pas faire « fait par IA » : dégradés violet-bleu, glassmorphism, ombres floues partout, cartes arrondies uniformes, copy générique. Direction : interface épurée, contrastée, grille = 70 % de l'écran de jeu.
