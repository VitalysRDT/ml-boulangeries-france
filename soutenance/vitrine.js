import * as Trois from 'three'
import {place,decor,cadrer,groupe,bloc,boule,lien} from '../film/bourg.js'

// Vue WebGL calculée localement, uniquement pendant l'accueil et la discussion finale.
function charger(){
 const canvas=document.getElementById('maquette')
 const cadre=document.getElementById('vitrine')
 if(!canvas||!cadre)return
 const r=new Trois.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const salle=new Trois.Scene(),cam=new Trois.OrthographicCamera(-6,6,4,-4,.1,60)
 const boutique=place(salle),lampes=decor(r,salle,true)
 lampes.sol.visible=false
 lampes.sun.shadow.mapSize.set(1536,1536)
 Object.assign(lampes.sun.shadow.camera,{top:6,bottom:-6,left:-6,right:6})
 lampes.sun.shadow.camera.updateProjectionMatrix()
 // Ombres fixes sur la maquette. Seule la caméra orbite.
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
 const velo=groupe(boutique,-2.08,.036,2.32)
 velo.rotation.y=-.345
 for(const x of [-.282,.282]){
  const q=new Trois.Mesh(new Trois.TorusGeometry(.203,.018,9,30), new Trois.MeshStandardMaterial({color:'#23323a'}))
  q.position.set(x,.235,0);velo.add(q)
  for(let j=0;j<7;j++){
    let z=j*Math.PI/7
    lien(velo,[x-.19*Math.cos(z),.235+.19*Math.sin(z),0],[x+.19*Math.cos(z),.235-.19*Math.sin(z),0],.005,'#6a8289')
  }
 }
 const a=[-.282,.235,0],b=[0,.201,0],c=[-.126,.475,0],d=[.206,.455,0],e=[.282,.235,0]
 for(let pair of [[a,b],[a,c],[b,c],[b,d],[c,d],[e,d],[d,[.184,.589,0]]])lien(velo,...pair,.019,'#a83d27')
 bloc(velo,-.127,.516,0,.159,.048,.09,'#603e31',.015)
 bloc(velo,.184,.589,0,.023,.023,.25,'#603e31',.009)
 const reduit=matchMedia('(prefers-reduced-motion: reduce)')
 let dernier=0,anim=0,debut=performance.now(),angle=.43,pose=false,x=0,bouge=0,retour=0
 function vue(now){
   if(!canvas.isConnected||cadre.hidden||document.hidden){anim=0;return}
   anim=requestAnimationFrame(vue)
   if(now-dernier<1000/30&&!pose)return
   dernier=now
   const facteur=Math.min(devicePixelRatio,2304/canvas.clientWidth)
   const w=Math.round(facteur*canvas.clientWidth),h=Math.round(facteur*canvas.clientHeight)
   if(w<3||h<3)return
   if(w!==canvas.width||h!==canvas.height)r.setSize(w,h,false)
   const t=reduit.matches?0:(now-debut)/1000
   if(!pose&&now>retour)angle+=(.18+.46*Math.sin(.235*t+.5)-angle)*.031
   const largeur=11.7+.2*Math.cos(.258*t)
   cadrer(cam,largeur*h/w,largeur,angle,.355+.04*Math.cos(.26*t),[0,1.58,0])
   r.render(salle,cam)
   if(reduit.matches&&!pose){cancelAnimationFrame(anim);anim=0}
 }
 const reprendre=()=>{if(!anim)anim=requestAnimationFrame(vue)}
 canvas.onpointerdown=ev=>{pose=true;x=ev.clientX;bouge=angle;canvas.setPointerCapture(ev.pointerId)}
 canvas.onpointermove=ev=>{
  if(!pose)return
  angle=Math.max(-1.23,Math.min(1.23,bouge+3.5*(ev.clientX-x)/canvas.clientWidth));reprendre()
 }
 canvas.onlostpointercapture=canvas.onpointerup=()=>{pose=false;retour=performance.now()+5200}
 window.addEventListener('resize',reprendre)
 document.addEventListener('visibilitychange',reprendre)
 window.addEventListener('vitrine-activer',reprendre)
 window.vitrinePrete=true
 window.dispatchEvent(new Event('vitrine-prete'))
 reprendre()
}
function declencher(){
 document.fonts.load('700 50px Serif').then(charger).catch(()=>{window.vitrinePrete=false})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',declencher,{once:true})
else declencher()
