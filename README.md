# Une commune a-t-elle une boulangerie ?

**Vitalys Rougetet--De Troyane** · Projet individuel d'apprentissage automatique · IMT Atlantique · FIL A3, 2026–2027

[Lire l'étude en ligne](https://vitalysrdt.github.io/ml-boulangeries-france/) · [Voir les essais](https://vitalysrdt.github.io/ml-boulangeries-france/essais.html) · [Données](data/README.md) · [Résultats et protocole](resultats/README.md)

Sur les 6 828 communes de l'Ouest réservées au test, le F1 atteint **0,835** pour le boosting équilibré choisi en validation et **0,803** avec la seule population. Le modèle retrouve 2 604 des 2 944 communes équipées et produit 688 fausses alertes. Deux communes presque aussi peuplées, La Vernelle (799 habitants) et Mittainvilliers-Vérigny (801), illustrent deux erreurs opposées dans la section 7.

| Carnet exécuté | Contenu | Relancer |
|---|---|---|
| [01 · Boulangeries](01_Boulangeries.ipynb) | Données, exploration, K-means et ACP, dix variantes de classification, réglages, test et erreurs | [Ouvrir dans Colab](https://colab.research.google.com/github/VitalysRDT/ml-boulangeries-france/blob/main/01_Boulangeries.ipynb) |
| [02 · Essais](02_Essais.ipynb) | Neuf comparaisons sur le développement, dont les pistes écartées et les effets du rééquilibrage | [Ouvrir dans Colab](https://colab.research.google.com/github/VitalysRDT/ml-boulangeries-france/blob/main/02_Essais.ipynb) |

Les deux notebooks se lisent avec leurs sorties. Ils téléchargent automatiquement environ 2 Mo d'extraits figés si le dossier `data/` n'est pas présent. Les PDF du cours restent sur Moodle.

## Du développement au test

L'unité est la commune habitée de France métropolitaine, dans les limites du 1er janvier 2026. La cible vaut 1 si la Base permanente des équipements 2025 y recense au moins une boulangerie-pâtisserie (B207). On reconstitue un inventaire masqué. Une prédiction ne suffit pas à justifier l'ouverture d'un commerce.

- **Développement** — 27 912 communes de 76 départements. Les cinq plis externes et trois plis internes sont stratifiés par classe, identiques pour les modèles. Chaque transformation statistique est apprise sur le seul sous-ensemble d'entraînement.
- **Test** — 6 828 communes de 20 départements en Bretagne, Normandie, Pays de la Loire et Centre-Val de Loire. L'Ouest, mis à part dès la construction des données, reste réservé jusqu'au choix du modèle et de ses réglages.
- **Comparaison** — F1 moyen sur les cinq validations externes au seuil 0,50. On examine aussi la proportion de réponses correctes, la précision, le rappel, l'aire ROC et les erreurs. Chaque commune compte une fois.
- **Méthodes** — Uniquement les supports du cours. Les modèles linéaires et polynomiaux sont régularisés. Les arbres sont toujours utilisés en ensemble.

## Comment lire les résultats ?

| Modèle | F1 en validation | F1 dans l'Ouest | Précision | Rappel |
|---|---:|---:|---:|---:|
| Population seule | 0,7530 | 0,8034 | 85,4 % | 75,8 % |
| Logistique enrichie | 0,7777 | 0,8245 | 88,0 % | 77,5 % |
| Logistique équilibrée | 0,7950 | 0,8366 | 81,5 % | 85,9 % |
| **Boosting équilibré** | **0,7978** | **0,8352** | **79,1 %** | **88,5 %** |
| Forêt aléatoire | 0,7943 | 0,8388 | 86,0 % | 81,9 % |

La précision et le rappel sont mesurés dans l'Ouest. La forêt passe devant sur ce test. L'écart de 0,37 point de F1 confirme que le classement peut changer selon le territoire. Le [choix enregistré avant la lecture des résultats de test](https://github.com/VitalysRDT/ml-boulangeries-france/blob/907b5b55ceeb7defa24560e8f372a922a155a55e/resultats/README.md) reste celui du boosting équilibré. Le [tableau complet](resultats/test.csv) contient les dix modèles.


## Où retrouver les méthodes ?

Les pages sont comptées à partir de la couverture de chaque PDF, indépendamment du numéro imprimé dans la diapositive.

| Support Moodle | Pages du PDF | Utilisation |
|---|---|---|
| [Consigne du projet](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=74823) | 6–10 | Organisation, exploration, validation croisée imbriquée, essais séparés, courbes et comparaisons |
| [01 · Introduction](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=65824) | 23–27 | Classification et K-means |
| [02 · End-to-End ML Project](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=65825) | 23–55, 59–65, 70–87 | Exploration, corrélation de Pearson, ratios, imputation, standardisation, encodage, pipelines, plis, grille, importance et coordonnées parallèles |
| [03 · Classification](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=66011) | 3, 8, 10–28, 35–38 | Jeux disjoints, stratification, référence majoritaire, F1, précision, rappel, ROC et analyse des erreurs |
| [04 · Training Linear Models](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=66012) | 32–43, 46–49 | Degré 2, courbes d'apprentissage, régularisation L2, régression logistique |
| [05 · KNN, Decision Trees and Ensemble Methods](https://moodle.imt-atlantique.fr/mod/resource/view.php?id=66013) | 9, 12, 14–29 | ACP, forêts aléatoires, gradient boosting par histogrammes et empilement de modèles |

Les liens vers les supports demandent un accès à Moodle. Les [données agrégées](data/README.md) et le [script d'extraction](scripts/extraire.py) sont accessibles sans compte.

## Rejouer localement

Depuis la racine du dépôt avec Python 3.11 sur macOS ou Linux, créer un environnement isolé puis lancer les vérifications.

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/verifier.py
python scripts/executer.py
```

Le premier script vérifie les carnets exécutés, les codes des communes, l'absence de recouvrement entre les deux jeux et les 300 mesures des dix modèles. Le second réexécute les deux notebooks depuis le début et place les sorties dans `sorties/`. Il laisse les originaux intacts et vérifie aussi les nouvelles prédictions. Compter environ six minutes sur la machine de référence, davantage selon le processeur.

Les exécutions de référence utilisent Python 3.11.18, NumPy et SciPy avec OpenBLAS, un seul fil et la graine 2027. Une autre bibliothèque de calcul peut produire de petits écarts numériques, notamment pour les produits de degré 2. Les données sources figées et les versions utilisées permettent de contrôler ces écarts. La reconstruction des données à partir des publications initiales est facultative et documentée [ici](data/README.md).

**Assistance.** Codex (OpenAI) a contribué au code, à la vérification et à la rédaction. Les prédictions sont issues des modèles scikit-learn exécutés dans les notebooks.
