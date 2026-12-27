import * as T from 'three';
import {place,decor,cadrer,groupe} from '../film/bourg.js';
import secours from '../film/boutique.png';
import {$,ico,reduce} from './commun.js';
export function montrerBourg(){
 return '<div class="modele3d"><div class="volume"><img class="secours" width="1380" height="1120" src="'+secours+'" alt="Maquette d’une boulangerie aux volets verts et à la toiture en tuiles"><canvas tabindex="0" role="img" aria-label="Maquette 3D d’une boulangerie. Glisse ou utilise les flèches pour la tourner."></canvas></div><div class="orienter"><button type="button" aria-label="Faire pivoter à gauche" data-yaw="-1">'+ico('prev',16)+'</button><button type="button" data-yaw="0" title="Activer ou interrompre la rotation">'+ico('rotate',17)+' <span>Rotation 3D</span></button><button type="button" aria-label="Faire pivoter à droite" data-yaw="1">'+ico('next',16)+'</button></div></div>'
}
export function activerBourg(el){
 const can=$('.volume canvas',el),host=can.parentElement;
 let stop=false,render,watch,observer,frame=0;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,80);
 async function debut(){
  try{
   await document.fonts.ready;
   if(!can.isConnected||stop)return;
   render=new T.WebGLRenderer({canvas:can,antialias:true,alpha:true,powerPreference:'low-power'});
   const g=groupe(scene);decor(render,scene,true);
   const v=place(g);
   let az=.49,elv=.411,z=.49,e=.411,mouse=null,auto=!reduce(),actif=true,phase=0,last=0;
   function trace(){
      if(stop||!can.isConnected)return;
      const w=host.clientWidth,h=host.clientHeight;
      if(!w||!h)return;
      let ratio=w/h;
      const size=Math.max(8.61,10.18/ratio);
      cadrer(cam,size,size*ratio,az,elv,[0,1.66,.35]);
      render.render(scene,cam)
   }
   function tick(time){
      frame=0;if(!actif||stop||!can.isConnected)return;
      let dt=Math.min(.09,(time-last)/1000);last=time;
      if(auto&&!mouse){phase+=dt;z=.48+.168*Math.sin(phase*.39);e=.42+.022*Math.sin(phase*.63)}
      const k=reduce()?1:1-Math.exp(-dt*12.8);
      az+=(z-az)*k;elv+=(e-elv)*k;trace();
      if(auto||Math.abs(az-z)>.0005||Math.abs(elv-e)>.0005)lancer()
   }
   function lancer(){if(!frame&&actif&&!stop)frame=requestAnimationFrame(tick)}
   function taille(){
     let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
     render.setPixelRatio(Math.min(window.devicePixelRatio||1,2));render.setSize(w,h,false);trace();lancer()
   }
   function majAuto(){const b=$('[data-yaw="0"]',el);$('span',b).textContent=auto?'Pause 3D':'Rotation 3D';b.setAttribute('aria-pressed',String(auto))}
   function tourner(d){auto=false;majAuto();z=d?z+d*.49:.49;e=.411;lancer()}
   watch=new ResizeObserver(taille);watch.observe(host);
   observer=new IntersectionObserver(x=>{actif=x[0].isIntersecting;if(actif)lancer()});observer.observe(host);
   can.onpointerdown=x=>{mouse=[x.clientX,x.clientY,z,e];auto=false;majAuto();can.setPointerCapture(x.pointerId);can.style.cursor='grabbing'};
   can.onpointermove=x=>{if(!mouse)return;z=mouse[2]-(x.clientX-mouse[0])*.012;e=Math.min(.81,Math.max(.127,mouse[3]+(x.clientY-mouse[1])*.007));lancer()};
   can.onpointerup=can.onpointercancel=()=>{mouse=null;can.style.cursor='grab'};
   can.onkeydown=x=>{if(['ArrowLeft','ArrowRight','Home'].includes(x.key)){x.preventDefault();tourner(x.key==='Home'?0:x.key==='ArrowLeft'?-1:1)}};
   for(let b of el.querySelectorAll('[data-yaw]'))b.onclick=()=>{if(+b.dataset.yaw===0){auto=!auto;majAuto();lancer()}else tourner(Number(b.dataset.yaw))};
   majAuto();
   taille();el.classList.add('interactif');
  }catch{el.classList.remove('interactif');can.hidden=true}
 }
 debut();
 return ()=>{stop=true;cancelAnimationFrame(frame);watch?.disconnect();observer?.disconnect();if(render){scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});render.dispose();render.forceContextLoss()}}
}
