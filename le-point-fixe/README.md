# Le Point Fixe

[Les mathématiques en mouvement](https://regisaolo.github.io/le-point-fixe/) est un projet de mathématiques récréatives en français.

- [Le cercle musical](https://regisaolo.github.io/le-point-fixe/#cercle-musical) fait entendre le théorème des trois distances. Chaque longueur d’arc correspond à une note.
- [Le jeu du chaos](https://regisaolo.github.io/le-point-fixe/#jeu-du-chaos) construit le triangle de Sierpiński par tirages successifs.
- [Les tables en cercle](https://regisaolo.github.io/le-point-fixe/#tables) dessinent les cordes de la multiplication modulo le nombre de points.
- [Le générique](https://regisaolo.github.io/le-point-fixe/#generique) reprend le même rapport de contraction dans la figure et dans les sons.

## Organisation

Ce dossier constitue un site statique autonome. GitHub Pages le sert à partir de la branche `main`. Pour une prévisualisation locale, lancer `python3 -m http.server 8000` dans ce dossier, puis ouvrir <http://localhost:8000/>.

Le contenu et la structure se trouvent dans `index.html`. La mise en page est définie dans `style.css`. Les constructions géométriques se trouvent dans `figures.js`, les commandes, les explications et la synthèse sonore dans `site.js`. Les polices, le logo et la vidéo sont servis depuis `assets/`.

## Identité

Le bleu encre `#18283B`, le givre `#F6F5FF` et l’or champagne `#E4C892` composent la palette. Le rapport des luminances relatives de l’or et du givre vaut environ 0,65. À chaque étape de l’animation, le côté du carré est multiplié par 0,65. La fréquence du son est divisée par ce même nombre.

Les polices Space Grotesk et DM Sans sont distribuées sous [licence SIL Open Font License 1.1](assets/fonts-OFL.txt).
