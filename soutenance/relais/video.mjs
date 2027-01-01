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
  const writer=writable.getWriter()
  async function transmettre() {
    try {
      for(let pos=a;pos<=b;){
        await writer.ready
        const n=Math.floor(pos/bloc)
        const offset=pos-n*bloc
        const fin=Math.min(b-n*bloc,bloc-1)
        const cible=new URL('/film/'+ref+'-'+n+'.bin',req.url)
        const part=await assets.fetch(cible.toString(),{headers:{Range:`bytes=${offset}-${fin}`}})
        if(!part.ok||!part.body)throw new Error('Partie indisponible')
        const reader=part.body.getReader()
        let saut=part.status===206?0:offset,reste=fin-offset+1
        try{
          while(reste>0){
            const {done,value}=await reader.read()
            if(done)throw new Error('Partie incomplète')
            if(saut>=value.length){saut-=value.length;continue}
            const bytes=value.subarray(saut, saut+reste)
            await writer.write(bytes)
            reste-=bytes.length
            saut=0
          }
        }finally{await reader.cancel().catch(()=>{})}
        pos=n*bloc+fin+1
      }
      await writer.close()
    }catch(error){await writer.abort(error).catch(()=>{})}
  }
  transmettre()
  return new Response(readable,init)
}
