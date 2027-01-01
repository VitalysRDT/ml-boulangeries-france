// Le film dépasse la limite par fichier des assets. Une plage peut traverser plusieurs morceaux.
export function plage(header, taille) {
  if (!header) return [0, taille - 1]
  const m = /^bytes=(\d*)-(\d*)$/i.exec(header)
  if (!m || (!m[1] && !m[2])) return null
  const debut = m[1] ? Number(m[1]) : Math.max(0, taille - Number(m[2]))
  const fin = m[2] && m[1] ? Math.min(Number(m[2]), taille - 1) : taille - 1
  if (!Number.isSafeInteger(debut) || !Number.isSafeInteger(fin) || debut > fin) return null
  return [debut, fin]
}

export function video(req, assets, media) {
  if (!['HEAD','GET'].includes(req.method)) return new Response(null,{status:405})
  const { taille, bloc, ref } = media
  const etag = '"' + ref + '"'
  const headers = new Headers({'Content-Type':'video/mp4','Accept-Ranges':'bytes','ETag':etag,
    'Cache-Control':'public, max-age=3600, no-transform', 'X-Content-Type-Options':'nosniff',
    'X-Robots-Tag':'noindex, nofollow'})
  const condition=req.headers.get('If-Range')
  const range = condition && condition !== etag ? null : req.headers.get('Range')
  if (!range && req.headers.get('If-None-Match') === etag) return new Response(null,{status:304,headers})
  const bounds = plage(range,taille)
  if (!bounds) {
    headers.set('Content-Range','bytes */'+taille)
    return new Response(null,{status:416,headers})
  }
  const [a,b]=bounds, longueur=b-a+1
  if(range) headers.set('Content-Range',`bytes ${a}-${b}/${taille}`)
  headers.set('Content-Length',String(longueur))
  const init={status:range?206:200,headers}
  if(req.method==='HEAD')return new Response(null,init)
  const {readable,writable}=new FixedLengthStream(longueur)
  async function transmettre() {
    try {
      for(let pos=a;pos<=b;){
        const n=Math.floor(pos/bloc), taillePartie=Math.min(bloc,taille-n*bloc)
        const offset=pos-n*bloc, fin=Math.min(b-n*bloc,taillePartie-1)
        const cible=new URL('/film/'+ref+'-'+n+'.bin',req.url)
        const part=await assets.fetch(cible.toString(),{headers:{Range:`bytes=${offset}-${fin}`}})
        if(!part.ok||!part.body)throw new Error('Partie indisponible')
        if(part.status===206){
          const attendu=`bytes ${offset}-${fin}/${taillePartie}`
          if(part.headers.get('Content-Range')!==attendu)throw new Error('Plage vidéo inattendue')
          await part.body.pipeTo(writable,{preventClose:true})
        }else if(offset===0 && fin===taillePartie-1){
          // Laisser le moteur transférer la partie entière sans réveiller le
          // JavaScript pour chaque paquet, y compris sur une lecture complète.
          await part.body.pipeTo(writable,{preventClose:true})
        }else{
          // Sur une recherche, seuls les deux bords de la plage peuvent être
          // incomplets. Si le stockage ignore Range, lire au plus un bloc de 6 Mio.
          const lecteur=part.body.getReader({mode:'byob'})
          try {
            const longueur=fin+1
            const {value}=await lecteur.readAtLeast(longueur,new Uint8Array(longueur))
            if(value?.byteLength!==longueur)throw new Error('Partie incomplète')
            const writer=writable.getWriter()
            try { await writer.write(value.subarray(offset)) }
            finally { writer.releaseLock() }
          } finally { await lecteur.cancel().catch(()=>{}) }
        }
        pos=n*bloc+fin+1
      }
      await writable.close()
    }catch(error){await writable.abort(error).catch(()=>{})}
  }
  transmettre()
  return new Response(readable,init)
}
