"""Remplacer les heures et les liens dans la copie du carnet, sans toucher à l'original."""
from notions import charger
from voix import CACHE
from pathlib import Path
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject,TextStringObject,DecodedStreamObject
import re
def heure(t):return '%02d:%02d'%(int(t)//60,int(t)%60)
web=CACHE/'web'
D=charger(web/'deroule.js')['versions']
avant=D['defense']['prises'];apres=D['calme']['prises']
assert len(avant)==len(apres)==65
temps={a['debut']:b['debut'] for a,b in zip(avant,apres)}
table={heure(a).encode():heure(b).encode() for a,b in temps.items()}
assert len(table)==65
original=PdfReader(web/'Notions-et-oral.pdf')
out=PdfWriter(clone_from=original)
out.add_metadata({'/Title':'Projet et cours | Débit lent | 17 min 48'})
compte=0
for page in out.pages:
    s=page.get_contents().get_data()
    s=s.replace(b'12 min 57',b'17 min 48')
    s=re.sub(rb'(?<=\()\d\d:\d\d(?=\))',lambda m:table[m[0]],s)
    c=DecodedStreamObject();c.set_data(s)
    page[NameObject('/Contents')]=out._add_object(c.flate_encode())
    for annotation in page.get('/Annots',[]):
        action=annotation.get_object().get('/A')
        if action and '/URI' in action:
            url=str(action['/URI']).replace('v=defense','v=calme')
            if '&t=' in url:
                b,v=url.rsplit('&t=',1)
                url=b+'&t='+str(temps[float(v)]);compte+=1
            action[NameObject('/URI')]=TextStringObject(url)
p=web/'Notions-et-oral-lent.pdf'
with p.open('wb') as f:out.write(f)
nouveau=PdfReader(p)
assert len(nouveau.pages)==31 and compte==121
for a,b in zip(original.pages,nouveau.pages):
    text=a.extract_text().replace('12 min 57','17 min 48')
    attendu=re.sub(r'\b\d\d:\d\d\b',lambda m:table[m[0].encode()].decode(),text)
    assert attendu==b.extract_text()
print(compte,'liens temporels et 31 pages vérifiés')
