import * as T from 'three'
import {village,place,groupe,bloc,boule,tige,lien,figer,decor,cadrer,boulangerie} from '../film/bourg.js'

// Dioramas illustratifs. Les vues de terrain de l'étude emploient, elles, les positions des mairies.
function auto(parent,c) {
 const v=groupe(parent)
 bloc(v,0,.137,0,.56,.135,.26,c,.04)
 bloc(v,.01,.223,0,.334,.124,.235,'#36546a',.045)
 bloc(v,0,.284,0,.286,.023,.223,c,.012)
 for(const x of [-.178,.178]) for(const z of [-.132,.132]){
  let q=tige(v,x,.084,z,.061,.061,.036,'#183444',12);q.rotation.x=Math.PI/2
  q=tige(v,x,.084,z+Math.sign(z)*.018,.029,.029,.017,'#f4f4e6',12);q.rotation.x=Math.PI/2
 }
 for(let k of [-1,1]){
  bloc(v,0,.226,k*.115,.019,.119,.013,c,.003)
  bloc(v,.278,.144,.079*k,.017,.048,.061,'#fff2b3',.003)
  bloc(v,-.278,.143,.079*k,.011,.044,.046,'#d3503f',.003)
 }
 return figer(v)
}
function velo(parent){
 const v=groupe(parent)
 for(const x of [-.28,.28]){
  const pneu=new T.Mesh(new T.TorusGeometry(.202,.019,7,26),new T.MeshStandardMaterial({color:'#192e35'}))
  pneu.position.set(x,.235,0);v.add(pneu)
  for(let i=0;i<5;i++){
   const a=Math.PI*i/5
   lien(v,[x-.195*Math.cos(a),.235-.195*Math.sin(a),0],[x+.195*Math.cos(a),.235+.195*Math.sin(a),0],.005,'#767976')
  }
 }
 let A=[-.28,.235,0],B=[0,.231,0],C=[.28,.235,0],D=[-.12,.49,0],E=[.204,.475,0]
 for(let [a,b] of [[A,B],[B,D],[A,D],[D,E],[E,B],[C,E],[E,[.167,.587,0]]])lien(v,a,b,.017,'#b63f20')
 bloc(v,-.12,.518,0,.144,.048,.086,'#382e28',.02)
 bloc(v,.167,.599,0,.023,.026,.218,'#443529',.01)
 v.position.set(-1.987,.042,2.004);v.rotation.y=-.29
 return v
}
function fumee(racine,x,y,z){
 let nuage=[]
 for(let i=0;i<5;i++){
  let mat=new T.MeshBasicMaterial({color:'#fffbef',transparent:true,opacity:.2,depthWrite:false})
  nuage.push(boule(racine,x,y,z,.05,.05,.05,mat,10))
  nuage.at(-1).castShadow=false
 }
 return t=>nuage.forEach((q,j)=>{
  let a=(t*.28+j/5)%1
  q.scale.setScalar(.035+.109*a)
  q.position.set(x+a*a*.4+Math.sin(a*7.6+t*.85)*a*.088,y+.84*a,z)
  q.material.opacity=(1-a)*.36
 })
}
function bourg(style){
 const s=new T.Scene()
 let v=village(s,0,0,style),maison=groupe(v)
 // Une boutique apparaît sur la seconde maquette au retour sur les prédictions.
 if(style){
   boulangerie(maison);figer(maison);maison.position.set(-.012,.045,.24)
 }
 let voiture=auto(v,style?'#e5a132':'#396f99')
 let f=fumee(v,-1.656,1.713,-.451)
 return {s,animer(t,reponse){
    voiture.rotation.y=style?Math.PI:0
    const u=(t+(style?3.1:0))%12
    voiture.position.set((style?-1:1)*(-1.925+3.85*(.5-.5*Math.cos(Math.PI*Math.min(u/9.2,1)))),0,1.103)
    // Disparaître et revenir pendant le stationnement aux deux extrémités.
    voiture.scale.setScalar(Math.max(.0001,Math.min(1,u/.48,(10.23-u)/.48)))
    f(t);maison.visible=!!(style&&reponse>.003)
    if(style)maison.scale.set(.406,.406*reponse,.406)
 }}
}
export function initialiser(echelle){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 r.setPixelRatio(1)
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 if(ext)console.log('WebGL • '+gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const cam=new T.OrthographicCamera(-6,6,4,-4,.05,72)
 const b=[bourg(0),bourg(1)]
 const s=new T.Scene(), ile=place(s)
 velo(ile)
 const patisserie={s,animer(t){ile.rotation.y=.007*Math.sin(t*.4)}}
 const scenes=[...b,patisserie]
 for(const z of scenes){
  let {sun,sol}=decor(r,z.s,true)
  sun.shadow.mapSize.set(2048,2048)
  const l=z===patisserie?6.4:4.3
  Object.assign(sun.shadow.camera,{left:-l,right:l,top:l,bottom:-l})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.014
  sol.visible=false
  const fill=new T.DirectionalLight('#ffd3ad',.38);fill.position.set(-1,4,-4);z.s.add(fill)
 }
 let pixels=0
 return function vue(g,id,cx,cy,w,h,t,largeur,angle,hauteur,y=.6,reponse=0){
  const k=scenes[id]
  const px=Math.round(w*echelle),py=Math.round(h*echelle)
  if(pixels!==px*10000+py){r.setSize(px,py,false);pixels=px*10000+py}
  k.animer(t,reponse)
  cadrer(cam,largeur*h/w,largeur,angle,hauteur,[0,y,0])
  r.render(k.s,cam)
  g.drawImage(r.domElement,cx-w/2,cy-h/2,w,h)
 }
}
