"""Instrumenter les cellules d'origine vérifiées pour les laboratoires. Aucune modification du projet."""
import hashlib
import json
from pathlib import Path
import base64,os,sys
import numpy as np
import pandas as pd
import nbformat
from sklearn.metrics import f1_score
from sklearn.model_selection import ParameterGrid
from sklearn.base import clone
base=Path(__file__).resolve().parents[1]
src=base.parent/'ml-boulangeries-france'
os.chdir(src)
f=src/'01_Boulangeries.ipynb'
assert hashlib.sha256(f.read_bytes()).hexdigest()=='5cf9e2716bb18608027e89367aeb90536a37ecdcc37285c350a261a052914400'
n=nbformat.read(f,4)
ctx={}
for c in n.cells:
    if c.cell_type=='code' and c.execution_count in [1,2,3,4,5,9,16,17,18,19,20,21,22]:
        exec(compile(c.source, f'A{c.execution_count:02}', 'exec'),ctx)
dev,y,X,df,idx,plis=(ctx[q] for q in ['dev','y','X','base','masque_test','externes'])
pred=pd.read_csv(src/'resultats/predictions_test.csv.gz',dtype={'code':str}).set_index('code')
avec=ctx['X_tout'].loc[idx]
assert pred.index.equals(avec.index)
D=base/'.contenu'
data=json.loads((D/'chiffres.json').read_text())
d={}
def lines(df):
    return json.loads(df.to_json(orient='records',force_ascii=False))
# Les coordonnées en centièmes de millidegré et un code de groupe suffisent à la carte.
points=np.zeros(len(df),dtype=[('x','<i2'),('y','<i2'),('r','u1')])
points['x']=(df.lon*1000).round().astype(int)
points['y']=((df.lat-46)*1000).round().astype(int)
points['r']=df.region.map({'24':1,'28':2,'52':3,'53':4}).fillna(0).astype(int)
assert list(np.bincount(points['r']))==[27912,1754,2644,1228,1202]
d['carte']=base64.b64encode(points.tobytes()).decode()
d['regions']=[]
for k,nm in ctx['OUEST'].items():
   m=idx&df.region.eq(k)
   p=pred.loc[df.index[m]]
   d['regions'].append({'nom':nm,'n':len(p),'presence':int(p.presence.sum()),**ctx['mesures_classe'](p.presence,p['Boosting équilibré'])})
d['corr']=X[ctx['NUM']].assign(presence=y).corr().round(5).values.tolist()
d['num']=ctx['NUM']
pop=[0,100,200,400,600,800,1000,1500,2000,5000,np.inf]
bins=['1–100','101–200','201–400','401–600','601–800','801–1 000','1 001–1 500','1 501–2 000','2 001–5 000','> 5 000']
q=dev.groupby(pd.cut(dev.population,pop,labels=bins),observed=True).presence.agg(['size','sum','mean'])
d['population']=lines(q.rename_axis('taille').reset_index())
q=dev.groupby([pd.cut(dev.population,[300,500,700,900,1100,1300,1500],labels=['301–500','501–700','701–900','901–1 100','1 101–1 300','1 301–1 500']),X.emplois_100.ge(10)],observed=True).presence.agg(['size','sum','mean'])
d['emploi']=lines(q.reset_index())
r=df.loc[idx,['population','presence']].copy()
r['erreurs']=(pred['Boosting équilibré']>=.5)!=pred.presence
r['reference']=(pred['Population']>=.5)!=pred.presence
d['erreurs']=lines(r.groupby(pd.cut(r.population,pop,labels=bins),observed=True).agg(n=('presence','size'),t=('erreurs','sum'),p=('reference','sum')).rename_axis('taille').reset_index())
# Figer les choix déjà publiés. Le réajustement sert uniquement à inspecter les prédictions.
familles=ctx['familles']()
m=familles['Population'].set_params(modele__C=100.).fit(X,y)
sc=m[0].named_transformers_['num'][1]
d['logit']={'mu':float(sc.mean_[0]),'s':float(sc.scale_[0]),'w':float(m[1].coef_[0,0]),'b':float(m[1].intercept_[0])}
print('Logistique à une variable',d['logit'],flush=True)
d['logit']['limite']=d['logit']['mu']-d['logit']['s']*d['logit']['b']/d['logit']['w']
np.testing.assert_allclose(m.predict_proba(avec)[:,1],pred.Population,atol=.000001)
reg=ctx['preparation'](X.columns).fit(X)
d['preparation']={'noms':reg.get_feature_names_out().tolist(),'mediane':reg.named_transformers_['num'][0].statistics_.tolist(),
 'mu':reg.named_transformers_['num'][1].mean_.tolist(),'std':reg.named_transformers_['num'][1].scale_.tolist()}
print('Dimensions',len(d['preparation']['noms']),len(ctx['preparation'](X.columns,2).fit(X).get_feature_names_out()))
# Démonstration avec un cas à revenu manquant. Les communes de développement sont affichées sans prédiction d'entraînement.
manquant=X.niveau_vie.isna().idxmax()
d['manquant']=manquant
details=data['communes']
details[manquant]={**json.loads(df.loc[manquant].to_json(force_ascii=False)), 'code':manquant, 'test':False}
exemples={}
for name,details_ex in details.items():
    if name not in df.index:continue
    exemples[name]={'nom':str(df.at[name,'nom']),'raw':details_ex,
                    'x':json.loads(ctx['X_tout'].loc[name].to_json(force_ascii=False)),
                    'z':reg.transform(ctx['X_tout'].loc[[name]])[0].round(7).tolist()}
d['exemples']=exemples
codes=['36233','28254','44109','44009','35238','29019']
for mot in [0,1]:
    indices=pred.index[(pred.presence==mot)&((pred['Boosting équilibré']>=.5)==bool(mot))]
    codes.append((df.loc[indices,'population']-800).abs().idxmin())
a=avec.loc[codes]
# Une vraie forêt, son arbre n°1 et ses 120 scores. On ne forme pas d'arbre seul.
foret=familles['Forêt'].fit(X,y)
z=foret[0].transform(a)
arbres=np.column_stack([e.predict_proba(z)[:,1] for e in foret[1].estimators_])
np.testing.assert_allclose(arbres.mean(axis=1),pred.loc[codes,'Forêt'],atol=1e-8)
arbre=foret[1].estimators_[0]
chemins=[]
for i in range(len(codes)):
 trace=[]
 for node in arbre.decision_path(z[i:i+1]).indices:
    tr=arbre.tree_;feat=int(tr.feature[node])
    trace.append({'feature':feat,'seuil':float(tr.threshold[node]),'valeur':None if feat<0 else float(z[i,feat]),
                  'n':int(tr.n_node_samples[node]),'gini':float(tr.impurity[node]),'p':float(tr.value[node,0,1]/tr.value[node].sum())})
 chemins.append(trace)
draw=ctx['dupliquer'](y,np.arange(len(y)),2127)
m=familles['Boosting réglé'].set_params(modele__learning_rate=.12,modele__max_iter=150,modele__max_leaf_nodes=7,modele__min_samples_leaf=20)
m.fit(X.iloc[draw],y[draw])
stades=np.stack([q[:,1] for q in m[1].staged_predict_proba(m[0].transform(a))],axis=1)
np.testing.assert_allclose(stades[:,-1],pred.loc[codes,'Boosting équilibré'],atol=1e-8)
stack=ctx['empilement'](ctx['plis'](y,3)).fit(X,y)
np.testing.assert_allclose(stack.predict_proba(a)[:,1],pred.loc[codes,'Stacking'],atol=1e-7)
d['melange']={'w':stack.final_estimator_.coef_[0].tolist(),'b':float(stack.final_estimator_.intercept_[0])}
predictions=stack.transform(a)
d['modeles']=[]
for i,code in enumerate(codes):
 d['modeles'].append({'code':code,'nom':str(df.at[code,'nom']),'dep':str(df.at[code,'dep']),'pop':int(df.at[code,'population']),
  'arbres':arbres[i].round(8).tolist(),'chemin':chemins[i],'stades':stades[i].round(8).tolist(),'bases':predictions[i].round(8).tolist(),
  'scores':json.loads(pred.loc[code].to_json(force_ascii=False))})
print('Traces validées',[(u['code'],u['nom'],u['pop'],len(u['chemin'])) for u in d['modeles']])
# Un exemple d'une vraie commune qui passe dans les deux boucles.
ex=dev.index.get_loc('01001')
d['ligne_exemple']=[]
for ai,vi in plis:
    if ex not in ai:
        d['ligne_exemple'].append({'externe':True,'interne':None})
        continue
    local=int(np.flatnonzero(ai==ex)[0])
    pairs=ctx['plis'](y[ai],3)
    d['ligne_exemple'].append({'externe':False,'interne':next(j for j,(_,vv) in enumerate(pairs) if local in vv),'local':local})
(D/'traces.json').write_text(json.dumps(d,ensure_ascii=False,allow_nan=False,separators=(',',':')))
print(d['ligne_exemple'],d['melange'],d['logit'])
