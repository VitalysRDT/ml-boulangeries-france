"""Assembler les données des animations et vérifier les résultats des lots indépendants."""
from pathlib import Path
import sys, json, shutil, math, statistics
from voix import CACHE,R
from montage import sauver
W=Path('work')
def lots():
    src=R.parents[1]/'ml-boulangeries-france'
    (W/'input').mkdir(parents=True,exist_ok=True)
    j=[]
    for t,noms in {'carte':'communes mairies indicateurs commerces','validation':'predictions_validation','detail':'indicateurs communes predictions_test','test':'predictions_test'}.items():
        f='soutenance/verifier.py'
        inputs=[f]
        for n in noms.split():
            p=W/'input'/(n+'.csv.gz')
            ref=src/('resultats' if n.startswith('pred') else 'data')/p.name
            shutil.copyfile(ref,p)
            assert p.read_bytes()==ref.read_bytes()
            inputs.append(str(p))
        j.append({'host':'auto','cmd':['@python',f,t],'inputs':inputs,'outputs':['work/'+t+'.json']})
    sauver(W/'verifications.json',j)
def regrouper():
    def lire(k):
        dest=sorted((W/'calculs').glob('*/work/'+k+'.json'))+[W/(k+'.json')]
        res=[json.loads(p.read_text()) for p in dest if p.exists()]
        assert res and all(x==res[0] for x in res),k
        return res[0]
    d=json.loads(Path('.contenu/chiffres.json').read_text())
    geo=lire('carte');detail=lire('detail')
    test=lire('test');cv=lire('validation')
    assert len(geo['points'])==34740 and sum(r[0] for r in geo['tranches'])==27912
    assert sum(r[1] for r in geo['tranches'])==9628
    assert sorted(test.keys())==sorted(cv.keys())==sorted(d['confusion'].keys())
    for row in d['test']:
        nom=row['Modèle']
        assert test[nom][0]==d['confusion'][nom] and abs(test[nom][1]-row['F1'])<1e-8
        assert abs(statistics.mean(x[1] for x in cv[nom])-row['F1 validation'])<1e-8
    for ligne in d['cv']:
        assert abs(ligne['F1']-cv[ligne['Modèle']][ligne['Pli']-1][1])<1e-8
    for cas,code in zip(detail['cas'],('36233','28254')):
        t=d['communes'][code]
        assert t['nom']==cas[0] and t['population']==cas[1] and abs(t['score']-cas[3])<1e-8
        assert int(t['nb_b207']>0)==cas[4]
    assert sum(x[0] for x in detail['regions'].values())==6828
    assert len(d['profils']['points'])==2400
    assert all(len(p)==5 and max(map(abs,p[:3]))<10 and p[3] in (0,1,2) for p in d['profils']['points'])
    assert abs(sum(d['profils']['variance'][:2])-.56461)<1e-5
    assert [p['n'] for p in d['profils']['resume']]==[13439,9995,4478]
    assert [p['habitants'] for p in d['profils']['resume']]==[537,395,177]
    grille=[p for p in d['grilles'] if p['Modèle']=='Boosting équilibré']
    assert len(grille)==16
    sel=max(grille,key=lambda p:p['F1 moyen'])
    assert (sel['learning_rate'],sel['max_iter'],sel['max_leaf_nodes'],sel['min_samples_leaf'])==(.12,150,7,20)
    del d['profils']['noms']
    d={k:d[k] for k in ('cv','test','confusion','plis','profils','importance','essais','apprentissage')}
    sauver(CACHE/'graphiques.json',dict(**d,**detail,**geo,grille=grille))
    print('50 validations, 10 matrices de test, 34 740 coordonnées et 2 cas concordants.')
if __name__=='__main__':
    if '--lots' in sys.argv:lots()
    else:regrouper()
