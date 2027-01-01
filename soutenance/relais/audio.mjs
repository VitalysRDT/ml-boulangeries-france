// Les chapitres pèsent quelques Mo chacun. Servir aussi les lectures partielles.
export async function chapitre(req,assets){
 const res=await assets.fetch(req.url)
 if(res.status!==200)return res
 const bytes=await res.arrayBuffer(),size=bytes.byteLength
 const headers=new Headers({'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'no-cache'})
 const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'')
 let start=0,end=size-1,status=200
 if(match&&(match[1]||match[2])){
  start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
  if(match[1]&&match[2])end=Math.min(end,Number(match[2]))
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  status=206
  headers.set('Content-Range','bytes '+start+'-'+end+'/'+size)
 }
 headers.set('Content-Length',String(end-start+1))
 return new Response(req.method==='HEAD'?null:bytes.slice(start,end+1),{status,headers})
}
