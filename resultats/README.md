# Règle de décision et choix du modèle

La règle est fixée dans le [protocole initial des expériences](https://github.com/VitalysRDT/ml-boulangeries-france/tree/254f69c72b1e5c9d76d6aad1901f880e31ec7a49). Je retiens le meilleur F1 moyen sur les cinq validations externes, au seuil de 0,50. L'unité statistique est la commune habitée. Chaque pli de validation conserve sa proportion de communes équipées.

Les [essais complémentaires](../02_Essais.ipynb) ont motivé l'ajout de deux variantes avec suréchantillonnage limité à chaque sous-ensemble d'apprentissage. Cette exploration sur les mêmes plis fait partie du choix. Son résultat mérite une vérification sur un autre territoire.

| Modèle | F1 externe moyen | Écart-type des cinq F1 |
|---|---:|---:|
| Boosting équilibré | 0,7978 | 0,0048 |
| Logistique équilibrée | 0,7950 | 0,0036 |
| Boosting réglé | 0,7944 | 0,0040 |
| Boosting de référence | 0,7944 | 0,0026 |
| Forêt aléatoire | 0,7943 | 0,0023 |
| Stacking | 0,7938 | 0,0038 |
| Logistique | 0,7777 | 0,0050 |
| Logistique de degré 2 | 0,7751 | 0,0033 |
| Population seule | 0,7530 | 0,0027 |
| Classe majoritaire | 0 | 0 |

**Choix arrêté avant lecture du test.** Le boosting avec suréchantillonnage de la classe 1 arrive en tête. L'écart avec la logistique équilibrée reste petit devant la dispersion entre plis. Les deux modèles n'ont pas le même compromis entre précision et rappel.

Sur tout le développement, la grille interne sélectionne pour ce boosting un taux d'apprentissage de 0,12, 150 itérations, au maximum 7 feuilles par arbre et au moins 20 observations par feuille. Les configurations sont comparées sur trois plis. Le F1 interne de 0,7977 sert au réglage, indépendamment du F1 externe de 0,7978.

Le test de 6 828 communes de l'Ouest est réservé à la comparaison finale de toutes les familles. Un classement différent sur ce test ne modifiera pas la sélection.
