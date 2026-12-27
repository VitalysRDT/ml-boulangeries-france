# Origine des données

Source : Insee. Extraits et calculs réalisés le 27 décembre 2026. Les cinq CSV UTF-8 compressés tiennent dans environ 2 Mo. La clé communale `code` est une chaîne, y compris pour la Corse et les codes commençant par zéro.

| Fichier | Lignes | Contenu et publication |
|---|---:|---|
| `communes.csv.gz` | 34 875 | [Insee, aires d'attraction des villes 2020](https://www.insee.fr/fr/information/4803954), publication du 19 mars 2026. Périmètres communaux du 1er janvier 2026, département, région, catégorie dans l'aire et tranche de taille de l'aire selon la population 2017. |
| `indicateurs.csv.gz` | 34 858 | [Insee, comparateur de territoires](https://www.insee.fr/fr/statistiques/2521169), 3 septembre 2026. Recensement 2023 et Filosofi 2023. Mayotte absente du recensement diffusé. |
| `mairies.csv.gz` | 34 875 | [API Découpage administratif](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo), point mairie en longitude et latitude (degrés), extrait le 27 décembre 2026. [Provenance des coordonnées](https://github.com/datagouv/contours-administratifs). |
| `commerces.csv.gz` | 20 895 | [Insee, BPE 2025](https://www.insee.fr/fr/statistiques/8217527), publication du 9 juillet 2026, classeur Commerce du 28 octobre 2026, onglet COM. Seul le nombre B207 a été extrait. |
| `departements.csv.gz` | 101 | Même publication, onglet DEP. Totaux B207 destinés au seul rapprochement comptable. |

## Quelle présence mesure-t-on ?

La [nomenclature 2025](https://www.insee.fr/fr/metadonnees/source/fichier/TYPEQU_2025.csv) classe sous B207 les boulangeries-pâtisseries artisanales ou non, sans consommation sur place. Ce champ élargi a remplacé B203 en 2023. Il ne couvre ni tout point vendant du pain ni la capacité de production artisanale.

L'onglet COM du classeur Commerce omet des communes sans commerce enregistré. On part donc de la liste complète des communes puis on y rattache les comptages. Cette convention est contrôlée à trois niveaux.

1. Les 50 122 équipements de France entière se retrouvent dans le total national, dont 48 344 en métropole.
2. Chacun des 101 totaux par département est exactement retrouvé. La table des comptages est unique et sans nombre négatif.
3. Les 12 689 communes positives de France entière correspondent exactement aux codes positifs de la [table de présence en évolution, colonne 2025](https://www.insee.fr/fr/statistiques/8217532) après regroupement des arrondissements de Paris, Lyon et Marseille. Les deux publications proviennent de la même base statistique. C'est un contrôle de mise en forme, sans validation indépendante sur le terrain.

Les valeurs manquantes du niveau de vie médian sont préservées. La confidentialité statistique ou une variation des périmètres communaux peut empêcher leur diffusion. Les effectifs du recensement peuvent être fractionnaires. La composition des logements est contrôlée à la précision de la source.

## Reproduction des extraits

La lecture des notebooks ne nécessite aucune de ces étapes. Pour refaire l'extraction avec Python 3.11 depuis la racine du dépôt, exécuter les commandes suivantes.

```bash
python -m pip install pandas==2.3.3 python-calamine==0.11.0
python scripts/extraire.py --sortie sorties/verification
```

Le [script](../scripts/extraire.py) indique les URL exactes, la correspondance des colonnes et les empreintes SHA-256 des fichiers d'origine. Les éditions des sites peuvent changer, notamment l'API géographique. Le programme s'arrête en cas de changement. Pour répéter l'analyse, utiliser les cinq extraits versionnés. Les fichiers d'origine sont conservés dans le cache local `sources-brutes/` lors de la reconstruction.

[Conditions de réutilisation Insee, Licence Ouverte 2.0](https://www.insee.fr/fr/information/2008466) · [Données ouvertes de l'API Géo](https://geo.api.gouv.fr/decoupage-administratif/communes).
