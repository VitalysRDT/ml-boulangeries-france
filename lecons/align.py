from audio import *
import controler as ctl
scenes=[speech(a) for c in cours() for a in c['parts']]
ctl.recit=lambda:[t for t in scenes if voix.chemin(t).exists()]
ctl.transcrire()
ctl.verification()
