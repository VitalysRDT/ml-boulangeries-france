# Lire le texte depuis le téléphone

Le [prompteur Mac](https://oral-ml.altorbe.com/studio/) affiche le texte en grand et détache la vidéo. Le [prompteur autonome](https://oral-ml.altorbe.com/) lit le texte des six films. Le défilement, le repère de lecture et le calcul du décalage reprennent le fonctionnement de Souffleur. Le relais du projet est indépendant des autres présentations.

Pour une lecture continue, ouvrir [Vidéo + prompteur](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?sync=1&v=quatorze). La ligne reste au niveau du trait orange. La vidéo commande les positions et les pauses. « Projeter la vidéo seule » ouvre une fenêtre sans texte ni son. Le décalage local et celui du téléphone se règlent séparément. La commande « Répéter sans voix » coupe la narration.

1. Depuis le [studio](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/), choisir le montage. Pour un oral silencieux avec arrêt à chaque étape, passer au mode scène. Pour une répétition continue, rester dans le studio et choisir « Répéter sans voix ».
2. Sur l’écran privé du Mac, choisir « Synchroniser le téléphone » puis « Afficher le code ». Scanner avec le téléphone. Ne pas projeter ce code. Une personne qui le voit peut piloter la séance. L’écran du jury reste séparé.
3. Le téléphone indique « Synchronisé ». Utiliser « Lancer » et « Pause », ou les commandes de navigation. « Aa » change la taille et le décalage par pas de 0,2 seconde.
4. « Déconnecter » sur le Mac ferme la liaison. Le code de séance change à la prochaine association.

En lecture autonome, choisir la durée et le point de départ sous « Aa », puis « Versions et passages ». Les quatre modes sont le texte complet, le texte à trous, les initiales et le rappel de mémoire. La pause par prise laisse le temps de réciter. La boucle répète la même prise. En cas de coupure le téléphone continue sur son horloge puis se recale si le Mac est encore ouvert.

## Données et hébergement

Les textes et les temps de chaque mot sont publics comme le film. La clé de séance est générée dans le navigateur. Elle est transmise dans le fragment du lien de jumelage et lors de la négociation WebSocket. Le QR est dessiné localement. Le service ne reçoit ni son, ni image de la caméra, ni enregistrement vocal. Un objet par séance transmet les commandes et l’état du lecteur sans écrire de fichier ou de ligne en base. Le fonctionnement à distance exige Internet au moment du jumelage. Le mode autonome reste utilisable après une première ouverture complète en ligne, si le navigateur a conservé le cache.

## Publication sur Altorbe

Le studio est servi directement à [oral-ml.altorbe.com/studio/](https://oral-ml.altorbe.com/studio/). La page d’accueil du domaine reste le prompteur du téléphone. La copie du studio sur GitHub Pages reste disponible indépendamment.

Le dossier `web` de la publication doit être complet avant de construire le studio. Le script vérifie les durées des six montages avec FFprobe et copie exclusivement les fichiers publics énumérés dans `studio-fichiers.txt`. Les MP4 sont servis par plages depuis des parties de 6 Mio. Le serveur reconstruit les réponses à la demande sans réencoder les films.

## Construction et contrôles

Installer les dépendances de la branche cours puis lancer depuis la racine du dépôt.

```sh
npm ci --prefix soutenance/relais
python soutenance/site.py
node soutenance/relais/tester-autonome.cjs
npm run build --prefix soutenance/relais
npm run check --prefix soutenance/relais
```

La publication du relais se fait avec Wrangler dans le compte Altorbe habilité, pour le seul Worker oral-ml. Les fichiers servis au téléphone sont assemblés dans work/telephone. Le test de jumelage emploie deux contextes de navigateur et lit le QR sans l’imprimer. Le lancer avec node soutenance/relais/tester.cjs après publication. Les essais de la version autonome ne nécessitent aucune connexion.

La banque de 60 questions expliquées vient du dossier soutenance/oral. La compilation produit questions.html et Questions-expliquees.pdf. Les références temporelles sont lues dans la version Projet et cours.
