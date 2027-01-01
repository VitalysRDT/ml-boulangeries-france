# Apprentissage automatique · Le projet des boulangeries

[Écouter le cours animé et réviser le jury](https://oral-ml.altorbe.com/cours/) · [Production et copie autonome](lecons/README.md)

[60 questions expliquées](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/questions.html) · [Prompteur autonome](https://oral-ml.altorbe.com/) · [Jumelage du téléphone](soutenance/relais/README.md)

[Commencer le cours](https://vitalysrdt.github.io/ml-boulangeries-france/cours/) · [Code commenté](https://vitalysrdt.github.io/ml-boulangeries-france/cours/#code/A09/11) · [Vidéos 3D](https://vitalysrdt.github.io/ml-boulangeries-france/cours/#films/commune) · [Fiches et TP](https://vitalysrdt.github.io/ml-boulangeries-france/cours/#ressources)

La branche `cours` contient l’accompagnement pédagogique de l’[étude de référence](https://github.com/VitalysRDT/ml-boulangeries-france/tree/2923fa6c2822fc8d2bc62537b1729719539cbf94). Les sources du projet et le répertoire du cours sont séparés. Les PDF du professeur restent sur Moodle.

[Répéter la soutenance en vidéo](https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/) · [Six montages, 40 questions et 42 réponses de révision](soutenance/README.md)

## Comment avancer

Le parcours commence par une commune et une ligne de données. Le lecteur rapproche les 1 198 lignes non vides des deux notebooks et des trois scripts de leur explication. Une ligne marquée est accessible dans la liste des signets. Le mode « Me tester » masque les explications pour faire travailler la mémoire.

Les 18 leçons comportent 27 manipulations. Les quiz présentent 72 exercices un par un. Le mode oral contient 32 questions sur le projet et 53 sur le code. Les temps sont des repères pour organiser une révision. La progression et les notes restent dans le navigateur, avec export et import en JSON.

- [Atelier à compléter](pratique/Atelier_ML.ipynb) · [Corrigé exécuté](pratique/Corrige_ML.ipynb) · [Mémento de révision](pratique/Memento_ML.pdf)
- [Archives du site](https://github.com/VitalysRDT/ml-boulangeries-france/archive/refs/heads/gh-pages.zip). Extraire le dossier `cours` puis ouvrir `index.html` en laissant `videos` et `pratique` à côté. Voir le [mode d’emploi](pratique/Mode-emploi.txt).
- Les graphiques dynamiques utilisent les observations et prédictions de la version figée. L’exemple réduit de K-means utilise 102 communes sur trois colonnes. La vue ACP utilise 2 400 observations projetées à partir de la préparation complète. Les valeurs d’entraînement, de validation et de test conservent leurs rôles d’origine.

## Reconstruire le site

Préparer les trois branches du même dépôt dans des répertoires voisins. Les commandes suivantes s’exécutent depuis un répertoire vide, avec Python 3.11 et Node.js.

```bash
git clone --branch cours --single-branch https://github.com/VitalysRDT/ml-boulangeries-france.git atelier
git clone --branch main --single-branch https://github.com/VitalysRDT/ml-boulangeries-france.git ml-boulangeries-france
git -C ml-boulangeries-france checkout --detach 2923fa6c2822fc8d2bc62537b1729719539cbf94
git clone --depth 1 --branch gh-pages --single-branch https://github.com/VitalysRDT/ml-boulangeries-france.git site
cd atelier
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r ../ml-boulangeries-france/requirements.txt beautifulsoup4 pygments
npm ci
export VDIR=../site/cours/videos
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
npm run build
```

Le prétraitement contrôle les empreintes des notebooks, valide la couverture de chaque ligne et les renvois, puis reconstitue les données des laboratoires. Le script `scripts/rejouer.py` réutilise les cellules Python vérifiées des notebooks. Il réajuste les modèles concernés et confronte leurs scores aux prédictions enregistrées. Les formules sont rendues par KaTeX. La maquette du navigateur est construite avec Three.js.

Pour les tests d’interface, définir la variable `CHROME` avec le chemin du navigateur Chrome ou Chromium si le chemin macOS par défaut ne convient pas, puis lancer `npm test`. Les tests pilotent les lecteurs, les graphiques, les 909 matrices de confusion de développement, les 72 corrections et la sauvegarde locale. Les captures de contrôle sont écrites dans le répertoire voisin `../etudes/qa`.

## Supports et films

`scripts/tp.py` prépare les versions à compléter et à corriger. Pour une nouvelle publication du corrigé, exécuter son notebook fraîchement recréé avant diffusion. `scripts/fiches.py` prépare le PDF avec ReportLab, les polices Arial, Georgia et Monaco de macOS et l’illustration 3D.

Les films déjà encodés se trouvent sous `cours/videos` sur la branche `gh-pages`. Pour les refaire, la narration de `film/recit.json` est produite localement avec Piper TTS et la [voix française SIWIS](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD). [Corpus SIWIS, Université d’Édimbourg](https://datashare.is.ed.ac.uk/handle/10283/2353), CC BY 4.0. Placer les fichiers du modèle `fr_FR-siwis-medium.onnx` et `fr_FR-siwis-medium.onnx.json` sous `$VDIR/sons` dans un répertoire de rendu distinct de la publication.

```bash
export VDIR=../etudes/video
python -m pip install piper-tts==1.9.2
python film/narration.py "$VDIR"
node film/capture.cjs photo tout
```

Les scènes 3D sont originales et illustratives. La narration est synthétique. Le rendu utilise Chrome et FFmpeg avec libx264 et AAC. Les affichages numériques et positions des sous-titres dépendent du minutage de la narration.

Source : Insee, BPE 2025, recensement et Filosofi 2023, aires d’attraction des villes 2020, géographie 2026. API Découpage administratif pour les mairies. Voir [les dates et la méthode d’extraction](https://github.com/VitalysRDT/ml-boulangeries-france/tree/main/data).
