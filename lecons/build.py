from audio import *
import controler as ctl,subprocess,wave,shutil,difflib
out=Path('work/telephone/cours')
out.mkdir(exist_ok=True)
cs=cours()
codes={}
for k,f in zip('AB',sorted(Path('../gh-pages').glob('*.ipynb'))):
 cells=[x for x in json.load(open(f))['cells'] if x['cell_type']=='code']
 for i,x in enumerate(cells,1):codes[k+str(i).zfill(2)]=''.join(x['source']).splitlines()
notes={}
for k in 'AB':
 for s in read('../contenu/'+k+'.txt'):
  if s.startswith('@@'):key=s.split()[1]
  if s and s[0].isdigit():notes[key,s.split()[0]]=s.split(' ',1)[1]
def captions(a,t):
 words=ctl.entendus(t)
 lines=[s for p in a['text'] for s in re.split(r'(?<=[.!?])\s+',p) if s]
 tokens=[];anchors=[]
 for s in lines:
  anchors.append(len(tokens));tokens+=ctl.normaliser(s)
 norm=[];times=[]
 for w,b,e in words:
  z=ctl.normaliser(w);norm+=z;times+=[b]*len(z)
 matches=difflib.SequenceMatcher(None,tokens,norm,autojunk=False).get_matching_blocks()
 import numpy as np
 pairs=[(i+n,times[j+n]) for i,j,m in matches for n in range(m)]
 return [[round(float(np.interp(i,[0]+[u for u,v in pairs]+[len(tokens)],[0]+[v for u,v in pairs]+[a['duration']])),2) if i else 0,s] for i,s in zip(anchors,lines)]
idx=0
for n,c in enumerate(cs):
 raw=bytearray()
 for a in c['parts']:
  a['id']=idx;idx+=1
  links=[]
  for key,line,label in a['links']:
   if key not in codes:continue
   j=int(line)-1;src=codes[key];assert src[j].strip(),(key,line)
   links.append([key,line,label,src[max(0,j-3):j+4],min(3,j),notes[key,line]])
  a['links']=links
  t=speech(a)
  with wave.open(str(voix.chemin(t))) as w:
   assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(24000,1,2)
   a['start']=len(raw)/48000;a['duration']=w.getnframes()/24000
   raw+=w.readframes(w.getnframes())+bytes(24000)
  a['caps']=captions(a,t)
  print(a['id'],round(ctl.ratio(' '.join(ctl.normaliser(t['dit'])),' '.join(ctl.normaliser(' '.join(x[0] for x in ctl.entendus(t)))))),a['title'],flush=True)
 c['duration']=len(raw)/48000
 subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','80k',out/f'{n}.mp3'],input=raw,check=True)
jury=[x.split('|')[1:] for x in read('../soutenance/oral/questions.txt') if '|' in x]
for f in ['serif.woff2','manrope.woff2','polices.txt']:shutil.copy(out.parent/'studio'/f,out)
for f in ['index.html','app.js','style.css']:shutil.copy(D/f,out)
js="""let c=JSON.parse(require('fs').readFileSync(0,'utf8'));for(let a of c.slice(1,19).flatMap(x=>x.parts))for(let eq of a.eq)eq[0]=require('katex').renderToString(eq[0],{output:'mathml'});process.stdout.write(JSON.stringify(c))"""
data=subprocess.check_output(['node','-e',js],input=json.dumps(cs).encode()).decode()
(out/'data.js').write_text('const C='+data+',J='+json.dumps(jury,ensure_ascii=False))
print(sum(c['duration'] for c in cs),len(jury))
