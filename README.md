# Une commune a-t-elle une boulangerie ?

Deux bourgs de 800 habitants ont-ils le même profil commercial si l'un concentre les emplois des environs et l'autre est surtout résidentiel ? L'étude mesure ce que le logement, l'emploi et la place dans l'aire d'attraction d'une ville apportent par rapport à la seule population.

**Projet individuel d'apprentissage automatique · FIL A3 · 2026–2027 · VitalysRDT**

## Protocole avant entraînement

L'unité est la commune habitée de France métropolitaine, dans les limites du 1er janvier 2026. La cible vaut 1 si la Base permanente des équipements 2025 y recense au moins une boulangerie-pâtisserie (B207). On reconstitue un inventaire masqué. Une prédiction ne suffit pas à justifier l'ouverture d'un commerce.

- **Développement** — 27 912 communes de 76 départements. Les cinq plis externes et trois plis internes sont stratifiés par classe, identiques pour les modèles. Chaque transformation statistique est apprise sur le seul sous-ensemble d'entraînement.
- **Test** — 6 828 communes de 20 départements en Bretagne, Normandie, Pays de la Loire et Centre-Val de Loire. L'Ouest, mis à part dès la construction des données, reste réservé jusqu'au choix du modèle et de ses réglages.
- **Comparaison** — F1 moyen sur les cinq validations externes au seuil 0,50. On examine aussi la proportion de réponses correctes, la précision, le rappel, l'aire ROC et les erreurs. Chaque commune compte une fois.
- **Méthodes** — Uniquement les supports du cours. Les modèles linéaires et polynomiaux sont régularisés. Les arbres sont toujours utilisés en ensemble.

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
