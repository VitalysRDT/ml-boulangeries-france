"""Adapter le temps de la voix, des images, des légendes et de chaque mot sans changer le contenu."""
import os, json, subprocess as sp, re, sys, shutil
from fractions import Fraction
from pathlib import Path
from bisect import bisect_right
import av, numpy as np, soundfile as sf
from montage import minute
from voix import CACHE
from notions import charger,ecrire
W=CACHE/'web'
TEMP=Path('work/tempo');TEMP.mkdir(exist_ok=True,parents=True)
M=charger(W/'deroule.js')
src=M['versions']['defense']
F=24000
N=23311
ff=['ffmpeg','-nostdin','-loglevel','error','-y']
def words(s):return sum(bool(re.search(r'[\w]',t)) for t in s.split())
def creer_son():
    x=np.frombuffer(sp.check_output(ff+['-i',W/'defense.mp4','-vn','-ar',str(F),'-ac','1','-f','f32le','-']),dtype='<f4')
    assert abs(len(x)/F-N/30)<.05
    chap={round(t['debut'],3) for t in src['chapitres']}
    segments=[];son=[];position=0;stats=[]
    for i,a in enumerate(src['prises']):
        suivant=src['prises'][i+1] if i+1<len(src['prises']) else None
        start=a['f']/30;stop=suivant['f']/30 if suivant else N/30
        l=a['texte'];d=stop-start
        w=words(l)
        # Ménager les plages déjà lentes et ralentir davantage les prises denses.
        vitesse=float(np.clip(.81-.0016*(60*w/d-140),.69,.825))
        echantillon=x[round(start*F):round(stop*F)]
        # Une réserve de silence en queue protège la dernière syllabe de chaque prise.
        data=np.pad(echantillon,(0,round(F*.28))).astype('<f4')
        y=np.frombuffer(sp.check_output(ff+['-f','f32le','-ar',str(F),'-ac','1','-i','pipe:0','-af',f'atempo={vitesse:.7f}','-f','f32le','-'],input=data.tobytes()),dtype='<f4')
        taille=round(d*F/vitesse)
        assert len(y)>=taille and np.max(np.abs(y[taille:]),initial=0)<.015,(a['nom'],len(y),taille)
        y=y[:taille].copy()
        y[:36]*=np.linspace(0,1,36);y[-60:]*=np.linspace(1,0,60)
        pauses=[]
        cue=M['cues'][a['nom']]
        for j,(texte,tw) in enumerate(cue['mots'][:-1]):
            if not re.search(r'[.!?]$',texte) or len(texte)<=2:continue
            t=cue['mots'][j+1][1]
            if t-tw<.24:continue
            centre=a['voix']+t-start
            # Ne couper qu'une vraie plage de silence près de la fin de la phrase.
            debut=int(max(centre-.26,a['voix']+tw-start+.105)*F/vitesse)
            fin=int((centre-.018)*F/vitesse)
            if fin-debut<1200 or debut<500 or fin>taille:continue
            candidates=[]
            for g in range(debut,fin-1152,120):
                rms=np.mean(y[g:g+1152]**2)
                if rms<.0000025:candidates.append((rms,g+576))
            if not candidates:continue
            coupure=min(candidates)[1]
            if pauses and coupure-pauses[-1][0]<F*.8:continue
            pauses.append((coupure,.19 if t-tw>.7 else .27))
        if suivant:
            pause=.38
            if suivant['scene']!=a['scene']:pause=.56
            if suivant['debut'] in chap:pause=.93
            if a['nom'] in ('seuils','aire','comparatif','matrice','regle','echec','precision','bilan','solde'):pause=.82
            pauses.append((taille,pause))
        ancien=0
        for k,pause in (pauses if suivant else pauses+[(taille,0)]):
            if k<taille:
                y[k-120:k]*=np.linspace(1,0,120);y[k:k+120]*=np.linspace(0,1,120)
            son.append(y[ancien:k]);position+=k-ancien;ancien=k
            if pause:son.append(np.zeros(round(F*pause),np.float32));position+=round(F*pause)
        segments.append(dict(start=start,stop=stop,b=position-taille-sum(round(F*p) for k,p in pauses),taille=taille,pauses=pauses))
        stats.append([a['nom'],round(vitesse,3),len(pauses)])
    signal=np.concatenate(son)
    assert len(signal)==position and np.all(np.isfinite(signal))
    if max(abs(signal))>.93:signal*=.93/np.max(abs(signal))
    sf.write(TEMP/'voix.wav',signal,F,subtype='PCM_24')
    (TEMP/'map.json').write_text(json.dumps(segments))
    print('Durée',position/F,'secondes, mots par minute',round(60*sum(len(a['texte'].split()) for a in src['prises'])/(position/F),2),'pauses',sum(q[2] for q in stats))
    print(stats[:12])
def horloge():
    segments=json.loads((TEMP/'map.json').read_text())
    departs=[a['start'] for a in segments]
    def caler(t):
        a=segments[max(0,bisect_right(departs,t+.00051)-1)]
        z=(t-a['start'])*a['taille']/(a['stop']-a['start'])
        return (a['b']+z+sum(round(F*p) for k,p in a['pauses'] if z>=k))/F
    return caler
def adapter():
    caler=horloge();dur=sf.info(TEMP/'voix.wav').duration
    assert abs(caler(N/30)-dur)<.0001
    v=json.loads(json.dumps(src));v['duree']=int(1000*dur)/1000
    rec=[]
    ref={}
    for a in v['prises']:
        nom=a['nom'];q=json.loads(json.dumps(M['cues'][nom]))
        voix=a['voix'];t=round(caler(voix),3)
        a['debut']=round(caler(a['f']/30),3);a['voix']=t
        ref[nom]=a['debut']
        a['nom']='lent_'+nom
        for m in q['mots']:m[1]=round(caler(voix+m[1])-t,3)
        for l in q['cc']:
            b,e=[round(caler(voix+x),3) for x in l[:2]]
            l[:2]=[round(b-t,3),round(e-t,3)]
            assert 0<=b<e<dur and (not rec or rec[-1][1]<=b)
            rec.append((b,e,l[2]))
        M['cues'][a['nom']]=q
    for grp in ('chapitres','plans'):
        for ligne in v[grp]:ligne['debut']=round(caler(round(ligne['debut']*30)/30),3)
    M['versions']['calme']=v
    ecrire(W/'deroule.js','RECIT',M)
    Path(__file__).with_name('calme.json').write_text(json.dumps({'version':v,'cues':{a['nom']:M['cues'][a['nom']] for a in v['prises']}},ensure_ascii=False,indent=1)+'\n')
    for ext,sep in [('vtt','.'),('srt',',')]:
        out='WEBVTT\n\n' if ext=='vtt' else ''
        out+='\n\n'.join(('' if ext=='vtt' else str(i+1)+'\n')+minute(b,sep)+' --> '+minute(e,sep)+'\n'+tx for i,(b,e,tx) in enumerate(rec))+'\n'
        (W/('calme.'+ext)).write_text(out)
    meta=';FFMETADATA1\ntitle=Une commune a-t-elle une boulangerie ? | Projet et cours, débit lent\nartist=Vitalys Rougetet--De Troyane\ncomment=Voix synthétique Gemini 3.8 Flash TTS, rythme adapté. Insee et API Géo.\n'
    for i,c in enumerate(v['chapitres']):
        fin=v['chapitres'][i+1]['debut'] if i<7 else dur
        meta+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(c['debut']*1000)}\nEND={round(fin*1000)}\ntitle={c['titre']}\n"
    (TEMP/'chapitres.ffmeta').write_text(meta)
    print('Durée',minute(dur),'sous-titres',len(rec),'chapitres',[(minute(c['debut']),c['titre']) for c in v['chapitres']])
def rendre(large,version='calme',titre='Projet-et-cours-lent-4K.mp4',racine=TEMP,calage=None):
    caler=horloge() if calage is None else calage;dur=sf.info(racine/'voix.wav').duration
    entree=Path(os.environ.get('ORAL_MASTER',CACHE/'Soutenance-defense.mp4')) if large else W/'defense.mp4'
    sortie=CACHE/titre if large else W/(version+'.mp4')
    tmp=racine/('images-4k.mp4' if large else 'images-hd.mp4')
    tb=Fraction(1,90000)
    ticks={i:round(caler(i/30)*90000) for i in range(-4,N+1)}
    # Compenser les deux images B de décalage en fin de flux.
    for j in (1,2):ticks[-j]=ticks[N-j]-ticks[N]
    with av.open(entree) as inp,av.open(tmp,'w',options={'video_track_timescale':'90000'}) as out:
        video=inp.streams.video[0];dest=out.add_stream_from_template(video);dest.time_base=tb
        n=0
        for packet in inp.demux(video):
            if packet.pts is None:continue
            i=round(packet.pts*packet.time_base*30);j=round(packet.dts*packet.time_base*30)
            packet.pts=ticks[i];packet.dts=ticks[j]
            packet.duration=ticks[i+1]-ticks[i];packet.time_base=tb
            packet.stream=dest;out.mux(packet);n+=1
    assert n==N
    subtitles=['-i',W/(version+'.srt')] if large else []
    smap=['-map','3:s:0','-c:s','mov_text','-metadata:s:s:0','language=fra','-disposition:s:0','0'] if large else []
    sp.run(ff+['-i',tmp,'-i',racine/'voix.wav','-f','ffmetadata','-i',racine/'chapitres.ffmeta',*subtitles,'-map','0:v:0','-map','1:a:0',*smap,'-map_metadata','2','-map_chapters','2','-c:v','copy','-video_track_timescale','90000','-movie_timescale','1000','-c:a','aac','-ar','48000','-b:a','128k' if large else '96k','-metadata:s:a:0','language=fra','-movflags','+faststart',sortie],check=True)
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_chapters','-show_streams','-of','json',sortie]))
    pts=sorted(float(z.split(',')[0]) for z in sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',sortie]).decode().splitlines() if z)
    ecart=max(abs(x-ticks[i]/90000) for i,x in enumerate(pts))
    print(sortie.name,sortie.stat().st_size,[(s['codec_name'],s['duration']) for s in meta['streams']],len(pts),ecart)
    assert len(pts)==N and ecart<.0001 and len(meta['chapters'])==8
    assert all(abs(float(s['duration'])-dur)<.025 for s in meta['streams'][:2])
    assert large or sortie.stat().st_size<95*1024**2
    tmp.unlink()
if __name__=='__main__':
    for arg in sys.argv[1:]:
        if arg=='voix':creer_son();adapter()
        elif arg=='hd':rendre(False)
        elif arg=='4k':rendre(True)
        else:raise ValueError(arg)
