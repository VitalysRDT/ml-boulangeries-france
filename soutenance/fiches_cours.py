"""Notes et relances pour la version Projet et cours."""
FICHES = {'binaire': (2,
             'Définir la tâche supervisée',
             '01 · 4, 9',
             'Appelle X les informations connues sur la commune et y sa présence recensée.',
             'Pourquoi parler de classification alors que tu utilises une régression logistique ?',
             'La réponse vaut zéro ou un. Le modèle produit un score que je compare à un seuil pour '
             'attribuer une classe. Prédire le nombre de commerces constituerait une autre tâche.'),
 'sources': (2,
             'Vérifier la cible',
             '01 · 4',
             'Donne la clé de jointure puis justifie le zéro. Une valeur absente n’est pas '
             'automatiquement un zéro.',
             'Qu’est-ce qui te permet de compléter les comptages absents par zéro ?',
             'Les comptages observés sont non négatifs et retrouvent les totaux départementaux. Une '
             'seconde table de présence confirme les communes positives après regroupement des '
             'arrondissements.'),
 'atypique': (3,
              'Contrôler les valeurs extrêmes',
              '01 · 7, 13',
              'Explique la différence entre lieu de résidence et lieu de travail.',
              'Pourquoi ne pas supprimer la valeur observée à Roissy ?',
              'Je compte les postes sur le lieu de travail et les résidents dans la commune. Le '
              'numérateur et le dénominateur ne portent pas sur les mêmes personnes. La valeur mérite '
              'une vérification mais reste compatible avec les définitions.'),
 'echelle': (4,
             'Centrer, réduire et encoder',
             '01 · 7, 17',
             'Dans le pli d’apprentissage, la moyenne devient zéro et l’écart-type devient un pour une '
             'colonne non constante.',
             'Standardiser suffit-il à traiter les valeurs extrêmes ?',
             'Non. Je change les unités et l’origine. Une commune très éloignée des autres reste '
             'atypique après centrage et réduction. Une valeur extrême peut même influencer la moyenne '
             'et l’écart-type.'),
 'centres': (4,
             'Comprendre les centres de K-means',
             '01 · 14',
             'Fais la différence entre dix initialisations et trois groupes.',
             'Comment as-tu choisi le nombre de groupes ?',
             'J’ai fixé trois groupes pour proposer une lecture simple. Je n’ai pas démontré que trois '
             'était optimal. Les dix départs visent une meilleure solution pour ce nombre fixé.'),
 'axes': (4,
          'Expliquer les axes de l’ACP',
          '01 · 14–15',
          'Précise que le regroupement précède la projection et que la cible reste à l’écart.',
          'Les deux axes préservent-ils toutes les distances ?',
          'Non. La projection perd les composantes perpendiculaires au plan. Deux points voisins sur le '
          'dessin peuvent rester éloignés dans l’espace initial des six variables.'),
 'penalite': (4,
              'Relier la sigmoïde et la pénalité L2',
              '01 · 17, 26',
              'Ne confonds pas les coefficients appris et le réglage de leur pénalisation.',
              'Que se passe-t-il si tu diminues le paramètre C ?',
              'La régularisation devient plus forte. Les grands coefficients sont davantage pénalisés. '
              'Une contrainte excessive peut empêcher la logistique de s’adapter suffisamment aux '
              'données.'),
 'bagging': (4,
             'Distinguer les arbres de la forêt',
             '01 · 18',
             'Distingue le tirage des lignes du tirage des variables candidates à un nœud.',
             'La forêt entraîne-t-elle cent vingt fois le même arbre ?',
             'Non. Les lignes tirées avec remise et les variables candidates peuvent changer. Les arbres '
             'ne commettent donc pas forcément les mêmes erreurs. La moyenne peut être plus stable.'),
 'gradient': (4,
              'Préciser la correction par gradient',
              '01 · 17–19',
              'Explique le rôle du taux et le compromis entre nombre d’étapes et taille des corrections.',
              'Que changent les histogrammes dans le boosting ?',
              'Les valeurs numériques sont réparties dans des intervalles. Le modèle cherche les '
              'séparations entre intervalles, ce qui réduit le nombre de coupures à examiner.'),
 'strates': (5,
             'Conserver les proportions',
             '01 · 16, 23',
             'Distingue la séparation géographique et les plis internes au développement.',
             'La stratification garantit-elle une validation géographique ?',
             'Non. Les plis conservent approximativement les proportions des classes. Ils peuvent '
             'inclure des communes proches. Seules les quatre régions réservées imposent ici une épreuve '
             'géographique séparée.'),
 'echantillons': (5,
                  'Comparer les deux rééquilibrages',
                  '02 · 10–13',
                  'Indique que cette comparaison concerne la logistique du second carnet.',
                  'Pourquoi choisir les copies si les deux scores sont presque identiques ?',
                  'Je conserve chaque commune d’origine avec le suréchantillonnage. Le prix à payer est '
                  'un entraînement plus volumineux. Les copies ne sont pas de nouvelles observations '
                  'indépendantes.'),
 'retrait': (6,
             'Retirer une famille de variables',
             '02 · 9–13',
             'Repars des douze entrées pour chaque essai. Aucun retrait n’est cumulatif.',
             'Enlever l’emploi mesure-t-il exactement son influence ?',
             'Je mesure la variation du score d’une logistique réentraînée sans cette entrée. Les autres '
             'variables peuvent récupérer une partie du signal. Le résultat ne détermine pas un effet '
             'causal.'),
 'biais': (6,
           'Interpréter les écarts entre courbes',
           '01 · 25',
           'Regarde le niveau absolu des courbes autant que leur écart.',
           'Deux courbes très proches suffisent-elles à prouver que le modèle est bon ?',
           'Non. Les deux courbes peuvent être faibles si le modèle apprend trop peu de structure. Je '
           'les compare avec les courbes des autres familles sur les mêmes évaluations.'),
 'optimiser': (6,
               'Régler puis réentraîner',
               '01 · 19, 26–27',
               'Parcours une ligne entière du graphique et distingue F1 interne et F1 externe.',
               'Le meilleur score interne est-il ton estimation finale de performance ?',
               'Non. Il sert à choisir les hyperparamètres. Je compare les familles par les validations '
               'externes et je mesure le transfert géographique sur le test indépendant.'),
 'seuils': (6,
            'Lire les courbes précision-rappel et ROC',
            '01 · 28',
            'Précise qu’il s’agit des prédictions hors pli, regroupées sur le développement.',
            'Pourquoi l’aire sous la courbe ROC est-elle constante quand tu modifies le seuil ?',
            'Les scores qui ordonnent les communes restent les mêmes. Le seuil choisit une décision '
            'particulière parmi les points de la courbe. L’aire résume la courbe entière.'),
 'comparatif': (7,
                'Comparer les dix variantes',
                '01 · 23, 29',
                'Repère les deux modèles en tête sur le test et distingue précision, rappel et '
                'exactitude.',
                'Pourquoi le F1 ne classe-t-il pas les modèles comme l’exactitude ?',
                'L’exactitude tient compte des deux types de réponses correctes. Le F1 positif dépend de '
                'la précision et du rappel et ignore les vrais négatifs. Les critères ne récompensent '
                'donc pas les mêmes compromis.')}
