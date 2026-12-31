"""Conserver les index et les exercices, réécrire le discours de quatorze minutes."""
from notions import charger,compact
from voix import CACHE,R
from pathlib import Path
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject,TextStringObject,DecodedStreamObject
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor as hx
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from fontTools.ttLib import TTFont as SF
from fontTools.varLib.instancer import instantiateVariableFont
from io import BytesIO
import os,json,re
def heure(t):return '%02d:%02d'%(int(t)//60,int(t)%60)
web=CACHE/'web'
D=charger(web/'deroule.js');V=D['versions']['quatorze']
avant=D['versions']['defense']['prises'];apres=V['prises']
temps={a['debut']:b['debut'] for a,b in zip(avant,apres)}
table={heure(a).encode():heure(b).encode() for a,b in temps.items()}
assert len(table)==65
original=PdfReader(web/'Notions-et-oral.pdf')
out=PdfWriter(clone_from=original)
out.add_metadata({'/Title':'Soutenance de 14 minutes | Une commune a-t-elle une boulangerie ?'})
for page in out.pages:
    s=page.get_contents().get_data().replace(b'12 min 57',b'14 min 00')
    s=re.sub(rb'(?<=\()\d\d:\d\d(?=\))',lambda m:table[m[0]],s)
    c=DecodedStreamObject();c.set_data(s)
    page[NameObject('/Contents')]=out._add_object(c.flate_encode())
    for annotation in page.get('/Annots',[]):
        action=annotation.get_object().get('/A')
        if action and '/URI' in action:
            url=str(action['/URI']).replace('v=defense','v=quatorze')
            if '&t=' in url:
                b,v=url.rsplit('&t=',1);url=b+'&t='+str(temps[float(v)])
            action[NameObject('/URI')]=TextStringObject(url)
def font(n,code,w):
    p=Path('node_modules/@fontsource-variable')/n/'files'/(n+'-latin-wght-normal.woff2')
    f=instantiateVariableFont(SF(p),{'wght':w},inplace=True);f.flavor=None
    flux=BytesIO();f.save(flux);flux.seek(0)
    fm.registerFont(TTFont(code,flux))
font('manrope','M',500);font('manrope','B',760);font('source-serif-4','S',570)
W,H=A4;L=41;R=W-L;teal='#056752';ink='#112f3a';soft='#48616a'
buf=BytesIO();C=canvas.Canvas(buf,pagesize=A4)
def tx(t,x,y,z=11,f='M',col=ink,right=False,width=None):
    t=t.replace('–','-')
    if width:z=min(z,width*z/fm.stringWidth(t,f,z))
    C.setFillColor(hx(col));C.setFont(f,z)
    (C.drawRightString if right else C.drawString)(x,H-y,t)
def box(x,y,w,h,c):
    C.setFillColor(hx(c));C.rect(x,H-y-h,w,h,fill=1,stroke=0)
def lignes(t,z,w=452):
    words=re.sub(r'(?<=\d) (?=\d{3}\b)','\xa0',t.replace(' ?','\xa0?').replace(' %','\xa0%')).split(' ')
    l=['']
    for m in words:
        s=(l[-1]+' '+m).strip()
        if fm.stringWidth(s,'M',z)>w:l.append(m)
        else:l[-1]=s
    return l
taille=[[3],[5],[7],[5,5,4,4],[5],[6,7],[5,5],[4]]
num=1;i=0
for ch,morceaux in enumerate(taille):
    for j,n in enumerate(morceaux):
        num+=1
        extraits=apres[i:i+n];i+=n
        assert all(D['plans'][a['scene']][0]==ch+1 for a in extraits)
        box(0,0,8,H,teal)
        tx('Une commune a-t-elle une boulangerie ?',L,38,11,'B');tx('Projet et cours   /   14 min 00',R,38,10,'M',soft,True)
        for y in (55,790):box(L,y,R-L,.7,'#c7d9d4')
        tx('Texte à dire   /   Chapitre '+str(ch+1),L,88,11.5,'B',teal)
        tx(heure(extraits[0]['debut']),R,88,11,'B','#984d12',True)
        titre=V['chapitres'][ch]['titre']+('' if len(morceaux)==1 else f'  ({j+1}/{len(morceaux)})')
        tx(titre,L,129,27,'S',ink,width=R-L)
        tx('IMT Atlantique    /    Apprentissage automatique    /    FIL A3',L,810,9.2,'M',soft)
        tx(f'{num:02d}',R,810,10,'B',teal,True)
        z=13.2
        while sum(32+len(lignes(a['texte'],z))*z*1.38 for a in extraits)>515:z-=.1
        assert z>=10
        y=175
        for a in extraits:
            _,nom,ref,*_=D['plans'][a['scene']]
            tx(heure(a['debut']),L,y,10.8,'B',teal);tx(nom,L+56,y,11.8,'B',teal,width=336)
            tx('Carnet '+ref,R,y,9,'M',soft,True,113)
            C.linkURL('https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/?v=quatorze&t='+str(a['debut']),(L,H-y-6,R,H-y+14),relative=0,thickness=0)
            y+=20
            for ligne in lignes(a['texte'],z):tx(ligne,L+56,y,z);y+=z*1.38
            y+=12
        y=max(530,y+8);assert y<700
        box(L,y,R-L,78,'#e3f2ea');tx('À retenir',L+14,y+21,11,'B',teal)
        note=D['plans'][extraits[-1]['scene']][3]
        for k,l in enumerate(lignes(note,10.6,482)):tx(l,L+14,y+42+k*14,10.6)
        assert k<=2
        C.showPage()
C.save();buf.seek(0)
copies=PdfReader(buf)
for i,p in enumerate(copies.pages):
    cible=out.pages[i+1]
    for key in ('/Contents','/Resources','/Annots'):
        cible[NameObject(key)]=p.raw_get(key).clone(out)
f=web/'Oral-14-min.pdf'
with f.open('wb') as flux:out.write(flux)
reader=PdfReader(f)
txt=compact(' '.join(p.extract_text() for p in reader.pages[1:14]))
assert len(reader.pages)==31 and len(reader.outline)==31
for q in apres:assert compact(q['texte']) in txt,q['nom']
liens=[a.get_object()['/A']['/URI'] for p in reader.pages for a in p.get('/Annots',[]) if '/A' in a.get_object()]
assert len([a for a in liens if '&t=' in a])==121
assert all(any(a.endswith('v=quatorze&t='+str(t)) for a in liens) for t in temps.values())
print('31 pages et 121 renvois horaires contrôlés.')
