import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const color={ink:'#153044',sea:'#037c70',pale:'#acdfce',cream:'#fff0cc',brick:'#e16a3b',deep:'#b64423',gold:'#f5b346',blue:'#447bb8',white:'#fcfaf2',dark:'#21384d',rose:'#e68261',soil:'#d6af87'};
const mats=new Map(),shapes=new Map();
export function material(c){
  if (typeof c!=='string')return c;
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.83,metalness:0}));
  return mats.get(c)
}
function memo(k,fn){if(!shapes.has(k))shapes.set(k,fn());return shapes.get(k)}
export function groupe(parent,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
export function forme(p,geom,c,x=0,y=0,z=0){
  let a=new T.Mesh(geom,material(c));a.castShadow=true;a.receiveShadow=true;a.position.set(x,y,z);p.add(a);return a
}
export function bloc(p,x,y,z,w,h,d,c,r=.04){
  r=Math.min(w/2,h/2,d/2,r);
  let g=memo(['b',w,h,d,r].join(),()=>r>0?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));
  return forme(p,g,c,x,y,z)
}
export function boule(p,x,y,z,rx,ry,rz,c,seg=14){
  let g=memo('s'+seg,()=>new T.SphereGeometry(1,seg,Math.ceil(seg*.74)));
  let b=forme(p,g,c,x,y,z);b.scale.set(rx,ry,rz);return b
}
export function tige(p,x,y,z,rt,rb,h,c,n=16){
  let g=memo(['t',rt,rb,h,n].join(),()=>new T.CylinderGeometry(rt,rb,h,n));
  return forme(p,g,c,x,y,z)
}
export function lien(p,u,v,r,c){
  const A=new T.Vector3(...u),B=new T.Vector3(...v),D=B.clone().sub(A),C=A.add(B).multiplyScalar(.5);
  let s=tige(p,C.x,C.y,C.z,r,r,D.length(),c,10);
  s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());return s
}
export function texte(p,name,x,y,z,w,h,bg,fg,size=82,weight=800,serif=false){
  const k=[name,w/h,bg,fg,size,weight,serif].join('|');
  let met=memo('text'+k,()=>{
   let e=document.createElement('canvas');e.width=Math.round(Math.min(2048,230*w/h));e.height=Math.round(e.width*h/w);
   let g=e.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,e.width,e.height)}
   g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   const ff=serif?'Serif,Georgia,serif':'Manrope,Arial,sans-serif';
   let sz=e.height*size/100;g.font=weight+' '+sz+'px '+ff;
   if(g.measureText(name).width>e.width*.94){sz*=e.width*.94/g.measureText(name).width;g.font=weight+' '+sz+'px '+ff}
   g.fillText(name,e.width*.5,e.height*.518);
   let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   return new T.MeshBasicMaterial({map:t,transparent:!bg,depthWrite:!!bg,toneMapped:false})
  });
  const a=forme(p,memo('t'+w+'x'+h,()=>new T.PlaneGeometry(w,h)),met,x,y,z);
  a.castShadow=false;return a
}
// Les éléments immobiles d'une maquette partagent une géométrie à couleurs par sommet.
const vertexMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});
export function figer(p){
  p.updateWorldMatrix(true,true);
  let geoms=[],meshes=[],inv=p.matrixWorld.clone().invert();
  p.traverse(o=>{
    if(!o.isMesh||o.material.map||o.material.vertexColors||o.material.transparent||o.material.isMeshBasicMaterial)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    g.deleteAttribute('uv');
    const arr=new Float32Array(g.attributes.position.count*3), c=o.material.color;
    for(let i=0;i<arr.length;i+=3){arr[i]=c.r;arr[i+1]=c.g;arr[i+2]=c.b}
    g.setAttribute('color',new T.BufferAttribute(arr,3));
    geoms.push(g);meshes.push(o);
  });
  if(geoms.length){
    const geom=mergeGeometries(geoms,false);
    for(let m of meshes)m.removeFromParent();
    for(let g of geoms)g.dispose();
    forme(p,geom,vertexMat);
  }
  return p
}
const dark='#173443', wall='#ffe7c0', pine='#105e54',wood='#925436', glass='#6698a0';
function fenêtre(p,x,y,z,w=.58,h=.73,volet=true){
 bloc(p,x,y,z,w+.14,h+.14,.12,'#fff4d8',.027);
 bloc(p,x,y,z+.065,w,h,.064,dark,.02);
 bloc(p,x,y,z+.099,w-.08,h-.08,.036,glass,.012);
 for(let e of [-1,1]) {
   if(volet){
    bloc(p,x+e*(w/2+.188),y,z+.015,.225,h+.055,.072,pine,.015);
    for(let i=0;i<5;i++)bloc(p,x+e*(w/2+.188),y-.24+i*.12,z+.06,.164,.035,.01,'#307f69',0)
   }
 }
 bloc(p,x,y,z+.127,.038,h,.03,'#fffae4',.006);
 bloc(p,x,y+.015,z+.127,w,.035,.03,'#fffae4',.006);
 bloc(p,x,y-h/2-.075,z+.04,w+.23,.095,.25,'#efd5ae',.014);
}
function toit(p,w,d,y,h,c,detail){
 let g=new T.BufferGeometry();
 let pts=[-w/2,y,-d/2, -w/2,y,d/2,-w/2,y+h,0,w/2,y,-d/2,w/2,y,d/2,w/2,y+h,0];
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex([0,2,1,3,4,5,0,1,4,0,4,3,0,3,5,0,5,2,2,5,4,2,4,1]);
 g=g.toNonIndexed();g.computeVertexNormals();let shell=forme(p,g,wall);shell.material.side=T.DoubleSide;
 const slope=Math.atan2(h,d/2),prof=Math.hypot(d/2,h)+.22;
 for(let e of [-1,1]){
    let roof=bloc(p,0,y+h/2+.02,e*d/4,w+.32,.16,prof,c,.044);
    roof.rotation.x=slope*e;
    if(detail){
       for(let i=1;i<8;i++){
          let t=i/8;
          let course=bloc(p,0,y+h*(1-t)+.115,e*(d/2*t+.06),w+.32,.064,.095,'#ba4c2c',.025);
          course.rotation.x=slope*e;
       }
       for(let j=0;j<=16;j++){
          let x=(w+.11)*(j/16-.5);
          let l=tige(p,x,y+h/2+.106,e*(d/4+.063),.031,.03,prof-.04,'#ee8452',8);
          l.rotation.x=Math.PI/2+slope*e;
       }
    }
 }
 let crest=tige(p,0,y+h+.09,0,.108,.108,w+.4,detail?'#b64428':c,18);
 crest.rotation.z=Math.PI/2;
}
export function arbre(p,x,z,taille=1,ton=0){
 const a=groupe(p,x,0,z);a.scale.setScalar(taille);
 tige(a,0,.53,0,.064,.103,1.04,'#96633e',12);
 const verts=[['#2d8d69','#63ad76','#8dc270'],['#337459','#408d65','#69aa6d'],['#78a649','#a1b94c','#bdd26f'],['#dc813a','#ed9c36','#ffc960']][ton%4];
 for(const [xx,y,zz,r,e] of [[-.19,1.03,-.04,.355,0],[.23,1.09,.025,.365,1],[0,1.4,0,.413,2],[.035,1.08,.21,.33,1]]){
    boule(a,xx,y,zz,r,r*1.1,r,verts[e],12)
 }
 return a
}
function jardiniere(p,x,y,z,w){
 bloc(p,x,y,z,w,.16,.24,'#c66441',.026);
 for(let i=0;i<6;i++) {
   let xx=x+.38*w*(i/2.5-1);
   boule(p,xx,y+.12,z,.108,.1,.112,i%2?'#7bae50':'#437943',9);
   if(i%2===0)boule(p,xx,y+.205,z,.061,.055,.05,i%3?'#fb9a50':'#ed6254',9)
 }
}
export function maison(p,x,z,s=1,c='#426385',style=0){
 const a=groupe(p,x,0,z);a.scale.setScalar(s);
 let haut=style===1?2.12:1.55;
 bloc(a,0,haut/2,0,1.95,haut,1.52,style===1?'#ffe9b0':'#fff2dc',.055);
 bloc(a,0,.085,0,2.0,.17,1.56,'#dac2a0',.032);
 toit(a,1.95,1.52,haut,.72,c,false);
 bloc(a,-.52,haut+.6,-.21,.23,.7,.25,'#f3d9b4',.025);
 bloc(a,-.52,haut+.95,-.21,.28,.09,.29,c,.02);
 bloc(a,-.48,.5,.782,.49,1.02,.08,style?pine:'#724530',.04);
 boule(a,-.34,.5,.846,.039,.039,.039,'#ffbc45',9);
 fenêtre(a,.414,.91,.77,.50,.53,false);
 if(style===1)for(let q of [-.47,.47])fenêtre(a,q,1.67,.77,.43,.43,false);
 let g=groupe(a,.975,0,0);g.rotation.y=Math.PI/2;
 fenêtre(g,0,.91,0,.4,.52,false);
 return a
}
function pain(p,x,y,z,rot=.1,s=1){
 const a=groupe(p,x,y,z);a.rotation.z=rot;a.scale.setScalar(s);
 boule(a,0,0,0,.086,.36,.078,'#f3a133',12);
 for(let j=0;j<3;j++){
   let f=boule(a,0,-.045+j*.102,.073,.064,.014,.017,'#fff0ae',9);f.rotation.z=.48;
 }
}
export function boulangerie(root){
 const a=groupe(root);
 // Soubassement et étages
 bloc(a,0,1.54,0,3.8,3.08,2.42,wall,.075);
 bloc(a,0,.12,0,3.94,.24,2.56,'#dbbd92',.06);
 bloc(a,0,2.02,0,3.91,.127,2.51,'#f0cb91',.03);
 for(const x of [-1.22,0,1.22]){
  fenêtre(a,x,2.56,1.21,.49,.63,true);
  if(x)jardiniere(a,x,2.15,1.37,.67);
 }
 for(let e of [-1,1]){
  let f=groupe(a,e*1.89,0,0);f.rotation.y=e*Math.PI/2;
  for(let x of [-.6,.6])fenêtre(f,x,2.5,0,.37,.57,true);
  fenêtre(f,.12,.97,0,.84,.83,true);
  jardiniere(f,.12,.48,.12,1.02);
 }
 // Façade, porte vitrée, étagères
 bloc(a,0,.96,1.228,3.83,1.92,.17,pine,.03);
 for(let x of [-1.82,-.5,.5,1.82])bloc(a,x,.83,1.36,.124,1.63,.118,'#327969',.017);
 bloc(a,0,.775,1.335,.83,1.55,.085,'#234941',.02);
 bloc(a,0,.79,1.395,.691,1.42,.061,'#b6773a',.017);
 bloc(a,0,.99,1.431,.569,.88,.04,'#8dc6c7',.023);
 bloc(a,0,.35,1.431,.55,.245,.031,'#95502a',.02);
 bloc(a,0,1.141,1.455,.58,.04,.034,'#ffdeb0',.004);
 boule(a,.244,.64,1.501,.044,.044,.044,'#ffca56',10);
 for(let x of [-1.132,1.132]){
  bloc(a,x,.871,1.353,1.134,1.08,.074,'#f5d490',.021);
  bloc(a,x,.884,1.404,1.017,.959,.05,'#36566a',.024);
  for(let y of [.5,.877]){
   bloc(a,x,y,1.48,1.107,.046,.16,'#daa564',.013);
   for(let j=-1;j<2;j++){
    let xx=x+j*.31;
    const b=boule(a,xx,y+.087,1.503,.141,.09,.076,j===0?'#ffc766':'#ef9938',11);
    for(let k=-1;k<=1;k++){
      let m=boule(a,xx+k*.04,y+.126,1.568,.009,.038,.009,'#fff1c8',8);m.rotation.z=-.42
    }
   }
  }
  bloc(a,x,1.171,1.427,.035,.33,.063,'#ffe7bd',.009);
  bloc(a,x,.303,1.382,1.235,.11,.185,'#0b4640',.021)
 }
 for(let x of [-1.61,1.61]){
  bloc(a,x,1.16,1.47,.05,.38,.07,'#e3b361',.01)
 }
 bloc(a,0,1.865,1.376,3.91,.438,.194,'#0f4e4b',.04);
 texte(a,"BOULANGERIE",0,1.87,1.477,2.85,.347,null,'#fff4cf',76,800,true);
 for(let x of [-1.59,1.59])boule(a,x,1.868,1.499,.059,.059,.036,'#fcc465',12);
 const n=15;
 for(let i=0;i<n;i++){
   let x=(i-(n-1)*.5)*3.846/n,c=i%2?'#fff5cd':'#ed7142';
   let v=bloc(a,x,1.545,1.695,3.846/n+.002,.075,.8,c,.014);v.rotation.x=.355;
   bloc(a,x,1.352,2.065,3.846/n,.153,.058,c,.021);
   boule(a,x,1.289,2.06,3.846/(2*n),.1,.033,c,12);
 }
 toit(a,3.8,2.42,3.10,1.21,'#d56033',true);
 // Cheminée et lucarne
 bloc(a,1.11,4.087,-.416,.47,.857,.501,'#f9d1a2',.045);
 bloc(a,1.11,4.5,-.416,.56,.14,.575,'#b6452b',.026);
 for(let x of [.976,1.25])tige(a,x,4.681,-.416,.094,.1,.26,'#c05939',12);
 const lu=groupe(a,-.55,3.51,.72);
 bloc(lu,0,.275,0,.82,.59,.78,'#f8eabd',.028);
 fenêtre(lu,0,.28,.398,.43,.412,false);
 const t=groupe(lu);t.rotation.y=Math.PI/2;toit(t,.84,.94,.555,.33,dark,false);
 bloc(a,0,.063,1.617,1.11,.124,.563,'#d9b78c',.022);
 // Corbeille de baguettes et ardoise
 tige(a,-1.62,.21,1.94,.236,.143,.43,'#a6662d',19);
 for(let i=0;i<5;i++)pain(a,-1.62+.079*(i-2),.595+Math.cos(i)*.07,1.944+Math.sin(i*1.6)*.09,.15*(2-i),1.18);
 for(let y of [.12,.26,.38])tige(a,-1.62,y,1.94,.165+.19*y,.165+.19*y,.041,'#daa454',19);
 let menu=groupe(a,1.43,.471,2.237);menu.rotation.x=-.19;menu.rotation.y=-.23;
 bloc(menu,0,0,0,.59,.875,.062,'#9b5b28',.016);
 bloc(menu,0,.021,.036,.506,.703,.023,'#163941',.018);
 texte(menu,"Pain",0,.171,.053,.426,.197,null,'#fff0c4',86,650,true);
 for(let i=0;i<3;i++)bloc(menu,0,-.003-.09*i,.055,.301-.019*i,.015,.017,'#fff4d5',.003);
 for(let i of [-1,1]){let l=bloc(menu,i*.235,0,-.16,.045,.926,.06,wood,.012);l.rotation.x=.38}
 return a
}
function banc(p,x,z){
 let b=groupe(p,x,0,z);
 for(let i of [-.55,.55]){bloc(b,i,.184,0,.1,.365,.36,dark,.02);bloc(b,i,.485,-.168,.069,.615,.061,dark,.01)}
 for(let i=0;i<3;i++)bloc(b,0,.366,-.15+i*.149,1.56,.087,.13,'#c47740',.017);
 for(let i of [.554,.711])bloc(b,0,i,-.197,1.56,.13,.092,'#c47740',.016);
 return b
}
function lanterne(p,x,z){
 tige(p,x,.75,z,.042,.062,1.5,dark);tige(p,x,.14,z,.077,.123,.28,dark);
 tige(p,x,1.47,z,.165,.141,.083,dark,6);tige(p,x,1.67,z,.194,.126,.343,'#ffd582',6);
 tige(p,x,1.917,z,.026,.267,.18,dark,6);
 boule(p,x,2.037,z,.058,.094,.058,dark,10)
}
export function place(p){
 let isle=groupe(p);
 bloc(isle,0,-.32,.16,7.91,.516,6.35,'#cda67d',.272);
 bloc(isle,0,-.125,.16,7.95,.244,6.41,'#89b88a',.145);
 bloc(isle,0,-.033,1.441,7.73,.086,3.25,'#f3dbb7',.041);
 for(let i=0;i<17;i++)bloc(isle,(i-8)*.445,.029,3.04,.414,.061,.18,'#ffefcc',.012);
 for(let i=0;i<6;i++)bloc(isle,0,.021,1.79+i*.216,.934,.038,.192,'#e8c89c',.009);
 boulangerie(isle);
 arbre(isle,-2.89,-1.63,1.7,1);arbre(isle,-3.216,-.23,1.31,2);
 arbre(isle,2.925,-1.336,1.73,0);arbre(isle,3.12,.360,1.26,2);
 for(let i=0;i<11;i++){
   const j=i<6?-1:1;
   boule(isle,j*(2.27+(i%3)*.517),.225,(i%3)*.32-.33,.44,.47,.429,['#55986a','#b8c84f','#378665'][i%3],10)
 }
 lanterne(isle,-3.36,2.36);banc(isle,2.891,1.799).rotation.y=-1.42;
 for(let i=0;i<2;i++){
   let x=-2.46-i*.49,z=1.19+i*.417;
   tige(isle,x,.192,z,.242,.19,.382,'#bd5932',12);tige(isle,x,.384,z,.27,.25,.079,'#e38948',12);
   boule(isle,x,.576,z,.343,.315,.341,i?'#80af48':'#428459',11)
 }
 return figer(isle)
}
export function village(p,x,z,style=0){
 const v=groupe(p,x,0,z);
 bloc(v,0,-.22,0,4.65,.356,3.74,'#c4986b',.18);
 bloc(v,0,-.086,0,4.7,.176,3.8,'#92bf88',.081);
 bloc(v,0,.01,1.08,4.53,.036,.66,'#fae2ad',.02);
 for(let j=0;j<6;j++)bloc(v,(j-2.5)*.698,.036,1.092,.284,.012,.049,'#fff6df',0);
 for(let i=0;i<3;i++){
   let b=maison(v,[-1.28,.162,1.345][i],[-.385,-.883,-.127][i], [.68,.532,.632][i],
               ['#c05c3c','#40668c','#de773a'][(style+i)%3],i%2);
   b.rotation.y=[.23,-.264,-.22][i];
 }
 for(let i=0;i<5;i++)arbre(v,[-2,-.427,1.957,1.449,-1.666][i],[-1.284,.322,-1.23,-1.361,1.32][i], [.727,.54,.674,.744,.526][i],(style+i)%3);
 return figer(v)
}
export function decor(renderer,s,ombre=true){
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=ombre;renderer.shadowMap.type=T.PCFShadowMap;
 const he=new T.HemisphereLight('#fff8eb','#d2dfea',1.8);
 const sun=new T.DirectionalLight('#fff0d3',2.24);
 sun.position.set(-5.4,11.44,6.3);
 sun.castShadow=ombre;sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:36});
 sun.shadow.bias=-.0006;sun.shadow.normalBias=.023;sun.shadow.radius=3;
 const f=new T.DirectionalLight('#d3f0ff',.88);f.position.set(6,4,-4);s.add(he,sun,f);
 const sol=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.106,color:'#265455'}));
 sol.rotation.x=-Math.PI*.5;sol.position.y=-.59;sol.receiveShadow=true;s.add(sol);
 return {sun,sol}
}
export function cadrer(cam,haut,largeur,angle,elev,regard=[0,0,0],dx=0){
 cam.top=haut/2;cam.bottom=-haut/2;cam.left=-largeur/2+dx;cam.right=largeur/2+dx;
 const [x,y,z]=regard;
 cam.position.set(x+25*Math.sin(angle)*Math.cos(elev),y+25*Math.sin(elev),z+25*Math.cos(angle)*Math.cos(elev));
 cam.lookAt(x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
