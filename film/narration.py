"""Synthèse vocale locale des explications. Utiliser piper-tts 1.9.2 et la voix fr_FR-siwis-medium."""
from piper_tts import PiperVoice, SynthesisConfig
from pathlib import Path
import numpy as np
import wave,io,json,hashlib,sys,re
dossier=Path(__file__).resolve().parent
cache=Path(sys.argv[1]).resolve()
modele=cache/'sons'/'fr_FR-siwis-medium.onnx'
voix=PiperVoice.load(modele)
config=SynthesisConfig(length_scale=1.025, noise_scale=.52, noise_w_scale=.62, volume=.87, sentence_silence=.15)
fs=22050
def synthetiser(texte):
    for mot,son in [('K-means','kaï minez'),('boosting','bousting'),('Boosting','Bousting'),('stacking','staking'),('pipeline','païpe laïne'),('X.','ixe.'),('zéro virgule vingt-deux','zéro virgule deux deux'),('F un','èfe un')]:
        texte=texte.replace(mot,son)
    fichier=cache/'sons'/(hashlib.sha256(texte.encode()).hexdigest()[:14]+'.wav')
    if not fichier.exists():
        with wave.open(str(fichier),'wb') as w:voix.synthesize_wav(texte,w,syn_config=config)
    with wave.open(str(fichier),'rb') as w:
        assert w.getframerate()==fs and w.getnchannels()==1
        z=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').copy()
    nonzero=np.flatnonzero(abs(z.astype(float))>125)
    assert nonzero.size
    z=z[max(0,nonzero[0]-1000):nonzero[-1]+2200]
    return z
def stamp(sec):
    ms=round(sec*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'
def pause(d):return np.zeros(round(d*fs),dtype='<i2')
index=[]
for clip in json.loads((dossier/'recit.json').read_text()):
    piste=[pause(.9)]
    sous=['WEBVTT\n\n']
    notes=[]
    for i,(titre,texte) in enumerate(clip['cues']):
        debut=sum(map(len,piste))/fs
        sons=synthetiser(texte)
        fin=debut+len(sons)/fs
        piste.extend([sons,pause(.60 if i<len(clip['cues'])-1 else 1.25)])
        notes.append(dict(titre=titre,texte=texte,debut=round(debut,3),fin=round(fin,3)))
        # Réserver au plus deux lignes courtes à la fois dans la piste de sous-titres.
        morceaux=[]
        for mot in texte.split():
            if not morceaux or (len(morceaux[-1])+len(mot)>78) or (len(morceaux[-1])>35 and morceaux[-1][-1] in '.,!?'):
                morceaux.append(mot)
            else:morceaux[-1]+=' '+mot
        pos=debut
        for k,m in enumerate(morceaux):
            duree=(fin-debut)*len(m)/sum(map(len,morceaux))
            sous.append(stamp(pos)+' --> '+stamp(pos+duree)+'\n'+m+'\n\n')
            pos+=duree
        print(clip['id'],i,round(debut,1),round(fin-debut,1),titre,flush=True)
    total=np.concatenate(piste)
    fichier=cache/(clip["id"]+".wav")
    with wave.open(str(fichier),'wb') as w:
        w.setparams((1,2,fs,len(total),'NONE','not compressed')); w.writeframes(total.tobytes())
    (cache/(clip["id"]+".vtt")).write_text(''.join(sous))
    index.append(dict(id=clip["id"],nom=clip["nom"],resume=clip["resume"],duree=round(len(total)/fs,3),cues=notes))
    (cache/'index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2))
(dossier/'chronologie.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')

