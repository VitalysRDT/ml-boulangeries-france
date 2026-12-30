"""Assemblage des montages vidéo à partir d'un seul rendu 4K des prises."""
from voix import CACHE,R
from reperes import VERSIONS
from pathlib import Path
import subprocess as sp, json,sys,os,hashlib,shutil,math
F=CACHE/'film-3840'; H=CACHE/'hd';WEB=CACHE/'web'
H.mkdir(parents=True,exist_ok=True);WEB.mkdir(parents=True,exist_ok=True)
M=json.loads((CACHE/'montage.json').read_text())
TAB={a['nom']:a for a in M['prises']}
FF=['ffmpeg','-nostdin','-v','error','-y']
def informations(p):
    return json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-show_chapters','-show_format','-of','json',p]))
def verifier_video(p,nb,width):
    info=informations(p)
    v=info['streams'][0]
    assert v['codec_name']=='h264' and (v['width'],v['height'])==(width,width*9//16)
    assert int(v['nb_frames'])==nb and v['r_frame_rate']=='30/1' and abs(float(v['duration'])-nb/30)<.001,(p,v)
    return info
def encoder_web():
    # Le décodage des sources 4K est confié à VideoToolbox sur le Mac.
    for k,a in TAB.items():
        p=F/(k+'.mp4');out=H/p.name
        if not p.exists():continue
        if not out.exists() or p.stat().st_mtime>out.stat().st_mtime:
            verifier_video(p,a['frames'],3840)
            tmp=out.with_suffix('.part.mp4')
            flags=['-hwaccel','videotoolbox'] if sys.platform=='darwin' else []
            opt=['-i',p,'-an','-vf','scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','fast','-threads','4','-g','60','-crf','20','-movflags','+faststart',tmp]
            sp.run(FF+flags+opt,check=True)
            verifier_video(tmp,a['frames'],1920)
            tmp.replace(out)
            print(k,round(out.stat().st_size/1e6,2),'Mo',flush=True)
def assembler(version,hd):
    dossier=CACHE/version;prises=M['versions'][version]['prises']
    nom='Soutenance-'+version+'.mp4'
    cible=(WEB if hd else CACHE)/(version+'.mp4' if hd else nom)
    dossier_source=H if hd else F
    chemin=dossier/('web.ffconcat' if hd else '4k.ffconcat')
    texte='ffconcat version 1.0\n';total=0
    for a in prises:
        n=a['nom'];src=dossier_source/(n+'.mp4')
        nb=TAB[n]['frames']
        assert src.exists(),src
        verifier_video(src,nb,1920 if hd else 3840)
        texte+=f"file '../{dossier_source.name}/{n}.mp4'\nduration {nb/30:.9f}\n"
        total+=nb
    chemin.write_text(texte)
    sous=[] if hd else ['-i',dossier/'fr.srt']
    sous_opts=[] if hd else ['-map','3:s:0','-c:s','mov_text','-metadata:s:s:0','language=fra','-metadata:s:s:0','title=Français','-disposition:s:0','0']
    sortie=cible.with_suffix('.part.mp4')
    sp.run(FF+['-f','concat','-safe','0','-i',chemin,'-i',dossier/'piste.wav','-f','ffmetadata','-i',dossier/'chapitres.ffmeta']+sous+
        ['-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-c:v','copy','-c:a','aac','-ar','48000','-b:a','128k','-metadata:s:a:0','language=fra','-metadata:s:a:0','title=Français']+
        sous_opts+['-movie_timescale','1000','-movflags','+faststart',sortie],check=True)
    infos=verifier_video(sortie,total,1920 if hd else 3840)
    a=infos['streams'][1]
    assert a['codec_name']=='aac' and abs(float(a['duration'])-total/30)<.025
    assert len(infos['chapters'])==8
    for ch,m in zip(infos['chapters'],M['versions'][version]['chapitres']):
        assert ch['tags']['title']==m['titre'] and abs(float(ch['start_time'])-m['debut'])<.001
        assert float(ch['end_time'])>float(ch['start_time'])
    if not hd:assert infos['streams'][2]['codec_name']=='mov_text'
    if hd:
        assert sortie.stat().st_size<95*1024**2
        shutil.copyfile(dossier/'fr.vtt',WEB/(version+'.vtt'))
    sortie.replace(cible)
    print(cible.name,total,'images',len(infos['chapters']),'chapitres',round(total/30,3),'s',round(cible.stat().st_size/1e6,2),'Mo',flush=True)
def audit():
    for v in VERSIONS:
        for hd in (True,False):
            p=WEB/(v+'.mp4') if hd else CACHE/('Soutenance-'+v+'.mp4')
            meta=informations(p)
            nb=sum(TAB[a['nom']]['frames'] for a in M['versions'][v]['prises'])
            verifier_video(p,nb,1920 if hd else 3840)
            # Lecture des horodatages de toutes les images, y compris aux raccords.
            flux=sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',p])
            ts=sorted(map(float,flux.splitlines()))
            assert len(ts)==nb and max(abs(x-i/30) for i,x in enumerate(ts))<.001
            assert all(abs(c['debut']-float(cm['start_time']))<=.001 for c,cm in zip(M['versions'][v]['chapitres'],meta['chapters']))
            assert abs(float(meta['streams'][1]['duration'])-nb/30)<.025
            if not hd:
                texte=sp.check_output(['ffmpeg','-v','error','-i',p,'-map','0:s:0','-f','srt','-']).decode()
                lignes=lambda t:''.join(v.strip() for v in t.splitlines() if '-->' not in v and not v.isdigit()).replace(' ','')
                assert lignes(texte)==lignes((CACHE/v/'fr.srt').read_text()),p
            # Les trois versions de chaque définition utilisent les mêmes prises élémentaires.
            if v=='integral':
                opts=['-hwaccel','videotoolbox'] if sys.platform=='darwin' else []
                sp.run(['ffmpeg','-nostdin','-xerror','-v','error',*opts,'-i',p,'-map','0:v:0','-map','0:a:0','-f','null','-'],check=True)
            print('OK',p.name,nb,'images',round(nb/30,2),'s',flush=True)
if __name__=='__main__':
    for x in sys.argv[1:] or ['hd','assembler','audit']:
        if x=='hd':encoder_web()
        elif x=='assembler':
            for v in VERSIONS:
                for h in (False,True):assembler(v,h)
        elif x=='audit':audit()
        else:raise ValueError(x)
