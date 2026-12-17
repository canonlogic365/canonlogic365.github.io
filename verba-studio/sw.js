const family='verba-family-app-',cacheName=family+'3.1.0'
const root=new URL(self.registration.scope)
const files=['./','index.html','site.webmanifest','style.css','offline.css','write.js','setup.js','favicon.svg','touch-180.png','icon-192.png','icon-512.png','mask-512.png','sans.woff2','serif.woff2','read/pdf.min.mjs','read/pdf.worker.min.mjs','read/eng.traineddata.gz','read/tesseract-core-lstm.wasm.js','read/tesseract.min.js','read/worker.min.js']
const urls=files.map(name=>new URL(name,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(family)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data!=='check' || !event.ports[0])return
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  const keys=new Set((await cache.keys()).map(r=>r.url))
  event.ports[0].postMessage({ready:urls.every(u=>keys.has(u)),version:'3.1.0'})
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 let url=new URL(req.url);url.search='';url.hash=''
 if(!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const copy=await cache.match(url.href,{ignoreVary:true})
  if(copy)return copy
  const response=await fetch(url.href)
  if(response.ok)await cache.put(url.href,response.clone())
  return response
 })())
})
