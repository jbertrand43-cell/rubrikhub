# Lancement de la 1.1 (mercredi 6 janvier 2027 au soir)

La version en préparation est dans `test/`. L'appli officielle reste en 1.0 jusqu'au lancement.

## À faire le jour J

1. Copier `test/index.html` sur `index.html` (même fichier : il reconnaît tout seul le dossier `test/`). Vérifier que `meta version` est plus grand que celui en ligne et que `meta numero` vaut `1.1`.
2. Dans `MISES-A-JOUR.md`, remplacer « 1.1 (en préparation, pas encore disponible) » par « 1.1 (6 janvier 2027) ».
3. Compléter les consignes de l'édition du matin (voir ci-dessous) et créer la préparation du bon plan, le mercredi soir.
   Le serveur de notifications est déjà à jour (28 décembre 2026) : rien à y changer le jour J. `test/sw.js` est une copie de `sw.js`, la racine garde le sien.
4. Préparer le premier bon plan, publié le jeudi 7 janvier.

`BONPLAN_NEUF` dans le code = date de la 2e parution du bon plan (14 janvier 2027). À décaler si le lancement bouge.

`test/confidentialite.html` et `test/polices/` vont aussi à la racine, aux deux adresses (dans le dépôt public, la page remplace celle du 28 décembre 2026).

## Nouveaux contenus d'une édition

- `k` « astuce », `rub` « Astuce voyage », id `<date>-astuce` : tous les jours sauf le jeudi, 2 phrases courtes. Lundi payer moins cher, mardi bagages, mercredi papiers, santé et assurance (source officielle), vendredi escapade près de la Haute-Loire, samedi sur place, dimanche voyager autrement.
- `k` « bonplan », `rub` « Bon plan voyage » : le jeudi. Copier le contenu de `bonsplans/<date>.json`. Modèle complet : `bonplan` dans `test/essais.json`. Dates `du`, `au` (dates conseillées), `conges`, `reserver` et `releve` au format AAAA-MM-JJ. `programme` : pour un programme jour par jour, un jour par ligne, nommé « Vendredi » ou « Jour 1 » (l'appli le cale sur les dates choisies). `lieux` : identifiants de `voyages.json` situés dans la destination.
- Pas de radar : la rubrique est en pause depuis la 1.02 (28 décembre 2026), ne pas la remettre dans les consignes du matin.

Ces contenus ne doivent pas arriver dans `editions/` avant le lancement : la 1.0 les afficherait mal.

## Adresse principale : https://rubrikhub.github.io/

Depuis le 28 décembre 2026, c'est l'adresse à partager et à mettre à jour en premier. L'adresse d'origine reste en ligne pour ses lecteurs actuels.

Dépôt `rubrikhub/rubrikhub.github.io` (depuis le 28 décembre 2026) : une copie de l'appli, sans `outils/`, `serveur/`, `test/` ni historique. À mettre à jour à chaque nouvelle version, en même temps que l'appli d'origine.

- Copier : `index.html`, `sw.js`, `manifest.webmanifest`, `serveur.json`, `blagues.json`, `voyages.json`, `editions/`, `dessins/`, les icônes.
- Dans son `index.html`, remplacer l'adresse du calendrier par `repos/rubrikhub/rubrikhub.github.io/contents`.
- N'y écrire ni l'adresse ni le nom du dépôt d'origine.
- Les éditions sont copiées chaque matin par la même tâche.
