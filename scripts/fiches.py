"""Mémento navigable de 18 leçons, fabriqué avec ReportLab, distinct du rendu."""
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path
from html import escape
import json,math,os
root=Path(__file__).resolve().parents[1]
support=Path(os.environ.get("FONTS_PDF","/System/Library/Fonts/Supplemental"))
for alias,nom in [('Body','Arial'),('Bold','Arial Bold'),('Geo','Georgia'),('GeoB','Georgia Bold'),('It','Georgia Italic')]:
    pdfmetrics.registerFont(TTFont(alias,str(support/(nom+'.ttf'))))
pdfmetrics.registerFont(TTFont('Mono',str(support.parent/'Monaco.ttf')))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='It',boldItalic='Bold')
W,H=A4;M=40;R=W-M;T=R-M
d=root/'.contenu'; lecons=json.loads((d/'cours.json').read_text())['cours'];code=json.loads((d/'code.json').read_text())
fiches=[line.split('|') for line in (root/'contenu/fiches.txt').read_text().splitlines() if line.strip()]
assert len(fiches)==18
f=root/'pratique'/'Memento_ML.pdf'
c=canvas.Canvas(str(f),pagesize=A4,pageCompression=1)
c.setTitle('Apprentissage automatique • 18 fiches pour maîtriser le projet Boulangeries')
c.setAuthor('Boulangeries • FIL A3')
url='https://vitalysrdt.github.io/ml-boulangeries-france/cours/#'
encre='#122F40';vert='#006B5D';sea='#104A48';muted='#465F6D';blue='#285D95';orange='#AD4A22';miel='#FFC369';gris='#E7EFEE';bg='#F0F6F5';pale='#E9F6EE';peche='#FEF1D8';blanc='#FFFFFF'
def rect(x,y,l,h,col,r=0):
    c.setFillColor(HexColor(col));c.roundRect(x,H-y-h,l,h,r,fill=1,stroke=0)
def trait(x,y,z,t,col=gris,l=1):
    c.setLineWidth(l);c.setStrokeColor(HexColor(col));c.line(x,H-y,z,H-t)
def e(x,y,s,sz=11,font='Body',col=encre,align='l',maxw=None):
    s=str(s)
    if maxw:sz=min(sz,sz*maxw/max(.01,pdfmetrics.stringWidth(s,font,sz)))
    assert sz>=7.0,(s,sz)
    largeur=pdfmetrics.stringWidth(s,font,sz);g=x-largeur*{'c':.5,'r':1,'l':0}[align]
    assert g>12 and g+largeur<W-12,(s,g,largeur)
    c.setFont(font,sz);c.setFillColor(HexColor(col))
    {'c':c.drawCentredString,'r':c.drawRightString,'l':c.drawString}[align](x,H-y,s)
    return largeur
def para(y,s,x=M,w=T,sz=11.2,ld=16.1,font='Body',col=encre):
    q=Paragraph(escape(s),ParagraphStyle('Fiche',fontName=font,leading=ld,fontSize=sz,textColor=HexColor(col),spaceBefore=0,spaceAfter=0,allowWidows=0,allowOrphans=0,splitLongWords=False))
    _,h=q.wrap(w,1000);q.drawOn(c,x,H-y-h);return y+h
def lien(x,y,s,u,sz=9,col=vert):
    l=e(x,y,s,sz,'Bold',col);trait(x,y+2,x+l,y+2,col,.45)
    coords=(x,H-y-5,x+l,H-y+12)
    if u.startswith('p-'):c.linkAbsolute('',u,Rect=coords,thickness=0)
    else:c.linkURL(u,coords,relative=0,thickness=0)
    return x+l
def signet(n,t):
    c.bookmarkPage('p-'+str(n));c.addOutlineEntry(t,'p-'+str(n),level=0)
def page(n,t):
    signet(n,t);rect(M,29,7,7,vert,2)
    e(M+14,36,'Boulangeries   /   Apprentissage automatique',9.4,'Bold',sea);e(R,36,'FIL A3     •     Fiche '+str(n).zfill(2),9.2,'Bold',muted,'r')
    trait(M,48,R,48)
def pied(n):
    trait(M,789,R,789)
    lien(M,808,'Sommaire','p-0',9)
    lien(M+97,808,'Leçon interactive',url+'cours/'+str(n).zfill(2))
    lien(M+231,808,'Exercices',url+'exercices/'+str(n).zfill(2))
    lien(M+326,808,'Question orale',url+'oral/'+str(n).zfill(2))
    e(R,808,f'{n+1} / 20',9,'Bold',encre,'r')
def entete(t):e(M,90,t,23.5,'GeoB',encre,maxw=T)
def table(y,cols,rows,weights,title='',accent=None):
    if title:e(M,y-11,title,10.6,'Bold',sea)
    q=T/sum(weights);xs=[M+sum(weights[:i])*q for i in range(len(cols))]
    hauteur=25 if len(rows)<5 else 22
    rect(M,y,T,hauteur,sea,4)
    for j,u in enumerate(cols):e(xs[j]+9,y+hauteur*.65,u,9.3,'Bold',blanc,maxw=q*weights[j]-17)
    for i,ligne in enumerate(rows):
        yy=y+(i+1)*hauteur
        if i%2==0 or i==accent:rect(M,yy,T,hauteur,pale if i==accent else bg)
        for j,s in enumerate(ligne):
            e(xs[j]+9,yy+hauteur*.67,s,10,'Bold' if j==0 or i==accent else 'Body',sea if i==accent else encre,maxw=q*weights[j]-15)
        trait(M,yy+hauteur,R,yy+hauteur,gris,.55)
def sequence(y,labels,values,infos):
    k=len(labels);p=(T-13*(k-1))/k
    for i,(l,v,s) in enumerate(zip(labels,values,infos)):
        x=M+i*(p+13)
        rect(x,y,p,101,[bg,pale,peche,bg][i],7)
        e(x+12,y+23,l,10,'Bold',muted,maxw=p-24)
        e(x+12,y+53,v,18.3,'GeoB',sea if i!=2 else orange,maxw=p-24)
        fin=para(y+65,s,x+12,p-24,9.7,12.9)
        assert fin<y+99,(l,fin)
def fig(n):
    y=250
    if n==1:table(y,['Commune','Habitants','B207 en 2025','Cible y'],[['La Vernelle','799','0','0'],['Mittainvilliers-Vérigny','801','1','1'],['Ambérieu-en-Bugey','15 934','12','1']],[2,1.1,1.1,.8],'Le dénombrement est transformé en présence.')
    if n==2:table(y,['Passage','Valeur v','Condition v == 1','Compteur après le tour'],[['1','0','Faux','0'],['2','1','Vrai','1'],['3','0','Faux','1'],['4','1','Vrai','2']],[1,1,1.4,1.8],'Trace de la boucle sur [0, 1, 0, 1] avec un compteur initialement nul.')
    if n==3:table(y,['Position','Index communal','Habitants','Instruction de sélection'],[['0','01001','860','mini.iloc[0]'],['1','01002','270','mini.loc["01002"]'],['2','01004','15 934','mini.iloc[2]']],[.8,1.4,1,1.9],'Trois lignes du tableau miniature de développement.',1)
    if n==4:sequence(y,['Référentiel','Commerce','Sans ligne'],['34 875','20 895','13 980'],['Codes de départ en France entière.','Codes de communes dans cet onglet.','Différence à vérifier avant de coder zéro.'])
    if n==5:sequence(y,['Champ initial','Développement','Test de l’Ouest'],['34 740','27 912','6 828'],['Communes habitées en métropole.','76 départements pour apprendre et comparer.','20 départements pour le bilan final.'])
    if n==6:sequence(y,['Compléter','Centrer','Réduire'],['20, 24, 28, 24','−4, 0, 4, 0','−1,41 à 1,41'],['Le dernier 24 remplace une absence.','Moyenne des quatre valeurs égale à 24.','L’écart-type vaut la racine carrée de 8.'])
    if n==7:table(y,['Habitants','Communes','Équipées','Proportion'],[['1–100','3 256','76','2,3 %'],['401–600','3 216','803','25,0 %'],['801–1 000','1 428','694','48,6 %'],['Plus de 5 000','1 705','1 702','99,8 %']],[1.3,1,1,1],'Quatre tranches de population du développement.',2)
    if n==8:table(y,['Profil','Communes','Population médiane','Taux équipé'],[['A','13 439','537','33,2 %'],['B','9 995','395','41,1 %'],['C','4 478','177','23,5 %']],[.7,1.1,1.6,1],'Les trois profils contiennent à la fois des présences et des absences.',1)
    if n==9:
        table(y,['Relevé de la BPE','Absence prédite','Présence prédite'],[['Absence réelle','3 196 vrais négatifs','688 fausses alertes'],['Présence réelle','340 présences manquées','2 604 vrais positifs']],[1.4,1.8,1.7],'Boosting équilibré sur les 6 828 communes du test.')
        e(M,y+98,'Précision = 2 604 / 3 292 = 79,1 %     •     Rappel = 2 604 / 2 944 = 88,5 %',10,'Bold',sea)
        e(M,y+118,'F1 = 5 208 / (5 208 + 688 + 340) = 0,8352',10,'Bold',sea)
    if n==10:sequence(y,['Population centrée réduite','Somme pondérée z','Score de présence'],['−0,06768','−0,5384','0,3686'],['Pour 799 habitants à La Vernelle.','Coefficient 46,0215 et constante 2,5764.','Sous le seuil de 0,50. La référence prédit 0.'])
    if n==11:table(y,['Bloc','Lignes','Rôle au premier passage'],[['Apprentissage interne','14 886','Apprendre les transformations et les poids'],['Validation interne','7 443','Comparer les réglages'],['Validation externe','5 583','Mesurer la procédure réglée'],['Test final','6 828','Attendre la décision finale']],[1.7,.76,2.65],'Le total reste 34 740 communes distinctes avant un éventuel tirage.',2)
    if n==12:sequence(y,['Forêt aléatoire','Boosting équilibré','Stacking'],['120 arbres','150 étapes','3 bases'],['Moyenner les probabilités des feuilles.','Cumuler les corrections du score interne.','Apprendre sur trois scores hors pli.'])
    if n==13:sequence(y,['Classe 0','Classe 1','Tirage supplémentaire'],['9 751','5 135','4 616 copies'],['Absences du premier apprentissage interne.','Présences avant le tirage avec remise.','9 751 − 5 135. On obtient deux classes de 9 751.'])
    if n==14:table(y,['Taille','F1 entraînement','F1 validation','Écart en points'],[['2 232','0,9997','0,7787','22,1'],['6 698','0,9115','0,7863','12,5'],['13 397','0,8563','0,7933','6,3'],['22 329','0,8339','0,7938','4,0']],[1,1.3,1.3,1.3],'Boosting de référence, moyennes sur cinq plis.',3)
    if n==15:table(y,['Modèle','Détectées','Manquées','Fausses alertes','F1 test'],[['Population seule','2 233','711','382','0,8034'],['Boosting équilibré','2 604','340','688','0,8352'],['Forêt aléatoire','2 410','534','392','0,8388']],[1.7,1,1,1.35,.85],'Sur le test, 2 944 communes sont réellement équipées.',1)
    if n==16:table(y,['Logistique','F1 moyen','Précision','Rappel'],[['Douze variables','0,7777','88,4 %','69,4 %'],['Deux composantes ACP','0,6358','78,1 %','53,6 %'],['Sous-échantillonnage','0,7947','81,4 %','77,6 %'],['Suréchantillonnage','0,7950','81,4 %','77,6 %']],[1.9,1,1,1],'Extrait des neuf essais, résultats de validation uniquement.',3)
    if n==17:table(y,['Je veux contrôler…','Fichier dans resultats'],[['Les scores par pli','validation.csv'],['Les essais de réglage','grilles.csv'],['Les communes de l’Ouest','predictions_test.csv.gz'],['Le classement final sur le test','test.csv']],[1.85,2.15],'Une question de vérification, un fichier identifiable.')
    if n==18:table(y,['Commune','Population','Score','Annonce','BPE','Erreur'],[['La Vernelle','799','0,533','1','0','FP'],['Mittainvilliers-Vérigny','801','0,220','0','1','FN']],[2,.9,.7,.74,.57,.63],'Les deux erreurs du modèle les plus proches de 800 habitants, une par classe.')
    if n==18:e(M,y+99,'Au seuil de 0,50, le score de La Vernelle annonce une présence à tort.',10.4,'Bold',sea)
signet(0,'Sommaire')
rect(0,0,W,313,'#e0f2ed')
e(M,43,'FIL A3     /     Apprentissage automatique',10,'Bold',sea)
e(M,100,'Le projet des',29,'GeoB',encre)
e(M,138,'boulangeries',29,'GeoB',encre)
para(161,'18 fiches pour retrouver les calculs, expliquer le code et préparer l’oral.',M,246,13,19,'Geo',encre)
lien(M,251,'Ouvrir le cours interactif',url+'parcours',10.4)
c.drawImage(str(root/'film'/'boutique.png'),284,H-289,width=296,height=240,mask='auto',preserveAspectRatio=True)
e(M,351,'Les fiches en un coup d’œil',18,'GeoB',encre)
for j,rec in enumerate(fiches):
    x=M+(j//9)*(T/2+9);y=388+33*(j%9)
    e(x,y,f'{j+1:02}',10,'Bold',vert)
    e(x+24,y,rec[1],10.4,'Bold',encre,maxw=T/2-39);trait(x,y+10,x+T/2-16,y+10)
    c.linkAbsolute('','p-'+str(j+1),Rect=(x,H-y-8,x+T/2-14,H-y+12),thickness=0)
lien(M,704,'Plan de travail sur sept jours', 'p-19',10)
para(732,'Cache la réponse au bas de la fiche. Explique d’abord le calcul à voix haute. Utilise ensuite le lien vers la ligne du notebook pour confronter tes mots à l’instruction réelle.',sz=10.4,ld=15)
trait(M,789,R,789);e(M,808,'Mémento de révision     /     Projet BPE 2025',9,'Bold',muted);e(R,808,'1 / 20',9,'Bold',muted,'r');c.showPage()
for n,(ref,title,a,b,q,ans) in enumerate(fiches,1):
    page(n,title);entete(title)
    yy=para(112,a,sz=12.4,ld=18,font='Geo')
    if yy>198:print('long A',n,yy)
    assert yy<194,(n,yy)
    ids={'P':'74823','01':'65824','02':'65825','03':'66011','04':'66012','05':'66013'}
    e(M,204,'Supports du cours',9.4,'Bold',muted)
    cur=M+96
    for cle,pages in lecons[n-1]['refs']:
        label=('Projet' if cle=='P' else 'Chap. '+cle)+' p. '+pages
        cur=lien(cur,204,label,'https://moodle.imt-atlantique.fr/mod/resource/view.php?id='+ids[cle],9.2)+15
    assert cur<R+15,(cur,n)
    fig(n)
    yy=para(398,b,sz=11.3,ld=16.3)
    assert yy<469,(n,yy)
    k,j=ref.split('/');z=code[k];j=int(j)
    ligne=z['lines'][j-1].strip()
    if n==12:ligne+=' '+z['lines'][j].strip()

    rect(M,478,T,94,encre,7)
    e(M+13,500,f"À lire dans le code     /     {k}   ·   " + ('lignes 18 et 19' if n==12 else f'ligne {j}'),9.8,'Bold','#bce9d6')
    if pdfmetrics.stringWidth(ligne,'Mono',8.55)>T-28:
        left=ligne.rfind(' ',0,81)
        if left<30:left=ligne.rfind(',',0,81)+1
        e(M+13,523,ligne[:left],9.2,'Mono',blanc,maxw=T-26);e(M+13,541,'    '+ligne[left:].strip(),9.2,'Mono',blanc,maxw=T-26)
    else:e(M+13,531,ligne,9.7,'Mono',blanc,maxw=T-26)
    lien(M+13,558,'Ouvrir l’explication de cette ligne',url+'code/'+ref,8.7,'#ffde9e')
    yy=para(584,z['notes'][j-1],sz=10.3,ld=14.1,col=muted)
    assert yy<636,(n,yy)
    rect(M,645,T,122,peche,7)
    yy=para(658,q,x=M+14,w=T-28,sz=11.3,ld=15.4,font='Bold',col=encre)
    yy=para(yy+8,ans,x=M+14,w=T-28,sz=10.8,ld=15.1)
    assert yy<762,(n,yy)
    pied(n);c.showPage()
signet(19,'Programme sur sept jours')
e(M,48,'Révision intensive    /    11 h 15 indicatives',10,'Bold',vert);entete('Sept jours pour refaire le raisonnement')
para(110,'Prends chaque jour un temps de lecture, un temps de manipulation et un temps de restitution. La lecture exhaustive des 1 198 lignes expliquées peut demander du temps en plus.',sz=11.4,ld=16.4)
program=[
 ('01–03','1 h 35','Lire les données','Explique la différence entre le code communal, son index et la cible.'),
 ('04–06','1 h 40','Préparer X et y','Justifie une absence, puis transforme la ligne d’Ambléon.'),
 ('07–08','1 h 25','Explorer','Interprète un taux et explique les deux utilisations de l’ACP.'),
 ('09–10','1 h 40','Recalculer un score','Retrouve le F1, puis la probabilité issue de la population seule.'),
 ('11–12','1 h 40','Apprendre et combiner','Dessine les deux boucles puis compare les trois ensembles.'),
 ('13–15','1 h 50','Choisir et évaluer','Refais le tirage du premier pli et commente le résultat de l’Ouest.'),
 ('16–18','1 h 25','Défendre le projet','Reprends une erreur du quiz, puis réponds sans tes notes.')]
for i,(ch,titre,theme,exp) in enumerate(program,1):
    y=187+66*(i-1);trait(M,y-12,R,y-12)
    e(M,y+6,'Jour '+str(i),11,'Bold',sea);e(M,y+24,titre,10,'Body',muted)
    lien(M+77,y+6,theme+'   /   '+ch,url+'cours/'+ch[:2],11.4)
    para(y+14,exp,x=M+77,w=T-78,sz=10.4,ld=14.3)
e(M,666,'Trois repères pour finir',15,'GeoB',encre)
para(680,'Explique une ligne sans lire son annotation. Recalcule un indicateur avec ses effectifs. Donne une limite qui changerait l’interprétation du résultat.',sz=11,ld=15)
lien(M,734,'Revoir le code',url+'code/A01/1')
lien(M+143,734,'S’entraîner à l’oral',url+'oral')
lien(M+301,734,'Reprendre les erreurs',url+'exercices/erreurs')
para(752,'Source : Insee, BPE 2025, recensement et Filosofi 2023, zonage 2026. Calculs du projet Boulangeries, version 2923fa6. Les repères A et B désignent les deux notebooks. V désigne le script de vérification.',sz=8.6,ld=12,col=muted)
trait(M,789,R,789);lien(M,808,'Sommaire','p-0');e(R,808,'20 / 20',9,'Bold',muted,'r')
c.save();print(f.name,f.stat().st_size)
