"""Contrôles indépendants des tableaux publics. Python standard, sans réseau."""
from pathlib import Path
import csv,gzip,json,sys,bisect,collections,math
R=Path("work/input")
def lire(n):
    with gzip.open(R/(n+'.csv.gz'),'rt',encoding='utf-8',newline='') as src:
        return {r['code']:r for r in csv.DictReader(src)}
def stats(rows,nom):
    c=[0,0,0,0]
    for r in rows:c[2*int(r['presence'])+int(float(r[nom])>=.5)]+=1
    a,b,d,e=c
    return [c,2*e/(2*e+b+d)]
def courbes(jeu):
    d=lire('predictions_'+jeu)
    ev=jeu=='test'
    assert len(d)==(6828 if ev else 27912)
    noms=[k for k in next(iter(d.values())) if k not in ('code','presence','pli')]
    assert len(noms)==10 and sum(int(v['presence']) for v in d.values())==(2944 if ev else 9628)
    if ev:
        return {n:stats(d.values(),n) for n in noms}
    return {n:[stats([r for r in d.values() if int(r['pli'])==p],n) for p in range(1,6)] for n in noms}
def carte():
    c=lire('communes')
    m=lire('mairies')
    v=lire('indicateurs')
    b=lire('commerces')
    assert (len(c),len(b),len(set(c)-set(b)))==(34875,20895,13980)
    p=[];tranches=[[0,0] for _ in range(10)];groupes=[[0,0],[0,0]]
    vide=0
    for k in sorted(c):
        if len(c[k]['dep'])!=2:continue
        n=int(v[k]['population'])
        if n==0:continue
        reg=int(c[k]['region'])
        test=reg in (24,28,52,53)
        y=int(float(b.get(k,{}).get('nb_b207',0))>0)
        u,w=float(m[k]['lon']),float(m[k]['lat'])
        assert -6<u<10 and 41<w<52
        p.append([round(u,5),round(w,5),reg if test else 0])
        if test: continue
        vide+=int(not v[k]['niveau_vie'])
        i=bisect.bisect_left([100,200,400,600,800,1000,1500,2000,5000],n)
        tranches[i][0]+=1
        tranches[i][1]+=y
        if 700<n<=900:
            j=int(float(v[k]['emplois_salaries'])*100/n>=10)
            groupes[j][0]+=1
            groupes[j][1]+=y
    assert len(p)==34740 and sum(x[2]!=0 for x in p)==6828
    assert (tranches[0],tranches[5],tranches[-1])==([3256,76],[1428,694],[1705,1702])
    assert groupes==[[834,264],[857,466]] and vide==3718
    return dict(points=p,tranches=tranches,emplois=groupes,manques=vide)
def detail():
    d=lire("predictions_test")
    v=lire("indicateurs")
    c=lire('communes')
    n='Boosting équilibré'
    groupes={r:[l for k,l in d.items() if c[k]['region']==r] for r in ['24','28','52','53']}
    taille=[l for k,l in d.items() if 800<int(v[k]['population'])<=1000]
    assert len(taille)==434
    er=[sum(int(l['presence'])!=int(float(l[mod])>=.5) for l in taille) for mod in ('Population',n)]
    assert er==[200,162]
    cas=[]
    for code in ['36233','28254']:
        pred=float(d[code][n])
        vrai=int(d[code]['presence'])
        assert int(pred>=.5)!=vrai
        pop=int(v[code]['population'])
        cas.append([c[code]['nom'],pop,100*float(v[code]['emplois_salaries'])/pop,pred,vrai])
    assert [a[1] for a in cas]==[799,801]
    return dict(regions={r:[len(t),sum(int(l['presence']) for l in t),stats(t,n)[1]] for r,t in groupes.items()},cas=cas,erreurs=er)
if __name__=='__main__':
    t=sys.argv[1]
    assert t in ('carte','validation','test','detail')
    data={'carte':carte,'detail':detail}.get(t,lambda:courbes(t))()
    Path('work',t+'.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False),encoding='utf-8')
    print(t,len(data))
