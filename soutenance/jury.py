"""Relances d'entraînement inédites. Une autre voix synthétique pose les questions."""
import voix,controler
from reperes import PLANS
from pathlib import Path
import subprocess,sys
def jeu():
    voix.VOIX='Kore'
    voix.STYLE=('Français de France. Une examinatrice fictive dans une simulation de soutenance, '
                'ton cordial, précis et attentif. Pose une question claire, à vitesse modérée, '
                'comme dans une conversation entre adultes. Ne lis que la question. Aucun habillage sonore.')
    return [dict(nom='jury_'+k,scene=k,texte=v[4],dit=v[4].replace('0,53','zéro virgule cinquante-trois')
       .replace('53 %','cinquante-trois pour cent').replace('0,13','zéro virgule treize').replace('F1','score F un')
       .replace('dix emplois','dix emplois').replace('l’ACP','l’A C P'),style='') for k,v in PLANS.items()]
if __name__=='__main__':
    questions=jeu()
    if '--voix' in sys.argv:
        with voix.cf.ThreadPoolExecutor(3) as e:list(e.map(voix.generer,questions))
    if '--ecoute' in sys.argv:
        controler.recit=jeu
        controler.transcrire()
        controler.verification()
    if '--publier' in sys.argv:
        dest=voix.CACHE/'web'/'jury';dest.mkdir(parents=True,exist_ok=True)
        for q in questions:
            src=voix.chemin(q)
            assert src.exists() and voix.longueur(src)>1
            subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',src,'-af','adelay=180:all=1,loudnorm=I=-18.2:LRA=8:TP=-1.8,apad=pad_dur=0.2','-ar','44100','-c:a','libmp3lame','-b:a','96k',dest/(q['scene']+'.mp3')],check=True)
