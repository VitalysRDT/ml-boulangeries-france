# Une commune a-t-elle une boulangerie ?

Une commune de 800 habitants en bord de mer et une commune de même taille entourée de villages ont-elles le même profil commercial ? L'étude mesure ce que le logement, l'emploi et le voisinage apportent à une prédiction fondée sur la seule population.

**Projet individuel d'apprentissage automatique · FIL A3 · 2026–2027 · VitalysRDT**

## Protocole fixé avant la comparaison

L'unité est la commune habitée de France métropolitaine, dans les limites du 1er janvier 2026. La cible vaut 1 si la Base permanente des équipements 2025 y recense au moins une boulangerie-pâtisserie (B207). On reconstitue un inventaire masqué. Une probabilité élevée ne suffit pas à justifier l'ouverture d'un commerce.

- **Développement** — 27 912 communes de 76 départements. Cinq plis externes, trois plis internes, sans couper les départements. Dans chaque pli, les transformations statistiques sont apprises sur les seules communes d'entraînement.
- **Test géographique** — 6 828 communes de 20 départements en Bretagne, Normandie, Pays de la Loire et Centre-Val de Loire. L'Ouest forme un bloc contigu. On l'ouvre après avoir fixé le choix et les réglages.
- **Critère principal** — Score de Brier, moyenne des erreurs quadratiques des probabilités. Chaque commune compte une fois. Le plus petit score hors pli externe détermine le modèle retenu. La précision moyenne (AP), l'aire ROC et les décisions au seuil 0,50 servent à l'interprétation.
- **Comparaison centrale** — Même territoire et mêmes observations pour une régression logistique sur la population et les modèles enrichis. Une comparaison à modèle constant isole l'apport des distances. Un rééchantillonnage apparié par département quantifie la sensibilité de l'écart de Brier.

Voir les [sources, contrôles et définitions](data/README.md) et le [script d'extraction](scripts/extraire.py).
