"""Génération vocale et contrôle sur le poste autorisé, sans clé dans le dépôt."""
from pathlib import Path
import urllib.request as rq
from urllib.error import HTTPError, URLError
import os, sys, time, json, hashlib, subprocess, concurrent.futures as cf
R=Path(__file__).resolve().parent
CACHE=Path(os.environ.get('ORAL_CACHE', R.parents[1]/'cache')).resolve()
SON=CACHE/'audio'
SON.mkdir(exist_ok=True,parents=True)
MODELE='google/gemini-3.8-flash-tts'
VOIX='Orus'
STYLE=("Native French from France. Un étudiant ingénieur présente son travail à un jury en personne. "
       "Voix masculine claire, jeune adulte, naturelle, directe, posée et chaleureuse. "
       "Ton d’une soutenance orale, conversationnel et concentré, avec une vraie présence. "
       "Rythme régulier, environ 145 mots par minute, phrases liées, courtes pauses aux virgules. "
       "Articuler les nombres avec soin, sans surjouer. Aucun ton publicitaire ou de bande-annonce. "
       "Lire uniquement le texte fourni, sans introductions, sans ajout, ni musique ni fond sonore.")
def acces():
    if os.environ.get('OPENROUTER_API_KEY'):return os.environ['OPENROUTER_API_KEY']
    p=Path(os.environ['OPENROUTER_ENV']).expanduser()
    return next(q.split('=',1)[1].strip().strip("'\"") for q in p.read_text().splitlines() if q.startswith('OPENROUTER_API_KEY='))
def recit():
    fiches=[]
    for line in (R/'texte.txt').read_text().splitlines():
        if not line.strip() or line.startswith('#'):continue
        nom,scene,concis,texte,*reste=line.split('|')
        dit=reste[0].strip() if reste and reste[0].strip() else texte
        style=reste[1] if len(reste)>1 else ''
        fiches.append({'nom':nom,'scene':scene,'court':concis=='1','texte':texte,'dit':dit,'style':style})
    assert len(fiches)==len({a['nom'] for a in fiches})
    return fiches
def tag(t):
    return t['nom']+'-'+hashlib.sha256((MODELE+VOIX+STYLE+t['dit']+t['style']).encode()).hexdigest()[:10]
def chemin(t):return SON/(tag(t)+'.wav')
def longueur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]))
def generer(t):
    nom=tag(t); p=chemin(t)
    if p.exists():return
    data={'model':MODELE,'voice':VOIX,'input':t['dit'],'instructions':STYLE+' '+t['style'],'response_format':'wav'}
    for i in range(4):
        try:
            r=rq.Request('https://openrouter.ai/api/v1/audio/speech',data=json.dumps(data).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+acces()})
            with rq.urlopen(r,timeout=160) as rep:
                wav=rep.read()
                assert len(wav)>20000 and wav[:4]==b'RIFF', (len(wav),'contenu audio à vérifier')
            tmp=SON/(nom+'-part.wav')
            tmp.write_bytes(wav)
            duree=longueur(tmp)
            os.replace(tmp,p)
            print(nom,f'{duree:.2f} s',len(wav),flush=True)
            return
        except HTTPError as e:
            code=e.code
            if code not in (429,500,502,503,504) or i==3:raise RuntimeError(f"{nom} · réponse HTTP {code}") from None
        except (URLError,TimeoutError):
            if i==3:raise RuntimeError(nom+' indisponible') from None
        time.sleep(4*(i+1))
if __name__=='__main__':
    t=recit()
    t=[a for a in t if a['nom'] in sys.argv[1:] or not sys.argv[1:]]
    print(MODELE,VOIX,len(t),'prises',len(' '.join(a['dit'] for a in t).split()),'mots')
    with cf.ThreadPoolExecutor(3) as ex:list(ex.map(generer,t))
    print('durées',sum(longueur(chemin(a)) for a in t),sum(longueur(chemin(a)) for a in t if a['court']))
