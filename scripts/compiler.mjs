import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
const read=p=>fs.readFileSync(p,'utf8');
const inline=p=>fs.readFileSync(p).toString('base64');
const tmp='.contenu/';
const output=process.env.DIST||'dist/';
const lecture=process.argv.includes('--code');
const mini=process.argv.includes('--films')||lecture;
fs.mkdirSync(tmp,{recursive:true});fs.mkdirSync(output,{recursive:true});
const index=JSON.parse(read('film/chronologie.json'));
let tracks={};
const mov=process.env.VDIR||'../etudes/video';
const stamp=s=>s.split(':').reduce((x,y)=>60*x+Number(y),0);
for(const {id} of index){
 tracks[id]=read(path.join(mov,id+'.vtt')).trim().split(/\n\n/).slice(1).map(l=>{
   const [line,...text]=l.split('\n');
   return [...line.split(' --> ').map(stamp),text.join(' ')]
 });
 fs.mkdirSync(path.join(output,'videos'),{recursive:true});
 for (const ext of ['.mp4','.vtt','.jpg']){
    let src=path.join(mov,id+ext),dest=path.join(output,'videos',id+ext);
    if(!fs.existsSync(dest)||fs.statSync(dest).size!==fs.statSync(src).size||fs.statSync(dest).mtimeMs<fs.statSync(src).mtimeMs) fs.copyFileSync(src,dest);
 }
}
fs.writeFileSync(tmp+'sousTitres.json',JSON.stringify(tracks));
if(!mini){
  const tp=path.join(output,'pratique');fs.mkdirSync(tp,{recursive:true});
  for(const name of ['Atelier_ML.ipynb','Corrige_ML.ipynb','Memento_ML.pdf']) fs.copyFileSync('pratique/'+name,path.join(tp,name));
  const dossier=process.env.PROJET||'../ml-boulangeries-france';
  const fichiers=['requirements.txt','data/communes.csv.gz','data/commerces.csv.gz','data/indicateurs.csv.gz','data/departements.csv.gz','resultats/predictions_validation.csv.gz','resultats/predictions_test.csv.gz','resultats/validation.csv','resultats/grilles.csv','resultats/essais.csv'];
  for(const nom of fichiers){
    const cible=path.join(tp,nom);fs.mkdirSync(path.dirname(cible),{recursive:true});fs.copyFileSync(path.join(dossier,nom),cible)
  }
  fs.copyFileSync('pratique/Mode-emploi.txt',path.join(tp,'Mode-emploi.txt'));
}
let css='',licences=[];
for(const [folder,nom] of [['manrope','Manrope'],['source-serif-4','Serif'],['jetbrains-mono','Jet']]){
 let base='node_modules/@fontsource-variable/'+folder;
 css+='@font-face{font-family:"'+nom+'";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,'+inline(base+'/files/'+folder+'-latin-wght-normal.woff2')+') format("woff2")}';
 licences.push(folder+'\n'+read(base+'/LICENSE'));
}
css+=read('web/base.css')+read('web/lecteur.css')+read('web/navigation.css');
if(!mini){
 css+=read('node_modules/katex/dist/katex.min.css').replace(/url\((fonts\/[^)]+\.woff2)\) format\("woff2"\),url\([^}]*?format\("truetype"\)/g,(m,f)=>'url(data:font/woff2;base64,'+inline('node_modules/katex/dist/'+f)+') format("woff2")');
 css+=read('web/app.css');
}
for(let n of ['three','katex'])licences.push(n+'\n'+read('node_modules/'+n+'/LICENSE'));
licences.push('Voix française de synthèse SIWIS (Piper)\nhttps://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD\nCorpus SIWIS French Speech Synthesis Database, Université d’Édimbourg, CC BY 4.0, https://datashare.is.ed.ac.uk/handle/10283/2353\nNarration originale créée par synthèse vocale.\n\nDonnées agrégées, source : Insee et API Découpage administratif. Dates et conditions de réutilisation : https://github.com/VitalysRDT/ml-boulangeries-france/tree/main/data');
fs.writeFileSync(path.join(output,'credits.txt'),licences.join('\n\n-----------------\n\n'));
const js=(await build({entryPoints:[lecture?'web/lecture.js':mini?'web/cinema.js':'web/app.js'],target:'es2022',write:false,format:'iife',bundle:true,minify:true,legalComments:'none',loader:{'.png':'dataurl','.jpg':'dataurl','.svg':'dataurl','.woff2':'dataurl','.webp':'dataurl','.html':'text'}})).outputFiles[0].text;
let body='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#125852"><meta name="robots" content="noindex"><meta name="description" content="Un cours pas à pas pour comprendre la classification de communes françaises, les choix de modèles et le code des deux notebooks."><title>Apprentissage automatique · Boulangeries</title><style>'+css+'</style></head><body><a class="skip" href="#cours" onclick="event.preventDefault();document.getElementById(&quot;cours&quot;).focus()">Aller au cours</a><div id="haut"></div><main id="cours" tabindex="-1"></main><footer><div class="wrap"><span>Apprentissage automatique · Étude des boulangeries en France</span><div class="linksFin"><a href="#ressources">Fiches et TP</a><a href="credits.txt">Sources et licences</a></div></div></footer><noscript>Ce cours interactif utilise JavaScript. Les films restent disponibles dans le dossier videos.</noscript><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
fs.writeFileSync(path.join(output,'index.html'),body);
console.log('Page',output,body.length,'caractères. Sous-titres',Object.values(tracks).reduce((a,b)=>a+b.length,0),'repères.');
