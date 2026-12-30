"""Montage audio au 1/30 s, repères de projection, pistes de sous-titres et chapitrage."""
from controler import entendus,normaliser
from voix import CACHE,R,recit,chemin
from reperes import *
import re,json,math,difflib,subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from functools import lru_cache
from scipy.signal import butter,sosfilt
from pathlib import Path
FREQ=24000
FPS=30
N=FREQ//FPS
METRE=pyln.Meter(FREQ)
FILTRE=butter(2,62,fs=FREQ,btype='highpass',output='sos')
def sauver(p,x):
    Path(p).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False))
def minute(x,sep='.'):
    v=round(1000*x);return f'{v//3600000:02d}:{v//60000%60:02d}:{v//1000%60:02d}{sep}{v%1000:03d}'
def phraser(texte):
    # Lier les milliers, les unités, les guillemets et les espaces précédant une ponctuation.
    texte=re.sub(r'(?<=\d) (?=\d{3}\b)','\u202f',texte.strip())
    texte=texte.replace(' %','\u202f%').replace(' ?','\u202f?').replace('« ','«\xa0').replace(' »','\xa0»')
    return texte.split(' ')
def synchroniser(a,d):
    affiches=phraser(a['texte'])
    source=[(p,k) for k,m in enumerate(affiches) for p in normaliser(m)]
    asr=entendus(a)
    cible=[(p,i,f) for m,i,f in asr for p in normaliser(m)]
    liens=difflib.SequenceMatcher(None,[v[0] for v in source],[v[0] for v in cible],autojunk=False)
    calage={}
    for i,j,n in liens.get_matching_blocks():
        for r in range(n):
            x=source[i+r][1]
            calage.setdefault(x,cible[j+r][1])
    calage[0]=0;calage[len(affiches)]=d
    # Les nombres et noms propres peuvent être entendus avec une autre orthographe.
    ts=np.interp(np.arange(len(affiches)),sorted(calage),[calage[i] for i in sorted(calage)])
    return [[m,round(max(0,min(float(z),d)),3)] for m,z in zip(affiches,ts)]
def sous_titres(mots,d):
    # Optimisation des césures. Une ou deux lignes, regroupées par sens et par durée.
    t=[m[1] for m in mots]+[d]
    tx=[m[0] for m in mots]
    n=len(tx)
    def mauvaise(x):
        return x.lower() in ('la','le','les','du','des','un','une','de','avec','et','à','aux','en','au','mon','que','qui','sans','par','plus','sur','ces','sa','son','ne','dans','pour','dont','vers','où','entre','je','ma','cette','ses','deux','ou','trois','me','si','mes','vous','a','j’ai','quatre','notre','se','qu’il','dix','qu’on')
    def coupe(k):
        if k==n:return -10
        if tx[k-1][-1] in '.!?':return -18
        if tx[k-1][-1] in ',':return -8
        if mauvaise(tx[k-1]):return 21
        if tx[k].lower() in ['que','qui','pour','et','mais','sans','sur','si','avec','en','dans','par','contre','à']:return -3
        return 3
    @lru_cache(None)
    def suite(i):
        if i==n:return 0,[]
        opt=(1e10,[])
        for j in range(i+1,n+1):
            s=' '.join(tx[i:j])
            if len(s)>82:break
            lt=t[j]-t[i]
            c=11+coupe(j)+max(0,1.5-lt)*36+max(0,lt-5.25)*14+max(0,len(s)/(lt+.01)-20)*1.1
            c+=abs(lt-3.7)*1.1+(6 if len(s)<15 else 0)
            if j-i<2:c+=30
            if len(s)<43:lin=s
            else:
                choix=[]
                for k in range(i+1,j):
                    l1,l2=' '.join(tx[i:k]),' '.join(tx[k:j])
                    if max(len(l1),len(l2))<=43:choix.append((.52*abs(len(l1)-len(l2))+.6*coupe(k),l1+'\n'+l2))
                if not choix:continue
                p,lin=min(choix);c+=p*.34
            v,r=suite(j)
            if c+v<opt[0]:opt=(c+v,[[round(t[i],3),round(t[j],3),lin]]+r)
        return opt
    blocs=suite(0)[1]
    assert blocs and ''.join(''.join(s.split()) for a,b,s in blocs)==''.join(''.join(s.split()) for s in tx)
    return blocs
def son(a,avant,apres):
    x,rate=sf.read(chemin(a))
    assert rate==FREQ and x.ndim==1 and np.isfinite(x).all()
    x=sosfilt(FILTRE,x)
    x*=10**((-18.2-METRE.integrated_loudness(x))/20)
    # Protection douce des transitoires. Garder les souffles et le rythme naturel.
    x=np.sign(x)*(np.minimum(.66,abs(x))+.19*np.tanh(np.maximum(0,abs(x)-.66)/.19))
    x[:24]*=np.linspace(0,1,24);x[-120:]*=np.linspace(1,0,120)
    d=len(x)/rate
    frames=math.ceil((avant+d+apres)*FPS-1e-6)
    y=np.zeros(frames*N,dtype=np.float32)
    debut=round(avant*FREQ);y[debut:debut+len(x)]=x
    m=synchroniser(a,d)
    cc=sous_titres(m,d)
    a.update(mots=m,cc=cc,duree=round(d,4),offset=avant,frames=frames)
    return y
def main():
    t=recit(); sons={}
    for k,a in enumerate(t):
        change=k==0 or t[k-1]['scene']!=a['scene']
        a['chapitre']=PLANS[a['scene']][0]
        bonus={'ouverture':.08,'enigme':.94,'solde':.29,'choix':.22,'prudence':.18,'retour':.29,'fin':1.60}.get(a['nom'],0)
        entre=.20 if change else .10
        if a['nom']=='ouverture':entre=.90
        sons[a['nom']]=son(a,entre,.16+bonus)
    projet={'fps':FPS,'chapitres':CHAPITRES,'plans':PLANS,'versions':{},'prises':[]}
    for i,a in enumerate(t):
        scene=[x for x in t if x['scene']==a['scene']]
        a['planDebut']=sum(x['frames'] for x in t[:i] if x['scene']==a['scene'])/FPS
        a['planDuree']=sum(x['frames'] for x in scene)/FPS
        a['premier']=a is scene[0];a['dernier']=a is scene[-1]
        projet['prises'].append({k:v for k,v in a.items() if k not in ('style','dit','court')})
    for version in VERSIONS:
        v=[a for a in t if quels(a,version)]
        assert all(x in {a['nom'] for a in t} for x in INTERMEDIAIRE)
        dst=CACHE/version;dst.mkdir(exist_ok=True)
        x=np.concatenate([sons[a['nom']] for a in v])
        assert np.max(abs(x))<.9 and np.isfinite(x).all()
        sf.write(dst/'piste.wav',x,FREQ,subtype='PCM_24')
        morceaux=[];cc=[];plans=[];chaps=[];pos=0
        for i,a in enumerate(v):
            seconde=pos/FPS
            if not plans or plans[-1]['scene']!=a['scene']:
                plans.append(dict(debut=round(seconde,3),scene=a['scene'],titre=PLANS[a['scene']][1]))
            if not chaps or chaps[-1]['numero']!=a['chapitre']:
                chaps.append(dict(debut=round(seconde,3),numero=a['chapitre'],titre=CHAPITRES[a['chapitre']-1][0]))
            z=seconde+a['offset']
            for j,(s,e,texte) in enumerate(a['cc']):
                cc.append([round(z+s,3),round(z+e-.025+(.11 if j+1==len(a['cc']) else 0),3),texte])
            morceaux.append(dict(nom=a['nom'],scene=a['scene'],debut=round(seconde,3),f=pos,voix=round(z,3),texte=a['texte']))
            pos+=a['frames']
        duree=pos/FPS
        assert len(chaps)==len(CHAPITRES) and all(cc[i][1]<=cc[i+1][0] for i in range(len(cc)-1))
        print(version,minute(duree),len(v),'prises',len(plans),'plans',len(cc),'sous-titres',round(METRE.integrated_loudness(x),1),'LUFS')
        meta=';FFMETADATA1\ntitle=Une commune a-t-elle une boulangerie ?\nartist=Vitalys Rougetet--De Troyane\ncomment=Simulation de soutenance personnelle. Voix Gemini 3.8 Flash TTS. Données Insee et API Géo.\n'
        for i,cp in enumerate(chaps):
            fin=chaps[i+1]['debut'] if i+1<len(chaps) else duree
            meta+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(cp['debut']*1000)}\nEND={round(fin*1000)}\ntitle={cp['titre']}\n"
        (dst/'chapitres.ffmeta').write_text(meta)
        for k in ('vtt','srt'):
            vtt=k=='vtt'; sep='.' if vtt else ','
            (dst/('fr.'+k)).write_text(('WEBVTT\n\n' if vtt else '')+'\n\n'.join(('' if vtt else str(i+1)+'\n')+minute(s,sep)+' --> '+minute(e,sep)+'\n'+txt for i,(s,e,txt) in enumerate(cc))+'\n')
        (dst/'texte.txt').write_text('\n\n'.join('['+minute(p['debut'])[3:8]+'] '+p['titre']+'\n'+'\n'.join(a['texte'] for a in v if a['scene']==p['scene']) for p in plans))
        projet['versions'][version]=dict(duree=round(duree,3),chapitres=chaps,plans=plans,prises=morceaux)
    sauver(CACHE/'montage.json',projet)
if __name__=='__main__':main()
