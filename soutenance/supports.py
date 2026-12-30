"""Deux PDF indépendants. À projeter pour le premier, à garder devant soi pour le second."""
from pathlib import Path
import os,json,sys,re,shutil,tempfile
from io import BytesIO
from fontTools.ttLib import TTFont as SF
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor as hex
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader
from voix import CACHE
from reperes import PLANS,CHAPITRES
D=CACHE/'web';D.mkdir(parents=True,exist_ok=True)
I=CACHE/'photos-2560'
M=json.loads((CACHE/'montage.json').read_text())
V=M['versions']['oral'];T=V['duree']
SITE='https://vitalysrdt.github.io/ml-boulangeries-france/cours/soutenance/'
PROJET='https://github.com/VitalysRDT/ml-boulangeries-france/blob/2923fa6c2822fc8d2bc62537b1729719539cbf94/'
AUTEUR='Vitalys Rougetet--De Troyane'
def minute(x):
    n=int(x+.0001)
    return f'{n//60:02d}:{n%60:02d}'
def image(nom):
    return I/(nom+('' if '-' in nom else '-875')+'.jpg')
def diapos():
    # Vue à projeter pour le montage oral. Les dernières pages sont des réponses de réserve.
    slides=[
      ('couverture','Une commune a-t-elle une boulangerie ?'),
      ('enigme','La Vernelle et Mittainvilliers-Vérigny'),
      ('label','La cible binaire'),
      ('controle','Les lignes absentes'),
      ('ouest','La zone de test'),
      ('milieu','La population'),
      ('compare','L’emploi salarié'),
      ('transform','Le traitement dans chaque pli'),
      ('profils','Trois profils de communes'),
      ('f1-948','Précision et rappel'),
      ('arbres-980','Les méthodes d’ensemble'),
      ('interne-550','La validation croisée imbriquée'),
      ('balance-890','Le suréchantillonnage'),
      ('echec-970','Un essai écarté'),
      ('ecart-890','Les courbes d’apprentissage'),
      ('choix-966','Le choix en validation'),
      ('foret-920','Le test dans l’Ouest'),
      ('precision-958','La matrice de confusion'),
      ('solde','Le coût des détections supplémentaires'),
      ('tranche-945','Les bourgs de 801 à 1 000 habitants'),
      ('retour-945','La réponse pour les deux villages'),
      ('limite-958','La portée des résultats'),
      ('fin-821','Questions'),
      ('stack-897','Réserve • Le stacking'),
      ('reglage-961','Réserve • La grille de réglages'),
      ('regions-920','Réserve • Les scores par région'),
      ('importance-930','Réserve • Les permutations')]
    path=D/'Diaporama.pdf'
    c=canvas.Canvas(str(path),pagesize=(1280,720),pageCompression=1)
    c.setAuthor(AUTEUR);c.setTitle('Une commune a-t-elle une boulangerie ? | Soutenance')
    for i,(nom,title) in enumerate(slides):
        c.bookmarkPage('slide'+str(i))
        c.addOutlineEntry(title,'slide'+str(i))
        c.drawImage(str(image(nom)),0,0,1280,720)
        c.showPage()
    c.save()
    r=PdfReader(path)
    assert len(r.pages)==27 and len(r.outline)==27
    print('Diaporama',len(slides),'pages',path.stat().st_size)
def font(n,code,w):
    root=Path(os.environ.get('ORAL_NODE','node_modules'))
    p=root/'@fontsource-variable'/n/'files'/(n+'-latin-wght-normal.woff2')
    f=instantiateVariableFont(SF(p),{'wght':w},inplace=True)
    f.flavor=None
    flux=BytesIO();f.save(flux);flux.seek(0)
    fm.registerFont(TTFont(code,flux))
def clair(t):
    q=t.replace('\u202f','\xa0').replace('–','-').replace('—','-').replace('≥','>=')
    return re.sub(r'(?<=\d) (?=\d{3}\b)','\xa0',q).replace(' %','\xa0%').replace(' ?','\xa0?')
def livre():
    font('manrope','M',500);font('manrope','B',775);font('source-serif-4','S',570)
    W,H=A4;L=42;R=W-L;wide=W-2*L
    path=D/'Repetition.pdf'
    c=canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle('Répéter la soutenance | Version 7 min 56 et questions du jury')
    c.setAuthor(AUTEUR);c.setSubject('Fiches personnelles de répétition et réponses aux questions simulées')
    ink='#102e39';soft='#44646a';teal='#016c60';iv='#e9f3ef';gold='#995014';line='#bcd2cf'
    def box(x,y,w,h,col,r=0):
        c.setFillColor(hex(col));c.roundRect(x,H-y-h,w,h,r,stroke=0,fill=1)
    def rule(y,x=L,xx=R,col=line,width=.7):
        c.setStrokeColor(hex(col));c.setLineWidth(width);c.line(x,H-y,xx,H-y)
    def text(t,x,y,z=11,f='M',col=ink,align='l',lim=None):
        t=clair(t);w=fm.stringWidth(t,f,z)
        if lim is not None and w>lim:z*=lim/w;w=lim
        assert x-w*(align=='r')>=0 and x+w*(align!='r')<W+1 and y<H and y>0,(t,x,y,z)
        c.setFillColor(hex(col));c.setFont(f,z)
        (c.drawRightString if align=='r' else c.drawString)(x,H-y,t)
        return w
    def lignes(t,w,f,z):
        cur='';ret=[]
        for word in clair(t).split(' '):
            s=(cur+' '+word).strip()
            if cur and fm.stringWidth(s,f,z)>w:
                ret.append(cur);cur=word
            else:cur=s
        if cur:ret.append(cur)
        return ret
    def para(t,x,y,w,z,inter,f='M',col=ink,draw=True):
        for l in lignes(t,w,f,z):
            if draw:text(l,x,y,z,f,col)
            y+=inter
        return y
    def link(url,x,y,w,h):c.linkURL(url,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
    def page(num,title):
        box(0,0,9,H,teal)
        c.bookmarkPage('fiche'+str(num));c.addOutlineEntry(title,'fiche'+str(num))
        text('Une commune a-t-elle une boulangerie ?',L,39,11,'B',ink)
        text('Répétition personnelle',R,39,10,'M',soft,'r')
        rule(54)
        rule(788)
        text('FIL A3   /   Apprentissage automatique',L,809,9,'M',soft)
        text(f'{num:02d}   /   15',R,809,10,'B',teal,'r')
    def film(temps):
        return SITE+'?v=oral&t='+str(round(temps,2))
    page(1,'Conducteur')
    text('Répéter la soutenance',L,109,33,'S',ink)
    text('7 min 56',R,108,17,'B',teal,'r')
    para('Ce minutage est un exemple pour t’entraîner. La durée de ton passage reste à confirmer. Commence par regarder le film, puis reprends chaque partie avec tes propres mots.',L,148,wide,12.1,18)
    y=223
    text('Départ',L,y,10,'B',soft);text('Question à traiter',L+83,y,10,'B',soft);text('Diapos',R,y,10,'B',soft,'r')
    for i,ch in enumerate(V['chapitres']):
        y=265+i*40
        rule(y-24)
        text(minute(ch['debut']),L,y,12,'B',teal);text(ch['titre'],L+83,y,13,'M',ink,lim=356)
        text(['1-2','3-5','6-7','8-11','12-13','14-16','17-20','21-23'][i],R,y,11,'B',soft,'r')
        link(film(ch['debut']),L,y-19,wide,30)
    box(L,586,wide,93,iv,7)
    text('Pour ton premier essai',L+15,613,14,'B',teal)
    para('Clique sur un horaire pour retrouver le passage dans le film. Les pages 2 à 9 reprennent le texte parlé. Les pages 10 à 15 proposent 24 questions simulées. Les diapositives 24 à 27 sont en réserve pour les réponses.',L+15,636,wide-32,10.45,14.9)
    text('Retrouver les preuves',L,712,12,'B',ink)
    x=L
    for k,url in [('Carnet 01 · étude',PROJET+'01_Boulangeries.ipynb'),('Carnet 02 · essais',PROJET+'02_Essais.ipynb'),('Film avec sous-titres',SITE)]:
        w=text(k,x,739,10.8,'B',teal);link(url,x,722,w,23);x+=w+32
    text('Les références des fiches suivent les numéros d’exécution In [n] dans les deux carnets.',L,768,9.6,'M',soft)
    c.showPage()
    for i,ch in enumerate(V['chapitres']):
        page(2+i,ch['titre'])
        d=ch['debut'];f=V['chapitres'][i+1]['debut'] if i<7 else T
        text(('0'+str(i+1))+'    '+CHAPITRES[i][1],L,91,12,'B',teal)
        text(minute(d)+'   /   '+minute(f),R,91,12,'B',gold,'r')
        text(ch['titre'],L,137,29,'S',ink,lim=wide)
        plans=[p for p in V['plans'] if PLANS[p['scene']][0]==i+1]
        def corps(z,draw):
            y=179
            for pl in plans:
                k=pl['scene']
                if draw:
                    text(minute(pl['debut']),L,y,10.2,'B',teal)
                    text(pl['titre'],L+54,y,12.3,'B',teal,lim=335)
                    text('Carnet '+PLANS[k][2],R,y,9.1,'M',soft,'r',100)
                    link(film(pl['debut']),L,y-15,wide,19)
                y+=21
                for prise in V['prises']:
                    if prise['scene']==k:y=para(prise['texte'],L+54,y,wide-54,z,1.365*z,draw=draw)+4.5
                y+=12
            return y
        z=12.35
        while corps(z,False)>683:z-=.1
        assert z>9.65,(z,i)
        y=corps(z,True)
        ty=min(683,max(y+3,560))
        box(L,ty,wide,83,iv,7)
        text('À l’oral',L+15,ty+24,11.7,'B',teal)
        yy=para(PLANS[plans[-1]['scene']][3],L+15,ty+44,wide-32,10.85,15.1)
        assert yy<ty+98,(i,yy,ty)
        c.showPage()
    for p in range(6):
        page(10+p,'Questions '+str(1+p*4)+' à '+str(4+p*4))
        text('Questions possibles du jury',L,104,28,'S',ink)
        text(f'{p*4+1:02d} à {p*4+4:02d}',R,102,12,'B',teal,'r')
        for j,k in enumerate(list(PLANS)[4*p:4*p+4]):
            a,b,ref,tip,question,reponse=PLANS[k]
            y=145+j*159
            rule(y-15)
            text(f'{p*4+j+1:02d}',L,y+9,16,'B',gold)
            text(b,L+44,y+7,10.5,'B',teal,lim=341);text('Carnet '+ref,R,y+7,9.2,'M',soft,'r',104)
            yy=para(question,L+44,y+33,wide-44,12.5,16.0,'B')
            yy=para(reponse,L+44,yy+6,wide-44,10.85,14.5)
            assert yy<=y+152,(k,yy-y)
        c.showPage()
    c.save()
    r=PdfReader(path)
    assert len(r.pages)==15 and len(r.outline)==15
    texte=' '.join(' '.join(z.extract_text().split()) for z in r.pages[1:9])
    for a in V['prises']:
        assert ' '.join(clair(a['texte']).split()) in texte,a['nom']
    print('Conducteur',len(r.pages),'pages, texte vérifié',path.stat().st_size)
if __name__=='__main__':diapos();livre()
