"""Reconstruire et contrôler l'index du cours, les fiches et les repères du montage publié."""
from pathlib import Path
from collections import Counter
import json,re,sys,subprocess
from pypdf import PdfReader
from voix import CACHE,R
from fiches_cours import FICHES
from reperes import PLANS
SUPPORTS={str(i+1):s for i,s in enumerate(['Introduction','Du problème au test','Classification','Modèles linéaires','Arbres et ensembles','ACP et regroupements'])}
SUPPORTS['P']='Consignes du projet'
MAX_PAGES={'1':45,'2':92,'3':43,'4':57,'5':36,'6':42,'P':12}

def lignes(f):
    for l in (R/f).read_text().splitlines():
        if l and not l.startswith('#'):yield l.split('|')

def charger(p):
    return json.loads(Path(p).read_text().split('=',1)[1])

def ecrire(p,cle,d):
    p.write_text('window.'+cle+'='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')

def relier(d):
    edition=json.loads((R/'conducteur.json').read_text())
    d['versions']['defense']=edition['version']
    d['cues'].update(edition['prises'])
    d['plans']={**PLANS,**FICHES}
    v=edition['version'];t={a['nom']:a for a in v['prises']}
    appartenance={p['nom'] for p in d['versions']['integral']['prises']}
    assert len(t)==65 and len(edition['prises'])==18 and len(v['chapitres'])==8
    precedent={b['nom']:a['nom'] for a,b in zip(v['prises'],v['prises'][1:])}
    for apres,k,scene,texte in lignes('complements.txt'):
        assert k not in appartenance and precedent[k]==apres and t[k]['scene']==scene
        assert k in edition['prises'] and texte==t[k]['texte']
    for key,a in t.items():
        assert abs(a['debut']-a['f']/30)<.001
        cc=d['cues'][key]['cc']
        assert compact(' '.join(s[2] for s in cc))==compact(a['texte'])
    lent=json.loads((R/'calme.json').read_text())
    d['versions']['calme']=lent['version']
    d['cues'].update(lent['cues'])
    cible=lent['version']['prises']
    assert len(cible)==len(v['prises'])==65
    reperes={}
    for ancien,nouveau in zip(v['prises'],cible):
        assert nouveau['nom']=='lent_'+ancien['nom'] and nouveau['texte']==ancien['texte']
        assert ancien['f']==nouveau['f'] and ancien['scene']==nouveau['scene']
        reperes[ancien['nom']]=nouveau['debut']
    edition14=json.loads((R/'quatorze.json').read_text())
    d['versions']['quatorze']=edition14['version']
    d['cues'].update(edition14['cues'])
    v14=edition14['version']['prises']
    assert len(v14)==65 and edition14['version']['duree']==840
    for ancien,nouveau in zip(v['prises'],v14):
        assert 'q14_'+ancien['nom']==nouveau['nom']
        assert ancien['scene']==nouveau['scene'] and ancien['f']==nouveau['f']
    t14={p['nom'][4:]:p for p in v14}
    li=[]
    for c,p,k,nom,preuve in lignes('couverture.txt'):
        assert 0<min(map(int,re.findall(r'\d+',p)))<=max(map(int,re.findall(r'\d+',p)))<=MAX_PAGES[c]
        a=t14[k]
        li.append(dict(c=c,p=p,k=k,titre=nom,preuve=preuve,t=a['debut'],citation=a['texte']))
    questions=[]
    for c,p,code,statut,q,reponse in lignes('revisions.txt'):
        assert statut in {'projet','repere'} and int(p.split('-')[-1])<=MAX_PAGES[c]
        questions.append(dict(chapitre=int(c),pages=p,code=code,statut=statut,question=q,texte=reponse))
    assert len(li)==48 and len(questions)==len({a['code'] for a in questions})==42
    assert {a['c'] for a in li}==set(MAX_PAGES)
    assert {a['chapitre'] for a in questions}==set(range(1,7))
    return dict(titres=SUPPORTS,liens=li,fiches=questions)

def compact(s):
    return re.sub(r'\s+','',s).replace('–','-').replace('—','-')

def controle(base,d,audit):
    assert len(d['plans'])==40
    assert {p.stem for p in (base/'jury').glob('*.mp3')}==set(d['plans'])
    assert {p.stem for p in (base/'reponses').glob('*.mp3')}=={f['code'] for f in audit['fiches']}
    for nom,v in d['versions'].items():
        data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',base/(nom+'.mp4')]))
        video,son=data['streams'][:2]
        assert (video['width'],video['height'])==(1920,1080) and son['codec_name']=='aac'
        assert abs(float(video['duration'])-v['duree'])<.001 and abs(float(son['duration'])-v['duree'])<.035
        assert len(data['chapters'])==len(v['chapitres'])==8
        for q,ch in zip(data['chapters'],v['chapitres']):
            assert abs(float(q['start_time'])-ch['debut'])<.001 and q['tags']['title']==ch['titre']
        cc=(base/(nom+'.srt')).read_text().strip().split('\n\n')
        assert compact(' '.join(' '.join(t.splitlines()[2:]) for t in cc))==compact(' '.join(p['texte'] for p in v['prises']))
        print(nom,len(v['prises']),'passages',len(cc),'sous-titres')
    pdf=PdfReader(base/'Notions-et-oral.pdf');assert len(pdf.pages)==31
    extrait=compact(' '.join(p.extract_text() for p in pdf.pages))
    for phrase in d['versions']['defense']['prises']+audit['fiches']:
        assert compact(phrase['texte']) in extrait
    liens={a.get_object()['/A']['/URI'] for page in pdf.pages for a in page.get('/Annots',[]) if '/A' in a.get_object() and '/URI' in a.get_object()['/A']}
    for ref in audit['liens']:
        assert compact(ref['titre']) in extrait
        origine=next(p['debut'] for p in d['versions']['defense']['prises'] if p['nom']==ref['k'])
        assert any(l.endswith('?v=defense&t='+str(origine)) for l in liens),ref['titre']
    assert len(PdfReader(base/'Projet-et-cours.pdf').pages)==43
    for ref in audit['liens']:
        assert ref['t']==next(p['debut'] for p in d['versions']['quatorze']['prises'] if p['nom']=='q14_'+ref['k'])
    lent=PdfReader(base/'Notions-et-oral-lent.pdf')
    assert len(lent.pages)==31
    liens_lents={a.get_object()['/A']['/URI'] for p in lent.pages for a in p.get('/Annots',[]) if '/A' in a.get_object() and '/URI' in a.get_object()['/A']}
    assert all(any(l.endswith('?v=calme&t='+str(p['debut'])) for l in liens_lents) for p in d['versions']['calme']['prises'])
    oral=PdfReader(base/'Oral-14-min.pdf')
    texte14=compact(' '.join(p.extract_text() for p in oral.pages[1:14]))
    assert len(oral.pages)==31
    liens14={a.get_object()['/A']['/URI'] for p in oral.pages for a in p.get('/Annots',[]) if '/A' in a.get_object() and '/URI' in a.get_object()['/A']}
    for p in d['versions']['quatorze']['prises']:
        assert compact(p['texte']) in texte14
        assert any(l.endswith('?v=quatorze&t='+str(p['debut'])) for l in liens14)
    print('48 repères, 42 réponses et 40 questions. Pages et liens conformes.')

def construire(base,verifier=False):
    fichier=base/'deroule.js'
    d=charger(fichier)
    audit=relier(d)
    if verifier:
        assert charger(fichier)==json.loads(json.dumps(d))
        assert charger(base/'notions-data.js')==audit
    else:
        ecrire(fichier,'RECIT',d)
        ecrire(base/'notions-data.js','AUDIT',audit)
    controle(base,d,audit)
if __name__=='__main__':construire(CACHE/'web','--verifier' in sys.argv)
