from voix import R,CACHE,generer,chemin,tag
from notions import charger
import concurrent.futures,sys
def prises():
    l=[]
    for s in (R/'quatorze.txt').read_text().splitlines():
        if not s or s[0]=='#':continue
        nom,texte,*dit=s.split('|')
        l.append(dict(nom='q14_'+nom,texte=texte,dit=dit[0] if dit else texte,style='Français de France, même timbre du début à la fin. Débit lent et régulier, posé, respirations naturelles entre les idées.'))
    return l
if __name__=='__main__':
    l=prises()
    v=charger(CACHE/'web/deroule.js')['versions']['defense']
    new={a['nom'][4:]:a for a in l}
    assert set(new)<=set(a['nom'] for a in v['prises'])
    print(len(l),sum(len(new.get(a['nom'],a)['texte'].split()) for a in v['prises']),'mots')
    if 'voix' in sys.argv:
        with concurrent.futures.ThreadPoolExecutor(3) as p:list(p.map(generer,l))
    if 'ecoute' in sys.argv:
        import controler
        controler.recit=prises
        controler.transcrire();controler.verification()
