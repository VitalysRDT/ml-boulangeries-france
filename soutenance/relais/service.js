const VERSION='boulangeries-1'
const assets=['/','/deroule.js','/prompteur.css','/telephone.js','/epi.svg','/prompteur.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('boulangeries-')&&k!==VERSION)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||!assets.includes(u.pathname)||e.request.method!=='GET')return
 e.respondWith(caches.match(u.pathname).then(a=>a||fetch(e.request)))
})
