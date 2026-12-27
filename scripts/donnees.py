"""Dériver les mesures et les nuages des fichiers gelés, sans requête réseau."""
from pathlib import Path
import numpy as np
import pandas as pd
import json
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import roc_curve,precision_recall_curve,confusion_matrix, f1_score
from sklearn.model_selection import StratifiedKFold
from threadpoolctl import threadpool_limits

t=threadpool_limits(limits=1)
dossier=Path(__file__).resolve().parents[1]
src=dossier.parent/'ml-boulangeries-france'
out=dossier/'.contenu'
out.mkdir(exist_ok=True)
def ecrire(f, o):
    (out/f).write_text(json.dumps(o,separators=(',',':'),ensure_ascii=False,allow_nan=False))
def lire(nom,sous='data'):
    return pd.read_csv(src/sous/nom,dtype={k:str for k in ('code','dep','region','categorie','taille_aire')})
communes,mairies,equip,indicateurs=[lire(k+'.csv.gz') for k in ['communes','mairies','commerces','indicateurs']]
total=communes.merge(equip,on='code',how='left',validate='1:1')
total=total[total.dep.str.len()==2].merge(indicateurs,on='code',validate='1:1').merge(mairies,on='code',validate='1:1')
df=total[total.population>0].set_index("code").sort_index()
is_test=df.region.isin(['24','28','52','53'])
dev=df[~is_test]; test=df[is_test]
assert (len(df),len(dev),len(test))==(34740,27912,6828)
pred=lire('predictions_validation.csv.gz','resultats').set_index('code')
fin=lire('predictions_test.csv.gz','resultats').set_index('code')
assert pred.index.equals(dev.index) and fin.index.equals(test.index)
y=pred.presence.to_numpy()
assert (y==dev.nb_b207.gt(0)).all()
def orientation(base):
    # Le sens du troisième axe est arbitraire et choisi pour une rotation directe.
    acp=PCA(n_components=3,svd_solver='full').fit(base)
    mat=acp.components_.copy()
    if np.linalg.det(mat)<0:mat[-1]*=-1
    return mat
# Petit exemple à trois attributs réels pour figurer les déplacements des centres.
e=dev.sample(102,random_state=2027)
detail=np.column_stack([e.secondaires/e.logements,e.vacants/e.logements,e.proprietaires/e.principales])
s=StandardScaler().fit_transform(detail)
mat=orientation(s)
centres=s[[8,14,73]]
trace=[]
for no in range(10):
    groupes=np.argmin(((s[:,None,:]-centres[None,:,:])**2).sum(axis=2),axis=1)
    trace.append({'centres':centres.round(5).tolist(),'assign':groupes.tolist()})
    suivants=np.stack([s[groupes==i].mean(0) for i in range(3)])
    if np.allclose(centres,suivants):break
    centres=suivants
print('Exemple',len(trace),'étapes',np.bincount(groupes), 'extremes',s.min(axis=0),s.max(axis=0))
ecrire('exemple.json',{'points':s.round(5).tolist(),'etapes':trace,'axes':mat.tolist(),'noms':e.nom.tolist(),'cible':e.nb_b207.gt(0).astype(int).tolist()})
a=np.column_stack([dev.pop_15_64/dev.population,dev.pop_menages/dev.principales,dev.secondaires/dev.logements,dev.vacants/dev.logements,dev.proprietaires/dev.principales,dev.niveau_vie/1000])
z=StandardScaler().fit_transform(SimpleImputer(strategy='median').fit_transform(a))
k=KMeans(n_clusters=3,n_init=10,random_state=2027).fit_predict(z)
ordre=np.argsort([a[k==i,2].mean() for i in range(3)])
classes=np.argsort(ordre)[k]
acp=PCA(n_components=3,svd_solver='full').fit(z)
plan=acp.transform(z)
assert list(np.bincount(classes))==[13439,9995,4478]
print('Variance',acp.explained_variance_ratio_)
assert round(acp.explained_variance_ratio_[:2].sum(),3)==.565
ech=np.random.default_rng(42).choice(np.arange(len(z)),size=2400,replace=False)
profils={'variance':acp.explained_variance_ratio_.tolist(),'points':np.column_stack([plan[ech],classes[ech],y[ech]]).round(3).tolist(),
 'noms':dev.nom.iloc[ech].tolist(),'resume':[{'n':int((classes==i).sum()),'presence':float(y[classes==i].mean()),'habitants':float(dev.population[classes==i].median()),'centres':np.nanmean(a[classes==i],0).round(4).tolist()} for i in range(3)]}
NOM='Boosting équilibré'
def recapitule(v,p):
    tn,fp,fn,tp=confusion_matrix(v,p).ravel()
    return [int(x) for x in (tn,fp,fn,tp)]
def balayer(nom):
    pr=pred[nom].to_numpy()
    fpr,tpr,th=roc_curve(y,pr)
    prec,rap,ts=precision_recall_curve(y,pr)
    def courbe(*args):
        data=np.column_stack(args)
        return data[np.unique(np.linspace(0,len(data)-1,300).astype(int))].round(5).tolist()
    return {'seuils':[recapitule(y,pr>=s/100) for s in range(101)],'roc':courbe(fpr,tpr),'pr':courbe(rap,prec)}
# Grilles, scores, courbes observés dans les carnets. Aucun réajustement au test.
def resultats(name):
    t=lire(name+'.csv','resultats')
    return json.loads(t.to_json(orient='records',force_ascii=False))
cv=resultats('validation')
for row in cv:del row['Temps (s)']
details={}
for code in ['01001','01002','01004','36233','28254','44109','75056','95527','44009','35238','29019','69123','33063','59350','13055']:
    if code not in df.index:continue
    a1=json.loads(df.loc[code].to_json(force_ascii=False))
    a1.update(score=float((fin if is_test.at[code] else pred).at[code,NOM]),code=code,test=bool(is_test.at[code]))
    details[code]=a1
paires=list(StratifiedKFold(n_splits=5,shuffle=True,random_state=2027).split(dev,y))
plis=[]
for i,(a1,v) in enumerate(paires):
    assert (pred.pli.to_numpy()[v]==i+1).all()
    internes=list(StratifiedKFold(n_splits=3,shuffle=True,random_state=2027).split(dev.iloc[a1],y[a1]))
    plis.append({'tr':np.bincount(y[a1]).tolist(),'val':np.bincount(y[v]).tolist(),
                 'internes':[{'tr':np.bincount(y[a1[ia]]).tolist(),'val':np.bincount(y[a1[iv]]).tolist()} for ia,iv in internes]})
donnees={'profils':profils,'seuils':{k:balayer(k) for k in (NOM,'Population','Forêt','Logistique','Boosting réglé','Logit équilibré','Stacking','Degré 2','Boosting')},'plis':plis,'communes':details,'cv':cv,'apprentissage':resultats('apprentissage'),'test':resultats('test'),'essais':resultats('essais'),'importance':resultats('importance'),'reglages':resultats('reglages_plis'),'grilles':resultats('grilles'),'confusion':{k:recapitule(fin.presence,fin[k]>=.5) for k in fin.columns if k!='presence'}}
assert donnees["confusion"][NOM]==[3196,688,340,2604]
ecrire('chiffres.json',donnees)
print(plis[0])
print({k:donnees["seuils"][NOM]['seuils'][k] for k in (35,50,65)})

