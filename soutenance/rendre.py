"""Lancer un lot de prises indépendantes sur le GPU Metal local."""
from controler import mac
import sys,shutil
if __name__=='__main__':
    no,*plans=sys.argv[1:]
    mac('tournage-'+no,[shutil.which('node'),'soutenance/capture.cjs','film','3840',*plans],7200)
