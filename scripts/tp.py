"""Créer une version à compléter et une version expliquée du TP."""
import hashlib
from pathlib import Path
import nbformat as nb
from textwrap import dedent
import json
base=Path(__file__).resolve().parents[1]
src=base.parent/'ml-boulangeries-france'
pages='https://vitalysrdt.github.io/ml-boulangeries-france/cours/'
hub='https://colab.research.google.com/github/VitalysRDT/ml-boulangeries-france/blob/cours/pratique/'
pin='2923fa6c2822fc8d2bc62537b1729719539cbf94'
labs=json.loads((base/'.contenu/code.json').read_text())
cles=['data/communes.csv.gz','data/commerces.csv.gz','data/indicateurs.csv.gz','data/departements.csv.gz',
      'resultats/predictions_validation.csv.gz','resultats/predictions_test.csv.gz','resultats/validation.csv','resultats/grilles.csv','resultats/essais.csv']
empreintes={k:hashlib.sha256((src/k).read_bytes()).hexdigest() for k in cles}

outils='''from pathlib import Path
from io import BytesIO
from hashlib import sha256
from urllib.request import urlopen
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from IPython.display import display
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.impute import SimpleImputer
from sklearn.metrics import confusion_matrix, f1_score
from sklearn.model_selection import ParameterGrid, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from threadpoolctl import threadpool_limits

limite = threadpool_limits(limits=1)
GRAINE = 2027
modele = "Boosting équilibré"
reussis = set()

def verifier(numero, valeur, attendu, indice, tolerance=1e-6):
    reussis.discard(numero)
    if valeur is None:
        print(f"Exercice {numero:02d} à faire. {indice}")
        return
    try:
        if isinstance(attendu, str):
            ok = str(valeur).strip().lower() == attendu.lower()
        else:
            a = np.asarray(valeur, dtype=float)
            b = np.asarray(attendu, dtype=float)
            ok = a.shape == b.shape and np.allclose(a, b, atol=tolerance, rtol=0)
    except (ValueError, TypeError):
        ok = False
    if ok:
        reussis.add(numero)
        print(f"Exercice {numero:02d} réussi.")
        print(valeur)
    else:
        print(f"À revoir. {indice}")
        print("Résultat obtenu", valeur)'''

acces='''# Juste pour la lecture. Cette cellule ne modifie aucun fichier du projet.
REF = "https://raw.githubusercontent.com/VitalysRDT/ml-boulangeries-france/PIN/"
EMPREINTES = ESC
def lire(relatif):
    fichier = Path(relatif)
    if fichier.exists():
        contenu = fichier.read_bytes()
    else:
        with urlopen(REF + relatif, timeout=90) as rep:
            contenu = rep.read()
    assert sha256(contenu).hexdigest() == EMPREINTES[relatif], relatif
    return pd.read_csv(BytesIO(contenu), compression="gzip" if relatif.endswith(".gz") else None,
                       dtype=dict.fromkeys(["code", "dep", "region", "categorie", "taille_aire"], str))

communes = lire("data/communes.csv.gz")
commerces = lire("data/commerces.csv.gz")
indicateurs = lire("data/indicateurs.csv.gz")
departements = lire("data/departements.csv.gz")
base = communes.merge(commerces, how="left", on="code", validate="1:1")
assert base.groupby("dep").nb_b207.sum().astype(int).sort_index().equals(
    departements.set_index("dep").nb_b207.sort_index())
base["presence"] = base.pop("nb_b207").fillna(0).gt(0).astype(int)
base = base[base.dep.str.len().eq(2)].merge(indicateurs, on="code", validate="1:1")
base = base.loc[base.population > 0].set_index("code").sort_index()
dev = base.loc[~base.region.isin(["24", "28", "52", "53"])].copy()
y = dev.presence.to_numpy(dtype=int)
oof = lire("resultats/predictions_validation.csv.gz").set_index("code")
test = lire("resultats/predictions_test.csv.gz").set_index("code")
validation = lire("resultats/validation.csv")
grilles = lire("resultats/grilles.csv")
essais = lire("resultats/essais.csv")
assert oof.index.equals(dev.index) and dev.index.intersection(test.index).empty
assert len(base) == 34740 and len(dev) == 27912 and len(test) == 6828
display(dev[["nom", "population", "km2", "presence"]].head(3))'''.replace('PIN',pin).replace('ESC',json.dumps(empreintes,indent=4,ensure_ascii=False))
transfo='\n'.join(labs['A09']['lines'][:20])+'''
X = variables(dev)
nombres = [c for c in X if c not in CAT]
profils = ["part_15_64", "pers_par_menage", "part_secondaires",
           "part_vacants", "part_proprietaires", "niveau_vie"]
preparation = Pipeline([("mediane", SimpleImputer(strategy="median")),
                        ("echelle", StandardScaler())])
Z = preparation.fit_transform(X[profils])
plis = list(StratifiedKFold(n_splits=5, shuffle=True, random_state=GRAINE).split(X, y))
a, v = plis[0]
print("Table des entrées", X.shape, "• tableau pour les profils", Z.shape)'''
exos=[]
def ajouter(ch,ptr,titre,consigne,indice,reponse,attendu,lecture,tol=1e-6,amorce=''):
    exos.append((ch,ptr,titre,consigne,indice,reponse,attendu,lecture,tol,amorce))
ajouter('01','A04/9','Coder une présence',
 'Transforme le nombre de B207 de l’exemple en 0 ou 1. Écris une expression qui fonctionnerait aussi si ce nombre valait 0.',
 'Le test > 0 donne un booléen que int convertit en entier.',
 'int(nombre_b207 > 0)',1,
 'Ambérieu-en-Bugey compte douze B207 dans cet extrait. La classification demande uniquement si ce nombre est positif. Teste aussi avec zéro, puis remets la valeur initiale pour le contrôle.',
 amorce='nombre_b207 = int(commerces.set_index("code").at["01004", "nb_b207"])')
ajouter('02','A07/18','Compter avec une boucle',
 'Calcule le nombre de présences dans la petite liste, en parcourant les valeurs. Écris une boucle avant la dernière affectation.',
 'Pars d’un compteur nul et ajoute chaque 0 ou 1. Essaie ensuite sum.',
 'compteur',2,'La somme des valeurs binaires compte les présences. Pour une moyenne il faudrait encore diviser par la longueur.',
 amorce='valeurs = [0, 1, 0, 1]\ncompteur = 0\n# BOUCLE')
ajouter('03','A06/8','Chercher un code',
 'Dans dev, retrouve la population de la commune dont le code est 01001. Renvoie un nombre.',
 'Le code est déjà l’index. Utilise at avec une chaîne et un nom de colonne.',
 'dev.at["01001", "population"]',860,'La position de la ligne peut changer, le code reste le même. Garde son zéro initial.')
ajouter('03','A09/26','Distinguer une liste de colonnes d’une colonne',
 'Sélectionne les seules colonnes population et km2 de dev. Donne le couple de dimensions de ce sous-tableau.',
 'Avec une liste de deux noms, les doubles crochets gardent les deux axes. Lis ensuite shape.',
 'dev[["population", "km2"]].shape',(27912,2),'Le premier nombre est le nombre de communes, le second le nombre de mesures.')
ajouter('04','A04/4','Refaire la jointure',
 'Joins communes à commerces en conservant toutes les communes et en imposant une clé unique de chaque côté. Renvoie le nombre de cases nb_b207 absentes avant le remplacement par zéro.',
 'merge avec how="left", puis isna et sum.',
 'communes.merge(commerces, on="code", how="left", validate="1:1").nb_b207.isna().sum()',13980,
 'Les 13 980 absences de ligne sont examinées avant le filtrage géographique. Le zéro est justifié par les contrôles du référentiel.')
ajouter('05','A05/3','Retrouver le nombre de lignes réservées',
 'Depuis base, utilise les codes des quatre régions pour compter les communes du test. Ne lis pas leurs scores.',
 'Le masque isin est une suite de booléens. Sa somme est le nombre de True.',
 'base.region.isin(codes_ouest).sum()',6828,
 'Les communes de cet ensemble ne participent à aucun réglage. Les 27 912 autres forment le développement.',
 amorce='codes_ouest = ["24", "28", "52", "53"]')
ajouter('06','A09/11','Créer un rapport',
 'Calcule en une seule division de colonnes la densité de chaque commune de dev. Renvoie ensuite celle du code 01001.',
 'La division associe les valeurs de même index. Utilise loc sur le résultat entre parenthèses.',
 '(dev.population / dev.km2).loc["01001"]',860/15.95,'La densité s’exprime en habitants par kilomètre carré. Aucune autre commune n’intervient dans ce rapport.',.01)
ajouter('06','A17/4','Apprendre une médiane',
 'Ajuste SimpleImputer avec la stratégie médiane sur la seule colonne de revenu de X exprimée en milliers d’euros. Récupère la statistique apprise pour cette colonne.',
 'fit attend une table à deux axes. Lis statistics_[0] après fit.',
 'SimpleImputer(strategy="median").fit(X[["niveau_vie"]]).statistics_[0]',25.8,
 'Cette valeur est propre au développement complet sans rééquilibrage. Dans le projet supervisé, le pipeline la recalcule à chaque apprentissage.')
ajouter('06','A17/11','Transformer les catégories',
 'Ajuste OneHotEncoder sur X[CAT] et renvoie le nombre de colonnes produites, sans ajouter les dix mesures numériques.',
 'Utilise fit_transform puis shape[1].',
 'OneHotEncoder(handle_unknown="ignore").fit_transform(X[CAT]).shape[1]',11,
 'Les cinq rôles et les six tranches donnent onze colonnes. Avec les dix mesures, le pipeline ordinaire en produit vingt et une.')
ajouter('07','A07/5','Étudier une absence',
 'Calcule le pourcentage de revenus non diffusés dans dev. Renvoie une valeur sur 100.',
 'Calcule la moyenne de isna(), puis multiplie par 100.',
 '100 * dev.niveau_vie.isna().mean()',371800/27912,
 'On trouve 3 718 valeurs manquantes sur les 27 912 lignes du développement. Ne transforme pas ces absences en revenus nuls.',.01)
ajouter('07','A08/11','Passer des effectifs à un taux',
 'Dans dev, retiens les populations de 801 à 1 000 inclus et calcule la proportion équipée, entre 0 et 1.',
 'Utilise between puis loc[masque, "presence"].mean().',
 'dev.loc[dev.population.between(801, 1000), "presence"].mean()',694/1428,
 'Il y a 694 communes positives sur 1 428. Un taux d’environ 48,6 % rend la classification démographique difficile.',.001)
ajouter('08','A14/6','Refaire un regroupement',
 'Sur Z, ajuste KMeans avec trois groupes, dix initialisations et random_state=GRAINE. Compte les membres de chaque groupe et renvoie les trois effectifs triés par ordre croissant.',
 'Utilise fit_predict sans y, puis np.bincount et sorted.',
 'sorted(np.bincount(KMeans(n_clusters=3, n_init=10, random_state=GRAINE).fit_predict(Z)))',[4478,9995,13439],
 'Les numéros de groupes sont arbitraires. Le tri compare les tailles sans supposer que le numéro 0 désigne un profil particulier. Reproduis les versions de référence si le résultat varie.')
ajouter('08','A14/17','Lire la projection',
 'Ajuste une ACP complète à deux composantes sur Z et renvoie le pourcentage de variance restituée, sur 100.',
 'Additionne les deux explained_variance_ratio_ et multiplie le résultat par 100.',
 '100 * PCA(n_components=2, svd_solver="full").fit(Z).explained_variance_ratio_.sum()',56.460954,
 'On conserve environ 56,5 % de la variance de six colonnes. On a conservé toutes les communes.',.05)
ajouter('09','A28/2','Classer les scores hors pli',
 'Au seuil 0,50, utilise oof[modele] et y pour retrouver les quatre effectifs du développement, dans l’ordre VN, FP, FN, VP.',
 'confusion_matrix prend la vérité avant la classe prédite. Termine avec ravel().',
 'confusion_matrix(y, oof[modele] >= .50, labels=[0, 1]).ravel()',[16106,2178,1793,7835],
 'Cette matrice réunit les 27 912 prédictions hors pli. Elle diffère de la matrice finale sur l’Ouest.')
ajouter('09','A28/3','Déplacer le seuil',
 'Calcule le rappel obtenu en descendant le seuil de 0,50 à 0,35 dans les prédictions de développement du boosting équilibré. Donne une fraction entre zéro et un.',
 'Avec le masque y == 1, la moyenne des décisions positives donne le rappel.',
 '(oof.loc[y == 1, modele] >= .35).mean()',8449/9628,
 'La règle retrouve 8 449 présences sur 9 628. La précision baisse en contrepartie.',.001)
ajouter('10','A18/6','Entraîner une véritable référence',
 'Complète la ligne de fit sur les seules communes de développement, puis demande la probabilité positive pour une population de 799 habitants. Renvoie un scalaire.',
 'Conserve une colonne nommée population dans une table à deux axes. Dans la matrice des probabilités, prends [0, 1].',
 'reference.fit(X[["population"]], y).predict_proba(une_ligne)[0, 1]',.3685698964,
 'La référence prédit une absence au seuil de 0,50. Cette même population sera moins bien classée par le boosting pour cette commune précise.',.002,
 'reference = Pipeline([("echelle", StandardScaler()),\n                      ("modele", LogisticRegression(C=100, max_iter=3000, random_state=GRAINE))])\nune_ligne = pd.DataFrame({"population": [799]})')
ajouter('11','A16/13','Vérifier une couverture',
 'Rassemble les cinq tableaux d’indices de validation de plis, trie-les et vérifie que tu obtiens exactement toutes les positions de y, une fois chacune. Renvoie un booléen.',
 'np.concatenate, np.sort, np.arange et np.array_equal suffisent.',
 'np.array_equal(np.sort(np.concatenate([v_i for _, v_i in plis])), np.arange(len(y)))',True,
 'Une validation absente ou répétée empêcherait la suite triée de coïncider exactement avec les positions attendues.')
ajouter('11','B11/9','Traduire des positions',
 'Le tableau apprentissage donne des positions globales. Le tableau locales en sélectionne deux à l’intérieur de ce bloc. Retrouve leurs positions globales.',
 'Passe le tableau locales entre les crochets de apprentissage.',
 'apprentissage[locales]',[4,13],
 'Une position locale 2 sélectionne le troisième élément. Ce principe évite de viser accidentellement une ligne externe.',
 amorce='apprentissage = np.array([4, 9, 13])\nlocales = np.array([0, 2])')
ajouter('12','A18/9','Combiner les probabilités des arbres',
 'Les trois premiers arbres réels de la forêt donnent les scores ci-dessous pour La Vernelle. Calcule leur moyenne partielle.',
 'Moyenne les trois probabilités sans les convertir en classes.',
 'np.mean(arbres)',.4230769230769231,
 'Pour la forêt complète, on doit agréger 120 scores. Cette moyenne des trois premiers ne remplace pas celle des 120.',.0001,
 'arbres = np.array([10/13, 0.5, 0.0])')
ajouter('13','A20/3','Compter les exemples à dupliquer',
 'En utilisant les vraies étiquettes du premier apprentissage externe y[a], calcule le nombre de répétitions positives à ajouter pour égaliser les classes.',
 'Le nombre de 1 est y[a].sum(). La formule est N − 2 × n₁.',
 'len(a) - 2 * y[a].sum()',6925,
 '14 627 moins 7 702 vaut 6 925. Les 5 583 lignes du pli externe v ne participent pas au tirage.')
ajouter('13','A21/2','Déplier une grille',
 'Utilise ParameterGrid pour compter les configurations de la grille de boosting. Renvoie le nombre d’ajustements sur trois plis, avant le réajustement.',
 'Le nombre de combinaisons est la longueur de ParameterGrid. Chacune est évaluée trois fois.',
 'len(ParameterGrid(grille)) * 3',48,
 'La grille contient seize combinaisons. Trois validations internes par combinaison produisent 48 ajustements.',
 amorce='grille = {"learning_rate": [.05, .12], "max_iter": [60, 150],\n          "max_leaf_nodes": [7, 23], "min_samples_leaf": [20, 75]}')
ajouter('14','A23/24','Sélectionner avant le test',
 'À partir de validation, calcule le F1 externe moyen par modèle et renvoie le nom de la famille de plus grande moyenne.',
 'Groupe la colonne F1 selon Modèle. Puis applique mean et idxmax, avant tout arrondi.',
 'validation.groupby("Modèle").F1.mean().idxmax()','Boosting équilibré',
 'La moyenne vaut 0,7978. Tu viens de choisir sans utiliser la colonne F1 du test.')
ajouter('15','A31/18','Reconstituer le F1 de test',
 'À partir de la matrice du test ci-dessous, réécris la formule du F1 avec les seuls vp, fp et fn. Renvoie un nombre entre zéro et un.',
 'Le numérateur est deux fois vp.',
 '2 * vp / (2 * vp + fp + fn)',.835150738,
 'Le F1 vaut environ 0,8352, calculé sur 6 828 communes. Le taux de bonnes réponses est une autre mesure.',.0001,
 'vn, fp, fn, vp = confusion_matrix(test.presence, test[modele] >= .50, labels=[0, 1]).ravel()')
ajouter('16','B12/14','Mesurer ce que coûte la réduction',
 'Renvoie la variation du F1 en points entre la variante « Deux axes ACP » et la référence « Douze variables ». Respecte le sens essai moins référence.',
 'Soustrais les moyennes indiquées par leurs noms, puis multiplie le résultat par cent.',
 '100 * (moyennes["Deux axes ACP"] - moyennes["Douze variables"])',-14.1923,
 'Le signe négatif signifie une perte d’environ 14,19 points. Il s’agit du résultat de cette représentation et de cette logistique.',.01,
 'moyennes = essais.groupby("Essai").F1.mean()')

assert len(exos)==24
def produire(corrige):
    titre='Corrigé raisonné' if corrige else 'Atelier à compléter'
    fichier=('Corrige_ML' if corrige else 'Atelier_ML')+'.ipynb'
    autre=('Atelier_ML' if corrige else 'Corrige_ML')+'.ipynb'
    n=nb.v4.new_notebook(metadata={'kernelspec':{'name':'python3','display_name':'Python 3','language':'python'},'language_info':{'name':'python','version':'3.11'},'colab':{'provenance':[],'toc_visible':True}})
    def md(i,t):n.cells.append(nb.v4.new_markdown_cell(dedent(t).strip(),id=i))
    def code(i,t):
        compile(t,i,'exec')
        n.cells.append(nb.v4.new_code_cell(dedent(t).strip(),id=i))
    md('titre', f"""# Boulangeries · {titre}

**24 exercices Python** pour passer de la lecture à l’écriture. Le TP est séparé des deux carnets du projet.

[Revenir au cours]({pages}) · [Ouvrir {'les exercices' if corrige else 'le corrigé'} dans Colab]({hub}{autre}) · [Sources et données](https://github.com/VitalysRDT/ml-boulangeries-france/tree/{pin}/data)

"""+("""Avant de regarder une cellule, essaie de prédire son résultat. Le contrôle affiche le nombre ou la réponse, puis un paragraphe explique l’interprétation et la limite. Les prédictions du projet sont lues telles quelles, à l’exception de la régression de référence que tu refais à l’exercice 16.""" if corrige else """Fais une copie personnelle. Exécute les trois cellules d’installation ci-dessous, puis avance dans l’ordre avec **Maj + Entrée**. Remplace `None` dans la ligne de réponse par ton expression. L’exercice 2 demande aussi une boucle. Une cellule non complétée donne un indice et te laisse poursuivre. Ne modifie pas les appels à `verifier`. Si le noyau redémarre, relance les trois cellules d’installation et les exercices déjà remplis.

Le test de correction sert à comparer ta sortie à un résultat de référence. L’objectif est de retrouver les résultats par le calcul et de savoir justifier tes instructions. Les nombres sont contrôlés avec une petite tolérance.""".replace('`',chr(96))))
    md('aide','''## Préparer l’atelier

Les bibliothèques de référence sont NumPy 2.2.6, pandas 2.3.3, scikit-learn 1.7.2 et Matplotlib 3.10.8. Avec le dossier hors ligne, lance Jupyter dans l’environnement indiqué dans requirements.txt à côté des fichiers. Dans Colab, les extraits et résultats sont lus directement depuis la version GitHub figée. L’exécution réutilise les prédictions afin de ne pas répéter toutes les recherches de paramètres.

La première cellule définit les imports et le petit vérificateur de réponses. La deuxième lit les données. La troisième reconstitue les entrées, les profils et les plis. Même si les lignes du test sont disponibles pour les exercices finaux, les réglages sont ceux du projet figé.''')
    code('outils',outils)
    code('fichiers',acces)
    code('tableaux',transfo)
    for i,(ch,ptr,t,objectif,hint,sol,expected,explanation,tol,prefix) in enumerate(exos,1):
        a,b=ptr.split('/')
        md(f'sujet-{i}',f'## {i:02} · {t}\n\n{objectif}\n\n[Leçon {ch}]({pages}#cours/{ch}) · [Voir le code {a}, ligne {b}]({pages}#code/{ptr})')
        prefix=prefix.replace('# BOUCLE','for v_i in valeurs:\n    compteur += v_i' if corrige else '# Écris la boucle ici puis affecte le contenu du compteur à la réponse.')
        value=sol if corrige else 'None'
        tcode=(prefix+'\n' if prefix else '')+f'reponse_{i:02} = {value}\nverifier({i}, reponse_{i:02}, {expected!r},\n         {hint!r}, tolerance={tol})'
        code(f'reponse-{i}',tcode)
        if corrige:md(f'lecture-{i}',explanation)
    md('bilan','''## Vérifie ta progression

Le dernier contrôle reprend les exercices qui ont réussi dans la session. Choisis ensuite trois réponses et explique leur résultat à voix haute. Pour aller plus loin, désigne une ligne qui provoquerait une fuite de données si elle était déplacée avant la séparation.

[Simulation d’oral]('''+pages+'''#oral) · [Revoir tes erreurs dans le quiz du site]('''+pages+'''#exercices/erreurs)

Source : Insee, BPE 2025, recensement et Filosofi 2023, aires d’attraction 2020, géographie 2026. Résultats du projet Boulangeries, version 2923fa6.''')
    code('avancement','''a_revoir = sorted(set(range(1, 25)) - reussis)
print(f"{len(reussis)} / 24 exercices réussis.")
if a_revoir:
    print("À faire ou à revoir", a_revoir)
else:
    print("Les 24 contrôles sont passés. Explique maintenant tes choix sans lire le code.")''')
    nb.validate(n)
    nb.write(n,base/'pratique'/fichier)
    print(fichier,len(exos),len(n.cells))
produire(False)
produire(True)
