// Construire /studio/ à partir de la même publication que la version hors ligne.
// Ne prendre que les fichiers publics listés. Les carnets et sources restent à part.
const fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto')
const source=path.resolve(process.env.ORAL_CACHE||'../cache','web')
const sortie=path.resolve('work/telephone'), studio=path.join(sortie,'studio'), morceaux=path.join(sortie,'film')
const liste=fs.readFileSync(path.join(__dirname,'studio-fichiers.txt'),'utf8').trim().split('\n')
const versions=JSON.parse(fs.readFileSync(path.join(source,'deroule.js'),'utf8').split('window.RECIT=')[1].trim().replace(/;$/,'')).versions
const films={}
for(const f of liste){
  if(!/^(?:(?:jury|reponses)\/)?[\w.-]+$/.test(f)||f.includes('..'))throw Error('Chemin inattendu : '+f)
  const fichier=path.join(source,f)
  if(!fs.lstatSync(fichier).isFile()||fs.realpathSync(fichier)!==path.join(fs.realpathSync(source),f))throw Error('Fichier absent ou lien : '+f)
}
for(const sousDossier of [studio,morceaux]){
  fs.rmSync(sousDossier,{recursive:true,force:true})
  fs.mkdirSync(sousDossier,{recursive:true})
}
for(const f of liste){
  const src=path.join(source,f)
  if(!f.endsWith('.mp4')){
    const dest=path.join(studio,f)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.copyFileSync(src,dest)
    continue
  }
  const montage=versions[path.basename(f,'.mp4')]
  if(!montage)throw Error('Version inconnue : '+f)
  const secondes=Number(require('node:child_process').execFileSync('ffprobe',
    ['-v','error','-show_entries','format=duration','-of','csv=p=0',src],{encoding:'utf8'}))
  if(!Number.isFinite(secondes)||Math.abs(montage.duree-secondes)>.12)throw Error('Durée incohérente : '+f)
  // Utiliser des parties plus petites que la limite de taille par fichier.
  const bloc=6*1024*1024, donnees=fs.readFileSync(src), taille=donnees.length
  const ref=createHash('sha256').update(donnees).digest('hex').slice(0,16)
  for(let i=0;i<taille;i+=bloc){
    fs.writeFileSync(path.join(morceaux,ref+'-'+(i/bloc)+'.bin'),donnees.subarray(i,i+bloc))
  }
  films['/studio/'+f]={taille,ref,bloc}
}
const config=JSON.parse(fs.readFileSync(path.join(__dirname,'wrangler.jsonc'),'utf8'))
const routes=config.assets.run_worker_first.filter(p=>p.endsWith('.mp4'))
if(routes.length!==Object.keys(films).length||routes.some(f=>!films[f]))throw Error('Routes vidéo incomplètes')
fs.writeFileSync('work/films-ml.mjs','export const films='+JSON.stringify(films)+'\n')
console.log(liste.length,'fichiers publics dont',routes.length,'films pour le studio sur Altorbe')
