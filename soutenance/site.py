"""Construire un lecteur statique. Les sous-titres fonctionnent aussi en ouvrant l'index sans serveur."""
from voix import R,CACHE
from pathlib import Path
import os,json,shutil,subprocess
site=CACHE/'web';site.mkdir(exist_ok=True)
D=json.loads((CACHE/'montage.json').read_text())
d={'plans':D['plans'],'titres':D['chapitres'],'cues':{},'versions':D['versions']}
for a in D['prises']:
    d['cues'][a['nom']]={'mots':a['mots'],'cc':a['cc']}
for v in D['versions']:
    for ext in ('srt','vtt'):
        shutil.copyfile(CACHE/v/('fr.'+ext),site/(v+'.'+ext))
(site/'deroule.js').write_text('window.RECIT='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
for p in (R/'lecteur').iterdir():
    if p.suffix in ['.js','.css','.html','.svg']:shutil.copyfile(p,site/p.name)
polices=Path(os.environ.get('ORAL_NODE','node_modules'))/'@fontsource-variable'
lic=[]
for police,dest in [('manrope','manrope'),('source-serif-4','serif')]:
    shutil.copyfile(polices/police/'files'/(police+'-latin-wght-normal.woff2'),site/(dest+'.woff2'))
    lic.append(police+'\n'+(polices/police/'LICENSE').read_text())
(site/'polices.txt').write_text('\n\n'.join(lic))
shutil.copyfile(CACHE/'photos-2560'/'affiche-875.jpg',site/'affiche.jpg')
assert len(list((site/'jury').glob('*.mp3')))==len(D['plans'])==24
subprocess.run(['node','soutenance/construire-scene.cjs',str(site)],check=True)
print('Lecteur prêt dans',site)
