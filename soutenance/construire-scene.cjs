// Module autonome, pour que le projecteur fonctionne aussi depuis le dossier hors ligne.
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
const dossier=path.resolve(process.env.ORAL_CACHE||'../cache')
const web=path.resolve(process.argv[2]||path.join(dossier,'web'))
fs.mkdirSync(web,{recursive:true})
for(const [id,nom] of Object.entries({couverture:'couverture-875',fin:'fin-821',stack:'stack-897',reglage:'reglage-961',regions:'regions-920',importance:'importance-930'})){
 const src=path.join(dossier,'photos-2560',nom+'.jpg')
 const sortie=path.join(web,id+'.jpg')
 if(fs.existsSync(src))fs.copyFileSync(src,sortie)
 if(!fs.existsSync(sortie))throw new Error('Illustration absente '+id)
}
for(const nom of fs.readdirSync('soutenance/lecteur')){
 if(/\.(js|html|css|svg)$/.test(nom))fs.copyFileSync(path.join('soutenance/lecteur',nom),path.join(web,nom))
}
esbuild.buildSync({entryPoints:['soutenance/vitrine.js'],bundle:true,minify:true,drop:['console'],target:'es2021',supported:{'template-literal':false},format:'iife',legalComments:'none',outfile:path.join(web,'vitrine.js')})
fs.copyFileSync('node_modules/three/LICENSE',path.join(web,'three.txt'))
