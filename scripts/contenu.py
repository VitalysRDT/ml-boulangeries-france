"""Compiler les textes et vérifier tous les renvois dans les deux sens."""
from pathlib import Path
import json,re,collections
site=Path(__file__).resolve().parents[1]
src=site/'contenu';d=site/'.contenu'
codes=json.loads((d/'code.json').read_text())
films=json.loads((site/'film/chronologie.json').read_text())
labs=re.findall(r'^opt\.(\w+)=',(site/'web/labs.js').read_text(),re.M)
def verification(k,i):
    assert k in codes and int(i) in range(1,len(codes[k]['lines'])+1) and codes[k]['lines'][int(i)-1].strip(),(k,i)
def lignes(k):return [z.strip() for z in (src/(k+'.txt')).read_text().splitlines() if z.strip()]
cours={}; ListeLabs=[]; formules=[]
for line in lignes('cours'):
    if line.startswith('@@ '):
        _,ref,minutes,titre=line.split(' ',3)
        assert ref not in cours
        lecon=cours[ref]=dict(id=ref,titre=titre,temps=int(minutes),items=[],code=[],labs=[])
        bloc=lecon['items'];continue
    if line.startswith('> '): lecon['intro']=line[2:];continue
    if line.startswith('% '):lecon['refs']=[v.split(' ',1) for v in line[2:].split(' | ')];continue
    if line.startswith('!oral '):lecon['oral']=line[6:];continue
    if line[0]=='!':
        typ,txt=line[1:].split(' ',1)
        if typ=='lab':assert txt in labs,txt;ListeLabs.append(txt);lecon['labs'].append(txt)
        if typ=='line':
            code,n,lib=txt.split(' ',2);verification(code,n)
            bloc.append(['line',code,int(n),lib]);continue
        if typ=='film':assert txt in [x['id'] for x in films]
        if typ=='table':bloc.append(['table',txt.split(' | '),[]]);continue
        if typ=='row':
            parts=txt.split(' | ');assert len(parts)==len(bloc[-1][1]) and bloc[-1][0]=='table',parts
            bloc[-1][2].append(parts);continue
        if typ=='fig':assert '<figure' in codes[txt]['output']
        if typ=='eq':formules.append(txt.split(' | ')[0])
        if typ in ['eq','ex']:
            parts=txt.split(' | ');assert len(parts)==(2 if typ=='eq' else 3),parts
            bloc.append([typ,*parts]);continue
        assert typ in ['fig','lab','film'];bloc.append([typ,txt]);continue
    if line.startswith('## '):bloc.append(['h',line[3:]]);continue
    assert line.count('**')%2==0 and line.count('`')%2==0,line
    bloc.append(['p',line])
assert sorted(ListeLabs)==sorted(labs)
for k,w in codes.items():cours[w['lesson']]['code'].append(k)
questions=[]
for j,line in enumerate(lignes('questions')):
    ch,q,rep,u,v,pourquoi,ptr=line.split('|')
    verification(*ptr.split('/'))
    assert ch in cours
    item=dict(id='Q'+str(j+1).zfill(2),ch=ch,q=q,correction=pourquoi,ptr=ptr)
    if rep.startswith('='):
        val,err=map(float,rep[1:].split('~'))
        item.update(reponse=val,tolerance=err,unite=u,indice=v)
    else:
        pos=(j*31+j//3+2)%3
        options=[u,v];options.insert(pos,rep)
        assert len(set(options))==3
        item.update(reponse=pos,choix=options)
    questions.append(item)
lex=[]
for l in lignes('lexique'):
    ch,nom,desc,ptr=l.split('|')
    verification(*ptr.split('/'))
    lex.append(dict(ch=ch,nom=nom,desc=desc,ptr=ptr))
assert len(cours)==18 and len(questions)==72 and len(lex)==130
assert all('oral' in c and 'intro' in c and 'refs' in c and sum(q['ch']==i for q in questions)==4 for i,c in cours.items())
oral=[]
for l in lignes('oral'):
    ch,q,rep,attendus,ptr=l.split('|')
    verification(*ptr.split('/'))
    oral.append(dict(ch=ch,q=q,rep=rep,criteres=attendus,ptr=ptr))
assert len(oral)==32
payload=dict(cours=list(cours.values()),questions=questions,lexique=lex,oral=oral)
(d/'cours.json').write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')))
print(len(cours),'leçons',sum(c['temps'] for c in cours.values()),'min,',len(ListeLabs),'ateliers,',len(formules),'formules,',len(lex),'notions,',len(questions),'exercices')
print('Indices de bonne réponse',collections.Counter(x['reponse'] for x in questions if 'choix' in x))
print('Entrées',[(c['id'],len(c['items'])) for c in cours.values()])
