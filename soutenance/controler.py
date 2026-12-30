"""Alignement phonétique local sur Apple Silicon. Détection des écarts de diction."""
from voix import *
from num2words import num2words
import re, difflib, unicodedata,shutil
from rapidfuzz.fuzz import ratio
ASR=CACHE/'parakeet'
ASR.mkdir(exist_ok=True)
def mac(nom,cmd,temps=3600):
    dest=Path('work',nom+'.json'); dest.parent.mkdir(exist_ok=True)
    dest.write_text(json.dumps([dict(host='mac',cmd=list(map(str,cmd)),timeout=temps)],indent=2))
    calcul=Path(os.environ.get('CALCUL','~/.local/bin/calcul')).expanduser()
    if not calcul.exists():
        subprocess.run(cmd,check=True)
        return
    for opt in (['--check'],[]):
        subprocess.run([calcul,*opt,dest],check=True)
def transcrire():
    reste=[chemin(t) for t in recit() if not (ASR/(tag(t)+'.json')).exists()]
    assert all(f.exists() for f in reste)
    if reste:
        mac('voix-mlx',[shutil.which('uv'),'tool','run','--from','parakeet-mlx','parakeet-mlx',*reste,
              '--model','mlx-community/parakeet-tdt-0.6b-v3','--output-format','json','--output-dir',ASR])
def entendus(t):
    j=json.loads((ASR/(tag(t)+'.json')).read_text())
    mots=[]
    for s in j['sentences']:
        for q in s['tokens']:
            tx=q['text']
            if not mots or tx.startswith(' '):mots.append([tx.strip(),q['start'],q['end']])
            else:mots[-1][0]+=tx;mots[-1][2]=q['end']
    return [m for m in mots if m[0]]
def normaliser(s):
    s=s.lower().replace('f1','f un').replace('f 1','f un').replace('%',' pour cent ').replace('k-means','ké-minz').replace('boosting','bousting').replace('stacking','staking')
    s=re.sub(r'(?<=\d)[ \u202f\xa0](?=\d{3}\b)','',s)
    s=re.sub(r'(?<=\d)[,.](?=\d)',' virgule ',s)
    s=re.sub(r'\d+',lambda m:' '+num2words(int(m[0]),lang='fr')+' ',s)
    s=''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn')
    return re.findall(r'[a-z]+',s)
def verification():
    vals=[]
    for a in recit():
        obs=' '.join(x[0] for x in entendus(a))
        attendu,lu=[' '.join(normaliser(s)) for s in (a['dit'],obs)]
        vals.append((ratio(attendu,lu),a['nom'],obs))
    for v in sorted(vals):
        if v[0]<99.9:print('%.1f'%v[0],v[1],v[2])
    print(len(vals),'séquences contrôlées')
if __name__=='__main__':transcrire();verification()
