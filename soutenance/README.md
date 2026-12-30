# Une commune a-t-elle une boulangerie ?

[Ouvrir la salle de répétition](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/) · [Diaporama](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/Diaporama.pdf) · [Conducteur et questions](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/Repetition.pdf)

## Utiliser le film

La simulation part des deux erreurs étudiées dans la [section 7 du carnet principal](https://github.com/VitalysRDT/ml-boulangeries-france/blob/2923fa6c2822fc8d2bc62537b1729719539cbf94/01_Boulangeries.ipynb). Le passage sur l’ACP et les essais s’appuie aussi sur le [second carnet](https://github.com/VitalysRDT/ml-boulangeries-france/blob/2923fa6c2822fc8d2bc62537b1729719539cbf94/02_Essais.ipynb). Les durées sont des propositions de répétition. Elles ne valent pas consigne de passage.

| Version | Durée | Contenu |
| --- | --- | --- |
| [Synthèse](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=court) | 5 min | Question, hypothèse, comparaison, échec, test et limites |
| [Oral](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=oral) | 7 min 56 | Version de référence du conducteur et du diaporama |
| [Détaillée](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=integral) | 10 min 40 | Contrôles, profils, réglages, résultats régionaux et importance par permutation |

- Le plan permet de rejoindre un chapitre. Les flèches sous le lecteur changent de passage.
- Dans le prompteur, un clic sur un mot repositionne le film. Le réglage de vitesse conserve la synchronisation.
- « Répéter sans voix » coupe la narration. Il est possible de marquer une pause à la fin de chaque passage.
- L’onglet « Jury » propose 24 questions fictives. Le chronomètre démarre après la voix. Le site ne sollicite pas le microphone et ne fait aucune évaluation automatisée.
- Les touches K, C, M et F pilotent la lecture, les sous-titres, le son et le plein écran. Les flèches gauche et droite déplacent la vidéo de cinq secondes.
- Pour une projection, les pages 1 à 23 du diaporama couvrent l’oral et les pages 24 à 27 servent de réserve.

## Présenter les animations à son rythme

[Ouvrir le pupitre](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/scene.html?v=oral). Sur un écran unique, le pupitre affiche le texte, les visuels et les temps. Pour une projection, choisir un bureau étendu, ouvrir l’écran du jury et déplacer cette seconde fenêtre sur le vidéoprojecteur. La fenêtre de projection reçoit les positions vidéo et les commandes d’affichage. Les annotations du pupitre restent privées.

- La page d’accueil et les remerciements montrent une maquette en WebGL. Un glissement sur la boutique modifie le point de vue. Une image de secours est prévue en l’absence de WebGL.
- Le montage principal permet d’avancer par 43 prises de parole ou par 21 passages. Chaque animation se maintient sur sa dernière image utile. La narration est désactivée.
- La barre d’espace et la flèche droite lancent la suite. La flèche gauche revient en arrière. R rejoue la prise, P suspend le chrono, B masque la projection et F active le plein écran dans la fenêtre concernée.
- Les quatre visuels de réserve et les pauses sont exclus des temps. Le bilan par chapitre s’exporte en CSV sur le poste de la personne qui répète. Le chrono mesure la durée active des étapes, sans microphone.
- Les commandes du projecteur utilisent la communication entre deux fenêtres du même navigateur. Elles ne nécessitent ni compte, ni envoi de notes, ni serveur lorsque le dossier entier est extrait localement.

## Sources et montage

Les chiffres proviennent des [données communales](https://github.com/VitalysRDT/ml-boulangeries-france/tree/2923fa6c2822fc8d2bc62537b1729719539cbf94/data) et des [résultats enregistrés](https://github.com/VitalysRDT/ml-boulangeries-france/tree/2923fa6c2822fc8d2bc62537b1729719539cbf94/resultats). Le film conserve la [décision prise avant l’ouverture du test](https://github.com/VitalysRDT/ml-boulangeries-france/blob/907b5b55ceeb7defa24560e8f372a922a155a55e/resultats/README.md). La carte utilise les positions des mairies. Les villages et la boutique sont des maquettes illustratives originales. Le nuage montre 2 400 communes échantillonnées parmi les 27 912 communes du développement.

Le scénario, les animations et le lecteur ont été préparés avec l’aide de Codex. Gemini 3.8 Flash TTS produit la voix de présentation Orus et la voix de questionnement Kore. Le film n’utilise aucun enregistrement du candidat ou de son enseignant. Les repères de parole ont été vérifiés par transcription locale et par écoute. Les questions et leurs réponses servent à l’entraînement.

## Reconstruire les supports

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

La vérification des exports contrôle le nombre d’images, les horodatages, la durée de la voix, les huit chapitres et les pistes de sous-titres. Les trois versions partagent les mêmes plans encodés. Le lecteur est testé sur quatre largeurs, avec le prompteur, les changements de durée, les questions et la pause de répétition. Les seuls fichiers web à publier sont dans `../cache/web`.
