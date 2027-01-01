import {chapitre} from './audio.mjs'
import {video} from './video.mjs'
import {films} from '../../work/films-ml.mjs'
import {DurableObject} from 'cloudflare:workers'
const versions=['court','oral','integral','defense','calme','quatorze']
const refus=(status=403)=>new Response(null,{status})
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname==='/sante')return Response.json({service:'oral-ml',version:1})
  if(/^\/cours\/\d+\.mp3$/.test(u.pathname)&&['GET','HEAD'].includes(req.method))return chapitre(req,env.ASSETS)
  const film=films[u.pathname]
  if(film)return video(req,env.ASSETS,film)
  if(u.pathname!=='/session')return env.ASSETS.fetch(req)
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return refus(426)
  const origine=req.headers.get('Origin')
  if(!['https://vitalysrdt.github.io','https://oral-ml.altorbe.com','null'].includes(origine)&&!(u.hostname==='127.0.0.1'&&origine===u.origin))return refus()
  const [mode,salle,role]=String(req.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(x=>x.trim())
  if(mode!=='oral.v1'||!/^[a-f0-9]{48}$/.test(salle)||!['mac','mobile'].includes(role))return refus()
  // La salle éphémère ne figure jamais dans l’URL du relais ni dans la requête transmise à l'objet.
  const instance=env.SALLES.getByName(salle)
  return instance.fetch('https://interne/'+role,{headers:{Upgrade:'websocket','Sec-WebSocket-Protocol':'oral.v1'}})
 }
}
export class Seance extends DurableObject{
 fetch(req){
  const role=new URL(req.url).pathname.slice(1)
  if(this.ctx.getWebSockets().length>=6)return refus(429)
  const [client,ws]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(ws,[role])
  ws.serializeAttachment({role,start:Date.now(),nb:0})
  return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'oral.v1'}})
 }
 webSocketMessage(ws,texte){
  if(typeof texte!=='string'||texte.length>512)return ws.close(1008,'format')
  const info=ws.deserializeAttachment()
  if(Date.now()-info.start>=1000){info.start=Date.now();info.nb=0}
  if(++info.nb>24)return ws.close(1008,'débit')
  ws.serializeAttachment(info)
  let o
  try{o=JSON.parse(texte)}catch{return}
  if(!o||typeof o!=='object')return
  const pc=info.role==='mac'
  let val
  if(pc){
   if(o.k==='fin')val={k:'fin'}
   else{
    if(o.k!=='etat'||!versions.includes(o.v)||![o.t,o.max,o.rate,o.ts].every(Number.isFinite)||o.rate<.3||o.rate>2||o.t<0||o.max<0||o.max>1100)return
    val={k:'etat',v:o.v,t:o.t,max:o.max,rate:o.rate,ts:o.ts,play:!!o.play,stage:!!o.stage,hold:!!o.hold,echo:Number.isFinite(o.echo)?o.echo:null}
   }
  }else if(o.k==='ping'&&Number.isFinite(o.ts))val={k:'ping',ts:o.ts}
  else if(['play','pause','prev','next','replay'].includes(o.k))val={k:o.k}
  else return
  for(const autre of this.ctx.getWebSockets(pc?'mobile':'mac')){
   try{autre.send(JSON.stringify(val))}catch{}
  }
 }
 webSocketClose(ws,code,raison){try{ws.close(code===1000?1000:1001)}catch{}}
}
