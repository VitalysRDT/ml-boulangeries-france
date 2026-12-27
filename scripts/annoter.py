"""Vérification stricte. Une ligne non vide de code ne peut pas rester sans explication."""
from pathlib import Path
import ast,collections,html,hashlib,json,re,sys
import nbformat
from pygments import highlight
from pygments.lexers import PythonLexer
from pygments.formatters import HtmlFormatter
from bs4 import BeautifulSoup
ici=Path(__file__).resolve().parents[1]
src=ici.parent/'ml-boulangeries-france'
lect=ici/'.contenu'
lect.mkdir(exist_ok=True)
pins={'A':('01_Boulangeries.ipynb','5cf9e2716bb18608027e89367aeb90536a37ecdcc37285c350a261a052914400'),
      'B':('02_Essais.ipynb','f342c9f09bf2dc43c94cad2abaa2f34a26b086f25df2c5e774808593a6994fee')}
titres={'A':'Étude','B':'Essais','X':'Extraction','E':'Exécution','V':'Vérification'}
corpus={}
def sorties(cell):
    res=''
    for o in cell.outputs:
        d=o.get('data',{})
        if 'image/png' in d:
            res+='<figure><img alt="Figure originale du notebook" loading="lazy" src="data:image/png;base64,'+d['image/png'].strip()+'"></figure>'
        elif 'text/html' in d:
            doc=BeautifulSoup(d['text/html'],'html.parser')
            for table in doc.select("table"):
                for el in [table]+table.find_all(True):
                    for key in list(el.attrs):
                        if key not in ('rowspan','colspan','scope'): del el[key]
                res+='<div class="tablewrap" tabindex="0">'+str(table)+'</div>'
        elif 'text' in o or 'text/plain' in d:
            res+='<pre class="stream">'+html.escape(o.get('text',d.get("text/plain","")).strip())+'</pre>'
    return res
def insertion(k,code,cible,offset,jid='',rendu=''):
    ast.parse(code)
    lignes=code.splitlines()
    corpus[k]={'id':k,'source':cible,'offset':offset,'index':jid,'lines':lignes,'output':rendu,'notes':[None]*len(lignes)}
    return offset+len(lignes)
for lettre,(nom,h) in pins.items():
    p=src/nom
    assert hashlib.sha256(p.read_bytes()).hexdigest()==h
    nb=nbformat.read(p,4);total=0
    for c in nb.cells:
        if c.cell_type=='code':
            total=insertion(lettre+str(c.execution_count).zfill(2),c.source,nom,total,c.id,sorties(c))
for k,nom in zip('XEV',['extraire','executer','verifier']):
    p=Path('scripts')/(nom+'.py')
    insertion(k,(src/p).read_text(),str(p),0)
partages={'B01':'A01','B02':'A02','B03':'A03','B04':'A04','B05':'A05','B06':'A09','B07':'A16','B08':'A17'}
for f in 'ABXEV':
    p=ici/'contenu'/(f+'.txt')
    if not p.exists():continue
    for raw in p.read_text().splitlines():
        if not raw.strip():continue
        if raw.startswith('@@ '):
            _,k,lesson,nom=raw.split(' ',3)
            cell=corpus[k]
            assert 'title' not in cell,k
            cell.update(title=nom,lesson=lesson)
            if k in partages:
                origine=corpus[partages[k]]
                cell['commun']=partages[k]
                for i,t in enumerate(cell['lines']):
                    if t.strip() and origine['lines'].count(t)==1:
                        cell['notes'][i]=origine['notes'][origine['lines'].index(t)]
            continue
        if raw.startswith('> '):cell['but']=raw[2:];continue
        if raw.startswith('! '):cell['piege']=raw[2:];continue
        if raw.startswith('? '):cell['q'],cell['rep']=raw[2:].split(' | ');continue
        num,note=raw.split(' ',1);i=int(num)-1
        assert cell['lines'][i].strip(),(k,num,note)
        assert not cell['notes'][i] or k in partages,(k,num,note)
        cell['notes'][i]=note
count=0;z=0;missing=[]
for key,cell in corpus.items():
    if 'title' not in cell:
        missing.append(key);continue
    for fld in ['but','piege','q','rep']: assert fld in cell,(key,fld)
    for i,(l,n) in enumerate(zip(cell['lines'],cell['notes'])):
        if not l.strip():
            cell['notes'][i]="Ligne vide entre deux blocs. Elle aère la lecture et n’exécute aucune instruction."
            continue
        if n is None:missing.append((key,i+1,l));continue
        assert len(n.strip())>=21,(key,i,n)
        count+=1
        if key[0] in 'AB':z+=1
    # Une unité visuelle par ligne, même dans une instruction répartie sur plusieurs.
    srcfmt=highlight('\n'.join(cell['lines']),PythonLexer(),HtmlFormatter(nowrap=True))
    cell['colored']=srcfmt.rstrip('\n').splitlines()
    assert len(cell['colored'])==len(cell['lines']),(key,len(cell['colored']))
    assert [html.unescape(re.sub('<[^>]*>','',i)) for i in cell['colored']]==cell['lines'],key
print('Couverture',count,'/ 1198 dont',z,'/ 945 lignes de notebook. Manquants',missing[:26])
if '--partiel' not in sys.argv:
    assert not missing and count==1198 and z==945
(lect/'code.json').write_text(json.dumps({k:v for k,v in corpus.items() if 'title' in v},separators=(',',':'),ensure_ascii=False))
