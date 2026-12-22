# Qadirin · Revue de livraison locale

[Galerie comparative](../output/playwright/qadirin/index.html) · [Captures et preuves](../output/playwright/qadirin/) · [Contrôles reproductibles](../output/playwright/qadirin/checks/)

## Parcours livrés

| Page | Résultat |
| --- | --- |
| À propos | Le mot قادرين, le seuil du bureau, quatre scènes de Hiba et une entrée dans la simulation. Les six membres de l’équipe 11 (troisième édition) sont cités par leur nom. Rôles, portraits et citations restent à fournir. |
| Données ouvertes | Un point par fiche de lieu, cinq regroupements et tableau équivalent. Indicateurs dépliables, relations sans pondération, correction documentée de l’agence de Sefrou et catalogue filtrable. |
| Comment ça marche | Maquette isométrique illustrée avec quatre zones actives, commandes textuelles et aperçus du produit. Cette scène 2D évite un troisième moteur WebGL. |
| Pour qui | Quatre portraits de situation avec aperçu au focus, au toucher ou au survol et accès aux services. Les actions de modération sont présentées en démo. |
| Nos engagements | Profil fictif, cinq choix de partage indépendants du compte, aperçu en direct, limites de l’IA et engagements à tester ou mesurer. |
| Droits | Recherche, catégories de besoins, fiches et sources conservées. Cases enregistrées dans le navigateur par procédure et version, effacement, téléchargement texte et impression de la fiche ouverte. |
| Emploi | Six conditions interopérables avec les offres existantes, critère de diplôme, filtre de handicap secondaire, compteur et remise à zéro. Les deux exemples de bureau compatibles ouvrent les scénarios correspondants. |
| Connexion et inscription | Formulaire prioritaire, démos repliables, profil local séparé, visuel et texte propres à chaque rôle. |
| Accueil | Titre et identité conservés, accès illustrés au bureau, à la carte et aux données. Lien vers le récit de Hiba. |
| Carte et bureau | Les scènes Three.js restent chargées à la demande. Suspension du rendu hors écran et prévention du chevauchement entre commandes et étiquettes de la carte. |

Le routage par fragment, le logo, les menus, le stockage des profils, les rôles, les règles Supabase, les formulaires et les exportations existants ont été conservés. Aucune migration ni opération de publication effectuée par cette intervention. Des commits externes (`2c642fc`, `3049b01`, `0cd2e65`, `745b811` et suivants) ont été créés et poussés sur `main` pendant le travail, y compris pour des fichiers modifiés ici. Des modifications concomitantes de synthèse vocale ont été préservées. La vérification porte sur la copie locale isolée, sans conclusion sur la version déployée.

## Composants et choix visuels

`ProjectView` partage le fil d’Ariane et la suite du parcours. `About`, `Actors`, `Commitments`, `SourcesView` et `Constellation` sont chargés par route. Les écrans existants restent dans `LandingView`, `LoginView`, `RightsGuideView`, `OffersAndConcoursView`, `OfferSheet`, `WorkplaceAccessibility` et `JobAdapterView`. Le style étend les variables de `index.css` et `talent.css` avec `editorial.css`. La mise en page adapte les caractères Plus Jakarta Sans et Alexandria, les espacements logiques et les contrôles aux langues FR, AR et EN.

Les images de `public/media/story` sont des illustrations originales générées pour le studio, le seuil, l’association, le décideur et la ville. Les autres WebP de ce dossier sont des captures locales de données publiques ou de démonstration. Les visuels `qadirin-hero` et `qadirin-employers` préexistants restent en place. Aucun personnage illustré ne représente un membre de l’équipe. La galerie montre les deux états de chaque première vue, avec les pages entières en français et en arabe sur ordinateur et mobile.

## Données et limites

Les 7 entrées de `metadata.json` et les 3 de `qadirin_summary.json` correspondent à 10 jeux catalogués, certains réunissant plusieurs classeurs. Les 493 fiches de `structures.json`, 687 maisons de jeunes, 184 hôpitaux et 50 établissements BTS donnent 1 414 identifiants distincts. Les 493 premières comprennent 80 COAPH et 413 fiches du géoportail. Quatre agences ANAPEC ont été replacées approximativement dans `qadirinData.ts`. Il reste 409 positions codées GPS et 1 005 approximatives sur l’ensemble. Il s’agit de fiches, avec possibilité de doublons physiques. Les 38 démarches de `demarches.json` ont un guide. Les vérifications portent sur les extractions du dépôt et les scripts, sans réimporter les classeurs bruts.

Les dix liens du catalogue, le rapport HCP et la licence ont répondu HTTP 200. Le portail Khadamaty a répondu 403 à la requête automatisée. Le lien d’origine a été conservé. Les dates de première publication, l’actualité des copies, les droits de réutilisation individuels et l’accessibilité physique ne sont pas certifiés. Les libellés officiels restent dans leur langue source, y compris certains organismes, noms et textes de loi. Aucune règle d’éligibilité ajoutée.

Les champs d’offre ne permettent pas d’attester une vérification sur place, un entretien adapté, des horaires flexibles, du mobilier réglable ou un environnement calme. Les critères inconnus ne filtrent rien par défaut. Les offres de démonstration et les concours terminés restent identifiables. Le profil de confidentialité ne manipule aucune donnée de compte. Claude peut recevoir textes, questions, photos et éléments de contexte via le serveur. La lecture sans enregistrement peut recourir au service vocal configuré. L’affichage explicite ces flux sans modifier les règles de confidentialité.

## Vérifications

- TypeScript et compilation Vite réussis. 48 tests Bun, 378 assertions. Aucun script de lint de l’application principale.
- Trois boucles du parcours demandé, ouverture du guide et de la simulation, interactions au clavier, recherche, compteurs, checklist persistante, téléchargement, mode impression, quatre rôles, validation native des formulaires, carte, export CSV, bureau et commandes sans WebGL. Voir les journaux dans `checks/`.
- Chrome piloté par Playwright sur 12 routes, 3 langues et 8 largeurs de 320 à 1 920 px. Contraste élevé et taille A++ à 320 et 1 024 px. Essai tactile en arabe à 320 px. Contrôle visuel des deux directions, des fractions et de la fin des longues captures. Les captures très hautes sont assemblées par bandes de 6 000 px.
- Les pages publiques ont fonctionné lors de trois essais sur le site en ligne. Localement, avant correction, le service worker renvoyait une page HTML avec statut 200 en cas de perte du réseau sur un module absent du cache. Les deux pages reproduisaient alors « Page indisponible ». Le service worker réserve le HTML à la navigation, exclut les API et prépare les modules des deux routes lors de l’installation. Le test hors connexion après installation a ouvert les deux pages. Le moteur 3D non encore chargé nécessite toujours du réseau et dispose d’une alternative textuelle. Une interruption injectée du premier chargement de chaque module en ligne a donné deux tentatives puis un affichage normal. La cause exacte de l’incident historique reste inconnue.
- Mesures locales de laboratoire, sans bridage réseau, sur la version finale : LCP de 136 à 252 ms et CLS maximal de 0,0025 sur sept pages. INP non mesuré. Ces valeurs ne prédisent pas les performances sur un téléphone ou un réseau réel.
- Chaque envoi sur `main` met à jour le site public. Constaté le 22 décembre 2026.
- Dernière revue visuelle : nombres arabes harmonisés (1.414), aperçus d’offre et d’association recadrés pour rester lisibles, pied de page aligné sur le contenu, exemple de recherche arabe raccourci sur mobile, parenthèses doublées retirées de la liste des postes.
- Aucun envoi de candidature, création de compte, réinitialisation de mot de passe, appel payant ou test SQL sur une base distante. La conformité WCAG intégrale, les lecteurs d’écran réels, les essais avec des personnes handicapées, les voix de bout en bout, Safari, Firefox, les appareils physiques et les performances terrain restent non validés.

## Commandes de vérification

Depuis la racine du dépôt. Les dépendances de test sont installées hors du projet. Les captures utilisent Chrome, Python 3 et ImageMagick.

```sh
npm install --prefix /tmp/qa-q axe-core playwright prettier --no-audit --no-fund
npx tsc --noEmit
bun test ./tests
npm run build
git diff --check
npm run build -- --outDir /tmp/qa-q/build
node --check /tmp/qa-q/build/sw.js
npm run preview -- --port 4414 --outDir /tmp/qa-q/build
```

Dans un second terminal, navigateur Playwright 1.66.1 et axe-core 4.14.1 utilisés ici.

```sh
D=output/playwright/qadirin/checks
bash "$D/run.sh"
python3 "$D/links.py"
```
