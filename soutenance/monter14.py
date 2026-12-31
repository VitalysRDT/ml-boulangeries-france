"""Monter les mêmes 65 plans, texte resserré, pour 840 secondes exactes."""
from rythme import M, W, N, F, ff, rendre
from voix import CACHE, R
from voix14 import prises
from montage import son, minute, sous_titres
from notions import ecrire
import numpy as np,soundfile as sf
import subprocess as sp,json,sys,math
from pathlib import Path
from copy import deepcopy
from bisect import bisect_right
B=Path('work/quatorze'); B.mkdir(exist_ok=True,parents=True)
DUREE=840
base=M['versions']['defense']
def ajuster(x,n):
    a=np.pad(x,(0,round(F*.32))).astype('<f4')
    cmd=ff+['-f','f32le','-ar',str(F),'-ac','1','-i','pipe:0','-af',f'atempo={len(x)/n:.8f}','-f','f32le','-']
    z=np.frombuffer(sp.check_output(cmd,input=a.tobytes()),dtype='<f4')
    assert len(z)>=n and np.max(np.abs(z[n+480:]),initial=0)<.025
    return z[:n].copy()
def montage():
    signal=np.frombuffer(sp.check_output(ff+['-i',W/'defense.mp4','-vn','-ar',str(F),'-ac','1','-f','f32le','-']),dtype='<f4')
    prises14={a['nom'][4:]:a for a in prises()}
    v=deepcopy(base)
    a=v['prises'];chap={p['debut'] for p in v['chapitres']}
    lots=[];durees=[]
    for i,p in enumerate(a):
        cle=p['nom'];src=M['cues'][cle]
        fin=a[i+1]['f'] if i+1<len(a) else N
        marque=0 if i==64 else .4 if a[i+1]['debut'] in chap else .14 if a[i+1]['scene']!=p['scene'] else 0
        if cle in prises14:
            original=prises14[cle]
            x=son(original,0,0)
            mot,cc=original['mots'],original['cc'];avant=.20
            # Recalage des prises où la reconnaissance isolée a confondu des mots français.
            fixes={
              'balance':[0,.28,1.32,1.56,2.04,2.2,2.68,3.48,4.04,4.6,4.84,5.88,6.2,7.64,7.72,7.96,8.36,8.52,9.4,9.72],
              'echantillons':[0,.32,1.84,2.32,2.48,2.88,3.92,4.16,4.4,4.8,5.04,5.28,5.44,5.98,6.48,6.64,6.72,7.7,7.94,8.41,8.96,9.2,9.37],
              'optimiser':[0,.12,.44,.6,1,1.16,1.32,1.4,2.36,2.84,3.16,3.32,3.8,3.96,4.6,5.24,5.8,6.12,7.08,7.8,8.28,8.6,8.76,8.92,9.28],
              'strates':[0,.14,1.08,1.72,2.28,4.12,4.28,4.84,5,5.32,6.2,6.52,6.84,7.32,7.64,8.04,8.2,8.67,8.88]}
            if cle in fixes:
                assert len(mot)==len(fixes[cle]),(cle,len(mot))
                mot=[[w,t] for (w,_),t in zip(mot,fixes[cle])]
                cc=sous_titres(mot,original['duree'])
            offset=0;p['texte']=original['texte']
        else:
            x=signal[p['f']*800:fin*800]
            mot,cc=src['mots'],src['cc']
            offset=p['voix']-p['debut']
            avant=0
        d=len(x)/F
        w=len(p['texte'].split())
        vitesse=max(.69,min(.845,.785-.0014*(60*w/d-151)))
        apres=(.65 if avant else .38)+marque
        if i==64:apres=1.85
        cible=d/vitesse+avant+apres+.155*sum(t.endswith(('.','?','!')) for t,_ in mot[:-1])
        durees.append(cible)
        lots.append((x,mot,cc,offset,avant,apres,cle))
    bornes=np.rint(np.cumsum([0]+durees)*DUREE*F/sum(durees)).astype(int)
    assert bornes[-1]==DUREE*F
    total=np.zeros(DUREE*F,dtype='float32');sous=[];liens={}
    for i,(x,mot,cc,offset,avant,apres,cle) in enumerate(lots):
        debut=int(bornes[i]);longueur=int(bornes[i+1]-debut);p=a[i]
        champs=[]
        for j,(t,s) in enumerate(mot[:-1]):
            if not t.endswith(('.','?','!')):continue
            z=mot[j+1][1]
            b0=round(max(offset+z-.23,offset+s+.11)*F);b1=round((offset+z-.006)*F)
            if b1-b0<960:continue
            options=[(np.mean(x[o:o+960]**2),o+480) for o in range(b0,b1-960,96) if 480<o<len(x)-960]
            if options and min(options)[0]<.000004:
                champs.append(min(options)[1])
        lead=round(avant*F);tail=round(apres*F)
        pause=round(.18*F)
        disponible=longueur-lead-tail-pause*len(champs)
        if len(x)/disponible<.70:
            disponible=round(len(x)/.70)
            if champs:pause=round(min(.38*F,(longueur-lead-tail-disponible)/(len(champs)+1)))
        y=ajuster(x,disponible)
        k=disponible/len(x)
        pos=debut+lead;last=0
        for q in champs+[len(x)]:
            z=round(q*k);tr=y[last:z]
            tr[:48]*=np.linspace(0,1,48);tr[-96:]*=np.linspace(1,0,96)
            total[pos:pos+len(tr)]=tr;pos+=len(tr);last=z
            if q!=len(x):pos+=pause
        assert pos<=bornes[i+1] and .65<len(x)/disponible<.95
        def rel(t):
            t=t+offset
            return (t*F*k+pause*sum(q<=t*F for q in champs))/F
        voix=round((debut+lead)/F+rel(0),3)
        mots=[[m,round(rel(t)-rel(0),3)] for m,t in mot]
        blocs=[]
        for j,(s,e,tx) in enumerate(cc):
            b=round(rel(s)-rel(0),3);f=round(rel(e)-rel(0),3)
            if j==len(cc)-1:f=min(f+.12,round(pos/F-voix+.08,3))
            assert b<f and (not sous or sous[-1][1]<=voix+b+.00001)
            blocs.append([b,f,tx]);sous.append([voix+b,voix+f,tx])
        liens[p['debut']]=round(debut/F,3)
        p.update(nom='q14_'+cle,voix=voix,debut=round(debut/F,3))
        M['cues'][p['nom']]={'mots':mots,'cc':blocs}
        print(cle,round(debut/F,3),round(longueur/F,3),round(1/k,3),len(champs),'silences',flush=True)
    for cle in ('chapitres','plans'):
        for p in v[cle]:p['debut']=liens[p['debut']]
    v['duree']=DUREE
    M['versions']['quatorze']=v
    assert max(abs(total))<1
    sf.write(B/'voix.wav',total,F,subtype='PCM_24')
    ecrire(W/'deroule.js','RECIT',M)
    (R/'quatorze.json').write_text(json.dumps({'version':v,'cues':{q['nom']:M['cues'][q['nom']] for q in a}},ensure_ascii=False,indent=1)+'\n')
    (B/'limites.json').write_text(json.dumps([int(t) for t in bornes]))
    for ext,sep in [('vtt','.'),('srt',',')]:
        out='WEBVTT\n\n' if ext=='vtt' else ''
        out+='\n\n'.join(('' if ext=='vtt' else str(i+1)+'\n')+minute(b,sep)+' --> '+minute(e,sep)+'\n'+txt for i,(b,e,txt) in enumerate(sous))+'\n'
        (W/('quatorze.'+ext)).write_text(out)
    meta=';FFMETADATA1\ntitle=Une commune a-t-elle une boulangerie ? | Soutenance de 14 minutes\nartist=Vitalys Rougetet--De Troyane\ncomment=Voix de synthèse Gemini 3.8 Flash TTS. Données Insee et API Géo.\n'
    for i,c in enumerate(v['chapitres']):
        fin=v['chapitres'][i+1]['debut'] if i<7 else DUREE
        meta+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(c['debut']*1000)}\nEND={round(fin*1000)}\ntitle={c['titre']}\n"
    (B/'chapitres.ffmeta').write_text(meta)
    print('Sous-titres',len(sous),'durée',len(total)/F)
def caler():
    a=[p['f']/30 for p in base['prises']]+[N/30];b=[k/F for k in json.loads((B/'limites.json').read_text())]
    def ajuster(t):
        i=max(0,min(len(a)-2,bisect_right(a,t)-1))
        return b[i]+(b[i+1]-b[i])*(t-a[i])/(a[i+1]-a[i])
    return ajuster
if __name__=='__main__':
    for arg in sys.argv[1:]:
        if arg=='voix':montage()
        if arg in ('hd','4k'):rendre(arg=='4k','quatorze','Soutenance-14min-4K.mp4',B,caler())
