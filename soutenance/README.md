# Une commune a-t-elle une boulangerie ?

[60 questions expliquées](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/questions.html) · [Prompteur autonome](https://oral-ml.altorbe.com/) · [Jumelage du téléphone](relais/README.md)

[Ouvrir la salle de répétition](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/) · [Diaporama](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/Projet-et-cours.pdf) · [Conducteur et questions](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/Oral-14-min.pdf)

## [Prompteur Mac et vidéo détachée](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?mac=1&v=quatorze)

Le lien ouvre la soutenance de 14 minutes. Pour les autres durées, choisis d’abord le montage dans le lecteur.

Sur le Mac, choisis **Prompteur Mac**. Le film se détache dans une fenêtre muette. Déplace-la vers l’écran du jury en bureau étendu et appuie sur **F** dans cette fenêtre. Si tu ouvres le lien direct, choisis **Détacher la vidéo**. Tu peux rouvrir la fenêtre sans perdre le passage.

Sur l’écran privé, la ligne se cale entre les deux flèches et le mot en cours passe en orange. Clique sur un mot pour le rejoindre. A− et A+ changent la taille. Les boutons autour du décalage déplacent le texte par pas de 0,2 s et un clic sur la valeur le recale. Après un défilement manuel, choisis **Reprendre le suivi**. La taille et le décalage du Mac sont indépendants du téléphone.

**Espace** lance ou suspend la vidéo. Les flèches gauche et droite la déplacent de cinq secondes. **R** reprend le passage. **B** masque la projection et met la lecture en pause. **M** commande la voix sur le Mac. **Échap** revient au lecteur et referme la projection.

Pour ajouter le téléphone, choisis **Téléphone** puis **Afficher le code**. Scanne le QR sur l’écran privé. Le Mac et le téléphone doivent tous les deux avoir Internet et peuvent utiliser des réseaux différents.

`node soutenance/relais/tester-mac.cjs ../cache/web/index.html` vérifie chaque montage et la projection. La variable `MAC_WEBKIT=1` permet de refaire le test sous WebKit.

## Utiliser le film

La simulation part des deux erreurs étudiées dans la [section 7 du carnet principal](https://github.com/VitalysRDT/ml-boulangeries-france/blob/2923fa6c2822fc8d2bc62537b1729719539cbf94/01_Boulangeries.ipynb). Le passage sur l’ACP et les essais s’appuie aussi sur le [second carnet](https://github.com/VitalysRDT/ml-boulangeries-france/blob/2923fa6c2822fc8d2bc62537b1729719539cbf94/02_Essais.ipynb). Les durées sont des propositions de répétition. Elles ne valent pas consigne de passage.

| Version | Durée | Contenu |
| --- | --- | --- |
| [Soutenance](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=quatorze) | 14 min 00 | Lecture par défaut, texte resserré, 65 passages à débit naturel |
| [Débit lent](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=calme) | 17 min 48 | Même texte et mêmes images que Projet et cours, avec un débit réduit et des pauses plus longues |
| [Synthèse](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=court) | 5 min | Question, hypothèse, comparaison, échec, test et limites |
| [Oral](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=oral) | 7 min 56 | Version courte du conducteur et du diaporama |
| [Détaillée](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=integral) | 10 min 40 | Contrôles, profils, réglages, résultats régionaux et importance par permutation |
| [Projet et cours](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=defense) | 12 min 57 | Notions mobilisées, seuils, courbes, réglages et dix variantes comparées |

- Le plan permet de rejoindre un chapitre. Les flèches sous le lecteur changent de passage.
- Dans le prompteur, un clic sur un mot repositionne le film. Le réglage de vitesse conserve la synchronisation.
- « Répéter sans voix » coupe la narration. Il est possible de marquer une pause à la fin de chaque passage.
- L’onglet « Jury » propose 40 questions fictives. Le chronomètre démarre après la voix. Le site ne sollicite pas le microphone et ne fait aucune évaluation automatisée.
- Les touches K, C, M et F pilotent la lecture, les sous-titres, le son et le plein écran. Les flèches gauche et droite déplacent la vidéo de cinq secondes.
- Le diaporama de la version enrichie comporte 43 vues. Dans celui de 7 min 56, les pages 24 à 27 sont en réserve.

## Vérifier les notions du cours

La version de révision longue est [Projet et cours, débit lent](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=calme). Les 65 prises du montage enrichi incluent 18 passages créés pour expliquer la démarche, les hypothèses et les limites. Le texte et les temps de référence sont conservés dans `complements.txt` et `conducteur.json`. Les 48 renvois de `couverture.txt` associent chaque point à une prise, aux pages du support et aux cellules du carnet.

L’[index des notions](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/notions.html) donne accès à 42 exemples de réponses audio pour réviser les six chapitres. Il distingue les outils effectivement employés des notions utiles pour la discussion. Les méthodes sans essai mesuré, comme KNN ou DBSCAN, ne sont pas ajoutées au tableau des résultats.

La page 87 du support 02 donne les objectifs de présentation. La consigne, pages 8 à 10, précise les éléments à traiter dans les carnets. Le chapitre 06 est annoncé dans le plan du support 01. Les réseaux de neurones et le traitement du langage sont proposés en travail autonome.

## Présenter les animations à son rythme

[Ouvrir le pupitre](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/scene.html?v=quatorze). Sur un écran unique, le pupitre affiche le texte, les visuels et les temps. Pour une projection, choisir un bureau étendu, ouvrir l’écran du jury et déplacer cette seconde fenêtre sur le vidéoprojecteur. La fenêtre de projection reçoit les positions vidéo et les commandes d’affichage. Les annotations du pupitre restent privées.

- La page d’accueil et les remerciements montrent une maquette en WebGL. Un glissement sur la boutique modifie le point de vue. Une image de secours est prévue en l’absence de WebGL.
- Le montage de 7 min 56 permet d’avancer par 43 prises de parole ou par 21 passages. Chaque animation se maintient sur sa dernière image utile. La narration est désactivée.
- La barre d’espace et la flèche droite lancent la suite. La flèche gauche revient en arrière. R rejoue la prise, P suspend le chrono, B masque la projection et F active le plein écran dans la fenêtre concernée.
- Les quatre visuels de réserve et les pauses sont exclus des temps. Le bilan par chapitre s’exporte en CSV sur le poste de la personne qui répète. Le chrono mesure la durée active des étapes, sans microphone.
- Les commandes du projecteur utilisent la communication entre deux fenêtres du même navigateur. Elles ne nécessitent ni compte, ni envoi de notes, ni serveur lorsque le dossier entier est extrait localement.

## Sources et montage

Les chiffres proviennent des [données communales](https://github.com/VitalysRDT/ml-boulangeries-france/tree/2923fa6c2822fc8d2bc62537b1729719539cbf94/data) et des [résultats enregistrés](https://github.com/VitalysRDT/ml-boulangeries-france/tree/2923fa6c2822fc8d2bc62537b1729719539cbf94/resultats). Le film conserve la [décision prise avant l’ouverture du test](https://github.com/VitalysRDT/ml-boulangeries-france/blob/907b5b55ceeb7defa24560e8f372a922a155a55e/resultats/README.md). La carte utilise les positions des mairies. Les villages et la boutique sont des maquettes illustratives originales. Le nuage montre 2 400 communes échantillonnées parmi les 27 912 communes du développement.

Le scénario, les animations et le lecteur ont été préparés avec l’aide de Codex. Gemini 3.8 Flash TTS produit la voix de présentation Orus et la voix de questionnement Kore. Le film n’utilise aucun enregistrement du candidat ou de son enseignant. Les repères de parole ont été vérifiés par transcription locale et par écoute. Les questions et leurs réponses servent à l’entraînement.

## Reproduire le lecteur et contrôler la publication

Les six montages, les PDF et les enregistrements Gemini sont des fichiers de publication. Avec les branches `cours` et `gh-pages` dans des dossiers voisins, lancer depuis la racine de la branche `cours` les commandes suivantes. La variable `ORAL_PUBLICATION` permet de préciser un autre chemin vers le dossier de publication complet. Les fichiers médias sont réutilisés sans appel de synthèse vocale.

```bash
npm ci
npm ci --prefix soutenance/relais
python -m pip install -r soutenance/requirements.txt
python soutenance/site.py
python soutenance/notions.py --verifier
node soutenance/tester.cjs
node soutenance/tester-scene.cjs
node soutenance/tester-notions.cjs
```

Le contrôle compare les 65 passages, les 242 sous-titres du montage enrichi, les liens PDF et les 42 réponses. Il vérifie aussi les chapitres, les formats, les minutages et les fichiers des questions. Les trois tests du lecteur couvrent les six versions et le fonctionnement hors ligne.

## Reproduire les trois premières versions

Suivre d’abord la préparation des dépôts voisins, de Python et de Node dans le [guide du cours](../README.md). Les fichiers prêts à lire sont disponibles dans le répertoire `cours/soutenance` de la branche `gh-pages`. Pour travailler hors ligne, garder ce dossier intact et ouvrir son fichier `index.html`.

La reconstruction utilise Python 3.11, FFmpeg, FFprobe et Chrome avec prise en charge H.264. Le rendu et la transcription de référence s’exécutent sur un Mac Apple Silicon. À défaut du lanceur local `calcul`, les commandes Python pour les contrôles publics peuvent être exécutées l’une après l’autre depuis la racine du dépôt.

```bash
python -m pip install -r soutenance/requirements.txt
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
python scripts/donnees.py
python soutenance/preparer.py --lots
if test -x "$HOME/.local/bin/calcul"
then
  "$HOME/.local/bin/calcul" --check work/verifications.json && "$HOME/.local/bin/calcul" work/verifications.json
else
  for jeu in carte validation test detail
  do
    python soutenance/verifier.py "$jeu"
  done
fi
python soutenance/preparer.py
```

La synthèse appelle le modèle `google/gemini-3.8-flash-tts` sur OpenRouter et peut entraîner des frais. Elle ne sert que pour une nouvelle production. Configurer `OPENROUTER_API_KEY` localement ou indiquer le chemin du fichier de configuration privé dans `OPENROUTER_ENV`. La clé ne fait partie ni des travaux distribués ni du site. Les prises sont conservées en dehors du dépôt. Le chemin par défaut est `../cache`, modifiable avec `ORAL_CACHE`.

```bash
python soutenance/voix.py
python soutenance/jury.py --voix
python soutenance/controler.py
python soutenance/jury.py --ecoute --publier
python soutenance/montage.py
```

Relire les écarts de transcription et écouter les prises sensibles, en particulier les noms et les nombres. La synthèse n’est pas déterministe. Une nouvelle diction peut demander de recaler les mouvements dans `images.js`. Pour réutiliser les mêmes durées, conserver les prises initiales. Lors d’une nouvelle production, utiliser un cache vidéo vide afin de ne pas mélanger deux montages.

```bash
node soutenance/capture.cjs test 960
python soutenance/rendre.py complet
python soutenance/exporter.py
node soutenance/capture.cjs photos 2560 couverture affiche ouverture:0.966 enigme unite label controle ouest milieu compare transform profils f1:0.948 arbres:0.98 interne:0.55 balance:0.89 echec:0.97 ecart:0.89 choix:0.966 foret:0.92 precision:0.958 solde tranche:0.945 retour:0.945 limite:0.958 fin:0.821 reglage:0.961 regions:0.92 importance:0.93 stack:0.897
python soutenance/supports.py
python soutenance/site.py
node soutenance/tester.cjs
node soutenance/tester-scene.cjs
```

La vérification des exports contrôle le nombre d’images, les horodatages, la durée de la voix, les huit chapitres et les pistes de sous-titres. Les trois versions initiales partagent les mêmes plans encodés. Le lecteur est testé sur quatre largeurs, avec le prompteur, les changements de durée, les questions et la pause de répétition. Pour cette reconstruction, conserver les médias supplémentaires de la version Projet et cours dans `ORAL_PUBLICATION`. Les seuls fichiers web à publier sont dans `../cache/web`.

## Adapter le débit

Le montage lent conserve la diction et la hauteur de la voix de synthèse. Le traitement ajuste la vitesse de chaque prise et prolonge des silences en fonction de la ponctuation. La même table de temps est appliquée aux images, aux sous-titres et aux mots du prompteur. Les anciennes URL avec le paramètre v=defense gardent leurs temps d’origine.

Pour refaire le montage, placer le MP4 4K de la version initiale dans ORAL_MASTER et préparer le lecteur avec les médias publiés. Lancer les commandes depuis la racine de la branche cours.

```bash
python soutenance/rythme.py voix hd 4k
python soutenance/carnet_lent.py
python soutenance/site.py
python soutenance/notions.py --verifier
node soutenance/relais/tester-video.cjs
```

Le script carnet_lent.py produit une copie du carnet en conservant les pages de l’original. Les 121 liens temporels, les 48 renvois du cours et les 60 questions utilisent le nouveau minutage.

## Soutenance de quatorze minutes

Le montage par défaut conserve les 65 prises et les 43 vues. Pour la diction, les 20 textes réécrits dans quatorze.txt remplacent les passages correspondants du film initial. Les 45 autres gardent leur narration d’origine. La durée totale, pauses comprises, est de 840 secondes et le texte contient 1 858 mots, soit environ 133 mots par minute. La piste vidéo reprend les images originales et recale les horodatages de chaque plan. Le lecteur et les deux prompteurs utilisent le conducteur quatorze.json. La version de 17 min 48 reste disponible pour les révisions.

Pour le même montage, réutiliser les médias et les repères publiés. Une nouvelle synthèse vocale peut changer les durées de chaque prise. Après avoir vérifié la diction, ajuster les repères manuels de monter14.py pour ces nouvelles prises avant de refaire le rendu et le carnet.

```bash
python soutenance/voix14.py voix ecoute
python soutenance/monter14.py voix hd 4k
python soutenance/carnet14.py
python soutenance/site.py
```
