from pathlib import Path
import sys,re,json,concurrent.futures as cf
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D.parent/'soutenance'))
import voix
def take(s):
 return dict(nom='classe',dit=s,style="Cours particulier en français. Expliquer patiemment à un débutant, avec des pauses entre les idées.")
def read(p):
 return (D/p).read_text().splitlines()
if __name__=='__main__':
 with cf.ThreadPoolExecutor(3) as pool:
  list(pool.map(voix.generer,[take(s) for s in read('debut.txt') if s and s[0] not in '@%#!']))

def cours():
 chapters=[]
 for file in ['debut.txt','../contenu/cours.txt','suite.txt']:
  if not (D/file).exists():continue
  for l in read(file):
   if not l:continue
   if l.startswith('@@'):
    c=dict(title=l.split(' ',3)[3],parts=[],quiz=[],ref='')
    chapters.append(c)
   elif l.startswith('%'):c['ref']=l[2:]
   elif l.startswith('##'):
    a=dict(title=l[3:],text=[],links=[],rows=[],eq=[])
    c['parts'].append(a)
   elif l.startswith('!line '):a['links'].append(l.split(' ',3)[1:])
   elif l.startswith(('!row ','!table ')):a['rows'].append(l.split(' ',1)[1].split(' | '))
   elif l.startswith('!eq '):a['eq'].append(l[4:].split(' | '))
   elif l.startswith('!ex '):c['quiz'].append(l[4:].split(' | '))
   elif l.startswith('!oral '):c['oral']=l[6:]
   elif l[0] not in '!>':
    l=l.replace(' Les trois instructions suivantes sont à essayer sur le petit tableau du laboratoire.','').replace('L’arbre ci-dessous','L’arbre du carnet').replace('Les seuils affichés','Les seuils de cet arbre')
    a['text'].append(re.sub(r'\*\*([^*]+?)\*\*',r'\1',l))
 return chapters

def speech(a):
 s=' '.join(a['text'])
 for k,v in [('population == 799','population, double égal, sept cent quatre-vingt-dix-neuf'),('population = 799','population, égal, sept cent quatre-vingt-dix-neuf'),('!=','différent de'),('`~masque`','la négation du masque'),('`&`','le symbole et commercial'),('`|`','la barre verticale'),('`*centre`','étoile centre'),('`**params`','deux étoiles params'),('a[ia]','a indexé par i a'),('B207','B deux cent sept'),('F1','F un'),('K-means','K means'),('km²','kilomètre carré'),('**','deux étoiles '),('`#`','un croisillon'),('`','')]:
  s=s.replace(k,v)
 t=take(s)
 if a['title'] in ['Les trois rôles','Les réponses ne sont pas réparties pareil']:
  t['style']+=' Français de France exclusivement, débuter avec une diction française nette. Ne jamais traduire.'
 return t

if __name__=='__main__':
 scenes=[speech(a) for c in cours() for a in c['parts']]
 assert all(s['dit'] for s in scenes)
 print(len(scenes),sum(len(t['dit'].split()) for t in scenes),flush=True)
 with cf.ThreadPoolExecutor(4) as pool:list(pool.map(voix.generer,scenes))
