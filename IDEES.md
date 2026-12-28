# Idées pour la prochaine version

Rien de tout cela n'est encore dans l'application. Les budgets et les délais sont des repères à ajuster.

## 1. Trophées

| Famille | Bronze | Argent | Or |
|---|---|---|---|
| Régularité (jours de suite) | 3 | 7 | 28 |
| Voyageur (lieux aimés) | 10 | 50 | 100 |
| Lecteur (éditions finies) | 5 | 30 | 100 |
| Rigolo (chutes révélées) | 25 | 100 | 300 |

- 2 ou 3 trophées secrets (édition de Noël, lieux aimés dans 10 pays…)
- Trophée « Globe-trotteur » : débloqué quand un voyage est marqué comme fait
- Un joker par semaine : un jour raté ne casse pas la série
- Un trophée gagné reste gagné, même si un « J'aime » est retiré
- Page « Mes trophées » avec barres de progression et petite animation au déblocage
- Pas de classement entre amis au début (il faudrait des comptes)
- À prévoir dans le code : noter les jours de connexion (absents aujourd'hui) et ajouter un vrai compteur de blagues (seules les 600 dernières sont gardées)

**Design des trophées**

- Face de cube à 9 cases, en bronze, argent ou or
- Symbole au centre : flamme (Régularité), globe (Voyageur), journal (Lecteur), visage qui rit (Rigolo)
- Trophées uniques, toujours en or : valise (Globe-trotteur), cadeau (édition de Noël), carte du monde (10 pays)
- Trophée secret pas encore trouvé : point d'interrogation gris
- Le symbole reste le même en bronze, argent et or : seule la couleur des cases change
- Dessins Fluent 3D, comme pour les blagues : 1f525, 1f30d, 1f4f0, 1f602, 1f9f3, 1f381, 1f5fa-fe0f, 2753
- Grisé au départ, puis les cases s'allument selon la progression

## 2. Bon plan voyage

Une fiche par semaine, le jeudi, préparée par une tâche programmée à part.

**Rotation** : week-end, semaine, week-end, 10 jours. Un grand voyage (2 à 3 semaines) s'ajoute aux moments clés.

**Quand proposer**

Principe : proposer assez tôt pour poser ses congés, puis réserver au bon moment.

| Voyage | À proposer avant le départ |
|---|---|
| Week-end | 4 à 8 semaines |
| Semaine | 2 à 3 mois |
| 10 jours | 3 à 4 mois |
| Grand voyage | 5 à 7 mois |

| Exemple de grand voyage | Départ | À proposer |
|---|---|---|
| Japon, cerisiers | fin mars, début avril | septembre, octobre |
| Islande | été | janvier, février |
| Laponie, aurores | hiver | juillet, août |
| Vietnam ou Thaïlande | janvier, février | juillet, août |

- Chaque fiche affiche trois repères : « Pose tes congés avant… », « Réserve vers… », « Pars entre… »
- Rappel dans l'édition quand arrive le moment de réserver
- Vacances scolaires : zone A ; indiquer aussi la semaine moins chère juste avant ou après
- Jours fériés : signaler les ponts qui économisent des congés

**Départs** : Lyon en premier, puis Paris et Genève. Comparer le coût total depuis la Haute-Loire (trajet jusqu'à l'aéroport, parking, nuit éventuelle). Garder des week-ends en train ou en voiture.

**Contenu de la fiche**

- Destination, durée, budget total par personne
- Meilleures périodes, bien visibles en haut de la fiche (voir ci-dessous)
- Pourquoi c'est un bon plan
- Transport, avec prix constaté
- 2 ou 3 logements, avec fourchette par nuit
- 3 à 5 excursions, dont une gratuite
- Une spécialité et le prix d'un repas moyen
- Programme jour par jour ou par étapes
- L'astuce qui fait économiser, le piège à éviter
- Papiers, monnaie, liens officiels

**Meilleures périodes**

- Des dates précises (« du 20 mars au 10 avril »), pas seulement une saison
- Idéal : météo et intérêt du lieu au mieux
- Bon compromis : moins de monde et moins cher
- À éviter : fortes pluies, chaleur extrême, foule, fermetures, avec la raison
- Par région quand le climat change d'un bout à l'autre du pays
- Événements à viser (floraison, aurores, fêtes), en précisant si la date varie chaque année
- Dates vérifiées sur une source fiable (office de tourisme, service météo)

**Budgets visés, tout compris** : week-end 200 €, semaine 500 €, 10 jours 800 €, grand voyage 1 500 à 2 000 €.

**Règle sur les prix** : « à partir de… » avec la date du relevé, jamais un prix non vérifié.

**Bouton « Ça me tente »**

- Rappelle les deux dates (congés, puis réservation), seulement pour les voyages choisis
- Le plus simple : un rappel affiché à l'ouverture de l'appli, les choix restant sur le téléphone
- En notification : il faudrait que le serveur retienne les voyages choisis, donc à décider
- Bouton « Voyage fait » ensuite, qui débloque le trophée « Globe-trotteur »

**Lien avec le carnet** : piocher dans les lieux proposés et afficher « Tu avais aimé cet endroit ! ».

## 3. Petites améliorations

- Android : dans le navigateur d'une autre appli, conseiller Chrome au lieu de Safari
- Bouton « Sauvegarder / restaurer » pour changer de téléphone sans perdre ses données

## 4. Astuce voyage

Deux phrases, les six jours sans bon plan. Sources officielles pour les papiers, la santé et les droits.

| Jour | Thème |
|---|---|
| Lundi | Payer moins cher |
| Mardi | Bagages |
| Mercredi | Papiers, santé, assurance |
| Jeudi | Pas d'astuce : c'est le jour du bon plan voyage |
| Vendredi | Escapade près de la Haute-Loire |
| Samedi | Sur place |
| Dimanche | Voyager autrement |

## 5. Fenêtre « Rubrik'Hub évolue ! »

- S'affiche aux 2 premières ouvertures après une mise à jour, avec 4 nouveautés maximum
- Deux boutons : « Voir toutes les nouveautés » (patch note dans l'appli) et « C'est parti ! »
- Ne revient pas si le patch note a été ouvert
- Rien pour une première installation, ni pour un correctif
- Patch notes toujours accessibles dans Paramètres, « Historique des mises à jour »

## 6. Étiquette « NOUVEAU »

- Rouge, texte blanc, à droite de la case
- Visible 7 jours à partir de la première ouverture de la version, sur chaque téléphone
- Bon plan voyage : visible pendant ses 2 premières parutions
- Aussi sur « Mes trophées »
- Rien pour une première installation

## 7. Mode sombre (dans la 1.1)

- Réglage « Apparence » à trois choix : Automatique (suit le téléphone), Clair, Sombre
- Trois styles sombres au choix :
  - A. Cube lumineux : fond noir, cadre du cube jaune, cases sombres
  - B. Nuit douce : noir et gris, jaune seulement sur la date et l'onglet actif
  - C. Jaune tamisé : fond brun doré, cases brun foncé, textes crème
- Le choix du style apparaît avec Automatique ou Sombre, avec un petit aperçu de chacun
- Le choix reste sur le téléphone et fait partie de la sauvegarde
- Écrans à revoir : accueil, articles, carnet, blagues, calendrier, trophées, fenêtres, schémas d'installation

| Style | Fond | Cube | Cases | Texte | Pastille de la date |
|---|---|---|---|---|---|
| A | #111111 | #F9D74F | #1E1E1E | #FFFFFF | #111111, texte jaune |
| B | #151515 | #000000 | #2A2A2A | #F5F2E8 | #F9D74F |
| C | #4A3C0A | #15120A | #2C2512 | #FBF0C4 | #E3BE3A |

## 8. Page « Paramètres » (dans la 1.1)

- Accès : roue crantée en haut à droite de l'accueil
- Apparence : Automatique, Clair ou Sombre, puis les trois styles sombres A, B et C en aperçu ; le changement s'applique tout de suite
- Notifications du matin
- Sauvegarder / restaurer
- Partager l'appli, comment installer l'app (aussi gardés en bas de l'accueil)
- Historique des mises à jour (patch notes) et numéro de version
- Bas de l'accueil : partager et installer restent ; « M'avertir chaque matin » disparaît une fois activé

## 9. Heures des notifications (dans la 1.1)

- Matin : dès la parution (vers 10h), de 11h à 17h, ou désactivée. À partir de 11h, rien si l'édition du jour a déjà été ouverte.
- Soir : désactivé au départ, de 18h à 22h. Part seulement si l'appli n'a pas été ouverte de la journée.
- Série en cours (2 jours ou plus), joker déjà utilisé : « Ta série de X jours s'arrête ce soir ! »
- Série en cours, joker disponible : « Ta série de X jours t'attend »
- Pas de série : « Tu te souviens de nous ? » après 3 jours d'absence, puis une semaine plus tard, puis plus rien

## 10. Mon radar (en pause, pour une prochaine version)

- Retiré avec la 1.02 (28 décembre 2026). Pour le remettre : vider `PAUSE` dans `index.html` et compléter les consignes du matin. Raison : ses thèmes suivaient les goûts d'une seule personne
- À réfléchir : comment l'adapter à chaque lecteur, par exemple avec des thèmes à choisir dans Paramètres
