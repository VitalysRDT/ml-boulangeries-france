// Une clé pour chaque session, communiquée au téléphone uniquement à la demande.
export const domaine='https://oral-ml.altorbe.com'
export function joindre(role,secret,recevoir,connexion){
 let lien,essais=0,ferme=false,timer,heartbeat
 const envoyer=o=>{if(lien?.readyState===1&&lien.bufferedAmount<2048)lien.send(JSON.stringify(o))}
 function ouvrir(){
  if(ferme)return
  clearTimeout(timer)
  let socket
  try{socket=new WebSocket(domaine.replace('https:','wss:')+'/session',['oral.v1',secret,role])}
  catch{connexion(false);return}
  lien=socket
  socket.onopen=()=>{essais=0;connexion(true)}
  socket.onmessage=e=>{try{recevoir(JSON.parse(e.data))}catch{}}
  socket.onerror=()=>socket.close()
  socket.onclose=()=>{
   if(socket!==lien||ferme)return
   connexion(false)
   timer=setTimeout(ouvrir,Math.min(12000,600*2**essais++))
  }
 }
 function reouvrir(){
  if(ferme)return
  lien?.close()
  ouvrir()
 }
 function reveil(){if(!document.hidden&&lien?.readyState!==1)reouvrir()}
 function quitter(){ferme=true;clearTimeout(timer);lien?.close();removeEventListener('online',reouvrir);document.removeEventListener('visibilitychange',reveil)}
 addEventListener('online',reouvrir);document.addEventListener('visibilitychange',reveil)
 ouvrir();return {envoyer,quitter,reouvrir}
}
